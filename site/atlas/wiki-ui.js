/* Read-only reference by default. Pins belong to one campaign branch. */
(function(){
'use strict';
const K=window.AtlasWiki,U=window.AtlasUI,T=window.AtlasSkillActions;
const {card,hint,select,field,num,refs,pair,bar,icon,read}=U;
const sources=window.AtlasWikiSources.build(window.CrossroadsLibrary.stories,builtInMatrix);
const books=new Map(sources.books.map(b=>[b.id,b])),concepts=new Map(sources.concepts.map(c=>[c.id,c]));
const bookCount=sources.books.filter(b=>b.kind==='Book').length;
const tabs=[['browse','Field guide'],['sources','Books & genres'],['survival','Survival sandbox'],['pins','Pinned']];
const btn=(op,label,id='',css='')=>`<button type="button" class="${css}" data-tool="${op}" data-item="${esc(id)}">${esc(label)}</button>`;
const row=(...body)=>'<div class="t-row">'+body.join('')+'</div>';
const grid=(...body)=>'<div class="t-grid">'+body.join('')+'</div>';
const chip=s=>'<span class="t-badge">'+esc(s)+'</span>';
const arrow='<span aria-hidden="true">↗</span>';
const back=(txt='Back to results')=>btn('wk-back','← '+txt,'','t-link');
const value=x=>typeof x==='number'?fmt(x):String(x);
const pageLength=12;
const emblems=[
 'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z M3 3l3 3m12 12 3 3M3 21l3-3M18 6l3-3',
 'M3 5q5-2 9 2 4-4 9-2v15q-5-2-9 1-4-3-9-1zM12 7v14M6 9l3 1m-3 3 3 1m6-4 3-1m-3 5 3-1',
 'M4 21C4 10 15 16 19 3M7 17C-1 7 14 4 21 3c-1 11-2 19-14 14M10 14l-1-4m3 2 4 1',
 'M2 19l7-13 6 13H2zm10-7 4-7 6 14h-7M6 12l3 1 2-2M14 8l3 2 1-1'
];
const emblem=i=>`<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><path d="${emblems[i]}"/></svg>`;
let ordering='rank',owner,section,q,k,page,sourceQuery,kind,genre,bookPage,conceptPage,source,selected,setting,draft,note,trail;
function reset(){
 owner=U.scope();section='browse';q=k=sourceQuery=genre=source=selected=note='';kind=bookCount?'Book':'Story';page=bookPage=conceptPage=setting=0;
 trail=[];draft=null;
}
function ensure(){if(owner!==U.scope())reset()}
function change(){render();window.scrollTo(0,0)}
function openArticle(id,i=0,pin=null){
 const a=K.get(id);if(!a||!K.contexts[i])throw Error('This article is unavailable.');
 selected=id;setting=i;draft=pin?{...pin.values}:K.initial(a,i);note=pin?.note||'';
}
function openTopic(key=''){
 section='browse';k=key;selected=q='';page=0;trail=[];change();
}
function search(term=''){
 ensure();section='browse';selected=k='';page=0;q=term.slice(0,100);trail=[];go('wiki');
}
window.AtlasWikiUI={search,reset};
document.addEventListener('click',ev=>{
 const target=ev.target.closest('[data-wiki-read]');
 if(!target||memberPage&&!window.AtlasCloud?.eligible())return;
 ensure();const id=target.dataset.wikiRead;
 if(!id)return search();
 if(!K.get(id))return;
 section='browse';q='';k=K.get(id).k;page=0;trail=[];openArticle(id);closeDialog();go('wiki');
});
function pagination(total,pos,op,size=pageLength){
 const pages=Math.ceil(total/size);if(pages<2)return '';
 return `<div class="wk-pages">${pos?btn(op,'← Previous',pos-1,'small'):'<span></span>'}<small>${pos+1} / ${pages}</small>${pos+1<pages?btn(op,'Next →',pos+1,'small'):'<span></span>'}</div>`;
}
function directory(){
 return `<div class="wk-directory">${K.groups.map((g,i)=>`<section class="wk-group wk-${i}"><header>${emblem(i)}<h2>${esc(g.name)}</h2></header><div class="wk-topics">${g.keys.map(key=>{
  const entries=K.articles.filter(a=>a.k===key);
  return `<button type="button" data-tool="wk-topic" data-item="${key}"><span><b>${esc(K.names[key])}</b><small>${esc(entries[0].title)} · ${esc(entries[1].title)}</small></span><span>${entries.length} ›</span></button>`;
 }).join('')}</div></section>`).join('')}</div>`;
}
function articleButton(a){
 return `<button type="button" data-tool="wk-read" data-item="${a.id}" class="wk-entry wk-${a.index}"><small>${esc(K.names[a.k])} ${arrow}</small><b>${esc(a.title)}</b><span>${esc(a.brief)}</span></button>`;
}
function results(){
 if(!k&&!q.trim())return directory();
 const hits=K.find(q,k)
 if(ordering!=='rank')hits.sort((a,b)=>(ordering==='topic'?K.names[a.k].localeCompare(K.names[b.k]):0)||a.title.localeCompare(b.title,'en',{numeric:true}))
 const subset=hits.slice(page*pageLength,(page+1)*pageLength);
 return `<div class="t-line"><h2>${esc(K.names[k]||'All topics')} · ${hits.length}</h2>${btn('wk-clear','Clear filters','','t-link')}</div>`+
 (hits.length?`<div class="wk-hits">${subset.map(articleButton).join('')}</div>`+pagination(hits.length,page,'wk-page'):hint('No matching articles. Try a single word, search all topics, or check the book index.'))+
 (q?row(btn('wk-books','Search books & genres for “'+q+'”')):'');
}
function browse(){
 return `<div class="wk-search">${field('wk-query','Search the guide','Try mana, poison, shadow or recovery',q)}${select('wk-topic','Topic',[['','All 23 topics'],...Object.entries(K.names)],k)}${select('wk-order','Sort articles',[['rank','Relevance'],['title','Name A–Z'],['topic','Topic']],ordering)}${refs(K.directory,'Matrix index')}</div>
 <div id="wk-results" class="wk-stack">${results()}</div>`;
}
function sourceList(){
 const r=sources.search(sourceQuery,genre,kind),hits=r.books.slice(bookPage*10,bookPage*10+10),ranked=r.concepts.slice(conceptPage*10,conceptPage*10+10);
 return `<div class="wk-source-grid"><section class="t-card"><div class="t-line"><h2>${kind==='Story'?'Stories':kind==='Book'?'Book references':'All titles'}</h2>${chip(r.books.length+' matches')}</div>
 <div class="wk-list">${hits.map(b=>`<button type="button" data-tool="wk-source" data-item="${esc(b.id)}"><span><b>${esc(b.title)}</b><small>${esc(b.genre)} · ${esc(b.code)} · ${b.links.length} links</small></span>${arrow}</button>`).join('')||hint('No titles found.')}</div>${pagination(r.books.length,bookPage,'wk-book-page',10)}</section>
 <section class="t-card"><div class="t-line"><h2>Most linked concepts</h2>${chip(r.concepts.length+' concepts')}</div>${hint('Each title counts once per concept. Rankings describe the selected ATLAS references.')}
 <div class="wk-list">${ranked.map((c,i)=>`<button type="button" data-tool="wk-source" data-item="${esc(c.id)}"><small>${conceptPage*10+i+1}</small><span><b>${esc(c.title)}</b>${bar(c.count/Math.max(1,r.concepts[0].count))}</span><strong>${c.count}</strong></button>`).join('')||hint('No explicit concept links in these results.')}</div>
 ${pagination(r.concepts.length,conceptPage,'wk-concept-page',10)}</section></div>`;
}
function sourceBrowser(){
 const choices=[['Story','ATLAS stories']];
 if(bookCount)choices.unshift(['','All titles'],['Book','Book references']);
 const genres=Array.from(new Set(sources.books.filter(b=>!kind||b.kind===kind).map(b=>b.genre))).sort();
 return `<div class="wk-search wk-sources">${field('wk-title','Search titles, powers or codes','Try a title or a power',sourceQuery)}${select('wk-kind','Collection',choices,kind)}${select('wk-genre','Genre',[['','All genres'],...genres],genre)}</div>
 ${bookCount?'':'<p>Explore 18 original stories here. <a href="https://atlas-crossroads.diperegames.workers.dev/play#wiki">Open the 200-book member index ↗</a></p>'}
 <div id="wk-source-results">${sourceList()}</div>`;
}
const sourceLink=(id,label)=>btn('wk-source',label||concepts.get(id)?.title||books.get(id)?.title||id,id,'small');
// Suggestions are lexical or broad category matches. Only explicit source links count above.
function suggestions(text,family){
 const skip=new Set(['with','from','that','form','into','this','skill','magic','energy','power','system','other','world','over','body','using','their','after','will','when','than','uses']);
 const words=Array.from(new Set(text.toLowerCase().match(/[a-z]{3,}/g)||[])).filter(w=>!skip.has(w));
 const fallback=({QI:'realm',MAG:'energy',MIR:'blessing',DIV:'blessing',ELM:'construction',SKL:'skill',RULE:'candidate',FORM:'construction',LIFE:'healing',SPEC:'species'})[family];
 return K.articles.map(a=>({a,score:words.reduce((n,w)=>n+(a.title.toLowerCase().includes(w)?5:a.tags.toLowerCase().includes(w)?3:a.search.includes(w)?1:0),a.k===fallback?1:0)}))
  .filter(x=>x.score).sort((a,b)=>b.score-a.score).slice(0,3).map(x=>articleButton(x.a)).join('');
}
function detailSource(){
 const b=books.get(source),c=concepts.get(source);
 const list=b?b.links:c.books;
 const matching=c&&sources.search(sourceQuery,genre,kind).concepts.find(x=>x.id===c.id);
 const related=suggestions(b?b.genre+' '+b.topics:c.title,c?.family);
 return `<div class="wk-stack">${row(back(trail.length?'Previous reference':'Book index'))}
 <section class="t-card"><h2>${esc((b||c).title)}</h2>${b?row(chip(b.kind),chip(b.genre),chip(b.code))+hint(b.summary||'Reference only.')+
 (b.kind==='Story'?row(btn('wk-story','Preview in story builder',b.code)):hint('Project index note. Scope and linked powers have not been independently verified against the work.')):
 row(chip(c.id),chip(c.family||'Story concept'))+hint(c.meaning||'Linked story topic.')+(c.cost?pair('Cost or counter',c.cost):'')+(matching?hint(matching.count+' matching titles in your current filter.'):'')}
 <h2>${b?'Linked concepts':'All linked titles'} · ${list.length}</h2>${row(...list.map(id=>sourceLink(id)))}
 ${list.length?'':hint(b?.topics||'No direct links in this index.')}</section>
 ${related?'<h2>Related gameplay examples</h2>'+hint('Suggested by keyword or family. Ratings are original ATLAS examples.')+'<div class="wk-hits">'+related+'</div>':''}</div>`;
}
const rulesText={
 cast:'Multiply the input by control, form, element, method and delivery. A single pool skips mixing. Open the laboratory for auras, multiple pools and effect splits.',
 load:'The lower of species throughput and vessel capacity sets the ceiling. Occupied and reserved EU reduce the space available.',
 growth:'Sample events show progress toward a threshold. The trigger tool requires your own evidence, access and review before recording a candidate.',
 care:'Effect points per turn = power × stacks × (1 − loss / 100). These are fictional game ratings. World studio has separate item, HP and duration rules.',
 world:'The same calculations run in World studio. Open the draft to edit all details or connect it to your campaign.',
 survival:'All meters run from 0 to 100. Food and water tokens apply to the entire party. Active hours and extra rest both use supplies. The sandbox leaves campaign time and inventory unchanged.'
};
const labels={cast:'Open in Energy laboratory',load:'Open species & vessels',growth:'Draft a trigger',world:'Open in World studio',care:'Open in World studio'};
function facts(a){
 const d=a.defaults,w=d.world||{};
 const list=a.family==='cast'?[['Source',d.pool],['Vessel',d.vessel],['Construction',[d.element,d.form,d.method].join(' · ')],['Destination',d.destination]]:
  a.family==='growth'?[['Trigger',d.triggerKind]]:a.family==='load'?[['Species',d.lineage||'Human'],['Vessel',d.vessel||'Core']]:
  Object.entries({habitat:'Habitat',tell:'Sign',counter:'Counter',loot:'Loot',path:'Evolution',feature:'Behavior',appearance:'Appearance',season:'Season',failure:'Weakness',stage:'Stage',next:'Next stage',law:'Trial',risk:'Risk',deity:'Patron',rite:'Rite',build:'Body'}).filter(([id])=>w[id]).map(([id,title])=>[title,w[id]]);
 return list.length?'<div class="wk-facts">'+list.map(([title,v])=>pair(title,v)).join('')+'</div>':'';
}
function seeAlso(a){
 const w=a.defaults.world||{};
 const direct=[w.next,w.counter,w.appearance?.replace('A seal bears the sign of ',''),w.habitat?.replace('A patch of ','')].map(title=>K.articles.find(x=>x.title===title)).filter(Boolean);
 if(a.k==='herb'||a.k==='cure')direct.push(...K.articles.filter(x=>x.defaults.world?.counter===a.title||x.defaults.world?.habitat==='A patch of '+a.title));
 return row(...direct.map(x=>btn('wk-related',x.title+' ↗',x.id,'small')),...K.related[a.k].split(' ').map(id=>btn('wk-topic',K.names[id],id,'small')));
}
function scaleForm(a){
 const list=K.fields(a);
 function renderFields(fields){return `<div class="t-grid">${fields.map(([id,label,min,max,step])=>num('wk-'+id,label,Number.isFinite(draft[id])?draft[id]:'',min,max,step)).join('')}</div>`}
 if(a.family==='survival')return [['Route & supplies',0,6],['Conditions',6,10],['Starting meters',10,13]].map(([title,start,end])=>`<h3>${title}</h3>${renderFields(list.slice(start,end))}`).join('');
 return renderFields(list);
}
function article(){
 const a=K.get(selected),pinned=branch()?.wikiPins?.some(x=>x.id===selected&&x.setting===setting);
 const sample=select('wk-setting','Scenario',K.contexts.map(x=>[String(x.i),x.title]),String(setting));
 const scenario=select('wk-entry',K.names[a.k],K.find('',a.k).map(x=>[x.id,x.title]),a.id);
 return `<div class="wk-stack">
 ${row(back(section==='pins'?'Pinned scenarios':section==='sources'?'References':K.names[a.k]),chip(K.names[a.k]),'<small>'+esc(a.id)+'</small>')}
 <div class="t-cols wk-article"><div>
 <section class="t-card wk-intro wk-${a.index}"><div class="t-line"><h2>${esc(a.title)}</h2>${emblem(a.index)}</div><p>${esc(a.brief)}</p>
 <div class="wk-tip">${esc(a.use)}</div>${facts(a)}
 ${grid(scenario,sample)}${hint(K.contexts[setting].brief)}</section>
 ${card('Sandbox',hint(rulesText[a.family])+`<form id="wk-values" data-calc data-key="${esc(branch()?T.guard():'')}">${scaleForm(a)}</form>`+row(...K.links(a).map(n=>refs(n,n.split(' · ').at(-1)))),btn('wk-reset','Reset inputs','','t-link'))}
 ${card('See also',seeAlso(a))}
 </div>
 <aside><section class="t-card t-feature"><div class="t-line"><h2>Live forecast</h2>${chip('Preview')}</div><div id="wk-output" role="status"></div>
 ${labels[a.family]?btn('wk-use',labels[a.family],'','primary t-full'):btn('wk-leg','Carry results to the next leg','','primary t-full')}
 ${['skill','passive','manual'].includes(a.k)&&branch()?.game?btn('wk-learn','Draft in skill book','','t-full'):''}
 ${a.family==='care'?hint(({ailment:'Afflictions use ten minutes per turn, capped at 100 starting severity. Resistance transfers as a fraction.',herb:'The herb draft uses loss for yield, power for value and stacks for regrowth. A cure requires separate GM review.',actor:'The actor draft carries the example constitution. Set attributes separately.',myth:'A blessing opens as a belief. Support and opposition use the current ratings.'})[K.worlds[a.k]]):''}
 </section>
 ${card('Keep this scenario',(branch()?field('wk-note','Timeline note','A plan or question for the GM',note,500)+row(btn('wk-pin',pinned?'Update pin':'Pin to timeline'),pinned?btn('wk-unpin','Unpin'):'')+hint(branch().label+' · Reference only. No turns or rewards.'):hint('Open a campaign to pin notes and values to one timeline.')+row('<button data-action="go" data-id="library">My campaigns</button>'))+row(btn('wk-export','Export scenario JSON','','t-link')))}
 </aside></div></div>`;
}
function current(){
 const a=K.get(selected),values=read('wk-values');
 const d=Object.fromEntries(K.fields(a).map(([key])=>[key,values['wk-'+key]]));
 draft=d;return K.evaluate(a,d);
}
function refresh(){
 const target=$('wk-output');if(!target)return;
 const actions=document.querySelectorAll('#studio-tool [data-tool="wk-use"],#studio-tool [data-tool="wk-leg"],#studio-tool [data-tool="wk-pin"],#studio-tool [data-tool="wk-export"]');
 try{
  const r=current(),a=K.get(selected);
  for(const el of actions)el.disabled=el.dataset.tool==='wk-use'&&!!r.blocked||el.dataset.tool==='wk-leg'&&r.recovery?.alert===3;
  const base=K.evaluate(a,K.initial(a,setting));
  target.innerHTML=`<div class="wk-verdict ${r.blocked||r.recovery?.alert>=2||['Unavailable','Overload'].includes(r.verdict)?'wk-danger':''}">${esc(r.verdict)}</div>`+
   r.rows.map(([title,x,unit],i)=>{
    const y=base.rows[i][1],change=typeof x==='number'&&Math.abs(x-y)>.00001;
    return pair(title,value(x)+(unit?' '+unit:''))+
     (unit==='/100'||unit==='%'?bar(x/100):'')+(change?'<small class="wk-before">Starting value '+esc(value(y))+'</small>':'');
   }).join('');
  U.summary('Forecast',r.verdict);
 }catch(err){target.innerHTML=hint(err.message,true);for(const el of actions)el.disabled=true;U.summary('Forecast','Check inputs')}
}
function pins(){
 const entries=branch()?.wikiPins||[];
 if(!branch())return card('Your timeline pins',hint('Select a campaign or create a new one. A pin saves an example and your note on one timeline.')+row('<button data-action="go" data-id="library">Open campaigns</button>','<button data-action="new">New story</button>'));
 return card('Pinned to '+esc(branch().label),hint('These saved scenarios stay with this timeline. Each topic can hold a separate pin for each setting.')+
 (entries.length?'<div class="wk-list">'+entries.map((x,i)=>`<button type="button" data-tool="wk-load" data-item="${i}"><span><b>${esc(K.get(x.id)?.title||x.id)} · ${esc(K.contexts[x.setting].title)}</b><small>${esc(x.note||x.id)}</small></span>${arrow}</button>`).join('')+'</div>':hint('Open an article and choose Pin to timeline.'))+row(btn('wk-clear','Browse topics')));
}
function save(remove){
 if(!branch()||$('wk-values').dataset.key!==T.guard())throw Error('Reopen this timeline before saving.');
 const item={id:selected,setting,note,values:{...draft}};
 if(updateBranch(b=>{
  const list=b.wikiPins??=[],i=list.findIndex(x=>x.id===selected&&x.setting===setting);
  if(remove){if(i>=0)list.splice(i,1)}
  else if(i>=0)list[i]=item;else list.push(item);
 })){toast(remove?'Pin removed.':'Saved to '+branch().label+'.');if(remove&&section==='pins'){selected='';change()}}
}
function send(a,r){
 if(r.blocked)throw Error('Lower the request or increase the capacity first.');
 if(a.family==='cast'){
  go('energy');window.AtlasEnergy.loadBuild(r.model);
 }else if(a.family==='load')window.AtlasLibraryUI.limits(r.model);
 else if(a.family==='growth'){
  U.drafts.delete('trigger-form');U.views.progression.section='triggers';go('progression');
  U.assign($('trigger-form'),{name:a.title,threshold:draft.threshold,triggerKind:a.defaults.triggerKind,evidence:0});
  U.views.progression.mount();
 }else window.AtlasWorldUI.preset(K.worlds[a.k],r.model,'Wiki · '+a.id+' · '+K.contexts[setting].title);
 toast(a.family==='growth'?'Draft ready. Add verified events to continue.':'Draft opened. Review before saving.');
}
const ui=U.views.wiki={
 get section(){return section},
 set section(tab){
  section=tab;selected=source='';trail=[];
  if(tab==='survival')openArticle('survival-01');
 },
 mount(){refresh()},
 input(el,type){
  if(el.id==='wk-note'){note=el.value.trim();return}
  if(el.form?.id==='wk-values'){refresh();return}
  if(el.id==='wk-query'){q=el.value;page=0;$('wk-results').innerHTML=results();return}
  if(el.id==='wk-title'){sourceQuery=el.value;bookPage=conceptPage=0;$('wk-source-results').innerHTML=sourceList();return}
  if(type!=='change')return;
  if(el.id==='wk-order'){ordering=el.value;page=0;$('wk-results').innerHTML=results()}
  if(el.id==='wk-topic'){k=el.value;page=0;$('wk-results').innerHTML=results()}
  if(el.id==='wk-entry'){openArticle(el.value,setting);change()}
  if(el.id==='wk-setting'){const old=note;openArticle(selected,+el.value);note=old;render()}
  if(el.id==='wk-kind'||el.id==='wk-genre'){
   if(el.id==='wk-kind'){kind=el.value;genre=''}else genre=el.value;
   bookPage=conceptPage=0;render();
  }
 },
 submit(){refresh()},
 click(op,el){
  const id=el.dataset.item;
  if(op==='wk-clear')return openTopic();
  if(op==='wk-topic')return openTopic(id);
  if(op==='wk-page'){page=Number(id);return change()}
  if(op==='wk-read'){openArticle(id);return change()}
  if(op==='wk-related'){k=K.get(id).k;q='';page=0;openArticle(id,setting);return change()}
  if(op==='wk-back'){
   if(selected){
    if(section==='survival')return openTopic('survival');
    selected='';
   }else source=trail.pop()||'';
   return change();
  }
  if(op==='wk-books'){ui.section='sources';sourceQuery=q;genre='';bookPage=conceptPage=0;return change()}
  if(op==='wk-book-page'||op==='wk-concept-page'){
   if(op==='wk-book-page')bookPage=+id;else conceptPage=+id;
   $('wk-source-results').innerHTML=sourceList();$('wk-source-results').scrollIntoView({block:'start'});return;
  }
  if(op==='wk-source'){if(source)trail.push(source);source=id;return change()}
  if(op==='wk-story')return window.AtlasWorldUI.open('story',id);
  if(op==='wk-load'){const x=branch().wikiPins[+id];openArticle(x.id,x.setting,x);return change()}
  if(op==='wk-reset'){draft=K.initial(K.get(selected),setting);return render()}
  if(op==='wk-unpin')return save(true);
  if(op==='wk-learn'){
   const a=K.get(selected);U.views.progression.section='book';go('progression');
   const form=document.querySelector('form[data-turn="learn"]');
   if(form)U.assign(form,{name:a.title,mode:a.k==='passive'?'Passive':'Active'});
   return;
  }
  if(!['wk-use','wk-pin','wk-export','wk-leg'].includes(op))return;
  const r=current(),a=K.get(selected);
  if(op==='wk-pin')return save(false);
  if(op==='wk-use')return send(a,r);
  if(op==='wk-export')return download('ATLAS_'+a.id+'.json',JSON.stringify({schema:'atlas-wiki-1',id:a.id,title:a.title,topic:K.names[a.k],setting:K.contexts[setting].title,note,values:draft,forecast:r,referenceOnly:true},null,2));
  if(op==='wk-leg'&&r.recovery?.alert!==3){
   Object.assign(draft,{hp:r.recovery.health,stamina:r.recovery.reserve,sanity:r.recovery.focus,food:r.supplies.foodLeft,water:r.supplies.waterLeft});
   render();toast('Remaining supplies and meters carried forward. Edit the next leg.');
  }
 }
};
window.wikiView=function(){
 ensure();
 const body=selected?article():section==='sources'?(source?detailSource():sourceBrowser()):section==='pins'?pins():browse();
 return U.tabs('wiki','Wiki library',`<span>${K.articles.length} articles</span><span>${sources.books.length} titles</span><span>${branch()?.wikiPins?.length||0} pinned</span>`,tabs,section,body);
};
})();
