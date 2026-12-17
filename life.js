// Coordinates are measured on the original painted surfaces, before camera projection.
window.makeLife=function(ctx,project,reduced){
  const {sin,cos,abs,PI,min,max,random}=Math, tau=PI*2;
  const lights={pendant:1,desk:1,rail:1};
  const fx={...lights,ripples:[]};
  let bursts=[],rain=0,over=null;
  function hit(u,v,home,tall){
    const near=(x,y,w,h=w)=>((u-x)/w)**2+((v-y)/h)**2<1;
    const box=(l,t,r,b)=>u>=l&&u<=r&&v>=t&&v<=b;
    if(home){
      if(tall){
        if(near(516,796,50,36))return 'sun';
        if(box(70,805,228,964))return 'lantern';
        if(box(690,935,813,1057)||near(246,1046,51))return 'bloom';
        if(box(613,523,848,672))return 'flight';
        if(box(346,650,542,739))return 'leaves';
        if(box(336,1046,740,1091))return 'path';
        if(box(311,782,723,1046))return 'knock';
        if(box(20,768,870,1091)||box(185,667,770,808)||box(375,604,641,695))return 'leaves';
        if(box(0,1340,283,1497)||box(671,1351,941,1500))return 'water';
        if(box(246,1304,684,1672)||box(346,1083,603,1340))return 'path';
        if(box(0,1091,941,1300)||v>1492&&near(476,1577,442,169))return 'bloom';
        if(v<500)return 'rain';
      }else{
        if(near(1138,389,48,35))return 'sun';
        if(box(688,424,851,559))return 'lantern';
        if(near(1400,579,56,64)||near(908,596,36,59))return 'bloom';
        if(box(1252,116,1484,286))return 'flight';
        if(box(983,255,1179,336))return 'leaves';
        if(box(908,628,1341,698))return 'path';
        if(box(930,380,1360,630))return 'knock';
        if(box(630,416,1476,654)||box(820,303,1460,420)||box(964,227,1246,317))return 'leaves';
        if(box(322,834,613,941)||box(1050,834,1456,941))return 'water';
        if(box(600,813,1052,941)||box(708,625,1243,816))return 'path';
        if(box(488,634,1361,796))return 'bloom';
        if(v<150||box(502,134,839,274))return 'rain';
      }
      return 'leaves';
    }
    if(near(833,196,73,52))return 'pendant';
    if(box(507,257,1098,315))return 'rail';
    if(near(1462,495,60,48)||near(1430,584,42,27)||box(1397,453,1426,590))return 'desk';
    if(near(1349,538,65,72)||near(331,360,63)||near(62,812,98,112)||near(1056,215,55))return 'bloom';
    if(near(449,379,37,32))return 'bird';
    if(near(168,743,46,36))return 'cup';
    if(box(1447,119,1672,549)&&v>=222-(u-1450)*.44)return 'shutter';
    if(box(533,0,998,174))return 'rain';
    if(near(1595,667,59,30))return 'mail';
    if(box(1129,180,1346,321)||box(1230,288,1334,588))return 'stairs';
    if(near(1156,408,38,36))return 'sun';
    if(box(1131,436,1230,593))return 'hall';
    if(box(579,602,1009,676))return 'bench';
    if(box(7,555,284,784))return 'chair';
    if(v>241&&v<640&&abs(u-171-(v-250)*.19)<39)return 'ladder';
    if(v<148||near(421,199,66,110)||near(1360,132,68,147)||near(1629,771,56,94))return 'leaves';
    if(box(480,306,1127,601))return 'frame';
    if(box(0,145,482,692))return 'book';
    if(box(1234,311,1669,920))return 'ink';
    return null;
  }
  function trigger(kind,u,v,home,wall){
    if(kind in lights)lights[kind]=1-lights[kind];
    if(kind==='water'){
      fx.ripples.unshift({u,v,age:0});fx.ripples.length=min(4,fx.ripples.length);
    }
    if(kind==='rain')rain=rain>0?0:6;
    if(kind==='bird'){u=451;v=368}
    if(kind==='cup'){u=168;v=725}
    const duration=({water:1.7,leaves:3.5,bloom:3.6,bird:2.1,flight:3,cup:3.8,chime:2,hello:1.45})[kind]||.76;
    bursts.push({kind,u,v,home,wall,t:0,duration:reduced.matches?.42:duration,seed:random()*tau});
    if(bursts.length>12)bursts.shift()
  }
  function reset(){bursts=[];fx.ripples=[];rain=0;over=null}
  function tick(dt){
    for(const k in lights)fx[k]+=(lights[k]-fx[k])*(reduced.matches?1:1-Math.exp(-dt*9));
    for(const r of fx.ripples)r.age+=dt;
    if(reduced.matches)fx.ripples=[];
    for(const b of bursts)b.t+=dt;
    if(bursts.length)bursts=bursts.filter(b=>b.t<b.duration);
    rain=max(0,rain-dt)
  }
  function halo(x,y,r,a,color='255,234,151'){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba('+color+','+a+')');g.addColorStop(1,'rgba('+color+',0)');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
  }
  function star(x,y,size){
    ctx.fillStyle='#fffbd2';ctx.beginPath();
    for(let i=0;i<8;i++){
      const r=i%2?.27*size:size;
      ctx.lineTo(x+r*cos(i*PI/4)*.8,y+r*sin(i*PI/4))
    }
    ctx.fill()
  }
  function flutter(i,t){
    ctx.fillStyle=['#fff4be','#f6ac39','#ffdd7c','#c5e9fa'][i%4];ctx.strokeStyle='#753819';ctx.lineWidth=1;
    ctx.scale(.16+.85*abs(cos(t*14+i)),1);
    for(const s of [-1,1]){
      ctx.beginPath();ctx.moveTo(0,1);ctx.bezierCurveTo(8*s,-23,25*s,-11,7*s,1);
      ctx.bezierCurveTo(14*s,12,s,14,0,0);ctx.fill();ctx.stroke()
    }
    ctx.fillStyle='#5b3416';ctx.fillRect(-.8,-5,1.6,12)
  }
  function note(){
    ctx.fillStyle='#ffe27a';ctx.strokeStyle='#713511';ctx.lineWidth=1;
    ctx.beginPath();ctx.ellipse(-2,0,5.1,3.6,-.52,0,tau);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(1,0);ctx.lineTo(1,-19);ctx.quadraticCurveTo(13,-13,9,-8);
    ctx.lineTo(3,-12);ctx.lineTo(3,-1);ctx.fill();ctx.stroke()
  }
  function water(f,t){
    ctx.strokeStyle='#e6ffe9';
    for(let i=0;i<3;i++){
      const phase=f-i*.14;if(phase<0)continue;
      ctx.globalAlpha=.75*(1-f);ctx.lineWidth=2.3-1.8*f;
      const radius=7+phase*102;
      ctx.beginPath();ctx.ellipse(0,0,radius,.34*radius,0,0,tau);ctx.stroke()
    }
    for(let i=0;i<12;i++){
      const k=t*(1+i%5*.16);if(k>.74)continue;
      ctx.fillStyle='#d9fff8';ctx.globalAlpha=.93-k;
      ctx.beginPath();ctx.ellipse(88*k*cos(i*2.4),-(233+i*4)*k*(.74-k),2,4-k*3,0,0,tau);ctx.fill()
    }
  }
  function steam(t,f){
    ctx.strokeStyle='#fff9e4';ctx.lineCap='round';
    for(let j=0;j<4;j++){
      let p=(.58*t+.25*j)%1;
      ctx.globalAlpha=.72*sin(PI*p)*min(1,5*(1-f));
      ctx.lineWidth=2+p*4;ctx.beginPath();
      for(let i=0;i<=34;i++)ctx.lineTo(8*sin(t*3+.122*i+2*j)+10*cos(j*4)+p*8,-p*95-i*p);
      ctx.stroke()
    }
  }
  function scatter(kind,t,f,seed){
    const leaf=kind==='leaves',bloom=kind==='bloom',flight=kind==='flight',music=kind==='bird'||kind==='chime';
    const count=leaf||bloom?31:flight?5:music?6:10;
    for(let i=0;i<count;i++){
      const a=i*2.4+seed,q=(f-.31*i/count)/.69;
      if(q<=0||q>=1)continue;
      ctx.save();
      ctx.globalAlpha=min(1,q*12,(1-q)*4);
      if(leaf||bloom){
        const butterfly=bloom&&i<5;
        const x=cos(a)*(50+7*(i%10))*Math.sqrt(q)+sin(9*q+a)*q*41;
        const y=butterfly?-q*204+13*sin(12*q+a):q*((leaf?327:202)*q-145-100*sin(a));
        ctx.translate(x,y);ctx.rotate(.53*sin(8*q+a)+(butterfly?0:7*q));
        if(butterfly)flutter(i,t);
        else{
          ctx.scale(.23+abs(cos(a+t*3)),1);
          ctx.fillStyle=(leaf?['#e1df49','#aaba2e','#d0ef72','#81b436']:['#fff6da','#ffac71','#fffcef','#ffc84b'])[i%4];
          ctx.strokeStyle=leaf?'#436722':'#ac532a';ctx.lineWidth=.85;
          ctx.beginPath();ctx.moveTo(0,-10);ctx.bezierCurveTo(10,-1,4,8,0,11);ctx.bezierCurveTo(-6,6,-8,-5,0,-10);
          ctx.fill();ctx.stroke();
          if(leaf){ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(0,12);ctx.stroke()}
        }
      }else if(flight){
        ctx.translate(-q*(301+60*i),-q*(128+18*i)-24*sin(7*q+2*i));
        const wing=18*cos(t*11+a);
        ctx.fillStyle='#3e381b';ctx.beginPath();ctx.moveTo(-20,wing);
        ctx.quadraticCurveTo(-6,wing*.73,0,1);ctx.quadraticCurveTo(7,wing*.71,20,wing-1);
        ctx.quadraticCurveTo(5,wing*.34,0,6);ctx.quadraticCurveTo(-5,wing*.36,-20,wing);ctx.fill()
      }else if(music){
        ctx.translate((kind==='bird'?1:-1)*(14+q*67)+16*sin(6*q+a),-q*(79+i*14));
        ctx.rotate(.28*cos(5*q+a));note()
      }else star(cos(a)*q*55,sin(a)*q*44-q*19,2+7*sin(PI*q));
      ctx.restore()
    }
  }
  function shower(time,W,H,home){
    ctx.save();
    if(!home){
      const a=[[526,143],[506,92],[827,-4],[1018,81],[979,170],[831,103]].map(([u,v])=>project(u,v,false));
      if(a.some(p=>!p.in)){ctx.restore();return}
      ctx.beginPath();for(const p of a)ctx.lineTo(p.x,p.y);ctx.closePath();ctx.clip()
    }
    ctx.globalAlpha=min(1,rain,3*(6-rain));
    ctx.fillStyle='rgba(22,61,85,.21)';ctx.fillRect(0,0,W,H);
    if(!reduced.matches){
      ctx.strokeStyle='rgba(220,249,255,.6)';ctx.lineWidth=1.1;ctx.beginPath();
      for(let i=0;i<430;i++){
        const y=((i*.2739+time*(.54+.07*(i%9)))%1)*(H+60)-36;
        const x=(W+i*563.56-.17*y)%(W+35);
        ctx.moveTo(x,y);ctx.lineTo(x-2-i%4,y+12+i%18)
      }
      ctx.stroke()
    }
    ctx.restore()
  }
  function paint(time,W,H,home,still){
    ctx.save();
    if(rain>0)shower(time,W,H,home);
    if(still&&!home){
      for(const [k,u,v,r] of [['desk',1460,531,192],['pendant',834,250,370],['rail',810,466,344]]){
        if(fx[k]>.999)continue;
        let p=project(u,v,false);halo(p.x,p.y,r*H/940,.58*(1-fx[k]),'15,19,42')
      }
    }
    if(over&&over.home===home){
      const p=project(over.u,over.v,home,over.wall);
      if(p.in)halo(p.x,p.y,45,.34)
    }
    for(const b of bursts){
      if(home!==b.home)continue;
      const {kind,t,u,v,duration,seed,wall}=b,f=t/duration,p=project(u,v,home,wall);
      if(!p.in)continue;
      const up=project(u,v-20,home,wall);
      const scale=min(1.9,max(.64,Math.hypot(up.x-p.x,up.y-p.y)/(wall?88:20)));
      ctx.save();ctx.translate(p.x,p.y);ctx.scale(scale,scale);
      if(reduced.matches)halo(0,0,64,.67*(1-f));
      else if(kind==='water')water(f,t);
      else if(kind==='cup')steam(t,f);
      else{
        halo(0,0,74,.42*(1-f));scatter(kind,t,f,seed)
      }
      ctx.restore()
    }
    ctx.restore()
  }
  return {fx,hit,tick,paint,trigger,reset,hover:p=>{over=p}};
};
