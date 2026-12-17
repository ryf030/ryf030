// One set of painting boundaries for the walkable room, the exhibition and the folio.
window.wallArt = {
  width:1672, height:941,
  frames:[[69,120,575,461],[591,120,1084,461],[1100,120,1608,461],
          [65,557,365,757],[379,557,674,757],[690,557,985,757],[1000,557,1295,757],[1310,557,1608,757]]
};

window.openProjects = function (host, imageURL) {
  'use strict';
  const {width,height,frames}=window.wallArt;
  const records=window.workRecords, ids=['ppt','agent','study'];
  const descriptions=['漂浮在山谷上方的演示文稿','连接工具、数据库与检索模块的 Agent','学练机上的立体几何课'];
  const miniatures=[
    ['美团','搜索策略产品经理','街区地图上的店铺与定位标记'],
    ['字节跳动','内容安全产品经理','守护视频内容的盾牌'],
    ['理想汽车','研发平台产品经理','汽车与工程图纸'],
    ['秘塔 AI 搜索','AI 产品运营','星空下的书本与放大镜'],
    ['奇绩创坛','行业研究','升空的火箭']
  ];
  const back=document.querySelector('#back span');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const single=matchMedia('(max-width:900px)');
  const $=s=>host.querySelector(s);
  function placement(i){
    const [x,y,r,b]=frames[i], w=r-x,h=b-y;
    return `--x:${100*x/width}%;--y:${100*y/height}%;--w:${100*w/width}%;--h:${100*h/height}%;--ratio:${w}/${h};--size:${100*width/w}% ${100*height/h}%;--pos:${100*x/(width-w)}% ${100*y/(height-h)}%`;
  }
  const art=(name)=>`<span class="pw-art" role="img" aria-label="${name}"></span>`;
  const indices=ids.map((id,i)=>`<button class="pw-frame pw-major" type="button" data-work="${id}" style="${placement(i)}" aria-label="打开${records[id].title}的项目手记">
    ${art(descriptions[i])}
    <span class="pw-caption"><b>${records[id].title}</b><small>${records[id].role.replace('Agent ','')}</small></span>
  </button>`).join('');
  const others=miniatures.map(([name,role,subject],i)=>`<figure class="pw-frame pw-minor" style="${placement(i+3)}">
    ${art(subject)}<figcaption class="pw-caption"><b>${name}</b><small>${role}</small></figcaption>
  </figure>`).join('');
  host.innerHTML=`<div class="pw-world">
    <section class="pw-hall" tabindex="-1" aria-label="工作履历">
      <div class="pw-wall">
        <div role="group" aria-label="工作领域" class="pw-main-works">${indices}</div>
        <section class="pw-miniatures" aria-label="其他实习经历">${others}</section>
      </div>
    </section>
    <div class="pw-desk" hidden></div>
  </div>`;
  const world=$('.pw-world'), hall=$('.pw-hall'), desk=$('.pw-desk');
  world.style.setProperty('--wall','url("'+imageURL('work-wall')+'")');
  world.style.setProperty('--plaster','url("'+imageURL('work-plaster')+'")');
  const frame=id=>$('.pw-major[data-work="'+id+'"]');
  let current='',number=0,scroll=0;
  const indexPage=id=>`<section class="pw-index" aria-label="具体项目">
    <div class="pw-subhead"><h3>项目手记</h3><span>点开项目阅读</span></div>
    <div class="pw-entries">${records[id].projects.map((item,i)=>`<button type="button" data-case="${i+1}">
      ${window.drawStamp(id,i)}
      <span><b>${item.name}</b><span>${item.title}</span><em>${item.metric}</em></span>
      <i aria-hidden="true"></i>
    </button>`).join('')}</div>
  </section>`;
  function casePage(id,n) {
    const item=records[id].projects[n-1];
    return `<article class="pw-case" tabindex="-1" aria-label="${item.title}">
      <div class="pw-case-top"><span>${records[id].title}　/　${item.name}</span>
      ${n<records[id].projects.length?'<button type="button" data-next>下一个项目</button>':'<button type="button" data-index>全部项目</button>'}</div>
      <h3>${item.title}</h3>
      ${[['项目背景',item.background],['我的做法',item.action],['项目结果',item.result],['我的收获',item.reflection]].map(([label,text])=>`<section><h4>${label}</h4><p>${text}</p></section>`).join('')}
    </article>`;
  }
  function spread(id){
    const item=records[id];
    return `<article class="pw-folio" aria-label="${item.title}项目手记" tabindex="-1">
      <div class="pw-binding">
        <div class="pw-paper pw-profile">
          <div class="pw-head">
            <span style="${placement(ids.indexOf(id))}" class="pw-print">${art(descriptions[ids.indexOf(id)])}</span>
            <div><p>${item.org}</p><h2>${item.title}</h2>
            <p>${item.role}</p><time>${item.dates}</time></div>
          </div>
          <section class="pw-summary">
            <div class="pw-subhead"><h3>一句话总结</h3><button type="button" data-jump>查看 ${item.projects.length} 个项目</button></div>
            <p>${item.summary}</p>
          </section>
          <section class="pw-skills"><h3>核心能力</h3>
          <dl>${item.skills.map(skill=>`<div class="pw-skill"><dt>${skill.name}</dt><dd>${skill.description}</dd></div>`).join('')}</dl>
          </section>
        </div>
        <div class="pw-paper pw-projects"></div>
      </div>
    </article>`;
  }
  function moveImage(id) {
    if(reduced.matches)return;
    const from=frame(id).querySelector('.pw-art').getBoundingClientRect();
    const image=$('.pw-print .pw-art'),to=image.getBoundingClientRect();
    if(!to.width||from.y>innerHeight||from.bottom<0)return;
    const floating=image.cloneNode();
    floating.setAttribute('aria-hidden','true');
    floating.classList.add('pw-moving');
    floating.style.cssText=placement(ids.indexOf(id))+`;left:${to.x}px;top:${to.y}px;width:${to.width}px;height:${to.height}px`;
    world.append(floating);
    const animation=floating.animate([
      {transform:`translate(${from.x-to.x}px,${from.y-to.y}px) scale(${from.width/to.width},${from.height/to.height})`},
      {transform:'rotate(-3deg)',offset:.86},{opacity:0}
    ],{duration:475,easing:'cubic-bezier(.24,.75,.25,1)'});
    animation.onfinish=animation.oncancel=()=>floating.remove();
  }
  function display(id='',n=0) {
    if(!ids.includes(id))id='';
    if(!id||!Number.isInteger(n)||n<1||n>records[id].projects.length)n=0;
    if(id===current&&n===number)return;
    const previous=current,oldIndex=number;
    current=id;number=n;
    back.textContent=n?'返回项目列表':id?'返回展墙':'返回展厅';
    hall.inert=!!id;
    desk.hidden=!id;
    world.classList.toggle('pw-open',!!id);
    if(!id) {
      desk.replaceChildren();
      frame(previous)?.focus({preventScroll:true});
      return;
    }
    if(id!==previous){desk.innerHTML=spread(id);scroll=0}
    const folio=$('.pw-folio'),page=$('.pw-projects');
    if(n&&!oldIndex)scroll=folio.scrollTop;
    folio.classList.toggle('pw-reading',n>0);
    page.innerHTML=n?casePage(id,n):indexPage(id);
    folio.scrollTop=n?0:scroll;
    if(n) $('.pw-case').focus({preventScroll:true});
    else if(oldIndex&&previous===id){
      const target=$('[data-case="'+oldIndex+'"]');
      target.focus({preventScroll:true});
      if(single.matches)target.scrollIntoView({block:'nearest'});
    } else folio.focus({preventScroll:true});
    if(!previous&&!n)moveImage(id);
  }
  const sync=()=>{
    const [,id,n]=location.hash.split('/');
    display(id,Number(n)||0);
  };
  function visit(id,n=0) {
    const next='#projects'+(id?'/'+id:'')+(n?'/'+n:'');
    try {
      if(number&&n)history.replaceState(history.state,'',next);
      else history.pushState({exhibitFrom:location.hash},'',next);
    } catch {}
    display(id,n);
  }
  function up(){
    if(!current)return false;
    const target=number?'#projects/'+current:'#projects';
    if(history.state?.exhibitFrom===target)history.back();
    else {
      try {history.replaceState(null,'',target)} catch {}
      display(number?current:'');
    }
    return true;
  }
  world.onclick=e=>{
    const b=e.target.closest('button');
    if(e.target===desk||b?.hasAttribute('data-index'))return up();
    if(b?.hasAttribute('data-jump')){
      $('[data-case]').focus({preventScroll:true});
      $('.pw-index').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
    }
    if(b?.hasAttribute('data-next'))visit(current,number+1);
    if(b?.dataset.work)visit(b.dataset.work);
    if(b?.dataset.case)visit(current,Number(b.dataset.case));
  };
  world.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
    if(number){
      const step={ArrowRight:1,ArrowLeft:-1}[e.key];
      if(step&&records[current].projects[number-1+step]){
        e.preventDefault();visit(current,number+step);
      }
      return;
    }
    const dir={ArrowRight:1,ArrowLeft:-1,ArrowUp:-1,ArrowDown:1}[e.key];
    if(!dir)return;
    const options=[...world.querySelectorAll(current?'[data-case]':'[data-work]')];
    const i=options.indexOf(document.activeElement);
    e.preventDefault();
    options[i<0?0:(i+dir+options.length)%options.length].focus();
  };
  function dispose(){back.textContent='返回展厅'}
  dispose.sync=sync;
  dispose.putBack=up;
  hall.focus({preventScroll:true});sync();
  return dispose;
};
