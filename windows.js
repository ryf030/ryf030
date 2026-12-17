window.makeWindows = function(project, side, toURL, sound, low) {
  const $=q=>document.querySelector(q);
  const {abs,min,max,cos,sin,PI}=Math, tau=PI*2;
  const root=$('#casements'),template=$('#lookTemplate'),view=$('#outlook');
  const canvas=view.querySelector('canvas'),ctx=canvas.getContext('2d');
  // Paired paintings are stacked day over night. One descriptor owns the
  // glazing, its focus button and the full-size canvas view of the same place.
  const scenes=[
    {key:'brook',title:'溪桥与小鹿',sight:76,water:[.19,.85,.71,.92]},
    {key:'falls',title:'苔谷双瀑',sight:62,water:[.19,.81,.77,.92]},
    {key:'railway',title:'山间蒸汽火车',sight:49},
    {key:'windmill',title:'向日葵风车',sight:53},
    {key:'grove',title:'橡树上的小屋',sight:50},
    {key:'sails',title:'雪山帆影',sight:49,water:[.20,.79,.65,.96]},
    {key:'pond',title:'竹林锦鲤池',sight:50,water:[.3,.70,.43,.92]}
  ];
  const clamp=(v,a,b)=>max(a,min(v,b));
  const frames=[];
  function picture(key){
    const im=new Image();
    im.decoding='async';im.src=toURL(key);
    return im
  }
  function load(f){
    if(f.day)return;
    const pair=f.key!=='brook';
    f.day=picture(pair?'view-'+f.key:f.key);
    f.night=pair?f.day:picture('brook-night');
    f.button.style.setProperty('--valley','url("'+f.day.src+'")');
    if(!pair)f.button.style.setProperty('--valley-night','url("'+f.night.src+'")');
    else f.button.style.setProperty('--valley-night','var(--valley)')
  }
  function add(wall,label,corners){
    const index=frames.length,scene=scenes[index];
    const marker=template.content.firstElementChild.cloneNode(true);
    marker.dataset.windowIndex=index;marker.dataset.action='look-'+index;
    marker.setAttribute('aria-label','走近窗口看'+scene.title);
    template.before(marker);
    const button=document.createElement('button');
    button.dataset.action='shutter-'+index;
    button.hidden=true;
    button.setAttribute('aria-label','开关'+label);
    button.setAttribute('aria-pressed','false');
    button.style.setProperty('--sight',scene.sight+'%');
    button.dataset.wall=wall;
    button.className=scene.key==='brook'?'desk-view':'pair';
    button.innerHTML='<span class="night-view"></span><span class="glass"><i class="panes"><b></b></i><i class="panes"><b></b></i></span>';
    root.appendChild(button);
    frames.push({...scene,wall,corners,button,marker,open:false})
  }
  add('north','书桌旁的窗户',[[1465,223],[1649,146],[1649,547],[1465,539]]);
  function bay(wall,name,x,y,w,h){
    add(wall,name,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]])
  }
  bay('east','东面第一扇窗',394,30,84,116);
  bay('east','东面第二扇窗',514,30,83,116);
  bay('east','东面第三扇窗',633,30,85,116);
  bay('west','书架间的窗户',168,45,40,98);
  bay('south','后门左窗',21,238,46,104);
  bay('south','后门右窗',297,238,48,104);
  // Homography from a unit rectangle into a projected trapezoid.
  function pose(button,[a,b,c,d]){
    const x1=b.x-c.x,x2=d.x-c.x,x3=a.x-b.x+c.x-d.x;
    const y1=b.y-c.y,y2=d.y-c.y,y3=a.y-b.y+c.y-d.y;
    const det=x1*y2-x2*y1;
    if(det>=-1)return null;
    const g=(x3*y2-x2*y3)/det,h=(x1*y3-x3*y1)/det;
    const xx=b.x*(1+g)-a.x,xy=b.y*(1+g)-a.y;
    const yx=d.x*(1+h)-a.x,yy=d.y*(1+h)-a.y;
    button.style.transform='matrix3d('+[xx/246,xy/246,0,g/246,yx/338,yy/338,0,h/338,0,0,1,0,a.x,a.y,0,1].join(',')+')';
    // Leave the latch and the centre clear so a second tap closes the window.
    const row=.74, divisor=1+g*.5+h*row;
    return {x:(xx*.5+yx*row+a.x)/divisor,y:(xy*.5+yy*row+a.y)/divisor}
  }
  let air=null;
  function layout(w,h,enabled){
    root.hidden=!enabled;
    if(!enabled){
      for(const f of frames)f.marker.hidden=true;
      return
    }
    for(const f of frames){
      const pts=f.corners.map(([u,v])=>f.wall==='north'?project(u,v,false):side(f.wall,u,v));
      const show=pts.every(p=>p?.in)&&!pts.every(p=>p.x<0)&&!pts.every(p=>p.x>w)&&
        !pts.every(p=>p.y<0)&&!pts.every(p=>p.y>h);
      f.pos=show?pose(f.button,pts):null;
      f.button.hidden=!f.pos;
      if(f.pos)load(f);
      const p=f.pos;
      f.marker.hidden=!(f.open&&p&&p.x>=22&&p.x<=w-22&&p.y>=22&&p.y<=h-22);
      if(!f.marker.hidden)f.marker.style.transform='translate3d('+(p.x-23)+'px,'+(p.y-23)+'px,0)'
    }
  }
  function toggle(index){
    const f=frames[index];
    if(!f||!f.pos)return;
    f.open=!f.open;f.button.setAttribute('aria-pressed',String(f.open));
    sound.play(f.open?'windowOpen':'windowClose',2*f.pos.x/innerWidth-1);
    air=f.open?{frame:f,t:0,dir:f.pos.x>innerWidth*.5?-1:1}:null
  }
  function breeze(ctx,dt){
    if(!air||low.matches)return;
    if(!air.frame.pos||(air.t+=dt)>3.6){air=null;return}
    const {x,y}=air.frame.pos;
    ctx.save();
    for(let i=0;i<16;i++){
      const f=(air.t-.05*i)/2.85;
      if(f<=0||f>1)continue;
      ctx.save();
      ctx.translate(x+air.dir*(f*(160+225*(i%6)/6)+34*sin(f*11+i)),y+f*(i*12+80)+32*sin(f*12+i*4));
      ctx.globalAlpha=min(1,4*(1-f),8*f);
      ctx.rotate(i+f*6+sin(f*10));ctx.scale(1,.14+abs(sin(i+7*f)));
      ctx.fillStyle=['#efc351','#b7d044','#e6f583','#9ec331'][i%4];ctx.strokeStyle='#637126';
      ctx.beginPath();ctx.moveTo(-11,0);ctx.quadraticCurveTo(0,-11,11,0);ctx.quadraticCurveTo(0,8,-11,0);ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(-13,0);ctx.lineTo(9,0);ctx.stroke();
      ctx.restore()
    }
    ctx.restore()
  }
  let grab,pan=.54,tilt=.5,origin,photo,dusk,clock=0,effects=[],raf,previous=0;
  function dimensions(){
    const w=innerWidth,h=innerHeight,ratio=min(devicePixelRatio,1.75);
    const width=origin.key==='brook'?1672:1882;
    const k=max(w/width,h/941)*1.026;
    return {w,h,ratio,k,width,dx:width*k-w,dy:941*k-h}
  }
  function drawDetails(width){
    ctx.save();ctx.globalAlpha=1;
    if(origin.water){
      const [x1,x2,y1,y2]=origin.water;
      for(let i=0;i<43;i++){
        const x=x1+(x2-x1)*((i*.61803)%1),y=y1+(y2-y1)*((i*.73205)%1);
        const a=max(0,cos(i+clock*3));
        ctx.fillStyle=dusk?'#aeedf8':'#fffddd';ctx.globalAlpha=a*.69;
        ctx.fillRect(x*width+7*sin(3*clock+i),y*941,10*a,1.85)
      }
    }
    if(origin.key==='falls'){
      for(let i=0;i<50;i++){
        const a=(clock*.53+i*.7771)%1;
        ctx.fillStyle='#faffff';ctx.globalAlpha=.26*sin(PI*a);
        ctx.beginPath();ctx.arc(width*(.58+.145*cos(i*7)*a),941*(.75-.145*a),3+10*a,0,tau);ctx.fill()
      }
    }else if(origin.key==='railway'){
      for(let i=0;i<11;i++){
        const a=(clock*.38+i/11)%1;
        ctx.fillStyle=dusk?'#c2d1df':'#fffef6';ctx.globalAlpha=.37*sin(PI*a);
        ctx.beginPath();ctx.arc(width*(.467+.17*a*a)+5*sin(11*a),941*(.385-.225*a),6+31*a,0,tau);ctx.fill()
      }
    }else if(origin.key==='windmill'){
      for(let i=0;i<3;i++){
        ctx.save();
        ctx.translate(width*(.23+.285*i+.084*cos(clock*.75+i)),941*(.68+.06*sin(clock*1.4+2*i)+.02*sin(5*clock+i)));
        ctx.rotate(.27*sin(clock*2+i));ctx.globalAlpha=.88;
        ctx.fillStyle=dusk?'#ffeb89':'#f0a514';
        ctx.beginPath();ctx.ellipse(0,0,7,4.6,0,0,tau);ctx.fill();
        if(!dusk){
          ctx.fillStyle='#5a391b';ctx.fillRect(-3,-4,2,8);ctx.fillRect(2,-4,2,8);
          ctx.fillStyle='#fffeed';ctx.beginPath();ctx.ellipse(-2,-5,4,2+3*Math.abs(sin(clock*24)),.3,0,tau);ctx.fill()
        }
        ctx.restore()
      }
    }else if(origin.key==='grove'){
      for(let i=0;i<13;i++){
        const a=(clock*.152+i*.773)%1;
        ctx.globalAlpha=.91*sin(PI*a);ctx.fillStyle=dusk?'#edda92':'#fff5cf';
        ctx.beginPath();ctx.ellipse(width*((.24*i)%1)+36*sin(8*a+i),a*941,6,3,i+7*a,0,tau);ctx.fill()
      }
    }
    ctx.restore()
  }
  function paint(t){
    if(!view.open)return;
    const {w,h,ratio,k,width,dx,dy}=dimensions();
    if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)){
      canvas.width=w*ratio;canvas.height=h*ratio;
    }
    ctx.setTransform(ratio,0,0,ratio,0,0);
    clock+=min(.065,(t-previous)*.001);previous=t;
    ctx.fillStyle='#20391f';ctx.fillRect(0,0,w,h);
    if(photo.naturalWidth){
      ctx.save();ctx.translate(-pan*dx,-tilt*dy);ctx.scale(k,k);
      if(origin.day===origin.night){
        const half=photo.naturalHeight/2;
        ctx.drawImage(photo,0,(dusk?half:0)+4,photo.naturalWidth,half-8,0,0,width,941)
      }else ctx.drawImage(photo,0,0,width,941);
      if(!low.matches){
        for(let i=0;i<84;i++){
          const r=.5+.5*sin(i*5+clock*1.72);
          const x=(i*171.41+25*sin(i+clock*.37)+26)%width;
          const y=206+(i*65.7)%516+17*sin(clock*.65+i);
          ctx.fillStyle=dusk?'#fff691':'#ffffd1';
          ctx.globalAlpha=r*(dusk?.96:.78);
          ctx.shadowBlur=dusk?11:2;ctx.shadowColor='#ffdc26';
          ctx.beginPath();ctx.arc(x,y,(dusk?2.9:1.8)*r,0,tau);ctx.fill()
        }
        ctx.shadowBlur=0;
        drawDetails(width)
      }
      effects=effects.filter(e=>clock-e.time<2);
      for(const e of effects){
        const age=clock-e.time;ctx.globalAlpha=(1-age*.5)*.89;
        if(e.water){
          ctx.strokeStyle='#faffdb';ctx.lineWidth=2;
          for(let i=0;i<3;i++){
            const r=low.matches?43:age*(60+i*13)+2;
            ctx.beginPath();ctx.ellipse(e.x,e.y,r,.36*r,0,0,tau);ctx.stroke()
          }
        }else{
          for(let i=0;i<17;i++){
            const r=low.matches?33:age*(34+i*4);
            ctx.fillStyle=['#fff9c7','#ffce71','#eeff86'][i%3];
            ctx.beginPath();ctx.ellipse(e.x+cos(i*4)*r,e.y+sin(i*4)*r-r*.5,3,7,i+age*4,0,tau);ctx.fill()
          }
        }
      }
      ctx.restore()
    }
    raf=requestAnimationFrame(paint)
  }
  function look(index){
    const frame=frames[index];
    if(view.open||!frame?.open||!frame.pos||frame.marker.hidden)return;
    origin=frame;
    view.setAttribute('aria-label',origin.title);
    view.dataset.scene=origin.key;
    const {w,h}=dimensions();
    pan=origin.sight/100;tilt=.5;effects=[];grab=null;
    dusk=document.body.classList.contains('night');photo=dusk?origin.night:origin.day;
    view.style.setProperty('--from',origin.pos.x/w*100+'% '+origin.pos.y/h*100+'%');
    view.showModal();sound.play('breeze');previous=performance.now();paint(previous)
  }
  canvas.onpointerdown=e=>{
    if(grab||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    grab={x:e.clientX,y:e.clientY,id:e.pointerId,pan,tilt,moved:false}
  };
  canvas.onpointermove=e=>{
    if(e.pointerId!==grab?.id)return;
    const {dx,dy}=dimensions(),x=e.clientX-grab.x,y=e.clientY-grab.y;
    if(Math.hypot(x,y)>6)grab.moved=true;
    if(grab.moved){pan=clamp(grab.pan-x/dx,0,1);tilt=clamp(grab.tilt-y/dy,0,1)}
  };
  canvas.onpointerup=e=>{
    if(e.pointerId!==grab?.id)return;
    if(!grab.moved){
      const {dx,dy,k,width}=dimensions(),x=(e.clientX+pan*dx)/k,y=(e.clientY+tilt*dy)/k;
      const bounds=origin.water,water=bounds&&x>bounds[0]*width&&x<bounds[1]*width&&y>bounds[2]*941&&y<bounds[3]*941;
      effects.push({time:clock,x,y,water});if(effects.length>8)effects.shift();
      sound.play(water?'water':y<390?'bird':'bloom',2*e.clientX/innerWidth-1)
    }
    grab=null
  };
  canvas.onpointercancel=()=>{grab=null};
  view.onkeydown=e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft')pan=clamp(pan+(e.key==='ArrowRight'?.12:-.12),0,1)
  };
  $('#leaveWindow').onclick=()=>view.close();
  view.onclose=()=>{cancelAnimationFrame(raf);grab=null};
  return {layout,toggle,look,breeze,get viewing(){return view.open}}
};
