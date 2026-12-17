// Ink and wash tabby. The four drawings share a skeleton, so the shoulder,
// elbows, back, haunch and feet can move independently during the stretch.
window.makeCat = function makeCat(host) {
  const id = "tabby" + (makeCat.sequence = (makeCat.sequence || 0) + 1);
  const ink = "#68350f", tawny = "#ad4e0b", gold = "#ffda74";
  const wash = key => "url(#" + id + key + ")";
  const pt = (x,y) => [x,y];
  const add = (a,b) => a.map((v,i) => v+b[i]);
  const diff = (a,b) => a.map((v,i) => v-b[i]);
  const mul = (a,t) => a.map(v => v*t);
  const lerp = (a,b,t) => a.map((v,i)=>v+(b[i]-v)*t);
  const clamp = t => Math.max(0,Math.min(1,t));
  const smooth = t => (t=clamp(t),t*t*(3-2*t));
  const round = x => Math.round(x*100)/100;
  const xy = a => a.map(round).join(" ");
  const curve = (a,b,c,d,t) => {
    const i=1-t;
    return add(add(mul(a,i*i*i),mul(b,3*i*i*t)),add(mul(c,3*i*t*t),mul(d,t*t*t)));
  };
  const normal = (a,b) => {
    const [x,y] = diff(b,a), len = Math.hypot(x,y)||1;
    return [-y/len,x/len];
  };
  const path = (d,fill="none",stroke="none",w=1,op=1) =>
    '<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" opacity="'+op+'"/>';
  const line = (d,w=.8,c=ink,opacity=1) => path(d,"none",c,w,opacity);
  const grad = (name,colors,direction="x2='0' y2='1'") =>
    '<linearGradient id="'+id+name+'" '+direction+'>'+colors.map((c,i) =>
      '<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join("")+'</linearGradient>';

  function ear(sign) {
    return '<g transform="scale('+sign+' 1)"><g data-part="ear'+sign+'">'+
      path('M-21 -4Q-25 -15 -24 -25C-24 -28 -23 -29 -21 -28Q-12 -24 -7 -16L-5 -13Z',wash("ear"),ink,1.2)+
      path('M-20 -8Q-23 -17 -22 -25Q-16 -21 -13 -14L-14 -11Z','#ffbe8d','#9b461b',.55)+
      path('M-20 -10Q-21 -16 -21 -21L-18 -15L-18 -19L-14 -13Z','#db794c')+
      path('M-21 -8L-23 -16L-20 -12L-21 -17L-17 -12L-18 -15L-14 -12L-12 -10Z','#fff0c2')+
      line('M-23 -23Q-23 -26 -22 -26L-16 -22',.94,'#fff1b7')+
      '</g></g>';
  }
  function eye(sign) {
    return '<g transform="scale('+sign+' 1) translate(10 4)"><g data-part="eye'+sign+'">'+
      path('M-5 0Q-5 -9 1 -9C6 -9 7 -3 5 0Q2 4 -3 2Z','#805020',ink,1.05)+
      path('M-4 -3Q1 -6 5 -3Q5 3 0 2Q-3 2 -4 -3Z','#d59433')+
      '<ellipse cy="-3.1" rx="3.7" ry="5.1" fill="#36200f"/>'+
      '<circle cx="'+(-sign*1.8)+'" cy="-5.1" r="1.58" fill="#fff8d9"/>'+
      '<circle cx="'+sign*2.1+'" cy="-.5" r=".69" fill="#fffdc3"/></g>'+
      '<path data-part="lid'+sign+'" stroke="#482510" stroke-width="1.32" fill="none"/>'+
      '</g>';
  }
  const face = ear(-1)+ear(1)+
    path('M-23 -9Q-19 -18 -7 -19Q-5 -21 0 -20L-1 -19Q10 -21 18 -14Q23 -10 23 -3L25 -5L24 0L26 -1Q25 9 17 14C10 19 3 20 -5 19C-15 18 -23 12 -25 4L-27 2L-24 2L-26 -2L-23 0Z',wash("face"),ink,1.12)+
    path('M-24 3Q-19 7 -14 5L-16 7Q-9 8 -6 3L-4 5C-1 0 -2 -5 -1 -10Q3 -4 4 4L6 3Q9 7 16 6L14 5Q21 6 24 2C23 9 14 16 7 17L6 18Q-5 20 -10 17Q-21 13 -24 3Z',wash("cream"))+
    path('M-15 -15Q-13 -17 -9 -17Q-12 -11 -8 -5Q-14 -10 -15 -15M-7 -18Q-5 -20 -2 -19L-4 -14L-3 -8Q-7 -12 -7 -18M3 -19L8 -19Q6 -11 4 -9L4 -14L2 -11Q4 -16 3 -19M13 -17L17 -14Q14 -8 9 -6Q12 -10 13 -17',tawny)+
    path('M-23 -7Q-18 -6 -15 -3L-23 -3ZM-24 -1L-15 1L-23 2ZM23 -9Q20 -5 15 -4Q21 -4 23 -6M23 -3L15 0Q20 1 23 0M22 4L14 8Q21 8 22 4','#af4b14')+
    line('M-18 -11Q-13 -18 -4 -18M2 -18L7 -18M-21 -8L-20 -10M-19 -5L-16 -5M-16 -1L-12 -2M7 -2Q10 -4 13 -3M16 -9L17 -11',.95,'#ffe799')+
    line('M-15 11L-21 10M16 10L21 8M-16 13L-19 12M14 12L20 10',.65,'#d38a40')+
    eye(-1)+eye(1)+
    '<g data-part="jaw">'+
    path('M-4 11C-4 20 4 20 4 11Z','#732e21',ink,.8)+
    path('M-3 15Q0 13 3 15Q0 20 -3 15','#fa8d76')+
    path('M-4 11L-2 13L-2 11M4 11L2 13L2 11','#fffacd')+'</g>'+
    path('M-3 8Q-3 7 0 7Q3 7 3 8Q1.6 10.1 0 10.4Q-2 9.7 -3 8','#d97452','#754027',.68)+
    line('M-.8 7.8L.9 7.8',.66,'#fff9bd')+
    line('M0 10L0 11Q-2 14 -5 11M0 11Q2 14 5 11',.88,'#532709')+
    line('M-2 15Q0 16 2 15',.54,'#bf7940')+
    [-1,1].map(s => '<g transform="scale('+s+' 1)">'+
      line('M8 9Q21 7 30 10M9 11Q21 11 29 16M8 12Q18 14 23 20',.46,'#77401b',.8)+
      line('M9 8Q21 6 31 8M10 11Q22 11 32 15M10 12Q20 15 25 19M13 -5Q18 -10 18 -16',.56,'#fff3c7')+
      line('M7 9h.2M10 10h.2M6.4 11h.1',.88,'#9a501a')+'</g>').join('');

  host.innerHTML = '<svg viewBox="0 0 160 90" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;overflow:visible" stroke-linejoin="round" stroke-linecap="round">'+
    '<defs>'+
    grad("coat",["#ffbf4a","#ffab39","#f89829","#d77117","#b35510"])+
    grad("ear",["#ffc24b","#eb8422","#cf5f12"])+
    grad("face",["#ffb735","#ffac35","#ffbd53","#fff4cb"])+
    grad("cream",["#fffef2","#fff9df","#fff8d8","#f7d39b"])+
    grad("fur",["#fff3aa","#ffbe48","#df6b14","#ffa224"],"x1='0' y1='0' x2='.95' y2='.25'")+
    grad("rump",["#ffdc7b","#ffaf30","#eb811c","#b44b0a"],"x1='.2' y1='0' x2='.7' y2='1'")+
    grad("shadow",["#8f491a","#76340c"])+
    '<radialGradient id="'+id+'shade"><stop stop-color="#3a200a" stop-opacity=".72"/><stop offset=".68" stop-color="#4d2807" stop-opacity=".44"/><stop offset="1" stop-color="#692f00" stop-opacity="0"/></radialGradient>'+
    '</defs>'+
    '<ellipse data-part="shadow" cx="81" cy="76" rx="98" ry="14" fill="'+wash("shade")+'"/>'+
    '<g data-part="anatomy"></g><g data-part="tail"></g><g data-part="head">'+face+'</g></svg>';
  const part = {};
  host.querySelectorAll('[data-part]').forEach(el=>{part[el.getAttribute("data-part")]=el;});
  const attr = (k,a,b) => part[k].setAttribute(a,b);
  const tr = (k,v) => attr(k,"transform",v);

  // Controls are in drawing units: head x/y/tilt, shoulder, elbow, paw
  // center, hip, hock. The rear arch uses an independent cubic spline.
  const poses = [
    {head:[32,54,-12], chest:[59,43], elbow:[63,62],foot:[43,76],hip:[118,52],knee:[116,62],hock:[133,65],heel:[113,73],far:[20,75],fold:1,
      back:[34,46, 39,28,53,21,73,14, 92,7,112,6,129,17, 142,25,152,41,151,53],
      belly:[150,71,129,74,110,72, 87,71,72,69,59,73, 40,73,30,61,34,46]},
    {head:[32,35,-2],chest:[58,39],elbow:[65,60],foot:[42,76],hip:[118,52],knee:[116,62],hock:[133,65],heel:[113,73],far:[19,75],fold:.94,
      back:[29,36, 36,18,54,14,73,12, 96,9,113,7,130,17, 145,26,152,42,151,53],
      belly:[150,71,129,74,110,72, 87,71,72,67,57,71, 33,71,26,51,29,36]},
    {head:[14,46,5],chest:[50,42],elbow:[34,60],foot:[5,77],hip:[118,9],knee:[104,35],hock:[132,56],heel:[118,76],far:[-11,73],fold:.14,
      back:[19,43, 33,27,53,26,74,12, 94,0,102,-21,121,-21, 141,-20,150,-3,145,16],
      belly:[141,29,122,38,105,41, 82,45,67,56,51,60, 31,64,17,54,19,43]},
    {head:[29,0,-4],chest:[57,21],elbow:[60,45],foot:[54,77],hip:[119,9],knee:[108,36],hock:[133,54],heel:[120,76],far:[30,73],fold:.06,
      back:[28,8, 38,-16,54,-23,77,-21, 96,-20,102,-16,121,-20, 139,-22,148,-2,142,16],
      belly:[138,32,121,40,104,38, 86,36,72,43,54,42, 35,40,28,19,28,8]}
  ];
  const tween = (a,b,t) => {
    const p={};
    for (const k in a) p[k]=Array.isArray(a[k]) ? lerp(a[k],b[k],t) : a[k]+(b[k]-a[k])*t;
    return p;
  };
  function paw(p,back) {
    const color = back ? '#f4d4a1' : wash("cream");
    return '<g transform="translate('+xy(p)+')">'+
      path('M6 -4Q-1 -9 -7 -5C-12 -4 -12 3 -8 3Q-5 5 -3 4Q4 5 8 2L9 -2',color,ink,1.02)+
      path('M-9 1Q-6 3 -4 2Q0 4 8 1Q6 4 -3 4Q-8 4 -9 1','#c27d3e','none',0,.38)+
      line('M-7.2 3Q-8.6 1 -6.7 -.9M-3 3.8Q-4 2 -2.7 -.2',.75,'#925221')+
      line('M-8 -3Q-6 -5 -2 -5',.98,'#fff9e8')+'</g>';
  }
  function front(p,far) {
    const A = far ? add(p.chest,[-17,-1]) : p.chest;
    const B = far ? add(p.elbow,[-20,-2]) : p.elbow;
    const C = far ? p.far : p.foot;
    const v = normal(A,B), u = normal(B,C);
    const a = add(A,mul(v,13)), b = add(B,mul(v,7.8)), c=add(C,[-2,-5]);
    const d = add(C,[7,2]), e = add(B,mul(v,-8.2)), f = add(A,mul(v,-12));
    const mid = lerp(B,C,.5);
    const z = mul(u,6.75);
    const l = add(mid,z),r=diff(mid,z);
    const hand = 'M'+xy(a)+'Q'+xy(b)+' '+xy(l)+'L'+xy(c)+'L'+xy(d)+'L'+xy(r)+'Q'+xy(add(e,[4,6]))+' '+xy(f);
    const sleeve = 'M'+xy(l)+'L'+xy(c)+'L'+xy(d)+'L'+xy(r)+'L'+xy(add(mid,[3,-2]))+'L'+xy(add(mid,[-1,0]))+'L'+xy(add(mid,[-3,-3]))+'Z';
    return path(hand,far?'#c36510':wash("fur"),ink,1.12)+path(sleeve,far?'#e8c28e':wash("cream"))+
      path('M'+xy(lerp(a,b,.29))+'Q'+xy(add(A,[0,10]))+' '+xy(lerp(f,e,.56))+'Q'+xy(add(A,[2,5]))+' '+xy(lerp(a,b,.12))+'Z',tawny)+
      path('M'+xy(lerp(a,b,.55))+'Q'+xy(add(B,[0,-6]))+' '+xy(lerp(f,e,.84))+'Q'+xy(add(B,[2,-10]))+' '+xy(lerp(a,b,.4))+'Z',tawny)+
      paw(C,far);
  }
  function rear(p,far) {
    const hip = far ? add(p.hip,[-14,-2]) : p.hip;
    const knee = far ? add(p.knee,[-16,-3]) : p.knee;
    const ankle = far ? add(p.hock,[-19,-3]) : p.hock;
    const foot = far ? add(p.heel,[-19,-3]) : p.heel;
    const out = (a,x,y) => xy(add(a,[x,y]));
    const leg = 'M'+out(hip,-17,-5)+' Q'+out(knee,-18,3)+' '+out(knee,1,5)+' L'+out(ankle,-7,0)+
      ' Q'+out(ankle,-7,5)+' '+out(foot,-4,-3)+' L'+out(foot,6,2)+' Q'+out(ankle,10,3)+' '+out(ankle,6,-3)+
      ' Q'+out(knee,28,4)+' '+out(hip,22,-5)+'Z';
    return '<g opacity="'+round(1-smooth((p.fold-.81)*9))+'">'+path(leg,far?'#b15817':wash("rump"),ink,1.13)+
      path('M'+out(ankle,-7,2)+'L'+out(ankle,0,4)+'L'+out(ankle,4,3)+'L'+out(foot,6,1)+'L'+out(foot,-2,-3)+'Z',far?'#f6d699':wash("cream"))+
      line('M'+out(ankle,-5,-4)+'Q'+out(ankle,2,-4)+' '+out(ankle,5,0),2.4,tawny)+paw(foot,far)+'</g>';
  }

  function haunch(p) {
    const f=p.fold;
    return '<g transform="translate('+xy(p.hip)+') scale('+round(.86+.14*f)+' '+round(1.27-.27*f)+')">'+
      path('M-28 11C-36 -7 -19 -24 1 -22Q24 -22 29 -4Q32 11 20 16Q3 22 -18 19L-24 17',wash("rump"))+
      path('M-28 14Q-32 7 -29 -4Q-27 -8 -24 -9Q-25 -5 -20 -2Q-17 1 -12 -2Q-12 4 -7 7Q-2 9 -5 15Q-11 18 -22 18Z',wash("cream"))+
      path('M-27 -7Q-10 -22 14 -17Q-12 -24 -27 -7M-27 -5Q-10 -14 3 -6Q-11 -18 -27 -5M-27 -1Q-8 -7 3 11Q-6 -11 -27 -1M-24 3Q-12 2 -6 16Q-15 6 -24 3',tawny)+
      path('M-11 -11Q5 -14 14 11L10 13Q6 -5 -11 -11M2 -12Q19 -10 21 12L18 13Q16 -5 2 -12M14 -13Q27 -6 25 9L27 5Q29 -6 14 -13','#bc5810')+
      line('M-29 11C-36 -7 -19 -24 1 -22Q16 -22 24 -13',1,ink)+
      line('M-27 -6Q-17 -22 2 -21M-28 -1Q-22 -9 -15 -10M-20 1L-14 2M-6 -16L2 -15M14 -8L17 -5M9 -4L13 1',1,'#ffe28b')+
      line('M-24 13Q-24 10 -22 9M-21 15L-20 12M22 -13L25 -10',.63,tawny)+'</g>';
  }

  function body(p) {
    const b=p.back, q=p.belly;
    const d='M'+xy(b.slice(0,2))+'C'+xy(b.slice(2))+' '+xy(q)+'Z';
    const spine=t=>{
      const n=Math.min(2,Math.floor(t*3))*6;
      return curve(...[0,2,4,6].map(k=>b.slice(n+k,n+k+2)),t*3-n/6);
    };
    let stripes='';
    for(let j=0;j<12;j++) {
      const t=.09+j*.073;
      const origin=spine(t);
      const root=add(origin,[0,-2]);
      const end=add(origin,[(5-j)*3.45,16+12*Math.sin(j*1.68)**2]);
      const ctrl=add(lerp(origin,end,.48),[(j<5?1:-1)*7,0]);
      stripes+=path('M'+xy(add(root,[-3,0]))+'Q'+xy(diff(ctrl,[2,0]))+' '+xy(end)+'Q'+xy(add(ctrl,[3,0]))+' '+xy(add(root,[3,0]))+'Z',tawny,'none',0,.93)+
        line('M'+xy(add(root,[4,0]))+'Q'+xy(add(ctrl,[4,-2]))+' '+xy(add(end,[2,-2])),1.14,'#ffdc69');
    }
    const [x,y]=p.chest;
    return '<defs><clipPath id="'+id+'profile">'+path(d,'white')+'</clipPath></defs>'+
      path(d,wash("coat"),ink,1.24)+
      '<g clip-path="'+wash("profile")+'">'+stripes+
      '<g transform="translate('+round(x)+' '+round(y)+')">'+
      path('M-38 -29Q-17 -12 -15 0L-11 -3L-12 7Q-7 16 4 16L0 19L12 21Q20 27 47 21L42 37L-43 36Z',wash("cream"))+
      line('M-6 3Q0 5 9 2M-4 9L0 10M11 15L15 15M16 18L18 19',.96,'#ffd575')+'</g>'+
      line('M'+xy(b.slice(0,2))+'C'+xy(b.slice(2)),4,'#ffe47a',.48)+'</g>'+
      line('M'+xy(b.slice(0,2))+'C'+xy(b.slice(2)),1.2,ink);
  }

  const tailPoses=[
    [145,47, 158,47,159,65,145,71, 127,79,100,72,74,74],
    [145,47, 157,47,161,65,146,70, 128,76,100,73,74,70],
    [139,0,166,13,180,-1,181,-22, 182,-38,172,-49,162,-42],
    [138,1,162,-5,176,-24,171,-42, 167,-60,150,-58,152,-44]
  ];
  // Extrude a tapered ribbon along a double Bezier. The stripes and white
  // tip all share the same moving surface, including during the slow curl.
  function tail(p,flick) {
    p=p.slice();
    p[11]+=flick*.36;p[13]+=flick;
    const sample=t=>{
      const j=t<=.5?0:6;
      return curve(...[0,2,4,6].map(k=>p.slice(j+k,j+k+2)),t*2-j/6);
    };
    const ribbon=(t,s)=>{
      const n=normal(sample(t-.001),sample(t+.001));
      return add(sample(t),mul(n,(7.1-1.3*t)*s));
    };
    const row=(start,end,s,n=20)=>Array.from({length:n+1},(_,i)=>xy(ribbon(start+i*(end-start)/n,s))).join(' L');
    const cap=' A5.8 5.8 0 0 1 '+xy(ribbon(1,1));
    const outer='M'+row(0,1,-1)+cap+' L'+row(1,0,1);
    let html=path(outer,"#f9a52c",ink,1.28)+
      path('M'+row(0,1,-.97)+' L'+row(1,0,-.32)+'Z','#ae4c0b','none',0,.5)+
      line('M'+row(.03,.91,.6),2.1,'#ffe477',.86);
    for(let j=0;j<8;j++) {
      let t=.11+j*.105;
      html+=path('M'+xy(ribbon(t,-1))+'Q'+xy(ribbon(t+.055,.14))+' '+xy(ribbon(t,.96))+'L'+xy(ribbon(t+.046,.96))+'Q'+xy(ribbon(t+.119,.21))+' '+xy(ribbon(t+.058,-1))+'Z',tawny,'none',0,.9);
    }
    html+=path('M'+row(.91,1,-1,4)+cap+' L'+row(1,.91,1,4)+'L'+xy(ribbon(.925,.18))+'L'+xy(ribbon(.9,.3))+'Z',wash("cream"))+line(outer,1.24);
    part.tail.innerHTML=html;
  }

  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const moves=[[0,0],[.86,1],[1.35,1],[2.48,2],[3.32,2],[4.21,3],[5.12,3],[6.18,1],[6.52,1],[7.38,0]];
  const ease=(a,b,t)=>smooth((t-a)/(b-a));
  const gate=(a,b,c,d,t)=>ease(a,b,t)*(1-ease(c,d,t));
  let last=-1, start=null, idle=false, oldFlick=0, token;
  function frame(ms) {
    if(ms-last<32 && last>0) {token=requestAnimationFrame(frame);return;}
    last=ms;
    const now=ms*.001;
    let t=start==null?-1:now-start;
    if(t>=7.38){t=-1;start=null;idle=false;}
    const breath = Math.sin(now*1.67)+.15*Math.sin(now*3.34);
    let j=1;
    while(moves[j][0]<t)j++;
    const [a,k]=moves[j-1], [b,h]=moves[j], u=ease(a,b,t);
    const p=tween(poses[k],poses[h],u);
    const bow=gate(1.52,2.32,3.33,4.07,t);
    const standing=gate(3.35,4.15,5.03,6.12,t);
    const awake=gate(0,.79,6.52,7.38,t);
    const flick= -6*gate(0,.28,.35,.87,now%7.69)
      -2*gate(.81,.98,1,1.36,now%7.69)+awake*Math.sin(t*3.1)*3;
    if(t>=0||!idle) {
      const v=tailPoses;
      let tc=lerp(v[k],v[h],u);
      if(k===1&&h===2 || k===3&&h===1) {
        const raised=k===1?v[h]:v[k], forward=k===1?u:1-u;
        const ribbon=[
          v[1],
          [144,38, 161,40,164,55,152,66, 140,77,114,75,99,67],
          [143,29, 159,32,155,43,155,52, 155,64,153,69,135,72],
          [141,19, 162,17,160,36,161,46, 162,57,171,65,188,68],
          [140,9, 160,9,154,35,170,36, 192,38,199,18,188,1],
          raised
        ];
        const j=Math.min(4,Math.floor(5*forward));
        tc=lerp(ribbon[j],ribbon[j+1],5*forward-j);
      }
      part.anatomy.innerHTML=rear(p,true)+front(p,true)+body(p)+rear(p,false)+haunch(p)+front(p,false);
      tail(tc,flick);
      idle=t<0;
    }else if(flick!==oldFlick)tail(tailPoses[0],flick);
    oldFlick=flick;
    const scale=1+breath*(1-awake)*.018;
    tr("anatomy","translate(0 77) scale(1 "+scale+") translate(0 -77)");
    attr("shadow","opacity",round(1-.32*bow-.44*standing));
    const [x,y,r]=p.head;
    tr("head","translate("+round(x)+" "+round(y-.42*breath+bow*Math.sin(t*6.5)*1.9)+") rotate("+round(r+Math.sin(4.3*t)*awake*3.4+standing*6)+")");
    const ear=gate(0,.12,.13,.42,(now+2)%5.4)+gate(.44,.55,.59,.86,(now+2)%5.4)*.64;
    tr("ear1","rotate("+round(-ear*17-awake*4)+" -16 -10)");
    tr("ear-1","rotate("+round(-ear*4+awake*Math.sin(t*4)*6)+" -16 -10)");
    const openness=gate(.14,.72,1.53,2.21,t)*(1-gate(.98,1.1,1.14,1.28,t))*.88+
      gate(3.45,4.1,6.08,6.94,t)*(1-gate(4.51,4.64,4.75,4.92,t))*(1-gate(5.45,5.61,5.72,5.93,t));
    for(const s of [-1,1]){
      tr("eye"+s,"scale(1 "+round(openness)+")");
      attr("lid"+s,"d","M-5 0Q0 "+round(3.6*(1-openness)-3.4*bow)+" 6 -1");
    }
    tr("jaw","translate(0 11) scale(1 "+round(gate(2.08,2.63,3.02,3.37,t))+") translate(0 -11)");
    if(host.isConnected&&!reduced.matches)token=requestAnimationFrame(frame);
  }
  function wake() {
    if(start!=null)return;
    start=performance.now()*.001;
    if(reduced.matches) {
      start-=4.25;
      last=-1;frame(performance.now());
      setTimeout(()=>{start=null;idle=false;last=-1;frame(performance.now());},1300);
    }
  }
  host.addEventListener('click',wake);
  const resume=()=>{
    cancelAnimationFrame(token);
    last=-1;start=null;idle=false;
    frame(performance.now());
  };
  reduced.addEventListener?.('change',resume);
  resume();
  return ()=>{cancelAnimationFrame(token);host.removeEventListener('click',wake);reduced.removeEventListener?.('change',resume);};
};
