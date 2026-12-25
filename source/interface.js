'use strict';
let hot=[],hover=null;
let touchUI=false,largePrint=false;
function configureUI(touch,scale){
  touchUI=touch;
  // Each glyph is seven pixels tall. Double the lettering when the
  // canvas would otherwise display capitals smaller than 13 CSS pixels.
  largePrint=touch&&scale<1.85;
}
function wrapText(text,width,s){
  const lines=[];
  let line='';
  for(const word of text.split(/\s+/)){
    const next=line?line+' '+word:word;
    if(line&&widthOf(next,s)>width){lines.push(line);line=word}
    else line=next;
  }
  if(line)lines.push(line);
  return lines;
}
const slate=ink(0x252245),goldEdge=ink(0xc78349),skyBlue=ink(0x354472);
function hit(id,x,y,w,h,label=id){
  hot.push({id,x:x-w/2,y:y-h/2,w,h,label});
  return id===hover;
}
function at(x,y){
  for(let j=hot.length-1;j>=0;j--){
    const b=hot[j];
    if(x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)return b;
  }
}
function cutBox(x,y,w,h,c,corner=3,a=1){
  x=round(x-w/2);y=round(y-h/2);
  rect(x,y+corner,w,h-corner*2,c,a);
  for(let i=1;i<=corner;i++){
    rect(x+i,y+corner-i,w-i*2,1,c,a);
    rect(x+i,y+h-corner+i-1,w-i*2,1,c,a);
  }
}
function outline(x,y,w,h,border=goldEdge,bg=navy){
  cutBox(x,y+2,w+2,h+2,navy,4,.66);
  cutBox(x,y,w,h,border);
  cutBox(x,y,w-2,h-2,bg,2);
}
function button(id,label,x,y,w,h,bright=false,s=1){
  const over=hit(id,x,y,w,h,label);
  const edge=over?white:bright?cream:goldEdge;
  cutBox(x,y+2,w+2,h+2,navy,4);
  cutBox(x,y+1,w,h,bright?ink(0xc65731):ink(0x4c2843),3);
  cutBox(x,y-1,w,h-2,edge,3);
  cutBox(x,y-1,w-2,h-4,bright?(over?cream:yellow):over?skyBlue:slate,2);
  type(label,x,y-1-round(3.5*s),bright?umber:cream,s);
}
function arrow(x,y,a,c,size=6){
  function p(dx,dy){return [x+(dx*cos(a)+dy*sin(a))*size,y+(dx*sin(a)-dy*cos(a))*size]}
  for(const s of [-1,1]){
    line(...p(0,1),...p(.73*s,-.7),c);
    line(...p(.73*s,-.7),...p(0,-.32),c);
    line(...p(0,-.32),...p(0,.97),c);
    for(let k=0;k<4;k++)line(...p(.16*s*k,-.34-k*.08),...p(0,.88),c);
  }
}
function symbol(id,x,y,c){
  x=round(x);y=round(y);
  switch(id){
    case 'sound':case 'quiet':
      rect(x-7,y-2,4,5,c);
      for(let i=1;i<=6;i++)rect(x+i-7,y-i,1,2*i+1,c);
      if(id==='sound'){
        for(const s of [3,6]){
          line(x+s-1,y-s+1,x+s,y-s+2,c);line(x+s,y-s+2,x+s,y+s-2,c);line(x+s,y+s-2,x+s-1,y+s-1,c);
        }
      }else{
        line(x+2,y-2,x+6,y+2,c);line(x+6,y-2,x+2,y+2,c);
      }break;
    case 'pause':rect(x-4,y-5,3,11,c);rect(x+2,y-5,3,11,c);break;
    case 'close':for(const s of [-1,1])for(let k=0;k<2;k++)line(x-4+k,y+4*s,x+4+k,y-4*s,c);break;
    case 'chart':
      for(let i=0;i<3;i++){
        const a=(i%2)*3,b=3-a,u=x-7+i*5;
        for(const s of [-1,1])line(u,y+5*s+a-2,u+5,y+5*s+b-2,c);
        line(u,y-7+a,u,y+3+a,c);
      }
      line(x+8,y-4,x+8,y+6,c);break;
    case 'bell':
      rect(x-1,y-7,3,2,c);rect(x-2,y-5,5,2,c);rect(x-3,y-4,7,6,c);
      rect(x-4,y,9,3,c);rect(x-5,y+2,11,2,c);rect(x-1,y+5,3,1,c);break;
    case 'light':
      rect(x-2,y,5,6,c);rect(x-3,y+5,7,1,c);rect(x-3,y-1,7,1,c);
      rect(x-1,y-4,3,2,c);rect(x-2,y-5,5,1,c);dot(x,y-6,c);
      line(x-4,y-3,x-7,y-2,c);line(x+4,y-3,x+7,y-2,c);break;
    case 'sail':
      line(x,y-6,x,y+3,c);rect(x-5,y+4,11,1,c);rect(x-4,y+5,9,1,c);
      for(let i=1;i<=4;i++)rect(x-i,y-6+2*i,1,9-2*i,c);
      for(let i=1;i<=4;i++)rect(x+1+i,y-5+2*i,1,9-2*i,c);break;
    case 'stop':rect(x-4,y-4,9,9,c);break;
  }
}
function iconButton(id,icon,x,y,label,size=26){
  const over=hit(id,x,y,size+3,size+3,label);
  outline(x,y,size,size,over?white:goldEdge,over?skyBlue:navy);
  symbol(icon,x,y,over?white:cream);
}
function titlePage(g){
  const slim=W/H<1.23;
  const x=slim?W*.5:max(W*.245,W*.5-F*.445);
  const s=min(H*(slim?.009:.0101),W*(slim?.0113:.00593));
  const y=slim?H*.094:H*.149;
  logo(x,y,s,g.t);
  const by=round(H*(slim?.82:.63)),big=H>=312;
  const start=g.haveSave?'Continue':'Set sail';
  const w=big?142:123;
  button('start',start,x,by,w,largePrint?40:big?34:30,true,2);
  for(const d of [-1,1])star(x+d*(w*.5-13),by-2,2,umber);
  const yy=min(H-21,by+(largePrint?47:39)),over=hit('help',x,yy,largePrint?160:114,largePrint?38:24,'How to play');
  cutBox(x,yy,largePrint?152:104,largePrint?31:20,navy,6,.77);
  shadowText('HOW TO PLAY',x,yy-(largePrint?8:4),over?yellow:white,largePrint?2:1,'center',largePrint?1:2);
  const pad=largePrint?29:24;
  iconButton('mute',g.sound?'sound':'quiet',W-pad,H-pad,g.sound?'Mute':'Enable sound',largePrint?36:26);
}
function phoneCompass(g,id){
  const w=min(218,W-166),x=72+w/2,y=32;
  if(id<0){
    outline(x,y,w,42);type('Free sailing',x,y-7,yellow,2);return;
  }
  const o=homes[id],d=range(g.b,o),near=d<=reach&&!g.lit[id],active=g.guide>=0;
  const over=hit('nav',x,y,w,52,near?'Ring bell':active?'Cancel course':'Auto-sail to '+o.name);
  const c=near?yellow:active?mint:cream;
  outline(x,y,w,52,over?white:active?mint:goldEdge,over?skyBlue:navy);
  const xx=x-widthOf(o.name,2)/2-6;
  if(near)symbol('bell',xx,y-11,c);
  else arrow(xx,y-11,wrap(bearing(g.b,o)-g.b.a),c,8);
  type(o.name,x+11,y-18,white,2);
  const action=near?'Ring bell':active?'Cancel':'Auto-sail';
  type(Math.ceil(d)+'m · '+action,x,y+3,c,2);
}
function navPanel(g,id){
  if(largePrint)return phoneCompass(g,id);
  const narrow=W<405,mid=W>468?157:round(W/2),w=narrow?144:184,h=38,y=28;
  if(id<0){
    outline(mid,24,112,26);type('Free sailing',mid,20,yellow);return;
  }
  const o=homes[id],d=range(g.b,o),angle=wrap(bearing(g.b,o)-g.b.a);
  const active=g.guide>=0,near=d<=reach&&!g.lit[id];
  const over=hit('nav',mid,y,w,h,near?'Ring bell':active?'Cancel course':'Auto-sail to '+o.name);
  const c=near?yellow:active?mint:cream;
  outline(mid,y,w,h,over?white:active?mint:goldEdge,over?skyBlue:navy);
  const xx=mid-w/2+16;
  if(near)symbol('bell',xx,y,yellow);
  else arrow(xx,y,angle,c,9);
  type(o.name+'  '+Math.ceil(d)+' m',mid+10,y-11,white);
  type(near?'IN BELL RANGE':active?'Auto-sail · Cancel':touchUI?'Tap Auto-sail':'Auto-sail   [G]',mid+10,y+3,c,1,'center',near?2:1);
}
function HUD(g){
  if(g.finale){
    if(g.finish<3){
      cutBox(W/2,27,largePrint?268:149,largePrint?34:22,navy,5,.85);
      type('Seven lights are burning',W/2,largePrint?20:23,yellow,largePrint?2:1);
    }
    return;
  }
  for(let j=0;j<80;j++)rect(0,H-80+j,W,1,navy,.69*ease(j/45));
  const n=count(g),id=destination(g),mid=round(W/2),msgX=W>468?129:mid;
  const nearby=nearest(g);
  const ready=nearby>=0&&range(g.b,homes[nearby])<=reach;
  const narrow=W<406;
  const big=largePrint,keys=!touchUI&&!narrow;
  const offset=big?26:narrow?19:25,top=big?27:23;
  const over=hit('chart',big?37:33,top,big?64:54,big?42:27,'Sea chart');
  outline(big?37:33,top,big?61:49,big?40:26,over?white:goldEdge,over?skyBlue:navy);
  symbol('light',big?19:21,top,yellow);type(n+'/7',big?46:41,top-(big?7:3),cream,big?2:1);
  iconButton('chart','chart',W-(big?44:34)-offset,top,touchUI?'Sea chart':'Sea chart [M]',big?38:26);
  iconButton('pause','pause',W-offset,top,touchUI?'Pause':'Pause [Esc]',big?38:26);
  navPanel(g,id);
  const y=H-(big?34:narrow?24:27),b=big?42:narrow?32:38;
  for(let i=0;i<2;i++){
    const x=(big?28:narrow?22:32)+i*(b+5);
    const over=hit(i?'right':'left',x,y,b+2,b+2,i?'Steer right':'Steer left');
    const down=i?g.steer>0:g.steer<0;
    outline(x,y,b,b,down||over?white:goldEdge,down||over?skyBlue:navy);
    arrow(x,y,i?PI/2:-PI/2,cream,big?10:7);
  }
  if(keys)shadowText('A / D    Steer',54,y-b/2-13,cream);
  const sail=g.sailing,sw=big?84:narrow?69:88,sx=W-sw/2-(narrow?7:14),bh=big?42:32;
  const selected=hit('speed',sx,y,sw,bh,sail?'Lower sail':'Raise sail');
  outline(sx,y,sw,bh,selected?white:goldEdge,selected?skyBlue:navy);
  symbol(sail?'stop':'sail',sx-sw*.3,y,sail?yellow:mint);
  type(sail?'Stop':'Sail',sx+9,y-(big?7:4),white,big?2:1);
  if(keys)shadowText(sail?'S   Lower sail':'W   Raise sail',sx,y-32,cream);
  const bw=big?122:narrow?102:124;
  const bellOver=hit('bell',mid,y,bw,bh,touchUI?'Ring bell':'Ring bell [Space]');
  const hotBell=ready&&g.bell===0;
  if(hotBell)glow(mid,y,bw*.86,ink(0xff8a28),.47+.12*sin(g.t*3),.55);
  outline(mid,y,bw,bh,hotBell||bellOver?white:goldEdge,hotBell?(bellOver?cream:yellow):bellOver?skyBlue:navy);
  const c=hotBell?umber:g.bell?muted:cream;
  symbol('bell',mid-bw/2+16,y,c);
  type('Ring bell',mid+9,y-(big?7:5),c,big?2:1,'center',big?1:2);
  if(keys)shadowText('[ SPACE ]',mid,y-31,hotBell?yellow:cream);
  if(g.bell>0)rect(mid-bw/2+5,y+bh/2-4,(bw-10)*(1-g.bell/1.65),1,yellow);
  if(big){
    const arrival=g.arrival>0&&!g.notice;
    const message=g.notice?g.message:arrival?homes[g.last].name+' is alight':
      g.hint?'Ring within 42 m of a tower.':
      !g.sailing&&!g.speed&&n>0&&n<7&&!ready&&g.played<45?'Tap Auto-sail or steer.':'';
    if(message){
      const lines=wrapText(message,min(300,W-28),2);
      if(H>480&&g.hint&&!g.notice&&!arrival)lines.unshift('Wake all seven lights.');
      const w=max(...lines.map(s=>widthOf(s,2)))+(arrival?40:20);
      const x=W<500?mid:8+w/2,cy=H>480?y-62:65+lines.length*10+7;
      cutBox(x,cy,w,lines.length*21+10,navy,4,.92);
      lines.forEach((s,i)=>type(s,x,cy-7+(i-(lines.length-1)/2)*21,arrival?yellow:cream,2));
      if(arrival)for(const sign of [-1,1])star(x+sign*(w/2-10),cy,2,yellow);
    }
    return;
  }
  if(g.notice>0){
    const w=widthOf(g.message)+18;
    cutBox(msgX,63,w,19,navy,4,.92);
    type(g.message,msgX,59,cream);
  }else if(g.arrival>0){
    const name=homes[g.last].name+' is alight';
    const w=widthOf(name)+40;
    cutBox(msgX,63,w,20,navy,4,.9);
    type(name,msgX,59,yellow);
    star(msgX-w/2+10,62,2,yellow);star(msgX+w/2-10,62,2,yellow);
  }else if(g.hint||(!g.sailing&&!g.speed&&n>0&&n<7&&!ready&&g.played<45)){
    const message=g.hint?'Wake the seven lights. Ring within 42 m.':'Steer and raise sail, or tap Auto-sail.';
    cutBox(msgX,63,widthOf(message)+18,19,navy,4,.88);
    type(message,msgX,59,cream);
  }
}
function panel(w,h,heading){
  const x=round(W/2),y=round(H/2),top=y-h/2;
  rect(0,0,W,H,navy,.56);
  outline(x,y,w,h,goldEdge,navy);
  const pad=largePrint?24:20;
  cutBox(x,top+pad,w-10,largePrint?39:32,slate);
  type(heading,x,top+pad-7,yellow,2);
  star(x-w/2+pad,top+pad,3,yellow);
  iconButton('back','close',x+w/2-pad,top+pad,'Close',largePrint?34:24);
  return top;
}
function seaChart(g){
  const big=largePrint,slim=W<500,mid=round(W/2);
  const h=min(H-14,big?(slim?578:360):(slim?462:328)),w=min(W-14,big?650:542);
  const top=panel(w,h,'Sea chart'),bottom=top+h;
  const id=g.selected,dest=homes[id],d=range(g.b,dest),near=d<=reach;
  const aside=big?min(324,round(w*.57)):246;
  const details=big?clamp(h-230,152,201):107;
  const mapTop=big?49:43;
  const mapH=h-mapTop-(slim?details:11),mapW=w-(slim?22:aside);
  const mx=mid-w/2+11+mapW*.5,my=top+mapTop+mapH*.5;
  const scale=min((mapW-26)/480,(mapH-20)/440);
  const pos=o=>[round(mx+o.x*scale),round(my+(145-o.z)*scale)];
  const bounds=(x,y)=>abs(x-mx)<mapW*.5-3&&abs(y-my)<mapH*.5-3;
  cutBox(mx,my,mapW,mapH,ink(0x1f3453));
  for(let i=-9;i<=9;i++){
    if(abs(i)*36<mapW/2)rect(mx+i*36,my-mapH/2,1,mapH,skyBlue,.48);
    if(abs(i)*36<mapH/2)rect(mx-mapW/2,my+i*36,mapW,1,skyBlue,.48);
  }
  const rnd=randomStream(891);
  for(let i=0;i<60;i++){
    const x=mx+rnd(-.46,.46)*mapW,y=my+rnd(-.46,.46)*mapH;
    line(x-3,y,x,y-1,skyBlue);line(x,y-1,x+3,y,skyBlue);
  }
  type('N',mx-mapW/2+14,my-mapH/2+7,muted,big?2:1);
  arrow(mx-mapW/2+14,my-mapH/2+(big?32:24),0,muted,5);
  for(const o of shoals){
    const [x,y]=pos(o);
    if(bounds(x,y))oval(x,y,o.r*scale,o.r*scale*.77,ink(0x647687));
  }
  const [bx,by]=pos(g.b),tx=clamp(bx,mx-mapW/2+6,mx+mapW/2-6),ty=clamp(by,my-mapH/2+6,my+mapH/2-6);
  let px=tx,py=ty;
  for(const waypoint of g.preview||[dest]){
    const [x,y]=pos(waypoint);
    const n=round(hypot(px-x,py-y)/4);
    for(let i=0;i<n;i++)dot(mix(px,x,i/n),mix(py,y,i/n),mint);
    px=x;py=y;
  }
  for(let i=0;i<homes.length;i++){
    const [x,y]=pos(homes[i]),lit=g.lit[i];
    const size=big?clamp(floor(94*scale),22,40):24;
    const over=hit('isle'+i,x,y,size,size,homes[i].name);
    const c=i===id||over?white:lit?yellow:muted;
    const r=big?round(size*.33):9;
    if(i===id||over)oval(x,y,r+2,r+2,c);
    oval(x,y,r,r,navy);
    if(lit){glow(x,y,15,ink(0xff8a2f),.52);star(x,y,4,yellow)}
    else symbol('light',x,y,c);
  }
  arrow(tx+1,ty+1,g.b.a,navy,5);arrow(tx,ty,g.b.a,mint,5);
  const cx=slim?mid:mx+mapW/2+(big?(aside-11)/2:115);
  const action=near?(g.lit[id]?'Back to sea':'Ring bell'):'Auto-sail here';
  if(big){
    const area=slim?details:h-mapTop;
    const base=bottom-area,detailWidth=slim?w-24:aside-36;
    const y=base+(slim?23:28),spread=round(detailWidth/2)-19;
    for(const sign of [-1,1]){
      const left=sign<0,xx=cx+sign*spread;
      const over=hit(left?'prev':'next',xx,y+6,40,40,left?'Previous tower':'Next tower');
      cutBox(xx,y+6,33,33,over?skyBlue:slate);
      arrow(xx,y+6,sign*PI/2,yellow,8);
    }
    type(dest.name,cx,y-12,yellow,2);
    type((g.lit[id]?'Alight':'Unlit')+' · '+Math.ceil(d)+' m',cx,y+8,mint,2);
    const lines=wrapText(g.lit[id]?dest.note:'Ring the bell within 42 m to wake this light.',detailWidth,2);
    const go=bottom-(slim?27:42);
    const textY=round((go+y+1)/2)-(lines.length-1)*10-5;
    lines.forEach((s,i)=>type(s,cx,textY+i*20,cream,2));
    button('go',action,cx,go,194,38,true,2);
    return;
  }
  const base=slim?bottom-98:top+79;
  if(!slim){
    type(count(g)+' / 7  LIT',cx,base-25,muted,1,'center',2);
    type('Pick a tower to plot a course.',cx,bottom-24,muted);
  }
  const over1=hit('prev',cx-94,base+8,24,23,'Previous tower'),over2=hit('next',cx+94,base+8,24,23,'Next tower');
  arrow(cx-94,base+8,-PI/2,over1?white:yellow);
  arrow(cx+94,base+8,PI/2,over2?white:yellow);
  type(dest.name,cx,base,yellow,2);
  type((g.lit[id]?'Alight':'Unlit')+'  ·  '+Math.ceil(d)+' m',cx,base+(slim?20:28),mint);
  let lines=g.lit[id]?dest.note.split('\n'):['Ring the bell within 42 m','to wake this light.'];
  lines.forEach((s,i)=>type(s,cx,base+(slim?34:61)+i*12,cream));
  if(!slim){
    for(const y of [base+47,base+96]){
      rect(cx-78,y,156,1,skyBlue);
      star(cx,y,2,muted);
    }
  }
  button('go',action,cx,slim?bottom-24:bottom-60,141,25,true);
}
function touchInstructions(){
  const x=round(W/2),s=largePrint?2:1;
  const w=min(W-14,largePrint?462:326),h=min(H-12,largePrint?472:274);
  const top=panel(w,h,'How to play');
  const rows=[
    ['bell','Ring within 42 m of a tower.'],
    ['sail','Tap Sail to go. Tap Stop to halt.'],
    ['steer','Hold an arrow to steer.'],
    ['course','Tap Auto-sail for the next light.'],
    ['chart','Tap the chart to pick a tower.'],
    ['pause','Pause for sound or postcards.']
  ];
  const narrow=w<386;
  const short=['Ring within 42 m.','Tap Sail to go.','Hold an arrow to turn.','Tap Auto-sail to travel.','Pick a tower on the map.','Sound and postcards.'];
  const full=['Ring within 42 m of a tower to wake its light.','Tap Sail to move. Tap Stop to lower the sail.','Hold an arrow to turn left or right.','Tap Auto-sail to reach the next dark tower.','Open the chart to pick a tower or read its story.','Pause to mute the sound or make a postcard.'];
  const titleY=top+(largePrint?55:47);
  type('Wake all seven lights.',x,titleY,yellow,s);
  const footer=h>(largePrint?380:250);
  const start=titleY+(largePrint?22:16),end=top+h-(largePrint?54:40)-(footer?14*s:0);
  const step=(end-start)/rows.length;
  const ix=x-(largePrint?(narrow?132:170):91);
  rows.forEach(([icon,words],i)=>{
    const y=round(start+step*(i+.5));
    cutBox(ix,y,largePrint?35:28,min(30,round(step)-3),slate);
    if(icon==='steer'){
      arrow(ix-7,y,-PI/2,yellow,5);arrow(ix+7,y,PI/2,yellow,5);
    }else if(icon==='course')arrow(ix,y,.48,mint,7);
    else symbol(icon,ix,y,icon==='sail'?mint:yellow);
    const lines=narrow&&largePrint?(step>=45?wrapText(full[i],252,2):[short[i]]):[words];
    lines.forEach((str,j)=>type(str,ix+(largePrint?28:21),y-round(3.5*s)-(lines.length-1)*10+j*20,cream,s,'left'));
  });
  if(footer)type(largePrint&&narrow?'At sea, the bell calls fish.':'At sea, ring the bell to call the fish.',x,end+3,muted,s);
  button('back','Got it',x,top+h-(largePrint?28:21),largePrint?130:92,largePrint?38:24,true,s);
}
function instructions(g){
  if(touchUI)return touchInstructions();
  const x=round(W/2),h=264,base=panel(min(364,W-14),h,'How to play');
  type('Bring back dawn. Wake all seven lights.',x,base+49,white);
  type('At sea, ring the bell to call the fish.',x,base+61,white);
  const items=[
    ['A / D','Steer left or right'],['W / S','Raise sail or stop'],['Space','Ring within 42 m of a tower'],
    ['G','Auto-sail to the next light'],['M','Open the chart and pick a tower'],
    ['P','Frame a postcard'],['Esc','Pause and sound settings']
  ];
  items.forEach(([keys,txt],i)=>{
    const y=base+84+i*18;
    cutBox(x-93,y+3,49,14,slate);
    type(keys,x-93,y,yellow);type(txt,x-56,y,cream,1,'left');
  });
  type('You can also tap the controls at sea.',x,base+214,muted);
  button('back','Got it',x,base+h-22,92,24,true);
}
function pausePage(g){
  if(largePrint){
    const x=round(W/2),h=min(424,H-14),top=panel(min(W-14,350),h,'Paused');
    const row=(h-84)/6,bh=min(42,row-6);
    const entries=[['back','Resume'],['photo','Postcard mode'],['mute',g.sound?'Sound on':'Sound off'],['help','How to play'],['quit','Title screen'],['reset','New voyage']];
    entries.forEach(([id,label],i)=>{
      const cy=top+49+row*(i+.5);
      if(id==='quit'&&count(g)===7){
        button('replay','Replay ending',x-78,cy,148,bh,false,2);
        button('quit',label,x+78,cy,148,bh,false,2);
      }else button(id,label,x,cy,220,bh,id==='back',2);
    });
    type(g.saved?'Saved on this device':'Saved in this tab',x,top+h-24,muted,2);
    return;
  }
  const x=round(W/2),top=panel(276,264,'Paused');
  button('back','Resume',x,top+62,174,26,true);
  button('photo','Postcard mode',x,top+96,174,25);
  button('mute',g.sound?'Sound on':'Sound off',x,top+128,174,25);
  button('help','How to play',x,top+160,174,25);
  if(count(g)===7){
    button('replay','Replay ending',x-50,top+192,94,25);
    button('quit','Title screen',x+50,top+192,94,25);
  }else button('quit','Title screen',x,top+192,174,25);
  button('reset','New voyage',x,top+224,174,25);
  type(g.saved?'Progress saved on this device':'Progress held in this tab',x,top+246,muted);
}
function resetPage(){
  if(largePrint){
    const x=round(W/2),h=192,top=panel(min(W-14,366),h,'New voyage');
    type('Replace this voyage?',x,top+69,white,2);
    type('All seven lights will reset.',x,top+96,muted,2);
    button('back','Keep sailing',x-78,top+151,146,40,true,2);
    button('restart','Start over',x+78,top+151,146,40,false,2);
    return;
  }
  const x=round(W/2),top=panel(282,151,'New voyage');
  type('Start over with seven dark towers?',x,top+56,white);
  type('This replaces the current voyage.',x,top+72,muted);
  button('back','Keep sailing',x-61,top+114,104,24,true);
  button('restart','Start over',x+61,top+114,104,24);
}
function photoPage(g){
  if(largePrint){
    const x=round(W/2);
    cutBox(x,24,298,32,navy,4,.85);
    type('Drag to orbit · +/- to zoom',x,17,cream,2);
    button('capture','Save postcard',x+5,H-32,152,40,true,2);
    button('back','Back',x+124,H-32,72,40,false,2);
    button('zoomOut','-',x-97,H-32,38,40,false,2);
    button('zoomIn','+',x-142,H-32,38,40,false,2);
    if(g.photoNote)shadowText(g.photoNote,x,H-80,white,2);
    return;
  }
  const x=W/2;
  cutBox(x,20,216,19,navy,4,.8);
  type('Drag to orbit  ·  +/- to zoom',x,16,cream);
  button('capture','Save postcard',x,H-26,124,27,true);
  button('back','Back',x+108,H-26,65,27);
  button('zoomOut','-',x-92,H-26,28,27);
  button('zoomIn','+',x-127,H-26,28,27);
  if(g.photoNote)shadowText(g.photoNote,x,H-56);
}
function endingPage(g){
  if(largePrint){
    const x=round(W/2),h=min(354,H-14),w=min(W-14,432),top=panel(w,h,'First light');
    star(x,top+62,5,yellow);
    type('All seven towers are burning.',x,top+81,white,2);
    const lines=wrapText('For the first time in a hundred years, the skywhales have found their way home.',w-22,2);
    lines.forEach((s,i)=>type(s,x,top+110+i*21,cream,2));
    type(Math.round(g.trip)+' m sailed  ·  7/7 alight',x,top+h-107,mint,2);
    button('back','Keep sailing',x-78,top+h-61,148,40,true,2);
    button('replay','Replay ending',x+78,top+h-61,148,40,false,2);
    type('For Will, with fair winds.',x,top+h-25,muted,2);
    return;
  }
  const x=round(W/2),h=212,top=panel(296,h,'First light');
  star(x,top+57,5,yellow);
  type('All seven towers are burning.',x,top+78,white);
  type('For the first time in a hundred years,',x,top+93,cream);
  type('the skywhales have found their way home.',x,top+106,cream);
  type(Math.round(g.trip)+' m sailed   ·   7/7 alight',x,top+132,mint);
  button('back','Keep sailing',x-57,top+164,106,26,true);
  button('replay','Replay ending',x+57,top+164,106,26);
  type('For Will, with fair winds.',x,top+192,muted);
}
function render(g,focus=null){
  scene(g);
  hot=[];hover=focus;
  switch(g.mode){
    case 'title':titlePage(g);break;
    case 'sail':HUD(g);break;
    case 'chart':seaChart(g);break;
    case 'pause':pausePage(g);break;
    case 'help':instructions(g);break;
    case 'reset':resetPage();break;
    case 'photo':photoPage(g);break;
    case 'ending':endingPage(g);break;
  }
}
