window.openCabinet = function openCabinet(host,imageURL){
  const groups=window.galleryCatalogue;
  const all=groups.flatMap(g=>g.items);
  const $=selector=>document.querySelector(selector);
  const back=$('#back span');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const events=new AbortController();
  const on=(el,ev,fn,opts={})=>el.addEventListener(ev,fn,{...opts,signal:events.signal});
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const illustration=[
    '<path d="M7 37c15-8 20-18 30-32M15 32C1 29 5 15 5 15s14 2 10 17Zm7-8c-2-15 13-17 13-17s0 14-13 17Zm-3 5c11-8 20-3 20-3s-9 13-20 3Z"/>',
    '<path d="m20 7-11 9v11l11 8 12-8V16Zm0 0v13m-11 7 11-7 12 7m-12-7V35M9 16l11 7 12-7"/><circle cx="20" cy="21" r="18" stroke-dasharray="2 5"/>',
    '<circle cx="21" cy="22" r="5"/><circle cx="21" cy="5" r="3"/><circle cx="5" cy="29" r="3"/><circle cx="37" cy="29" r="3"/><path d="M21 8v9M8 28l9-4m8 0 9 4M5 24a16 16 0 0 1 11-16m10 0a16 16 0 0 1 11 16M10 33q11 10 22 0"/>'
  ];
  const label=b=>b.title.replace(/^python-/,'Python · ').replace(/^sql-/,'SQL · ').replace(/^pandas-/,'pandas · ').replace(/^pytorch-/,'PyTorch · ').replace(/^Scikitlearn-/,'scikit-learn · ').replace('harness','Harness').replace('Agent智','Agent 智').replace('Transformer模','Transformer 模');
  function jacket(b){
    const [x,y,w,h]=b.bounds;
    return `<span class="bc-face"><img src="${imageURL(b.cover)}" alt="${label(b)}" draggable="false" style="width:${70900/w}%;height:${70900/h}%;left:${-x*100/w}%;top:${-y*100/h}%"></span>`;
  }
  const narrow=matchMedia('(max-width:700px)');
  const short={'data-types':'数据类型',operators:'公共操作',functions:'Python 函数',commands:'常用命令',sql:'SQL 查询',pandas:'pandas',sklearn:'scikit-learn',pytorch:'PyTorch',transformer:'Transformer',rlhf:'人类反馈强化学习'};
  function volume(b){
    return `<button class="bc-volume bc-facing" type="button" data-id="${b.id}" aria-label="${label(b)}">
      <span class="bc-solid">${jacket(b)}</span>
      <span class="bc-label" aria-hidden="true">${short[b.id]||label(b).replace(/（.*?）/,'')}</span>
    </button>`;
  }
  host.innerHTML=`<section class="bc-space" aria-label="知识书柜，向下滚动浏览全部书籍" tabindex="0">
    <div class="bc-body">
      ${groups.map((group,i)=>`<section class="bc-group bc-group-${i}" aria-label="${group.name}">
        <div class="bc-rail"><div class="bc-flag"><div>
          <svg aria-hidden="true" viewBox="0 0 42 42">${illustration[i]}</svg>
          <h2>${group.name}</h2><span>${group.items.length} 册</span>
        </div></div></div>
        <div class="bc-stack">${group.items.map(volume).join('')}</div>
      </section>`).join('')}
    </div>
  </section><div class="bc-desk" hidden></div>`;
  const shelf=host.firstElementChild,desk=host.lastElementChild;
  const rack=shelf.querySelector('.bc-body');
  const targets=new Map([...rack.querySelectorAll('[data-id]')].map(el=>[el.dataset.id,el]));
  const books=[...targets.values()];
  let detail='',unmountAtlas,fly;
  $('#shelfName small').textContent=all.length+' 册';

  // Use the original product shelf as the size reference for every row.
  // Measure the whole rail, never the number of books in its last row.
  const desktopColumns=6;
  function measure(){
    if(narrow.matches)return;
    const rail=rack.querySelector('.bc-line');
    const height=rail.clientHeight;
    const pad=clamp(height*.08,7,16);
    const ideal=Math.floor(height*.792);
    const gap=Math.max(5,Math.round(ideal*.05));
    const fit=Math.floor((rail.clientWidth-2*pad-gap*(desktopColumns-1))/desktopColumns);
    rack.style.setProperty('--size',Math.min(ideal,fit)+'px');
    rack.style.setProperty('--pad',pad+'px');
  }
  // Fill each shelf from the left. Retain existing buttons on orientation changes.
  function arrange(){
    const active=document.activeElement;
    const anchor=targets.get(detail)||books.find(el=>el===active)||
      books.find(el=>el.getBoundingClientRect().bottom>shelf.getBoundingClientRect().top);
    const offset=anchor&&shelf.scrollTop?anchor.getBoundingClientRect().top:null;
    rack.style.setProperty('--cabinet','url("'+imageURL(narrow.matches?'cabinet-tall':'cabinet')+'")');
    const capacity=narrow.matches?2:desktopColumns;
    rack.style.setProperty('--columns',capacity);
    rack.querySelectorAll('.bc-stack').forEach((stack,g)=>{
      const items=groups[g].items;
      const rows=[];
      for(let start=0;start<items.length;start+=capacity){
        const row=document.createElement('div'),line=document.createElement('div');
        row.className='bc-row';
        line.className='bc-line';
        for(const item of items.slice(start,start+capacity))line.append(targets.get(item.id));
        row.append(line);rows.push(row);
      }
      stack.replaceChildren(...rows);
    });
    measure();
    if(offset!==null)shelf.scrollTop+=anchor.getBoundingClientRect().top-offset;
    if(books.includes(active))active.focus({preventScroll:true});
  }
  arrange();
  const sizing=new ResizeObserver(measure);
  sizing.observe(rack);
  on(narrow,'change',arrange);
  on(rack,'click',e=>{
    const item=e.target.closest('[data-id]');
    if(item)view(item.dataset.id);
  });

  // Scroll just this cabinet. A partially visible book can be opened and put
  // back without displacing the shelf or moving the room behind it.
  function ensureVisible(el,allowPartial=false){
    const frame=shelf.getBoundingClientRect(),rect=el.getBoundingClientRect();
    if(allowPartial&&rect.bottom>frame.top&&rect.top<frame.bottom)return;
    const row=el.closest('.bc-row').getBoundingClientRect();
    if(row.top<frame.top)shelf.scrollTop+=row.top-frame.top;
    else if(row.bottom>frame.bottom)shelf.scrollTop+=row.bottom-frame.bottom;
  }
  // Measure the two endpoints separately so the cover travels back to the
  // correct shelf even after changing books or rotating the phone.
  function coverBox(){
    return desk.querySelector('.map-cover')?.getBoundingClientRect();
  }
  function lift(id,fromPage){
    if(motion.matches)return;
    const target=targets.get(id),page=fromPage||coverBox();
    if(!target||!page?.width||!target.animate)return;
    const a=target.getBoundingClientRect();
    if(a.right<0||a.x>innerWidth||a.y>innerHeight||a.bottom<0||page.y<0)return;
    const copy=document.createElement('div');
    copy.className='bc-flight';
    copy.setAttribute('aria-hidden','true');
    copy.innerHTML=jacket(all.find(b=>b.id===id));
    Object.assign(copy.style,{left:page.x+'px',top:page.y+'px',width:page.width+'px',height:page.height+'px'});
    document.body.append(copy);
    const dx=a.x+a.width/2-page.x-page.width/2,dy=a.y+a.height/2-page.y-page.height/2;
    const path=[
      {transform:`translate(${dx}px,${dy}px) scale(${a.height/page.height}) rotateY(0deg)`},
      {transform:`translate(${dx*.48}px,${dy*.48-26}px) scale(.81) rotateY(-13deg) rotateZ(-3deg)`,offset:.52},
      {transform:'translate(0,0) scale(1) rotateY(0deg) rotateZ(0deg)'}
    ];
    fly=copy.animate(fromPage?path.reverse().map(({transform})=>({transform})):path,
      {duration:fromPage?440:530,easing:'cubic-bezier(.3,.64,.27,1)'});
    fly.onfinish=fly.oncancel=()=>copy.remove();
  }
  const closeAtlas=()=>{unmountAtlas?.();unmountAtlas=null};
  function book(id,prior){
    const index=all.findIndex(b=>b.id===id),b=all[index];
    const cat=groups.find(g=>g.items.includes(b)).name;
    unmountAtlas=window.openAtlas(desk,{b,title:label(b),cat,index,count:all.length,cover:jacket(b),prior});
    const spread=desk.querySelector('.map-sheet');
    spread.focus({preventScroll:true});
    if(prior&&!motion.matches){
      const direction=all.findIndex(b=>b.id===prior)<index?1:-1;
      spread.animate([{transform:`translateX(${direction*5}%) rotateZ(${direction}deg)`,opacity:.45},{transform:'none',opacity:1}],
        {duration:320,easing:'ease-out'});
    }
  }
  function display(id){
    if(!targets.has(id))id='';
    const prior=detail;
    if(prior===id)return;
    fly?.cancel();closeAtlas();detail=id;
    const origin=!id?coverBox():null;
    document.body.classList.toggle('bc-reader',!!id);
    back.textContent=id?'放回书柜':'返回展厅';
    desk.hidden=!id;shelf.inert=!!id;
    if(!id){
      desk.replaceChildren();
      const el=targets.get(prior);
      el?.focus({preventScroll:true});
      if(el){
        ensureVisible(el,true);
        lift(prior,origin);
      }
      return;
    }
    ensureVisible(targets.get(id),true);
    book(id,prior);
    if(!prior)lift(id);
  }
  function view(id){
    const url=id?'#library/'+id:'#library';
    try{
      if(!detail&&id)history.pushState({shelfPage:true},'',url);
      else history.replaceState(id?history.state:null,'',url);
    }catch{}
    display(id);
  }
  function skip(by){
    const b=all[all.findIndex(b=>b.id===detail)+by];
    if(b)view(b.id)
  }
  let start;
  on(desk,'touchstart',e=>{
    start=e.target.closest('.map-foot,.map-head')&&!e.target.closest('input,button')&&e.touches.length===1?e.touches[0]:null;
  },{passive:true});
  on(desk,'touchend',e=>{
    if(!start||e.touches.length||window.getSelection()?.toString())return;
    const {clientX:x,clientY:y}=e.changedTouches[0],dx=x-start.clientX;
    if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(y-start.clientY)*2)skip(dx<0?1:-1);
    start=null;
  },{passive:true});
  on(desk,'click',e=>{
    const step=e.target.closest('[data-skip]');
    if(step)skip(Number(step.dataset.skip))
  });
  on(document,'keydown',e=>{
    if(e.defaultPrevented||e.target.closest('input,.map-panel,.map-field')||e.altKey||e.metaKey||e.ctrlKey||!e.key.startsWith('Arrow'))return;
    const d=e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1;
    const side=e.key==='ArrowRight'||e.key==='ArrowLeft';
    if(detail){if(side){e.preventDefault();skip(d)}return}
    e.preventDefault();
    const current=books.indexOf(document.activeElement);
    const top=shelf.getBoundingClientRect().top;
    let target=current<0 ? books.find(b=>b.getBoundingClientRect().top>=top-1)||books.at(-1)
      : books[clamp(current+d,0,books.length-1)];
    if(!side&&current>=0){
      const rows=[...rack.querySelectorAll('.bc-row')];
      const row=rows.indexOf(books[current].closest('.bc-row'));
      const next=rows[row+d];
      if(!next)return;
      const x=books[current].getBoundingClientRect().left;
      const dist=node=>Math.abs(node.getBoundingClientRect().left-x);
      target=[...next.querySelectorAll('.bc-volume')].reduce((a,b)=>dist(a)<dist(b)?a:b);
    }
    ensureVisible(target);
    target.focus({preventScroll:true});
  });
  function dispose(){
    sizing.disconnect();closeAtlas();events.abort();fly?.cancel();
    document.body.classList.remove('bc-reader');
    back.textContent='返回展厅'
  }
  dispose.sync=()=>{
    const id=location.hash.split('/')[1];
    if(id==='notes')return view('');
    display(id||'');
  };
  dispose.putBack=()=>{
    if(!detail)return false;
    if(history.state?.shelfPage)history.back();else view('');
    return true
  };
  shelf.focus({preventScroll:true});
  dispose.sync();
  return dispose;
};
