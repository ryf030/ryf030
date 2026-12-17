// Small, local responses to painted objects. All anchors are in elevation pixels.
// No view changes or navigation live here. The gallery's #air canvas is shared.
window.makeProps = function makeProps(ctx, project, reduced, toURL) {
  'use strict';
  const {sin, cos, hypot, min, max, abs, PI} = Math;
  const clamp = n => min(1, max(0, n));
  const ease = n => { const q=clamp(n); return q*q*(3-2*q) };
  const fade = (t, life, tail=.32) => ease(t/.08)*ease((life-t)/tail);
  const active = new Map();
  const durations = {path:2.35,knock:1.32,lantern:1.68,frame:1.58,book:2.1,ink:2.4,ladder:2.86,bench:3.8,chair:2.7,stairs:3.2,hall:3.2};
  let lanternOn=true, lamp=1, last;
  const artwork=new Image();
  artwork.src=toURL('work-wall');

  function trigger(kind,u,v,home,tall,wall) {
    if(!Object.hasOwn(durations,kind)||!Number.isFinite(u+v))return;
    if(kind==='lantern')lanternOn=!lanternOn;
    active.set(kind,{u,v,home:!!home,tall:!!tall,wall,age:0,life:durations[kind]});
  }
  function reset(){active.clear();last=undefined}

  // A traveller can pan or walk while the animation is playing. Resolve
  // coordinates again on each frame and reject anchors behind the camera.
  function local(x,y,home,paint,wall){
    const p=project(x,y,home,wall);
    if(!p?.in)return;
    const up=project(x,y-12,home,wall);
    if(!up?.in)return;
    const k=min(3,hypot(up.x-p.x,up.y-p.y)/(wall?54:12));
    ctx.save();
    ctx.translate(p.x,p.y);ctx.scale(k,k);
    paint();
    ctx.restore();
  }
  function oval(x,y,rx,ry,fill,stroke,width=1,angle=0){
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,2*PI);
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}
  }
  function shape(d,fill,stroke,width=1){
    const p=new Path2D(d);
    if(fill){ctx.fillStyle=fill;ctx.fill(p)}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(p)}
  }
  function glow(x,y,r,opacity){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba(255,253,175,'+opacity+')');
    g.addColorStop(.38,'rgba(255,191,40,'+opacity*.67+')');
    g.addColorStop(1,'rgba(249,151,23,0)');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
  }

  // The tracks take the stepping stones in each drawing, not a straight line
  // across the grass. Alternating toes give the little prints their gait.
  const walks=[
    [[792,925],[851,888],[809,851],[846,797],[872,752],[951,718],[1001,691],[1077,710],[1121,685],[1108,656],[1141,632]],
    [[455,1586],[501,1497],[449,1419],[493,1341],[422,1261],[458,1213],[409,1167],[489,1132],[529,1106],[484,1074],[524,1048]]
  ];
  function path(b,t,still){
    const stones=walks[+b.tall];
    stones.forEach(([x,y],i)=>{
      const age=t-.145*i;
      const opacity=still?1:fade(age,.89,.5);
      if(!opacity)return;
      local(x,y,true,()=>{
        ctx.globalAlpha*=opacity;
        const k=(b.tall?1.52:1.19)-i*.041;
        ctx.scale(k,k*.78);
        glow(0,0,27,.92);
        ctx.rotate((i%2?.22:-.24)+(i>=4&&i<=7?.55:0));
        const cream='#fffbe0',honey='#b36716';
        shape('M-7.4 6Q-9 2-3-2Q0-5 3-2Q10 2 7.4 6Q6 9 0 7Q-6 9-7.4 6Z',cream,honey,1.2);
        for(const side of [-1,1]){
          oval(3.4*side,-8,2.7,3.9,cream,honey,1,side*.13);
          oval(9.4*side,-4,2.4,3.4,cream,honey,1,side*.42);
        }
      });
    });
  }

  function knock(b,t,still){
    const [l,r,y]=b.tall?[319,718,922]:[947,1343,518];
    const x=b.u<(l+r)/2?l:r;
    const strike=t-.12;
    const cycle=strike-.28*min(2,max(0,Math.floor((strike+.14)/.28)));
    const lift=still?0:ease(1-abs(cycle+.074)/.078);
    local(x,y,true,()=>{
      const tone=still?1:fade(t,b.life,.43);
      ctx.globalAlpha*=tone;
      if(b.tall)ctx.scale(1.3,1.3);
      const brass=ctx.createLinearGradient(-12,0,12,14);
      ['#ad6814','#ffe38a','#b36b14','#fff7af','#a75b0a'].forEach((c,i)=>brass.addColorStop(i/4,c));
      const edge='#5e2c0e';
      glow(0,5,47,.64);
      oval(0,6,10,17,brass,edge,1.55);
      oval(0,0,7.7,7.7,'#a95412',edge);
      oval(0,-1,5.5,5.5,brass,edge);
      if(cycle>=0&&cycle<.24&&!still){
        ctx.save();ctx.globalAlpha*=1-cycle/.24;
        const radius=16+cycle*125;
        for(const s of [-1,1]){
          ctx.scale(s,1);ctx.strokeStyle='#fff7bb';ctx.lineWidth=2.8;
          ctx.beginPath();ctx.arc(0,9,radius,-.46,.46);ctx.stroke();
        }
        ctx.restore();
      }
      ctx.transform(1,0,.31*lift,1-.67*lift,0,0);
      oval(1,14,12,11,null,'#381a0da8',6.8);
      oval(0,12,12,11,null,edge,5.9);
      oval(0,12,12,11,null,brass,3.7);
      oval(0,22.7,3.9,3.9,brass,edge);
    });
  }

  // Light behind the mullions. Keep the vines outside the light falloff.
  const panes=[
    {cols:[[694,723],[737,765],[769,798],[807,826],[830,849]],rows:[[430,459],[463,490],[496,520],[525,552]],bulb:[783,450]},
    {cols:[[76,102],[115,140],[145,171],[180,199],[204,221]],rows:[[834,865],[869,896],[902,925],[932,957]],bulb:[157,856]}
  ];
  function windowLight(tall,night,flash){
    const {cols,rows,bulb:[x,y]}=panes[+tall];
    local(x,y,true,()=>{
      ctx.save();
      const dim=1-lamp;
      ctx.clip(new Path2D('M-92 24L-75 19L-72 5L-53 -2L-46 -23H72V109H-12L-34 86L-64 76L-92 73Z'));
      ctx.fillStyle='rgba(9,32,49,'+dim*.44+')';
      ctx.fillRect(cols[0][0]-x,rows[0][0]-y,cols.at(-1)[1]-cols[0][0],rows.at(-1)[1]-rows[0][0]);
      ctx.beginPath();
      cols.forEach(([left,right],i)=>rows.forEach(([top,bottom],j)=>{
        if(!i&&(!j||j===3))return;
        ctx.rect(left-x,top-y,right-left,bottom-top)
      }));
      ctx.clip();
      ctx.fillStyle='rgba(12,32,55,'+(dim*(.43+.33*night))+')';
      ctx.fillRect(-106,-36,202,160);
      if(lamp>.001)glow(0,8,104,.52*lamp);
      ctx.restore();
      if(flash)glow(0,4,112,.69*flash);
    });
  }

  // The wall and these eight crops share the same catalogue. Work in the
  // physical plane of the selected frame, not the whole wall's bounding box.
  const mount=typeof projectMount!=='undefined'?projectMount:{x:482,y:283,w:640,h:360};
  const prints=window.wallArt.frames.map(([sx,sy,ex,ey])=>{
    const kx=mount.w/window.wallArt.width,ky=mount.h/window.wallArt.height;
    return {sx,sy,sw:ex-sx,sh:ey-sy,x:mount.x+kx*sx,y:mount.y+ky*sy,w:(ex-sx)*kx,h:(ey-sy)*ky}
  });
  function frame(b,t,still,night,fx){
    const distance=r=>hypot(max(0,r.x-b.u,b.u-r.x-r.w),max(0,r.y-b.v,b.v-r.y-r.h));
    const r=prints.reduce((a,c)=>distance(c)<distance(a)?c:a);
    const {x,y,w,h}=r;
    const corners=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(([u,v])=>project(u,v,false));
    if(corners.some(p=>!p?.in))return;
    const [p,q,s,z]=corners;
    const ox=(p.x+q.x)*.5,oy=(p.y+q.y)*.5;
    if(still||!artwork.naturalWidth){
      glow(ox,oy,54,.88);return
    }
    const wave=sin(2*PI*t/.55)*Math.exp(-t*2.6)*(b.u<x+w/2?-1:1);
    const alpha=fade(t,b.life,.51);
    if(!alpha)return;
    function outline(){
      ctx.beginPath();
      for(const k of corners)ctx.lineTo(k.x,k.y);
      ctx.closePath()
    }
    const shade=clamp(.86*(1-(fx?.rail??1))+.21*(1-(fx?.pendant??1)));
    ctx.globalAlpha*=alpha;
    outline();
    ctx.fillStyle=shade>.5&&night>.4?'#66533a':night>.4?'#cc873a':'#efbe61';
    ctx.fill();
    ctx.translate(ox,oy);
    ctx.rotate(wave*(w>150?.054:.084));
    ctx.translate(-ox,-oy);
    outline();
    ctx.save();
    ctx.shadowBlur=5+abs(wave)*9;ctx.shadowOffsetY=3+4*abs(wave);
    ctx.shadowColor='#391b0ead';ctx.fillStyle='#74310c';ctx.fill();
    ctx.restore();
    ctx.clip();
    // Bilinear subdivision follows the perspective when the visitor looks
    // across a wall at an angle. Small overlaps prevent transparent seams.
    const map=(i,j)=>{
      const ax=(1-i)*(1-j),bx=i*(1-j),cx=i*j,dx=(1-i)*j;
      return {x:ax*p.x+bx*q.x+cx*s.x+dx*z.x,y:ax*p.y+bx*q.y+cx*s.y+dx*z.y};
    };
    const warp=hypot(p.x+s.x-q.x-z.x,p.y+s.y-q.y-z.y);
    const n=min(9,1+Math.floor(Math.sqrt(warp)));
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      const a=map(i/n,j/n),c=map((i+1)/n,j/n),d=map(i/n,(j+1)/n);
      const ox=(i+1<n?.05:0),oy=(j+1<n?.05:0);
      ctx.save();
      ctx.transform(c.x-a.x,c.y-a.y,d.x-a.x,d.y-a.y,a.x,a.y);
      ctx.drawImage(artwork,r.sx+i*r.sw/n,r.sy+j*r.sh/n,(1+ox)*r.sw/n,(1+oy)*r.sh/n,0,0,1+ox,1+oy);
      ctx.restore();
    }
    if(night>0){ctx.fillStyle='rgba(116,54,10,'+night*.19+')';ctx.fill()}
    if(shade>0){ctx.fillStyle='rgba(8,24,46,'+shade*(.21+.63*night)+')';ctx.fill()}
    const glare=ctx.createLinearGradient(p.x,p.y,s.x,s.y);
    const k=.25+.57*ease(t/.69);
    glare.addColorStop(k-.19,'#fff9b600');glare.addColorStop(k,'#fff9cd5f');glare.addColorStop(k+.16,'#fff9b600');
    ctx.fillStyle=glare;ctx.fill();
  }

  function leafPage(side,scale){
    ctx.save();ctx.scale(side*scale,1);
    shape('M0 -23 Q18 -29 44 -22 L44 27 Q20 20 0 26Z','#fff6cf','#ad6c27');
    for(let n=0;n<5;n++){
      const y=-15+7*n;
      ctx.beginPath();ctx.moveTo(6,y);ctx.quadraticCurveTo(21,y-3,36,y+.6);
      ctx.strokeStyle='#bb853a';ctx.lineWidth=1.2;ctx.stroke()
    }
    ctx.restore();
  }
  function book(b,t,still){
    local(b.u,b.v,false,()=>{
      const size=still?1:ease(t/.43)*ease((b.life-t)/.41);
      if(!size)return;
      ctx.translate(size*(b.u<280?35:0),-size*(b.v<215?-48:49));
      ctx.rotate(-.13*size);
      ctx.scale(.16+.89*size,.5+.61*size);
      glow(0,0,91,.86);
      ctx.shadowColor='#351506a0';ctx.shadowBlur=7;ctx.shadowOffsetY=6;
      shape('M-49 -20 Q-24 -27 0 -20 Q25 -27 49 -20 V33 Q23 27 0 33 Q-27 27 -49 33Z','#246450','#5e300f',2);
      ctx.shadowColor='transparent';
      for(const side of [-1,1]){
        ctx.save();ctx.scale(side,1);
        shape('M0 -17 Q24 -26 46 -21 V29 Q23 23 0 30Z','#f6cb72','#975b1a');
        ctx.restore();leafPage(side,1);
      }
      shape('M-17 2Q-22 -7 -36 -10 Q-37 5 -17 2M-22 8Q-21 -4 -9 -7Q-8 4 -22 8','#77a445','#586c24');
      shape('M-16 -10Q-15 0 -28 14',null,'#476531',1.5);
      shape('M1 25L8 23L12 39L7 36L4 41Z','#b13622','#843412');
      if(still)return;
      const progress=(t-.45)/.38;
      if(progress>=0&&progress<3){
        const q=progress%1;
        ctx.save();ctx.transform(1,0,-.07*sin(PI*q),1+.28*sin(PI*q),0,-8*sin(PI*q));
        const k=cos(q*PI);if(abs(k)>.002)leafPage(k>=0?1:-1,abs(k));
        ctx.restore();
      }
    },b.wall)
  }

  // Draw one continuous flourish into the right hand page, then lift the nib.
  function cubic(a,b,c,d,t){
    const q=1-t;
    return q*q*q*a+3*q*q*t*b+3*q*t*t*c+t*t*t*d
  }
  const strokes=[[1457,626]];
  for(const [a,b,c,d,x,y] of [
    [1471,615,1480,634,1494,623],[1508,611,1480,617,1478,625],
    [1477,632,1497,629,1505,632],[1512,636,1489,635,1495,628],
    [1499,623,1512,626,1518,620]
  ]){
    const [u,v]=strokes.at(-1);
    for(let i=1;i<=12;i++)strokes.push([cubic(u,a,c,x,i/12),cubic(v,b,d,y,i/12)])
  }
  function ink(b,t,still,night,fx){
    const progress=still?1:ease((t-.18)/1.42);
    const length=progress*(strokes.length-1);
    const i=min(strokes.length-2,Math.floor(length)),q=length-i;
    const [sx,sy]=strokes[i],[ex,ey]=strokes[i+1];
    const x=sx+(ex-sx)*q,y=sy+(ey-sy)*q;
    const points=strokes.slice(0,i+1).concat([[x,y]]).map(([u,v])=>project(u,v,false));
    if(points.some(p=>!p?.in))return;
    const alpha=still?1:fade(t,b.life,.63);
    ctx.globalAlpha*=alpha;
    const dim=night*(1-(fx?.desk??1));
    ctx.strokeStyle=dim>.6?'#ffe097':'#285133';
    ctx.lineWidth=1.85;ctx.beginPath();
    points.forEach(p=>ctx.lineTo(p.x,p.y));
    ctx.stroke();
    const approach=still?1:ease(t/.18);
    const lift=still?0:ease((t-1.63)/.39);
    local(1564+(x-1564)*approach+21*lift,625+(y-625)*approach-29*lift-15*sin(approach*PI),false,()=>{
      if(lift>.01)ctx.globalAlpha*=1-lift;
      ctx.rotate(.35+.11*sin(progress*PI*6));
      glow(0,-31,41,.48);
      ctx.shadowColor='#2b220a57';ctx.shadowOffsetX=3;ctx.shadowOffsetY=3;ctx.shadowBlur=3;
      shape('M0 -13 Q-21 -47 -1 -61 L-4 -52 Q9 -81 20 -91 Q27 -70 14 -52 L21 -57 Q19 -37 0 -13Z','#fcf2ca','#834c1c',1.5);
      ctx.shadowColor='transparent';
      shape('M1 -16 Q-3 -47 19 -87 Q24 -69 14 -52 L21 -57Q19 -37 1 -16Z','#dfb95a');
      shape('M0 -12Q-1 -47 16 -79 M0 -24 L-6 -35 M1 -32 L12 -45 M3 -43 L-2 -50 M5 -50 L14 -62',null,'#906129',1.4);
      shape('M0 0L-4 -12L-3 -20L3 -20L4 -12Z','#e5aa40','#5a3216',1.25);
      shape('M0 0V-9 M-3 -15H3',null,'#5a3216',1.3);
    });
  }

  function ladder(b,t,still){
    // A folded note climbs the ladder and banks out over the bookcase.
    function flight(s){
      if(s<.96){
        const q=clamp(s/.96);
        return [cubic(b.u,b.u-38,121,216,q),cubic(b.v,b.v*.72,173,186,q)]
      }
      const q=clamp((s-.96)/1.9);
      return [cubic(216,403,456,724,q),cubic(186,212,354,118,q)]
    }
    const clock=still?1.53:t;
    const [x,y]=flight(clock),[a,c]=flight(clock+.012);
    ctx.globalAlpha*=still?1:fade(t,b.life,.42);
    ctx.save();
    ctx.strokeStyle='rgba(255,248,179,.84)';ctx.setLineDash([3,8]);ctx.lineWidth=2.4;
    ctx.beginPath();
    for(let i=22;i>=0;i--){
      const p=project(...flight(max(0,clock-i*.031)),false);
      if(p?.in)ctx.lineTo(p.x,p.y)
    }
    ctx.stroke();ctx.restore();
    local(x,y,false,()=>{
      const k=1+.28*sin(clock*2);
      glow(0,0,59,.62);
      ctx.rotate(Math.atan2(c-y,a-x));
      ctx.scale(k,k*(.82+.2*cos(clock*6)));
      ctx.shadowColor='#40200280';ctx.shadowBlur=9;ctx.shadowOffsetY=5;
      shape('M-32 -20 L36 0 L-29 21 L-15 3 Z','#fff9df','#89551e',1.5);
      ctx.shadowColor='transparent';
      shape('M-17 0 L36 0 L-11 14 Z','#bd9855','#896631');
      shape('M-32 -20 L36 0 L-17 0 Z','#fffde5','#896631');
      shape('M-29 21 L36 0 L-12 7 Z','#f5da9e','#896631');
      shape('M-17 0 L-22 -7 L9 -2Z','#9bb652');
    });
  }

  // A wren flies in, takes two hops along the oak and lifts off.
  function bench(b,t,still){
    const dir=-1,land=min(953,max(848,b.u));
    const arrive=still?1:ease(t/.81),leave=still?0:ease((t-2.9)/.90);
    const hop=still?0:clamp((t-1.26)/.78);
    const x=land-133*dir*(1-arrive)+dir*56*hop+126*leave;
    const y=607-138*(1-arrive)-abs(sin(2*PI*hop))*24-171*leave*leave;
    local(x,y,false,()=>{
      ctx.globalAlpha*=fade(t,still?.85:b.life);
      ctx.scale(dir,1);
      const grounded=arrive===1&&!leave;
      if(grounded){
        shape('M-4 -11L-4 0L0 0M4 -11L5 0L9 0',null,'#562e12',1.45)
      }
      shape('M-9 -14L-30 -26L-22 -15L-6 -10Z','#8e4817','#562912',1.35);
      oval(-1,-15,16,11,'#f7cc6f','#6c3514',1.4,-.28);
      ctx.save();ctx.translate(8,-23);
      if(grounded&&!still)ctx.rotate(.19*sin(10*t));
      shape('M5 -2L18 2L6 4Z','#f6a329','#673214');
      oval(0,0,10,10,'#da732a','#623715',1.25);
      oval(3,-2,2.6,2.6,'#2f2515');oval(4,-3,1,1,'#fffdd4');
      ctx.restore();
      ctx.save();ctx.translate(-2,-18);
      ctx.rotate(grounded?-.17:1+1.1*sin(41*t));
      shape('M4 -2Q-5 -12 -23 -3Q-6 10 4 2Z','#9c541c','#4d2a10',1.3);
      shape('M-16 -3Q-8 1 -3 -1',null,'#f7b852',1.5);
      ctx.restore()
    })
  }
  function chair(b,t,still){
    for(let i=0;i<4;i++){
      const f=still?.46:clamp((t-i*.13)/2.24);
      if(!f||f>=1)continue;
      local(119+34*i+40*sin(4*f+i),664-120*sin(PI*f)+74*f,false,()=>{
        ctx.globalAlpha*=sin(PI*f)*fade(t,still?.85:b.life);
        ctx.rotate(i+f*4);
        shape('M-17 5 Q-10 -12 18 -7 Q16 6 0 7 L-3 4 L-2 7 Q-9 8 -17 5Z','#fffcdb','#946331');
        shape('M-22 8Q-3 2 15 -5',null,'#d6903a',1.3);
      })
    }
  }
  function stairs(b,t,still){
    const hall=b.kind==='hall';
    for(let i=0;i<20;i++){
      const q=i/19,f=still?.38:clamp((t-1.4*q)/1.8);
      if(!f||f>=1)continue;
      const x=hall?1166+29*sin(8*q):1258+62*sin(PI*q)-32*q;
      const y=hall?580-155*q:563-281*q;
      local(x+12*sin(8*f+i),y-f*29,false,()=>{
        ctx.globalAlpha*=fade(t,still?.85:b.life)*sin(PI*f);
        glow(0,0,22,.95);
        oval(0,0,2.4,2.4,'#fffddb');
      })
    }
  }
  const draw={path,knock,frame,book,ink,ladder,bench,chair,stairs,hall:stairs};
  function paint(time,W,H,home,tall,nightMix=0,fx){
    const dt=last===undefined?0:min(.1,max(0,time-last));
    last=time;
    const still=reduced.matches;
    lamp+=(Number(lanternOn)-lamp)*(still?1:1-Math.exp(-12*dt));
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
    const light=active.get('lantern');
    if(home&&(light||lamp<.999)){
      const flash=light&&!still?fade(light.age,light.life,1.41):0;
      windowLight(tall,nightMix,flash)
    }
    for(const [kind,b] of active){
      const duration=still?.85:b.life;
      if(b.home!==!!home||b.home&&b.tall!==!!tall||b.age>=duration){
        active.delete(kind);continue
      }
      if(draw[kind]){
        ctx.save();
        if(still)ctx.globalAlpha*=ease((duration-b.age)/.28);
        draw[kind](b,b.age,still,nightMix,fx);
        ctx.restore()
      }
      b.age+=dt
    }
    ctx.restore()
  }
  return {trigger,paint,reset};
};
