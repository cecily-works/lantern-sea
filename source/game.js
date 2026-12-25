'use strict';
const reach=42;
const range=(a,b)=>hypot(b.x-a.x,b.z-a.z);
const bearing=(a,b)=>atan2(b.x-a.x,b.z-a.z);
const count=g=>g.lit.reduce((n,x)=>n+Number(x),0);
function voyage(){
  return {
    mode:'title',school:null,t:0,played:0,b:{x:0,z:0,a:.55},camera:-.102,phase:0,lit:homes.map(()=>false),
    speed:0,turn:0,sailing:false,guide:-1,path:[],bell:0,waves:[],wake:[],
    message:'',notice:0,arrival:0,last:-1,finish:0,finale:false,orbit:0,zoom:1,
    steer:0,hint:true,selected:0,sound:true,helpBack:'title',events:[],
    saved:false,haveSave:false,runTime:0,trip:0
  };
}
function nearest(g,onlyDark=true){
  let d=Infinity,id=-1;
  homes.forEach((o,i)=>{
    if(onlyDark&&g.lit[i])return;
    const r=range(o,g.b);
    if(r<d){id=i;d=r}
  });
  return id;
}
function destination(g){
  return g.guide>=0?g.guide:nearest(g);
}
function tell(g,message,seconds=3){
  g.message=message;
  g.notice=seconds;
}
function signalGame(g,name,id){
  g.events.push({name,id});
}

