// The whole drop pivots where the rope enters the ceiling. Only the braid
// extends, so the brass handle keeps its shape under tension.
window.makePullCord=function(button,low,switchLight){
  const drop=button.querySelector('.cord-drop');
  const pose=(length,angle)=>'rotate('+angle+'deg) translateY('+length+'px)';
  let grip,swing;
  function release(tap=false){
    const {length=0,angle=0}=grip||{};
    grip=null;
    drop.style.transform='';
    swing?.cancel();
    if(low.matches||!drop.animate)return;
    const turn=Math.abs(angle)>1?angle:2.8;
    const frames=tap?[pose(0,0),pose(26,-1.8)]:[pose(length,angle)];
    frames.push(pose(-4,-turn*.57),pose(2,turn*.32),pose(0,-turn*.15),pose(0,0));
    swing=drop.animate(frames.map(transform=>({transform,easing:'ease-in-out'})),{duration:tap?710:630});
  }
  function pull(e){
    if(e.pointerId!==grip?.id)return;
    const dx=e.clientX-grip.x,dy=e.clientY-grip.y;
    if(Math.hypot(dx,dy)>9)grip.moved=true;
    grip.length=dy<0?Math.max(-5,dy*.22):64*(1-Math.exp(-dy/64));
    grip.angle=Math.max(-13,Math.min(13,-dx*.32));
    drop.style.transform=pose(grip.length,grip.angle);
    if(!grip.switched&&dy>=18&&dy>Math.abs(dx)*.65){
      grip.switched=true;
      switchLight();
    }
  }
  button.onpointerdown=e=>{
    if(grip||e.button!==0||!e.isPrimary)return;
    swing?.cancel();
    button.setPointerCapture(e.pointerId);
    grip={id:e.pointerId,x:e.clientX,y:e.clientY};
  };
  button.onpointermove=pull;
  button.onpointerup=e=>{
    if(e.pointerId!==grip?.id)return;
    pull(e);
    if(!grip.moved)switchLight();
    release(!grip.moved);
  };
  button.onpointercancel=button.onlostpointercapture=e=>{
    if(e.pointerId===grip?.id)release();
  };
  window.addEventListener('blur',()=>{if(grip)release()});
  // The synthetic click after a pointer release must not switch twice.
  button.onclick=e=>{
    if(e.detail===0&&!grip){switchLight();release(true)}
  };
};
