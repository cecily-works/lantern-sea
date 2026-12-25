'use strict';
// Palettes run from the zenith down to the hull. Time moves with the lights.
const skies=[
  // zenith, middle, horizon, cloud, lining, mountains, haze, deep, far water, foam, sun, lamp, shadows
  [0x272058,0xc54c80,0xffad54,0xb95b83,0xffad72,0x553e76,0xd37486,0x102452,0xa54874,0xffdfab,0xffed9f,0xffab49,0x553468],
  [0x262767,0x9962a1,0xff9972,0x603b7c,0xf68787,0x433b78,0xbc718c,0x101e4c,0x9b5a86,0xffcbab,0xffebad,0xffac4e,0x452767],
  [0x171947,0x5c4c96,0xf08183,0x372968,0xc36b96,0x292c66,0x89568b,0x0b153f,0x595089,0xf6bcbf,0xffdfa9,0xffaf41,0x2f2256],
  [0x0e1337,0x343675,0x9661a0,0x292055,0x72589d,0x222153,0x565189,0x081237,0x3e407c,0xa6b8ff,0xffe4b7,0xffb646,0x242257],
  [0x070d2b,0x162e60,0x5466a1,0x192653,0x3a4882,0x131c49,0x474e87,0x070e2e,0x243969,0x91ceeb,0xfff0c5,0xffb755,0x111945],
  [0x060d2f,0x123366,0x3a869f,0x112957,0x29628c,0x132357,0x295681,0x050d30,0x164776,0x9df8ed,0xfff2d1,0xffb948,0x121b49],
  [0x0e1340,0x323575,0xca6e92,0x23245b,0x6a417e,0x222456,0x6c4980,0x080d30,0x473969,0xc2deff,0xffead0,0xffb147,0x271b4f],
  [0x335db1,0x72c4cf,0xffdf9a,0xbc9caf,0xffedbd,0x4a6291,0xeba698,0x104269,0x6ca7bc,0xfff9d8,0xffffd6,0xffc250,0x574074]
].map(row=>row.map(ink));
let pal=[],night,sunX,sunY,sunR,skyLine,day;
const starField=[],clouds=[];
{
  const rnd=randomStream(1357);
  for(let i=0;i<1980;i++)starField.push({ang:rnd(-PI,PI),y:rnd(.05,1.36),w:rnd(1,4),br:rnd(),phase:rnd(0,TAU)});
  // The silhouette is shared by all three bands in a cloud.
  const cloudSeed=randomStream(1357);
  for(let i=0;i<1220*5;i++)cloudSeed();
  for(let i=0;i<58;i++){
    const rnd=cloudSeed;
    const hills=[];
    for(let j=0;j<11;j++)hills.push([rnd(-1,1),rnd(.1,.44),rnd(.1,1)]);
    const profile=[];
    for(let j=0;j<120;j++){
      const x=j/60-1;
      let h=0;
      for(const [u,r,v] of hills)h=max(h,sqrt(max(0,1-((x-u)/r)**2))*v);
      profile.push(h*(1-abs(x)**2));
    }
    clouds.push({ang:rnd(-PI,PI),y:rnd(.014,.49),size:rnd(.06,.35),speed:rnd(.0006,.0024),profile});
  }
}
function palette(phase){
  const i=floor(phase);
  pal=skies[i].map((c,j)=>tint(c,skies[min(7,i+1)][j],phase-i));
  night=ease(phase/4)*(1-ease((phase-5.5)/1.5));
  day=ease(phase-6);
}
function sky(t,phase){
  const k=F*.95;
  const sunAng=wrap(-.155-cam.yaw);
  sunX=round(W/2+Math.tan(sunAng)*F);
  if(abs(sunAng)>1.55)sunX=-W*2;
  sunR=round(F*.076);sunY=round(horizon-F*(.126-.07*min(phase,3)+day*.205));
  skyLine=new Int32Array(horizon+1);
  for(let y=0;y<=horizon;y++){
    const p=clamp((horizon-y)/(H*.54));
    skyLine[y]=p>.42?tint(pal[1],pal[0],(p-.42)/.58):tint(pal[2],pal[1],p/.42);
    pixels.fill(skyLine[y],y*W,(y+1)*W);
  }
  const aurora=ease((phase-2.6)/1.9)*(1-day);
  if(aurora>.01)for(let x=0;x<W;x++){
    const a=cam.yaw+Math.atan((x-W/2)/F);
    for(let i=0;i<2;i++){
      const w=7*a+i*3+t*.15,u=sin(w+sin(2*w-t*.23));
      const base=horizon-F*(.27+.08*u+.033*cos(w*3)+i*.08);
      const height=F*(.24+.08*cos(w*2+t*.3)),v=aurora*(.24+.11*sin(17*w)+.06*sin(51*w+.4*t))*(.7+.3*u);
      for(let y=max(0,round(base-height));y<base;y++){
        const f=(base-y)/height,p=y*W+x;
        pixels[p]=add(pixels[p],i?ink(0x8945e9):ink(0x2decbe),v*clamp(f*12)*(1-f)**2);
      }
    }
  }
  for(const s of starField){
    const a=wrap(s.ang-cam.yaw+t*.0008);
    if(abs(a)>1.5)continue;
    const x=W/2+Math.tan(a)*F,y=horizon-F*s.y/cos(a);
    if(x<0||x>=W||y<0||y>horizon)continue;
    const b=(.65+.35*sin(t*s.w+s.phase))*s.br*ease(s.y*4-.25)*(.97+night*.35)*(1-day);
    if(b>.52){star(x,y,b>.86?2:1,ink(0xffe7be));glow(x,y,7,ink(0xffcc8e),.15)}
    else dot(x,y,ink(0xffefe2),clamp(b));
  }
  if(sunY<horizon+sunR&&sunX>-W){
    glow(sunX,sunY,F*.51,ink(0xff6626),.46);
    glow(sunX,sunY,F*.2,ink(0xff952b),.57);
    for(let y=sunY-sunR;y<=min(horizon,sunY+sunR);y++){
      const f=(y-sunY)/sunR,w=round(sunR*sqrt(max(0,1-f*f)));
      if(y-sunY===round(sunR*.8)||y-sunY===round(sunR*.55))continue;
      rect(sunX-w,y,w*2+1,1,tint(pal[10],ink(0xffb850),.5*max(0,f)));
    }
  }
  const moonAngle=wrap(2.04-cam.yaw);
  if(abs(moonAngle)<1.5&&night>.01){
    const x=W/2+F*Math.tan(moonAngle),y=horizon-F*.225,r=F*.05;
    glow(x,y,r*3.5,ink(0x91bfff),.31*night);
    oval(x,y,r,r,ink(0xfff4d6),night);
    oval(x+r*.41,y-r*.27,r*.83,r*.83,skyLine[clamp(round(y),0,horizon)],night);
  }
  for(const cloud of clouds){
    const a=wrap(cloud.ang-cam.yaw+t*cloud.speed);
    if(abs(a)>1.45)continue;
    const x=W/2+Math.tan(a)*F,y=horizon-cloud.y*F,w=k*cloud.size/cos(a);
    if(x+w<0||x-w>W||y<0)continue;
    const c=tint(pal[3],skyLine[round(y)],clamp(.32+.77*cloud.y+.14*cos(cloud.ang*11)));
    const edge=tint(pal[4],c,clamp(cloud.y*.9));
    for(let j=max(0,round(x-w));j<=min(W-1,x+w);j++){
      const f=(j-x)/w,h=round(cloud.profile[clamp(floor((f+1)*60),0,119)]*w*.26);
      if(h<=0)continue;
      const b=round(y+sin(j*.07+cloud.ang)*.58);
      const low=round(h*.27);
      for(let yy=max(0,b-h);yy<=min(horizon,b);yy++)
        pixels[yy*W+j]=yy===b?edge:yy>=b-low?tint(c,edge,.44):c;
    }
  }
  // Jagged ridgelines, with a cooler shadow down the leeward slope.
  for(let layer=0;layer<3;layer++){
    const c=tint(pal[5],pal[2],.55-layer*.17),dark=tint(c,pal[5],.37);
    let prev=0;
    for(let x=0;x<W;x++){
      const a=Math.atan((x-W/2)/F)+cam.yaw+layer*5;
      const h=abs(sin(7*a)+.6*sin(13*a)+.36*sin(31*a)+.2*sin(57*a)+.12*cos(109*a)+.04*sin(303*a));
      const ht=round(F*(.009+(.047-layer*.014)*h));
      const top=max(0,horizon-ht);
      for(let y=top;y<=horizon;y++)pixels[y*W+x]=ht>prev&&y-top<ht*.16?dark:c;
      prev=ht;
    }
  }
}

