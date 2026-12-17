// Construct new view models so folding and positioning never mutate a saved board.
window.makeAtlas = function makeAtlas(board, b, title) {
  const guide = window.galleryGuides[b.id] || [];
  const nodes = board ? board.nodes.map(n=>({...n})) : [
    {id:'root',text:title,note:b.question+'\n'+b.prompt},
    ...guide.flatMap(([text,...leaves],i)=>[
      {id:'b'+i,text,parent:'root'},
      ...leaves.map(([text,note],j)=>({id:'b'+i+'-'+j,parent:'b'+i,text,note}))
    ])
  ];
  const byId = new Map(nodes.map(n=>[n.id,n]));
  const edges = board ? board.edges : [];
  const preview=board?.preview;
  const imageURL=preview&&(window.boardPictures?.[preview.file]||'boards/'+preview.file+'?v='+preview.hash);
  const table=nodes[0]?.type==='table_row';
  const roots = [];
  for(const n of nodes) {
    n.kids=[];
    n.up=byId.get(n.parent);
    n.label=n.label||n.text.trim().replace(/\s+/g,' ') || (n.type==='section'?'分区':'空白节点');
  }
  for(const n of nodes) (n.up?n.up.kids:roots).push(n);
  if(board) for(const n of nodes)n.kids.sort((a,b)=>a.y-b.y||a.x-b.x);
  // Preserve separate top-level maps. No synthetic relationships between unrelated shapes.
  const tree=nodes.some(n=>n.up);
  const source=!!board&&new Set(nodes.map(n=>n.x+','+n.y)).size>1;
  const trunk=roots.length===1?roots[0]:{id:'start',text:title,label:title,kids:roots};
  const branches=trunk.kids;
  const palette=[
    ['#325d42','#d7e4bd','#587c44'],['#984221','#fae0b9','#ba6741'],
    ['#23565d','#cde4d9','#54847c'],['#725019','#f6e7aa','#af813a'],
    ['#69445e','#edd7d7','#a77580'],['#375373','#d9e4ed','#72899b']
  ];
  // Measure text on the user's device. Chinese text can break between characters.
  const ctx=document.createElement('canvas').getContext('2d');
  const sans=getComputedStyle(document.body).fontFamily;
  function wrap(text,width,size,bold,cap) {
    ctx.font=(bold?'600 ':'400 ')+size+'px '+sans;
    const result=[];
    let line='';
    const chunks=text.match(/（[A-Za-z0-9 ._-]{1,15}）|[a-zA-Z0-9_]+|[^a-zA-Z0-9_]/gu)||[];
    for(const c of chunks.flatMap(s=>s.length>1&&ctx.measureText(s).width>width?[...s]:[s])){
      if(c==='\n'||(line && ctx.measureText(line+c).width>width)){
        result.push(line.trimEnd());
        line='';
        if(result.length>=cap){
          result[cap-1]=result.at(-1).slice(0,-1)+'…';
          return result;
        }
      }
      if(c!=='\n'&&(line||c!==' '))line+=c;
    }
    if(line||!result.length)result.push(line);
    return result;
  }
  function prepare(n,depth,mode,mobile=false){
    const original=mode==='source';
    const root=!depth;
    const major=root||depth===1||!!n.kids.length;
    const font=original?Math.max(6,Math.min(100,n.size||16)):root?(mobile?21:24):major?(mobile?18:19):17;
    const bold=original?n.bold:major;
    const max=original?Math.max(n.w-8,12):root?194:major?165:185;
    // Show the short catalogue name on long bilingual root labels. Retain
    // the full imported wording for search and the reading panel.
    const brief=root&&n.label.length>18&&n.label.includes('（')?title:n.label;
    const text=original?n.text:brief;
    const lines=wrap(text,max,font,bold,original?Math.max(1,Math.floor(n.h/(font*1.12))):3);
    const width=original?n.w:Math.max(n.figure?(mobile?138:185):0,root?148:major?(mobile?98:124):(mobile?96:112),
      Math.ceil(Math.max(...lines.map(l=>ctx.measureText(l).width)))+(root?52:major?(mobile?32:40):26));
    const lh=font*(original?1.14:1.35);
    const photo=n.figure&&!original?Math.min(mobile?102:126,(width-20)*n.figure.h/n.figure.w)+8:0;
    const height=original?n.h:lines.length*lh+(root?(mobile?28:40):major?(mobile?18:24):(mobile?9:16))+photo;
    n.v={lines,width,height,depth,lh,font,bold,photo};
    return n;
  }
  function arrange(mode,narrow) {
    for(const n of nodes)n.v=null;
    const shown=[];
    if(mode==='source'){
      for(const n of nodes){
        if(n.up){
          let p=n.up;
          while(p&&!p.shut)p=p.up;
          if(p)continue;
        }
        prepare(n,n.up?1:0,mode);
        Object.assign(n.v,{x:n.x+n.w/2,y:n.y+n.h/2,side:(n.kids[0]?.x??n.x)<n.x?-1:1});
        shown.push(n);
      }
      shown.sort((a,b)=>(b.type==='section')-(a.type==='section'));
    } else {
      prepare(trunk,0,mode,narrow);
      Object.assign(trunk.v,{x:0,y:0,side:1});
      shown.push(trunk);
      // On a phone the branches flow down one side with the title above them.
      const kids=trunk.shut?[]:branches;
      const parts=narrow||kids.length<2?[kids]:[kids.slice(0,Math.ceil(kids.length/2)),kids.slice(Math.ceil(kids.length/2))];
      parts.forEach((part,i)=>{
        const dir=parts.length===1||i===1?1:-1;
        const root=d3.hierarchy(trunk,n=>n===trunk?part:n.shut?[]:n.kids);
        const widths=[narrow?0:trunk.v.width];
        root.each(d=>{
          if(!d.depth)return;
          const n=prepare(d.data,d.depth,mode,narrow);
          n.v.tone=d.depth===1?branches.indexOf(n):d.parent.data.v.tone;
          widths[d.depth]=Math.max(widths[d.depth]||0,n.v.width);
        });
        const steps=[0];
        for(let k=1;k<widths.length;k++)
          steps[k]=steps[k-1]+widths[k-1]/2+widths[k]/2+(narrow?k===1?30:36:k===1?92:78);
        d3.tree().nodeSize([1,1]).separation((a,b)=>
          (a.data.v.height+b.data.v.height)/2+(a.parent===b.parent?(narrow?8:21):(narrow?18:58)))(root);
        root.each(d=>{
          if(!d.depth)return;
          const n=d.data;
          Object.assign(n.v,{side:dir,x:steps[d.depth]*dir,y:d.x});
          shown.push(n);
        });
      });
      if(narrow&&shown.length>1){
        trunk.v.y=Math.min(...shown.slice(1).map(n=>n.v.y-n.v.height/2))-trunk.v.height/2-30;
        trunk.v.x=widthsMiddle(shown);
      }
    }
    const stem=mode!=='source'&&narrow&&shown.length>1;
    const extent=[stem?2:Infinity,Infinity,-Infinity,-Infinity];
    for(const n of shown) {
      const {x,y,width:w,height:h}=n.v;
      extent[0]=Math.min(extent[0],x-w/2);extent[1]=Math.min(extent[1],y-h/2);
      extent[2]=Math.max(extent[2],x+w/2);extent[3]=Math.max(extent[3],y+h/2);
    }
    return {shown,extent};
  }
  function widthsMiddle(shown){
    const level=shown.filter(n=>n.v.depth===1||n.v.depth===2);
    return Math.max(...level.map(n=>n.v.x+n.v.width/2))/2;
  }
  const ns='http://www.w3.org/2000/svg';
  function add(parent,tag,attrs,txt) {
    const el=document.createElementNS(ns,tag);
    for(const [key,v] of Object.entries(attrs))if(v!=null)el.setAttribute(key,v);
    if(txt!==undefined)el.textContent=txt;
    parent.append(el);return el;
  }
  // Use the exported board itself as the source for figure crops. No remote
  // URLs, image credentials or extra downloads are needed to see the figures.
  function picture(parent,area){
    const {x,y,size}=preview;
    const view=area?add(parent,'svg',{class:'map-figure',viewBox:[area.x,area.y,area.w,area.h].join(' '),
      width:'100%',overflow:'hidden',role:'img','aria-label':'节点配图'}):parent;
    add(view,'image',{href:imageURL,x,y,width:size,height:size,'pointer-events':'none'});
    return view;
  }
  function original(g){
    const frag=document.createDocumentFragment();
    picture(frag);
    // Keep the exact exported artwork visible, using node bounds solely as
    // hit areas for search, keyboard focus and the text detail panel.
    if(!table)for(const n of nodes){
      const el=add(frag,'g',{class:'map-node map-hotspot','data-node':n.id,role:'button',tabindex:0,'aria-label':n.label});
      n.v={x:n.x+n.w/2,y:n.y+n.h/2,width:n.w,height:n.h,font:n.size||14,el};
      add(el,'rect',{class:'map-outline',x:n.x,y:n.y,width:n.w,height:n.h,fill:'transparent',rx:3});
    }
    g.replaceChildren(frag);
    return {shown:table?[]:nodes,extent:preview.extent};
  }
  function render(g,mode,narrow){
    if(mode==='original')return original(g);
    if(mode==='table')return window.renderAtlasTable(g,nodes);
    if(mode==='image'){
      const {w,h,src}=board.image;
      g.replaceChildren();
      add(g,'image',{href:src,width:w,height:h,'aria-label':title+' · 画板原图'});
      return {shown:[],extent:[0,0,w,h]};
    }
    const {shown,extent}=arrange(mode,narrow);
    const orig=mode==='source';
    const frag=document.createDocumentFragment();
    const defs=add(frag,'defs',{});
    const sections=add(frag,'g',{}),wires=add(frag,'g',{'pointer-events':'none'});
    const cards=add(frag,'g',{});
    function wire(a,b,edge) {
      if(!a?.v||!b?.v)return;
      const p=a.v,q=b.v;
      const side=q.x>=p.x?1:-1;
      const x=p.x+side*p.width/2,y=p.y,u=q.x-side*q.width/2,v=q.y;
      const bend=(u-x)*.46;
      let d='M'+x+' '+y+' C'+(x+bend)+' '+y+' '+(u-bend)+' '+v+' '+u+' '+v;
      if(orig&&Math.abs(p.x-q.x)<(p.width+q.width)/2){
        const t=q.y>p.y?1:-1,m=(p.y+q.y)/2;
        d='M'+p.x+' '+(p.y+t*p.height/2)+' C'+p.x+' '+m+' '+q.x+' '+m+' '+q.x+' '+(q.y-t*q.height/2);
      }else if(!orig&&narrow&&a===trunk){
        d='M'+p.x+' '+(p.y+p.height/2)+' Q'+p.x+' '+(p.y+p.height/2+16)+' 24 '+(p.y+p.height/2+16)+' Q6 '+(p.y+p.height/2+16)+' 6 '+(p.y+p.height/2+32)+' V'+(v-19)+' Q6 '+v+' 25 '+v+' H'+u;
      }
      const color=edge?.stroke||(orig?(b.stroke||'#657a63'):palette[q.tone%palette.length][2]);
      add(wires,'path',{d,fill:'none',stroke:color,'stroke-width':orig?1.7:q.depth===1?3:2,'stroke-linecap':'round','stroke-dasharray':edge&&!orig?'5 4':null});
      if(edge?.text)add(wires,'text',{x:(x+u)/2,y:(y+v)/2-6,'text-anchor':'middle','font-size':14,fill:color},edge.text);
    }
    for(const n of shown) {
      if(n.up)wire(n.up,n);
      else if(!orig&&n!==trunk)wire(trunk,n);
    }
    for(const edge of edges)wire(byId.get(edge.from),byId.get(edge.to),edge);
    for(const n of shown){
      const {x,y,width:w,height:h,font,lines,depth,lh,bold,side,tone,photo}=n.v;
      const root=!orig&&!depth, major=depth===1||n.kids.length;
      const [ink,tint,accent]=palette[(tone||0)%palette.length];
      const section=orig&&n.type==='section';
      const box=add(section?sections:cards,'g',{class:'map-node'+(root?' main-node':''),
        'data-node':n.id,transform:'translate('+x+' '+y+')',role:'button',
        tabindex:0,'aria-label':n.label+(n.note?'，查看导读':''), 'aria-expanded':n.kids.length?String(!n.shut):null});
      n.v.el=box;
      const bg=orig?n.fill||(section?'#f4f4ec':'#fffefa'):root?'#254a34':major?tint:'#fffbed';
      const stroke=orig?n.stroke||(section?'#c1c4ba':'#9eaa99'):root?'#173c29':accent;
      const color=orig?n.color||'#213429':root?'#fff3c7':major?ink:'#293e2c';
      const round=orig?n.shape?.includes('round')?Math.min(h/2,15):4:root?13:major?9:6;
      const border={class:'map-outline',stroke,fill:bg,'stroke-width':root?2:major?1.6:1,'fill-opacity':section?.35:1};
      if(orig&&/ellipse|circle/.test(n.shape))add(box,'ellipse',{...border,rx:w/2,ry:h/2});
      else if(orig&&/diamond/.test(n.shape))add(box,'path',{...border,d:'M0 '+(-h/2)+' L'+w/2+' 0 0 '+h/2+' '+(-w/2)+' 0Z'});
      else add(box,'rect',{...border,x:-w/2,y:-h/2,width:w,height:h,rx:round});
      if(root)add(box,'rect',{x:5-w/2,y:5-h/2,rx:9,width:w-10,height:h-10,fill:'none',stroke:'#d4bb71','stroke-width':1});
      if(photo){
        // A pattern keeps the full JPEG outside the clickable node's bounds.
        const a=n.figure, ph=photo-8,pw=ph*a.w/a.h;
        const id='figure-'+n.id;
        const pattern=add(defs,'pattern',{id,width:1,height:1,viewBox:[a.x,a.y,a.w,a.h].join(' '),preserveAspectRatio:'none'});
        picture(pattern);
        add(box,'rect',{x:-pw/2,y:h/2-ph-9,width:pw,height:ph,fill:'url(#'+id+')','pointer-events':'none'});
      }
      if(!orig&&!root&&!major&&!photo)add(box,'circle',{cx:side*(w/2-6),cy:0,r:1.7,fill:accent});
      const text=add(box,'text',{'font-size':font,'font-weight':bold?600:400,'text-anchor':'middle',fill:color});
      lines.forEach((line,i)=>{
        const start=section?(-h/2+font+6):Math.min(font*.36,h*.38)-(lines.length-1)*lh/2;
        add(text,'tspan',{x:0,y:start+i*lh-photo/2},line);
      });
      if(n.kids.length){
        const pos=root&&narrow?[0,h/2]:[side*w/2,0];
        const mark=add(box,'g',{transform:'translate('+pos.join(' ')+')','data-fold':n.id,class:'map-fold'});
        add(mark,'title',{},(n.shut?'展开':'收起')+'分支');
        add(mark,'circle',{r:17,fill:'transparent'});
        add(mark,'circle',{r:10,fill:'#fff9db',stroke,'stroke-width':1.4});
        add(mark,'path',{d:'M-4 0H4'+(n.shut?' M0 -4V4':''),stroke:ink,'stroke-width':2,'stroke-linecap':'round'});
      }
    }
    g.replaceChildren(frag);
    return {shown,extent};
  }
  return {nodes,byId,trunk,tree,source,render,picture,table};
};
