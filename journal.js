// The desk and the book have separate history entries. Within the book, the URL
// identifies a dated entry. The bookmark is local to this browser.
window.openJournal=function(host,imageURL){
  'use strict';
  const {title,chapters}=window.journalText;
  const events=new AbortController();
  const on=(el,type,fn,opt={})=>el.addEventListener(type,fn,{...opt,signal:events.signal});
  const $=s=>host.querySelector(s);
  const back=document.querySelector('#back span');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const bookmark='yifan.journal.bookmark.1';
  let chapter=-1,page=0,count=1,single=false,directory=false,marker=null,turn=null;
  const valid=i=>Number.isInteger(i)&&i>=0&&i<chapters.length;
  const escape=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const part=({heading})=>{
    const m=heading.match(/^(\d+\.\d+)([ ：:]*)(.*?)([—-]+摘录自.*)?$/);
    return m?m.slice(1).map(x=>escape(x||'')):['','',escape(heading),''];
  };
  const leaf=`<svg class="j-leaf" viewBox="0 0 108 60" fill="none" aria-hidden="true">
    <g stroke="#71572c" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round">
    <path d="M5 50Q48 53 91 10M34 46Q42 37 43 22M62 34Q73 31 91 33"/>
    <path fill="#718046" d="M27 47Q4 47 2 33Q24 30 27 47M47 42Q39 18 52 9Q62 28 47 42M62 34Q53 14 69 6Q73 28 62 34M74 25Q78 1 104 5Q98 22 74 25M73 33Q93 16 105 34Q87 41 73 33M49 41Q75 34 79 51Q57 57 49 41M27 48Q43 45 52 56Q38 62 27 48"/>
    <path stroke="#e5c884" d="M9 36L24 44M51 16L47 38M67 12L63 30M95 9L78 22M80 32L98 31M55 43L74 49M32 50L46 55"/>
    <g fill="#b65122"><circle cx="38" cy="21" r="4"/><circle cx="34" cy="29" r="3.5"/><circle cx="26" cy="24" r="3"/></g>
    </g></svg>`;
  const contents=chapters.map((c,i)=>{
    const [date,,name]=part(c);
    return `<button type="button" data-chapter="${i+1}" aria-label="${escape(c.heading)}"><time>${date}</time><span>${name}</span></button>`
  }).join('');
  const listIcon='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 5h2m3 0h13M3 12h2m3 0h13M3 19h2m3 0h13" stroke="currentColor" stroke-width="1.8"/></svg>';
  host.innerHTML=`<div class="j-scene">
    <section class="j-table" aria-label="窗边的书桌" tabindex="-1">
      <button type="button" class="j-cover" aria-label="翻开《${escape(title)}》">
        <span class="j-leaves"></span>
        <span class="j-silk"><span>翻开</span></span>
        <span class="j-cloth"><span class="j-lettering"><b>${escape(title).replace('，','，<br>')}</b><small>任一凡</small></span></span>
      </button>
      <div class="j-still">
        <div class="j-glass" aria-hidden="true"></div>
        <div class="j-tea" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="j-liquid" aria-hidden="true"><i></i><i></i><i></i></div>
        <button type="button" data-desk-prop="lamp" aria-label="台灯" aria-pressed="true"></button>
        <button type="button" data-desk-prop="sketch" aria-label="轻拂植物手稿"></button>
        <button type="button" data-desk-prop="cup" aria-label="轻碰茶杯"></button>
        <button type="button" data-desk-prop="bloom" aria-label="轻拂雏菊"></button>
        <button type="button" data-desk-prop="ink" aria-label="蘸墨落款"></button>
        <button type="button" data-desk-prop="pen" aria-label="提笔落款"></button>
        <button type="button" data-desk-prop="letter" aria-label="打开信封，联系一凡"></button>
      </div>
      <div class="j-inscription" aria-hidden="true">
        ${leaf}
        <svg class="j-hand" viewBox="0 0 184 92" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">
          <path pathLength="1" stroke-width="4.2" d="M9 47Q17 49 30 46Q62 39 78 40"/>
          <path pathLength="1" stroke-width="4" d="M101 20C109 32 100 67 84 78"/>
          <path pathLength="1" stroke-width="3.8" d="M101 23Q116 21 130 16C140 11 134 27 133 36C129 70 153 78 170 72L168 52"/>
          <path pathLength="1" stroke-width="4.9" d="M112 42L122 49"/>
        </svg>
      </div>
    </section>
    <section class="j-reader" hidden aria-label="${escape(title)}" tabindex="-1">
      <div class="j-book">
        <div class="j-paper">
          <div class="j-run"><button type="button" class="j-contents">${listIcon}<span>目录</span></button>
            <span class="j-running">${escape(title)}</span><i class="j-ribbon" aria-hidden="true"></i>
          </div>
          <div class="j-window">
            <nav class="j-index" aria-label="随笔目录"><div class="j-mast"><h2>目录</h2>${leaf}</div>${contents}</nav>
            <div class="j-flow"><article class="j-stream" tabindex="-1"></article></div>
            <div class="j-end" hidden></div>
          </div>
          <div class="j-nav" role="group" aria-label="翻页">
            <button type="button" class="j-prev">上一页</button>
            <span class="j-count" role="status"></span>
            <button type="button" class="j-next">下一页</button>
          </div>
        </div>
      </div>
    </section>
    <dialog class="j-viewer" aria-label="随笔原图"><img alt=""><button type="button" aria-label="关闭原图">关闭</button></dialog>
  </div>`;
  const scene=$('.j-scene'),table=$('.j-table'),cover=$('.j-cover'),reader=$('.j-reader');
  const book=$('.j-book'),win=$('.j-window'),stream=$('.j-stream'),toc=$('.j-index');
  const prev=$('.j-prev'),next=$('.j-next'),end=$('.j-end'),menu=$('.j-contents'),viewer=$('.j-viewer');
  const entries=[...toc.querySelectorAll('button')];
  const art=(k,id)=>scene.style.setProperty('--j-'+k,'url("'+imageURL('journal-'+id)+'")');
  art('wide','desk');art('tall','portrait');art('square','square');art('cloth','cover');
  const still=$('.j-still'),signature=$('.j-inscription');
  const materials={lamp:'lamp',cup:'cup',bloom:'bloom',sketch:'bloom',pen:'ink',ink:'ink',letter:'paper'};
  let teaTimer,noteTimer;
  function resetProps(){
    clearTimeout(teaTimer);clearTimeout(noteTimer);
    still.classList.remove('j-stir');
    signature.classList.remove('j-inking');
    still.querySelectorAll('.j-petal').forEach(el=>el.remove());
  }
  function scatter(button,e){
    const desk=still.getBoundingClientRect(),r=button.getBoundingClientRect();
    const previous=[...still.querySelectorAll('.j-petal')];
    previous.slice(0,Math.max(0,previous.length-14)).forEach(el=>el.remove());
    const x=(e.detail?e.clientX:r.left+r.width*.5)-desk.left;
    const y=(e.detail?e.clientY:r.top+r.height*.42)-desk.top;
    const dir=button.dataset.deskProp==='sketch'?1:-1;
    const span=Math.min(desk.width,desk.height);
    for(let i=0;i<7;i++){
      const petal=document.createElement('i');
      petal.className='j-petal';
      petal.style.left=x/desk.width*100+'%';
      petal.style.top=y/desk.height*100+'%';
      still.append(petal);
      const vx=dir*(.08+.37*Math.random())*span;
      const dy=(dir>0?-.09:.31)*span+(.23*Math.random()-.12)*span;
      const spin=Math.random()*280;
      const rest=`translate(${vx*.4}px,${dy*.5}px) rotate(${spin}deg)`;
      const frames=reduced.matches?[{transform:rest,opacity:1},{transform:rest,opacity:0}]:Array.from({length:17},(_,k)=>{
        const t=k/16;
        const x=vx*t+span*.038*Math.sin(7*t+i);
        const y=t*dy-Math.sin(Math.PI*t)*span*(.07+.018*i);
        const fold=.25+.75*Math.abs(Math.sin(spin+7*t));
        return {transform:`translate(${x}px,${y}px) rotate(${spin+t*(125+52*i)}deg) scaleY(${fold})`,
                opacity:Math.min(1,t*12,(1-t)*5)};
      });
      const anim=petal.animate(frames,
        {delay:i*38,duration:reduced.matches?670:1700+Math.random()*950,fill:'both'});
      anim.onfinish=anim.oncancel=()=>petal.remove();
    }
  }
  on(still,'click',e=>{
    const button=e.target.closest('[data-desk-prop]');
    if(!button||chapter>=0)return;
    const key=button.dataset.deskProp;
    window.forestSound?.play(materials[key]);
    if(key==='lamp'){
      const off=still.classList.toggle('j-lamp-off');
      button.setAttribute('aria-pressed',String(!off));
    }else if(key==='cup'){
      clearTimeout(teaTimer);
      still.classList.remove('j-stir');void still.offsetWidth;
      still.classList.add('j-stir');
      teaTimer=setTimeout(()=>still.classList.remove('j-stir'),2450);
    }else if(key==='bloom'||key==='sketch')scatter(button,e);
    else if(key==='letter')window.greetYifan?.();
    else{
      clearTimeout(noteTimer);
      signature.classList.remove('j-inking');void signature.offsetWidth;
      signature.classList.add('j-inking');
      noteTimer=setTimeout(()=>signature.classList.remove('j-inking'),3700);
    }
  });
  const focus=el=>el.focus({preventScroll:true});
  function readMark(){
    try{
      const m=JSON.parse(localStorage.getItem(bookmark));
      if(valid(m?.chapter)&&Number.isInteger(m.block)&&m.block>=0)return m;
    }catch{}
    return null;
  }
  function label(){
    const m=readMark();
    const resume=m&&(m.chapter||m.block);
    $('.j-silk span').textContent=resume?'续读':'翻开';
    cover.setAttribute('aria-label',(resume?'继续阅读':'翻开')+'《'+title+'》');
  }
  function block(b,i){
    if(b.type==='image')return `<button type="button" class="j-block j-image" data-image="${i}" aria-label="放大图片，${escape(b.text)}"><img alt="${escape(b.text)}" src="${b.src}"></button>`;
    const tag=b.type==='aside'?'blockquote':'p';
    let text=escape(b.text);
    if(b.strongRange){
      const [a,z]=b.strongRange;
      text=escape(b.text.slice(0,a))+'<strong>'+escape(b.text.slice(a,z))+'</strong>'+escape(b.text.slice(z));
    }
    if(b.bold||b.type==='strong')text='<strong>'+text+'</strong>';
    return `<${tag} class="j-block${b.type==='strong'?' j-bold':''}">${text}</${tag}>`;
  }
  function setText(i){
    const c=chapters[i], [date,gap,name,source]=part(c);
    stream.setAttribute('aria-label',c.heading);
    stream.innerHTML=`<h2 class="j-head"><time>${date}${gap}</time><span>${name}</span>${source?'<small>'+source+'</small>':''}</h2>`+c.blocks.map(block).join('');
    stream.classList.toggle('j-poem',name==='立冬');
    for(const e of entries)e.removeAttribute('aria-current');
    entries[i].setAttribute('aria-current','page');
    const last=i===chapters.length-1;
    end.innerHTML=leaf+(last?'<button type="button" data-close>合上书</button>':
      `<button type="button" data-forward><small>下一篇</small>${part(chapters[i+1])[2]}</button>`);
  }
  const stride=()=>win.getBoundingClientRect().width/(single?1:2);
  const col=(element)=>Math.max(0,Math.round((element.getBoundingClientRect().left-stream.getBoundingClientRect().left)/stride()));
  function remember(){
    if(chapter<0)return;
    const rect=stream.getBoundingClientRect(),pitch=stride();
    // Record the first block that actually intersects this column, so a change
    // in font or window size keeps the same paragraph in view.
    const blocks=[...stream.children];
    const pos=blocks.findIndex(b=>[...b.getClientRects()].some(r=>Math.round((r.left-rect.left)/pitch)===page));
    marker={chapter,block:Math.max(0,pos),page,count,single,width:win.clientWidth,height:win.clientHeight};
    try{localStorage.setItem(bookmark,JSON.stringify(marker))}catch{}
  }
  function paint(){
    const first=page===0;
    toc.hidden=!(directory||(!single&&first));
    const indexOnly=directory&&single;
    reader.classList.toggle('j-listing',indexOnly);
    stream.inert=indexOnly;
    // One continuous typeset column flow. The first leaf faces the index.
    stream.style.left=(single?-page*100:(directory||first?1-page:-page)*50)+'%';
    end.hidden=single||first||directory||page+1<count;
    menu.hidden=!single&&first;
    menu.querySelector('span').textContent=directory?'返回正文':'目录';
    menu.setAttribute('aria-expanded',String(!toc.hidden));
    const last=(single||first||directory?page:page+1)>=count-1;
    prev.disabled=first&&chapter===0;
    prev.textContent=first?'上一篇':'上一页';
    next.textContent=last?(chapter===chapters.length-1?'合上书':'下一篇'):'下一页';
    const right=!single&&!first&&!directory&&page+1<count?'–'+(page+2):'';
    $('.j-count').textContent=(page+1)+right+' / '+count+' 页';
    stream.querySelectorAll('.j-image').forEach(b=>{
      const pos=col(b);
      b.inert=indexOnly||pos<page||pos>page+Number(!single&&!first&&!directory);
    });
    if(!directory)remember();
  }
  function paginate(mark,atEnd=false){
    if(chapter<0||!win.clientWidth)return;
    single=getComputedStyle(book).getPropertyValue('--single').trim()==='1';
    const pitch=win.clientWidth/(single?1:2),gap=pitch-stream.clientWidth;
    count=Math.max(1,Math.round((stream.scrollWidth+gap)/pitch));
    let target=0;
    if(atEnd)target=count-1;
    else if(mark&&mark.chapter===chapter){
      const same=mark.width===win.clientWidth&&mark.height===win.clientHeight&&mark.count===count&&single===mark.single;
      target=same?mark.page:col(stream.children[mark.block]||stream.firstElementChild);
    }
    target=Math.max(0,Math.min(count-1,target||0));
    page=single||target===0?target:target-(target%2===0?1:0);
    paint();
  }
  function stopTurn(){turn?.remove();turn=null}
  function flip(direction){
    stopTurn();
    if(reduced.matches||reader.hidden)return;
    const leaf=document.createElement('div');
    leaf.className='j-flip '+(direction<0?'j-reverse':'');
    leaf.setAttribute('aria-hidden','true');leaf.inert=true;
    const copy=win.cloneNode(true);
    copy.querySelector('.j-index').scrollTop=toc.scrollTop;
    leaf.append(copy);
    $('.j-paper').append(leaf);
    turn=leaf;
    const opacity=single ? .7 : 1;
    const anim=leaf.animate([
      {transform:'rotateY(0deg)',opacity},
      {transform:'rotateY('+(-direction*64)+'deg)',opacity:.92,offset:.64},
      {transform:'rotateY('+(-direction*103)+'deg)',opacity:0}
    ],{duration:410,easing:'cubic-bezier(.22,.62,.31,1)'});
    anim.onfinish=()=>{leaf.remove();if(turn===leaf)turn=null};
  }
  function visit(i,{mark=null,atEnd=false,historyMode='replace'}={}){
    if(!valid(i))return;
    const opening=chapter<0;
    if(historyMode!=='none'){
      try{
        const url='#journal/'+(i+1);
        if(opening)history.pushState({journalFromDesk:true},'',url);
        else history.replaceState(history.state,'',url);
      }catch{}
    }
    if(opening){
      resetProps();
      reader.hidden=false;table.inert=true;scene.classList.add('j-open');
      back.textContent='合上书';
    }else flip(i>=chapter?1:-1);
    chapter=i;directory=false;
    setText(i);
    paginate(mark,atEnd);
    focus(reader);
    if(!toc.hidden&&toc.scrollHeight>toc.clientHeight)entries[i].scrollIntoView({block:'nearest'});
    const pictures=[...stream.querySelectorAll('img')];
    if(pictures.length)Promise.all(pictures.map(p=>p.decode().catch(()=>{}))).then(()=>{
      if(chapter===i&&stream.isConnected)paginate(marker,atEnd&&page===0)
    });
  }
  function setDirectory(show){
    directory=show;stopTurn();paint();
    if(show){
      focus(entries[chapter]);entries[chapter].scrollIntoView({block:'nearest'});
    }else focus(reader)
  }
  function step(d){
    if(chapter<0||viewer.open)return;
    if(directory){setDirectory(false);return}
    const target=single?page+d:d===1?(page===0?1:page+2):Math.max(0,page-2);
    if(d<0&&page===0){if(chapter)visit(chapter-1,{atEnd:true});return}
    if(target>=count){if(chapter+1<chapters.length)visit(chapter+1);else closeBook();return}
    flip(d);page=target;paint();
    if(document.activeElement?.inert||document.activeElement?.disabled)focus(reader);
  }
  function desk(){
    if(chapter<0)return;
    stopTurn();chapter=-1;directory=false;
    if(viewer.open)viewer.close();
    reader.hidden=true;stream.replaceChildren();table.inert=false;
    scene.classList.remove('j-open');back.textContent='返回展厅';
    label();focus(cover);
  }
  function closeBook(){
    if(chapter<0)return false;
    if(viewer.open){viewer.close();return true}
    if(history.state?.journalFromDesk)history.back();
    else{try{history.replaceState(null,'','#journal')}catch{}desk()}
    return true;
  }
  function sync(){
    const i=Number(location.hash.split('/')[1])-1;
    if(valid(i))visit(i,{historyMode:'none'});
    else desk();
  }
  on(cover,'click',()=>{const mark=readMark();visit(mark?.chapter??0,{mark})});
  on(menu,'click',()=>setDirectory(!directory));
  on(toc,'click',e=>{
    const b=e.target.closest('[data-chapter]');if(b)visit(Number(b.dataset.chapter)-1);
  });
  on(prev,'click',()=>step(-1));on(next,'click',()=>step(1));
  on(end,'click',e=>{if(e.target.closest('button'))step(1)});
  on(stream,'click',e=>{
    const b=e.target.closest('[data-image]');
    if(!b)return;
    const img=b.querySelector('img'),preview=viewer.querySelector('img');
    preview.src=img.src;preview.alt=img.alt;viewer.showModal();
  });
  on(viewer,'click',e=>{if(e.target.tagName==='IMG')viewer.classList.toggle('j-zoom');else viewer.close()});
  on(viewer,'close',()=>{viewer.classList.remove('j-zoom');viewer.querySelector('img').removeAttribute('src')});
  on(document,'keydown',e=>{
    if(chapter<0||viewer.open||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'){
      e.preventDefault();e.stopPropagation();
      if(directory)setDirectory(false);else closeBook();
      return;
    }
    if(directory||e.target.closest('.j-index')&&['ArrowUp','ArrowDown'].includes(e.key))return;
    const d={ArrowLeft:-1,ArrowRight:1,PageUp:-1,PageDown:1}[e.key];
    if(d){e.preventDefault();step(d);window.forestSound.play('paper')}
  });
  let start;
  on(win,'touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  on(win,'touchend',e=>{
    if(!start||e.touches.length||directory||window.getSelection()?.toString())return;
    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
    start=null;
    if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.6){step(dx<0?1:-1);window.forestSound.play('paper')}
  },{passive:true});
  let lastWheel=-1000,delta=0;
  on(win,'wheel',e=>{
    if(e.ctrlKey||directory||e.target.closest('.j-index'))return;
    const now=performance.now();
    if(now-lastWheel<530)return;
    delta+=(Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX)*(e.deltaMode?22:1);
    if(Math.abs(delta)<60)return;
    if(!(delta>0&&next.textContent==='合上书'))step(Math.sign(delta));
    lastWheel=now;delta=0;
  },{passive:true});
  const observer=new ResizeObserver(()=>{
    if(chapter<0)return;
    directory=false;stopTurn();paginate(marker);
  });
  observer.observe(win);
  label();focus(table);sync();
  function dispose(){
    observer.disconnect();events.abort();stopTurn();resetProps();
    if(viewer.open)viewer.close();
    back.textContent='返回展厅';
  }
  dispose.sync=sync;dispose.putBack=closeBook;
  return dispose;
};
