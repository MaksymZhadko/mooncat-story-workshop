/* Branch-local world editor and a guided, explicitly new campaign. */
(function(){
'use strict';
const U=window.AtlasUI,W=window.AtlasWorldRules,S=window.AtlasStories,T=window.AtlasSkillActions;
const {card,pair,hint,num,field,select,refs}=U;
const stories=window.CrossroadsLibrary.stories,book=code=>stories.find(s=>s.code===code);
const tabs=[['story','Story builder'],...Object.entries(W.models).filter(([k])=>k!=='unit').map(([k,m])=>[k,m.label]),['codex','World library'],['catalogue','Reference library'],['ledger','Turn analysis']];
const steps=['World','Appearance','Stats & EU','Mythology','Review'];
const liveUI=window.AtlasTurnUI,L=window.AtlasWorldTurns;
const library=window.AtlasLibraryUI,atlas=window.AtlasWorldAtlas;
const names=C.resources.map(k=>k[0].toUpperCase()+k.slice(1));
let scope,plan,step,source,drafts,editing,origins,setting;
function reset(){
 scope=U.scope();plan=S.setup();step=0;setting=branch()?atlas.resolve(campaign()):null;
 source=setting?.story?.code||'';drafts={};editing={};origins={};
}
function ensure(){
 if(scope!==U.scope()){reset();return}
 const p=branch()?atlas.resolve(campaign()):null;
 if(p?.code!==setting?.code||p?.title!==setting?.title){
  setting=p;source=p?.story?.code||'';drafts={};editing={};origins={};
 }
}
function preset(k,data,code){
 ensure();drafts[k]=structuredClone(data);delete editing[k];origins[k]=code;
 open(k);
}
function template(k,code){
 const s=book(code);
 if(k==='story'){plan=S.setup(s);step=0}
 else{drafts[k]=s?S.inspiration(s)[k]:W.defaults(k);delete editing[k];origins[k]=s?.code||''}
}
function open(k,code,el){
 if(!tabs.some(([t])=>t===k))return;
 ensure();
 if(code&&book(code)){source=code;template(k,code)}
 else if(k==='story'&&el?.dataset.genre){
  template('story','');source='';plan.scene.genre=el.dataset.genre.slice(0,80);
  plan.scene.reference=(el.dataset.reference||'').slice(0,100);
 }
 closeDialog();ui.section=k;go('world');
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-world]');if(!el||memberPage&&!window.AtlasCloud?.eligible())return;
 if(el.dataset.world==='unit'){window.AtlasSandbox.open();return}
 open(el.dataset.world,el.dataset.code,el);
});
const button=(a,label,cl='',extra='')=>`<button type="button" class="${cl}" data-tool="${a}" ${extra}>${esc(label)}</button>`;
const long=(k,label,value)=>`<label class="w-wide">${esc(label)}<textarea rows="3" name="${k}" id="${k}" maxlength="1200">${esc(value)}</textarea></label>`;
const grid=html=>'<div class="t-grid">'+html+'</div>';
const ctrl=(pre,f,d)=>{
 const key=pre+'-'+f.id,v=d[f.id];
 if(f.options)return select(key,f.label,f.options,String(v));
 if(f.flag)return U.check(key,f.label,!!v);
 if(f.min!==undefined)return num(key,f.label+(f.step==='any'&&f.max===1?' · 0–1':''),Number.isFinite(v)?v:'',f.min,f.max,f.step);
 return f.wide?long(key,f.label,v):field(key,f.label,'',v);
};
const sections=(k,d,pre='card',parts=W.models[k].parts)=>parts.map(p=>card(p.title,
 '<div class="t-grid '+(p.fields.length===3?'t-three':'')+'">'+p.fields.map(f=>ctrl(pre,f,d)).join('')+'</div>')).join('');
