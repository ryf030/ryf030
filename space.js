/* A small, walkable set in metres. North is -Z. The scale is calibrated against
   the skirting, eye line and projection centre in the painted elevations. */
// Placement in the 1672 × 941 elevation. The feathered inset retains the room's
// own spotlight rail, bird, bookcase and bench in both renderers.
const projectMount={x:482,y:283,w:640,h:360,clip:[498,313,1107,591],fade:10};
const doorMount=[
  {x:1069,y:431,w:214,h:151,clip:[1074,445,1277,557],fade:4},
  {x:442,y:835,w:214,h:151,clip:[447,849,652,961],fade:4}
];
window.projectBackdrop=function(view,imageURL,inside,night,mobile,pan){
  let layer=view.querySelector('.project-backdrop');
  if(inside===null){layer?.remove();return}
  const vertical=!inside&&mobile;
  const {x,y,w,h,clip:[l,t,r,b],fade}=inside?projectMount:doorMount[+vertical];
  const mount=inside?'inside':vertical?'vertical':'wide';
  if(layer&&layer.dataset.mount!==mount){layer.remove();layer=null}
  if(!layer){
    layer=document.createElement('div');
    layer.className='project-backdrop';
    layer.dataset.mount=mount;
    layer.setAttribute('aria-hidden','true');
    const edge=(angle,length)=>`linear-gradient(${angle},transparent,black ${100*fade/length}%,black ${100-100*fade/length}%,transparent)`;
    Object.assign(layer.style,{
      position:'absolute',pointerEvents:'none',
      backgroundImage:'url("'+imageURL('work-wall')+'")',
      backgroundRepeat:'no-repeat',
      maskImage:edge('90deg',r-l)+','+edge('180deg',b-t),maskComposite:'intersect'
    });
    view.appendChild(layer)
  }
  const iw=vertical?941:1672,ih=vertical?1672:941;
  const width=view.clientWidth,height=view.clientHeight,k=Math.max(width/iw,height/ih);
  Object.assign(layer.style,{
    left:(width-iw*k)*pan+l*k+'px',top:(height-ih*k)*.5+t*k+'px',
    width:(r-l)*k+'px',height:(b-t)*k+'px',
    backgroundSize:w*k+'px '+h*k+'px',backgroundPosition:(x-l)*k+'px '+(y-t)*k+'px',
    filter:night?'brightness(.88) sepia(.18) saturate(1.24)':'brightness(1.05)'
  })
};
window.createSpace = async function (T,host,imageURL,initialVertical) {
  const renderer = new T.WebGLRenderer({alpha:false,antialias:true,powerPreference:'high-performance'});
  const {sin,cos,min,max,abs,atan,PI}=Math;
  const V=T.Vector3,clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(x,y,t)=>x+(y-x)*t;
  const smooth=(a,b,x)=>{let u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
  const cache={};
  function load(id) {
    if(!cache[id]){
      const im=new Image(), t=new T.Texture(im);
      t.anisotropy=min(4,renderer.capabilities.getMaxAnisotropy());
      const ready=new Promise((yes,no)=>{
        im.onload=()=>{t.needsUpdate=true;yes(t)};
        im.onerror=()=>no(Error('Artwork unavailable: '+id));
      });
      im.src=imageURL(id);
      cache[id]={texture:t,ready}
    }
    return cache[id]
  }
  const interior=new T.Scene(),yard=new T.Scene();
  const eye=1.55, F=850, CX=836, CY=470.5, HF=eye*F, back=HF/(662-CY);
  const side=3.39, high=eye+CY*side/CX, edgeZ=side*F/CX, rear=3.25;
  const rcam=new T.PerspectiveCamera(56,1,.04,40), gardenCam=rcam.clone();
  const ray=new T.Raycaster(),mouse=new T.Vector2(),hit=new V();
  const floorPlane=new T.Plane(new V(0,1,0),0);
  const dark={value:0},clock={value:0},enter={value:0},atlas=load('timber');
  const lamps={value:new V(1,1,1)},ripples={value:new Float32Array(12)};
  const first=load(initialVertical?'portrait':'forest');
  const front=load('gallery'),work=load('work-wall');
  const geom=(p,uv,indices)=>{
    let g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(indices);return g
  };
  function mesh(child,g,mat,name) {
    const m=new T.Mesh(g,mat);m.name=name;child.add(m);return m
  }
  const vertexShader=`
    varying vec3 world;
    varying vec2 tex;
    void main(){
      tex=uv;
      vec4 p=modelMatrix*vec4(position,1.);
      world=p.xyz;
      gl_Position=projectionMatrix*viewMatrix*p;
    }`;
  const common=`
    varying vec3 world;
    varying vec2 tex;
    uniform sampler2D day,timber,night;
    uniform float dusk,time,entry;
    uniform vec3 lamps;
    vec3 board(vec2 st) {
      vec2 uv=vec2(.504,.004)+vec2(.492)*fract(st);
      vec3 c=texture2D(timber,uv).rgb;
      float dist=min(3.39-abs(world.x),3.25-world.z);
      c*=.72+.255*smoothstep(-.04,.76,dist);
      float lum=.5+.5*cos(1.45*world.x+.38)*cos(world.z+.3);
      return c*mix(vec3(1.),vec3(.34,.31,.33)+vec3(.4,.21,.09)*lum,dusk);
    }
    vec3 evening(vec3 c,float strength){
      float g=smoothstep(-.03,.18,c.g-c.r);
      float hot=smoothstep(.09,.44,c.r-c.b)*smoothstep(.4,.96,c.r);
      vec3 moon=c*vec3(.22,.37,.63)+vec3(0.,.032,.064);
      moon=mix(moon,c*vec3(.94,.66,.38),hot*(1.-g));
      return mix(c,moon,strength);
    }
    vec3 ink(vec2 uv){return mix(texture2D(day,uv).rgb,texture2D(night,uv).rgb,dusk);}
  `;
  function paint(code,day=front,night=day,glass=false){
    return new T.ShaderMaterial({side:T.DoubleSide,transparent:glass,vertexShader,
      fragmentShader:common+code,
      uniforms:{time:clock,dusk:dark,entry:enter,lamps,day:{value:day.texture},night:{value:night.texture},timber:{value:atlas.texture}}})
  }
  // Lay out a 3D set by intersecting each view ray with the appropriate physical
  // surface. Fragment coordinates are reprojected, not interpolated in screen space.
  function grid(scene,mat,name,width,height,depth,cols,rows){
    const p=[],indices=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=i*width/cols,v=j*height/rows,d=depth(u,v);
      p.push((u-width/2)*d/F,eye+(height/2-v)*d/F,-d);
      if(i<cols&&j<rows){
        let q=i+(cols+1)*j;
        indices.push(q,q+cols+1,q+1,q+1,q+cols+1,q+cols+2)
      }
    }
    return mesh(scene,geom(p,null,indices),mat,name)
  }
  // Interior. The narrow return around the right-hand stair is recessed.
  function northDistance(x,y) {
    let d=back;
    if(x>1127)d+=smooth(1127,1156,x)*(1-smooth(1189,1235,x))*.64;
    // The two angled returns are planar in inverse depth. They keep the edges
    // of the desk and bookcase straight when viewed across the room.
    if(x<480||x>1144){
      const u=x<480?1-x/480:(x-1144)/528;
      d=1/mix(1/d,1/edgeZ,u);
    }
    if(x<480&&x>299&&y>391)d-=.113*smooth(299,346,x)*smooth(391,428,y)*(1-smooth(439,480,x));
    if(x<285&&y>510)d-=.255*smooth(510,620,y)*smooth(0,135,x)*(1-smooth(135,285,x));
    if(x>1210&&y>490)d-=.40*smooth(490,636,y)*smooth(1210,1400,x)*(1-smooth(1400,1672,x));
    if(x>578&&x<1004&&y>592)d-=.33*smooth(592,618,y)*smooth(578,609,x)*(1-smooth(973,1004,x));
    return min(d,y>CY?HF/(y-CY):F*(high-eye)/max(.01,CY-y));
  }
  // Use one registered view of the exhibition in the room and through the doors.
  function addExhibition(material,{x,y,w,h,clip,fade}){
    Object.assign(material.uniforms,{
      plaster:{value:work.texture},mount:{value:new T.Vector4(x,y,w,h)},
      cut:{value:new T.Vector4(...clip)},fade:{value:fade}
    });
  }
  const exhibition=`
    uniform sampler2D plaster;
    uniform vec4 mount,cut;
    uniform float fade;
    vec3 hangArt(vec3 c,vec2 px){
      vec2 margin=min(px-cut.xy,cut.zw-px);
      if(min(margin.x,margin.y)>0.){
        vec2 uv=(px-mount.xy)/mount.zw;
        vec3 art=texture2D(plaster,vec2(uv.x,1.-uv.y)).rgb;
        art*=mix(vec3(1.,1.095,1.2),vec3(.95,.84,.73),dusk);
        vec2 feather=smoothstep(vec2(0.),vec2(fade),margin);
        c=mix(c,art,feather.x*feather.y);
      }
      return c;
    }`;
  // Interior paintings include the warm pools of light. Fade only the light
  // contributed by each fixture, retaining the cool skylights and window light.
  // These functions also shade the raised prints, in the same elevation space.
  const fixtures=`
    float pool(vec2 p,vec2 center,vec2 radius){
      vec2 d=(p-center)/radius;
      return 1.-smoothstep(0.,1.,dot(d,d));
    }
    vec3 dim(vec3 c,float falloff,float bulb){
      float shade=clamp(falloff,0.,1.);
      float lum=dot(c,vec3(.35,.5,.15));
      vec3 daylight=c*vec3(.74,.81,.86);
      vec3 ambient=c*vec3(.14,.23,.34)+lum*vec3(.05,.11,.21);
      vec3 unlit=mix(daylight,ambient,dusk);
      vec3 metal=mix(vec3(.42,.36,.17),vec3(.13,.15,.15),dusk)*(.5+.6*lum);
      return mix(mix(c,unlit,shade),metal,bulb);
    }
    vec3 interiorLight(vec3 c,vec2 p){
      if(lamps.x<1.){
        vec2 d=(p-vec2(834.,207.))/vec2(57.,14.5);
        float bulb=1.-smoothstep(.81,1.12,dot(d,d));
        float glow=pool(p,vec2(834.,209.),vec2(96.,78.));
        float wood=pool(p,vec2(812.,733.),vec2(526.,214.))*smoothstep(620.,693.,p.y);
        float spill=.61*pool(p,vec2(826.,360.),vec2(413.,232.));
        c=dim(c,(1.-lamps.x)*(.95*glow+.75*wood+spill),(1.-lamps.x)*bulb);
      }
      if(lamps.y<1. && p.x>1120.){
        vec2 d=p-vec2(1464.,501.);
        d.y+=.093*d.x;
        d/=vec2(45.,10.);
        float bulb=1.-smoothstep(.79,1.18,dot(d,d));
        float poolDesk=pool(p,vec2(1447.,633.),vec2(252.,116.));
        float glow=pool(p,vec2(1464.,519.),vec2(132.,122.));
        float chair=pool(p,vec2(1402.,728.),vec2(245.,202.));
        float warm=smoothstep(-.14,.35,c.r-c.b);
        float power=.94*poolDesk+glow+.65*chair;
        c=dim(c,(1.-lamps.y)*power*mix(.45,1.,warm),(1.-lamps.y)*bulb);
      }
      if(lamps.z<1. && p.x>394. && p.x<1150. && p.y>246. && p.y<731.){
        float dx=min(min(abs(p.x-543.),abs(p.x-700.)),
                 min(abs(p.x-829.),min(abs(p.x-960.),abs(p.x-1066.))));
        float dy=p.y-298.;
        vec2 d=vec2(dx/11.,dy/4.1);
        float bulb=1.-smoothstep(.71,1.26,dot(d,d));
        float beam=1.-smoothstep(8.,34.+.72*max(0.,dy),dx);
        beam*=smoothstep(-8.,8.,dy)*(1.-smoothstep(39.,200.,dy));
        float wash=smoothstep(427.,510.,p.x)*(1.-smoothstep(1093.,1132.,p.x));
        wash*=smoothstep(250.,306.,p.y)*(1.-smoothstep(551.,700.,p.y));
        c=dim(c,(1.-lamps.z)*wash*(.83+.5*beam),(1.-lamps.z)*bulb);
      }
      return c;
    }`;
  const frontMat=paint(exhibition+fixtures+`
    void main(){
      vec2 st=.5+vec2(world.x,world.y-1.55)*vec2(850./1672.,850./941.)/(-world.z);
      vec2 px=vec2(st.x,1.-st.y)*vec2(1672.,941.);
      vec3 c=hangArt(ink(st),px);
      if(world.y<.025){
        float k=smoothstep(.007,.135,st.y);
        c=mix(board(vec2(world.x*.196+.37,world.z*.26)),c,k);
        float sun=smoothstep(.58,.98,c.g)*(1.-dusk);
        c*=1.+(.012+.055*sun)*sin(3.*world.x+time*.92)*cos(3.7*world.z+time*.51);
      }
      gl_FragColor=vec4(interiorLight(c,px),1.);
    }`,front,load('evening'));
  const {x:mx,y:my,w:mw,h:mh}=projectMount;
  addExhibition(frontMat,projectMount);
  const north=grid(interior,frontMat,'Gallery • fitted north wall, alcoves, raked ceiling and parquet',1672,941,northDistance,238,140);
  const sections=[];
  function panel(name,points,material,u0=0,v0=0,u1=1,v1=1,target=''){
    const plane=mesh(interior,geom(points.flat(),[u0,v1,u1,v1,u1,v0,u0,v0],[0,1,2,0,2,3]),material,name);
    if(target){plane.userData.to=target;sections.push(plane)}
    return plane
  }
  const wallMat=paint(`void main(){
    vec3 c=texture2D(timber,tex).rgb;
    c=evening(c,dusk);
    c*=.71+.29*smoothstep(0.,.29,min(world.y,3.45-world.y));
    gl_FragColor=vec4(c,1.);
  }`);
  const stone=paint(`void main(){gl_FragColor=vec4(board(vec2(world.x*.196+.37,world.z*.26)),1.);}`);
  const beams=paint(`void main(){
    vec2 st=vec2(.504,.004)+.492*fract(world.xz*vec2(.22,.47));
    vec3 c=texture2D(timber,st).rgb;
    gl_FragColor=vec4(c*vec3(.225,.39,.31)*(1.-dusk*.5),1.);
  }`);
  const s=side,r=rear,e=-edgeZ,t=high;
  panel('Library wall',[[-s,t,r],[-s,t,e],[-s,0,e],[-s,0,r]],wallMat,.002,.505,.498,.996,'bindings');
  panel('Open forest windows',[[s,t,e],[s,t,r],[s,0,r],[s,0,e]],wallMat,.502,.505,.998,.996,'boards');
  const south=panel('Garden doors',[[s,t,r],[-s,t,r],[-s,0,r],[s,0,r]],wallMat,.002,.005,.498,.496,'south');
  panel('Floor',[[-s,-.006,-3.73],[s,-.006,-3.73],[s,-.006,r],[-s,-.006,r]],stone);
  panel('Roof',[[-s,t+.004,-4],[s,t+.004,-4],[s,t+.004,r],[-s,t+.004,r]],beams);
  const paints={};
  function timber(x,y,z,w,h,d,color,night){
    const key=color+':'+night;
    const m=paints[key]||(paints[key]=paint(`
      void main(){
        vec3 c=mix(vec3(${color}),vec3(${night}),dusk)/255.;
        vec3 n=abs(normalize(cross(dFdx(world),dFdy(world))));
        vec2 st=abs(n.y)>.5?world.zx:vec2(world.x+world.z,world.y);
        float grain=texture2D(timber,vec2(.504,.004)+.492*fract(st*vec2(.53,.25))).g;
        float rim=smoothstep(0.,.05,min(min(tex.x,tex.y),min(1.-tex.x,1.-tex.y)));
        gl_FragColor=vec4(c*(.64+grain*.65)*(.89+rim*.14+n.z*.12-n.y*.15),1.);
      }`));
    m.extensions.derivatives=true;
    let b=mesh(interior,new T.BoxGeometry(w,h,d),m,'Joinery');b.position.set(x,y,z);return b
  }
  // Inset glazing, shelf rails, door jambs and timber trusses have real depth.
  const jade='50.,78.,29.',pine='19.,38.,27.',bronze='176.,107.,38.',bark='91.,52.,22.';
  for(const sign of [-1,1]){
    for(const z of [e+.035,r-.04]){
      timber(sign*(s-.02),t*.5,z,.145,t,.186,jade,pine);
      timber(sign*(s-.09),t*.5,z,.03,t,.111,'65.,87.,34.',pine)
    }
    timber(sign*(s-.025),.062,-.08,.083,.116,6.63,jade,pine);
    timber(sign*(s-.036),t-.097,-.08,.108,.215,6.63,jade,pine);
    timber(sign*1.195,1.54,r-.041,.048,3.05,.096,bronze,bark)
  }
  for(let z of [-2.92,-1.33,.59,2.47]){
    timber(0,high-.058,z,2*s,.18,.174,jade,pine);
    timber(0,high-.144,z,2*s,.02,.162,'85.,91.,37.',pine)
  }
  for(const u of [.028,.183,.324,.464,.611,.763,.919]){
    timber(-s+.024,t*.496,r-u*(r-e),.084,t*.92,.043,jade,pine);
  }
  timber(s-.036,.874,-.09,.176,.061,6.50,bronze,bark);
  const point=(x,y,d=northDistance(x,y))=>new V((x-CX)/F*d,eye+(CY-y)*d/F,-d);
  // The back of each wooden frame meets its painted cast shadow. Its glazing
  // catches the opposite garden doors as the visitor walks past.
  const prints=paint(fixtures+`
    uniform vec4 mount;
    void main(){
    vec3 c=texture2D(day,tex).rgb*mix(vec3(1.),vec3(.97,.85,.73),dusk);
    c=interiorLight(c,mount.xy+mount.zw*vec2(tex.x,1.-tex.y));
    vec3 look=normalize(world-cameraPosition);
    vec3 garden=texture2D(timber,.25+.24*vec2(-look.x,look.y),2.).rgb;
    float glare=(.026+.13*(1.-abs(look.z)))*(1.-.76*dusk);
    gl_FragColor=vec4(mix(c,garden,glare),1.);
  }`,work);
  prints.uniforms.mount=frontMat.uniforms.mount;
  const {width:aw,height:ah,frames}=window.wallArt;
  const printBounds=[];
  for(const [i,[x,y,x2,y2]] of frames.entries()){
    const left=mx+x*mw/aw,top=my+y*mh/ah,right=mx+x2*mw/aw,bottom=my+y2*mh/ah;
    const a=point(left,top,back),b=point(right,bottom,back);
    const depth=i<3?.052:.035,z=-back+depth;
    timber((a.x+b.x)*.5,(a.y+b.y)*.5,z-depth/2,b.x-a.x,a.y-b.y,depth,bronze,bark);
    const face=panel('Work exhibit '+i,[[a.x,a.y,z],[b.x,a.y,z],[b.x,b.y,z],[a.x,b.y,z]],prints,x/aw,1-y2/ah,x2/aw,1-y/ah,'frame');
    face.position.z=.001;
    printBounds.push({left,top,right,bottom,z:z+face.position.z})
  }
  // A real cleft in the forward elevation opens onto the reverse side of the door.
  const yardViews={};
  function makeApproach(mobile){
    const w=mobile?941:1672,h=mobile?1672:941,threshold=mobile?1034:625;
    const opening=mobile?[393,816,651,threshold]:[1019,415,1278,threshold];
    const depth=HF/(threshold-h/2),x=(opening[0]+opening[2]-w)*.5*depth/F;
    const day=load(mobile?'portrait':'forest'),night=load(mobile?'portrait-night':'moon');
    const mat=paint(exhibition+`
      uniform vec2 size;
      uniform vec4 gate;
      uniform vec3 ripple[4];
      // The stream recedes in the painting, so circular disturbances
      // project as ellipses. Keep the bridge, shore and reeds stationary.
      vec3 disturb(vec3 c,vec2 uv,vec2 p){
        bool tall=size.y>size.x;
        float bank=tall?1340.:831.;
        float edge=abs(p.x-(tall?470.:827.));
        float span=tall?170.+clamp(.53*(p.y-bank),0.,85.):178.+clamp(.67*(p.y-bank),0.,55.);
        float mask=smoothstep(bank,bank+13.,p.y)*smoothstep(span,span+14.,edge);
        if(tall)mask*=1.-smoothstep(1485.,1550.,p.y);
        else mask*=1.-smoothstep(475.,626.,edge);
        if(mask<.001)return c;
        // Include the golden reflections, but not high-chroma green leaves.
        mask*=1.-.9*smoothstep(.06,.31,c.g-max(c.r,c.b));
        vec2 offset=vec2(0.);
        float glint=0.;
        for(int i=0;i<4;i++){
          float age=ripple[i].z;
          if(age<0.||age>2.2)continue;
          vec2 diff=(p-ripple[i].xy)*vec2(1.,2.38);
          float radius=length(diff);
          float crest=radius-(119.-age*15.)*age;
          float width=16.+age*8.;
          float pulse=exp(-crest*crest/(width*width))*(1.-smoothstep(.18,2.2,age));
          float phase=crest*.40+.38*sin(.13*p.x+.11*p.y+age*2.);
          vec2 direction=diff/max(radius,1.);
          offset+=direction*vec2(1.8,2.8)*cos(phase)*pulse;
          glint+=(pow(max(0.,sin(phase)),6.)*.60-.09)*pulse;
        }
        vec3 wave=ink(uv+offset*vec2(1.,-1.)/size);
        return mix(c,wave+mix(vec3(.86,1.,.73),vec3(.56,.88,1.),dusk)*glint,mask);
      }
      void main(){
        vec2 uv=.5+vec2(world.x,world.y-1.55)*850./(size*(-world.z));
        vec2 px=vec2(uv.x,1.-uv.y)*size;
        vec3 c=hangArt(ink(uv),px);
        if(uv.y<.21&&ripple[0].z>=0.)c=disturb(c,uv,px);
        // Catch reflected light in the narrow areas of water beside the bridge.
        float shore=1.-smoothstep(.09,.17,uv.y);
        float water=shore*smoothstep(.015,.15,c.b-c.r)*smoothstep(.08,.19,abs(uv.x-.5));
        float wave=sin(uv.x*75.+uv.y*196.+time*1.7)*sin(uv.y*308.-time*.83);
        c+=vec3(1.,.98,.55)*water*.16*pow(max(0.,wave),3.);
        vec2 edge=min(px-gate.xy,gate.zw-px);
        float hole=smoothstep(-1.1,1.,min(edge.x,edge.y));
        float alpha=(1.-hole*smoothstep(.48,.80,entry))*(1.-smoothstep(.86,.996,entry));
        gl_FragColor=vec4(c,alpha);
      }`,day,night,true);
    addExhibition(mat,doorMount[+mobile]);
    mat.uniforms.size={value:new T.Vector2(w,h)};
    mat.uniforms.gate={value:new T.Vector4(...opening)};
    mat.uniforms.ripple=ripples;
    const m=grid(yard,mat,'Veranda, front garden and bridge',w,h,(u,v)=>min(depth,HF/max(.01,v-h/2)),70,122);
    return {m,w,h,x,depth,opening,day,night}
  }
  let outside,vertical,width,height,aspect;
  function resize(w,h){
    width=w;height=h;aspect=w/h;
    const v=aspect<.8;
    if(v!==vertical){
      vertical=v;
      if(outside)outside.m.visible=false;
      outside=yardViews[v]||(yardViews[v]=makeApproach(v));outside.m.visible=true
    }
    renderer.setPixelRatio(min(window.devicePixelRatio||1,2,Math.sqrt(3400000/(w*h))));
    renderer.setSize(w,h,false);
  }
  resize(innerWidth,innerHeight);
  await Promise.all([first.ready,front.ready,work.ready,atlas.ready,cache.evening.ready,outside.day.ready,outside.night.ready]);
  renderer.autoClear=false;
  renderer.setClearColor(0x19341d,1);
  window.projectBackdrop(host,imageURL,null);
  host.appendChild(renderer.domElement);
  const spots={
    projects:point(802,586),library:point(412,501),journal:point(1464,625),
    south:new V(0,1.45,r-.08),cat:point(1212,837,HF/(837-CY))
  };
  let eyeScale=1;
  function render(state){
    const {arrival:q,night,time,pos,look,zoom,bob,fx}=state;
    lamps.value.set(clamp(fx?.pendant??1),clamp(fx?.desk??1),clamp(fx?.rail??1));
    const drops=fx?.ripples;
    for(let i=0;i<4;i++){
      const ripple=drops?.[i];
      ripples.value[3*i]=ripple?.u??0;
      ripples.value[3*i+1]=ripple?.v??0;
      ripples.value[3*i+2]=ripple?.age??-1;
    }
    clock.value=time;dark.value=night;enter.value=q;
    const o=outside;
    renderer.clear();
    if(q>.01){
      let full=Math.min(945,1665/aspect);
      if(aspect<1.26)full=mix(full,1160,clamp((1.26-aspect)*1.7));
      rcam.aspect=aspect;
      rcam.fov=360/PI*atan(full/(2*F*zoom));
      eyeScale=height*F*zoom/full;
      rcam.position.set(pos.x,eye+bob,pos.z+2.38*(1-smooth(.48,1,q)));
      rcam.rotation.set(look.y,-look.x,0,'YXZ');
      rcam.updateProjectionMatrix();rcam.updateMatrixWorld();
      renderer.render(interior,rcam)
    }
    if(q<.9999){
      const vh=min(o.h,o.w/aspect)*.989;
      const shift=(o.w-vh*aspect)*(vertical?.097:.17);
      gardenCam.setViewOffset(o.w,o.h,(o.w-vh*aspect)*.5+shift*(1-q),(o.h-vh)*.5,vh*aspect,vh);
      gardenCam.fov=360/PI*atan(.5*o.h/F);
      gardenCam.position.set(o.x*(q+q*(1-q)*.17),eye+bob,-o.depth*q*.973);
      gardenCam.rotation.set(0,0,0);
      gardenCam.updateProjectionMatrix();gardenCam.updateMatrixWorld();
      renderer.clearDepth();renderer.render(yard,gardenCam)
    }
  }
  const xy=(p,camera)=>{
    const a=p.clone().project(camera);
    return {x:(a.x+1)*.5*width,y:(1-a.y)*.5*height,in:a.z<1&&a.z>0}
  };
  // The same registration as the shaders, in source pixels and CSS pixels.
  // Project onto the surface of a mounted print, including its frame depth.
  function project(u,v,home=false){
    if(home){
      const {w,h,depth}=outside,d=min(depth,HF/max(.01,v-h/2));
      return xy(new V((u-w/2)*d/F,eye+(h/2-v)*d/F,-d),gardenCam)
    }
    for(const frame of printBounds){
      if(u>=frame.left&&u<=frame.right&&v>=frame.top&&v<=frame.bottom){
        const p=point(u,v,back);
        p.z=frame.z;
        return xy(p,rcam)
      }
    }
    return xy(point(u,v),rcam)
  }
  function locate(x,y,home=false){
    if(x<0||x>width||y<0||y>height)return null;
    mouse.set(2*x/width-1,1-2*y/height);
    ray.setFromCamera(mouse,home?gardenCam:rcam);
    // Include non-interactive beams, side walls and furniture as occluders.
    const surface=home?ray.intersectObject(outside.m,false)[0]:ray.intersectObjects(interior.children,false)[0];
    if(!surface)return null;
    if(surface.object.material===prints){
      return {u:mx+surface.uv.x*mw,v:my+(1-surface.uv.y)*mh}
    }
    const p=surface.point;
    if((!home&&surface.object!==north)||p.z>=0)return null;
    return {u:(home?outside.w/2:CX)-p.x*F/p.z,v:(home?outside.h/2:CY)+(p.y-eye)*F/p.z}
  }
  function position(name,home){
    if(home){
      const o=outside,u=vertical?628:1267,y=vertical?1042:635;
      let p=new V((u-o.w/2)*o.depth/F,eye+(o.h/2-y)*o.depth/F,-o.depth);
      return {...xy(p,gardenCam),w:(vertical?119:96)*height/(min(o.h,o.w/aspect)*.989)}
    }
    const p=spots[name],screen=xy(p,rcam);
    if(name==='cat'){
      const d=p.clone().applyMatrix4(rcam.matrixWorldInverse);
      screen.w=.624*eyeScale/max(.15,-d.z);
    }
    return screen
  }
  const targets=[north,...sections];
  function pick(x,y){
    mouse.set(2*x/width-1,1-2*y/height);
    ray.setFromCamera(mouse,rcam);
    const wall=ray.intersectObjects(targets,false)[0];
    const ground=ray.ray.intersectPlane(floorPlane,hit);
    if(ground&&abs(hit.x)<=side&&hit.z<=rear&&hit.z>=-back-.65&&(!wall||wall.distance>=ray.ray.origin.distanceTo(ground)-.05)){
      return {to:'step',x:hit.x,z:hit.z}
    }
    if(!wall)return null;
    const plane=wall.object.userData.to;
    const name={bindings:'west',boards:'east',south:'south'}[plane];
    if(!name)return null;
    const u=wall.uv.x*740,v=(1-wall.uv.y)*416;
    const to=name==='west'?'book':name==='east'?'bloom':'leaves';
    return {to,u,v,home:false,wall:name}
  }
  // Side elevations share a texture atlas. Resolve the window corners on their
  // respective planes (same UV limits as the three panels above).
  function windowPoint(wall,u,v){
    const y=t*(1-((v/416)-(wall==='south'?.504:.004))/.491);
    const k=(u/740-(wall==='east'?.502:.002))/.496;
    if(wall==='east')return xy(new V(s,y,mix(e,r,k)),rcam);
    if(wall==='west')return xy(new V(-s,y,mix(r,e,k)),rcam);
    return xy(new V(mix(s,-s,k),y,r),rcam)
  }
  function seatReference(u,v){
    return xy(point(u,v-100,northDistance(u,v)),rcam)
  }
  return {render,resize,position,pick,project,locate,windowPoint,seatReference};
};
