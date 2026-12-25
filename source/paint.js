// Little software rasterizer. The same pixels go to Canvas and the headless tests.
'use strict';
const TAU = Math.PI * 2, PI = Math.PI;
const {sin,cos,abs,sqrt,min,max,floor,round,atan2,hypot,pow} = Math;
const clamp = (n,lo=0,hi=1) => n<lo?lo:n>hi?hi:n;
const mix = (a,b,t) => a+(b-a)*t;
const wrap = a => a - TAU * floor(a / TAU + .5);
const ease = t => (t=clamp(t),t*t*(3-2*t));
function randomStream(seed){
  let n=seed|0;
  return (lo=0,hi=1)=>{
    n = Math.imul(n,1664525)+1013904223|0;
    return mix(lo,hi,(n>>>0)/4294967296);
  };
}
function rgb(r,g,b){return 0xff000000|r|(g<<8)|(b<<16)}
function ink(hex){return rgb(hex>>16,hex>>8&255,hex&255)}
function shade(a,f){
  return rgb(min(255,(a&255)*f),min(255,(a>>8&255)*f),min(255,(a>>16&255)*f));
}
function tint(a,b,f){
  const d=f*256|0,c=256-d;
  return 0xff000000|((((a&0xff00ff)*c+(b&0xff00ff)*d)>>>8)&0xff00ff)|
    ((((a&65280)*c+(b&65280)*d)>>8)&65280);
}
function add(a,b,f){
  return rgb(min(255,(a&255)+(b&255)*f),min(255,(a>>8&255)+(b>>8&255)*f),
    min(255,(a>>16&255)+(b>>16&255)*f));
}

let W,H,pixels,depth,screen,screenDepth,mirror,mirrorDepth;
let cam={},horizon,F;
function paper(w,h){
  W=w; H=h;
  pixels=screen=new Int32Array(w*h);
  depth=screenDepth=new Float32Array(w*h);
  mirror=new Int32Array(w*h);
  mirrorDepth=new Float32Array(w*h);
}
function eye(x,y,z,yaw,level,scale){
  cam={x,y,z,yaw,c:cos(yaw),s:sin(yaw)};
  horizon=round(level*H); F=H*scale;
  depth.fill(0);mirror.fill(0);mirrorDepth.fill(0);
}
function project(x,y,z) {
  const dx=x-cam.x, dz=z-cam.z, d=dx*cam.s+dz*cam.c, k=F/d;
  return {x:W*.5+(dx*cam.c-dz*cam.s)*k,y:horizon+(cam.y-y)*k,k,d};
}
function dot(x,y,c,a=1){
  x=round(x);y=round(y);
  if(x>=0&&x<W&&y>=0&&y<H){
    const i=y*W+x;pixels[i]=a===1?c:tint(pixels[i],c,a);
  }
}
function rect(x,y,w,h,c,a=1){
  const x1=max(0,round(x)),x2=min(W,round(x+w)),y2=min(H,round(y+h));
  if(x1>=x2)return;
  for(let j=max(0,round(y));j<y2;j++){
    const end=j*W+x2;
    if(a===1) pixels.fill(c,j*W+x1,end);
    else for(let i=j*W+x1;i<end;i++)pixels[i]=tint(pixels[i],c,a);
  }
}
function line(x,y,xx,yy,c,a=1){
  const dx=xx-x,dy=yy-y,n=max(abs(dx),abs(dy))+.5|0;
  if(!n)return dot(x,y,c,a);
  for(let i=0;i<=n;i++) dot(x+dx*i/n,y+dy*i/n,c,a);
}
function oval(x,y,rx,ry,c,a=1){
  if(ry<.5)return rect(x-rx,y,rx*2,1,c,a);
  const end=min(H-1,floor(y+ry));
  for(let j=max(0,Math.ceil(y-ry));j<=end;j++){
    const v=(j-y)/ry,r=rx*sqrt(1-v*v);
    rect(x-r,j,2*r+1,1,c,a);
  }
}
function glow(x,y,r,c,str=1,vertical=1){
  const end=min(H,y+r*vertical),inv=1/r;
  for(let j=max(0,floor(y-r*vertical));j<end;j++){
    const dy=(j-y)*inv/vertical;
    for(let i=max(0,floor(x-r));i<min(x+r,W);i++){
      const dx=(i-x)*inv,v=1-dx*dx-dy*dy;
      if(v>0){
        const p=j*W+i;
        pixels[p]=add(pixels[p],c,str*v*v*v);
      }
    }
  }
}
function star(x,y,size,c){
  x=round(x);y=round(y);
  rect(x-size,y,2*size+1,1,c);
  rect(x,y-size-1,1,size*2+3,c);
  if(size>=3)rect(x-1,y-1,3,3,c);
  if(size>=5){rect(x-2,y-1,5,3,c);rect(x-1,y-2,3,5,c)}
}

