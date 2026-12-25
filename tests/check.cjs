// Run with Node. No packages needed. The adapters below exercise browser
// event handling and Web Audio scheduling without opening a window or speaker.
'use strict';
const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const html=read('index.html');
assert.equal(html,require('../source/build.cjs')(),'Run node source/build.cjs to refresh index.html.');
assert.ok(!/<script src=/.test(html));
const scripts=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]);
assert.equal(scripts.length,2);
const {sin,cos,PI}=Math;
const storage=new Map(),downloads=[];
const hooks={},canvas={},status={},controls={};
let now=1,nextFrame,audio,oscillators=0;
const listen=(name,fn)=>{(hooks[name]??=[]).push(fn)};
function emit(name,e={}){
  for(const fn of hooks[name]||[])fn({preventDefault(){},...e});
}
const finite=(...a)=>a.forEach(x=>assert.ok(Number.isFinite(x)));
const param=()=>({value:0,setValueAtTime:finite,setTargetAtTime:finite,
  linearRampToValueAtTime:finite,exponentialRampToValueAtTime:finite});
const graph=()=>({connect(x){assert.ok(x);return x},gain:param(),frequency:param(),pan:param(),
  delayTime:param(),Q:param(),threshold:param(),ratio:param(),start:finite,stop:finite});
class AudioContext{
  constructor(){
    audio=this;this.currentTime=0;this.destination={};this.sampleRate=8000;
    for(const type of ['BufferSource','Gain','Convolver','DynamicsCompressor','StereoPanner','BiquadFilter','Delay'])
      this['create'+type]=graph;
  }
  createOscillator(){oscillators++;return graph()}
  createBuffer(ch,n){return {getChannelData:()=>new Float32Array(n)}}
}
const context={
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
  putImageData(image){assert.equal(image.data.length,canvas.width*canvas.height*4)},
  drawImage(src){assert.equal(src,canvas)}
};
Object.assign(canvas,{
  parentElement:{clientWidth:1280,clientHeight:720},style:{},
  addEventListener:listen,getContext:()=>context,focus(){},setPointerCapture(){},
  getBoundingClientRect:()=>({left:0,top:0,width:canvas.width,height:canvas.height})
});
const requestAnimationFrame=fn=>{nextFrame=fn};
const document={
  hidden:false,querySelector:()=>canvas,getElementById:id=>id==='controls'?controls:status,addEventListener:listen,
  createElement(tag){
    if(tag==='canvas')return {getContext:()=>context,toDataURL:()=> 'data:image/png;base64,example'};
    return {click(){downloads.push(this.download)},remove(){}};
  },
  body:{appendChild(){}}
};
const localStorage={setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)??null};
const window={addEventListener:listen,AudioContext};

