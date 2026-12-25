'use strict';
function gulls(t){
  const rnd=randomStream(895);
  for(let flock=0;flock<7;flock++){
    const o=homes[flock],a=t*.083+flock*10;
    for(let j=-3;j<=3;j++){
      const b=a+abs(j)*.065;
      const p=project(o.x-30*cos(b)+j*1.1,10+sin(t*.53+j)*.5+rnd(-.55,.55),
        o.z+25*sin(b)+j*2.1);
      const x=round(p.x),y=round(p.y);
      if(p.d<8||p.d>114||x<0||x>=W||y<0||y>=H||depth[x+W*y]>p.k)continue;
      const size=max(1.5,p.k*.46),v=.5+.34*sin(t*3.7+j*5);
      const c=tint(ink(0xfff5d9),pal[6],night*.66);
      for(const sign of [-1,1]){
        line(x,y,x+sign*size*.48,y-size*v*.66,c);
        line(x+sign*size*.48,y-size*v*.66,x+sign*size,y-size*v*.4,c);
      }
    }
  }
}
function surf(g){
  const t=g.t;
  for(const o of islands){
    if(hypot(o.x-cam.x,o.z-cam.z)>88)continue;
    for(let j=0;j<90;j++){
      const a=j*TAU/90,r=o.r+.32+.64*cos(a*5+t*1.9)+.36*sin(14*a+t);
      const bright=sin(a*7+t);
      if(bright<-.4)continue;
      floatDot(o.x+sin(a)*r,.02,o.z+cos(a)*r,tint(pal[7],pal[9],.39+.26*bright),.19);
    }
  }
  const foam=tint(pal[9],ink(0x92fffa),.57+night*.37);
  for(const p of g.wake){
    const life=p.t/2.5;
    if(life>p.r*.8+.18)continue;
    for(const sign of [-1,1]){
      const w=sign*(.71+p.t*(1.02+p.r*1.31)),d=p.r*1.76-.42;
      const y=.02+sin(min(PI,life*25))*(p.r*.17);
      const color=tint(pal[7],foam,clamp((1-life)*(p.r+.35)*p.v));
      floatDot(p.x+w*cos(p.a)+d*sin(p.a),y,p.z-w*sin(p.a)+d*cos(p.a),color,.11*(1-life*.6));
      if(p.r>.37)floatDot(p.x+w*1.18*cos(p.a)-d*sin(p.a),.07+p.r*y,
        p.z-w*1.18*sin(p.a)-d*cos(p.a),color,.052);

    }
  }
  for(const w of g.waves){
    const rad=2+26*w.t;
    const n=round(150+rad*22);
    for(let i=0;i<n;i++){
      const a=TAU*i/n;
      const x=w.x+sin(a)*rad,z=w.z+cos(a)*rad,y=.12+sin(28*a+t*6)*.06;
      const p=project(x,y,z);
      if(p.d<.9||p.x<0||p.x>=W||p.y>=H||p.y<0)continue;
      const j=round(p.x)+round(p.y)*W;
      if(depth[j]>p.k*1.01)continue;
      const c=tint(pixels[j],ink(0xffdb73),clamp(2.25-w.t));
      dot(p.x,p.y,c);
      if(i%13===0)dot(p.x,p.y-1,c);
      if(i%77===0&&w.t<1.6)star(p.x,p.y,1,ink(0xffec9a));
    }
  }
}
function motes(t,b){
  const rand=randomStream(7914);
  for(let i=0;i<285;i++){
    const x=rand(-37,37),z=rand(-37,37),a=rand(0,TAU)+t*1.73;
    const p=project(b.x+x,.04,b.z+z);
    const intensity=sin(a+sin(2.1*t))**8;
    if(intensity<.2||p.d<3||p.x<1||p.x>=W-1||p.y>=H-1||depth[round(p.x)+W*round(p.y)]>p.k*1.02)continue;
    const color=tint(ink(0xffeeaf),ink(0x93fffb),night);
    dot(p.x,p.y,color,intensity);
    if(intensity>.9&&i%4===0){
      star(p.x,p.y,p.k>18?2:1,color);glow(p.x,p.y,7,color,.21);
    }
  }
}
function lightShow(g){
  for(let i=0;i<homes.length;i++){
    const o=homes[i],p=project(o.x,o.h+o.tower+1.3,o.z);
    if(p.d<2||p.x<0||p.x>=W||p.y<0||p.y>=H)continue;
    const t=g.t;
    if(g.lit[i]){
      if(depth[round(p.y)*W+round(p.x)]>p.k*1.15)continue;
      const phase=t*.76+i*2.7-cam.yaw,width=p.k*16;
      const f=cos(phase);
      const len=width*sin(phase);
      // The beam rotates through mist in a tapered fan.
      if(abs(len)>2)for(let j=0;j<abs(len);j++){
        const x=round(p.x+Math.sign(len)*j);
        if(x<0||x>=W)continue;
        const h=p.k*.53+j*.082;
        const fade=.18*(1-j/abs(len))*(1+.3*f);
        for(let y=max(0,round(p.y-h));y<=min(H-1,p.y+h);y++){
          const index=y*W+x;
          if(depth[index]<p.k*1.13)pixels[index]=add(pixels[index],ink(0xffcd52),fade);
        }
      }
      star(p.x,p.y,max(1,round(.36*p.k)),ink(0xfff6bc));
      if(i===g.last&&g.arrival>0){
        const u=5-g.arrival,r=randomStream(i+92);
        glow(p.x,p.y,p.k*10,ink(0xffad41),clamp(1-u*.55));
        for(let j=0;j<72;j++){
          const a=r(0,TAU),v=r(1,7),life=u-r(0,.55),lifetime=r(1.3,4.15);
          if(life<0||life>lifetime)continue;
          const dist=v*(1-Math.exp(-life))*p.k;
          const x=p.x+sin(a)*dist,y=p.y-cos(a)*dist-p.k*life*1.2;
          if(life<lifetime*.66&&j%7===0)star(x,y,1,ink(0xffdf75));
          else dot(x,y,ink(0xffc448),clamp(lifetime-life));
        }
      }
    }else if(p.d<140){
      const f=.72+.28*sin(t*2.4+i);
      glow(p.x,p.y,max(4,p.k*1.8),ink(0x7ffafa),f*.55);
      star(p.x,p.y,max(1,round(min(4,p.k*.32)*f)),ink(0xa4fffd));
    }
  }
}

