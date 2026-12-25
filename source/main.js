'use strict';
(()=>{
  const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false});
  const status=document.getElementById('status'),music=orchestra();
  const slot='lantern-sea.v1';
  let usesTouch=window.matchMedia?.('(pointer: coarse)').matches??false;
  function inputStyle(){
    configureUI(usesTouch,parseFloat(canvas.style.width)/W);
    if(usesTouch)document.getElementById('controls').textContent='Tap Set sail or Continue. Hold the arrows to steer, tap Sail to go, and ring within 42 metres of a tower. Tap the compass for auto-sail.';
  }
  const keys=new Set(),pointers=new Map();
  let g=voyage(),frame,last=0,dirty=true,snapshot=null,keyboard=null,pointer=null;
  let drag=null,saveClock=0,announceClock=0;
  try{
    snapshot=localStorage.getItem(slot);
    g.haveSave=unpack(voyage(),snapshot);
    g.sound=localStorage.getItem(slot+'.mute')!=='1';
  }catch{}
  function save(){
    if(g.mode==='title'||(g.mode==='help'&&g.helpBack==='title'))return;
    snapshot=pack(g);saveClock=0;
    try{localStorage.setItem(slot,snapshot);g.saved=true}
    catch{g.saved=false}
  }
  function resize(){
    const inner=canvas.parentElement;
    const w=max(1,inner.clientWidth),h=max(1,inner.clientHeight);
    const aspect=clamp(w/h,.435,2.8);
    const cssW=min(w,h*aspect),cssH=cssW/aspect;
    const height=round(max(320,340/aspect,min(360,680/aspect)));
    paper(round(height*aspect),height);
    canvas.width=W;canvas.height=H;
    canvas.style.width=cssW+'px';canvas.style.height=cssH+'px';
    frame=ctx.createImageData(W,H);
    inputStyle();
    dirty=true;
  }
  function say(s){if(status.textContent!==s)status.textContent=s}
  function mode(next){
    g.mode=next;dirty=true;keyboard=null;
    g.steer=0;keys.clear();pointers.clear();drag=null;
    if(next==='pause')save();
    if(next==='sail')say('At sea. '+count(g)+' of seven lights are burning.');
    else if(next==='chart')say(touchUI?'Sea chart. Tap a tower to select it.':'Sea chart. Choose a tower with arrow keys. Press Enter to confirm.');
    else say(next);
  }
  function chartPick(id){
    g.selected=(id+7)%7;
    g.preview=route(g.b,homes[g.selected]);
    const o=homes[g.selected];
    say(o.name+'. '+Math.ceil(range(g.b,o))+' metres. '+(g.lit[g.selected]?o.note:'Unlit.'));
    dirty=true;
  }
  function back(){
    switch(g.mode){
      case 'help':mode(g.helpBack);break;
      case 'ending':g.finale=false;g.finish=0;mode('sail');save();break;
      case 'reset':mode('pause');break;
      case 'sail':if(!g.finale)mode('pause');break;
      case 'title':break;
      default:mode('sail');
    }
  }
  function postcard(){
    scene(g);
    const scale=max(2,Math.ceil(1480/W)),a=document.createElement('a');
    const out=document.createElement('canvas');
    out.width=W*scale;out.height=H*scale;
    const ctx2=out.getContext('2d');
    blit();ctx2.imageSmoothingEnabled=false;
    ctx2.drawImage(canvas,0,0,out.width,out.height);
    a.download='Lantern-Sea-'+homes[nearest(g,false)].name.replaceAll(' ','-')+'.png';
    a.href=out.toDataURL('image/png');
    document.body.appendChild(a);a.click();a.remove();
    g.photoNote='Postcard ready';
  }
  function activate(id){
    if(!id)return;
    if(g.finale&&g.mode!=='ending')return;
    keyboard=null;dirty=true;
    if(id!=='bell'&&id!=='left'&&id!=='right')signalGame(g,'tap');
    if(id.startsWith('isle')){chartPick(Number(id.slice(4)));return}
    switch(id){
      case 'start':
        if(g.haveSave)unpack(g,snapshot);
        mode('sail');save();break;
      case 'help':g.helpBack=g.mode;mode('help');break;
      case 'mute':
        g.sound=!g.sound;
        if(g.sound)music.open();
        try{localStorage.setItem(slot+'.mute',g.sound?'0':'1')}catch{}
        say(g.sound?'Sound on':'Sound off');break;
      case 'back':back();break;
      case 'reset':mode('reset');break;
      case 'replay':
        mode('sail');g.speed=0;g.turn=0;g.arrival=0;g.notice=0;
        homecoming(g);break;
      case 'restart':case 'quit':{
        save();
        const s=g.sound,t=g.t;
        g=voyage();g.sound=s;g.t=t;
        g.haveSave=id==='quit';
        mode(g.haveSave?'title':'sail');
        if(!g.haveSave)save();
        break;
      }
      case 'pause':mode('pause');break;
      case 'chart':mode('chart');chartPick(g.guide>=0?g.guide:g.last>=0?g.last:nearest(g,false));break;
      case 'prev':chartPick(g.selected-1);break;
      case 'next':chartPick(g.selected+1);break;
      case 'go':
        mode('sail');
        if(range(g.b,homes[g.selected])<=reach){if(!g.lit[g.selected])ring(g)}
        else guide(g,g.selected);
        break;
      case 'nav':{
        const id=destination(g);
        if(id>=0&&range(g.b,homes[id])<=reach&&!g.lit[id])ring(g);
        else if(g.guide>=0){hand(g,false);tell(g,'Course cancelled.',1.8)}
        else guide(g,id);
        break;
      }
      case 'bell':ring(g);break;
      case 'speed':hand(g,!g.sailing);break;
      case 'up':hand(g,true);break;
      case 'down':hand(g,false);break;
      case 'left':case 'right':
        hand(g);g.b.a=wrap(g.b.a+(id==='left'?-.09:.09));break;
      case 'photo':g.zoom=1;g.orbit=0;g.photoNote='';mode('photo');break;
      case 'zoomIn':case 'zoomOut':g.zoom=clamp(g.zoom+(id==='zoomIn'?-.08:.08),.68,1.6);g.photoNote='';break;
      case 'capture':postcard();break;
    }
  }
  const leftKeys=['ArrowLeft','KeyA'],rightKeys=['ArrowRight','KeyD'];
  function keyAction(code){
    const prev=leftKeys.includes(code),next=rightKeys.includes(code);
    if(code==='Escape')return 'back';
    if((code==='Enter'||code==='Space')&&keyboard)return keyboard;
    if(g.mode==='title')return code==='KeyH'?'help':code==='Enter'||code==='Space'?'start':null;
    if(g.mode==='chart'){
      if(prev||code==='ArrowUp')return 'prev';
      if(next||code==='ArrowDown')return 'next';
      if(code==='KeyM')return 'back';
      if(code==='Enter'||code==='Space')return 'go';
    }
    if(g.mode==='sail')return ({
      KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',Space:'bell',KeyG:'nav',
      KeyM:'chart',KeyP:'photo',KeyH:'help',Enter:'nav'
    })[code];
    if(g.mode==='photo')return ({
      KeyP:'back',Equal:'zoomIn',NumpadAdd:'zoomIn',Minus:'zoomOut',NumpadSubtract:'zoomOut',Enter:'capture'
    })[code];
    if(code==='Enter')return 'back';
  }
  function unlock(){if(g.sound)music.open()}
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(g.finale&&g.mode!=='ending')return;
    const code=e.code;
    const id=keyAction(code);
    const held=leftKeys.includes(code)||rightKeys.includes(code);
    if(code!=='Tab'&&!held&&!id)return;
    e.preventDefault();unlock();
    if(code==='Tab'){
      const ids=Array.from(new Set(hot.map(b=>b.id)));
      const i=ids.indexOf(keyboard);
      keyboard=ids[(i+(e.shiftKey?(i===-1?0:-1):1)+ids.length)%ids.length];
      const button=hot.find(b=>b.id===keyboard);
      if(button)say(button.label);
      dirty=true;return;
    }
    if(!e.repeat){
      if(held){
        keys.add(code);keyboard=null;
        if(g.mode==='sail')activate(leftKeys.includes(code)?'left':'right');
      }
      if(id)activate(id);
    }
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  function locate(e){
    const r=canvas.getBoundingClientRect();
    return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    e.preventDefault();unlock();canvas.focus({preventScroll:true});
    pointer=locate(e);keyboard=null;
    const b=at(pointer.x,pointer.y);
    // Keep the hit test on the layout that was visible for the first tap
    // on a convertible or a browser that reports a fine primary pointer.
    if(!usesTouch&&e.pointerType==='touch'){
      usesTouch=true;inputStyle();dirty=true;
    }
    try{canvas.setPointerCapture(e.pointerId)}catch{}
    if(b){
      if(b.id==='left'||b.id==='right')pointers.set(e.pointerId,b.id);
      activate(b.id);
    }else if(g.mode==='photo')drag={id:e.pointerId,x:pointer.x,y:pointer.y,a:g.orbit,z:g.zoom};
  });
  canvas.addEventListener('pointermove',e=>{
    pointer=locate(e);keyboard=null;
    if(drag&&e.pointerId===drag.id){
      g.orbit=drag.a+(pointer.x-drag.x)*TAU/W;
      g.zoom=clamp(drag.z+(pointer.y-drag.y)*1.33/H,.68,1.6);
      g.photoNote='';
    }
    dirty=true;
  });
  canvas.addEventListener('pointerleave',()=>{pointer=null;dirty=true});
  for(const name of ['pointerup','pointercancel','lostpointercapture']){
    canvas.addEventListener(name,e=>{
      pointers.delete(e.pointerId);
      if(e.pointerId===drag?.id)drag=null;
      if(e.pointerType==='touch')pointer=null;
    });
  }
  canvas.addEventListener('wheel',e=>{
    if(g.mode==='photo'){
      e.preventDefault();
      g.zoom=clamp(g.zoom+Math.sign(e.deltaY)*.056,.68,1.6);
    }
  },{passive:false});
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  function steer(dt){
    const hold=[...pointers.values()];
    const dir=Number(rightKeys.some(k=>keys.has(k))||hold.includes('right'))-
      Number(leftKeys.some(k=>keys.has(k))||hold.includes('left'));
    g.steer=g.finale?0:dir;
    if(g.mode==='photo')g.orbit+=dir*dt*1.3;
  }
  function inactive(){
    save();music.quiet();
    if(g.mode==='sail'&&!g.finale)mode('pause');
    pointers.clear();keys.clear();drag=null;last=0;
  }
  window.addEventListener('blur',inactive);
  window.addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)inactive();last=0});
  window.addEventListener('resize',resize);
  function blit(){
    new Int32Array(frame.data.buffer).set(screen);
    ctx.putImageData(frame,0,0);
  }
  function loop(now){
    const dt=last?clamp((now-last)*.001,0,.12):0;
    last=now;
    if(!document.hidden){
      steer(dt);
      const n=max(1,Math.ceil(dt*60));
      for(let j=0;j<n;j++)step(g,dt/n);
      if(g.mode==='sail'){
        saveClock+=dt;announceClock+=dt;
        if(saveClock>4)save();
        const id=destination(g);
        if(announceClock>6&&id>=0&&!keyboard){
          const o=homes[id],d=range(g.b,o);
          say(o.name+', '+Math.ceil(d)+' metres. '+(d<=reach?'Ring the bell.':touchUI?'Tap Auto-sail.':'Press G for auto-sail.'));
          announceClock=0;
        }
      }
      const events=g.events.splice(0);
      for(const e of events){
        if(e.name==='kindle'){say(homes[e.id].name+' is alight. '+count(g)+' of seven.');save()}
        if(e.name==='ending'){dirty=true;say('All seven lights are burning. The skywhales have come home.');save()}
      }
      music.update(g,events);
      if(dirty||g.mode==='title'||g.mode==='sail'||g.mode==='photo'||g.mode==='ending'){
        const focus=keyboard||(pointer&&at(pointer.x,pointer.y)?.id);
        render(g,focus);
        if(keyboard){
          const b=hot.find(b=>b.id===keyboard);
          if(b)for(const s of [-1,1])star(b.x+b.w*.5+s*(b.w*.5+2),b.y+b.h*.5,2,mint);
        }
        blit();dirty=false;
        canvas.style.cursor=pointer&&at(pointer.x,pointer.y)?'pointer':g.mode==='photo'?'grab':'default';
      }
    }
    requestAnimationFrame(loop);
  }
  resize();loop(0);
})();