Object.assign(globalThis,{localStorage,window,document,requestAnimationFrame});
for(let code of scripts){
  // Test the shipped inline code. Expose a few locals to the test harness.
  new vm.Script(code);
  code=code.replace('resize();loop(0);', `
    globalThis.observe=()=>g;
    globalThis.printed=[];
    const writeText=type;
    type=(str,x,y,c,s=1,align='center',space=1)=>{
      const w=widthOf(str,s,space);
      const left=x-(align==='right'?w:align==='center'?w/2:0);
      printed.push({str,s,left,right:left+w,y});
      writeText(str,x,y,c,s,align,space);
    };
    Object.assign(globalThis,{configureUI,count,voyage,guide,range,step,homes,TAU,reach,ring,pack,unpack,paper,render});
    Object.defineProperties(globalThis,{hot:{get:()=>hot},screen:{get:()=>screen}});
    resize();loop(0);
  `);
  vm.runInThisContext(code,{filename:'index.html'});
}
function tick(ms=32){
  now+=ms;
  if(audio)audio.currentTime=now*.001;
  nextFrame(now);
}
function key(code){emit('keydown',{code});emit('keyup',{code});tick()}
function tap(id){
  const b=hot.find(b=>b.id===id);assert.ok(b,'missing '+id);
  const e={clientX:b.x+b.w/2,clientY:b.y+b.h/2,pointerId:1,pointerType:'touch',button:0};
  emit('pointerdown',e);emit('pointerup',e);tick();
}
const modeIs=s=>assert.equal(observe().mode,s);
tick();modeIs('title');
key('KeyH');assert.ok(printed.some(c=>c.str==='A / D'));key('Escape');
tap('mute');assert.equal(observe().sound,false);
tap('mute');tap('help');modeIs('help');key('Escape');modeIs('title');
key('Enter');modeIs('sail');
tap('bell');assert.equal(count(observe()),1);
key('KeyM');modeIs('chart');tap('isle1');tap('go');modeIs('sail');
assert.equal(observe().guide,1);
key('KeyS');assert.equal(observe().guide,-1);
key('KeyW');assert.equal(observe().sailing,true);
const preTap=observe().b.a;
tap('left');assert.ok(observe().b.a<preTap);
const before=observe().b.a;
emit('keydown',{code:'KeyD'});tick(99);emit('keyup',{code:'KeyD'});
assert.ok(observe().b.a>before);
key('KeyP');modeIs('photo');tap('zoomOut');tap('capture');
assert.match(downloads[0],/^Lantern-Sea-.*\.png$/);
tap('back');modeIs('sail');
emit('blur');tick();modeIs('pause');tap('quit');modeIs('title');
assert.ok(observe().haveSave);tap('start');modeIs('sail');
assert.equal(count(observe()),1);
key('Escape');tap('reset');tap('restart');modeIs('sail');
assert.equal(count(observe()),0);
key('Space');
for(let i=1;i<7;i++){
  key('KeyG');assert.ok(observe().guide>=0);
  // Run the physics at 60 Hz between sparse painted frames.
  let limit=3000;
  while(observe().guide>=0&&limit-->0)step(observe(),1/60);
  assert.ok(limit>0);
  tick();key('Space');assert.equal(count(observe()),i+1);
}
for(let j=0;j<670;j++)step(observe(),1/60);
tick();modeIs('ending');
tap('replay');assert.ok(observe().finale);modeIs('sail');
for(let j=0;j<670;j++)step(observe(),1/60);
tick();modeIs('ending');
key('Enter');modeIs('sail');
assert.ok(count(observe())===7&&!observe().finale);
assert.ok(audio&&oscillators>20);
console.log('Page logic passed with simulated DOM, storage, audio and downloads.');
function phone(w,h){
  canvas.parentElement.clientWidth=w;canvas.parentElement.clientHeight=h;
  printed.length=0;emit('resize');tick();
}
function checkTouch(){
  assert.ok(printed.length);
  for(const text of printed){
    assert.ok(text.s>=2,text.str+' is too small');
    assert.doesNotMatch(text.str,/\[G\]|SPACE|A \/ D|W \/ S|Esc|Raise sail|Lower sail/);
  }
}
phone(412,860);checkTouch();
tap('pause');tap('reset');tap('restart');
tap('bell');tap('nav');assert.ok(observe().guide>=0);
phone(860,412);checkTouch();
assert.equal(count(observe()),1);
const right=hot.find(b=>b.id==='right');
emit('pointerdown',{pointerId:5,pointerType:'touch',button:0,clientX:right.x+5,clientY:right.y+5});
tick(85);assert.equal(observe().steer,1);assert.equal(observe().guide,-1);
emit('pointerup',{pointerId:5,pointerType:'touch'});tick();assert.equal(observe().steer,0);
tap('pause');tap('help');checkTouch();
assert.ok(printed.some(c=>c.str.includes('Tap Auto-sail')));
phone(412,860);checkTouch();tap('back');tap('back');
tap('chart');tap('isle4');tap('go');assert.equal(observe().guide,4);
tap('pause');tap('photo');tap('capture');assert.equal(downloads.length,2);
checkTouch();
console.log('Phone rotation, tap controls, held steering, enlarged type and touch hints passed.');
let routes=0;
for(let i=0;i<7;i++)for(let j=0;j<7;j++)if(i!==j)for(let k=0;k<6;k++){
  const g=voyage(),a=k*TAU/6;
  g.mode='sail';
  g.b={x:homes[i].x+sin(a)*32,z:homes[i].z+cos(a)*32,a:a+PI};
  guide(g,j);
  let limit=2200;
  while(g.guide>=0&&limit-->0)step(g,1/40);
  assert.ok(limit>0&&range(g.b,homes[j])<=reach,'route '+[i,j,k]);
  ring(g);assert.ok(g.lit[j]);routes++;
}
const s=voyage();
assert.ok(!unpack(s,'junk'));assert.ok(!unpack(s,'{"v":1}'));
assert.ok(unpack(s,pack(observe())));assert.equal(count(s),1);
console.log(routes+' routes and save checks passed.');
let images=0;
for(const [w,h,scale] of [[340,320,0],[340,680,0],[480,360,0],[640,360,0],[896,320,0],
    [340,710,1.21],[668,320,1.29],[340,453,2.25],[480,360,2.1],[340,360,1],[500,360,1.15]]){
  configureUI(scale>0,scale);paper(w,h);
  for(const mode of ['title','help','sail','chart','photo','pause','reset','ending']){
    const g=voyage();
    g.mode=mode;g.t=4;
    printed.length=0;render(g);
    if(scale&&scale<1.85)checkTouch();
    for(const text of printed)assert.ok(text.left>=0&&text.right<=w&&text.y>=0&&text.y+text.s*7<=h,'Text crossed edge '+[w,h,text.str]);
    assert.ok(screen.every(v=>(v>>>24)===255));
    for(const b of hot)assert.ok(b.x>=0&&b.x+b.w<=w&&b.y>=0&&b.y+b.h<=h,'control outside frame '+b.id);
    images++;
  }
}
console.log(images+' frames checked for bounds and opacity.');