function readout(k,d){
 const m=W.models[k],v=W.evaluate(k,d);
 return m.outputs.map(o=>pair(o.label,W.format(v[o.id],o.unit))).join('')+
  '<details class="t-detail w-trace"><summary>See formulas</summary>'+m.outputs.map(o=>'<div><b>'+esc(o.address+' · '+o.label)+'</b><code>'+esc(o.formula)+'</code>'+hint(o.rule)+'</div>').join('')+'</details>';
}
function examples(k){
 const code=k==='story'?plan.story:origins[k],s=book(code);
 return `<section class="t-card w-shelf"><div class="w-source">
 ${select('world-example','Start from',['Blank world',...stories.map(s=>[s.code,s.title])].map((o,i)=>i?o:['',k==='story'?'Original world':'Studio example']),code||'')}
 ${button('template',k==='story'?'Load story':'Load example','w-load')}</div>
 ${s?'<div class="w-caption"><span>'+esc(s.genre+' · '+s.world.region)+'</span><button type="button" class="t-link" data-pool-story="'+esc(s.code)+'">View story pools ↗</button></div>':''}
 </section>`;
}
function selectCard(id){
 const k=ui.section;
 if(!id)template(k,'');
 else{
  const r=branch()?.codex?.find(x=>x.id===id&&x.kind===k);if(!r)return;
  W.evaluate(k,r.inputs);drafts[k]=structuredClone(r.inputs);origins[k]='';
  if(k==='dice'){drafts.dice.first=drafts.dice.second=0;delete editing[k]}else editing[k]=r.id;
 }
 render();
}
function editor(k){
 if(!drafts[k]){
  template(k,source);
  const b=branch(),r=b?.codex?.find(x=>x.id===b.heroCard&&k==='actor')||b?.codex?.find(x=>x.kind===k);
  if(k==='dice'&&b)drafts.dice=atlas.sample(campaign(),b).dice;
  if(r&&k!=='dice'){editing[k]=r.id;drafts[k]=structuredClone(r.inputs)}
 }
 const m=W.models[k],d=drafts[k],live=branch(),id=editing[k];
 const current=live?.codex?.find(x=>x.id===id);
 const command=L.options(current||{kind:k,inputs:d}).find(([a])=>a==='apply');
 const helper=k==='monster'&&live?.game?button('combat-stats','Use my GM attack and armor','small'):
  k==='dice'&&live?.codex?.some(r=>r.kind==='actor')?select('check-actor','Use a physical check bonus',[['','Choose an actor'],...live.codex.filter(r=>r.kind==='actor').map(r=>[r.id,r.title+' · '+(r.live?.stats.bonus??r.value.modifier)])],''):'';
 const roll=k==='dice'?'<div class="t-row">'+[4,6,8,10,12,20,30,100].map(n=>button('faces','d'+n,'small','data-n="'+n+'"')).join('')+'</div>':'';
 return `<div class="t-cols"><form data-calc id="world-edit" data-key="${live?esc(T.guard()):''}">
 ${liveUI.editorHead(k,id)}<div class="t-row">${library.link(k,'Browse 240 '+m.label.toLowerCase())}${k==='actor'?'<button type="button" data-library="limits">Species & vessels</button><button type="button" data-action="go" data-id="social">Link NPC ↗</button>':''}</div>${examples(k)}
 <div class="w-head"><h2>${esc(m.sheet)}</h2>${hint(m.summary)}${roll}${helper}</div>
 ${sections(k,d)}
 </form>
 <aside class="t-side"><section class="t-card t-feature"><div class="t-line"><h2>Preview</h2>${refs(m.sheet,'Worksheet')}</div>
 ${k==='dice'?button('roll','Roll dice','primary t-full'):''}
 <div id="world-output" role="status"></div>
 <div class="t-row">${button('json','Export JSON','small')}${button('fresh','Reset','small')}</div></section>
 ${card(live?'Save to timeline':'Sandbox only',live?
  hint(campaign().title+' · '+live.label)+field('w-source','Source or decision','Where did this come from?',id?live.codex?.find(z=>z.id===id)?.source||'':'Player review · '+(book(origins[k])?.title||origins[k]||'World studio'),500)+
  '<div class="t-row">'+button('record',id?'Save changes':k==='dice'?'Log roll in GM':'Save to codex','primary')+(id?button('duplicate','Save as new'):'')+'</div>'+
  (command?(live.game?'<div class="w-act">'+hint('Confirmation saves the card and resolves one GM turn. Save any edits before using a linked card.')+button('apply',command[1],'t-full')+'</div>':'<button data-action="go" data-id="session">Set up local GM</button>'):'')+
  '<button type="button" class="t-link" data-section="codex">Open world library →</button>':
  hint('Unsaved drafts last until you reload or change timelines. Export a copy, or create a campaign to keep records.')+'<button type="button" data-section="story">Build a story</button>')}
 </aside></div>`;
}
function codex(){
 const records=branch()?.codex||[];
 return liveUI.libraryIntro()+card('World library',hint(branch()?campaign().title+' · '+branch().label+' · '+records.length+' saved records. Each saved card follows the GM clock. Original inputs stay in Details.':'Open a campaign to keep a codex on that timeline.')+
 '<div class="t-row">'+button('codex-json','Export records','small',records.length?'':'disabled')+'<button data-tool="new-record" data-kind="actor">New actor</button><button data-tool="new-record" data-kind="myth">Add a myth</button></div>'+
 '<div class="t-grid w-entries">'+[...records].reverse().map(x=>{
  const m=W.models[x.kind];
  return '<article class="t-item"><div class="t-over">'+esc(m.label)+'</div><h3>'+esc(x.title)+'</h3>'+
   liveUI.info(x)+hint(x.source)+'<details class="t-detail"><summary>Details and results</summary>'+
   m.inputs.map(f=>pair(f.label,x.inputs[f.id])).join('')+m.outputs.map(f=>pair(f.label,W.format(x.value[f.id],f.unit))).join('')+
   hint((x.at||'Automatic template')+' · '+x.id)+'</details>'+
   button('reopen',x.kind==='dice'?'Set up a new roll':'Edit record','small','data-id="'+esc(x.id)+'"')+'</article>';
 }).join('')+'</div>'+(records.length?'':hint('Save a beast, a place in the realm ladder, a legend or another entry to see it here.')));
}
function storyPanel(s){
 const i=S.inspiration(s),m=i.myth;
 return `<div class="tool tool-world">${card(esc(m.name),'<div class="t-over">'+esc(m.deity+' · '+m.domain)+'</div><p>'+esc(m.origin)+'</p>'+
  hint(m.dissent)+pair('Local rite',m.rite)+pair('Mystery',m.hook)+pair('Beast',i.beast.name)+pair('Realm',i.realm.stage+' → '+i.realm.next)+
  '<div class="t-row"><button class="primary" data-world="story" data-code="'+esc(s.code)+'">Build a new story</button><button data-pool-story="'+esc(s.code)+'">Sandbox pools</button></div>'+
  '<div class="t-row">'+tabs.slice(1,-3).map(([k,n])=>'<button class="small" data-world="'+k+'" data-code="'+esc(s.code)+'">'+n+'</button>').join('')+'</div>'+
  hint('Optional world material. Opening a template leaves your current playtest intact.'))}</div>`;
}
function worldStep(d){
 return examples('story')+card('Setting',grid(field('scene-title','Story title','Give this story a name',d.title,120)+field('scene-genre','Genre','Fantasy, Murim, science fiction…',d.genre,80)+
 field('scene-region','Region','Kingdom or district',d.region)+field('scene-place','Opening location','Where do I begin?',d.place)+
 field('scene-faction','First faction','Guild, clan, company…',d.faction)+field('scene-tone','Tone','Optional',d.tone)+
 long('scene-premise','Central conflict',d.premise)+long('scene-world','History and geography',d.world)+long('scene-opening','Opening scene · first person',d.opening)+
 field('scene-reference','Inspiration or book','Optional',d.reference,100,'list="new-books"')+window.AtlasCastUI.bookChoices()));
}
const opt=(key,label,v,max=1e12,step='any')=>`<label>${label}<input type="number" id="scene-${key}" name="scene-${key}" min="0" max="${max}" step="${step}" placeholder="Unknown" value="${esc(v)}"></label>`;
function characterStep(d){
 const a=plan.actor,p=W.models.actor.parts;
 return sections('actor',a,'actor',p.slice(0,1))+card('Age and perspective',grid(opt('age','Current age',d.age,1000000,1)+long('actor-voice','Voice and manner',a.voice)+long('actor-secret','Private knowledge',a.secret)))+sections('actor',a,'actor',[p[1]]);
}
function statsStep(d){
 return sections('actor',plan.actor,'actor',W.models.actor.parts.slice(3))+
 card('Starting resources',grid(num('scene-hp','HP',d.hp,1,1e6,1)+num('scene-stamina','Stamina',d.stamina,0,100,1)+num('scene-gold','Gold',d.gold,0,1e9,1)+button('suggest','Use suggested HP','w-load')))+
 card('Starting energy',hint('Enter confirmed EU. Blank means unknown. Zero explicitly sets an empty pool.')+'<div class="t-grid t-three">'+C.resources.map((k,i)=>opt(k,names[i]+' · EU',d[k])).join('')+'</div>')+
 card('World clock','<div class="t-grid t-three">'+num('scene-minute','Elapsed minutes',d.minute,0,1e12,1)+num('scene-days','Days per month',d.days,1,400,1)+num('scene-months','Months per year',d.months,1,100,1)+'</div>');
}
function mythStep(){
 return card('World mythology',U.check('w-myth','Use my own founding myth',plan.useMyth)+hint('Leave this off for a suggested myth from the matched setting. A tradition grants no powers.'))+
  (plan.useMyth?sections('myth',plan.myth,'myth'):'');
}
function review(d){
 const a=plan.actor;
 return card('World library',hint('Automatic cards include your actor, a myth, a beast, a monster, an herb, an affliction, a device and a realm. Review them before taking a GM action.')+pair('Matched setting',atlas.resolve(d).title))+card('Opening chapter','<h3>'+esc(d.title)+'</h3>'+pair('World',d.genre+' · '+d.region)+pair('Location',d.place)+pair('Faction',d.faction)+
  '<p>'+esc(d.premise)+'</p>'+hint(d.world)+'<p>'+esc(d.opening)+'</p>')+
 card('My character',pair('Name',a.name)+pair('Identity',[a.lineage,a.role,a.pronouns,d.age].filter(x=>x!=='').join(' · '))+hint([a.height,a.build,a.skin,a.hair,a.eyes,a.pose,a.garb,a.marks].filter(Boolean).join(' · '))+hint(a.motive)+
 pair('HP / Stamina / Gold',[d.hp,d.stamina,d.gold].join(' / '))+C.resources.map((k,i)=>pair(names[i],d[k]===''?'Unknown':fmt(d[k])+' EU')).join(''))+
 (plan.useMyth?card('Founding myth','<p class="w-lines">'+esc(S.mythText(plan.myth))+'</p>'):'');
}
function wizard(){
 const body=[worldStep,characterStep,statsStep,mythStep,review][step](plan.scene);
 return `<div class="w-steps">${steps.map((n,i)=>button('step',(i+1)+' · '+n,'','data-step="'+i+'" aria-pressed="'+(step===i)+'"')).join('')}</div>
 <div class="t-cols"><form data-calc id="world-plan">${body}
 <div class="t-line">${step?button('step','← Back','','data-step="'+(step-1)+'"'):'<span></span>'}
 ${step<4?button('step','Next · '+steps[step+1]+' →','primary','data-step="'+(step+1)+'"'):button('create','Create new campaign','primary')}</div>
 </form><aside class="t-side"><section class="t-card t-feature"><div class="t-over">New campaign · ${step+1} / 5</div>${U.bar((step+1)/5)}
 <div id="world-output" role="status"></div></section>
 ${card('How this starts',hint('Templates copy a setting, a proposed character and initial balances. Review these before creating a fresh timeline. Skills and past actions are never assumed.')+
 hint('Unsaved edits last until a reload or a timeline change. A loaded template replaces this draft.')+button('plan-json','Export setup','small'))}
 </aside></div>`;
}