// Triangles use inverse depth. Sample at pixel centers, sharing the left
// and top edge convention between adjacent triangles.
function spanRows(y0,y1,x0,x1,k0,k1,dx0,dx1,dk0,dk1,color){
  const j=max(0,Math.ceil(y0-.5)),end=min(H,Math.ceil(y1-.5));
  const offset=j+.5-y0;
  x0+=offset*dx0; x1+=offset*dx1; k0+=offset*dk0; k1+=offset*dk1;
  for(let y=j;y<end;y++,x0+=dx0,x1+=dx1,k0+=dk0,k1+=dk1){
    const start=max(0,Math.ceil(x0-.5)),stop=min(W,Math.ceil(x1-.5));
    if(start>=stop)continue;
    const dk=(k1-k0)/(x1-x0);
    let k=k0+dk*(start+.5-x0);
    for(let i=y*W+start,l=y*W+stop;i<l;i++,k+=dk){
      if(k>=depth[i]){pixels[i]=color;depth[i]=k}
    }
  }
}
function tri(x0,y0,k0,x1,y1,k1,x2,y2,k2,color){
  let t;
  if(y1<y0){t=y0;y0=y1;y1=t;t=x0;x0=x1;x1=t;t=k0;k0=k1;k1=t}
  if(y2<y0){t=y0;y0=y2;y2=t;t=x0;x0=x2;x2=t;t=k0;k0=k2;k2=t}
  if(y2<y1){t=y1;y1=y2;y2=t;t=x1;x1=x2;x2=t;t=k1;k1=k2;k2=t}
  if(y2<=.5||y0>=H-.5||y2===y0)return;
  const dx=(x2-x0)/(y2-y0),dk=(k2-k0)/(y2-y0);
  const xx=x0+dx*(y1-y0),kk=k0+dk*(y1-y0);
  if(y1>y0){
    const a=(x1-x0)/(y1-y0),b=(k1-k0)/(y1-y0);
    if(xx>x1)spanRows(y0,y1,x0,x0,k0,k0,a,dx,b,dk,color);
    else spanRows(y0,y1,x0,x0,k0,k0,dx,a,dk,b,color);
  }
  if(y2>y1){
    const a=(x2-x1)/(y2-y1),b=(k2-k1)/(y2-y1);
    if(xx>x1)spanRows(y1,y2,x1,xx,k1,kk,a,dx,b,dk,color);
    else spanRows(y1,y2,xx,x1,kk,k1,dx,a,dk,b,color);
  }
}
function stroke3(a,b,c){
  if(a.d<.3||b.d<.3)return;
  const dx=b.x-a.x,dy=b.y-a.y,n=max(1,round(max(abs(dx),abs(dy))));
  for(let i=0;i<=n;i++){
    const x=round(a.x+dx*i/n),y=round(a.y+dy*i/n),k=mix(a.k,b.k,i/n);
    if(x>=0&&x<W&&y>=0&&y<H){
      const p=y*W+x;
      if(depth[p]<=k*1.002){pixels[p]=c;depth[p]=k}
    }
  }
}
