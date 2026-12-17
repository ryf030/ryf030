// A little sound stage for the forest and its reading room. No audio files.
// The continuous layers are filtered, moving air. Short voices are drawn
// directly into PCM buffers so their pitch, texture and timing can vary.
window.forestSound = (() => {
  const rate = 24000, tau = Math.PI * 2;
  const between = (a,b) => a + Math.random() * (b-a);
  const random = () => Math.random()*2-1;
  const sin = Math.sin;
  let ctx, main, outside, shade, stream, wind, birds, insects, echo;
  let inside = false, night = false;
  let nextBird, nextCricket, nextWater, tick, suspend, pending, bedStarted=false;
  const voices = new Map();
  const recent = {};
  const active = () => !document.hidden && ctx?.state==='running';
  function level(node,value,at) {
    const g = ctx.createGain();
    g.gain.value=value;
    g.connect(node);
    if(at) at.connect(g);
    return g;
  }
  function move(param,to,seconds=.42) {
    param.cancelScheduledValues(ctx.currentTime);
    param.setTargetAtTime(to,ctx.currentTime,seconds/3);
  }
  function panTo(node,pan) {
    if (!ctx.createStereoPanner) return node;
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    p.connect(node);
    return p;
  }
  function filter(node,type,frequency,q) {
    const f=ctx.createBiquadFilter();
    f.type=type;
    f.frequency.value=frequency;
    f.Q.value=q;
    f.connect(node);
    return f;
  }
  function modulate(param,period,amplitude) {
    const osc=ctx.createOscillator();
    osc.frequency.value=1/period;
    level(param,amplitude,osc);
    osc.start();
  }
  function makeBuffer(seconds) {
    return ctx.createBuffer(1,Math.ceil(rate*seconds),rate);
  }
  function bed() {
    const buf=makeBuffer(5.873);
    const data=buf.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=random();
    // Continuous left and right currents drift independently. The air
    // gets a little brighter as each gust rises.
    function layer(bus,pan,hz,q,amp,period) {
      const gain=level(panTo(bus,pan),amp);
      const band=filter(gain,"bandpass",hz,q);
      modulate(band.frequency,period,.23*hz);
      modulate(gain.gain,period,amp*.28);
      modulate(gain.gain,period*1.836,amp*.13);
      const source=ctx.createBufferSource();
      source.buffer=buf;
      source.loop=true;
      source.playbackRate.value=between(.79,1.14);
      source.connect(band);
      source.start(0,between(0,buf.duration));
    }
    layer(wind,-.62,245,.84,.069,12.7);
    layer(wind, .46,405,.89,.043,8.19);
    layer(wind,-.25,1750,1.2,.011,6.34);
    layer(wind, .72,3200,1.6,.008,4.24);
    layer(stream,-.73,925,1.15,.024,9.58);
    layer(stream,-.59,2400,1.1,.015,3.11);
  }
  function init() {
    const Context=window.AudioContext || window.webkitAudioContext;
    ctx=new Context();
    main=level(ctx.destination,0);
    outside=level(main,inside ? .48 : 1);
    shade=filter(outside,"lowpass",inside?2450:9700,.66);
    stream=level(shade,night ? .66 : 1);
    wind=level(shade,night ? .68 : 1);
    birds=level(shade,night?0:1);
    insects=level(shade,night?1:0);
    // Very short stereo early reflections, with no feedback.
    echo=ctx.createGain();
    for(const [delay,pan,amount] of [[.031,.5,.15],[.054,-.6,.105],[.109,.22,.05]]) {
      const d=ctx.createDelay(.2);
      d.delayTime.value=delay;
      echo.connect(d);
      d.connect(level(filter(panTo(main,pan),"lowpass",3100,.58),amount));
    }
    ctx.addEventListener('statechange',()=>{
      if(active())listen();
      else if(ctx.state==='interrupted'&&!document.hidden)start();
    });
  }

  function voice(bus,seconds,pan,rms,draw,reflect=false,track) {
    const buffer=makeBuffer(seconds), s=buffer.getChannelData(0);
    draw(s);
    let power=0,peak=.00001;
    for(let i=0;i<s.length;i++){
      power+=s[i]*s[i];peak=Math.max(peak,Math.abs(s[i]));
    }
    const loudness=Math.min(.165/peak,rms/Math.sqrt(power/s.length+.0000001));
    const src=ctx.createBufferSource();
    src.buffer=buffer;
    const speaker=panTo(bus,pan);
    const gain=level(speaker,loudness,src);
    if(reflect)gain.connect(echo);
    // A moving latch can reverse before the previous rush of air has died away.
    if(track){
      if(track.src){
        move(track.gain.gain,0,.03);
        track.src.stop(ctx.currentTime+.055);
      }
      track.src=src;track.gain=gain;
    }
    function release(){
      src.onended=null;
      src.disconnect();gain.disconnect();voices.delete(src);
      if(speaker!==bus)speaker.disconnect();
      if(track?.src===src)track.src=track.gain=null;
    }
    voices.set(src,release);
    src.onended=release;
    src.start();
  }
  // Band-limited friction with a sliding resonant center. The energy at
  // either end is zero, even on a very short strike.
  function rustle(s,offset,seconds,hz,to,amp,q=.7,attack=.14) {
    const start=Math.floor(offset*rate), n=Math.floor(seconds*rate);
    let y=0,z=0,x=0,x2=0;
    for(let i=0;i<n && start+i<s.length;i++) {
      const t=i/n;
      const f=tau/rate*(hz+(to-hz)*t), a=sin(f)/(2*q);
      const sample=random();
      const out=(a*(sample-x2)+2*Math.cos(f)*y-(1-a)*z)/(1+a);
      x2=x;x=sample;z=y;y=out;
      const env=t<attack?t/attack:(1-t)/(1-attack);
      s[start+i]+=out*amp*env*env;
    }
  }
  function resonance(s,offset,len,frequency,amp,drop=.15) {
    const start=Math.floor(offset*rate),n=Math.floor(len*rate);
    let phase=0;
    for(let i=0;i<n && i+start<s.length;i++){
      const t=i/n;
      phase+=tau*frequency*(1-t*drop)/rate;
      s[start+i]+=amp*sin(phase)*Math.min(1,i/80)*(1-t)**4;
    }
  }
  function whistle(s,when,len,a,b,bend,transpose,volume=1) {
    const offset=Math.floor(when*rate),n=Math.floor(len*rate);
    let phase=0;
    for(let i=0;i<n && i+offset<s.length;i++){
      const t=i/n;
      const pitch=(a+(b-a)*t+bend*sin(Math.PI*t)+31*sin(t*11)+17*sin(t*29))*transpose;
      phase+=tau*pitch/rate;
      const amp=volume*sin(Math.PI*t)**1.52*(1+.12*sin(t*23));
      s[i+offset]+=amp*(sin(phase)+.12*sin(phase*2)+.018*random());
    }
  }
  function bird(pan) {
    // A descending paired whistle, a rising call, or a cluster of cheeps.
    // Relative times are deliberately asymmetric, with a little pitch drift.
    const melodies=[
      [[0,.16,2650,2130,330],[.215,.24,2480,1560,130]],
      [[0,.19,1460,2440,-180],[.32,.12,2050,1860,470],[.47,.21,2080,1580,290]],
      [[0,.094,3000,3700,380],[.14,.11,3090,3620,280],[.31,.145,2850,2990,580]],
      [[0,.32,2030,1540,330],[.42,.13,1800,2220,10]]
    ];
    const notes=melodies[Math.floor(Math.random()*melodies.length)];
    const transpose=between(.81,1.07);
    // A nearby, disturbed bird remains audible even after the dusk crossfade.
    const near=pan!==undefined;
    voice(near ? main : birds,.91,near ? pan : between(-.85,.8),near ? .009 : between(.0028,.0058),s=>{
      for(const [when,len,a,b,bend] of notes){
        whistle(s,when+between(.01,.03),len,a,b,bend,transpose);
      }
    });
  }
  function cricket() {
    const f=between(3250,4400), gap=between(.026,.042);
    const count=Math.floor(between(2,5));
    voice(insects,1.16,between(-.87,.9),between(.0012,.0026),s=>{
      for(let i=0;i<count;i++){
        const pulses=Math.floor(between(3,6));
        for(let k=0;k<pulses;k++) {
          const start=Math.floor((.014+i*.28+k*gap)*rate);
          const n=Math.round(rate*gap*.72);
          for(let j=0;j<n;j++) {
            const t=j/n;
            const phase=tau*(f+50*t+8*k)*j/rate;
            s[start+j]+=sin(Math.PI*t)**1.4*sin(phase)*(.73+.17*sin(i*3+k));
          }
        }
      }
    });
  }
  function ripples() {
    voice(stream,2.5,between(-.79,-.36),.0031,s=>{
      for(let i=0;i<135;i++){
        resonance(s,between(.01,2.41),between(.026,.085),between(530,2700),between(.08,.5),-.36);
      }
    });
  }
  function schedule() {
    tick=null;
    if(!active())return;
    const now=ctx.currentTime;
    if(now>=nextWater){ripples();nextWater=now+between(2,2.8);}
    if(!night && now>=nextBird){bird();nextBird=now+between(4.9,13.6);}
    if(night && now>=nextCricket){cricket();nextCricket=now+between(.97,2.6);}
    tick=setTimeout(schedule,280);
  }
  function footsteps(arrive) {
    const count=arrive?4:2;
    voice(main,arrive?1.69:.83,0,.023,s=>{
      let t=.01;
      for(let j=0;j<count;j++){
        const a=between(.76,1.03)*(arrive ? .67 +j*.105:1);
        const heel=between(98,118);
        rustle(s,t,.145,335,180,a*.88,.64,.1);
        resonance(s,t,.26,heel,a*.43,.19);
        resonance(s,t+.024,.18,heel*1.82,a*.12,.08);
        rustle(s,t+.056,.138,960,510,a*.31,.8,.22);
        rustle(s,t+.071,.21,2200,1000,a*.09,1.08,.21);
        t+=between(.355,.425);
      }
    },true);
  }
  function page(book) {
    voice(main,book ? .68 : .49,between(-.1,.1),.015,s=>{
      if(book){
        resonance(s,.01,.32,134,.48);
        rustle(s,.022,.16,420,204,.7);
      }
      const a=book ? .122 : .01;
      rustle(s,a,.305,1300,4800,.16,.84,.44);
      rustle(s,a+.047,.285,790,2250,.31,1.12,.56);
      rustle(s,a+.184,.182,2400,680,.25,.72,.16);
      for(let j=0;j<17;j++)
        rustle(s,a+between(.03,.245),between(.009,.04),between(1390,5240),2500,between(.023,.127),1.1);
      rustle(s,a+.282,.12,920,470,.44,.73,.17);
    },true);
  }
  function purr() {
    voice(main,2.64,.24,.022,s=>{
      let throat=0,breath=0;
      for(let i=0;i<s.length;i++){
        const t=i/rate;
        const inhale=.5+.5*sin(t*5.6-1);
        throat+=tau*(24+1.61*inhale+.48*sin(t*12)+1.3*random())/rate;
        breath=.91*breath+.09*random();
        const air=breath*(1.6+sin(throat));
        const hum=sin(4*throat)+.72*sin(5*throat+.4)+.54*sin(6*throat+.8)+.27*sin(8*throat);
        const env=sin(i*Math.PI/s.length)**.83*(.47+.53*inhale);
        s[i]=env*(.28*hum+.84*air);
      }
    });
  }
  // A small family of pitched sounds. Damped upper partials distinguish
  // the hollow metal of the chimes from the rounder music-box notes.
  function note(s,t,len,hz,amplitude,metal=false) {
    resonance(s,t,len,hz,amplitude,0);
    resonance(s,t,len*.57,hz*(metal?2.756:2.002),amplitude*(metal ? .28 : .19),0);
    resonance(s,t,len*.28,hz*(metal?5.404:3.01),amplitude*.09,0);
    rustle(s,t,.024,hz*2.4,hz,.15*amplitude,1.4,.08);
  }
  const casement={};
  function latch(s,t) {
    rustle(s,t,.041,3200,1270,.48,1.08,.08);
    resonance(s,t,.102,1830,.17,.023);
    resonance(s,t+.042,.17,475,.35,.06);
    rustle(s,t+.042,.08,920,380,.24,.83,.08);
  }
  function gust(s,t,span) {
    rustle(s,t,span,210,530,.44,.77,.34);
    rustle(s,t+.07,span*.89,1250,570,.14,.82,.47);
    for(let i=0;i<24;i++){
      const phase=between(.035,.82);
      rustle(s,t+span*phase,span*between(.04,.16),between(1450,3000),4900,
        .043*sin(Math.PI*phase),1.04,.39);
    }
  }
  // Minimum retrigger interval, duration, target RMS, PCM drawing function,
  // and an optional shared track for mutually exclusive sounds.
  const objects={
    windowOpen:[.21,2.38,.013,s=>{
      latch(s,.003);
      for(const t of [.094,.253]){
        rustle(s,t,.39,460,1490,.16,2.2,.27);
        resonance(s,t,.37,between(235,272),.073,-.33);
      }
      gust(s,.19,2.13);
      const shift=between(.91,1.06);
      if(night){
        for(const t of [.9,1.47])for(let i=0;i<5;i++)
          whistle(s,t+i*.045,.033,3870,3970,70,shift,.021);
      }else{
        whistle(s,.83,.14,2210,2720,143,shift,.047);
        whistle(s,1.07,.235,2440,1620,267,shift,.059);
        whistle(s,1.62,.17,1870,2210,314,shift,.031);
      }
    },casement],
    windowClose:[.21,.84,.017,s=>{
      rustle(s,.005,.41,730,215,.29,.78,.49);
      for(const t of [.28,.41]){
        resonance(s,t,.26,146,.44,.12);
        resonance(s,t,.21,386,.14,.024);
        rustle(s,t,.094,970,315,.39,.78,.07);
      }
      latch(s,.53);
    },casement],
    knock:[.54,1.08,.021,s=>{
      const hz=between(155,195);
      for(const [t,a] of [[.12,.83],[.4,1],[.68,.85]]){
        resonance(s,t,.36,hz,a*.62,.055);
        resonance(s,t,.24,hz*2.34,a*.42,.029);
        resonance(s,t,.14,hz*4.85,a*.22,.011);
        rustle(s,t,.066,1760,510,a*.69,.81,.05);
      }
    }],
    frame:[.38,1.56,.008,s=>{
      for(let i=0;i<5;i++){
        const t=.05+.275*i,a=.72**i;
        rustle(s,t,.18,460,1270,a*.24,2.6,.33);
        resonance(s,t+.075,.21,422+12*(i%2),a*.097,.08);
        rustle(s,t+.079,.044,940,430,a*.37);
      }
    }],
    path:[.88,1.74,.015,s=>{
      for(let i=0;i<11;i++){
        const t=.008+.14*i,a=(i%2?.68:1)*(1-i*.055);
        resonance(s,t,.21,between(121,154),.44*a,.14);
        rustle(s,t,.112,410,195,.76*a,.63,.09);
        rustle(s,t+.031,.129,2310,780,.2*a,.91,.25);
      }
    }],
    ladder:[1,2.74,.011,s=>{
      rustle(s,.013,.92,680,3900,.125,1.13,.57);
      for(let i=0;i<6;i++)rustle(s,.07+i*.13,.11,920,3170,.14,1.04,.37);
      rustle(s,.8,1.89,1480,225,.31,1.29,.26);
      rustle(s,1.04,1.49,3930,710,.064,1.14,.25);
      for(let i=0;i<13;i++)rustle(s,.96+.11*i,.072,3280,1630,.094*(1-i/13));
    }],
    bookFlip:[.73,1.99,.012,s=>{
      resonance(s,.01,.36,146,.26,.06);
      rustle(s,.008,.29,450,830,.44,.7,.12);
      for(const t of [.39,.77,1.15]){
        rustle(s,t,.22,860,4600,.22,1.07,.46);
        rustle(s,t+.09,.18,2350,460,.36,.81,.46);
        rustle(s,t+.217,.11,890,540,.34,.8,.09);
      }
      resonance(s,1.65,.31,172,.31);
      rustle(s,1.65,.13,760,215,.54,.8,.09);
    }],
    awning:[.52,1.01,.012,s=>{
      rustle(s,0,.98,530,940,.25,.76,.32);
      for(let i=0;i<9;i++){
        const t=.04+.075*i;
        rustle(s,t,.11,2150,1180,.085,.99,.39);
        resonance(s,t,.094,between(810,905),.035,.05);
      }
      resonance(s,.74,.21,261,.14,.04);
    }],
    breeze:[1.1,2.85,.011,s=>gust(s,0,2.82)],
    water:[.16,.69,.017,s=>{
      const pitch=between(310,445);
      rustle(s,.003,.13,1150,290,.32);
      resonance(s,.012,.16,pitch,.75,-1.11);
      for(let i=0;i<7;i++){
        const t=.07+i*.057+between(0,.035);
        resonance(s,t,.16,between(670,1640),.32/(1+i*.49),-.6);
        rustle(s,t,.056,3900,1500,.13/(1+i*.47));
      }
    }],
    leaves:[.36,1.28,.012,s=>{
      rustle(s,0,1.24,520,1390,.19,.84,.42);
      for(let i=0;i<43;i++){
        const t=between(.02,1.03);
        rustle(s,t,between(.032,.21),between(1200,3300),between(2600,6200),
          between(.03,.16)*sin(t*2.8),1,between(.18,.71));
      }
    }],
    bloom:[.42,1.23,.011,s=>{
      const tones=[523.25,659.26,783.99,1046.50,1318.51];
      const start=Math.floor(Math.random()*3);
      for(let i=0;i<3;i++)note(s,.10*i,.84+i*.09,tones[start+i],.65-i*.09);
    }],
    chime:[.82,2.46,.01,s=>{
      const tones=[659.26,987.77,783.99,1174.66];
      for(let i=0;i<4;i++)note(s,[0,.154,.42,.83][i],2.42-i*.28,tones[i],.54-i*.085,true);
    }],
    lamp:[.12,.17,.012,s=>{
      rustle(s,.002,.022,4200,1400,.72,1,.06);
      rustle(s,.033,.044,1900,720,.91,.7,.08);
      resonance(s,.035,.127,465,.24,.03);
      resonance(s,.038,.074,1610,.1,0);
    }],
    wood:[.16,.36,.022,s=>{
      const hz=between(155,210);
      rustle(s,0,.05,1700,480,.6,.74,.05);
      resonance(s,.002,.33,hz,.64,.035);
      resonance(s,.002,.19,hz*2.56,.4,.013);
      resonance(s,.002,.12,hz*4.94,.14,.01);
    }],
    hello:[.95,1.96,.016,s=>{
      note(s,.004,1.47,392,.68);
      note(s,.18,1.31,523.25,.56);
      note(s,.44,1.51,659.26,.49);
      resonance(s,.44,1.48,261.63,.38,0);
    }],
    flight:[.56,1.04,.015,s=>{
      for(let i=0,t=.01;i<6;i++,t+=between(.141,.16)){
        const amp=.88-i*.13;
        rustle(s,t,.127,695,135,amp,.85,.31);
        rustle(s,t+.028,.094,2900,1100,amp*.24,1.2,.44);
        rustle(s,t+.096,.064,410,1020,amp*.28,.75,.29);
      }
    }],
    rain:[1.64,2.52,.012,s=>{
      rustle(s,0,2.5,2200,980,.14,.53,.32);
      for(let i=0;i<198;i++){
        const t=between(0,2.38),hz=between(620,2810);
        const amp=between(.03,.28)*sin(Math.PI*t/2.4);
        rustle(s,t,.035,hz*1.48,hz*.62,amp,1.44,.08);
        resonance(s,t,.068,hz,.6*amp,-.08);
      }
    }],
    ink:[.37,.9,.011,s=>{
      for(const [t,len] of [[0,.075],[.092,.115],[.23,.074],[.35,.14],[.64,.18]]){
        const hz=between(1240,2400);
        rustle(s,t,len,hz,4100,.21,1.4,.25);
        rustle(s,t+len*.35,len*.6,3300,hz,.16,2,.42);
        resonance(s,t,.05,between(320,510),.092,.13);
      }
    }],
    cup:[.34,.87,.009,s=>{
      for(const [t,amp] of [[.005,.35],[.093,.7]]){
        rustle(s,t,.028,2400,700,.34*amp);
        resonance(s,t,.77,1245,amp,0);
        resonance(s,t,.45,2113,.42*amp,0);
        resonance(s,t,.21,3165,.18*amp,0);
      }
    }]
  };
  const cooldowns={enter:1.3,walk:.53,cat:2.6,bird:.74};
  function play(kind,pan=0) {
    if(!active()){
      // The first tap may arrive a few milliseconds before Web Audio is ready.
      if(ctx&&!document.hidden&&navigator.userActivation?.isActive)
        pending={kind,pan,at:performance.now()};
      return;
    }
    const now=ctx.currentTime, effect=Object.hasOwn(objects,kind)?objects[kind]:null;
    if(now-(recent[kind]??-10)<(effect?.[0]??cooldowns[kind]??.12))return;
    recent[kind]=now;
    pan=Number.isFinite(pan)?Math.min(1,Math.max(-1,pan)):0;
    if(kind==="bird")return bird(pan);
    if(effect)return voice(main,effect[1],pan,effect[2],effect[3],true,effect[4]);
    if(kind==="enter"||kind==="walk")footsteps(kind==="enter");
    if(kind==="book"||kind==="paper")page(kind==="book");
    if(kind==="cat")purr();
    if(kind==="select")voice(main,.174,0,.012,s=>{
      rustle(s,.006,.094,1470,620,.4,.6,.08);
      resonance(s,.008,.14,between(377,449),.21,.14);
      resonance(s,.011,.12,670,.08,.08);
    },true);
  }
  function scene(inRoom,atNight) {
    inside=!!inRoom;
    night=!!atNight;
    if(!ctx)return;
    move(outside.gain,inside ? .48 : 1,.91);
    move(shade.frequency,inside?2450:9700,.95);
    move(stream.gain,night ? .66 : 1);
    move(wind.gain,night ? .68 : 1);
    move(birds.gain,night?0:1);
    move(insects.gain,night?1:0);
  }
  // Don't queue birds, footsteps or pages while autoplay is blocked.
  // Only start one scheduler when the browser actually starts audio.
  function listen(){
    if(tick!=null)return;
    if(!bedStarted){bed();bedStarted=true}
    const first=pending;pending=null;
    const recentTap=first&&performance.now()-first.at<350;
    move(main.gain,1,recentTap?.055:.72);
    if(recentTap)play(first.kind,first.pan);
    nextBird=ctx.currentTime+between(.8,2.1);
    nextCricket=ctx.currentTime+.3;
    nextWater=ctx.currentTime;
    schedule();
  }
  function start(){
    if(document.hidden)return;
    clearTimeout(suspend);
    if(!ctx){
      if(!window.AudioContext&&!window.webkitAudioContext)return;
      try{init()}catch{ctx?.close().catch(()=>{});ctx=null;return}
    }
    if(active())listen();
    else ctx.resume().catch(()=>{});
  }
  function sync(){
    if(!document.hidden)return start();
    if(!ctx)return;
    clearTimeout(tick);tick=null;pending=null;
    move(main.gain,0,.022);
    suspend=setTimeout(()=>{
      if(!document.hidden)return;
      voices.forEach((release,source)=>{source.stop();release()});
      ctx.suspend().catch(()=>{});
    },32);
  }
  // A touch can unlock Web Audio on release, a mouse on press. Keep the
  // handlers for interrupted devices without resetting playback on each tap.
  for(const event of ['pointerdown','pointerup','touchend','keydown','click']){
    window.addEventListener(event,()=>{if(!active())start()},{capture:true,passive:true});
  }
  document.addEventListener('visibilitychange',sync);
  start();
  return {scene,play};
})();
