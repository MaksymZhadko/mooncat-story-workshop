/* All skill controls address a campaign, branch, revision and stable skill ID. */
(function(){
'use strict';
const A=window.AtlasCasting,U=window.AtlasUI,T=window.AtlasSkillActions;
const {select,field,num,hint,check,pair,card,bar,tabs,refs}=U;
const panels=[['reference','Worksheets'],['campaign','Live GM'],['data','Campaign data'],['catalog','Books & genres']];
const stories=window.CrossroadsLibrary.stories;
const powerNames=new Map((builtInMatrix['Power Ontology']||[]).slice(3).map(r=>[r[0].v,r[2].v]));
const genreSheets=(builtInMatrix['Genre Profiles']||[]).slice(3);
const sourceTitles=(builtInMatrix['World Index']||[]).slice(3);
const records=[
 ...stories.map(s=>({title:s.title,genre:s.genre,code:s.code,category:'Playable',note:s.pitch,system:s.rules.sheet,book:s,
  detail:s.hero.active.name+' · '+s.hero.active.effect+' / '+s.hero.passive.name+' · '+s.hero.passive.effect})),
 ...sourceTitles.map((r,i)=>({title:r[3].v,genre:r[2].v,code:r[0].v,category:'Reference',note:r[5].v,system:'World Index',idx:i+3,
  detail:(String(r[4].v).match(/P\d{4}/g)||[]).map(k=>k+' '+(powerNames.get(k)||'')).join(' · ')||'No documented power links'})),
 ...genreSheets.map((r,i)=>({title:r[1].v,genre:r[1].v,code:r[0].v,category:'Genre profile',note:r[2].v,system:'Genre Profiles',idx:i+3,detail:r[3].v+' · '+r[4].v}))
];
const choices=[...new Set([...genres.map(g=>g[0]),...records.map(x=>x.genre)])].sort();
const list=(id,values)=>'<datalist id="'+id+'">'+values.map(v=>'<option value="'+esc(v)+'"></option>').join('')+'</datalist>';
const bookChoices=()=>list('new-books',records.filter(x=>x.category!=='Genre profile').map(x=>x.title));
const genreChoices=()=>list('genre-choices',choices);
const resources=()=>[['stamina','Physical · stamina only'],...C.resources.map(k=>[k,A.poolTitle(k)+' · '+(branch().pools[k]==null?'unknown':fmt(branch().pools[k])+' EU')])];
const learn=()=>select('powerSource','Energy source',resources(),A.sourceFor(branch().pools))+
 '<small>8 stamina per use. Base EU at rank 1 is 6 for Strike, 5 for Ward, 8 for Fury and 7 for Remedy. Physical techniques use 0 EU.</small>';
const button=(action,label,id='',cls='small',disabled=false)=>'<button type="button" class="'+cls+'" data-gm="'+action+'" data-skill="'+esc(id)+'" data-scope="'+esc(branch()?T.guard():'')+'" '+(disabled?'disabled':'')+'>'+esc(label)+'</button>';
const sourceText=p=>p.x?[['Qi',p.x.qi],['Mana',p.x.mana],[p.x.auxSource,p.x.aux]].filter(([,n])=>n>0).map(([k,n])=>fmt(n)+' '+k).join(' + '):'Physical';
const metric=(label,value)=>'<div><small>'+esc(label)+'</small><b>'+esc(value)+'</b></div>';
const goButton=(where,label)=>'<button type="button" data-action="go" data-id="'+where+'">'+label+'</button>';
const error=msg=>{if($('dialog').open){
 let el=$('gm-error');
 if(!el){el=document.createElement('p');el.id='gm-error';el.setAttribute('role','alert');$('dialog-body').prepend(el)}
 el.textContent=msg;$('dialog').scrollTop=0;
 }else toast(msg)};
const dialog=(name,body)=>{openDialog(name,'<div class="tool tool-rules gm-dialog">'+body+'</div>');$('dialog').scrollTop=0};
function entry(p,compact=false){
 const {s,m,r}=p,active=s.mode==='Active',details=active?'<div class="gm-metrics">'+
  metric(sourceText(p),fmt(p.cost)+' EU')+metric('Cooldown',r.cooldown+' min')+metric('Use XP','+'+p.xp+' each')+
  metric(r.triggerKind,m.recorded?'Proposed':m.evidence+' / '+r.threshold)+'</div>':'';
 return '<div class="gm-entry">'+details+(!s.rule?hint('Earlier save · original stamina cost. Use Edit skill to assign an energy source.'):'')+
  (active?hint(p.readyNow?'8 stamina · XP goes to character and skill.'+(p.propose?' This use can create a candidate.':'')+(branch().game.foe?' Your opponent may counter.':''):p.reasons.join(' · '),!p.readyNow):
   hint('Passive bonus applies through the GM. No activation cost.'))+
  '<div class="t-row">'+(active?button('cast','Use '+s.name,s.id,'primary',!p.readyNow):'')+
  button('inspect','Calculation',s.id)+button('edit','Edit skill',s.id)+
  (!compact&&r.resource==='build'?button('load','Open build',s.id):'')+'</div></div>';
}
function quick(){
 const b=branch();
 if(!b)return goButton('library','Open a campaign');
 if(!b.game)return '<button data-panel="Skills">Start local GM</button>';
 const m=A.summary(b),items=b.game.skills.filter(s=>s.mode==='Active');
 return '<div class="tool tool-progression gm-quick">'+(items.map(s=>'<div class="t-item"><b>'+esc(s.name)+'</b> · '+s.effect+' · Rank '+s.rank+entry(A.preview(b,s.id,m),true)+'</div>').join('')||hint('Learn an active skill in your skill book.'))+
  '<div class="t-row">'+button('book','Skill book')+button('live','Live GM matrix')+'</div></div>';
}
function openQuick(){dialog('Use a learned skill',quick())}
function receipt(e){
 const v=e.cast;
 return '<details class="t-detail gm-receipt"><summary>Turn details · '+esc(v.name)+'</summary>'+
  pair('Turn / start minute',e.engine?.turn+' / '+v.minute)+pair('Source EU',fmt(Number(v.cost)))+
  Object.entries(v.before||{}).map(([k,n])=>pair(A.poolTitle(k),fmt(Number(n))+' → '+fmt(Number(v.after?.[k])))).join('')+
  pair('Delivered / upkeep / effect',[v.delivered,v.upkeep,v.effect].map(n=>fmt(Number(n))).join(' / '))+
  pair('Cooldown ends at minute',v.ready)+pair('Character / skill XP','+'+e.engine?.xp+' / +'+v.xp)+
  pair('Novelty / mastery',fmt(Number(v.novelty))+' / '+fmt(v.mastery*100)+'%')+
  pair(v.kind,v.candidate?'Candidate recorded':v.recorded?'Previously proposed':v.count+' / '+v.threshold)+
  (Array.isArray(v.trace)?v.trace.map(t=>pair(t.sheet+'!'+t.cell,t.value)).join(''):'')+
  '<small>'+esc(e.id)+' · '+esc(e.source)+'</small></details>';
}
function live(){
 const b=branch(),c=campaign(),g=b?.game;
 if(!b)return card('No campaign selected',hint('Select a save or open a demo and use Copy to Studio.')+'<div class="t-row">'+goButton('library','My campaigns')+goButton('lab','Test Lab')+'</div>');
 if(!g)return card(esc(c.title),hint('Confirm your character and starting values to resolve skills.')+'<button data-panel="Skills">Set up local GM</button>');
 const m=A.summary(b),last=b.events.filter(e=>e.cast).reverse(),pools=C.resources.filter(k=>b.pools[k]!=null);
 const lines=g.skills.map(s=>{
  const p=A.preview(b,s.id,m);
  return '<article class="t-item"><div class="t-line"><h3>'+esc(s.name)+'</h3><span class="t-badge">'+s.mode+' · '+s.effect+' '+s.rank+'</span></div>'+
    pair('Skill XP',fmt(p.m.xp)+' / '+fmt(p.r.required))+bar(p.m.xp/p.r.required)+entry(p)+'</article>';
 }).join('');
 const report=last.length?'<section class="t-card gm-log"><div class="t-line"><h2>Resolved uses</h2>'+button('history','Full ledger')+'</div>'+
 last.slice(0,8).map(e=>'<article class="t-item"><p>'+esc(e.text)+'</p>'+receipt(e)+'</article>').join('')+'</section>':'';
 return '<div class="t-cols"><div>'+card('Skills on this timeline','<div class="t-row">'+button('book','Manage skills')+
  goButton('energy','Energy builder')+button('names','Edit names')+'</div>'+
  (lines||hint('No learned skills yet. Open Manage skills to record one.')),'<span class="t-badge">Turn '+g.turn+'</span>')+report+
  '</div><aside class="t-side">'+card(esc(c.title),hint((c.character.name||'Character unspecified')+' · '+c.genre+' · '+b.label)+
   (c.reference?pair('Book',c.reference):'')+pair('Character XP',fmt(g.xp))+pair('Stamina',g.stamina+' / 100')+
   pair('Game minute',fmt(g.minute))+(pools.map(k=>pair(A.poolTitle(k),fmt(b.pools[k])+' EU')).join('')||hint('Energy balances are unknown.'))+
   '<div class="t-row"><button data-action="pools">Record balances</button><button data-panel="Turns">GM turns</button></div>')+
   card('How it resolves',hint('Each successful use takes one game minute. The cooldown starts at activation. Repeated uses lower novelty until the next game day. Victory XP goes to your character once. Unlocks go to Goals for review.')+
    '<div class="t-row">'+refs('Build Queue','Energy')+refs('Trigger Ledger','Triggers')+refs('XP Ledger','XP')+'</div>')+'</aside></div>';
}
function inspect(id){
 const b=branch(),p=A.preview(b,id);
 const trace=p.readyNow&&memberPage?A.workbook(builtInMatrix,campaign(),b,p,'PREVIEW-EVENT','PREVIEW-BUILD').trace:[];
 const outcome=p.readyNow?'Ready for this turn':'Blocked · '+p.reasons.join(' · ');
 const figures=p.rows.map(row=>'<div class="gm-formula">'+pair(row.name,typeof row.value==='number'?fmt(row.value):row.value)+
  '<small>'+esc(row.reason)+'</small><code>'+esc(row.formula)+'</code><small>A '+fmt(row.a)+' · B '+fmt(row.b)+' · C '+fmt(row.c)+'</small></div>').join('');
 const pool=p.x?pair('Source',sourceText(p))+pair('Delivered EU',fmt(p.energy.delivered))+pair('Upkeep',fmt(p.energy.upkeep))+
  pair('Effect budget',fmt(p.energy.effect))+Object.entries(p.budget?.demand||{}).filter(([,v])=>v).map(([k,v])=>pair(A.poolTitle(k),fmt(b.pools[k])+' − '+fmt(v)+' → '+fmt(p.budget.remaining[k]))).join(''):'';
 dialog(p.s.name+' · Calculation',hint(outcome,!p.readyNow)+hint('Preview of a successful activation. No balances have changed. '+p.r.source)+pool+
  '<div class="t-row">'+button('edit','Edit skill rules',id)+button('cast','Use skill',id,'primary',!p.readyNow)+'</div><h3>Turn formulas</h3>'+figures+
  (trace.length?'<h3>Member workbook check</h3>'+trace.map(t=>pair(t.sheet+'!'+t.cell,t.value)).join(''):''));
}
function names(c,ref){
 const b=c?.branches.find(x=>x.id===c.activeBranch);
 if(!b)throw Error('Open a campaign first');
 dialog('Edit names & book','<form id="gm-names" data-cmp="'+esc(c.id)+'" data-rev="'+b.revision+'" data-branch="'+esc(b.id)+'">'+
  field('title','Campaign title','',c.title,120,'required')+
  '<div class="t-grid">'+field('name','Character name','Unspecified',c.character.name)+field('label','Current timeline','',b.label,100,'required')+'</div>'+
  field('genre','Genre','Enter a genre',c.genre,80,'required list="genre-choices"')+genreChoices()+
  field('reference','Book or world reference','Optional',ref??c.reference??'',100,'list="gm-books"')+list('gm-books',records.filter(x=>x.category!=='Genre profile').map(x=>x.title))+
  hint('Title, character, genre and book apply to this campaign. Book and genre changes refresh unused automatic cards only. Edited cards and live records stay in place.')+
  '<button class="primary">Save names</button></form>');
}
function edit(id){
 const b=branch(),s=A.find(b,id),r=A.rule(s),opts=resources();
 if(r.build)opts.push(['build','Linked · '+sourceText({x:r.build})]);
 dialog('Edit skill rules','<form id="gm-edit" data-key="'+T.guard()+'" data-skill="'+id+'">'+field('skillName','Skill name','',s.name,100,'required')+
  '<div class="t-grid">'+select('resource','Energy source',opts,r.resource)+num('cooldown','Cooldown · game minutes',r.cooldown,1,525600,1)+'</div>'+
  '<div id="gm-rank" class="t-grid">'+num('eu','Base EU',r.eu,.000001)+num('perRank','EU per extra rank',r.perRank,0,1e8)+'</div>'+
  hint('For a mixed source or aura, build it in the Energy laboratory and select Link build to skill. Physical skills cost only stamina. Switching to a single source replaces a linked build.')+
  '<h3>Trigger</h3><div class="t-grid">'+select('triggerKind','Family',C.triggerTypes,r.triggerKind)+num('threshold','Qualifying uses',r.threshold,1,10000,1)+'</div>'+
  '<h3>XP per use</h3><div class="t-grid">'+num('base','Base XP',r.base,0,100000)+num('difficulty','Challenge',r.difficulty,0,100)+
  num('contribution','Contribution',r.contribution,0,1)+num('novelty','Initial novelty',r.novelty,0,1)+
  num('decay','Novelty loss per repeat',r.decay,0,1)+num('required','Skill XP for mastery',r.required,1,1e9,1)+'</div>'+
  field('approval','Source or GM ruling','',r.source,500,'required')+
  check('checked','I confirm access, prerequisites and these rules on this timeline.')+
  hint('Edits affect future uses. Current cooldown, XP, previous evidence and recorded turns stay intact.')+
  '<div class="t-row"><button class="primary">Save skill rules</button><button type="button" data-action="close">Cancel</button></div></form>');
 toggleRank();
}
function toggleRank(){if($('gm-rank'))$('gm-rank').hidden=['stamina','build'].includes($('resource').value)}
function link(){
 const b=branch(),skills=b?.game?.skills;
 if(!skills?.length)return dialog('Learn a skill first',hint('A saved build needs a learned skill on this timeline. The builder keeps this draft in this tab.')+button('book','Open skill book'));
 const x=window.AtlasEnergy.construction(),r=C.construction(x),access=U.F.access([x],{});
 dialog('Link build to skill','<form id="gm-link" data-key="'+T.guard()+'">'+select('targetSkill','Learned skill',skills.map(s=>[String(s.id),s.name+' · '+s.mode]))+
  (x.vesselPreset?pair('Species · vessel',x.vesselPreset.lineage+' · '+x.vessel):'')+pair('Fixed cost per use',sourceText({x})+' EU')+pair('Effect after upkeep',fmt(r.effect)+' EU')+hint(access.systems.join(' · '))+
  check('world','These systems exist in the world')+check('actor','The actor can use these sources')+check('prereq','Prerequisites are met')+check('verified','I approve this technique and its costs')+
  (r.mixed?check('mix','These sources may be combined'):'')+field('approval','Evidence or ruling','Scene, source or GM approval','',500,'required')+
  hint('Replace the selected skill’s previous cost. Balances change only when you use the active skill. Passive skills keep this build for later activation.')+
  '<button class="primary">Save linked build</button></form>');
 $('gm-link')._build=x;
}
function catalog(){
 const cats=['Playable',...(sourceTitles.length?['Reference','Genre profile']:[])];
 return card('Find a setting','<div class="t-grid t-three">'+field('catalog-query','Search books & powers','Title, power ID, concept or genre')+
  select('catalog-genre','Genre',[['','All genres'],...[...new Set(records.map(v=>v.genre))].sort()])+
  select('catalog-format','Collection',[['','All collections'],...cats])+'</div>'+
  hint('Playable books start in the Test Lab. Copy a run to Studio to use the GM. A book suggests original world cards. Skills and EU stay unchanged.')+
  '<div class="t-line"><span id="book-total" role="status"></span><div id="book-pages"></div></div><div id="gm-books-list" class="t-grid"></div>',
  '<span class="t-badge">'+stories.length+' playable · '+sourceTitles.length+' references · '+genreSheets.length+' profiles</span>');
}
function search(page=0){
 if(!$('gm-books-list'))return;
 const q=U.F.key($('catalog-query').value).split(' ').filter(Boolean),category=$('catalog-format').value,genre=$('catalog-genre').value;
 const matches=records.filter(r=>(!category||r.category===category)&&(!genre||r.genre===genre)&&q.every(k=>U.F.key([r.code,r.title,r.genre,r.detail,r.note,r.system].join(' ')).includes(k)));
 const size=12,first=page*size,shown=matches.slice(first,first+size);
 $('book-total').textContent=matches.length?String(first+1)+'–'+(first+shown.length)+' of '+matches.length+' matches':'No matches';
 $('book-pages').innerHTML=button('page','Previous',page-1,'small',!page)+button('page','Next',page+1,'small',first+size>=matches.length);
 $('gm-books-list').innerHTML=shown.map(r=>{
  const i=records.indexOf(r),demo=r.book;
  return '<article class="gm-book"><div class="mx-key">'+esc(r.code+' · '+r.category+' · '+r.genre)+'</div><h3>'+esc(r.title)+'</h3>'+
   hint(r.note)+(demo?pair('Starting EU',demo.hero.qi+' Qi / '+demo.hero.mana+' Mana'):'')+
   (r.detail.length>125?'<details class="t-detail"><summary>Linked concepts</summary>'+hint(r.detail)+'</details>':hint(r.detail))+
   '<div class="t-row">'+(demo?button('demo','Open demo',i,'primary'):button('row','Original row',i))+
   (demo?'<button data-world="story" data-code="'+esc(r.code)+'">Build story</button><button data-pool-story="'+esc(r.code)+'">EU pools</button>':
    '<button data-world="story" data-reference="'+esc(r.title)+'" data-genre="'+esc(r.genre)+'">Build story</button>'+(r.category==='Reference'?'<button data-pool-story="'+esc(window.AtlasStories.referenceKey(r.code))+'">EU pools</button>':''))+
   (campaign()&&r.category!=='Genre profile'?button('reference','Use as reference',i):'')+'</div></article>';
 }).join('')||hint('Try another title or clear the filters.');
}
function dataPanel(){
 const b=branch();
 if(!b?.game)return live();
 return card('Campaign data',hint(campaign().title+' · '+b.label+' · '+b.game.turn+' turns. Current values come directly from this timeline. A dash means that a value is unknown or inapplicable. History lists the latest 9,999 entries.')+
  '<div class="t-grid">'+select('gm-data-sheet','Campaign sheet',[...A.sheetNames,...(b.social?window.AtlasSocial.tableNames:[]),...(b.vesselPreset?['Saved vessel load']:[]),...(b.codex?.length?['World codex',...window.AtlasWorldTurns.tableNames]:[]),...(b.sandboxes?.length?['Sandbox presets']:[])])+field('gm-data-filter','Filter rows','Skill, source or event ID')+'</div>'+
  '<div id="gm-data-body"></div><button type="button" data-world="ledger" class="t-link">Open turn analysis ↗</button><div class="t-row">'+button('export','Export campaign matrix')+button('live','Manage live skills')+'</div>'+
  hint('The JSON export contains readable private data. Keep it safe. Use a campaign checkpoint to restore play.'));
}
function dataTable(page=0){
 if(!$('gm-data-body'))return;
 const target=$('gm-data-body');
 const tables=target.tables??=A.sheets(campaign(),branch());
 const [header,...rows]=tables[$('gm-data-sheet').value],term=U.F.key($('gm-data-filter').value);
 const found=rows.filter(row=>!term||U.F.key(row.join(' ')).includes(term)),first=page*25;
 $('gm-data-body').innerHTML='<div class="t-line"><small>'+found.length+' rows · '+header.length+' fields</small><div class="t-row">'+button('data-page','Previous',page-1,'small',!page)+button('data-page','Next',page+1,'small',first+25>=found.length)+'</div></div>'+
 (found.length?'<div class="mx-scroll" tabindex="0" role="region" aria-label="Campaign values"><table id="gm-values"><thead><tr>'+header.map(k=>'<th>'+esc(k)+'</th>').join('')+'</tr></thead><tbody>'+
 found.slice(first,first+25).map(row=>'<tr>'+row.map(v=>'<td>'+esc(v==null||v===''?'—':typeof v==='number'?fmt(v):v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':hint('No matching records yet.'));
}
function exportData(){
 const data=Object.fromEntries(Object.entries($('gm-data-body').tables||A.sheets(campaign(),branch())).map(([k,rows])=>[k,rows.map(row=>row.map(v=>({v:v??null,f:''})))]));

 download('ATLAS_Matrix_'+branch().id+'.json',JSON.stringify(data));
}
function matrix(section){
 return tabs('rules','Rules matrix','<span>'+esc(section==='catalog'?'Crossroads library':campaign()?.title||'Campaign tools')+'</span>',panels,section,section==='catalog'?catalog():section==='data'?dataPanel():live());
}
const jump=(path,section)=>{closeDialog();U.views[path].section=section;go(path)};
document.addEventListener('change',ev=>{if(ev.target.id==='resource')toggleRank()});
document.addEventListener('click',ev=>{
 const el=ev.target.closest('[data-gm]');if(!el||window.AtlasCloud&&!window.AtlasCloud.eligible())return;
 const a=el.dataset.gm,id=Number(el.dataset.skill),b=branch(),c=campaign();
 try{
  if(el.dataset.scope&&(!b||el.dataset.scope!==T.guard()))throw Error('Timeline changed. Reopen the tool first.');
  if(a==='cast'){
   if(T.commit({type:'cast',skill:id},el.dataset.scope))closeDialog();
  }else if(a==='quick')openQuick();
  else if(a==='names')names(el.dataset.cmp?state.campaigns.find(c=>c.id===el.dataset.cmp):c);
  else if(a==='inspect')inspect(id);
  else if(a==='edit')edit(id);
  else if(a==='link')link();
  else if(a==='book')jump('progression','book');
  else if(a==='data-page')dataTable(id);
  else if(a==='export')exportData();
  else if(a==='history')jump('energy','history');
  else if(a==='live')jump('rules','campaign');
  else if(a==='load'){
   const x=A.find(b,id).rule.build;jump('energy','builder');window.AtlasEnergy.loadBuild(x);
  }else if(a==='demo')window.openAtlasBook(records[id].code);
  else if(a==='reference')names(c,records[id].title);
  else if(a==='row'){
   if(rules!==builtInMatrix)throw Error('Use original reference in Worksheets to open the member catalog.');
   window.AtlasMatrix.inspect(records[id].system,records[id].idx);
  }else if(a==='page'){search(id);$('book-total').scrollIntoView({block:'center'})}
 }catch(e){error(e.message)}
});
document.addEventListener('submit',ev=>{
 const form=ev.target;
 if(!['gm-link','gm-edit','gm-names'].includes(form.id))return;
 ev.preventDefault();
 try{
  if(!form.reportValidity())return;
  const d=U.read(form.id);
  if(form.id==='gm-names'){
   const c=state.campaigns.find(c=>c.id===form.dataset.cmp),b=c?.branches.find(b=>b.id===c.activeBranch);
   if(!b||b.id!==form.dataset.branch||b.revision!==Number(form.dataset.rev))throw Error('Campaign changed. Reopen the editor.');
   if(write(()=>{A.rename(c,b,d);b.revision++})){closeDialog();toast('Names updated. Existing IDs and history kept.')}
   return;
  }
  if(!branch()||form.dataset.key!==T.guard())throw Error('Timeline changed. Reopen the editor.');
  const id=Number(d.targetSkill||form.dataset.skill),s=A.find(branch(),id);
  let name=s.name,r={...A.rule(s),source:d.approval};
  if(form.id==='gm-link'){
   const proof={world:d.world,actor:d.actor,prereq:d.prereq,verified:d.verified,mix:!!d.mix};
   r={...r,resource:'build',build:form._build,review:proof};
  }else{
   if(!d.checked)throw Error('Confirm the source and rules before saving');
   name=d.skillName;
   for(const k of ['resource','eu','perRank','cooldown','base','difficulty','contribution','novelty','decay','required','triggerKind','threshold'])r[k]=d[k];
   if(r.resource!=='build'){delete r.build;delete r.review}
  }
  C.validateSkillRule(r);
  if(updateBranch(b=>A.editSkill(b,id,name,r))){
   closeDialog();toast('Skill rules saved. Energy balances unchanged.');
   if(form.id==='gm-link')jump('progression','book');
  }
 }catch(e){error(e.message)}
});
window.AtlasCastUI={learn,entry,quick,openQuick,live,receipt,panels,matrix,search,dataTable,bookChoices,genreChoices};
})();