function output(){
 if(ui.section==='catalogue')return library.draw();
 const el=$('world-output');if(!el)return;
 const k=ui.section;
 try{
  if(k==='story'){
   const d=plan.scene,a=plan.actor;
   el.innerHTML='<h2>'+esc(d.title||'Untitled story')+'</h2>'+pair('Setting',[d.genre,d.region,d.place].filter(Boolean).join(' · '))+
    pair('Protagonist',a.name||'Unspecified')+pair('Tradition',plan.useMyth?plan.myth.name:'None')+
    (step===3&&plan.useMyth?readout('myth',plan.myth)+refs(W.models.myth.sheet):
    step>=1?readout('actor',a)+refs(W.models.actor.sheet):hint(d.premise||'Start from a story or write an original world.'))+
    (step===4?hint('This creates a new campaign in '+(memberPage?'your GitHub account.':'this browser.')):'');
   U.summary('Step '+(step+1)+' of 5',steps[step]);
  }else{
   const d=drafts[k],o=W.models[k].outputs[k==='dice'?1:0];
   el.innerHTML=readout(k,d);
   U.summary(o.label,W.format(W.evaluate(k,d)[o.id],o.unit));
  }
 }catch(e){el.innerHTML=hint(e.message,true);U.summary('Preview','Check fields')}
}
const ui=U.views.world={section:'story',mount:output,
 input(el,type){
  const k=ui.section;
  if(el.id==='check-actor'&&type==='change'&&el.value){
   const r=branch().codex.find(x=>x.id===el.value&&x.kind==='actor');
   drafts.dice.modifier=r.live?.stats.bonus??W.evaluate('actor',r.inputs).modifier;$('card-modifier').value=drafts.dice.modifier;output();return;
  }
  if(!el.name||!el.form||!['world-plan','world-edit'].includes(el.form.id))return;
  if(el.name==='w-myth'){if(type==='change'){plan.useMyth=el.checked;render()}return}
  const [p,key]=el.name.split('-'),d=p==='card'?drafts[k]:plan[p];
  if(!d||!Object.hasOwn(d,key))return;
  d[key]=el.type==='checkbox'?Number(el.checked):el.type==='number'?(el.value===''?'':el.valueAsNumber):key==='mode'?Number(el.value):el.value;
  if(k==='dice'&&['mode','sides'].includes(key)){d.first=d.second=0;$('card-first').value=$('card-second').value=0}
  output();
 },
 submit(){},
 click(a,el){
  const k=ui.section,d=drafts[k];
  if(a==='template'){source=$('world-example').value;template(k,source);render();return}
  if(a==='fresh'){template(k,origins[k]);render();return}
  if(a==='step'){
   if(+el.dataset.step>step&&!$('world-plan').reportValidity())return;
   step=Number(el.dataset.step);U.switchTab('story');return;
  }
  if(a==='suggest'){plan.scene.hp=W.evaluate('actor',plan.actor).health;render();return}
  if(a==='create'){
   const c=S.create(plan);
   if(write(()=>{state.campaigns.push(c);state.selected=c.id})){queue=[];go('play');toast('New campaign created · '+c.title)}
   return;
  }
  if(a==='plan-json')return download('ATLAS-story.json',JSON.stringify(plan,null,2));
  if(a==='codex-json')return download('ATLAS-world.json',JSON.stringify(branch()?.codex||[],null,2));
  if(a==='json')return download('ATLAS-'+k+'.json',JSON.stringify({kind:k,inputs:d,value:W.evaluate(k,d)},null,2));
  if(a==='new-record'){template(el.dataset.kind,'');U.switchTab(el.dataset.kind);return}
  if(a==='reopen'){
   const x=branch().codex.find(x=>x.id===el.dataset.id);if(!x)throw Error('Reopen the timeline');
   W.evaluate(x.kind,x.inputs);drafts[x.kind]=structuredClone(x.inputs);origins[x.kind]='';
   if(x.kind==='dice'){drafts.dice.first=drafts.dice.second=0;delete editing.dice}else editing[x.kind]=x.id;
   U.switchTab(x.kind);return;
  }
  if(a==='combat-stats'){
   const v=window.AtlasEngine.stats(branch().game);d.strike=v.attack;d.armor=v.armor;render();return;
  }
  if(a==='faces'){d.sides=Number(el.dataset.n);d.first=d.second=0;render();return}
  if(a==='roll'){
   const next=W.die(d);W.evaluate('dice',next);Object.assign(d,next);
   $('card-first').value=d.first;$('card-second').value=d.second;output();return;
  }
  if(!['record','duplicate','apply'].includes(a))return;
  const form=$('world-edit');if(!form.reportValidity())return;
  if(!branch()||form.dataset.key!==T.guard())throw Error('Timeline changed. Reopen this entry.');
  const note=$('w-source').value.trim();if(!note)throw Error('Enter a source or decision');
  if(a==='apply'){
   const prior=branch().codex?.find(x=>x.id===editing[k]);
   if(prior&&W.models[k].inputs.some(f=>d[f.id]!==prior.inputs[f.id]))throw Error('Save your changes before resolving a turn');
   const r=prior||L.createEntry(k,d,note);
   if(liveUI.apply(r,form.dataset.key,'apply',!prior)){
    editing[k]=r.id;render();
   }
   return;
  }
  let saved;
  if(updateBranch((b,c)=>{
   saved=W.save(b,k,d,note,a==='record'?editing[k]:null);
   if(b.heroCard===saved.id)c.character.name=saved.title;
  })){
   if(k==='dice')d.first=d.second=0;else editing[k]=saved.id;
   render();toast('Saved · '+saved.title);
  }
 }};
window.worldView=()=>{
 ensure();const k=ui.section;
 return U.tabs('world','World studio','<span>'+(branch()?.codex?.length||0)+' records</span><button type="button" class="t-link" data-world="unit">EU pools ↗</button>',tabs,k,
   k==='story'?wizard():k==='catalogue'?library.browse():k==='codex'?codex():k==='ledger'?liveUI.ledger():editor(k));
};
window.AtlasWorldUI={open,storyPanel,reset,selectCard,preset};
})();