function whaleModel(t,size){
  const m=new Model();
  const point=(x,y,z)=>m.point(x*size,(y+sin(t*1.6+.31*x)*max(.27,-x*.19))*size,z*size);
  let prev;
  const body=[[-10,.12],[-8,.48],[-6,.57],[-4,1.05],[-1,1.82],[2,2.03],[4.1,1.78],[5.2,1.05],[5.51,0]];
  for(const [x,r] of body){
    const band=[];
    for(let j=0;j<14;j++){
      const a=j*TAU/14;
      band.push(point(x,cos(a)*r,sin(a)*r*1.12));
    }
    if(prev)for(let j=0;j<14;j++){
      const i=(j+1)%14,k=min(j,13-j);
      const c=ink([0x377c9a,0x2a6193,0x253872,0x1a2453,0x5895b1,0xc3f2ec,0xeff2d3][k]);
      m.quad(prev[j],prev[i],band[i],band[j],c,true);
    }
    prev=band;
  }
  for(const sign of [-1,1]){
    const c=ink(0x265186);
    const fin=point(-4.5,-2.25,5.36*sign);
    m.quad(point(1,.08,1.97*sign),point(.5,-1,1.55*sign),fin,point(-.86,-.42,3.42*sign),c,true);
    m.face(fin,point(-.86,-.42,3.42*sign),point(-2.2,-1.23,4.84*sign),ink(0x66bfbf),true);
    m.quad(point(-9,.19,0),point(-10.66,.44,3*sign),point(-12.6,.32,4.5*sign),point(-10.24,0,0),c,true);
    m.face(point(0,1.6,0),point(-1,2.74,0),point(-1.55,1.67,0),c,true);
    const eye=point(3.32,-.29,sign*2.08);
    m.lamps.push([eye,.52*size,ink(0xffda76),.88]);
    for(let j=0;j<5;j++){
      const x=4-j*1.42,z=sign*(1.82+j*.04);
      m.lamps.push([point(x,.48+sin(j)*.32,z),.35*size,ink(0x9bfffd),.77]);
    }
  }
  return m;
}
function migration(g){
  if(count(g)!==7)return;
  for(let i=0;i<3;i++){
    const t=g.t+i;
    let x,y,z,a;
    if(g.finale){
      const u=g.finish;
      // On a tall screen, stagger the family vertically and shorten
      // the horizontal separation so they share the frame for longer.
      const portrait=clamp((.98-W/H)/.4);
      const wide=(u-7)*5.28-i*10;
      const tall=(u-7)*4.15+1.8-i*4.25-8*(1-ease((u-1)/4));
      const across=mix(wide,tall,portrait),far=39+5*i+6*portrait;
      x=cam.x+across*cam.c+far*cam.s;
      z=cam.z+far*cam.c-across*cam.s;
      y=11+4*ease((u-3)/4)+(i===1?6.8:i===2?-1.3:0)+sin(t);
      y+=portrait*(i===1?14.6:i===2?2.6:7.6);
      a=cam.yaw+.09;
    }else{
      const u=g.t*.04-i*.19;
      x=110*sin(u);z=148+110*cos(u);y=30+i*5+1.4*sin(t);a=u;
    }
    const p=project(x,y,z);
    if(p.d<5||abs(p.x-W*.5)>W*.5+25*p.k)continue;
    const model=whaleModel(t,i===0?1.18:.66);
    transform(model,x,y,z,a,cos(t*.65)*.115,sin(t)*.2);
    drawModel(model,13);
  }
}
function scene(g){
  const t=g.t,b=g.b;
  const title=g.mode==='title'||(g.mode==='help'&&g.helpBack==='title');
  const narrow=W/H<1.23;
  const view=g.mode==='photo',ending=g.finale?ease((g.finish-.7)/4):0;
  const a=title?(narrow?.014:-.102):g.camera+(view?g.orbit:0);
  const near=title||view?0:ease((46-range(b,homes[nearest(g,false)]))/32)*(1-ending);
  const boom=(title?14.4:14.7+2*near)*(view?g.zoom:1);
  const scale=title?(narrow?min(.663,W/H*1.04):min(1,W/H*.65)):min(.93-.12*near,W/H*1.17);
  const level=title?(narrow?.515:.49):.421+ending*.16+near*.045;
  const y=title?4.62: (5.25+1.29*near)*(view?g.zoom:1)-ending*1.15;
  eye(b.x-boom*sin(a),y,b.z-boom*cos(a),a,level,scale);
  if(title){cam.x=0;cam.z=-14.4}
  lights=[];
  palette(g.phase);sky(t,g.phase);scenery(t,g.lit);
  migration(g);
  ship(t,b,g.speed/11.6,g.turn*.6);
  sea(t);
  surf(g);flyingFish(g.school);gulls(t);motes(t,b);
  drawLights(t);lightShow(g);
}

