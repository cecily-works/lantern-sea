'use strict';
// A fixed archipelago. The map, collision circles and scenery all use this list.
const homes=[
  {name:'Wick Harbour',x:18,z:32,r:12,h:3.1,tower:11,
   note:'The baker puts a loaf in the window.\nIt is the old signal for a safe crossing.'},
  {name:'Windward',x:156,z:92,r:14,h:4,tower:10,
   note:'All three mills turn again. A child counts\nthe passing shadows instead of sheep.'},
  {name:'The Steps',x:127,z:246,r:12,h:6.2,tower:11,
   note:'Someone on the high bridge takes off\na hat and waves it in both hands.'},
  {name:'Snowbell',x:-36,z:309,r:14,h:6,tower:13,
   note:'A hundred little avalanches fall\nfrom the branches of the firs.'},
  {name:'Starling Hill',x:-188,z:204,r:15,h:5,tower:11,
   note:'The astronomer shuts her atlas. Something\nhas moved between her and the stars.'},
  {name:'Red Leaves',x:-144,z:56,r:13,h:4,tower:10,
   note:'Through the red gate comes a sound\nlike a great sail filling with wind.'},
  {name:'Last Watch',x:-62,z:146,r:12,h:4.7,tower:14,
   note:'The keeper opens a very old logbook.\nThere is room for one more sighting.'}
];
const shoals=[
  [-56,6,5,4],[88,1,8,6],[75,85,6,3],[118,162,10,9],[174,202,5,6],[75,221,6,4],
  [23,242,11,10],[-89,276,7,6],[-153,280,10,8],[-117,174,6,4],[-163,127,8,9],
  [-85,88,7,3],[17,118,6,9],[58,166,6,5],[-76,219,5,5],[210,50,9,5],
  [-212,-12,10,6],[26,357,7,6],[183,304,9,6],[-249,184,6,5],[10,-65,9,7]
].map(([x,z,r,h])=>({x,z,r,h}));
const islands=homes.concat(shoals);

