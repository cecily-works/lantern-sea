'use strict';
function buildBoat(t){
  const m=new Model(),wood=ink(0x572337),gold=ink(0xffc251);
  const hull=[[-.55,-1.82],[-.92,-1.25],[-1,.15],[-.76,1.28],[0,2.4],[.76,1.28],[1,.15],[.92,-1.25],[.55,-1.82]];
  const row=(scale,h)=>hull.map(([x,z])=>m.point(x*scale,h+z*z*.038,z*scale));
  const keel=row(.68,-.58),edge=row(.9,.15),trim=row(.91,.26),side=row(1,.55),rim=row(1,.64),deck=row(.93,.62);
  m.join(keel,edge,ink(0x2c1732));
  m.join(edge,trim,ink(0xed6242));
  m.join(trim,side,ink(0x235673));
  m.join(side,rim,ink(0xffc763));
  m.join(rim,deck,ink(0xb85e34));
  m.cap(deck,ink(0xa84c32));
  for(let i=-3;i<=3;i++)m.box(0,.71,i*.37,1.38,.045,.33,0xe09044);
  m.box(0,.57,-1.82,.16,.34,.29,0x733035);
  m.box(0,.83,-1.51,.1,.09,.8,0xd96936);
  // Mast, stays and blocks
  m.tube(0,.71,.32,.085,.051,4.47,0x72323a,6);
  m.tube(0,5.12,.32,.094,.045,.15,0xffb638,6);
  for(const s of [-1,1]){
    m.wire([0,4.84,.32],[s*.94,.67,-.1],wood);
    m.tube(s*.93,.62,-.1,.065,.062,.18,0xe38639,5);
  }
  m.wire([0,4.8,.32],[0,.89,2.34],wood);
  m.wire([0,.9,2.3],[0,1.22,2.3],wood);
  m.wire([-1.53,1.48,-1.26],[-.86,.65,-.82],wood);
  // A curved, panelled mainsail. Coordinates on the cloth are also used
  // for the stitched sun. Displace the embroidery slightly towards the stern.
  const sway=sin(t*1.8)*.074;
  function cloth(u,v,offset=0){
    const belly=sin(u*PI)*sin(.35+v*2.2);
    return [-.04-1.58*u+belly*.24,1.47+3.16*v+.09*u,
      .3-u*(1.47+sway)+belly*.57-offset];
  }
  const bands=[0,.067,.26,.45,.66,.865,1],swatches=[0xe03823,0xff9c49,0xffcc77,0xffe2a1,0xfff1c4,0xf35e2b];
  for(let i=0;i<6;i++){
    const v=bands[i],v2=bands[i+1];
    for(let j=0;j<8;j++){
      const a=j/8,b=(j+1)/8;
      const f=[.78,.88,.94,1,1.02,1,.96,.88][j];
      m.panel(cloth(a*(1-v),v),cloth(b*(1-v),v),cloth(b*(1-v2),v2),cloth(a*(1-v2),v2),
        shade(ink(j===0||j===7?0xe95828:swatches[i]),f));
    }
    m.wire(cloth(1-v,v),cloth(1-v2,v2),wood);
  }
  function emblem(a,r){return m.point(...cloth(.31+sin(a)*r,.366+cos(a)*r*.66,.06))}
  const center=emblem(0,0);
  for(let j=0;j<16;j++){
    const a=TAU*j/16,b=TAU*(j+1)/16;
    m.face(center,emblem(a,j%2?.052:j%4?.105:.166),emblem(b,j%2?j%4===3?.166:.105:.052),ink(0xab382a));
  }
  m.wire(...[cloth(0,0),cloth(1,0)],wood);
  // The smaller foresail catches the last red sunlight.
  for(let i=0;i<7;i++){
    const a=i/7,b=(i+1)/7,c=ink([0x93263b,0xd9322c,0xe74129,0xfc632a,0xff8542,0xffdf95,0xf64f28][i]);
    const jib=(u,v)=>[.05+u*.38+.4*sin(PI*v),1.22+u*.22+v*3,.4+u*1.84];
    m.panel(jib(.1*(1-a),a),jib(1-a,a),jib(1-b,b),jib(.1*(1-b),b),c);
  }
  for(let j=0;j<9;j++){
    const flag=(i,s)=>[-.12*i,4.98+.08*sin(t*5-i*.66)+s*(.19-i*.018),.32-i*.086];
    m.panel(flag(j,-1),flag(j,1),flag(j+1,1),flag(j+1,-1),ink(j<3?0xffcd36:0xee3922),true);
  }
  // The keeper, sou'wester and scarf
  m.place(.31,.73,-1.23);
  m.tube(0,0,0,.26,.18,.47,0xffa719,8);
  m.box(.0,.39,0,.39,.33,.35,0x552733);
  m.box(.0,.41,.1,.41,.24,.28,0xff9664);
  m.tube(0,.67,0,.34,.34,.061,0xffc335);
  m.tube(0,.71,0,.24,.18,.19,0xffad21);
  m.tube(0,.36,0,.25,.23,.085,0xe33125);
  m.panel([0,.37,-.21],[0,.44,-.21],[-.53,.46+sway,-.35],[-.51,.33+sway,-.35],ink(0xf43a26));
  m.place();
  for(const s of [-1,1]){
    const x=s*.78;
    m.tube(x,.67,-1.14,.04,.04,.48,0x3b253b,5);
    m.tube(x,1.1,-1.14,.14,.13,.23,0xffd03a,6,true);
    m.tube(x,1.33,-1.14,.17,.05,.11,0x402138,6);
    m.lamp(x,1.19,-1.14,.85,0xff8028,.76);
  }
  return m;
}
function ship(t,b,spd,turn){
  const wave=.053*sin(t*2)+.024*sin(t*2.9);
  const boat=buildBoat(t);
  transform(boat,b.x,wave,b.z,b.a,.035*sin(t*1.63)+turn*.107,.022*sin(t*2.2)+spd*.035);
  drawModel(boat,0,true);
}