// Each fish follows the plotted legs, breaking the surface in short arcs.
function flyingFish(school){
  if(!school)return;
  const rnd=randomStream(9754);
  const silver=ink(0xf7ffe3),blue=ink(0x41deef),teal=ink(0x2086b6);
  for(let j=0;j<12;j++){
    const sign=j%2===0?1:-1,delay=rnd(0,1.54);
    const u=school.time-delay;
    const speed=rnd(12.7,15.4),distance=u*speed;
    const w=rnd(1.9,4.9)*sign,cycle=rnd(1.05,1.56);
    if(distance<0||distance>school.length)continue;
    const leg=school.legs.find(l=>l.end>=distance);
    if(!leg)continue;
    const along=distance-leg.offset;
    const side=w*(.77+.16*sin(j+u*3));
    const c=cos(leg.a),s=sin(leg.a),x=leg.x+s*along+c*side,z=leg.z+c*along-s*side;
    const arc=u%cycle,h=max(0,arc*(.71-arc)*8.6);
    const p=project(x,h+.042,z),k=p.k;
    const a=round(p.x),b=round(p.y);
    if(p.d<2||a<1||a>=W-1||b<0||b>=H||depth[b*W+a]>k*1.02)continue;
    const water=project(x,.05,z);
    if(water.y<H&&depth[round(water.y)*W+a]<k*1.02)
      glow(a,water.y,k*.92,ink(0x13eeef),.45,.35);
    if(h<.04){
      floatDot(x,.12,z,blue,.098);
      floatDot(x-.42*s,.07,z-.42*c,silver,.084);
    }else{
      const dx=s*(cam.c)-c*cam.s,dy=.32-h*.014+(.36-arc);
      const tailX=a-dx*k*.63,tailY=b+dy*k*.73;
      glow(a,b,.48*k,blue,.34+night*.16);
      line(tailX,tailY,a,b,teal);
      line(tailX,tailY-1,a,b-1,blue);
      line(a,b,a+sign*k*.25,b-k*.18,silver);
      line(a,b,a-sign*k*.21,b-k*.15,blue);
      line(tailX,tailY,tailX-sign*k*.14,tailY+k*.06,blue);
      dot(a,b,silver);
    }
  }
}