function pine(m,x,y,z,h,rnd,snow,red){
  m.tube(x,y,z,.06*h,.03*h,.55*h,0x543142,5);
  const dark=red?0xb73732:0x143249,mid=red?0xe14d2c:0x1d5559,top=red?0xff8432:0x287064;
  const w=rnd(.165,.24)*h;
  for(let j=0;j<3;j++){
    const r=w*(1-j*.19),base=y+h*(.18+j*.2);
    m.tube(x,base,z,r,0,h*.45,[dark,mid,top][j],6);
    if(snow)m.tube(x,base+h*.07,z,r*.94,0,h*.41,0xd2e3ec,6);
  }
}
function cottage(m,x,y,z,angle,roof){
  m.place(x,y,z,angle);
  m.box(0,0,0,2.7,1.7,2,0xffc980);
  m.box(0,.03,0,2.78,.2,2.1,0x954544);
  for(const s of [-1,1]){
    m.face(m.point(-1.35,1.7,s),m.point(1.35,1.7,s),m.point(0,2.85,s),ink(0xdb8848));
    m.box(.53,.16,s,.66,1.18,.08,0x663542);
    m.box(-.58,.64,s,.68,.61,.1,0x6d3749);
    m.box(-.58,.7,s,.55,.49,.13,0xffc448,true);
    m.box(-.58,.7,s,.06,.5,.16,0x753942);
    m.box(s*1.35,.7,0,.1,.5,.72,0xffd66b,true);
    m.panel([0,3,-1.25],[1.65*s,1.5,-1.25],[1.65*s,1.5,1.25],[0,3,1.25],
      s>0?ink(roof):shade(ink(roof),.62));
    m.lamp(-.58,.96,s*1.1,1.35,0xff8229,.57);
  }
  m.box(.85,2,.4,.39,1.08,.47,0x8f4042);
  m.box(.85,3,.4,.5,.16,.55,0x5b3549);
  m.place();
}
function lighthouse(m,o,id){
  const y=o.h,h=o.tower,w=1+.08*(h-10);
  const accent=[0xe24432,0x188a94,0xd87b38,0xc63343,0x484993,0xf15d27,0x394864][id];
  const dark=0x3b3049;
  m.tube(0,y,0,2.25*w,2.04*w,.62,dark,12);
  const levels=[.05,.31,.45,.73,.86,1];
  for(let i=1;i<levels.length;i++){
    const a=levels[i-1],b=levels[i];
    m.tube(0,y+h*a,0,(1.85-.76*a)*w,(1.85-.76*b)*w,(b-a)*h,
      i%2?0xffebc9:accent,12);
  }
  m.box(0,y+.34,-1.78*w,.96,1.9,.3,0x713242);
  for(let j=0;j<4;j++){
    m.place(0,y,0,j*PI/2);
    for(let i=0;i<3;i++){
      const v=[.22,.57,.92][i],r=-(1.87-.76*v)*w;
      m.box(0,h*v-.44,r,.44,.88,.16,dark);
      m.box(0,h*v-.31,r-.08,.26,.62,.045,0xffb853,true);
    }
  }
  m.place(0,y+h,0);
  m.tube(0,-.15,0,w,1.73*w,.44,dark,12);
  m.tube(0,.29,0,1.73*w,1.73*w,.15,0xe89050,12);
  m.tube(0,.44,0,w,w,1.66,0x6db3c4,10);
  for(let i=0;i<10;i++){
    const a=i*TAU/10,s=sin(a)*w,c=cos(a)*w;
    m.tube(s,.38,c,.07,.07,1.91,dark,4);
    m.wire([s*1.62,.41,c*1.62],[s*1.62,1.12,c*1.62],ink(dark));
  }
  m.tube(0,1.11,0,1.65*w,1.65*w,.065,dark,12);
  m.tube(0,2.07,0,1.38*w,1.39*w,.2,dark,12);
  m.tube(0,2.27,0,1.42*w,.12,1.25,accent,12);
  m.tube(0,3.47,0,.085,.06,1.16,dark,5);
  m.tube(0,4.54,0,.16,.01,.31,0xffbc46,6);
  m.place();
}
function pier(m,o){
  const z=-o.r;
  for(let j=-3;j<=3;j++)m.box(0,.58,z+j*.68,2.5,.23,.64,0x99614a);
  for(const x of [-1.08,1.08])for(let j=-1;j<=1;j++){
    m.tube(x,-.12,z+j*2,.16,.16,1.54,0x6d3c3e,6);
    m.tube(x,1.36,z+j*2,.17,.17,.12,0xf8c777,6);
  }
  m.box(1,.86,z-2,.12,1.77,.12,0x40304a);
  m.box(1,2.46,z-2,.43,.56,.43,0xffc344,true);
  m.box(1,3,z-2,.56,.11,.56,0x533043);
  m.lamp(1,2.74,z-2,2.6,0xff8024,.8);
  for(let j=0;j<8;j++)m.box(0,.7+(o.h-.72)*(j/8),z+2.5+j*.52,1.72,.14,.58,0xd4a065);
}
function landmark(m,id,o){
  const h=o.h;
  if(id===1){
    o.mills=[[-6,2],[4,6],[7,-3]];
    for(const [x,z] of o.mills){
      m.tube(x,h,z,1.35,.76,4.45,0xffdb96);
      m.tube(x,h+4.43,z,1.17,0,1.4,0xca5236);
    }
  }else if(id===2){
    for(const s of [-1,1]){
      m.tube(s*7,h,1,2.6,1.2,6,0x866079);
      m.tube(s*7,h+6,1,1.34,1.28,.38,0x84994b);
      m.tube(s*7,h+6.38,1,.12,.12,2.3,0x64334a);
      m.panel([s*7,h+8.7,1],[s*7+1.88,h+8.24,1],[s*7+1.6,h+7.67,1],[s*7,h+7.76,1],ink(0xea5135));
      for(let j=0;j<10;j++){
        const x=7-j*.55,y=h+3.65+2.6*(x/7)**2;
        m.box(s*x,y,1,.58,.19,1,0x6b4543);
        m.wire([s*x,y,1],[s*x,y+.91,1],ink(0x50283d));
        m.wire([s*x,y+.91,1],[s*(x-.55),y+.55,1],ink(0x50283d));
      }
    }
  }else if(id===4){
    const x=-6,z=1;
    m.tube(x,h,z,3.3,3.1,4.25,0xe5ac8e,12);
    for(let j=0;j<6;j++){
      const a=j*PI/12,b=a+PI/12;
      m.tube(x,h+4.24+3*sin(a),z,3.27*cos(a),3.27*cos(b),3*(sin(b)-sin(a)),0x4a91a5,12);
    }
    m.wire([x,h+6,z],[x-2,h+9,z],ink(0x40375e));
    m.tube(x-2,h+8.4,z,.24,.3,.83,0xffc256);
    m.lamp(x-2,h+9,z,2,0xffbb32);
  }else if(id===5){
    for(let j=0;j<3;j++){
      const z=-5-j*2.2,y=h-j*.42;
      for(const s of [-1,1])m.tube(2*s,y,z,.22,.19,4.56,0xf33922);
      m.box(0,y+3.27,z,5.71,.31,.34,0xf34923);
      m.box(0,y+4.17,z,6.06,.4,.51,0xdc361c);
      m.box(0,y+4.55,z,6.62,.28,.6,0x332136);
      m.box(0,y+3.55,z,.77,.77,.41,0x41223a);
    }
  }else if(id===6){
    for(let j=0;j<8;j++){
      const x=sin(TAU*j/8)*7,z=cos(TAU*j/8)*7;
      m.tube(x,h,z,.68,.47,j%3+2,0xbc8680,5);
      m.tube(x,h+j%3+2,z,.57,0,.98,0xffb459,5,true);
      m.lamp(x,h+j%3+2.4,z,2,0xff8828,.5);
    }
  }
}
function buildIsland(o,id){
  const rnd=randomStream(734+id*232),m=o.model=new Model(),r=o.r,h=o.h,n=o.name?22:12;
  const snow=id===3,red=id===5;
  const grass=snow?0xe1eff9:red?0xe48138:0xc7a340;
  const angles=[];
  for(let i=0;i<n;i++)angles.push([TAU*i/n,rnd(.88,1.04)]);
  const ring=(radius,y,warp)=>angles.map(([a,k])=>m.point(r*radius*k*sin(a),y+rnd(0,warp),r*radius*k*cos(a)));
  const tiers=[ring(1,-.39,0),ring(.99,.31,.25),ring(.8,h*.83,.16),ring(.78,h,0)];
  m.join(tiers[0],tiers[1],ink(0xe7b275));
  m.join(tiers[1],tiers[2],ink(0x966268));
  m.join(tiers[2],tiers[3],ink(snow?0xb2bbda:0x868437));
  m.cap(tiers[3],ink(grass));
  for(let j=0;j<r*2;j++){
    const a=rnd(0,TAU),d=r*rnd(.81,1.01),s=rnd(.53,1.66),y=rnd(.27,.83)*h;
    const x=d*sin(a),z=d*cos(a);
    m.tube(x,-.15,z,s,s*rnd(.42,.8),y,j%2?0x775067:0x64445c,5);
    if(snow)m.tube(x,y-.2,z,s*.82,s*.5,.4,0xdce6f1,5);
  }
  if(o.name){
    pier(m,o);
    if(id!==4)cottage(m,-4.7,h,-2.75,-.25,0xc64128);
    cottage(m,4.2,h,-3.23,-.72,id===0?0x3996a2:0x95333c);
    lighthouse(m,o,id);
    landmark(m,id,o);
  }
  for(let i=0;i<(o.name?38:9);i++){
    const a=rnd(0,TAU),d=rnd(.26,.71)*r,x=sin(a)*d,z=cos(a)*d;
    if(o.name&&(z<0&&abs(x)<6.4||id===4&&x<0||id===1&&z>1))continue;
    pine(m,x,h,z,rnd(1.65,o.name?8.15:5.25),rnd,snow,red);
  }
  for(let i=0;i<r*2;i++){
    const a=rnd(0,TAU),d=rnd(.56,.72)*r;
    m.tube(sin(a)*d,h,cos(a)*d,.57,.25,rnd(.28,.82),red?0xec5331:i%2?0x70994e:0x9eae4d,5);
  }
}
islands.forEach(buildIsland);

