'use strict';
// Local coordinates are right, up, forward. Faces carry a paint swatch
// and a flag for surfaces (like window glass) that emit their own light.
class Model {
  constructor(){
    this.points=[];this.faces=[];this.lines=[];this.lamps=[];
    this.place();
  }
  place(x=0,y=0,z=0,a=0){
    this.x=x;this.y=y;this.z=z;this.c=cos(a);this.s=sin(a);
  }
  point(x,y,z){
    const index=this.points.length;
    this.points.push([this.x+x*this.c+z*this.s,this.y+y,this.z+z*this.c-x*this.s,0,0,0,0]);
    return index;
  }
  face(a,b,c,color,lit=false){this.faces.push([a,b,c,color,lit])}
  quad(a,b,c,d,color,lit=false){
    this.face(a,b,c,color,lit);this.face(a,c,d,color,lit);
  }
  panel(a,b,c,d,color,lit=false){
    this.quad(this.point(...a),this.point(...b),this.point(...c),this.point(...d),color,lit);
  }
  wire(a,b,c,lit=false){this.lines.push([this.point(...a),this.point(...b),c,lit])}
  lamp(x,y,z,r,color,v=1){this.lamps.push([this.point(x,y,z),r,ink(color),v])}
  ring(x,y,z,r,n=8,start=0,rz=r){
    const out=[];
    for(let j=0;j<n;j++){
      const a=j*TAU/n+start;
      out.push(this.point(x+r*sin(a),y,z+rz*cos(a)));
    }
    return out;
  }
  join(low,top,color,lit=false,rotate=0){
    for(let i=0;i<low.length;i++){
      const j=(i+1)%low.length;
      const f=.82+.24*cos((i+.5)*TAU/low.length+rotate-2.3);
      this.quad(low[i],low[j],top[j],top[i],lit?color:shade(color,f),lit);
    }
  }
  cap(row,c,lit=false){
    for(let i=1;i<row.length-1;i++)this.face(row[0],row[i],row[i+1],c,lit);
  }
  tube(x,y,z,r1,r2,h,hex,n=8,lit=false){
    const c=ink(hex),top=this.ring(x,y+h,z,r2,n);
    this.join(this.ring(x,y,z,r1,n),top,c,lit);
    if(r2>0)this.cap(top,lit?c:shade(c,1.07),lit);
  }
  box(x,y,z,w,h,d,hex,lit=false){
    const c=ink(hex),hw=w/2,hd=d/2;
    const row=y=>[this.point(x-hw,y,z-hd),this.point(x+hw,y,z-hd),
      this.point(x+hw,y,z+hd),this.point(x-hw,y,z+hd)];
    const lower=row(y),upper=row(y+h);
    this.join(lower,upper,c,lit,PI*.75);
    this.cap(upper,lit?c:shade(c,1.13),lit);
    this.cap(lower,lit?c:shade(c,.62),lit);
  }
}
let lights=[];
function transform(model,x,y,z,angle=0,roll=0,pitch=0){
  const c=cos(angle-cam.yaw),s=sin(angle-cam.yaw),cr=cos(roll),sr=sin(roll),cp=cos(pitch),sp=sin(pitch);
  const X=(x-cam.x)*cam.c-(z-cam.z)*cam.s,Z=(x-cam.x)*cam.s+(z-cam.z)*cam.c;
  for(const p of model.points){
    const q=p[0]*cr-p[1]*sr,r=p[1]*cr+p[0]*sr,w=p[2]*cp-r*sp;
    const u=X+q*c+w*s,v=y+p[2]*sp+r*cp,d=Z+w*c-q*s,k=F/max(.2,d);
    p[3]=W*.5+u*k;
    p[4]=horizon+(cam.y-v)*k;
    p[5]=k;p[6]=d;p[7]=u;p[8]=v;p[9]=horizon+(cam.y+v)*k;
  }
}
function cutFace(a,b,c,color,reflection){
  const out=[],q=reflection?9:4;
  let prev=c;
  for(const p of [a,b,c]){
    if((prev[6]<.2)!==(p[6]<.2)){
      const f=(.2-prev[6])/(p[6]-prev[6]),k=F/.2;
      out.push([W/2+k*mix(prev[7],p[7],f),horizon+k*(cam.y+(reflection?1:-1)*mix(prev[8],p[8],f)),k]);
    }
    if(p[6]>=.2)out.push([p[3],p[q],p[5]]);
    prev=p;
  }
  for(let i=2;i<out.length;i++)tri(...out[0],...out[i-1],...out[i],color);
}
function drawModel(model,distance,boat=false){
  const pts=model.points;
  const fog=clamp(1-Math.exp(-max(0,distance-13)*.009),0,.96);
  const toShadow=(boat?.05:.12)+night*(boat?.39:.62)-day*.04;
  const paint=(color,lit)=>tint(lit?color:tint(color,pal[12],toShadow),pal[6],lit?fog*.73:fog);
  for(let pass=0;pass<2;pass++){
    if(pass===1&&distance>115)break;
    const q=pass?9:4;
    pixels=pass?mirror:screen;depth=pass?mirrorDepth:screenDepth;
    for(let i=0;i<model.faces.length;i++){
      const face=model.faces[i],a=pts[face[0]],b=pts[face[1]],c=pts[face[2]];
      if(a[6]<.2||b[6]<.2||c[6]<.2){
        if(a[6]>=.2||b[6]>=.2||c[6]>=.2)cutFace(a,b,c,paint(face[3],face[4]),pass);
        continue;
      }
      if((a[3]<0&&b[3]<0&&c[3]<0)||(a[3]>=W&&b[3]>=W&&c[3]>=W)||
         (a[q]<0&&b[q]<0&&c[q]<0)||(a[q]>=H&&b[q]>=H&&c[q]>=H))continue;
      const color=paint(face[3],face[4]);
      if(pass===0||a[8]>=0||b[8]>=0||c[8]>=0)
        tri(a[3],a[q],a[5],b[3],b[q],b[5],c[3],c[q],c[5],color);
    }
  }
  pixels=screen;depth=screenDepth;
  const asPoint=p=>({x:p[3],y:p[4],k:p[5],d:p[6]});
  if(distance<95)for(const [i,j,c,lit] of model.lines)stroke3(asPoint(pts[i]),asPoint(pts[j]),paint(c,lit));
  for(const [i,r,c,v] of model.lamps){
    const p=pts[i];
    if(p[6]>.5&&p[3]>-20&&p[3]<W+20&&p[4]>-10&&p[4]<H+10)
      lights.push([p[3],p[4],p[5],r,c,v*(1-fog*.8)]);
  }
}
function drawLights(t){
  for(const [x,y,k,r,c,v] of lights){
    const a=round(x),b=round(y);
    if(a<0||a>=W||b<0||b>=H||depth[b*W+a]>k*1.04+.15)continue;
    glow(a,b,clamp(k*r,3,90),c,v*(.93+.07*sin(t*3+x)));
    if(v>.35)dot(a,b,ink(0xfffddd));
  }
}
function floatDot(x,y,z,c,r=.035){
  const p=project(x,y,z);
  if(p.d<.8||p.x<0||p.x>=W||p.y<0||p.y>=H)return;
  if(depth[round(p.x)+round(p.y)*W]>p.k*1.01)return;
  const w=clamp(p.k*r,.5,12);
  rect(p.x-w,p.y-w*.5,w*2,max(1,w),c);
}
