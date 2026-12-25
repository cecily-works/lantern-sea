'use strict';
// Play the score directly into a Web Audio graph. No audio files or network.
function orchestra(){
  let ctx,bus,room,surfGain,volume,delay,next=0,beat=0,off=false;
  let phrase=0;
  const rng=randomStream(219);
  const pitch=n=>440*2**((n-69)/12);
  const chords=[
    [38,45,54,57,64,69,73,76],[35,42,50,57,62,66,69,74],
    [31,38,50,57,59,66,71,74],[40,47,54,57,62,67,71,78],
    [35,42,50,57,61,66,69,76],[33,40,52,59,62,64,69,76],
    [31,38,47,54,57,62,66,74],[33,40,49,54,59,64,69,73]
  ];
  const shapes=[[4,2,5,6,7],[6,5,3,4,5],[2,5,4,6,4],[7,5,6,4,3]];
  function gain(value,to){
    const v=ctx.createGain();v.gain.value=value;v.connect(to);return v;
  }
  function stereo(pan,to){
    if(!ctx.createStereoPanner)return to;
    const s=ctx.createStereoPanner();
    s.pan.value=pan;s.connect(to);return s;
  }
  function tone(f,start,duration,amp,attack=.012,pan=0,type='sine'){
    const osc=ctx.createOscillator(),env=gain(0,stereo(pan,bus));
    osc.type=type;osc.frequency.value=f;
    env.gain.setValueAtTime(0,start);
    env.gain.linearRampToValueAtTime(amp,start+attack);
    env.gain.exponentialRampToValueAtTime(.00001,start+duration);
    osc.connect(env);osc.start(start);osc.stop(start+duration+.02);
  }
  function pluck(n,at,vel=.1,d=3.2,pan=0){
    const f=pitch(n);
    tone(f,at,d,vel,.018,pan);
    tone(f*2.003,at,d*.56,vel*.24,.01,pan);
    tone(f*3.006,at,d*.27,vel*.088,.007,pan);
  }
  function chime(n,at,vel){
    const f=pitch(n);
    for(const [ratio,v,d] of [[1,.75,5],[2.002,.33,3.2],[2.708,.13,2.1],[4.07,.08,.86],[5.4,.035,.65]]){
      tone(f*ratio,at,d,vel*v,.008);
    }
  }
  function noise(){
    const buffer=ctx.createBuffer(2,ctx.sampleRate*6,ctx.sampleRate);
    for(let c=0;c<2;c++){
      const data=buffer.getChannelData(c);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    }
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
    src.buffer=buffer;src.loop=true;
    filter.type='lowpass';filter.frequency.value=590;filter.Q.value=.3;
    surfGain=gain(.075,bus);
    src.connect(filter);filter.connect(surfGain);src.start();
    const swell=ctx.createOscillator();
    swell.frequency.value=.132;
    swell.connect(gain(.032,surfGain.gain));swell.start();
  }
  function open(){
    if(off)return;
    try{
      if(!ctx){
        const Audio=window.AudioContext||window.webkitAudioContext;
        if(!Audio){off=true;return}
        ctx=new Audio();
        const limiter=ctx.createDynamicsCompressor();
        limiter.threshold.value=-15;limiter.ratio.value=4;limiter.connect(ctx.destination);
        volume=gain(0,limiter);bus=gain(.8,volume);
        delay=ctx.createDelay(1);
        delay.delayTime.value=.391;
        bus.connect(delay);delay.connect(gain(.22,delay));delay.connect(gain(.19,volume));
        room=ctx.createConvolver();
        const buf=ctx.createBuffer(2,round(ctx.sampleRate*2.42),ctx.sampleRate);
        for(let c=0;c<2;c++){
          const data=buf.getChannelData(c);
          for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length)**3;
        }
        room.buffer=buf;bus.connect(room);room.connect(gain(.25,volume));
        noise();next=ctx.currentTime+.15;
      }
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    }catch{off=true}
  }
  function score(at,g){
    const chord=chords[phrase%8],i=beat%16;
    const warmth=g.phase;
    if(i===0){
      tone(pitch(chord[0]),at,7.1,.123,.39);
      tone(pitch(chord[1]),at+.02,6.7,.068,.58,-.3);
      for(let j=2;j<5;j++)tone(pitch(chord[j]),at+j*.07,6.85,.021,.87,j-3,'triangle');
    }
    const ix=[0,3,6,10,13].indexOf(i);
    if(ix>=0){
      const n=chord[shapes[(phrase+floor(phrase/4))%4][ix]];
      if(ix===0||rng()>.2)
        pluck(n,at,rng(.039,.072),rng(2.7,4.3),rng(-.53,.53));
    }
    if((i===5||i===12)&&warmth>=2&&rng()>.35)pluck(chord[6]+12,at,.019,3,.46);
    if(i===14&&g.speed>3)pluck(chord[3],at,.041,2,-.42);
    if(i===15)phrase++;
    beat++;
  }
  function update(g,events){
    if(!ctx||off)return;
    const at=ctx.currentTime;
    const audible=g.sound&&!document.hidden;
    volume.gain.setTargetAtTime(audible?(g.mode==='sail'||g.mode==='photo'?.8:.44):0,at,.05);
    if(!audible)return;
    surfGain.gain.setTargetAtTime(.067+g.speed*.009,at,.35);
    if(next<at)next=at+.012;
    while(next<at+.22){
      score(next,g);
      next+=.365-g.speed*.003;
    }
    for(const e of events){
      if(e.name==='bell')chime([69,71,74,76,78,81,83,86][e.id],at+.01,.19);
      if(e.name==='kindle'){
        const offsets=[0,4,7,14];
        offsets.forEach((n,i)=>pluck(62+n,at+.4+i*.19,.092,4.8,(i-1.5)*.23));
      }
      if(e.name==='homecoming'){
        for(let j=0;j<7;j++)chime([62,66,69,73,76,81,86][j],at+3+j*.55,.126);
      }
      if(e.name==='tap')pluck(76,at+.01,.053,.69);
    }
  }
  function quiet(){if(ctx&&!off)volume.gain.setTargetAtTime(0,ctx.currentTime,.04)}
  return {open,update,quiet};
}
