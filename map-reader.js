// An unfolding paper atlas with a single SVG camera. No online document is loaded.
window.openAtlas = function openAtlas(host,{b,title,cat,index,count,cover,prior}){
  const board=window.knowledgeBoards[b.id];
  const atlas=window.makeAtlas(board,b,title);
  const {nodes,byId,trunk,tree,source,table}=atlas;
  const picture=!!board?.image;
  const layouts=board?.preview?[table?'table':'branches','original']:table?['table']:
    [...(picture?['image']:[]),...(source?['source']:[]),...((tree||!source)&&nodes.length?['branches']:[])];
  const events=new AbortController();
  const on=(el,type,fn,opt={})=>el.addEventListener(type,fn,{...opt,signal:events.signal});
  const $=sel=>host.querySelector(sel);
  const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const icons={
    search:'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
    prev:'M3 12h18M10 5l-7 7 7 7',next:'M3 12h18m-7-7 7 7-7 7',
    left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',close:'M6 6l12 12M18 6 6 18',
    minus:'M5 12h14',plus:'M5 12h14M12 5v14',
    fit:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5 M8 8h8v8H8Z',
    screen:'M9 3H3v6M15 3h6v6m0 6v6h-6m-6 0H3v-6',
    normal:'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3',
    open:'M4 5v14m16-14v14M8 12h8M7 9l-3 3 3 3m10-6 3 3-3 3',
    fold:'M2 12h7m-3-3 3 3-3 3m16-3h-7m3-3-3 3 3 3M12 4v16',
    paper:'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3',
    branches:'M3 9h6v6H3ZM15 3h6v6h-6zM15 15h6v6h-6zM9 12h3M12 6v12m0 0h3m-3-12h3'
  };
  const icon=name=>'<svg class="map-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[name]+'"/></svg>';
  const tool=(action,name,text,visible='')=>'<button type="button" data-map="'+action+'" title="'+text+'" aria-label="'+text+'">'+icon(name)+(visible?'<span>'+visible+'</span>':'')+'</button>';
  const scene='<svg class="map-sprig" aria-hidden="true" viewBox="0 0 200 135"><g fill="none" stroke="#355b35" stroke-linecap="round" stroke-linejoin="round">'+
    '<path d="M2 131Q37 119 119 28M44 101Q48 83 39 53M84 65Q103 55 143 65M83 66Q90 57 80 32M24 115Q41 111 60 120" stroke-width="2.2"/>'+
    '<path d="M116 31Q122 7 157 5Q143 33 116 31ZM83 43Q58 38 68 8Q85 18 83 43ZM45 68Q21 60 26 34Q44 42 45 68ZM56 90Q57 67 44 56Q66 58 56 90ZM117 61Q141 38 175 57Q149 73 117 61ZM97 61Q118 69 129 94Q101 92 97 61ZM65 83Q91 74 101 85Q84 98 65 83ZM44 106Q64 96 88 106Q71 120 44 106ZM30 112Q30 93 9 83Q7 104 30 112ZM45 115Q65 104 89 132Q68 135 45 115Z" fill="#73925a" stroke-width="1.3"/>'+
    '<path d="M117 30l25-17M83 43l-11-26M44 66 31 44M117 61l41-7m-59 9 21 23M45 105l34 1m-23-16-5-28M30 111 14 91M67 83h25M46 115l34 13" stroke="#fdf5cf" stroke-width="1.4"/>'+
    '<g fill="#cc7739"><circle cx="101" cy="39" r="5"/><circle cx="101" cy="27" r="4"/><circle cx="91" cy="33" r="4"/><circle cx="65" cy="93" r="4.5"/></g></g></svg>';
  host.innerHTML='<article class="map-frame'+(prior?' map-switched':'')+'"><div class="map-sheet" tabindex="-1">'+
    '<div class="map-head"><span class="map-cover">'+cover+'</span><div class="map-title"><div></div><h2></h2></div>'+
    (board?'':'<button class="map-case" data-map="case">'+icon('paper')+'<span></span></button>')+
    '<div class="map-tools">'+
    '<div class="map-search">'+tool('find','search','搜索图中内容')+'<input type="search" autocomplete="off" spellcheck="false" placeholder="图内搜索" aria-label="图内搜索">'+
    '<span class="map-results" hidden><output aria-live="polite"></output>'+tool('up','left','上一个结果')+tool('down','right','下一个结果')+'</span>'+tool('clear','close','关闭搜索')+'</div>'+
    (layouts.length>1?tool('layout','branches','切换到分支视图','分支视图'):'')+tool('screen','screen','全屏阅读')+'</div></div>'+
    '<div class="map-well">'+scene+
    '<svg viewBox="0 0 120 120" aria-hidden="true" class="map-rose"><g transform="translate(60 60)" stroke="currentColor" fill="none"><circle r="38"/><circle r="41"/><circle r="35" stroke-dasharray="1 4"/><path d="M-35-35 35 35M35-35-35 35M0-58V58M-58 0H58"/><path d="M0-54 6-6 54 0 6 6 0 54-6 6-54 0-6-6Z"/><path d="M0 0V-54L-6-6 0 0H54L6-6 0 0V54L6 6 0 0H-54L-6 6Z" fill="currentColor"/><circle r="4" fill="#fff7d9"/></g></svg>'+
    '<svg class="map-field" role="group" tabindex="0" aria-label="知识架构图，用加减键缩放、方向键平移、零键查看全图"><g class="map-content"></g></svg>'+
    '<aside class="map-panel" tabindex="-1" hidden>'+tool('dismiss','close','关闭节点详情')+'<small></small><h3></h3><p></p><figure hidden></figure><div></div></aside></div>'+
    '<div class="map-foot"><div class="map-turn"><button data-skip="-1" aria-label="上一本">'+icon('prev')+'<span>上一本</span></button><span class="map-num">'+(index+1)+' <i>/</i> '+count+'</span><button data-skip="1" aria-label="下一本"><span>下一本</span>'+icon('next')+'</button></div>'+
    '<div class="map-tip">拖动平移 · 滚轮缩放 · 点节点细读</div><div class="map-actions">'+
    (tree?tool('fold','fold','收起分支','收起'):'')+tool('minus','minus','缩小')+'<button data-map="actual" title="原始大小" aria-label="原始大小"></button>'+tool('plus','plus','放大')+tool('fit','fit','查看全图','全图')+'</div></div></div></article>';
  const frame=$('.map-frame'), sheet=$('.map-sheet'),field=$('.map-field'),g=$('.map-content');
  const input=$('input'),panel=$('.map-panel'),search=$('.map-search');
  const control=name=>$('[data-map="'+name+'"]');
  const change=(key,glyph,label,caption='')=>{
    const button=control(key);
    if(!button)return;
    button.title=label;
    button.setAttribute('aria-label',label);
    button.innerHTML=icon(glyph)+(caption?'<span>'+caption+'</span>':'');
  };
  $('.map-title h2').textContent=title;
  if(!board)$('.map-case span').textContent=b.question;
  $('.map-title>div').textContent=cat+'　/　'+(table?'模型对比表':board?'知识架构图':'展厅导读图');
  sheet.setAttribute('aria-label',title+' · '+(board?'知识架构图':'展厅导读图'));
  $('[data-skip="-1"]').disabled=index===0;
  $('[data-skip="1"]').disabled=index===count-1;
  let mode=layouts[0],untapped=true;
  let camera={x:0,y:0,k:1}, extent, width=0,height=0,raf, shown=[];
  let selected=null,matches=[],cursor=0,minimum=.1,fitScale=1;
  const narrow=()=>width<630||width<height*.96;
  function apply(c) {
    camera=c;
    g.setAttribute('transform','translate('+c.x+' '+c.y+') scale('+c.k+')');
    control('actual').textContent=(c.k<.1?(c.k*100).toFixed(1):Math.round(c.k*100))+'%';
    control('minus').disabled=c.k<=minimum;
    control('plus').disabled=c.k>=6;
  }
  function move(next,smooth=true) {
    cancelAnimationFrame(raf);
    if(!smooth||motion.matches)return apply(next);
    const start=performance.now(),old=camera;
    function tick(now){
      const u=clamp((now-start)/300,0,1),t=1-(1-u)**3;
      apply({x:old.x+(next.x-old.x)*t,y:old.y+(next.y-old.y)*t,k:old.k+(next.k-old.k)*t});
      if(u<1)raf=requestAnimationFrame(tick);
    }
    raf=requestAnimationFrame(tick);
  }
  function center(x,y,k,smooth=true,cx=width/2,cy=height/2){
    move({x:cx-x*k,y:cy-y*k,k},smooth);
  }
  function zoom(k,x=width/2,y=height/2,smooth=true){
    center((x-camera.x)/camera.k,(y-camera.y)/camera.k,clamp(k,minimum,6),smooth,x,y);
  }
  function fit(smooth=true){
    const [x,y,r,v]=extent;
    center((x+r)/2,(y+v)/2,fitScale,smooth);
  }
  function render(autoFit=true,animate=true){
    ({extent,shown}=atlas.render(g,mode,narrow()));
    const [x,y,r,v]=extent;
    const padding=table||mode==='original'?26:narrow()?24:Math.min(84,width*.07);
    fitScale=Math.min(1.34,Math.max(1,width-padding)/(r-x),Math.max(1,height-padding)/(v-y));
    minimum=Math.min(.2,fitScale*.72);
    frame.classList.toggle('is-source',mode!=='branches');
    const imageOnly=mode==='image'||table&&mode==='original';
    $('.map-search').hidden=imageOnly;
    if(control('fold'))control('fold').hidden=mode==='image'||mode==='original';
    $('.map-tip').textContent=imageOnly?'拖动平移 · 滚轮缩放 · 双击放大':table?'拖动平移 · 滚轮缩放 · 点行看详情':'拖动平移 · 滚轮缩放 · 点节点细读';
    const folded=nodes.some(n=>n.shut)||trunk.shut;
    change('fold',folded?'open':'fold',folded?'展开全部分支':'收起分支',folded?'展开':'收起');
    const next=layouts[(layouts.indexOf(mode)+1)%layouts.length];
    if(next==='branches')change('layout','branches','切换到分支视图','分支视图');
    else if(next==='table')change('layout','paper','切换到对比表','对比表');
    else if(next==='source')change('layout','paper','切换到原布局','原布局');
    else change('layout','paper','查看画板原图','原图');
    paintMatches();
    if(autoFit)fit(animate);
  }
  function size() {
    if(!field.clientWidth||!field.clientHeight||width===field.clientWidth&&height===field.clientHeight)return;
    width=field.clientWidth;height=field.clientHeight;
    // A large board can shrink to illegible type on first fit. Offer a readable
    // overview first, without overriding any branches a reader has opened.
    if(untapped){
      for(const n of nodes)n.shut=false;
      mode=layouts[0];
    }
    if(untapped&&mode==='branches'&&board&&tree){
      // Fit as many immediate topics as the viewport can comfortably show.
      // Grow the two sides in turn so a wide subtree cannot crowd out the rest.
      const kids=trunk.kids;
      for(const n of nodes)n.shut=!!n.kids.length&&n!==trunk;
      render(true,false);
      const middle=Math.ceil(kids.length/2);
      const order=narrow()?kids:kids.slice(0,middle).flatMap((n,i)=>[n,kids[i+middle]]).filter(Boolean);
      const floor=narrow()?.72:.80;
      function expand(n){
        if(!n?.shut)return;
        n.shut=false;
        render(true,false);
        if(fitScale<floor){n.shut=true;render(true,false)}
      }
      for(const kid of order)expand(kid);
      if(shown.length<8&&!narrow())for(const next of order.filter(n=>!n.shut).flatMap(n=>n.kids))expand(next);
    }else render(true,false);
    if(mode==='table'&&narrow()){
      const k=clamp((width-20)/340,.88,1.1);
      apply({x:10,y:Math.max(10,(height-extent[3]*k)/2),k});
    }
    if(untapped&&!board?.preview&&mode!=='image'&&tree&&fitScale<.72){
      mode='branches';
      const level=trunk.kids;
      for(const n of level)n.shut=!!n.kids.length;
      if(level.length<=5&&level[0]?.kids.length<=4){
        level[0].shut=false;
        for(const n of level[0].kids)n.shut=!!n.kids.length;
      }
      render(true,false);
    }
    if(selected?.v)focusNode(selected,true,false);
  }
  function reveal(n){
    let changed=false;
    for(let p=n.up;p;p=p.up)if(p.shut){p.shut=false;changed=true}
    if(trunk.shut){trunk.shut=false;changed=true}
    if(changed)render(false);
  }
  function focusNode(n,withPanel=false,animate=true){
    reveal(n);
    if(!n.v)return;
    const box=panel.getBoundingClientRect();
    const stack=matchMedia('(max-width:700px),(max-aspect-ratio:1/1)').matches;
    const w=withPanel&&!stack?width-box.width-20:width,h=withPanel&&stack?height-box.height-14:height;
    const {x,y,width:nw,height:nh,font}=n.v;
    if(mode==='table'&&narrow()){
      const k=clamp((width-20)/340,.88,1.1);
      move({x:10,y:h/2-y*k,k},animate);return;
    }
    const k=clamp(Math.min(Math.max(1.16,n.figure&&mode==='original'?2:20/font,camera.k),(w-28)/nw,(h-20)/nh),minimum,5);
    center(x,y,k,animate,w/2,h/2);
  }
  function dismiss(restore=false){
    selected?.v?.el.classList.remove('chosen');
    if(restore)(selected?.v?.el||field).focus({preventScroll:true});
    selected=null;panel.hidden=true;
  }
  function inspect(n,fromKey=false){
    if(!n)return;
    dismiss();reveal(n);
    selected=n;
    n.v.el.classList.add('chosen');
    const parents=[];
    for(let p=n.up;p;p=p.up)parents.unshift(p.label);
    panel.querySelector('small').textContent=parents.join('  /  ')||(table?'模型对比表':board?'知识架构图':'展厅导读');
    panel.querySelector('h3').textContent=n.label.length>42?n.label.slice(0,40)+'…':n.label;
    const detail=n.note||(n.label.length>42||n.text.includes('\n')?n.text:'');
    const body=panel.querySelector('p');
    body.textContent=detail;
    body.hidden=!detail;
    const fig=panel.querySelector('figure');
    fig.replaceChildren();fig.hidden=!n.figure;
    if(n.figure){
      atlas.picture(fig,n.figure);
      if(mode!=='original'){
        const open=document.createElement('button');
        open.dataset.map='locate';open.textContent='在原图中查看';
        fig.append(open);
      }
    }
    const list=panel.querySelector('div');
    list.replaceChildren();
    const go=(item,prefix,glyph)=>{
      const button=document.createElement('button');
      button.type='button';button.innerHTML=icon(glyph);
      button.append(document.createTextNode(prefix+item.label));
      button.dataset.visit=item.id;
      list.append(button);
    };
    if(n.up)go(n.up,'上级 · ','left');
    for(const item of n.kids)go(item,'','right');
    panel.hidden=false;panel.scrollTop=0;
    focusNode(n,true);
    if(fromKey)panel.focus({preventScroll:true});
  }
  function fold(n){
    if(!n?.kids.length)return;
    dismiss();
    const here=n.v, keep=camera;
    n.shut=!n.shut;
    render(false);
    if(mode!=='source'&&keep.k<=fitScale*1.15&&fitScale>=.67)fit(false);
    else if(!n.shut&&mode==='branches'){
      const group=[n,...n.kids].map(item=>item.v).filter(Boolean);
      const x1=Math.min(...group.map(p=>p.x-p.width/2)),x2=Math.max(...group.map(p=>p.x+p.width/2));
      const y1=Math.min(...group.map(p=>p.y-p.height/2)),y2=Math.max(...group.map(p=>p.y+p.height/2));
      const k=clamp(Math.min(keep.k,(width-32)/(x2-x1),(height-30)/(y2-y1)),.74,2);
      center((x1+x2)/2,(y1+y2)/2,k);
    }
    else center(n.v.x,n.v.y,keep.k,false,here.x*keep.k+keep.x,here.y*keep.k+keep.y);
  }
  function allFolds(){
    dismiss();
    const shut=!(nodes.some(n=>n.shut)||trunk.shut);
    trunk.shut=false;
    for(const n of nodes)n.shut=!!(shut&&n.kids.length&&n!==trunk);
    if(shut&&!nodes.some(n=>n.shut))trunk.shut=true;
    render(true,false);
  }
  function paintMatches(){
    const found=new Set(matches);
    for(const n of shown){
      n.v.el.classList.toggle('found',found.has(n));
      n.v.el.classList.toggle('current',matches[cursor]===n);
      n.v.el.classList.toggle('chosen',selected===n);
    }
  }
  function results(update=true){
    const has=!!input.value.trim();
    $('.map-results').hidden=!has;
    $('output').textContent=matches.length?(cursor+1)+' / '+matches.length:'无结果';
    control('up').disabled=control('down').disabled=matches.length<2;
    if(update&&matches.length)focusNode(matches[cursor]);
    paintMatches();
  }
  function find(){
    untapped=false;
    dismiss();cursor=0;
    const q=input.value.trim().toLowerCase();
    matches=q?nodes.filter(n=>(n.text+' '+(n.note||'')).toLowerCase().includes(q)):[];
    results();
    if(!q)fit();
  }
  function closeSearch(){
    input.value='';search.classList.remove('editing');
    field.focus({preventScroll:true});
    find();
  }
  function screen(wide){
    frame.classList.toggle('map-full',wide);
    document.body.classList.toggle('atlas-full',wide);
    document.querySelector('header').inert=wide;
    change('screen',wide?'normal':'screen',wide?'退出全屏':'全屏阅读');
  }
  function action(key){
    if(key!=='screen')untapped=false;
    switch(key){
      case 'case':inspect(trunk,true);break;
      case 'find':search.classList.add('editing');input.focus();input.select();break;
      case 'up':case 'down':
        if(matches.length){dismiss();cursor=(cursor+(key==='up'?-1:1)+matches.length)%matches.length;results()}
        break;
      case 'clear':closeSearch();break;
      case 'dismiss':dismiss(true);if(mode!=='table'||!narrow())fit();break;
      case 'screen':screen(!frame.classList.contains('map-full'));break;
      case 'minus':zoom(camera.k/1.3);break;
      case 'plus':zoom(camera.k*1.3);break;
      case 'actual':zoom(1);break;
      case 'fit':dismiss();fit();break;
      case 'fold':allFolds();break;
      case 'locate':{
        const n=selected;
        if(!n?.figure)break;
        action('layout');
        const a=n.figure;
        center(a.x+a.w/2,a.y+a.h/2,Math.min(6,(width-40)/a.w,(height-40)/a.h));
        break;
      }
      case 'layout':
        dismiss();
        for(const n of nodes)n.shut=false;
        trunk.shut=false;
        mode=layouts[(layouts.indexOf(mode)+1)%layouts.length];
        if(mode==='image'||table&&mode==='original'){input.value='';search.classList.remove('editing');matches=[];results(false)}
        if(mode==='branches'&&board?.preview){
          untapped=true;width=0;size();untapped=false;
        }else render(true,false);
        if(matches.length&&key==='layout')focusNode(matches[cursor]);
        break;
    }
  }

  // Pointer capture keeps a drag on this sheet even across the title or book rail.
  // A second finger always zooms about the midpoint and never turns a page.
  const fingers=new Map();
  let gesture,travelled=false;
  function xy(e){
    const box=field.getBoundingClientRect();
    return {x:e.clientX-box.left,y:e.clientY-box.top};
  }
  function centreOfPointers(){
    const [a,b=a]=fingers.values();
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,span:Math.max(1,Math.hypot(b.x-a.x,b.y-a.y))};
  }
  function anchor(){
    gesture={...centreOfPointers(),camera};
  }
  on(field,'pointerdown',e=>{
    if(e.button!==0)return;
    cancelAnimationFrame(raf);
    fingers.set(e.pointerId,xy(e));
    if(fingers.size===1)travelled=false;
    else travelled=true;
    e.target.setPointerCapture?.(e.pointerId);
    anchor();
  });
  on(field,'pointermove',e=>{
    if(!fingers.has(e.pointerId))return;
    fingers.set(e.pointerId,xy(e));
    const pos=centreOfPointers();
    if(!travelled&&Math.hypot(pos.x-gesture.x,pos.y-gesture.y)<4)return;
    travelled=true;
    field.classList.add('gripping');
    const start=gesture.camera;
    center((gesture.x-start.x)/start.k,(gesture.y-start.y)/start.k,
      clamp(start.k*pos.span/gesture.span,minimum,6),false,pos.x,pos.y);
  });
  function end(e){
    if(!fingers.delete(e.pointerId))return;
    if(fingers.size)anchor();else field.classList.remove('gripping');
  }
  on(field,'pointerup',end);on(field,'pointercancel',end);on(field,'lostpointercapture',end);
  on(field,'wheel',e=>{
    e.preventDefault();
    const p=xy(e);
    zoom(camera.k*Math.exp(-clamp(e.deltaY*(e.deltaMode?.044:e.ctrlKey?.009:.00165),-.55,.55)),p.x,p.y,false);
  },{passive:false});
  on(field,'dblclick',e=>{
    if(e.target.closest('[data-node]'))return;
    const p=xy(e);
    zoom(camera.k*1.6,p.x,p.y);
  });
  function lookup(id){return id===trunk.id?trunk:byId.get(id)}
  on(sheet,'click',e=>{
    const key=e.target.closest('[data-map]')?.dataset.map;
    if(key)return action(key);
    const visit=e.target.closest('[data-visit]');
    if(visit)return inspect(lookup(visit.dataset.visit),true);
    if(!field.contains(e.target)||travelled&&e.detail)return;
    const node=e.target.closest('[data-node]');
    if(!node){if(selected){dismiss();fit()}return}
    untapped=false;
    const n=lookup(node.dataset.node);
    if(e.target.closest('[data-fold]')||n.shut)fold(n);
    else inspect(n,!e.detail);
  });
  on(input,'input',e=>{if(!e.isComposing)find()});
  on(input,'compositionend',find);
  on(input,'focus',()=>search.classList.add('editing'));
  on(search,'focusout',e=>{
    if(!input.value&&!search.contains(e.relatedTarget))search.classList.remove('editing');
  });
  on(document,'keydown',e=>{
    if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return;
    const key=e.key;
    if(key==='Escape'){
      if(selected)action('dismiss');
      else if(search.classList.contains('editing')||input.value)closeSearch();
      else if(frame.classList.contains('map-full'))screen(false);
      else return;
      e.preventDefault();e.stopImmediatePropagation();return;
    }
    if(e.target===input){
      if(key==='Enter'){e.preventDefault();action(e.shiftKey?'up':'down')}
      return;
    }
    if(key==='/'&&!search.hidden){e.preventDefault();action('find');return}
    if(['-','+','=','0'].includes(key)){
      e.preventDefault();action(key==='-'?'minus':key==='0'?'fit':'plus');return;
    }
    if(!field.contains(e.target))return;
    const target=e.target.closest('[data-node]');
    if(target&&(key==='Enter'||key===' ')){
      e.preventDefault();
      const n=lookup(target.dataset.node);
      untapped=false;
      if(key===' '&&n.kids.length){
        fold(n);n.v.el.focus({preventScroll:true});
      }else inspect(n,true);
    }else if(key.startsWith('Arrow')){
      e.preventDefault();
      const x=key==='ArrowRight'?-1:key==='ArrowLeft'?1:0,y=key==='ArrowDown'?-1:key==='ArrowUp'?1:0;
      move({...camera,x:camera.x+x*60,y:camera.y+y*60},false);
    }
  });
  on(field,'focusin',e=>{
    const n=lookup(e.target.dataset.node);
    if(!n||!e.target.matches(':focus-visible')||fingers.size)return;
    const {x,y,width:w,height:h}=n.v;
    const left=x*camera.k+camera.x,top=y*camera.k+camera.y;
    if(left<w*camera.k/2||left>width-w*camera.k/2||top<h*camera.k/2||top>height-h*camera.k/2)
      focusNode(n);
  });
  size();
  const observer=new ResizeObserver(size);
  observer.observe(field);
  return function destroy(){
    observer.disconnect();events.abort();cancelAnimationFrame(raf);
    if(frame.classList.contains('map-full'))screen(false);
  };
};