// The helmsman uses a visibility graph. Sample the safety margin of the
// islands, then find a short succession of unobstructed straight legs.
function clearLeg(a,b,target){
  const dx=b.x-a.x,dz=b.z-a.z,len=dx*dx+dz*dz;
  if(len<.00001)return true;
  for(const o of islands){
    if(o===target)continue;
    const x=o.x-a.x,z=o.z-a.z;
    const t=clamp((x*dx+z*dz)/len);
    if(t===0)continue; // A boat already at the shore can always leave.
    const margin=o.r+2.85;
    if((x-t*dx)**2+(z-t*dz)**2<margin*margin)return false;
  }
  return true;
}
const buoys=[];
for(const o of islands)for(let j=0;j<10;j++){
  const a=j*TAU/10,r=o.r+6;
  const p={x:o.x+r*cos(a),z:o.z+r*sin(a)};
  if(islands.every(q=>range(p,q)>q.r+3))buoys.push(p);
}
function route(a,end){
  if(clearLeg(a,end,end))return [end];
  const nodes=[a,end,...buoys],scores=nodes.map(()=>Infinity),parent=[],seen=[];
  scores[0]=0;
  for(;;){
    let best=-1,cost=Infinity;
    for(let i=0;i<nodes.length;i++)if(!seen[i]){
      const c=scores[i]+range(end,nodes[i]);
      if(c<cost){best=i;cost=c}
    }
    if(best===1||best===-1)break;
    seen[best]=true;
    for(let i=1;i<nodes.length;i++){
      if(seen[i])continue;
      const next=scores[best]+range(nodes[best],nodes[i]);
      if(next<scores[i]&&clearLeg(nodes[best],nodes[i],end)){
        scores[i]=next;parent[i]=best;
      }
    }
  }
  const path=[];
  for(let i=1;i>0;i=parent[i])path.unshift(nodes[i]);
  return path;
}
function guide(g,id){
  if(id<0)return;
  const target=homes[id];
  if(range(g.b,target)<=reach){
    g.guide=-1;g.sailing=false;g.path=[];
    tell(g,g.lit[id]?'This fire is already burning.':'In range! Ring your bell.');
    return;
  }
  g.guide=id;g.sailing=true;g.hint=false;
  g.path=route(g.b,target);
  callFish(g,g.path);
  tell(g,'Under way to '+target.name,2.2);
}
function hand(g,sail){
  g.guide=-1;g.path=[];
  if(sail!==undefined)g.sailing=sail;
}
function callFish(g,path){
  const nodes=[{x:g.b.x,z:g.b.z},...path],legs=[];
  let length=0;
  for(let i=1;i<nodes.length;i++){
    const a=nodes[i-1],b=nodes[i],d=range(a,b);
    legs.push({x:a.x,z:a.z,a:bearing(a,b),offset:length,end:length+d});
    length+=d;
  }
  g.school={legs,time:0,length:min(length-19,96)};
}
function ring(g){
  if(g.mode!=='sail'||g.bell>.01)return;
  g.bell=1.65;g.waves.push({t:0,x:g.b.x,z:g.b.z});
  const id=nearest(g);
  signalGame(g,'bell',count(g));
  if(id<0){tell(g,'All seven fires are burning.');return}
  const o=homes[id],d=range(g.b,o);
  if(d>reach){
    const goal=homes[destination(g)];
    callFish(g,route(g.b,goal));
    tell(g,'The fish are bound for '+goal.name+'.');
    return;
  }
  g.lit[id]=true;g.last=id;g.arrival=5;
  g.notice=0;g.hint=false;
  signalGame(g,'kindle',id);
  hand(g,false);
  if(count(g)===7)homecoming(g);
}
function homecoming(g){
  hand(g,false);g.steer=0;g.school=null;
  g.finish=.001;g.finale=true;
  g.phase=6;
  signalGame(g,'homecoming');
}
function helm(g,dt){
  const b=g.b;
  if(g.steer)hand(g);
  let throttle=g.sailing?1:0,steer=g.steer;
  const auto=g.guide>=0;
  if(auto){
    const dest=homes[g.guide],d=range(b,dest);
    if(d<35){
      tell(g,g.lit[g.guide]?'Arrived at '+dest.name:'In range! Ring your bell.');
      hand(g,false);throttle=0;
    }else{
      if(g.path.length>1&&(range(b,g.path[0])<3||clearLeg(b,g.path[1],dest)))g.path.shift();
      const angle=wrap(bearing(b,g.path[0])-b.a);
      steer=clamp(angle*2.45,-1,1);
      throttle=clamp(1.14-abs(angle)*1.8)*clamp((d-30)/13);
    }
  }
  const ang=wrap(steer*1.45);
  g.turn=mix(g.turn,ang,1-Math.exp(-dt*7.1));
  b.a=wrap(b.a+g.turn*dt);
  const spd=throttle*11.6;
  g.speed=mix(g.speed,spd,1-Math.exp(-dt*(throttle<.1?2.65:1.15)));
  if(g.speed<.01)g.speed=0;
  const x=b.x,z=b.z;
  b.x+=g.speed*dt*sin(b.a);b.z+=g.speed*dt*cos(b.a);
  for(const o of islands){
    const r=o.r+2.1,d=range(o,b);
    if(d>=r)continue;
    const a=bearing(o,b);
    b.x=o.x+sin(a)*r;b.z=o.z+cos(a)*r;
    if(g.guide>=0)g.path=route(b,homes[g.guide]);
    else if(!g.notice&&g.speed>1){
      tell(g,'Shallows! Turn to sail clear.',2);
    }
  }
  const out=hypot(b.x,b.z-145);
  if(out>302){
    const a=atan2(b.x,b.z-145);
    b.x=302*sin(a);b.z=145+302*cos(a);
    if(!g.notice)tell(g,'Open sea. Turn back or use the chart.');
  }
  const moved=hypot(b.x-x,b.z-z);
  g.trip+=moved;
  if(moved>.03){
    const n=Math.ceil(moved/.14);
    for(let i=0;i<n;i++)g.wake.push({x:mix(x,b.x,i/n),z:mix(z,b.z,i/n),a:b.a,t:0,v:g.speed/11.6,r:Math.random()});
  }
  g.wake=g.wake.filter(p=>(p.t+=dt)<2.5);
}
function step(g,dt){
  if(!['sail','title','photo','ending'].includes(g.mode))return;
  g.t+=dt;
  if(g.mode==='title')return;
  if(g.school&&(g.school.time+=dt)>9)g.school=null;
  g.waves=g.waves.filter(w=>(w.t+=dt)<2.3);
  if(g.mode==='photo'){
    g.wake=g.wake.filter(p=>(p.t+=dt)<2.5);
    g.arrival=max(0,g.arrival-dt);
    return;
  }
  g.runTime+=dt;g.played+=dt;
  for(const field of ['bell','arrival','notice'])g[field]=max(0,g[field]-dt);
  if(g.finale){
    g.finish+=dt;
    if(g.finish>11&&g.mode==='sail'){g.mode='ending';signalGame(g,'ending')}
  }
  g.phase=min(count(g),g.phase+dt*(count(g)===7?.13:.23));
  if(g.mode==='sail')helm(g,dt);
  const d=range(g.b,homes[nearest(g,false)]);
  const offset=.061+.4*ease((52-d)/18)*(1-ease(g.speed/9));
  let desired=g.b.a-offset-g.turn*.075;
  if(g.finale)desired=g.b.a-.1-ease((g.finish-1)/5)*1.31;
  g.camera=wrap(g.camera+wrap(desired-g.camera)*(1-Math.exp(-dt*2.85)));
}
function pack(g){
  return JSON.stringify({v:1,b:g.b,lit:g.lit,trip:g.trip,runTime:g.runTime,last:g.last});
}
function unpack(g,raw){
  try{
    const s=JSON.parse(raw);
    if(s.v!==1||!Array.isArray(s.lit)||s.lit.length!==7||s.lit.some(x=>typeof x!=='boolean'))return false;
    if(![s.b.x,s.b.z,s.b.a,s.trip,s.runTime].every(Number.isFinite)||hypot(s.b.x,s.b.z-145)>303)return false;
    g.b={x:s.b.x,z:s.b.z,a:wrap(s.b.a)};g.lit=s.lit;
    g.camera=g.b.a-.1;g.phase=count(g);
    g.last=clamp(s.last|0,-1,6);g.trip=max(0,s.trip);g.runTime=max(0,s.runTime);
    g.hint=count(g)===0;
    return true;
  }catch{return false}
}