function scenery(t,lit){
  for(let id=0;id<islands.length;id++){
    const o=islands[id],p=project(o.x,0,o.z),dist=hypot(o.x-cam.x,o.z-cam.z);
    if(dist<o.r+2.3&&p.d<10)continue;
    if(p.d< -o.r||dist>325||abs((o.x-cam.x)*cam.c-(o.z-cam.z)*cam.s)>max(p.d,0)*W/(2*F)+o.r*2.4)continue;
    transform(o.model,o.x,0,o.z);
    drawModel(o.model,dist);
    if(o.mills&&dist<168){
      const m=new Model();
      for(const [x,z] of o.mills)for(let i=0;i<4;i++){
        const a=t*.62+i*PI/2+x;
        function vane(u,v){return [x+cos(a)*u+sin(a)*v,o.h+3.9+sin(a)*u-cos(a)*v,z-1.27]}
        m.panel(vane(0,0),vane(2.8,0),vane(2.8,.72),vane(.5,.26),ink(0xffedbb));
        m.wire(vane(0,0),vane(2.94,0),ink(0x6b3e44));
      }
      transform(m,o.x,0,o.z);drawModel(m,dist);
    }
    if(lit[id]){
      const m=new Model(),y=o.h+o.tower;
      m.tube(0,y+.44,0,1.09,1.07,1.66,0xffefab,10,true);
      m.lamp(0,y+1.41,0,6.2,0xff993a,1.18);
      transform(m,o.x,0,o.z);drawModel(m,dist);
    }
  }
}
