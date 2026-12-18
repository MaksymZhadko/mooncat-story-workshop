/* A timeline shelf, recent turns and formula inputs. Buttons carry the review revision. */
(function(){
'use strict';
const U=window.AtlasUI,L=window.AtlasWorldTurns,M=window.AtlasTurnMatrix,S=window.AtlasStories,T=window.AtlasSkillActions;
const {card,hint,refs,pair,select,bar}=U;
const stories=window.CrossroadsLibrary.stories;
const token=()=>branch()?esc(T.guard()):'';
const btn=(action,label,id='',cls='small')=>`<button type="button" class="${cls}" data-wt="${action}" data-card="${esc(id)}" data-anchor="${token()}">${esc(label)}</button>`;
const wtLink=(target,label,css='small')=>`<button type="button" class="${css}" data-world="${target}">${esc(label)}</button>`;
const getLast=b=>b?.events?.findLast(e=>e.world);
const stamp=b=>b?.game?'Turn '+b.game.turn+' · '+window.AtlasEngine.date(b.game):'GM setup pending';
function ribbon(b){
 const e=getLast(b);
 return '<section class="wt-ribbon"><div><strong>World library · '+(b.codex?.length||0)+'</strong><small>'+esc(e?'Turn '+e.world.turn+' updated '+e.world.changes.length+' of '+e.world.checked+' records':'Ready for the next GM turn')+'</small></div><div class="toolbar">'+wtLink('codex','Open library')+wtLink('ledger','Turn analysis')+'</div></section>';
}
function shelf(){
 const b=branch();
 return `<section class="wt-shelf"><div><small>WORLD STUDIO</small><h2>${esc(b?campaign().title+' · '+b.label:'Build a living world')}</h2>
 <p>${b?esc(stamp(b)+' · '+(b.codex?.length||0)+' world records'):'Choose from 18 story templates. Each has an editable world and a founding myth.'}</p></div>
 <div class="toolbar">${b?wtLink('codex','World library','primary')+wtLink('ledger','Turn analysis'):wtLink('story','Guided setup','primary')}<button data-sheet="World update order">Turn matrix</button></div></section>`;
}
function libraryIntro(){
 const b=branch();
 const ref=b&&window.AtlasWorldAtlas.resolve(campaign()).story;
 return (b?ribbon(b):'')+window.AtlasLibraryUI.summary()+'<details class="t-detail wl-extra"><summary>Optional story collections</summary>'+card('Story collections',
 hint('Add a companion, enemy, patch, affliction, device and realm path to this timeline. The library skips matching entries. A blueprint cannot spend resources or start combat.')+
 '<div class="w-source">'+select('wt-collection','Choose a collection',[['','Original examples'],...stories.map(s=>[s.code,s.title])],ref?.code||'')+
 (b?btn('collection','Add missing cards','','w-load'):wtLink('story','Create a campaign'))+'</div>'+
 '<div class="t-row">'+S.living.map(k=>wtLink(k,M.rules[k].title)).join('')+'</div>',refs('World update order','Turn rules'))+'</details>';
}
function actions(r){
 if(!branch()?.game)return '<button type="button" class="small" data-action="go" data-id="session">Start GM</button>';
 const opts=L.options(r);
 const supply=r.kind==='beast'?select('ration-'+r.id,'Daily ration source',[['0','No automatic feeding'],...branch().game.items.filter(x=>['Resource','Healing','Material'].includes(x.kind)).map(x=>[String(x.id),x.name+' × '+x.qty])],String(r.live?.stats.food||0))+
 hint('Care saves this choice. A willing companion uses assigned supplies at midnight. Unfed days lower trust and condition.'):'';
 return supply+(opts.length?'<div class="t-row">'+opts.map(([a,n])=>btn(a,n,r.id)).join('')+'</div>':'');
}
function trace(r){
 const m=M.rules[r.kind],l=r.live;
 if(!l)return '';
 return '<details class="t-detail wt-factors"><summary>Inspect turn '+l.turn+' · inputs and results</summary>'+
  Object.entries(m.names).map(([k,name])=>{
   const o=m.calc.find(x=>x.id===k),val=o?l.stats[k]:l.factors[k];
   return pair(m.address[k]+' · '+name,o?window.AtlasWorldRules.format(val,o.unit):fmt(val))+(o?'<code>'+esc(o.f)+'</code>':'');
  }).join('')+'</details>';
}
function info(r,controls=true){
 const m=M.rules[r.kind],l=r.live;
 const scale=l&&({monster:l.stats.health,realm:l.stats.ready,device:1-l.stats.worn/100,herb:l.stats.stockLeft/r.inputs.capacity,ailment:l.stats.remaining,beast:l.stats.condition,myth:l.stats.retained/100,actor:l.stats.hero?l.stats.health:undefined})[r.kind];
 return `<div class="wt-live" data-kind="${r.kind}"><div class="t-line"><span class="wt-badge">${esc(l?.status||'Next GM turn')}</span>${l?'<small>Turn '+l.turn+'</small>':''}</div>
 ${hint(l?.summary||m.description)}${Number.isFinite(scale)?bar(scale):''}
 ${l&&l.stats.done&&r.kind==='realm'?hint('To train again set the current stage to '+l.stats.stage+', choose another destination and review progress and trial evidence.'):''}
 ${trace(r)}<div class="t-row">${refs(m.name,'Turn rules')}${controls?btn('focus','See history',r.id,'t-link'):''}</div>
 ${controls?actions(r):''}</div>`;
}
function editorHead(k,id){
 const b=branch(),records=(b?.codex||[]).filter(x=>x.kind===k);
 const r=records.find(r=>r.id===id);
 const entries=records.length?'<div class="wt-selector">'+select('wt-existing','Saved on this timeline',[['','New draft'],...records.map(x=>[x.id,x.title+' · '+(x.live?.status||'Saved')])],id||'')+'</div>':'';
 return entries+(r?info(r,false):'');
}
function summarizeOperation(a){
 if(a.type==='companion')return '10 min · 2 stamina. Daily rations will use '+(a.food?branch().game.items.find(x=>x.id===a.food).name:'no inventory')+'.';
 if(a.type==='meditate')return '30 min · 4 stamina. Add 5 progress and 3 stability.';
 if(a.type==='rite')return '15 min · 1 stamina. Increase ritual memory.';
 if(a.type==='service')return '10 min · '+a.bill+' gold. Restore charge and durability.';
 if(a.type==='activate')return '1 min · spend one use from this device.';
 if(a.type==='encounter')return a.hp+' HP · '+a.attack+' attack.';
 if(a.type==='condition')return a.name+' · '+a.minutes+' minutes.';
 if(a.worldKind==='herb')return '10 min · collect '+(a.qty??a.delta)+' item(s) and reduce patch stock.';
 return 'Add one item to inventory. Equip it in Local GM to use it automatically.';
}
function apply(r,anchor,mode='apply',newEntry=false){
 if(!branch()||T.guard()!==anchor)throw Error('Timeline changed. Review the record again.');
 const food=$('ration-'+r.id);
 const a=L.prepare(branch(),r,mode,food?Number(food.value):undefined);
 const confirmation=(L.options(r).find(([op])=>op===mode)?.[1]||'Apply')+' · '+r.title+'\n'+campaign().title+' / '+branch().label+'\n'+summarizeOperation(a)+'\n'+(newEntry?'Save the card and resolve':'Resolve')+' one GM turn?';
 if(!confirm(confirmation))return false;
 return T.commit(a,anchor,newEntry?r:undefined);
}
function totals(b){
 const rows=b.codex||[],event=getLast(b),pending=rows.filter(r=>['Needs service','Needs food','Awaiting trial','Stabilize','Evolution ready','Incapacitated'].includes(r.live?.status));
 const stats=[['Records',rows.length],['Last changes',event?.world.changes.length||0],['Needs review',pending.length]];
 return '<div class="wt-stats">'+stats.map(([label,n])=>'<div><small>'+label+'</small><b>'+n+'</b></div>').join('')+'</div>'+
 (pending.length?'<div class="t-row">'+pending.map(r=>btn('focus',r.title+' · '+r.live.status,r.id)).join('')+'</div>':'');
}
function receipt(e,filter=''){
 const changed=e.world.changes.filter(x=>!filter||x.id===filter);
 return `<article class="wt-receipt"><div class="t-line"><h3>Turn ${e.engine.turn} · ${esc(e.engine.type)}</h3><small>+${fmt(e.engine.minutes)} min · ${fmt(e.engine.xp)} XP</small></div>
 ${hint(e.engine.date+' · '+e.world.checked+' records checked')}
 ${changed.map(x=>'<div class="wt-change"><b>'+esc(x.title)+'</b>'+hint(x.detail)+'</div>').join('')||hint('No tracked value changed.')}
 <details class="t-detail"><summary>Evidence</summary>${hint(e.source)}${hint(e.id)}</details></article>`;
}
let focus='',limit=10,scope='';
function ledger(){
 const b=branch();
 if(scope!==U.scope()){scope=U.scope();focus='';limit=10}
 const rules=card('Turn matrix',hint('Every successful GM action checks the active timeline once. Chat, notes and previews leave the clock unchanged.')+
 '<div class="wt-rules">'+Object.values(M.rules).map(m=>'<div>'+refs(m.name,m.title)+hint(m.description)+'</div>').join('')+'</div>',refs('World update order','Order of updates'));
 if(!b)return rules+noCampaign();
 const rows=b.codex||[],r=rows.find(x=>x.id===focus);
 if(!r)focus='';
 const events=b.events.filter(e=>e.world&&(!focus||e.world.changes.some(c=>c.id===focus))).reverse();
 return card('Turn analysis',hint(campaign().title+' · '+b.label+' · '+stamp(b))+totals(b)+
  '<div class="t-row">'+wtLink('codex','World library','primary')+'<button data-panel="Turns">Take a turn</button>'+
  (rows.length&&b.game?btn('table','Live matrix'):'')+btn('rules-json','Export turn rules')+'</div>',refs('World update order','Update order'))+
  '<div class="t-cols wt-columns"><div>'+card('Change history',select('wt-filter','Filter by record',[['','All records'],...rows.map(x=>[x.id,x.title+' · '+M.rules[x.kind].title])],focus)+
  (r?info(r):'')+events.slice(0,limit).map(e=>receipt(e,focus)).join('')+
  (events.length>limit?btn('more','Show 10 more'):events.length?'':hint('No matching turns yet. Add records to the library and take a GM action.')))+
  '</div><aside>'+rules+'</aside></div>';
}
function showHistory(id){
 scope=U.scope();focus=id;limit=10;window.AtlasWorldUI.open('ledger');
}
document.addEventListener('change',e=>{
 if(e.target.id==='wt-filter')showHistory(e.target.value);
 if(e.target.id==='wt-existing')window.AtlasWorldUI.selectCard(e.target.value);
});
document.addEventListener('click',ev=>{
 const el=ev.target.closest('[data-wt],[data-world-library]');
 if(!el||memberPage&&!window.AtlasCloud?.eligible())return;
 try{
  if(el.dataset.worldLibrary){
   const id=el.dataset.worldLibrary;
   if(!state.campaigns.some(c=>c.id===id))throw Error('Campaign not found');
   if(state.selected!==id){if(!write(()=>{state.selected=id}))return;queue=[]}
   window.AtlasWorldUI.open('codex');return;
  }
  const b=branch(),a=el.dataset.wt,id=el.dataset.card;
  if(!b||el.dataset.anchor!==T.guard())throw Error('Review the current timeline.');
  if(a==='focus')return showHistory(id);
  if(a==='more'){limit+=10;render();return}
  if(a==='rules-json')return download('ATLAS_World_Turn_Rules.json',JSON.stringify(M.sheets));
  if(a==='table'){
   U.views.rules.section='data';go('rules');$('gm-data-sheet').value='World state';window.AtlasCastUI.dataTable();return;
  }
  if(a==='collection'){
   const code=$('wt-collection').value,s=stories.find(s=>s.code===code),data=s?S.inspiration(s):Object.fromEntries(S.living.map(k=>[k,window.AtlasWorldRules.defaults(k)]));
   const missing=S.living.filter(k=>!b.codex?.some(r=>r.kind===k&&r.title===data[k].name.trim()));
   if(!missing.length)throw Error('This collection is already on the timeline');
   if(!confirm('Add '+missing.length+' cards to '+campaign().title+' / '+b.label+'?\n'+missing.map(k=>data[k].name).join(' · ')+'\nThis records templates only.'))return;
   if(updateBranch(target=>S.populate(target,data,'World collection · '+(s?.title||'Original examples'))))toast('Added '+missing.length+' world cards');
   return;
  }
  const r=b.codex?.find(x=>x.id===id);if(!r)throw Error('Reopen this record');
  apply(r,el.dataset.anchor,a);
 }catch(e){toast(e.message)}
});
window.AtlasTurnUI={ribbon,shelf,libraryIntro,info,editorHead,ledger,apply};
})();
