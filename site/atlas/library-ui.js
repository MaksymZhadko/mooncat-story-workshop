/* Search is read-only. Choosing a preset creates an independent, editable draft. */
(function(){
'use strict';
const A=window.AtlasWorldAtlas,L=window.AtlasLoad,W=window.AtlasWorldRules,U=window.AtlasUI;
const {card,field,pair,hint,num,bar,refs,select}=U;
const btn=(a,title,cls='small',attr='')=>'<button type="button" class="'+cls+'" data-library="'+a+'" '+attr+'>'+esc(title)+'</button>';
const total=A.count*Object.keys(A.groups).length;
let ordering='code',owner='',filter='',category='beast',area='',page=0,preset,pool;
function setup(){
 if(owner===U.scope())return;
 owner=U.scope();category='beast';area='';page=0;filter='';pool='qi';
 const b=branch(),hero=b?.codex?.find(x=>x.id===b.heroCard);
 preset={...(b?.vesselPreset||L.defaults)};
 if(!b?.vesselPreset&&hero?.inputs.lineage)preset.lineage=hero.inputs.lineage;
}
const describe=(k,d)=>{
 switch(k){
 case 'actor':return d.lineage+' · '+d.motive;
 case 'beast':return d.feature+' · '+d.ration+' daily rations';
 case 'monster':return d.hp+' base HP · '+d.power+' attack · '+d.counter;
 case 'herb':return d.appearance+' · +'+d.renew+' each midnight';
 case 'ailment':return d.type+' · '+d.duration+' base minutes · '+d.tell;
 case 'device':return d.type+' · '+d.charge+' EU · '+d.function;
 case 'realm':return d.stage+' → '+d.next+' · '+d.target+' points';
 case 'myth':return d.rite+' · '+d.site;
 case 'dice':return 'd'+d.sides+' · '+(d.modifier>=0?'+':'')+d.modifier+' vs '+d.target+' · Unrolled';
 case 'species':return d.channels+' channels × '+d.perChannel+' EU · '+fmt(d.affinity*100)+'% affinity';
 case 'vessel':return d.capacity+' EU · '+fmt(100*d.link)+'% compatibility · '+d.reserve+' reserved';
 case 'unit':return '1 unit = '+d.rate+' EU · '+d.capacity+' capacity';
 }
};
const link=(k,label='Browse presets')=>btn('browse',label,'t-link','data-group="'+k+'"');
function summary(){
 const b=branch(),p=b&&A.resolve(campaign()),missing=b?A.missing(b):[];
 const ready=A.kinds.length-missing.length;
 return card('Reference library',`<div class="wl-summary"><div><b>${fmt(total)}</b><small>Presets</small></div><div><b>${Object.keys(A.groups).length}</b><small>Categories</small></div><div><b>${A.count}</b><small>Per category</small></div></div>
 <div class="t-row">${btn('browse','Browse all categories','primary')}<button data-action="go" data-id="wiki">Wiki library ↗</button>${btn('limits','Species & vessels')}<button type="button" data-action="go" data-id="social">Social life · 240 profiles + 240 situations</button>${refs(L.index,'Matrix index')}</div>`)+
 (b?card('Automatic cards',`<div class="t-line"><strong>${esc(p.type+' · '+p.title)}</strong><span class="t-badge">${ready} / 8 covered</span></div>
 ${bar(ready/8)}${hint('Matched by story, book or genre. Your existing cards take priority. Dice are ready to roll separately.')}
 <div class="wl-jump">${A.kinds.map(k=>{const r=b.codex?.find(x=>x.id===b.heroCard&&k==='actor')||b.codex?.find(x=>x.kind===k);return r?`<button data-tool="reopen" data-id="${esc(r.id)}"><small>${esc(A.groups[k])}</small><b>${esc(r.title)}</b></button>`:''}).join('')}</div>
 ${missing.length?hint('Storage limit reached. Still missing '+missing.map(k=>A.groups[k]).join(', ')+'. Existing records are safe.',true):''}
 <div class="t-row"><button data-gm="names" class="small">Edit book & genre</button><button data-section="dice" class="small">Dice checks</button></div>`):'');
}
function browse(){
 setup();
 return card('Reference library',`<div class="wl-top"><div><div class="t-over">${fmt(total)} PRESETS · ${A.count} PER CATEGORY</div>
 ${hint('Open a preset to edit a copy. Your campaign changes only when you save a record or confirm an action.')}</div>
 <button data-section="codex">My cards</button></div>
 <div class="wl-categories">${Object.entries(A.groups).map(([k,n])=>btn('browse',n,'','data-group="'+k+'" aria-pressed="'+(k===category)+'"')).join('')}</div>
 <div class="t-grid wl-search">${field('wl-query','Search '+A.groups[category].toLowerCase(),'Name, effect, place or ID',filter,100,'type="search"')}${select('wl-area','Setting',[['','All settings'],...A.themes],area)}${select('wl-order','Sort presets',[['code','Catalog order'],['name','Name A–Z'],['genre','Setting'],['place','Place']],ordering)}</div>
 <div id="wl-list"></div>`,refs(L.index,'Matrix index'));
}
function draw(){
 const box=$('wl-list');if(!box)return;
 const q=A.clean(filter).split(' ').filter(Boolean);
 const rows=A.list(category).filter(r=>{
  if(area&&area!==r.genre)return false;
  if(!q.length)return true;
  const search=A.clean([r.name,r.place,r.genre,r.code,describe(category,A.entry(category,r.i))].join(' '));
  return q.every(v=>search.includes(v));
 });
 if(ordering!=='code')rows.sort((a,b)=>String(a[ordering]||'').localeCompare(String(b[ordering]||''),'en',{numeric:true})||a.name.localeCompare(b.name))
 const size=12,last=Math.max(0,Math.ceil(rows.length/size)-1);page=Math.min(last,Math.max(0,page));
 const start=page*size;
 box.innerHTML=`<div class="t-line wl-pages"><span role="status">${rows.length?((start+1)+'–'+Math.min(start+size,rows.length)+' of '+rows.length):'No matches'}</span>
 <div>${btn('clear','Clear')}${btn('back','Previous','small',page?'':'disabled')}${btn('more','Next','small',page<last?'':'disabled')}</div></div>
 <div class="wl-items">${rows.slice(start,start+size).map(r=>`<article><small>${esc(r.genre)} · ${esc(r.code)}</small><h3>${esc(r.name)}</h3>
 ${hint(describe(category,A.entry(category,r.i)))}${btn('pick',category==='unit'?'Try in pools':category==='vessel'||category==='species'?'Try in sandbox':'Open in editor','t-link','data-group="'+category+'" data-index="'+r.i+'"')}</article>`).join('')}</div>`;
}
function adjustments(){
 setup();
 const choose=k=>select('vl-'+k,'Choose a '+k+' preset',[['','Custom or saved'],...A.list(k).map(r=>[String(r.i),r.name+' · '+r.genre])],'');
 const inputs=(from,to)=>Object.entries(L.fields).slice(from,to).map(([id,[label,min,max,step]])=>num('vl-'+id,label,preset[id],min,max,step)).join('');
 return `<div class="t-cols"><form id="vl-form" data-calc data-key="${branch()?esc(window.AtlasSkillActions.guard()):''}">
 ${card('Species',choose('species')+'<div class="t-grid">'+field('vl-lineage','Species or lineage','Describe the actor',preset.lineage,100,'required')+inputs(0,6)+'</div>'+
 hint('Affinity, adaptation and strain range from 0 to 1. Use the preset values as editable game assumptions.')+link('species','Browse 240 species'),refs(L.species,'Species rules'))}
 ${card('Vessel',choose('vessel')+'<div class="t-grid">'+field('vl-vesselName','Vessel name','Vessel',preset.vessel,100,'required')+inputs(6,11)+'</div>'+
 hint('Integrity and compatibility range from 0 to 1. Reserve stays unavailable to the builder.')+link('vessel','Browse 240 vessels'),refs(L.vessel,'Load rules'))}
 ${card('Test a request','<div class="t-grid">'+select('vl-pool','Energy source',C.resources.map(k=>[k,k[0].toUpperCase()+k.slice(1)]),pool)+inputs(11,12)+'</div>'+
 hint('This checks vessel space. Each GM action still requires enough EU in the selected pool.')+'<div class="t-row">'+btn('restore','Restore saved values')+btn('defaults','Reset preview')+'</div>')}
 </form><aside class="t-side"><section class="t-card t-feature"><div class="t-over">LOAD TEST</div><div id="vl-result" role="status"></div>
 ${btn('send','Use request in builder','primary t-full','id="vl-send"')}${btn('attach','Apply limit to current build','t-full','id="vl-attach"')}
 ${hint('Applying a limit keeps the existing energy split. Sending a request starts a single-source build. Neither spends EU.')}
 </section>${card('Timeline preset',branch()?hint(campaign().title+' · '+branch().label)+btn('save','Save species & vessel','t-full')+hint('This saves the calculator inputs. Linked skills retain the settings you approved until you link a new build.'):hint('Open a campaign to save this setup.'))}
 ${card('Calculation details','<details class="w-trace"><summary>See formulas</summary>'+L.sheets[L.vessel].slice(13).map(r=>'<div>'+esc(r[0].v)+'<code>'+esc(r[1].f)+'</code>'+hint(r[3].v)+'</div>').join('')+'</details>')}</aside></div>`;
}
function show(){
 const el=$('vl-result');if(!el)return;
 $('vl-attach').disabled=$('vl-send').disabled=true;
 try{
  const r=L.compute(preset),eu=n=>fmt(n)+' EU';
  const status=r.limit?fmt(100*r.ratio)+'%':'Unavailable';
  el.innerHTML='<h2>'+esc(r.status)+'</h2>'+pair('Species limit',eu(r.supported))+pair('Vessel limit',eu(r.matched))+pair('Safe ceiling',eu(r.limit))+
   pair('Used + reserved',eu(r.held))+pair('Available to builder',eu(r.free),'t-success')+pair('Load',status)+bar(r.ratio)+
   pair('Total with request',eu(r.total))+(r.deficit>1e-9?hint('Reduce the load by '+eu(r.deficit)+'.',true):pair('Headroom',eu(r.spare)))+
   pair('Campaign balance',branch()?.pools[pool]==null?'Unknown':eu(branch().pools[pool]));
  $('vl-attach').disabled=r.free<.000001;
  $('vl-send').disabled=$('vl-attach').disabled||preset.request<=0||r.deficit>1e-9;
  U.summary('Vessel load',status);
 }catch(e){el.innerHTML=hint(e.message,true);U.summary('Vessel load','Check inputs')}
}
function limits(change){
 setup();if(change)Object.assign(preset,change);
 closeDialog();U.views.energy.section='load';go('energy');
}
function open(k,q=''){
 setup();if(Object.hasOwn(A.groups,k))category=k;
 area='';page=0;filter=q;window.AtlasWorldUI.open('catalogue');
}
function use(k,i){
 const d=A.entry(k,i);
 if(k==='vessel'||k==='species')return limits(d);
 if(k==='unit')return window.AtlasSandbox.applyUnit(d);
 window.AtlasWorldUI.preset(k,d,A.list(k)[i].code);
}
document.addEventListener('input',e=>{
 if(e.target.id==='wl-query'){filter=e.target.value;page=0;draw()}
 if(e.target.form?.id!=='vl-form'||e.target.tagName==='SELECT')return;
 const key=e.target.id.slice(3);
 preset[key==='vesselName'?'vessel':key]=e.target.type==='number'?e.target.valueAsNumber:e.target.value;
 show();
});
document.addEventListener('change',e=>{
 const id=e.target.id;
 if(id==='wl-order'){ordering=e.target.value;page=0;draw()}
 if(id==='wl-area'){area=e.target.value;page=0;draw()}
 if(id==='vl-pool'){pool=e.target.value;show()}
 if(['vl-species','vl-vessel'].includes(id)&&e.target.value!=='')use(id.slice(3),Number(e.target.value));
});
document.addEventListener('click',ev=>{
 const target=ev.target.closest('[data-library]');if(!target||memberPage&&!window.AtlasCloud?.eligible())return;
 const {library:a,group,index,query}=target.dataset;
 try{
  if(a==='browse')return open(group,query);
  if(a==='limits')return limits();
  if(a==='pick')return use(group,Number(index));
  if(a==='clear')return open(category);
  if(a==='back'||a==='more'){page+=a==='more'?1:-1;draw();$('wl-list').scrollIntoView({block:'start'});return}
  if(!$('vl-form')||owner!==U.scope())throw Error('Reopen the sandbox');
  if(a==='restore'||a==='defaults'){preset={...(a==='restore'&&branch()?.vesselPreset||L.defaults)};render();return}
  if(!$('vl-form').reportValidity())return;
  const d={...preset},r=L.compute(d);
  if(a==='save'){
   if(!branch()||$('vl-form').dataset.key!==window.AtlasSkillActions.guard())throw Error('Timeline changed. Review this preset.');
   if(updateBranch(b=>{b.vesselPreset=d}))toast('Species and vessel saved on this timeline.');
  }else if(a==='attach'||a==='send'){
   if(!r.free||a==='send'&&(!d.request||r.deficit>1e-9))throw Error('Check vessel capacity');
   window.AtlasEnergy.withLimit(d,a==='send'?pool:'');
  }
 }catch(e){toast(e.message)}
});
window.AtlasLibraryUI={summary,browse,draw,link,adjustments,show,limits,reset(){owner='';preset=null;filter='';area=''}};
})();
