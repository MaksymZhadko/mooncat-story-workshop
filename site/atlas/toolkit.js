/* Shared, keyboard-friendly controls for the three Studio tools. */
(function(){
'use strict';
const views={},drafts=new Map(),F=window.AtlasFactors;
const icons={
 wiki:'M3 4h4v16H3zM9 4h4v16H9zM15 5l4-1 3 15-4 1zM3 8h4M9 15h4M17 14l4-1',
 social:'M12 20 4 12C-1 6 7 1 12 7c5-6 13-1 8 5zM4 12h5l2-3 2 6 2-3h5',
 world:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18z',
 energy:'M13 2 4 14h7l-1 8 10-13h-8z',
 progression:'m3 18 6-6 4 4 8-11M13 5h8v8',
 rules:'M3 4h18v16H3zM3 9h18M9 4v16M3 14h18',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',
 book:'M12 6C9 4 5 4 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 plus:'M12 4v16M4 12h16',arrow:'M4 12h16m-7-7 7 7-7 7',check:'m4 12 5 5L20 6',
 tune:'M3 7h5m4 0h9M3 17h10m4 0h4M8 4h4v6H8zM13 14h4v6h-4z'
};
const icon=k=>`<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`;
const num=(k,text,value,min=0,max=1e9,step='any')=>`<label>${esc(text)}<input required type="number" id="${k}" name="${k}" value="${value}" min="${min}" max="${max}" step="${step}"></label>`;
const field=(k,text,hint='',value='',max=100,attrs='')=>`<label>${esc(text)}<input id="${k}" name="${k}" placeholder="${esc(hint)}" value="${esc(value)}" maxlength="${max}" ${attrs}></label>`;
const options=(list,value)=>list.map(v=>{
 const [key,title]=Array.isArray(v)?v:[v,v];
 return `<option value="${esc(key)}" ${key===value?'selected':''}>${esc(title)}</option>`;
}).join('');
const select=(k,title,list,value)=>`<label>${esc(title)}<select id="${k}" name="${k}">${options(list,value)}</select></label>`;
const check=(k,title,on=false)=>`<label class="t-check"><input type="checkbox" name="${k}" ${on?'checked':''}>${esc(title)}</label>`;
const card=(title,body,tag='')=>`<section class="t-card"><div class="t-line"><h2>${title}</h2>${tag}</div>${body}</section>`;
const refs=(target,label='Rules')=>`<button type="button" data-sheet="${esc(target)}" class="t-link">${icon('book')}${esc(label)}</button>`;
const bar=(x,color='var(--tone)')=>`<div class="t-bar" aria-hidden="true"><i style="width:${Math.min(100,Math.max(0,x*100))}%;background:${color}"></i></div>`;
const pair=(k,v,cls='')=>`<div class="t-pair ${cls}"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`;
const hint=(s,warn=false)=>`<p class="t-hint ${warn?'t-warn':''}">${esc(s)}</p>`;
const ring=(n,label,value)=>`<div class="t-ring"><svg viewBox="0 0 124 124" aria-hidden="true"><circle cx="62" cy="62" r="52" stroke="var(--groove)"/><circle cx="62" cy="62" r="52" pathLength="100" stroke="var(--tone)" stroke-dasharray="${Math.max(0,Math.min(100,n*100))} 100" transform="rotate(-90 62 62)"/></svg><div><strong>${esc(value)}</strong><span>${esc(label)}</span></div></div>`;
const tests=rows=>`<ul class="t-tests">${rows.map(([title,ok])=>`<li class="${ok?'t-success':''}"><span>${ok?'✓':'○'}</span>${esc(title)}</li>`).join('')}</ul>`;
const scope=()=>[campaign()?.id||'sandbox',branch()?.id||''].join('/');
const actor=()=>campaign()?.character.name||campaign()?.title||'Sandbox';
const tabs=(key,title,info,panels,current,body)=>`<div id="studio-tool" class="tool tool-${key}" data-route="${key}" data-owner="${esc(scope())}">
 <header class="t-head"><div><div class="t-over">${icon(key)} ${key==='rules'?'Reference library':esc(actor())+(branch()?' &nbsp; / &nbsp; '+esc(branch().label):' &nbsp; / &nbsp; Preview')}</div>
 <h1>${title}</h1></div><div class="t-meta">${info}</div></header>
 ${panels.length?`<nav class="t-tabs" aria-label="${title} tools">${panels.map(([id,label])=>`<button type="button" data-section="${id}" aria-pressed="${current===id}">${label}</button>`).join('')}</nav>`:''}${body}</div>`;
function read(id){
 const f=$(id),v={};
 for(const e of f.elements){
  if(!e.name)continue;
  v[e.name]=e.type==='number'?(e.validity.valid&&e.value!==''?e.valueAsNumber:NaN):e.type==='checkbox'?e.checked:e.value.trim();
 }
 return v;
}
function assign(f,values){
 for(const [key,v] of Object.entries(values)){
  const el=f.elements.namedItem(key);
  if(!el)continue;
  if(el.type==='checkbox')el.checked=!!v;
  else if(el.type!=='file'&&(el.tagName!=='SELECT'||Array.from(el.options).some(o=>o.value===v)))el.value=v;
 }
}
function beforeRender(){
 const last=$('studio-tool');if(!last)return;
 if(last.dataset.owner!==scope()){drafts.clear();return}
 for(const f of last.querySelectorAll('form[data-draft]')){
  const values={};
  for(const el of f.elements)if(el.name)values[el.name]=el.type==='checkbox'?el.checked:el.value;
  drafts.set(f.id,values);
 }
}
let current='';
function summary(label,value){
 const aside=document.querySelector('#studio-tool .t-feature');
 if(!aside)return;
 let compact=$('tool-compact');
 if(!compact){
  compact=document.createElement('button');compact.id='tool-compact';compact.type='button';
  compact.addEventListener('click',()=>{
   const jump=aside.getBoundingClientRect().top>innerHeight*.6;
   (jump?aside:document.querySelector('#studio-tool .t-tabs')).scrollIntoView({block:'center'});
  });
  aside.closest('.t-cols').before(compact);
 }
 compact.innerHTML='<span>'+esc(label)+'</span><b>'+esc(value)+'</b><span>View ↕</span>';
}
function mount(){
 const next=scope();if(next!==current){drafts.clear();current=next}
 const tool=$('studio-tool');if(!tool)return;
 for(const f of tool.querySelectorAll('form[data-draft]'))if(drafts.has(f.id))assign(f,drafts.get(f.id));
 views[route]?.mount?.();
}
function switchTab(section){
 const ui=views[route];if(!ui)return;
 ui.section=section;render();window.scrollTo(0,0);
}
function handle(e){
 const target=e.target.closest('[data-section],[data-sheet],[data-tool]');
 if(!target||window.AtlasCloud&&!window.AtlasCloud.eligible())return;
 try{
  if(target.hasAttribute('data-sheet')){window.AtlasMatrix.open(target.dataset.sheet);return}
  if(target.dataset.section){switchTab(target.dataset.section);return}
  views[route]?.click?.(target.dataset.tool,target);
 }catch(err){toast(err.message)}
}
document.addEventListener('click',handle);
for(const type of ['input','change'])document.addEventListener(type,e=>{
 if(!e.target.closest('#studio-tool'))return;
 try{views[route]?.input?.(e.target,type)}catch(err){toast(err.message)}
});
document.addEventListener('submit',e=>{
 const f=e.target;if(!f.matches('form[data-calc]'))return;
 e.preventDefault();if(!f.reportValidity())return;
 try{views[route]?.submit?.(f)}catch(err){toast(err.message)}
});
window.AtlasUI={summary,views,drafts,F,icon,num,field,options,select,check,card,refs,bar,pair,hint,ring,tests,tabs,read,assign,scope,actor,beforeRender,mount,switchTab};
})();
