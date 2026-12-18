/* Quantities in fiction stay in their own units until the player supplies a rate. */
(function(){
'use strict';
const U=window.AtlasUI,W=window.AtlasWorldRules,S=window.AtlasStories;
const {card,pair,hint,select,field,num,bar,refs}=U;
const name=k=>k[0].toUpperCase()+k.slice(1);
const concepts=new Map((builtInMatrix['Power Ontology']||[]).slice(3).map(r=>[r[0].v,{name:r[2].v,unit:r[5].v}]));
const stories=window.CrossroadsLibrary.stories;
const sources=[
 {code:'studio',title:'Studio example',detail:'A practice balance of 100 EU per pool. You can edit every pool.'},
 {code:'campaign',title:'Campaign snapshot',detail:'A copy of the current balances. Refresh the snapshot to pick up later GM turns.'},
 ...stories.map(s=>({code:s.code,title:s.title,detail:s.genre+' · '+s.hero.name+' · Opening balances from the story. The suggested unit is optional.',story:s,links:[S.lore[s.code][14]]})),
 ...(builtInMatrix['World Index']||[]).slice(3).map(r=>{
  const matches=(String(r[4].v).match(/P\d{4}/g)||[]).map(c=>concepts.get(c)).filter(Boolean);
  return {code:S.referenceKey(r[0].v),title:r[3].v,detail:r[2].v+' · '+(matches.map(m=>m.name).join(' · ')||'No source links recorded')+'. Choose a pool and set any rates you know.',links:[...new Set(matches.map(m=>m.unit).filter(Boolean))]};
 })
];
const options=[...new Set(['EU','Qi','Ki','Mana','MP','Aura','Chakra','Spiritual power','Life force','Anam','Divine favor','Psi','Aether','Focus','Charge','Essence','Stamina',...stories.map(s=>S.lore[s.code][14]),...[...concepts.values()].map(m=>m.unit)].filter(v=>v&&v!=='—'))];
let owner,code,key,profiles;
const profile=()=>sources.find(s=>s.code===code);
function reset(){owner=U.scope();code='studio';key='qi';profiles=new Map()}
function ensure(){if(owner!==U.scope())reset()}
function starting(){
 const s=profile();
 return Object.fromEntries(C.resources.map(k=>{
  const value=code==='studio'?100:code==='campaign'?branch()?.pools[k]:s.story?.hero[k];
  return [k,{...W.defaults('unit'),capacity:value??'',opening:value??'',unit:'EU'}];
 }));
}
function pools(){
 ensure();
 if(!profiles.has(code)){
  const saved=branch()?.sandboxes?.find(s=>s.code===code);
  profiles.set(code,saved?structuredClone(saved.pools):starting());
 }
 return profiles.get(code);
}
function calc(d){
 if(!d.unit.trim())throw Error('Enter a unit name.');
 if(d.rate==='')throw Error('Set an EU conversion rate for '+d.unit+'.');
 if(d.capacity===''||d.opening==='')throw Error('Enter capacity and opening balance. A blank balance is unknown.');
 const r=W.evaluate('unit',d);
 if(r.gate!=='Ready')throw Error('Opening exceeds capacity or the reserve is too large.');
 if(r.available>1e12)throw Error('Reduce this balance to 1 trillion EU or less.');
 return r;
}
function totals(){
 const p=pools();return Object.fromEntries(C.resources.map(k=>{
  try{return [k,calc(p[k]).available]}catch{return [k,null]}
 }));
}
function tiles(compact=false){
 const p=pools(),out=totals();
 return '<div class="w-pools">'+C.resources.map(k=>{
  const d=p[k],v=out[k],ratio=v===null||!d.capacity?0:v/(d.capacity*d.rate);
  return `<button type="button" class="w-pool" data-tool="choose-pool" data-key="${k}" aria-pressed="${!compact&&key===k}">
   <span>${name(k)}</span><b>${v===null?'Unknown':fmt(v)+' EU'}</b>${bar(ratio)}<small>${esc(v===null?d.unit:fmt(v/d.rate)+' '+d.unit+' free')}</small></button>`;
 }).join('')+'</div>';
}
function compact(){ensure();return '<div class="t-line">'+hint(profile().title)+'<button class="t-link" data-section="pools">Edit pools ↗</button></div>'+tiles(true)}
function open(id){
 ensure();
 if(id&&sources.some(s=>s.code===id)){code=id;key='qi'}
 closeDialog();U.views.energy.section='pools';go('energy');
}
document.addEventListener('click',ev=>{
 const el=ev.target.closest('[data-pool-story]');if(el&&(!memberPage||window.AtlasCloud?.eligible()))open(el.dataset.poolStory);
});
function view(){
 const p=pools(),s=profile(),d=p[key],b=branch(),m=W.models.unit;
 const group=(label,rows)=>'<optgroup label="'+label+'">'+U.options(rows.map(o=>[o.code,o.title]),code)+'</optgroup>';
 const links=(s.links||[]).map((u,i)=>'<button type="button" data-tool="unit-choice" data-i="'+i+'">'+esc(u)+'</button>').join('');
 return `<div class="t-cols"><div class="w-panel">
 ${card('Sandbox pools',`<label>Story or scenario<select id="pool-story">${group('Practice',sources.slice(0,2))}${group('Playable stories',sources.filter(o=>o.story))}${sources.length>2+stories.length?group('World references',sources.slice(2+stories.length)):''}</select></label>
 <div class="t-row">${window.AtlasLibraryUI.link('unit','Browse 240 energy units')}<button data-library="limits">Species & vessels</button></div>${hint(s.detail)}<div id="pool-list">${tiles()}</div>${hint('Choose any pool to change its units or balance. A preview never spends campaign EU.')}`,refs(m.sheet,'Unit rules'))}
 ${card(name(key)+' balance',`<form id="unit-editor" data-calc data-key="${b?esc(window.AtlasSkillActions.guard()):''}">
 <div class="t-grid">${field('pool-unit','Native unit','EU or custom unit',d.unit,160,'required list="all-units"')}<datalist id="all-units">${U.options(options,'')}</datalist>${num('pool-rate','EU per unit',d.rate,1e-9,1e9)}</div>
 <div class="t-samples"><small>Use</small><button type="button" data-tool="unit-eu">EU</button>${links}</div>
 ${hint('Changing the unit keeps the numbers and clears the rate. Enter how many EU one unit is worth.')}
 <div class="t-grid">${m.inputs.filter(f=>f.id!=='rate').map(f=>num('pool-'+f.id,f.label,d[f.id],f.min,f.max,f.step)).join('')}</div>
 <div class="t-row"><button type="button" data-tool="pool-reset">${code==='campaign'?'Refresh snapshot':'Restore openings'}</button>
 <button type="button" data-tool="pool-export">Export JSON</button></div></form>`)}
 </div><aside class="t-side"><section class="t-card t-feature"><div class="t-line"><h2>${name(key)} exchange</h2></div>
 <div id="pool-result" role="status"></div><button type="button" id="to-builder" class="primary t-full" data-tool="pool-build">Use request in builder →</button>
 <details class="t-detail w-trace"><summary>Conversion formulas</summary>${m.outputs.map(o=>'<div>'+esc(o.label)+'<code>'+esc(o.formula)+'</code>'+hint(o.rule)+'</div>').join('')}</details>
 <button class="t-link" data-section="batch">Check queue ↗</button></section>
 ${card('Keep this scenario',b?hint(campaign().title+' · '+b.label)+hint('Save all nine simulated pools as one preset for this story. The GM still checks actual balances.')+'<button data-tool="pool-save" class="t-full">Save sandbox preset</button>':hint('Export a copy before reloading, or open a campaign to save a preset.'))}
 </aside></div>`;
}
function update(){
 const d=pools()[key],el=$('pool-result');
 $('pool-rate').readOnly=d.unit==='EU';
 $('to-builder').disabled=true;
 try{
  const r=calc(d);
  el.innerHTML=pair('After recovery',fmt(r.restored)+' '+d.unit)+pair('Reserved',fmt(d.reserve)+' '+d.unit)+pair('Available',fmt(r.available)+' EU','t-success')+
   bar(d.capacity?r.available/(d.capacity*d.rate):0)+pair('Request',fmt(r.equivalent)+' '+d.unit)+pair('After request',r.remaining==='Blocked'?'Over budget':fmt(r.remaining)+' EU')+
   hint('Only the requested EU goes to the builder. The conversion stays in this preset.');
  $('to-builder').disabled=r.remaining==='Blocked'||!d.request||d.request>1e9;
  U.summary(name(key),fmt(r.available)+' EU');
 }catch(e){el.innerHTML=hint(e.message,true);U.summary(name(key),'Check values')}
}
function unit(value){
 const d=pools()[key],unit=value.trim();
 if(unit!==d.unit){d.unit=unit;d.rate=unit==='EU'?1:'';$('pool-rate').value=d.rate}
}
function input(el,type){
 if(el.id==='pool-story'){if(type==='change')open(el.value);return}
 if(el.form?.id!=='unit-editor')return;
 if(el.id==='pool-unit')unit(el.value);
 else if(el.type==='number')pools()[key][el.id.slice(5)]=el.value===''?'':el.valueAsNumber;
 $('pool-list').innerHTML=tiles();update();
}
function click(a,el){
 if(a==='choose-pool'){ensure();key=el.dataset.key;U.views.energy.section='pools';render();$('unit-editor').scrollIntoView({block:'center'});return}
 const p=pools();
 if(a==='unit-choice'||a==='unit-eu'){unit(a==='unit-eu'?'EU':profile().links[Number(el.dataset.i)]);render();return}
 if(a==='pool-reset'){profiles.set(code,starting());render();return}
 if(a==='pool-export')return download('ATLAS-pools-'+code+'.json',JSON.stringify({code,pools:p},null,2));
 if(a==='pool-save'){
  if(!branch()||$('unit-editor').dataset.key!==window.AtlasSkillActions.guard())throw Error('Timeline changed. Review again.');
  if(updateBranch(b=>{
   b.sandboxes=[...(b.sandboxes||[]).filter(r=>r.code!==code),{code,pools:structuredClone(p)}];
  }))toast('Sandbox preset saved · '+profile().title);
 }
 if(a==='pool-build'){
  const d=p[key],r=calc(d);if(!d.request||r.remaining==='Blocked'||d.request>1e9)throw Error('Check the requested EU');
  window.AtlasEnergy.fromPool(key,d.request);
 }
}
function applyUnit(d){
 ensure();pools()[key]={...d};open();
 toast('Previewing '+d.unit+' on the '+name(key)+' pool. Save the preset to keep it.');
}
window.AtlasSandbox={applyUnit,open,reset,view,input,click,mount:update,totals,compact};
})();