const noise=new Uint8Array(256*256);
{
  const rng=randomStream(700);
  const values=Float32Array.from(noise,()=>rng());
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    let f=0;
    for(let s=32;s>=2;s/=2){
      const i=floor(x/s)*s,j=floor(y/s)*s,b=(i+s)&255,d=(j+s)&255;
      const u=ease((x-i)/s),v=ease((y-j)/s);
      f+=sqrt(s)*mix(mix(values[i+j*256],values[b+j*256],u),mix(values[i+d*256],values[b+d*256],u),v);
    }
    noise[(y<<8)+x]=clamp(f*19,0,255);
  }
}
const sample=(u,v)=>noise[(floor(u)&255)+((floor(v)&255)<<8)];
function sea(t){
  const sunshine=clamp((horizon-sunY)/sunR+.5);
  const shine=ink(0xffa34b),spark=ink(0xfff9c9);
  const c1=sin(t*.49)*11,c2=t*5.5;
  for(let y=horizon+1;y<H;y++){
    const row=W*y,b=(y-horizon)/F,d=cam.y/b;
    // Intersect the camera rays with the water plane, then walk along
    // world space so the crests stay put when the boat yaws or accelerates.
    const dx=cam.c*d/F,dz=-cam.s*d/F;
    let u=cam.x+cam.s*d-W*.5*dx,v=cam.z+cam.c*d-W*.5*dz;
    const detail=clamp(b*8,.18,1);
    const light=clamp(.96-1.63*sqrt(b));
    const base=tint(pal[7],pal[8],light);
    const flash=tint(pal[7],pal[9],.12+light*.32);
    const highlight=tint(base,pal[9],.23+light*.13);
    const reflection=(.76-.68*b);
    const skyTint=skyLine[max(0,round(horizon-(y-horizon)*.7))];
    const soft=tint(base,skyTint,.17);
    const dark=shade(base,.78);
    const k=F/d;
    const band=F*(.041+b*.18);
    for(let x=0;x<W;x++,u+=dx,v+=dz){
      const i=row+x;
      if(depth[i]>=k*.998)continue;
      const q=sample(u*6+c1,v*11+c2)+sample(u*13+v*3-c2,v*15+c1)*.55;
      const rip=(q-199)*.021*(.7+.3*detail);
      const n=sample(u*18+c2,v*36-c2*2);
      let c=rip<-.64?dark:rip<.36?base:rip<.84?soft:flash;
      const my=clamp(round(y+(n-127)*.0012*F*b+rip*b*14),horizon+1,H-1);
      const m=mirror[my*W+clamp(x+round((n-128)*.04),0,W-1)];
      if(m)c=tint(c,m,reflection);
      if(n>186+rip*13)c=tint(c,highlight,.64*detail);
      const dist=abs(x-sunX)/band;
      if(dist<3&&sunshine>0&&!m){
        const power=clamp(1-dist*.38);
        c=add(c,ink(0xff7033),.45*power*sunshine);
        const score=power*1.35+rip*.42+n/225;
        if(score>1.67)c=tint(c,score>2.2?spark:shine,clamp((score-1.4)*1.4)*sunshine*(.5+.5*detail));
      }
      if(n>202&&rip>.24&&detail>.35)c=tint(c,pal[9],.72);
      pixels[i]=c;
      depth[i]=k*.998;
    }
  }
}
