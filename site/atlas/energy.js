/* Campaign balances and sandbox pools are deliberately separate. */
(function(){
'use strict';
const UI=window.AtlasUI,{views,F,icon,num,field,select,check,card,refs,bar,pair,hint,ring,tabs,read,assign,scope,switchTab}=UI;
const name=k=>k==='qi'?'Qi':k[0].toUpperCase()+k.slice(1);
const units=n=>fmt(n)+' EU';
const factors=[['control','Control',.8],['formEfficiency','Form',1],['elementEfficiency','Element',1],['methodEfficiency','Method',1],['mixEfficiency','Source mix',1],['destinationEfficiency','Delivery',1]];
const defaults={qi:60,mana:40,auxSource:'None',aux:0,element:'None',form:'Sphere',destination:'Self',method:'Circulation',mode:'Cast',vessel:'Core',capacity:150,turns:3,upkeep:2,
 ...Object.fromEntries(factors.map(([k,,v])=>[k,v])),...Object.fromEntries(C.disciplines.map(k=>['split'+k,0]))};
const samples={
 'Balanced':{},'Qi guard':{qi:40,mana:0,form:'Barrier',mode:'Aura',turns:4,upkeep:3,splitMartial:10},
 'Mana bolt':{qi:0,mana:60,form:'Bolt',element:'Lightning',destination:'Target',method:'Projection',elementEfficiency:.85,destinationEfficiency:.9},
 'Spirit weave':{qi:0,mana:25,aux:15,auxSource:'Spirit',method:'Weaving',form:'Thread',mixEfficiency:.9,splitSpirit:15},
 'Workbook aura':{qi:30,mana:20,capacity:100,mode:'Aura',vessel:'Body',formEfficiency:.9,methodEfficiency:.95,destinationEfficiency:.9,mixEfficiency:.9}
};
const pick=(k,label,values)=>`<div class="w-combo"><label for="${k}">${esc(label)}</label><div><input id="${k}" name="${k}" required maxlength="100" value="${esc(defaults[k])}" placeholder="Type a value"><select aria-label="Choose ${esc(label)}" data-pick="${k}">${UI.options([['','▾'],...values],'')}</select></div></div>`;
const builder=()=>`<div class="t-cols"><form id="energy-form" data-draft data-calc>
 ${card('Energy sources',`<div class="t-grid t-source">${num('qi','Qi · EU',60)}${num('mana','Mana · EU',40)}
 ${select('auxSource','Extra source',['None',...C.auxiliary])}${num('aux','Extra · EU',0)}</div>
 <div class="t-samples"><small>Try a setup</small>${Object.keys(samples).map(k=>`<button type="button" data-tool="sample" data-key="${k}">${k}</button>`).join('')}</div>`,refs('EU Pools','Pool rules'))}
 ${card('Construction',`<div class="t-grid t-three">
 ${pick('element','Element',['None','Fire','Water','Earth','Air','Light','Dark','Shadow','Lightning','Ice','Metal','Wood','Void','Spirit','Wind','Blood','Space','Time','Poison','Life','Death','Holy','Chaos','Mind','Gravity','Sound','Dream','Rune'])}
 ${pick('form','Form',['Sphere','Flow','Blade','Barrier','Thread','Cloud','Network','Formless','Bolt','Seal','Pulse','Wave','Field','Claw','Arrow','Beam','Ring','Mantle','Summon'])}
 ${pick('method','Method',['Circulation','Compression','Projection','Weaving','Inscription','Resonance','Formation','Infusion','Cultivation','Invocation','Contract','Channeling','Enchanting','Synchronization'])}
 ${pick('vessel','Vessel',['Core','Body','Dantian','Meridians','Mana circle','Spirit vessel','Soul','Relic','Weapon','Talisman','Focus','Battery','Implant','Array'])}${num('capacity','Capacity · EU',150,.000001)}
 ${pick('destination','Destination',['Self','Touch','Object','Target','Area','Linked vessel','Companion','Party','Weapon','Terrain','Device','Spirit'])}
 ${select('mode','Manifestation',['Cast','Aura'])}${num('turns','Duration · ticks',3,1,1e6,1)}${num('upkeep','EU per tick',2,.000001)}
 <input type="hidden" name="load-spec" id="load-spec" value=""><div class="t-row w-wide"><button type="button" data-library="limits">Species & vessels</button>${refs('Vessel load','Load rules')}<button type="button" id="vl-detach" data-tool="detach" hidden>Detach limit</button></div></div>${hint('Use the arrows to choose a value or type your own. None skips elemental conversion.')}`,refs('Build Queue','Build rules'))}
 ${card('Energy retained',`<div class="t-grid">${factors.map(([k,label,v])=>`<div class="t-slider"><label for="${k}">${label}<span id="tag-${k}"></span></label><div><input type="range" aria-label="${label} slider" data-slide="${k}" min="0" max="1" step=".01" value="${v}"><input id="${k}" name="${k}" type="number" required min="0" max="1" step="any" value="${v}"></div></div>`).join('')}</div>
 <details class="t-detail"><summary>Estimate elemental retention</summary><div class="t-grid t-three">${num('affinity','Affinity',1,0,1)}${num('mastery','Mastery',1,0,1)}${num('environment','Environment',1,0,1)}</div><button class="small" type="button" data-tool="affinity">Apply product to element</button></details>`,'<small>0 = lost · 1 = retained</small>')}
 ${card('Split the effect budget',`<div class="t-grid t-three">${C.disciplines.map(k=>num('split'+k,k+' · EU',0)).join('')}</div>
 ${hint('Allocate any amount up to the remaining EU. Upkeep has already been paid in the preview.')}`,refs('Effect Budget'))}
 </form><aside class="t-side"><section class="t-card t-feature"><div class="t-line"><h2>Live preview</h2><span class="t-badge">Sandbox</span></div>
 <div id="energy-result" role="status"></div><button class="primary t-full" type="button" data-tool="add" id="add-energy">${icon('plus')} Add to queue</button>
 <div class="t-row"><button data-section="batch" id="inspect-queue">Queue (${queue.length})</button><button data-tool="reset">Reset</button></div>
 <button class="t-full" type="button" data-gm="link" id="bind-skill">Link build to skill</button>
 ${hint('Linking saves the recipe. Using the skill pays for it once. A separate queue commitment spends energy again.')}</section></aside></div>`;
function construction(){
 const d=read('energy-form'),effects=C.disciplines.map(kind=>({kind,eu:d['split'+kind]}));
 if(d.mode==='Cast'){d.upkeep=0;d.turns=0}
 if(d.auxSource==='None')d.aux=0;
 if(d.element.toLowerCase()==='none'){d.element='None';d.elementEfficiency=1}
 if([d.qi,d.mana,d.aux].filter(n=>n>0).length<2)d.mixEfficiency=1;
 if(d.mode==='Aura'&&(!d.upkeep||!d.turns))throw Error('Set a positive upkeep and whole ticks for Aura');
 const preset=d['load-spec']?JSON.parse(d['load-spec']):null;
 return {...(preset?{vesselPreset:{...preset,request:d.qi+d.mana+d.aux}}:{}),...Object.fromEntries(Object.keys(defaults).filter(k=>!k.startsWith('split')).map(k=>[k,d[k]])),effects};
}
function preview(){
 const f=$('energy-form');if(!f)return;
 const aura=$('mode').value==='Aura',aux=$('auxSource').value!=='None';
 for(const k of ['turns','upkeep']){$(k).closest('label').hidden=!aura;$(k).disabled=!aura}
 $('aux').disabled=!aux;
 if(!aux)$('aux').value=0;
 const mixed=[$('qi'),$('mana'),$('aux')].filter(e=>e.valueAsNumber>0).length>1;
 for(const [k] of factors){
  const el=$(k),slide=f.querySelector('[data-slide="'+k+'"]');
  const off=k==='elementEfficiency'&&$('element').value.trim().toLowerCase()==='none'||k==='mixEfficiency'&&!mixed;
  el.disabled=off;slide.disabled=off;slide.value=el.value;
  $('tag-'+k).textContent=off?'Skipped':el.validity.valid?fmt(el.valueAsNumber*100)+'%':'Check';
 }
 const box=$('energy-result'),bound=!!$('load-spec').value;
 $('capacity').readOnly=$('vessel').readOnly=bound;
 f.querySelector('[data-pick="vessel"]').disabled=bound;$('vl-detach').hidden=!bound;
 try{
  const x=construction(),r=C.construction(x);
  const load=bound?window.AtlasLoad.compute(x.vesselPreset):null;
  box.innerHTML=`<div class="t-visual">${ring(r.efficiency,'retained',fmt(r.efficiency*100)+'%')}<div class="t-number"><small>Effect budget</small><b>${fmt(r.effect)}</b>EU</div></div>
   <div class="t-stack" aria-label="Effect, upkeep and loss"><i style="width:${100*r.effect/r.input}%"></i><i style="width:${100*r.upkeep/r.input}%"></i><i style="width:${100*r.loss/r.input}%"></i></div>
   ${pair('Input',units(r.input))}${pair('Transfer loss',units(r.loss),'lost')}${pair('Delivered',units(r.delivered))}${pair('Upkeep',units(r.upkeep),'paid')}${pair('Effects allocated',units(r.allocated))}${pair('Unassigned',units(r.unassigned),'t-success')}
   ${aura?pair('Maximum duration',fmt(r.maxTicks)+' ticks'):''}
   ${load?pair('Species',x.vesselPreset.lineage)+pair('Total including reserve',fmt(load.ratio*100)+'% · '+load.status)+pair('Headroom',units(load.spare)):''}
   <div class="t-meter">${pair('Vessel load',fmt(r.input)+' / '+units(x.capacity))}${bar(r.input/x.capacity)}</div>
   <details class="t-detail" ${box.querySelector('details')?.open?'open':''}><summary>Trace each loss</summary>${r.stages.map(z=>pair(z.name,z.skipped?'Skipped':'−'+units(z.loss)+' → '+fmt(z.amount))).join('')}</details>`;
  $('add-energy').disabled=false;UI.summary('Effect budget',units(r.effect));
 }catch(e){box.innerHTML=hint(e.message,true);$('add-energy').disabled=true;UI.summary('Check the build','Review')}
}
const sandbox=window.AtlasSandbox;
function batch(){
 const keys=C.resources;
 const {mixed,systems}=F.access(queue,{});
 const b=branch();
 return `<div class="t-cols"><div>${card('Queued constructions',`<div id="queue-list">${queue.map((x,i)=>{
  const r=C.construction(x);
  return `<article class="t-item"><div class="t-line"><b>${i+1}. ${esc(x.element==='None'?'':x.element+' ')}${esc(x.form)} · ${x.mode}</b><strong>${units(r.effect)}</strong></div>
  <p>${fmt(x.qi)} Qi + ${fmt(x.mana)} Mana${x.aux?' + '+fmt(x.aux)+' '+esc(x.auxSource):''} · ${esc(x.vessel)} → ${esc(x.destination)}</p>
  <div class="t-samples"><button data-tool="reuse" data-i="${i}">Copy to builder</button><button data-tool="remove" data-i="${i}">Remove</button><button data-tool="inspect" data-i="${i}">Details</button></div></article>`
 }).join('')||hint('Add a construction from the builder to check simultaneous costs.')}
 </div><button class="t-link" data-section="builder">${icon('plus')} New construction</button>`,`<small>${queue.length} / 100</small>`)}
 ${card('Sandbox pools',`${sandbox.compact()}<div id="budget-result" role="status"></div>`,refs('EU Pools'))}</div>
 <aside class="t-side">${card('Campaign balances',b?`<p>${esc(campaign().title)} · ${esc(b.label)}</p>${keys.map(k=>pair(name(k),b.pools[k]==null?'Unknown':units(b.pools[k]))).join('')}<button class="t-link" data-action="pools">${icon('tune')} Record balances</button><div id="campaign-budget"></div>`:hint('Open a campaign to record verified balances or commit costs.'),b?'':'<button data-action="go" data-id="library" class="small">My campaigns</button>')}
 ${b&&queue.length?card('Review costs',`<p>${esc(systems.join(' · '))}</p><form id="permissions" data-calc>
 ${check('world','These systems exist in this world')}${check('actor','This actor has access')}${check('prereq','Prerequisites are met')}${check('verified','All techniques are verified')}${mixed?check('mix','Mixing these sources is permitted'):''}
 ${field('source','Evidence or GM ruling','Event or source','',500,'required')}<div id="commit-check" role="status"></div><button class="primary t-full" id="commit-batch" disabled>Commit costs</button></form>`,refs('World Access')):''}</aside></div>`;
}
function batchResults(){
 if(!$('budget-result')||!queue.length)return;
 const pools=sandbox.totals();
 const summary=r=>pair('Total effect budget',units(r.effect))+pair('Allocated to effects',units(r.allocated))+Object.entries(r.demand).filter(([,n])=>n).map(([k,n])=>pair(name(k)+' after spending '+fmt(n),units(r.remaining[k]))).join('');
 try{$('budget-result').innerHTML='<b class="t-success">Sandbox budget fits</b>'+summary(C.budget(queue,pools))}
 catch(e){$('budget-result').innerHTML=hint(e.message,true)}
 const b=branch();if(!b)return;
 const ready=$('commit-batch');ready.disabled=true;
 try{
  const r=C.budget(queue,b.pools,b.usedBuilds);
  $('campaign-budget').innerHTML=summary(r);
  const {checks}=F.access(queue,read('permissions'));
  $('commit-check').innerHTML=hint(checks.length?checks.length+' checks left before spending.':'Ready to record costs. The GM still resolves the effect.');
  ready.disabled=!!checks.length;
 }catch(e){$('campaign-budget').innerHTML=hint(e.message,true);$('commit-check').innerHTML=hint('Check the campaign balances.')}
}
function history(){
 const rows=branch()?.events.filter(e=>Array.isArray(e.allocations)||e.balances).reverse()||[];
 return card('Energy ledger',rows.map(e=>`<div class="t-item"><small>${esc(e.at)} · ${esc(e.id)}</small><h3>${esc(e.text)}</h3><p>${esc(e.evidence||e.source)}</p>${e.cast?window.AtlasCastUI.receipt(e):''}${Array.isArray(e.allocations)?e.allocations.map((x,i)=>`<button class="small" data-tool="recall" data-id="${esc(e.id)}" data-i="${i}">Reuse ${esc(x?.form||'build')}</button>`).join(' '):''}</div>`).join('')||hint('Balance changes and committed builds from this timeline appear here.'));
}
function loadBuild(x){
 C.construction(x);
 const d={...defaults,...x,'load-spec':x.vesselPreset?JSON.stringify(x.vesselPreset):''};
 for(const e of x.effects||[])d['split'+e.kind]=e.eu;
 if(x.mode==='Cast'){d.turns=3;d.upkeep=2}
 switchTab('builder');assign($('energy-form'),d);preview();
}
function add(){
 if(queue.length>=100)throw Error('The queue holds 100 builds');
 const x={...construction(),id:C.ident('BLD')};C.construction(x);queue.push(x);
 $('inspect-queue').textContent='Queue ('+queue.length+')';
 $('energy-count').textContent=queue.length+' queued';
 toast('Queued for review. Campaign balances are unchanged.');
}
function commit(){
 const b=branch(),v=read('permissions'),a=F.access(queue,v);
 if(!b||a.checks.length)throw Error('Check all requirements before spending');
 const rev=b.revision,r=C.budget(queue,b.pools,b.usedBuilds);
 const cost=Object.entries(r.demand).filter(([,n])=>n).map(([k,n])=>fmt(n)+' '+name(k)).join(' + ');
 if(!confirm('Spend '+cost+' EU in '+campaign().title+' / '+b.label+'? This records costs only.'))return;
 if(write(()=>{
  C.commitBudget(b,queue,rev);
  Object.assign(b.events.at(-1),{evidence:v.source,review:{...v,systems:a.systems}});
 })){queue=[];switchTab('history');toast('Energy costs recorded.')}
}
window.poolsDialog=function(){
 const b=branch();if(!b)return toast('Select a campaign first');
 const control=k=>`<label>${name(k)} · EU<input name="${k}" type="number" min="0" max="1000000000000" step="any" value="${esc(b.pools[k]??'')}" placeholder="Unknown"></label>`;
 openDialog('Record available energy',`<form id="pools-form" data-key="${esc(window.AtlasSkillActions.guard())}"><p>${esc(campaign().title)} · ${esc(b.label)}. A blank balance remains unknown.</p><div class="form-grid">${control('qi')}${control('mana')}</div><details class="t-detail"><summary>Additional sources</summary><div class="form-grid">${C.resources.slice(2).map(control).join('')}</div></details>${field('pool-evidence','Source or correction reason','Established record','',1000,'required')}<button class="primary" style="margin-top:16px">Record balances</button></form>`);
};
document.addEventListener('submit',e=>{
 const f=e.target;if(f.id!=='pools-form')return;
 e.preventDefault();
 const d=Object.fromEntries(new FormData(f)),source=d['pool-evidence'].trim();
 if(!source||!branch()||f.dataset.key!==window.AtlasSkillActions.guard())return toast('Check the timeline and evidence.');
 const balances=Object.fromEntries(C.resources.filter(k=>['qi','mana'].includes(k)||d[k]!==''||branch().pools[k]!==undefined).map(k=>[k,d[k]===''?null:Number(d[k])]));
 if(updateBranch(b=>{
  const prior=b.pools;b.pools=balances;
  b.events.push({id:C.ident('EVT'),source,at:new Date().toISOString(),status:'confirmed',text:'Balances recorded · '+Object.entries(balances).map(([k,v])=>name(k)+' '+fmt(v)).join(' · '),balances,prior});
 }))closeDialog();
});
function fromPool(k,n){
 const extra=!['qi','mana'].includes(k);
 loadBuild({...defaults,qi:k==='qi'?n:0,mana:k==='mana'?n:0,auxSource:extra?name(k):'None',aux:extra?n:0,
 capacity:Math.max(n,150),vessel:'Core',mode:'Cast',turns:0,upkeep:0,effects:[]});
}
function withLimit(d,pool){
 const r=window.AtlasLoad.compute(d),spec={'load-spec':JSON.stringify(d),vessel:d.vessel,capacity:r.free};
 if(pool){
  const extra=!['qi','mana'].includes(pool);
  Object.assign(spec,{...defaults,...spec,qi:pool==='qi'?d.request:0,mana:pool==='mana'?d.request:0,auxSource:extra?name(pool):'None',aux:extra?d.request:0});
 }
 switchTab('builder');assign($('energy-form'),spec);preview();
}
window.AtlasEnergy={construction,loadBuild,fromPool,withLimit};
const ui=views.energy={section:'builder',
 mount(){if(ui.section==='load')return window.AtlasLibraryUI.show();if(ui.section==='pools')return sandbox.mount();preview();batchResults()},
 input(el,type){
  if(ui.section==='load')return;
  if(ui.section==='pools')return sandbox.input(el,type);
  if(el.dataset.pick&&el.value){$(el.dataset.pick).value=el.value;el.value=''}
  if(type!=='input'&&el.tagName!=='SELECT')return;
  if(el.dataset.slide)$(el.dataset.slide).value=el.value;
  preview();batchResults();
 },
 submit(f){if(f.id==='energy-form')add();if(f.id==='permissions')commit()},
 click(action,el){
  if(ui.section==='pools'||action==='choose-pool')return sandbox.click(action,el);
  const x=queue[Number(el.dataset.i)];
  if(action==='detach'){$('load-spec').value='';preview();return}
  if(action==='sample'||action==='reset'){
   $('load-spec').value='';
   $('energy-form').reset();assign($('energy-form'),{...defaults,...samples[el.dataset.key]});preview();
  }
  if(action==='affinity'){
   const d=read('energy-form'),n=d.affinity*d.mastery*d.environment;
   if(!Number.isFinite(n)||$('elementEfficiency').disabled)throw Error('Choose an element and enter three factors between 0 and 1');
   $('elementEfficiency').value=Number(n.toFixed(9));preview();
  }
  if(action==='add')add();
  if(action==='reuse')loadBuild(x);
  if(action==='recall')loadBuild(branch().events.find(e=>e.id===el.dataset.id).allocations[Number(el.dataset.i)]);
  if(action==='remove'){queue.splice(Number(el.dataset.i),1);render()}
  if(action==='inspect'){
   const r=C.construction(x);
   openDialog(x.mode+' · '+x.form,`<div class="tool">${pair('Vessel',x.vessel+' · '+units(x.capacity))}${pair('Method',x.method)}${pair('Element',x.element)}${pair('Input',units(r.input))}${r.stages.map(s=>pair(s.name,s.skipped?'Skipped':fmt(s.retain*100)+'%')).join('')}${pair('Upkeep',units(r.upkeep))}${x.effects.filter(e=>e.eu).map(e=>pair(e.kind,units(e.eu))).join('')}${pair('Unassigned',units(r.unassigned))}</div>`);
  }
 }};
window.energyView=()=>tabs('energy','Energy laboratory',`<span id="energy-count">${queue.length} queued</span><button type="button" data-wiki-read="retention-01">Wiki · retention</button>${refs('Casting','Casting rules')}`,[['builder','Builder'],['pools','Sandbox pools'],['load','Species & vessels'],['batch','Queue & pools'],['skills','Skill costs'],['history','Ledger']],ui.section,({builder,pools:sandbox.view,load:window.AtlasLibraryUI.adjustments,batch,skills:window.AtlasCastUI.live,history})[ui.section]());
})();
