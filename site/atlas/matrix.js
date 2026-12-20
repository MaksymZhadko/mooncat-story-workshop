/* The public edition ships a small independent guide. Private cells come from the member page or a local import. */
(function(){
'use strict';
const UI=window.AtlasUI,{F,views,icon,select,check,options,hint,tabs}=UI,Calc=window.AtlasFormulas;
const W=window.AtlasWorldRules,M=window.AtlasTurnMatrix,V=window.AtlasLoad,N=window.AtlasSocial,K=window.AtlasWiki,studioSheets={...W.cached,...M.sheets,...V.sheets,...N.sheets,...K.sheets};
const groups={
 'Wiki & survival':Object.keys(K.sheets).join('|'),
 'Social life':Object.keys(N.sheets).join('|'),
 'Species, vessels & library':Object.keys(V.sheets).join('|'),
 'World turns':Object.keys(M.sheets).join('|'),
 'World sandbox':Object.keys(W.cached).join('|'),
 'Start here':'Start|Overview|Model Contract|Parameters|Genre Profiles|World Access',
 'Energy & elements':'Casting|Energy|Elements|EU Pools|Build Queue|Effect Budget|Energy Allocation|Extension Template',
 'Skills & growth':'Skill Registry|Trigger Engine|Trigger Ledger|XP Progression|XP Ledger|Professions|Training Study|Cultivation|Realm Paths',
 'Character & combat':'Body Mind Soul|Physical Mutation|Senses|Age Heritage|Medicine Survival|Equipment Loot|Combat Conditions|Status Stacking|Dungeons Quests',
 'Arts & crafting':'Martial Arts|Spirits Summons|Beasts Bonds|Priest Divine|Talismans|Arrays Formations|Necromancy|Chemistry Alchemy|Craft Research',
 'World & society':'World Systems|Politics|Funds Economy|Military|Domain Management|Social Bonds|Intrigue Revenge|Psyche Games|Law Freedom|Adult Family|Travel Ecology|War Logistics|NPC Factions',
 'Continuity':'Event Ledger|Event Records|Timeline Branches|Knowledge',
 'Indexes & sources':'Coverage Matrix|References|Balance Tests|Formula Index|Power Ontology|World Index|Menu Citation'
};
const aliases=Object.fromEntries(Object.entries(groups).flatMap(([group,names])=>names.split('|').map(s=>[s,group])));
const demo={
 'Casting':[
 ['Factor','Example A','Example B','Result','How to use it'],
 ['Source energy',60,40,'=B2+C2','Combine Qi and Mana. Add a verified auxiliary source in the lab.'],
 ['Control',100,.8,'=B3*C3','Input EU × fraction retained through control.'],
 ['Element',80,.9,'=B4*C4','Use 1 for a non-elemental construction.'],
 ['Mix',72,.9,'=B5*C5','Use 1 for a single source.'],
 ['Delivery',64.8,.95,'=B6*C6','Form and method apply their own retention before delivery.'],
 ['Aura upkeep',3,2,'=B7*C7','Sustained ticks × EU per tick. Casts have no ongoing cost.'],
 ['Available effect',null,null,'=MAX(0,D6-D7)','Reserve upkeep before dividing the remaining budget.']],
 'EU Pools':[['Resource','Opening','Recovered','Capacity','Reserved','Available'],...C.resources.map((k,i)=>[k,80,10,100,5,`=MAX(0,MIN(D${i+2},B${i+2}+C${i+2})-E${i+2})`])],
 'Build Queue':[['Check','What to review'],['Source access','Verify the world, actor and evidence before spending.'],['Method and form','Each retention factor is between 0 and 1.'],['Vessel','A repeated vessel name shares one capacity across the queue.'],['Mix','Check permission before combining sources.'],['Duration','Set upkeep and a whole number of ticks for an aura.'],['Commit','Only verified campaign balances pay for committed builds.']],
 'Effect Budget':[['Discipline','Example EU','Rule'],...C.disciplines.map(k=>[k,0,'Draw from one post-upkeep budget.']),['Total', '=SUM(B2:B11)','A split that exceeds delivery is blocked.']],
 'Skill Registry':[['Metric','Input A','Input B','Result','Method'],['Skill XP',20,5,'=B2+C2','Prior XP plus weighted practice.'],['Mastery',25,100,'=IFERROR(MIN(1,B3/C3),0)','Skill XP divided by the target.'],['Cooldown',10,3,'=MAX(0,B4-C4)','Duration minus elapsed time, in seconds.'],['Maintenance',2,5,'=B5*C5','Cost per tick × duration, before adjustments.']],
 'Trigger Ledger':[['Requirement','Reason'],['Evidence','Count only qualifying events for this ability.'],['Source','Identify the event and provide an anchor.'],['Access','Confirm actor access and the prerequisites.'],['Cooldown','Wait for any active cooldown to end.'],['Review','Have the GM review the evidence.'],['Uniqueness','Each event counts once per candidate on this branch.']],
 'XP Ledger':[['Event','Base','Challenge','Contribution','Novelty','Proposed XP'],['Practice example',100,1.5,.6,.8,'=B2*C2*D2*E2'],['Study example',50,1,.5,1,'=B3*C3*D3*E3']],
 'World Access':[['Gate','Question'],['World','Does the system exist in this setting?'],['Actor','Can this character use it?'],['Prerequisites','Is each requirement established?'],['Source','Where is access confirmed?']],
 'Combat Conditions':[['Skill','Active use','Passive effect'],['Strike','Attack with bonus damage','Improves attack'],['Ward','Temporary guard','Improves armor'],['Fury','Stronger at half health or less','Conditional attack bonus'],['Remedy','Restore health','Improves recovery during rest']]
};
const starter=Object.fromEntries(Object.entries(demo).map(([n,rows])=>[n,rows.map(row=>row.map(v=>typeof v==='string'&&v.startsWith('=')?{v:null,f:v}:{v,f:''}))]));
const initial=Calc.book(starter);
for(const [n,rows] of Object.entries(starter))rows.forEach((row,i)=>row.forEach((c,j)=>{if(c.f)c.v=initial.get(n,i,j)}));
let origin,data,book,list,groupsByName,formulaCount,group='',global=true,onlyFx=false,layout='reader',limit=12,facet=-1,filterValue='',matches=[],dialogRow;
const text=v=>v==null||v===''?'—':typeof v==='number'?fmt(v):String(v);
const current=()=>list.find(x=>x.name===sheet);
const reset=()=>{views.rules.section='reference';data=null;group='';sheet='';page=0;query='';facet=-1;filterValue='';onlyFx=showFormulas=false;global=true;layout='reader'};
function setup(){
 const source=Object.keys(rules).length?rules:starter;
 if(source!==origin||!data){
  origin=source;data={...source,...Object.fromEntries(Object.entries(studioSheets).filter(([k])=>!Object.hasOwn(source,k)))};book=Calc.book(data);list=F.index(data);
  formulaCount=list.reduce((a,s)=>a+s.total,0);
  groupsByName=new Map();
  for(const s of list){
   const g=Object.hasOwn(aliases,s.name)?aliases[s.name]:'Imported sheets';
   if(!groupsByName.has(g))groupsByName.set(g,[]);
   groupsByName.get(g).push(s);
  }
 }
 if(!current())sheet=list.some(s=>s.name==='Body Mind Soul')?'Body Mind Soul':list[0]?.name||'';
}
function clearFilters(){
 page=0;query='';onlyFx=false;facet=-1;filterValue='';
}
function open(name){
 views.rules.section='reference';
 setup();
 const target=list.find(s=>s.name===name)||list.find(s=>s.name===({'Trigger Engine':'Trigger Ledger','XP Progression':'XP Ledger','Event Records':'XP Ledger'})[name]);
 if(target){sheet=target.name;group='';clearFilters()}
 go('rules');if(!target)toast('This worksheet is outside the current reference. Import the full matrix or open the member edition.');
}
window.AtlasMatrix={open,reset,inspect(name,idx){
 closeDialog();open(name);
 if(current()?.name===name)showRow(current().entries[idx]);
}};
function sidebar(){
 const grouped=group?[[group,groupsByName.get(group)]]:[...groupsByName];
 return `<div class="mx-library"><div class="t-line"><h2>Worksheets</h2><span class="t-badge">${list.length}</span></div>
 ${select('mx-group','Category',[['','All categories'],...groupsByName.keys()],group)}
 <label class="mx-mobile">Worksheet<select id="sheet-select">${grouped.map(([n,ss])=>`<optgroup label="${esc(n)}">${options(ss.map(s=>s.name),sheet)}</optgroup>`).join('')}</select></label>
 <div class="mx-tree">${grouped.map(([n,ss])=>`<details ${group||ss.includes(current())?'open':''}><summary>${esc(n)} <small>${ss.length}</small></summary>
 ${ss.map(s=>`<button data-tool="choose" data-key="${esc(s.name)}" aria-pressed="${s.name===sheet}"><span>${esc(s.name)}</span><small>${Math.max(0,s.entries.length-s.header-1)}</small></button>`).join('')}</details>`).join('')}</div></div>`;
}
function facets(){
 const s=current();
 const candidates=s.labels.map((title,i)=>{
  const unique=new Set(s.entries.slice(s.header+1).map(r=>String(r.cells[i]?.v??'')).filter(v=>v&&v.length<90));
  return {title,unique,i};
 }).filter(x=>x.unique.size>=2&&x.unique.size<=50&&x.unique.size<s.entries.length-s.header-1);
 if(!candidates.length)return '';
 const selected=candidates.find(x=>x.i===facet);
 return `<label>Filter by<select id="mx-field">${options([['-1','Any field'],...candidates.map(x=>[String(x.i),x.title])],String(facet))}</select></label>
 ${selected?select('mx-value',selected.title,[['','All values'],...[...selected.unique].sort()],filterValue):''}`;
}
function sourceLine(){
 const guide=origin===starter;
 return `<div class="t-row mx-files">
 ${guide?'<a href="https://atlas-crossroads.diperegames.workers.dev/play#rules">Open all 108 sheets with GitHub ↗</a>':''}
 <button data-action="import-rules">Import JSON</button>
 <button data-tool="export">Export matrix</button><button data-action="go" data-id="wiki">Wiki library</button><button data-world="ledger">World turns</button>
 ${origin!==builtInMatrix&&!guide?'<button data-tool="restore">Use original reference</button>':''}
 ${$('workbook-data').textContent.trim()!=='null'?'<button data-action="workbook">Download Excel</button>':''}</div>`;
}
function view(){
 if(views.rules.section!=='reference')return window.AtlasCastUI.matrix(views.rules.section);
 setup();const badge=origin===starter?'Public starter':origin===builtInMatrix?'Member workbook':'Local import';
 return tabs('rules','Rules matrix',`<span>${badge}</span><span>${fmt(list.length)} sheets · ${fmt(formulaCount)} formulas</span>`,window.AtlasCastUI.panels,'reference',
 `<div class="mx-toolbar"><label class="mx-search">${icon('search')}<input type="search" id="rule-query" aria-label="Search rules" placeholder="Search a factor, source or formula…" value="${esc(query)}"></label>
 ${select('mx-scope','Search in',[['all','All worksheets'],['one','Selected sheet']],global?'all':'one')}
 <button data-tool="clear">Clear</button></div>
 ${sourceLine()}
 <div class="mx-layout">${sidebar()}<section class="mx-panel">
 <div class="t-line"><h2 id="mx-title">${esc(sheet)}</h2><div class="mx-mode">${['reader','table'].map(k=>`<button data-tool="layout" data-key="${k}" aria-pressed="${layout===k}">${k==='reader'?'Reader':'Table'}</button>`).join('')}</div></div>
 <div class="mx-controls"><label class="t-check"><input id="formula-toggle" type="checkbox" ${showFormulas?'checked':''}>Show formulas</label><label class="t-check"><input type="checkbox" id="mx-only" ${onlyFx?'checked':''}>Formula rows</label>
 <div id="mx-facets">${facets()}</div>${select('mx-size','Rows',['12','30','60'],String(limit))}</div>
 <div class="mx-scenario" id="mx-scenario"></div>
 <div class="t-line mx-count"><span id="rule-summary" role="status"></span><button class="t-link" data-tool="download-rows">Export results</button></div>
 <div id="mx-results"></div>
 <div class="t-line mx-pages"><button data-tool="prev" id="mx-prev">← Previous</button><span id="rule-page"></span><button data-tool="next" id="mx-next">Next →</button></div>
 ${hint('Search checks the original values, sheet names and formulas. Table view includes the original title and header rows. Try inputs in any data row. Scenario changes last until you reset or reload.')}</section></div>`);
}
function value(r,j){
 const c=r.cells[j];if(!c)return null;
 if(!book.size)return c.v;
 try{return book.get(r.name,r.i,j)}catch{return 'Unavailable'}
}
function cell(v){
 const t=text(v);
 return /^https:\/\/[^\s"<>]+$/.test(t)?`<a href="${esc(t)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>`:esc(t);
}
function shorten(s,n=165){s=text(s);return s.length>n?s.slice(0,n-1)+'…':s}
const marked=(r,j)=>book.edited(r.name,r.i,j)||book.size&&r.cells[j]?.f&&String(value(r,j)??'')!==String(r.cells[j].v??'');
const rowButton=(idx,label,tool='detail')=>`<button class="t-link" data-tool="${tool}" data-i="${idx}">${esc(label)}</button>`;
function line(r,idx,multi){
 const cells=r.cells,layout=Object.hasOwn(profiles,r.name)?profiles[r.name]:null;
 const main=layout?.[0]??0,aux=layout?.[1]??r.labels.findIndex(c=>/rule \/|input definitions|meaning|purpose|how to use|reason|interpretation/i.test(c));
 const title=value(r,main)||value(r,0)||'Row '+(r.i+1);
 const match=query&&cells.findIndex(c=>F.key((c.v??'')+' '+(c.f||'')).includes(F.key(query)));
 const pick=typeof match==='number'&&match>=0&&match!==main?match:aux;
 const detail=pick>=0&&r.cells[pick]?.f&&match===pick?r.cells[pick].f:pick>=0?value(r,pick):cells.map((c,i)=>i!==main&&c.v!==''&&c.v!=null&&!c.f?text(c.v):'').filter(Boolean).slice(0,4).join(' · ');
 const fx=cells.findIndex(c=>c.f),j=layout?.[2]??(fx>=0?fx:-1);
 const f=fx>=0?cells[fx].f:null;
 return `<article class="mx-rule"><div><div class="mx-key">${multi?esc(r.name)+' · ':''}ROW ${r.i+1}${r.count?' &nbsp; · &nbsp; ƒ '+r.count:''}</div>
 <h3>${rowButton(idx,shorten(title,130))}</h3>
 ${detail&&detail!==title?`<p>${esc(shorten(detail))}</p>`:''}
 ${showFormulas&&f?`<code>${esc(shorten(f,280))}</code>`:''}</div>
 <div class="mx-end">${j>=0?`<small>${esc(shorten(r.labels[j],36))}</small><b class="${marked(r,j)?'t-changed':''}">${esc(shorten(value(r,j),55))}</b>`:''}
 ${r.name===K.directory&&K.get(r.cells[0]?.v)?'<button type="button" class="t-link" data-wiki-read="'+esc(r.cells[0].v)+'">Read article ↗</button>':''}${r.name===V.index&&/^[a-z]+-\d{3}$/.test(r.cells[0]?.v)?'<button class="t-link" data-library="browse" data-group="'+esc(r.cells[0].v.split('-')[0])+'" data-query="'+esc(r.cells[0].v)+'">Find preset</button>':''}${rowButton(idx,'Details ↗')}</div></article>`;
}
const profiles={...Object.fromEntries(Object.keys(studioSheets).map(n=>[n,[0,3,1]])),[K.directory]:[2,3,1],[K.scenarios]:[0,1,2],[N.presetName]:[0,2,3],[N.sceneName]:[0,1,2],'Library index':[2,3,1],'Coverage Matrix':[3,7,4],'Power Ontology':[2,6,4],'World Index':[3,5,2],'Formula Index':[1,3,2],'References':[1,3,5],'Skill Registry':[0,5,4],'XP Ledger':[0,2,10],'Trigger Ledger':[1,2,11],'Build Queue':[0,8,25],'Effect Budget':[2,1,8],'World Access':[0,5,4],'Model Contract':[1,2,0],'Balance Tests':[0,5,3],'Event Records':[0,5,14]};
function table(rows,start,multi){
 const blocks=[];
 for(const [idx,r] of rows.entries()){
  if(blocks.at(-1)?.name!==r.name)blocks.push({name:r.name,labels:r.labels,rows:[]});
  blocks.at(-1).rows.push({r,idx:start+idx});
 }
 return blocks.map(({name,labels,rows},i)=>`${multi?`<h3>${esc(name)}</h3>`:''}<div class="mx-scroll" tabindex="0" role="region" aria-label="${esc(name)} table"><table ${i===0?'id="rules-table"':''}><thead><tr><th>Row</th>${labels.map((s,j)=>`<th><small>${F.column(j)}</small>${esc(shorten(s,60))}</th>`).join('')}</tr></thead><tbody>${rows.map(({r,idx})=>`<tr><td>${rowButton(idx,String(r.i+1)+' ↗')}</td>${r.cells.map((c,j)=>`<td class="${marked(r,j)?'t-changed':''}">${showFormulas&&c.f?`<code>${esc(c.f)}</code>`:cell(value(r,j))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`).join('');
}
function draw(){
 const multi=!!query.trim()&&global;
 $('mx-facets').hidden=multi;
 $('mx-title').textContent=multi?'All matching worksheets':sheet;
 matches=F.find(list,{sheet:multi?'':sheet,query,formula:onlyFx,field:multi?-1:facet,value:filterValue,includeHeader:layout==='table'});
 const pages=Math.max(1,Math.ceil(matches.length/limit));page=Math.max(0,Math.min(page,pages-1));
 const start=page*limit,rows=matches.slice(start,start+limit);
 $('rule-summary').textContent=fmt(matches.length)+' rows · '+(multi?new Set(matches.map(r=>r.name)).size+' sheets':fmt(current().total)+' formulas in sheet');
 $('mx-scenario').innerHTML=book.size?`<b>What-if · ${book.size} edited cells</b><button class="t-link" data-tool="changes">Review changes</button><button class="t-link" data-tool="undo">Reset all</button>`:
 `<span>${current().total?'Open a row to test different inputs.':'Open a row to read every field.'}</span>${multi?'':('<button class="t-link" data-tool="about">Sheet info</button>')}`;
 if(Object.hasOwn(M.sheets,sheet)&&!multi)$('mx-scenario').innerHTML+='<button class="t-link" data-world="ledger">View my turn analysis ↗</button>';
 if(!multi&&[V.species,V.vessel].includes(sheet))$('mx-scenario').innerHTML+='<button class="t-link" data-library="limits">Open species & vessels ↗</button>';
 if(!multi&&sheet===V.index)$('mx-scenario').innerHTML+='<button class="t-link" data-library="browse">Browse presets ↗</button>';
 if(!multi&&Object.hasOwn(K.sheets,sheet))$('mx-scenario').innerHTML+='<button class="t-link" data-wiki-read="'+(sheet.startsWith('Survival')?'survival-01':sheet===K.rules.growth.name?'candidate-01':sheet===K.rules.care.name?'herb-01':sheet===K.directory?'':'skill-01')+'">Open Wiki ↗</button>';
 if(!multi&&Object.hasOwn(N.sheets,sheet))$('mx-scenario').innerHTML+='<button class="t-link" data-action="go" data-id="social">Open Social life ↗</button>';
 const tool=Object.keys(W.models).find(k=>W.models[k].sheet===sheet);
 if(tool&&!multi)$('mx-scenario').innerHTML+='<button class="t-link" data-world="'+tool+'">Open '+esc(W.models[tool].label)+' ↗</button>';
 $('mx-results').innerHTML=!rows.length?hint('No matching rows. Clear the filters or search all worksheets.'):layout==='reader'?rows.map((r,i)=>line(r,start+i,multi)).join(''):table(rows,start,multi);
 $('rule-page').textContent=`${page+1} / ${pages}`;$('mx-prev').disabled=!page;$('mx-next').disabled=page>=pages-1;
}
function showRow(r,edit=false){
 if(!r)return;
 dialogRow=r;
 const section=list.find(s=>s.name===r.name);
 const changeable=section.header<r.i&&r.cells.some(c=>!c.f);
 const jump=r.name==='Formula Index'?[r.cells[1]?.v,r.cells[2]?.v]:null;
 const other=jump&&list.find(s=>s.name===jump[0]);
 const tools=`<div class="t-row">${changeable?`<button type="button" data-tool="edit" class="primary">Try inputs</button>`:''}<button type="button" data-tool="locate">Show in sheet</button>${other?'<button data-tool="linked" type="button">Open formula cell</button>':''}</div>`;
 const fields=r.cells.map((c,j)=>{
  const v=value(r,j),addr=F.column(j)+(r.i+1),before=c.v;
  return `<div class="mx-cell"><div class="mx-key">${addr} · ${esc(r.labels[j])}</div>
   ${edit&&!c.f?`<label><span class="sr-only">${addr}</span><input name="field${j}" value="${esc(book.edited(r.name,r.i,j)?v??'':before??'')}" maxlength="20000" autocomplete="off" placeholder="Blank"></label>`:`<div class="${marked(r,j)?'t-changed':''}">${cell(v)}</div>`}
   ${marked(r,j)?`<small>Original · ${esc(text(before))}</small>`:''}${c.f?`<code>${esc(c.f)}</code>`:''}</div>`;
 }).join('');
 openDialog(r.name+' · row '+(r.i+1),`<div class="tool tool-rules">${edit?`<form id="mx-edit" data-calc>${hint('Edit inputs for a temporary scenario. Linked results recalculate when you apply.')}${fields}<div class="t-row"><button class="primary">Apply scenario</button><button type="button" data-tool="cancel">Cancel</button></div></form>`:tools+fields}</div>`);
 $('dialog').scrollTop=0;
}
function applyInputs(f){
 const r=dialogRow;
 for(const [k,v] of new FormData(f)){
  const j=Number(k.slice(5)),c=r.cells[j];
  if(!c||c.f)continue;
  if(String(c.v??'')===v)book.set(r.name,r.i,j,Calc.input(c.v));
  else book.set(r.name,r.i,j,Calc.input(v));
 }
 draw();showRow(r);
}
function snapshot(){
 if(!book.size)return data;
 const copy=structuredClone(data);
 for(const s of list)for(const r of s.entries)r.cells.forEach((c,j)=>{
  if(c.f||book.edited(s.name,r.i,j))copy[s.name][r.i][j].v=book.get(s.name,r.i,j);
 });
 return C.rules(copy);
}
const ui=views.rules={section:'reference',mount(){if(this.section==='reference')draw();else if(this.section==='catalog')window.AtlasCastUI.search();else if(this.section==='data')window.AtlasCastUI.dataTable()},submit(f){if(f.id==='mx-edit')applyInputs(f)},
 input(el,type){
  if(this.section!=='reference'){
   if(this.section==='data'&&((el.id==='gm-data-filter'&&type==='input')||(el.id==='gm-data-sheet'&&type==='change')))window.AtlasCastUI.dataTable();
   if(this.section==='catalog'&&['catalog-query','catalog-genre','catalog-format'].includes(el.id))window.AtlasCastUI.search();
   return;
  }
  if(el.id==='rule-query'&&type==='input'){query=el.value;page=0;draw();return}
  if(type!=='change')return;
  switch(el.id){
   case 'mx-group':group=el.value;if(group)sheet=groupsByName.get(group)[0].name;clearFilters();render();return;
   case 'sheet-select':sheet=el.value;clearFilters();render();return;
   case 'mx-scope':global=el.value==='all';break;
   case 'formula-toggle':showFormulas=el.checked;draw();return;
   case 'mx-only':onlyFx=el.checked;break;
   case 'mx-size':limit=Number(el.value);break;
   case 'mx-field':facet=Number(el.value);filterValue='';$('mx-facets').innerHTML=facets();break;
   case 'mx-value':filterValue=el.value;break;
   default:return;
  }
  page=0;draw();
 },
 click(a,btn){
  if(a==='choose'){sheet=btn.dataset.key;clearFilters();render();return}
  if(a==='layout'){layout=btn.dataset.key;page=0;render();return}
  if(a==='clear'){clearFilters();render();return}
  if(a==='next'||a==='prev'){page+=a==='next'?1:-1;draw();$('mx-title').scrollIntoView({block:'start'});return}
  if(a==='detail')showRow(matches[Number(btn.dataset.i)]);
  if(a==='edit'||a==='cancel')showRow(dialogRow,a==='edit');
  if(a==='linked'){
   const linked=list.find(s=>s.name===dialogRow.cells[1].v);
   const [i]=Calc.coords(dialogRow.cells[2].v);showRow(linked.entries[i]);return;
  }
  if(a==='locate'){
   closeDialog();group='';sheet=dialogRow.name;clearFilters();layout='table';page=Math.floor(dialogRow.i/limit);render();
   const tr=document.querySelectorAll('#rules-table tbody tr')[dialogRow.i%limit];if(tr){tr.classList.add('mx-focus');tr.scrollIntoView({block:'center'})}
  }
  if(a==='about'){
   const s=current();openDialog(s.name,`<div class="tool tool-rules"><p>${s.width} columns · ${s.entries.length} original rows · ${s.total} formulas</p>${s.entries.slice(0,s.header+1).map((r,i)=>`<div class="mx-cell">${rowButton(i,'Row '+(i+1),'info-row')} ${esc(r.cells.map(c=>c.v).filter(Boolean).join(' · '))}</div>`).join('')}</div>`);
  }
  if(a==='info-row')showRow(current().entries[Number(btn.dataset.i)]);
  if(a==='undo'&&confirm('Reset all scenario inputs to the original worksheet values?')){book.reset();draw()}
  if(a==='changes'){
   const changed=list.flatMap(s=>s.entries.filter(r=>r.cells.some((c,j)=>book.edited(r.name,r.i,j))));
   openDialog('Edited rows','<div class="tool tool-rules">'+changed.map(r=>`<p><button data-tool="changed" data-key="${esc(r.name)}" data-i="${r.i}">${esc(r.name)} · Row ${r.i+1}</button></p>`).join('')+'</div>');
  }
  if(a==='changed')showRow(list.find(s=>s.name===btn.dataset.key).entries[Number(btn.dataset.i)]);
  if(a==='export')download(book.size?'ATLAS_Scenario.json':'ATLAS_Rules_Data.json',JSON.stringify(snapshot()));
  if(a==='download-rows')download('ATLAS_Results.json',JSON.stringify(matches.map(r=>({sheet:r.name,row:r.i+1,fields:r.cells.map((c,j)=>({address:F.column(j)+(r.i+1),label:r.labels[j],value:value(r,j),formula:c.f||''}))})),null,2));
  if(a==='restore'&&confirm('Remove this local matrix import and its temporary edits? Export first if you need them.')){
   localStorage.removeItem(RULEKEY);rules=builtInMatrix;reset();render();
  }
 }};
window.moonMatrix=function(rows){
 const first=Object.keys(rows)[0];
 if(Object.keys(rows).some(n=>!studioSheets[n])){
 if(book?.size)throw Error('Export and reset your what-if edits before adding a volume.');
 for(const [name,table] of Object.entries(rows)){
 if(Object.hasOwn(rules,name))throw Error('This sheet name is already used in the imported workbook.');
 aliases[name]=name.startsWith('KB ')?'Kurobane':'GM playbook';
 studioSheets[name]=table.map(row=>row.map(v=>typeof v==='string'&&/^=(MAX|[A-Z][0-9]|\()/.test(v)?{v:null,f:v}:{v:v??'',f:''}));
 }
 const initialBook=Calc.book(studioSheets);
 for(const name of Object.keys(rows))studioSheets[name].forEach((r,i)=>r.forEach((c,j)=>{if(c.f)c.v=initialBook.get(name,i,j)}));
 data=null;
 }
 closeDialog();open(first);
};
window.rulesView=view;
})();
