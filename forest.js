(() => {
'use strict';
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const body=document.body,view=$('#view'),world=$('#world'),read=$('#read'),dialog=$('#pop');
const air=$('#air'),ctx=air.getContext('2d'),pet=$('#cat'),foot=$('#foot');
const yifan=$('#yifan'),speech=$('#greeting'),bell=$('#chime'),ring=makeWindChime(bell);
const compass=$('#compassBtn'),tools=$('#tools');
const low=matchMedia('(prefers-reduced-motion: reduce)');
const paths={forest:'',room:'#room',library:'#library',journal:'#journal',projects:'#projects'};
const pins={library:$('#books'),projects:$('#wall'),journal:$('#writing'),south:$('#wayout')};
const {sin,cos,min,max,abs,hypot,PI}=Math,TAU=2*PI;
const clamp=(v,a=0,b=1)=>max(a,min(b,v)),mix=(a,b,v)=>a+(b-a)*v;
const ease=v=>v*v*(3-2*v);
const toURL=name=>window.illustrations?.[name]||('art/'+name+'.webp');
const sound=window.forestSound;
body.style.setProperty('--figure','url("'+toURL('yifan')+'")');
const life=makeLife(ctx,project,low);
let W=0,H=0,mobile,space,mode='forest',target='forest',locked=false;
const props=makeProps(ctx,project,low,toURL);
const windows=makeWindows(project,(wall,u,v)=>space?.windowPoint(wall,u,v),toURL,sound,low);
let cleanBook=null,night=false,last=0,now=0,nightMix=0,transition=0;
let move=0,bob=0,stepSound=0,tween=null,drag=null,moved=false,hover=null,walkPoint=null;
let px=0,py=0,lookX=0,lookY=0;
let timer,active=true;
const start={x:0,z:0,yaw:0,pitch:0,zoom:1};
const eye={...start},goal={...eye},here={...eye};
const destinations={
  projects:{x:-.34,z:-2.1,yaw:0,pitch:.016,zoom:2.07},
  library:{x:-1.42,z:-1.22,yaw:-.449,pitch:-.04,zoom:1.58},
  journal:{x:1.04,z:-.78,yaw:.823,pitch:-.224,zoom:1.6}
};
const held=new Set();
const isDetail=n=>!!destinations[n];
const isWalking=()=>mode==='room'&&!locked&&!dialog.open&&!windows.viewing;
const atHash=()=>Object.keys(paths).find(n=>paths[n]===location.hash.split('/')[0])||'forest';
function menu(on){
  tools.hidden=!on;compass.setAttribute('aria-expanded',String(on))
}
// Keep the marker on the painted shelf even when WebGL is unavailable.
let roomPan=.5;
function panBackdrop(dx){
  const overflow=1672*crop(false).k-W;
  if(overflow<=0)return;
  roomPan=clamp(roomPan-dx/overflow);
  fallback();active=true
}
function crop(home){
  const iw=home&&mobile?941:1672,ih=home&&mobile?1672:941;
  const k=max(W/iw,H/ih);
  return {k,x:(W-iw*k)*(home?(mobile?.5:.67):roomPan),y:(H-ih*k)*.5}
}
function project(u,v,home,wall){
  if(space&&wall)return space.windowPoint(wall,u,v);
  if(space)return space.project(u,v,home);
  const c=crop(home);
  return {x:u*c.k+c.x,y:v*c.k+c.y,in:true}
}
function locate(x,y,home){
  if(space)return space.locate(x,y,home);
  const c=crop(home);
  return {u:(x-c.x)/c.k,v:(y-c.y)/c.k}
}
function fallback(){
  if(space)return;
  let image=transition<.5?(mobile?(night?'portrait-night':'portrait'):(night?'moon':'forest')):(night?'evening':'gallery');
  view.style.backgroundImage='url("'+toURL(image)+'")';
  const pan=transition<.5?(mobile?.5:.67):roomPan;
  view.style.backgroundPosition=pan*100+'% 50%';
  window.projectBackdrop?.(view,toURL,transition>=.5,night,mobile,pan);
}
function layout(){
  W=innerWidth;H=innerHeight;mobile=W/H<.8;
  const ratio=min(1.5,devicePixelRatio);
  air.width=W*ratio;air.height=H*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);
  space?.resize(W,H);fallback();menu(false);life.reset();props.reset();active=true
}
layout();
window.addEventListener('resize',layout);
window.makeCat(pet);
function restore(){
  walkPoint=null;hover=null;drag=null;px=py=0;held.clear();
  Object.values(pins).forEach(b=>b.classList.remove('hover'));
  foot.style.display='none';view.style.cursor='';life.reset();props.reset();quiet();
}
function setScene(name){
  mode=name;body.dataset.view=name;
  if(name==='forest')roomPan=.5;
  body.classList.toggle('reading',isDetail(name));
  world.inert=isDetail(name);
  sound.scene(name!=='forest',night)
}
function fly(from,to,speed,callback){
  const end={...to};
  end.yaw=from.yaw+Math.atan2(sin(to.yaw-from.yaw),cos(to.yaw-from.yaw));
  tween={from:{...from},to:end,at:performance.now(),duration:low.matches?1:speed,done:callback};
}
function finish(){
  locked=false;body.classList.remove('busy');
  Object.assign(goal,eye);
  if(mode==='room'){
    view.focus({preventScroll:true});
  }
}
function reading(name,index){
  setScene(name);
  read.hidden=false;
  sound.play('book');
  if(name==='projects')cleanBook=openProjects(read,toURL);
  else if(name==='library')cleanBook=openCabinet(read,toURL);
  else cleanBook=openJournal(read,toURL);
  finish();
}
function unmount(){
  cleanBook?.();cleanBook=null;read.hidden=true;read.replaceChildren();
}
function go(name,index=0,update=true){
  if(!Object.hasOwn(paths,name))return;
  if(update&&name==='room'&&cleanBook?.putBack?.())return;
  menu(false);restore();
  if(locked&&target===name)return;
  const before=mode;
  if(update&&location.hash!==paths[name]){
    // The explicit return button should pop a visit made from this gallery.
    // Direct links have no such entry and should keep the visitor on the site.
    try{
      const to=paths[name]||location.pathname+location.search;
      const returning=name==='forest'||(name==='room'&&isDetail(before));
      if(returning&&history.state?.galleryFrom===name){history.back();return}
      if(returning)history.replaceState(history.state,null,to);
      else history.pushState({galleryFrom:atHash()},'',to);
    }catch{}
  }
  target=name;
  active=true;locked=true;body.classList.add('busy');
  if(isDetail(before))unmount();
  const focus=()=>{
    if(name==='room'){setScene('room');finish();return}
    Object.assign(here,eye);
    setScene(name);
    fly(eye,destinations[name],760,()=>reading(name,index))
  };
  if(name==='forest'){
    if(transition<.001){tween=null;setScene('forest');finish();fallback();return}
    setScene('room');
    const exit=()=>fly({...start,q:transition},{...start,q:0},1550,()=>{
      transition=0;setScene('forest');finish();fallback()
    });
    if(abs(eye.yaw)+abs(eye.pitch)+abs(eye.x)+abs(eye.z)>.06)fly(eye,start,540,exit);
    else exit();
    return;
  }
  if(transition<.999){
    setScene('room');sound.play('enter');
    fly({...eye,q:transition},{...start,q:1},name==='room'?2050:1390,()=>{
      transition=1;fallback();focus()
    });
  }else if(name==='room'){
    setScene('room');
    fly(eye,isDetail(before)?here:start,620,finish)
  }else focus()
}
for(let b of $$('[data-to]'))b.onclick=()=>go(b.dataset.to);
compass.onclick=()=>menu(tools.hidden);
window.addEventListener('pointerdown',e=>{
  if(!e.target.closest('footer'))menu(false);
  if(!e.target.closest('#yifan'))quiet()
});
window.addEventListener('popstate',()=>{
  if(windows.viewing)$('#outlook').close();
  if(dialog.open)dialog.close();
  if(mode===atHash()&&cleanBook?.sync)cleanBook.sync();
  else go(atHash(),0,false)
});
$('#reset').onclick=()=>{roomPan=.5;fallback();go('room')};
const cord=$('#light');
makePullCord(cord,low,()=>{
  if(locked||isDetail(mode)||dialog.open||windows.viewing)return;
  menu(false);quiet();
  night=!night;
  cord.setAttribute('aria-pressed',String(night));
  cord.setAttribute('aria-label',night?'拉灯绳，切换到白天':'拉灯绳，切换到夜晚');
  body.classList.toggle('night',night);
  sound.play('lamp',.65);
  sound.scene(mode!=='forest',night);fallback();active=true
});
function contact(){
  quiet();menu(false);held.clear();
  $('#status').textContent='';dialog.showModal()
}
window.greetYifan=contact;
function quiet(){
  clearTimeout(timer);speech.hidden=true;yifan.classList.remove('hello')
}
function greet(){
  if(locked||dialog.open)return;
  if(!speech.hidden||yifan.hidden||isDetail(mode))return contact();
  held.clear();menu(false);stopWalking();
  yifan.classList.add('hello');speech.hidden=false;
  sound.play('hello');
  timer=setTimeout(contact,1500)
}
$('#dismiss').onclick=()=>dialog.close();
dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect();
  if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()
};
$('#copyEmail').onclick=async()=>{
  let text=$('.addr a');
  try{await navigator.clipboard.writeText(text.textContent);$('#status').textContent='已复制邮箱地址'}
  catch{getSelection().selectAllChildren(text);$('#status').textContent=document.execCommand('copy')?'已复制邮箱地址':'已选中，请复制'}
};
pet.onclick=()=>sound.play('cat');
read.addEventListener('click',e=>{
  if(e.target.closest('[data-desk-prop]'))return;
  if(e.target.closest('button'))sound.play(e.target.closest('.pw-world')?'select':'paper')
},true);
function nudge(dx,dz){
  const c=cos(goal.yaw),s=sin(goal.yaw);
  goal.x=clamp(goal.x+dx*c+dz*s,-1.78,1.78);
  goal.z=clamp(goal.z+dx*s-dz*c,-2.33,1.61);
}
function stopWalking(){goal.x=eye.x;goal.z=eye.z;walkPoint=null}
function mousePick(x,y,action){
  const home=mode==='forest';
  // Routes come only from the marker button pressed by the visitor. Raycasts
  // resolve local objects or the floor, never a destination.
  if(action)return {to:action,home,explicit:true,...(action==='chime'?locate(x,y,home):null)};
  const p=locate(x,y,home);
  if(p){
    const to=life.hit(p.u,p.v,home,mobile);
    if(to)return {to,home,...p}
  }
  if(!home&&space)return space.pick(x,y);
  return null
}
function track(e){
  if(locked||isDetail(mode)||dialog.open)return;
  const pick=mousePick(e.clientX,e.clientY,e.target.closest('[data-action]')?.dataset.action);
  hover=pick?.to;
  view.style.cursor=hover==='step'?'crosshair':hover?'pointer':mode==='room'?'grab':'';
  life.hover(pick?.u!=null&&hover!=='step'&&!Object.hasOwn(paths,hover)?pick:null);
  for(let k in pins)pins[k].classList.toggle('hover',hover===k||(k==='south'&&hover==='forest'));
  if(hover==='step'&&e.pointerType!=='touch'){
    foot.style.display='block';foot.style.left=e.clientX+'px';foot.style.top=e.clientY+'px'
  }else foot.style.display='none'
}
function act(p,x,y){
  if(!p||locked||dialog.open||isDetail(mode))return;
  const {to,u,v,home}=p;
  if(Object.hasOwn(paths,to)){
    if(p.explicit)go(to);
    return
  }
  if(to.startsWith('look-')){held.clear();stopWalking();windows.look(Number(to.slice(5)));return}
  if(to==='shutter'||to.startsWith('shutter-')){
    windows.toggle(to==='shutter'?0:Number(to.slice(8)));return
  }
  if(to==='step'){
    const gx=clamp(p.x,-1.78,1.78),gz=clamp(p.z,-2.33,1.61);
    if(hypot(gx-eye.x,gz-eye.z)>.08){
      goal.x=gx;goal.z=gz;walkPoint={x:gx,z:gz};
      foot.style.display='block';foot.style.left=x+'px';foot.style.top=y+'px';
      foot.classList.remove('step');void foot.offsetHeight;foot.classList.add('step');
      setTimeout(()=>foot.style.display='none',690)
    }
    return
  }
  if(to==='hello')return greet();
  if(to==='mail')return contact();
  const localSound={knock:'knock',path:'path',lantern:'lamp',ladder:'ladder',book:'bookFlip',frame:'frame',ink:'ink',bench:'bird',chair:'leaves',stairs:'bloom',hall:'chime'};
  if(Object.hasOwn(localSound,to)){
    sound.play(localSound[to],clamp(2*x/W-1,-1,1));
    props.trigger(to,u,v,home,mobile,p.wall);
    if(!low.matches&&(to==='ink'||to==='book')){
      pins[to==='ink'?'journal':'library'].animate([{opacity:1},{opacity:.28,offset:.1},{opacity:.28,offset:.85},{opacity:1}],2000)
    }
    return
  }
  if(to==='sun')return cord.click();
  if(to==='chime')ring();
  const lamp=['pendant','desk','rail'].includes(to);
  sound.play(lamp?'lamp':to,clamp(2*x/W-1,-1,1));
  if(u!=null)life.trigger(to,u,v,home,p.wall)
}
world.addEventListener('pointerdown',e=>{
  if(locked||e.button!==0||dialog.open||isDetail(mode)||drag||e.target.closest('#cat'))return;
  world.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,action:e.target.closest('[data-action]')?.dataset.action};
  moved=false;life.hover(null)
});
world.addEventListener('pointermove',e=>{
  if(drag&&drag.id===e.pointerId){
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(hypot(e.clientX-drag.ox,e.clientY-drag.oy)>(e.pointerType==='touch'?9:4))moved=true;
    if(isWalking()&&moved&&!space)panBackdrop(dx);
    if(isWalking()&&moved&&space){
      quiet();view.style.cursor='grabbing';foot.style.display='none';
      goal.yaw-=dx*(mobile?.0047:.00315);
      goal.pitch=clamp(goal.pitch+dy*.0026,-.67,.51);
      walkPoint=null;px=py=0
    }
    drag.x=e.clientX;drag.y=e.clientY;
  }else if(e.pointerType==='mouse'&&!locked&&!isDetail(mode)){
    if(mode==='room'){
      px=(e.clientX/W-.5)*.031;py=(e.clientY/H-.5)*.022
    }
    track(e)
  }
});
world.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const action=drag.action;drag=null;
  // Releasing beyond the medallion, even on a short touch, cancels navigation.
  if(action&&!moved&&document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-action]')?.dataset.action!==action)return;
  if(mode==='room')view.style.cursor='grab';
  if(!moved)act(mousePick(e.clientX,e.clientY,action),e.clientX,e.clientY)
});
world.addEventListener('click',e=>{
  const el=e.target.closest('[data-action]');
  if(!el||e.detail!==0)return;
  const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
  act(mousePick(x,y,el.dataset.action),x,y)
});
world.onpointercancel=()=>{drag=null};
world.onpointerleave=()=>{if(!drag){
  foot.style.display='none';px=py=0;life.hover(null);
  Object.values(pins).forEach(b=>b.classList.remove('hover'))
}};
world.addEventListener('wheel',e=>{
  if(!isWalking()||e.ctrlKey||!space)return;
  e.preventDefault();quiet();goal.yaw+=clamp(e.deltaX*.003,-.26,.26);
  nudge(0,clamp(e.deltaY*(e.deltaMode?.18:.006),-.85,.85))
},{passive:false});
window.addEventListener('keydown',e=>{
  if(dialog.open||windows.viewing||e.metaKey||e.ctrlKey||e.altKey)return;
  const k=e.key.toLowerCase();
  if(k==='escape'){
    if(!speech.hidden)return quiet();
    if(!tools.hidden){menu(false);compass.focus();return}
    if(target!=='forest')go(isDetail(target)?'room':'forest');
    return;
  }
  if(locked||isDetail(mode))return;
  if(k==='4')return greet();
  if(mode==='room'&&['1','2','3'].includes(k)){
    const b=pins[['','projects','library','journal'][+k]];
    if(!b.hidden)b.focus({preventScroll:true});
    return
  }
  if(!isWalking())return;
  if(!space){
    if(k==='arrowleft'||k==='arrowright'){e.preventDefault();panBackdrop((k==='arrowleft'?1:-1)*W*.3)}
    return
  }
  if(['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright'].includes(k)){
    e.preventDefault();quiet();
    if(!held.size)stopWalking();
    held.add(k);px=py=0
  }
});
window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>{held.clear();drag=null});
function physics(dt,ms){
  if(tween){
    const t=clamp((ms-tween.at)/tween.duration),k=ease(t);
    for(let field of Object.keys(start))eye[field]=mix(tween.from[field],tween.to[field],k);
    if('q' in tween.to){
      transition=mix(tween.from.q,tween.to.q,k);
      if(!space)fallback();
      bob=low.matches?0:sin(36*t)*sin(PI*t)*.009;
    }else bob=0;
    if(t===1){
      const cb=tween.done;tween=null;eye.yaw=Math.atan2(sin(eye.yaw),cos(eye.yaw));cb()
    }
  }else if(isWalking()){
    const has=k=>+held.has(k);
    const fwd=has('w')+has('arrowup')-has('s')-has('arrowdown'),side=has('d')-has('a');
    goal.yaw+=(has('arrowright')-has('arrowleft'))*dt*1.55;
    if(fwd||side)nudge(side*dt*1.8,fwd*dt*1.8);
    const dist=hypot(goal.x-eye.x,goal.z-eye.z);
    const len=min(dt*2.4,dist*(1-Math.exp(-dt*10)));
    if(dist>.0001){
      eye.x+=(goal.x-eye.x)*len/dist;eye.z+=(goal.z-eye.z)*len/dist;
      move+=len;
      if(move-stepSound>.55){sound.play('walk');stepSound=move}
    }
    bob=low.matches?0:.018*sin(move*6)*clamp(dist*10);
    const a=1-Math.exp(-dt*15);
    eye.yaw=mix(eye.yaw,goal.yaw,a);eye.pitch=mix(eye.pitch,goal.pitch,a);
  }
  const smooth=low.matches?1:1-Math.exp(-dt*4);
  lookX=mix(lookX,low.matches?0:px,smooth);lookY=mix(lookY,low.matches?0:py,smooth);
  nightMix=mix(nightMix,night?1:0,smooth)
}
function place(el,x,y){
  el.style.transform='translate3d('+x+'px,'+y+'px,0)'
}
function chimeLayout(){
  const u=mobile?226:342,v=mobile?36:182;
  const p=project(u,v,true),q=project(u,v-20,true);
  const w=clamp((mobile?94:97)*hypot(p.x-q.x,p.y-q.y)/20,36,115);
  const x=clamp(p.x,w*.6,W-.6*w),y=min(p.y,H*.12);
  bell.hidden=!p.in||y+3*w<0||y>H;
  if(!bell.hidden){
    bell.style.width=w+'px';bell.style.height=w*3+'px';place(bell,x-w/2,y)
  }
}
// The bench is painted at a different scale in each view. Project the seat
// and a vertical reference at the same depth to keep the shoes on the floor.
function readerLayout(outside){
  const [u,v,size]=outside?(mobile?[511,970,104]:[1138,565,102]):[675,614,264];
  const p=project(u,v,outside);
  const q=(!outside&&space)?space.seatReference(u,v):project(u,v-100,outside);
  const h=size*hypot(p.x-q.x,p.y-q.y)/100,w=h*.5;
  const x=p.x,y=p.y-h*.68;
  yifan.hidden=!p.in||x+w/2<0||x-w/2>W||y+h<0||y>H||h>H*3;
  if(!yifan.hidden){
    yifan.style.width=w+'px';yifan.style.height=h+'px';place(yifan,x-w/2,y)
  }
  return {x,y,h}
}
function pinLayout(){
  if(isDetail(mode))return;
  // Keep the reader and the cat attached to the moving camera's view. Fade them
  // only while the visitor passes through the painted doorway.
  const outside=transition<.6,gate=$('#enter');
  const fade=outside?1-clamp((transition-.17)/.27):clamp((transition-.88)/.12);
  if(locked)world.style.setProperty('--arrival',String(fade));
  if(fade===0)return;
  const front=!outside&&project(810,477,false);
  const forward=!space||(front.in&&front.x>-.55*W&&front.x<1.55*W&&front.y>0&&front.y<H);
  const a=readerLayout(outside);
  gate.hidden=!outside;
  if(outside){
    const p=mobile?project(522,1052,true):project(1148,622,true);
    // Leave the full entrance button below her shoes on small landscapes.
    place(gate,p.x-23,min(H-51,max(p.y-23,a.y+a.h)));
    chimeLayout();
    bell.style.opacity=String(1-clamp(transition/.16))
  }else bell.hidden=true;
  const marks={library:[378,509],projects:[801,476],journal:[1450,621]};
  for(const [name,b] of Object.entries(pins)){
    if(outside){b.hidden=true;continue}
    const p=marks[name]?project(...marks[name],false):space?.position('south');
    const visible=p?.in&&p.x>=23&&p.x<=W-23&&p.y>23&&p.y<H-23;
    const edge=name==='journal'&&forward&&!visible&&W/H<1.44;
    b.hidden=!(visible||edge);
    if(b.hidden)continue;
    b.classList.toggle('edge',edge);
    place(b,edge?W-55:p.x-23,edge?H*.705-23:p.y-23)
  }
  if(!speech.hidden){
    const w=speech.offsetWidth,h=speech.offsetHeight,left=clamp(a.x-w/2,8,W-w-8);
    const head=a.y+.096*a.h,below=head<h+26;
    speech.classList.toggle('below',below);
    speech.style.setProperty('--tail',clamp(a.x-left,20,w-20)+'px');
    speech.style.left=left+'px';speech.style.top=(below?a.y+.97*a.h+13:head-h-12)+'px'
  }
  const p=space?.position('cat',outside)||project(...(outside?(mobile?[628,1042]:[1267,635]):[1212,837]),outside);
  pet.hidden=!p.in||p.x<0||p.x>W||p.y>H+80;
  if(!pet.hidden){
    const w=clamp(p.w||(outside?96:132)*crop(outside).k,45,W*.4);
    pet.style.width=w+'px';pet.style.height=w*.5625+'px';
    place(pet,p.x-w*.5,p.y-w*.5625)
  }
}
// Small drifting seeds, luminous insects and articulated butterflies inhabit the air.
const dots=Array.from({length:73},(_,i)=>[Math.random(),Math.random(),Math.random(),i*2.417]);
function motes(t){
  ctx.clearRect(0,0,W,H);
  if(isDetail(mode)||low.matches)return;
  let alpha=mode==='forest'?1:.6;
  const yaw=eye.yaw/TAU;
  for(const [x,y,a,j] of dots){
    const u=((x+.038*sin(t*.24+j)-yaw*3-eye.x*.041)%1+1)%1;
    const v=y*.95+sin(t*.37+j)*.037;
    const radius=(1.4+.95*sin(j+t*1.4))*max(.75,W/1800);
    ctx.globalAlpha=alpha*(.23+.47*a);
    ctx.fillStyle=night?'#ffef65':'#fffab2';
    if(night){ctx.shadowColor='#fff416';ctx.shadowBlur=10;ctx.globalAlpha*=.86+.14*sin(j+t)}
    ctx.beginPath();ctx.arc(u*W,v*H,radius,0,TAU);ctx.fill();
    if(night){ctx.fill();ctx.shadowBlur=0}
  }
  if(!night&&mode==='forest'&&!locked){
    // A few leaves roll about their midribs as they descend in the breeze.
    for(let j=0;j<6;j++){
      let f=(t*(.049+.003*j)+j*.317)%1;
      let turn=f*18+j*3.13;
      let u=[.30,.07,.94,.47,.81,.24][j]+.054*sin(turn*.72)+.078*f;
      ctx.save();ctx.translate(W*u,H*(f-.04+.019*sin(turn)));
      ctx.rotate(sin(turn*.82)*1.21+.6);
      ctx.scale(1,.17+.82*abs(cos(turn*.8)));
      ctx.globalAlpha=.91*sin(PI*f);
      let r=(mobile?6:9)+j*.67;
      ctx.fillStyle=['#a1c62f','#eec332','#bee149'][j%3];ctx.strokeStyle='#476d1a';ctx.lineWidth=.8;
      ctx.beginPath();ctx.moveTo(-r,0);ctx.quadraticCurveTo(-r*.1,-r*1.08,r,-r*.25);
      ctx.quadraticCurveTo(r*.1,r*.78,-r,0);ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(-r*1.23,.4);ctx.quadraticCurveTo(0,0,r,-r*.25);ctx.stroke();
      ctx.restore()
    }
    for(let j=0;j<3;j++){
      let k=j*.72+t*.5;
      ctx.save();ctx.translate(W*([.349,.904,.607][j]+.036*cos(k+j)),H*([.55,.514,.789][j]+sin(j+k*1.6)*.036+.013*sin(2.16*k)));
      ctx.scale(mobile?.65:1,mobile?.65:1);ctx.rotate(.24+.48*cos(k*3));
      ctx.scale(.24+.72*abs(sin(t*7+j)),1);ctx.globalAlpha=.95;
      ctx.fillStyle=['#ffe75c','#fff391','#fefddb'][j];ctx.strokeStyle='#9d691b';ctx.lineWidth=.78;
      for(let s of [-1,1]){
        ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(6*s,-16,20*s,-10,5*s,1);
        ctx.bezierCurveTo(11*s,9,s,10,0,0);ctx.fill();ctx.stroke()
      }
      ctx.restore()
    }
  }
  ctx.globalAlpha=1
}
function frame(ms){
  requestAnimationFrame(frame);
  if(document.hidden||windows.viewing)return;
  const busy=locked||drag||held.size||hypot(eye.x-goal.x,eye.z-goal.z)>.006||abs(goal.yaw-eye.yaw)>.005;
  if(!active&&ms-last<(busy?14:31))return;
  const dt=min(.085,(ms-last)/1000);last=ms;now+=dt;
  if(isDetail(mode)&&!locked&&!active)return;
  physics(dt,ms);
  life.tick(dt);
  if(space){
    space.render({fx:life.fx,arrival:transition,night:nightMix,time:low.matches?0:now,pos:eye,look:{x:eye.yaw+lookX,y:eye.pitch-lookY},zoom:eye.zoom,bob});
  }
  windows.layout(W,H,mode==='room'&&transition>.95);
  pinLayout();motes(now);
  if(!locked&&!isDetail(mode)){
    const home=mode==='forest';
    props.paint(now,W,H,home,mobile,nightMix,life.fx);
    life.paint(now,W,H,home,!space);
    if(!home)windows.breeze(ctx,dt)
  }
  active=false;
}
async function boot(){
  try{
    if(location.protocol==='file:'&&!window.illustrations)throw new Error('Use the packaged offline HTML for local WebGL');
    space=await createSpace(THREE,view,toURL,mobile);
    view.style.backgroundImage='none';layout();
    view.firstChild.addEventListener('webglcontextlost',e=>{e.preventDefault();space=null;view.replaceChildren();fallback();body.classList.add('still')});
  }catch(e){console.warn('Static illustration mode:',e.message);body.classList.add('still');fallback()}
  body.classList.add('ready');
  if(atHash()!=='forest'&&target==='forest'){
    transition=1;fallback();go(atHash(),0,false)
  }
  frame(performance.now());
}
boot();
})();
