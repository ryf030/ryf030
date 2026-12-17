// Shared by the local board importer and the SVG reader. Keep every nonempty
// row addressable, including the second line of a grouped column heading.
(function(){
  'use strict';
  function plainText(value){
    const paragraphs=value?.rich_text?.paragraphs||[];
    const rich=paragraphs.map(p=>(p.elements||[]).map(e=>
      e.text_element?.text||e.link_element?.text||'').join('')).join('\n');
    return rich||value?.text||(typeof value==='string'?value:'');
  }

  function atlasTableNodes(rawNode,textOf=plainText){
    const table=rawNode?.table;
    if(!Array.isArray(table?.cells))return [];
    const rows=new Map(),columns=new Set();
    for(const c of table.cells){
      const {row_index:r,col_index:k}=c;
      if(!Number.isInteger(r)||!Number.isInteger(k))continue;
      if(!rows.has(r))rows.set(r,new Map());
      columns.add(k);
      const text=String(textOf(c.text)||'').replace(/\r\n?/g,'\n')
        .replace(/https?:\/\/[^\s，。；）】]*/gi,'〔链接〕').trim();
      rows.get(r).set(k,{text,span:Math.max(1,Math.trunc(c.merge_info?.col_span)||1)});
    }
    const cols=[...columns].sort((a,b)=>a-b);
    const data=[...rows].sort(([a],[b])=>a-b)
      .map(([,row])=>cols.map((k,i)=>{
        const cell=row.get(k);
        const span=Math.min(cell?.span||1,cols.length-i);
        return span>1?{text:cell.text,span}:{text:cell?.text||''};
      })).filter(row=>row.some(c=>c.text));
    if(!data.length)return [];
    const first=data[0];
    const split=first.some((c,i)=>c.span>1&&data[1]?.slice(i,i+c.span).some(x=>x.text))
      &&!data[1]?.[0]?.text;
    const labels=first.map((c,i)=>split&&data[1][i].text||c.text);
    let y=0;
    return data.map((cells,i)=>{
      const header=i===0||i===1&&split;
      const label=header?(i===0?'表头':'子表头'):cells.find(c=>c.text).text;
      const text=cells.map(c=>c.text).filter(Boolean).join('\n');
      const note=header?text:cells.map((c,k)=>c.text&&k!==0&&labels[k]?
        labels[k]+'　'+c.text:c.text).filter(Boolean).join('\n');
      const lines=Math.max(...cells.map(c=>c.text.split('\n').length));
      const h=(header?10:5)+lines*19;
      const row={id:'n'+i,type:'table_row',label,text,note,cells,header,
        x:0,y,w:cols.length*150,h};
      y+=h;
      return row;
    });
  }

  function renderAtlasTable(g,nodes){
    const doc=g.ownerDocument;
    const fragment=doc.createDocumentFragment();
    function append(parent,name,attrs,text){
      const el=doc.createElementNS('http://www.w3.org/2000/svg',name);
      for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
      if(text!=null)el.textContent=text;
      parent.append(el);
      return el;
    }
    const ctx=doc.createElement('canvas').getContext('2d');
    const family=getComputedStyle(doc.body).fontFamily;
    const font=17;
    const widths=nodes[0].cells.map(()=>74);
    const measured=nodes.map(n=>n.cells.map(({text},k)=>{
      const weight=n.header||!k?600:400;
      ctx.font=weight+' '+font+'px '+family;
      const lines=text.split('\n');
      const width=Math.max(...lines.map(s=>ctx.measureText(s).width));
      if(!n.cells[k].span)widths[k]=Math.min(320,Math.max(widths[k],Math.ceil(width)+30));
      return {lines,weight};
    }));
    const stops=[0];
    for(const width of widths)stops.push(stops.at(-1)+width);
    const width=stops.at(-1);
    let y=0;
    for(const [i,n] of nodes.entries()){
      const h=n.h,top=i===0;
      const el=append(fragment,'g',{class:'map-node'+(top?' main-node':''),
        'data-node':n.id,role:'button',tabindex:0,'aria-label':n.label+'　'+n.note,
        transform:'translate(0 '+y+')'});
      n.v={x:width/2,y:y+h/2,width,height:h,font,el};
      append(el,'rect',{class:'map-outline',width,height:h,
        fill:top?'#254a34':n.header?'#d7e4bd':i%2?'#eff0dc':'#fffbed',
        stroke:top?'#254a34':'#a9b99a','stroke-width':.65});
      for(let k=0;k<n.cells.length;){
        const next=k+(n.cells[k].span||1);
        const left=stops[k],w=stops[next]-left;
        if(k)append(el,'path',{d:'M'+left+' 0v'+h,
          stroke:top?'#698064':'#bbc5a9','stroke-width':.65,'pointer-events':'none'});
        const {lines,weight}=measured[i][k];
        const centered=n.header||k===2||k===3;
        const x=centered?left+w/2:left+14;
        ctx.font=weight+' '+font+'px '+family;
        lines.forEach((line,j)=>{
          if(!line)return;
          const cy=h/2+font*.34+19*(j-(lines.length-1)/2);
          const attrs={x,y:cy,'text-anchor':centered?'middle':'start',
            'font-size':font,'font-weight':weight,
            fill:top?'#fff3c7':!k||n.header?'#254a34':'#283f2f'};
          // Keep long unbroken model names inside the column. The detail
          // panel always shows the complete, untruncated string.
          if(ctx.measureText(line).width>w-20){
            attrs.textLength=w-20;
            attrs.lengthAdjust='spacingAndGlyphs';
          }
          append(el,'text',attrs,line);
        });
        k=next;
      }
      y+=h;
    }
    g.replaceChildren(fragment);
    return {shown:nodes,extent:[0,0,width,y]};
  }
  const api={atlasTableNodes,renderAtlasTable};
  if(typeof window!=='undefined')Object.assign(window,api);
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();
