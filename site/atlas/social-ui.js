/* Editors work against one branch revision. The sandbox is disposable. */
(function(){
'use strict';
const S=window.AtlasSocial,U=window.AtlasUI,E=window.AtlasEngine,T=window.AtlasSkillActions;
const {card,hint,pair,refs,field,num,select,bar}=U;
const {emotions,traits,bonds,needs}=C.socialKeys;
const panels=[['people','People'],['scene','Interact'],['network','Relationships'],['pledges','Promises'],['history','Journal'],['sandbox','Sandbox']];
const btn=(op,title,id='',cls='')=>`<button type="button" data-tool="${op}" data-who="${esc(id)}" class="${cls}">${esc(title)}</button>`;
const goGM='<button type="button" data-panel="Turns">Local GM ↗</button>';
const ref=(key,title)=>refs(S.rules[key].name,title||S.rules[key].title);
const badge=s=>`<span class="t-badge">${esc(s)}</span>`;
const row=(...x)=>'<div class="t-row">'+x.join('')+'</div>';
const block=(label,body,open=false)=>`<details class="so-fold" ${open?'open':''}><summary>${esc(label)}</summary>${body}</details>`;
const grid=(...x)=>'<div class="t-grid">'+x.join('')+'</div>';
const signed=n=>n>0?'+'+n:String(n);
const metrics=(keys,obj,base)=>`<div class="so-metrics">${keys.map(k=>`<div>${pair(S.cap(k),obj[k])}<div class="so-track">${bar(obj[k]/100,['anger','fear','stress','resentment','sadness','shame','jealousy'].includes(k)?'#f7b38e':'var(--tone)')}${base?`<i style="left:${base[k]}%" title="Baseline ${base[k]}"></i>`:''}</div>${base?`<small>Base ${base[k]} · ${signed(obj[k]-base[k])}</small>`:''}</div>`).join('')}</div>`;
const fields=(keys,obj,prefix)=>`<div class="t-grid t-three">${keys.map(k=>num(prefix+k,S.cap(k),obj[k],0,100,1)).join('')}</div>`;
const changes=d=>`<div class="so-changes">${Object.entries(d).filter(([,v])=>v).map(([k,v])=>`<span>${esc(S.cap(k))} <b>${signed(v)}</b></span>`).join('')||'<small>No immediate changes</small>'}</div>`;
const names=s=>s.people.map(p=>[p.id,p.name+' · '+(p.role||p.id.slice(-5))]);
const name=(s,id)=>id==='player'?'Me':S.lookup(s,id)?.name;
const draftSelector=(value)=>select('so-profile','Starting profile · 240 options',S.presets.map(p=>[p.id,p.title]),value);
const stamp=g=>E.date(g).replace(/^Year /,'Y').replace('Month ','M').replace('Day ','D');
const date=minute=>stamp({...branch().game,minute});
const fromNow=(min)=>min<0?'Past due':(min>=60?Math.floor(min/60)+'h ':'')+(min%60)+'m left';
const form=(id,body,attrs='')=>`<form data-calc id="${id}" data-key="${esc(branch()?T.guard():'')}" ${attrs}>${body}</form>`;
const action=title=>`<button class="primary t-full" type="submit">${esc(title)}</button>`;
const getPreset=id=>S.presets.find(p=>p.id===id)||S.presets[0];
let owner='',selected='',target='player',edit='',draft,mode='listen',pending='',labID='P2',journalPage=0;
function reset(){
 owner=U.scope();selected=branch()?.social?.people[0]?.id||'';target='player';edit='';draft=null;mode='listen';pending='';journalPage=0;labID='P2';
 ui.section=branch()?.game?'people':'sandbox';
}
function open(section,who=selected){
 if(selected!==who)target='player';
 selected=who;edit='';draft=null;pending='';journalPage=0;U.switchTab(section);
}
function selectNPC(s){
 return `<div class="so-choose">${select('so-person','NPC perspective',names(s),selected)}${btn('add-npc','+ Add NPC')}</div>`;
}
const line=(title,info)=>`<div class="t-line"><h3>${esc(title)}</h3>${info}</div>`;
function intro(b){
 return card('Start with a person',hint('Choose a profile or a story companion, then review their name, goals and emotional baseline. Each timeline keeps its own relationships.')+
 (!b?row('<button data-action="new" class="primary">New campaign</button>','<button data-action="go" data-id="library">Open campaign</button>'):!b.game?row(goGM,hint('Start the GM clock to save people.')):row(btn('add-npc','+ Add NPC','','primary')))+
 row(ui.section==='sandbox'?'':btn('lab','Try a scene in the sandbox'),refs(S.presetName,'240 profiles'),refs(S.sceneName,'240 situations')));
}
function sources(b){
 const story=window.AtlasWorldAtlas.resolve(campaign()).story;
 const storyOptions=(story?.companions||[]).map((p,i)=>btn('companion',p.name+' · '+p.role,String(i)));
 return (storyOptions.length?`<div>${hint('From '+story.title+' · choose a companion as a draft') }${row(...storyOptions)}</div>`:'')+
 select('so-actor','Link a World studio actor',[['','Standalone NPC'],...(b.codex||[]).filter(r=>r.kind==='actor'&&r.id!==b.heroCard&&!r.source.startsWith('Player-reviewed story builder')&&!b.social?.people.some(p=>p.id!==edit&&p.actor===r.id)).map(r=>[r.id,r.title])],draft.actor);
}
function editor(b){
 const p=draft,existing=edit!=='new',t=existing?S.connection(b.social,p.id,'player'):S.tie(p.id);
 const initial=existing?'':grid(draftSelector(p.profile||'P1'),`<div class="so-end">${btn('template-npc','Apply starting profile')}</div>`);
 const identity=card(existing?'Edit '+esc(p.name):'New NPC',initial+sources(b)+grid(field('so-name','Name','NPC name',p.name,100,'required'),field('so-role','Role','Neighbor, rival, mentor…',p.role))+
 field('so-goal','Private goal','What are they trying to change?',p.goal,300)+field('so-voice','Voice or mannerism','How do they speak?',p.voice,300)+
 grid(select('so-faction','Faction',[[ '0','No affiliation'],...b.game.factions.map(f=>[String(f.id),f.name])],String(p.faction)),select('so-contact','Contact',['Open','Needs space','No contact'],p.contact))+
 field('so-boundary','Personal limits · GM notes','Topics or situations to avoid',p.boundary,300)+
 field('so-place','Location','Leave empty for a traveling companion',p.place)+grid(num('so-start','Available from · hour',p.start,0,23,1),num('so-end','Until · hour',p.end,0,23,1))+
 hint('Equal hours allow visits at any time. Contact and location are enforced. Check written limits yourself before confirming a scene.'),refs(S.presetName,'Profiles'));
 const details=card('Emotional baseline',hint('All values run from 0 to 100. Resting emotions are personal. Current feelings gradually return to those levels.')+
 block('Personality · 6 traits',fields(traits,p.traits,'trait-'),true)+
 block('Resting emotions',fields(emotions,p.base,'base-')+row(btn('set-mood','Copy baseline to current feelings')),true)+
 block('Current feelings',fields(emotions,p.mood,'now-'))+
 block('Daily needs',fields(needs,p.needs,'need-'))+
 block('Relationship toward me',field('so-label','Relationship','Acquaintance',t.label,70,'required')+fields(bonds,t,'bond-')),
 ref('settle'));
 return form('so-editor',`<div class="t-cols"><div>${identity}${details}</div><aside class="t-side">${card('Save to this timeline',hint(campaign().title+' · '+b.label)+hint('Setup does not advance the clock. A name or role never creates shared history.')+action(existing?'Save NPC changes':'Add NPC')+row(btn('cancel-npc','Cancel')))}</aside></div>`);
}
function people(b,s,p){
 if(edit)return editor(b);
 if(!p)return intro(b);
 const t=S.connection(s,p.id,'player'),access=S.access(b.game,p),last=s.history.filter(h=>h.from===p.id).at(-1);
 const actor=b.codex?.find(r=>r.id===p.actor),f=b.game.factions.find(f=>f.id===p.faction);
 const chip=badge(access.reason);
 return `<div class="t-cols"><div>${card('People · '+s.people.length,selectNPC(s)+
 `<div class="so-person"><div class="so-avatar">${esc(Array.from(p.name)[0])}</div><div><h2>${esc(p.name)}</h2><p>${esc([p.role,t.label].filter(Boolean).join(' · '))}</p></div>${chip}</div>`+
 pair('Location',p.place||'Traveling with me')+pair('Hours',p.start===p.end?'Any time':p.start+':00 – '+p.end+':00')+
 (f?pair('Affiliation',f.name+' · '+signed(f.trust)):'')+(actor?pair('World actor',actor.title):'')+
 (p.boundary?hint('Limits · '+p.boundary,true):'')+
 row(btn('interact','Start a scene',p.id,'primary'),btn('edit-npc','Edit NPC',p.id),btn('ties','Relationships'))+
 (last?`<div class="so-quote">${esc(last.cue)}<small>Turn ${last.turn} · ${esc(last.scene)}</small></div>`:''),
 ref('access','Schedule rules'))}
 ${card('Current feelings',hint('GM view · The white marks show resting values. Only observable reactions go into the story.')+metrics(emotions,p.mood,p.base),ref('settle','Baseline'))}</div>
 <aside>${card('Toward me',metrics(bonds,t)+row(btn('ties','Edit direction')),ref('ties','Rules'))}
 ${card('Daily life',metrics(needs,p.needs),ref('needs','Rules'))}
 ${card('GM notes',pair('Goal',p.goal||'Open')+pair('Voice',p.voice||'Open')+metrics(traits,p.traits))}
 </aside></div>`;
}
const profileFields=(p,t,lab)=>block('Emotions & needs',fields(emotions,p.mood,'now-')+fields(needs,p.needs,'need-'),lab)+block('Relationship scores',fields(bonds,t,'bond-'));
function scene(b,s,p,lab){
 const demo=lab?S.person(getPreset(labID),'Rowan','NPC00000001'):null;
 if(lab)p=demo;
 const choices=S.scenes.map(([k,label])=>[k,label]);
 const filter=lab?[{id:'example',text:'Return a borrowed map'}]:s.promises.filter(q=>q.who===p.id&&q.status==='Pending');
 const perspective=lab?draftSelector(labID)+hint('Rowan · '+p.role+' · '+p.voice):selectNPC(s)+select('so-to','Who initiates?',[['player','Me'],...names(s).filter(([id])=>id!==p.id)],target)+
 (p.boundary?hint('Respect these limits · '+p.boundary,true):'');
 const main=card(lab?'Test a scene':'Plan a scene',perspective+
 grid(select('so-kind','Action',choices,lab?'listen':mode),select('so-mode','Setting',S.approaches.map(([k],i)=>[String(i),k]),'1'))+
 `<div id="so-new-promise" hidden>${field('so-text','What am I promising?','Describe a specific commitment',lab?'Return a borrowed map':'',160)}${num('so-hours','Due in game hours',24,1,8760,1)}</div>
 <div id="so-old-promise" hidden>${select('so-promise','Open promise',[['','Choose a commitment'],...filter.map(q=>[q.id,q.text])],lab?'example':pending)}${hint('Only confirm fulfillment after it actually happened in the story.')}</div>`+
 (lab?grid(num('so-visits','Earlier contacts today',0,0,100,1),num('so-hour','Time of day · hour',12,0,23,1))+profileFields(p,S.tie(p.id),false):
 hint('An NPC scene is a GM choice. Only the selected NPC’s view of the initiator changes. Activities model social effects only.'))+
 row(ref('willing'),ref('practice'),ref('standing')),refs(S.sceneName,'Situations'));
 return form('so-scene',`<div class="t-cols"><div>${main}${lab?intro(b):''}</div><aside><section class="t-card t-feature"><div class="t-line"><h2>${lab?'Sandbox result':'Turn preview'}</h2>${badge(lab?'No save':'Before save')}</div><div id="so-result" aria-live="polite"></div>
 ${lab?hint('This example never touches your campaign.'):`<button type="submit" id="so-commit" class="primary t-full" disabled>Confirm GM turn</button>`}</section>
 ${!lab&&s.history.length?card('Last scene',hint(s.history.at(-1).cue)+row(btn('journal','View journal'))):''}</aside></div>`);
}
function gather(d,keys,pre){return Object.fromEntries(keys.map(k=>[k,d[pre+k]]))}
function inputs(d,lab){
 let b=branch(),who=selected;
 if(lab){
  const p=S.person(getPreset(d['so-profile']),'Rowan','NPC00000001'),t=S.tie(p.id);
  p.mood=gather(d,emotions,'now-');p.needs=gather(d,needs,'need-');p.faction=1;
  Object.assign(t,gather(d,bonds,'bond-'),{count:d['so-visits']});
  b={game:E.start({place:'Courtyard',minute:60*d['so-hour'],source:'Sample',hp:30,maxHp:30,stamina:100,gold:0,xp:0,faction:'City',days:30,months:12})};
  S.add(b,p,t);who=p.id;
  if(['keep','break'].includes(d['so-kind']))b.social.promises.push({id:'example',text:'Return a borrowed map',who,due:b.game.minute+60,status:'Pending',result:''});
 }
 const a={type:'social',who,to:lab?'player':d['so-to'],scene:d['so-kind']+'-'+d['so-mode'],hours:d['so-hours'],text:d['so-text'],promise:d['so-promise']};
 return {b,a};
}
function preview(){
 const el=$('so-result');if(!el)return;
 const lab=ui.section==='sandbox',d=U.read('so-scene'),commit=$('so-commit');
 if(commit)commit.disabled=true;
 const kind=d['so-kind'];
 for(const [id,show] of [['so-new-promise',kind==='promise'],['so-old-promise',['keep','break'].includes(kind)]]){
  $(id).hidden=!show;for(const x of $(id).querySelectorAll('input,select'))x.disabled=!show;
 }
 try{
  if(!$('so-scene').checkValidity())throw Error('Check the highlighted values.');
  const {b,a}=inputs(d,lab),r=S.preview(b,a),{h}=r.interaction;
  const scene=S.situation(r.a.scene),faction=b.game.factions.find(f=>f.id===r.after.faction);
  el.innerHTML=`<div class="so-quote">${esc(h.cue)}</div>`+pair('Time',r.a.minutes+' min')+
   (scene.standing&&faction&&a.to==='player'?pair('Public · '+faction.name,signed(h.delta.standing)+' standing'):'')+
   pair('Openness',h.openness+' / 100')+bar(h.openness/100)+pair('Response',h.engaged?'Engaged':'Declined')+
   pair('Effective intensity',h.impact+'%')+
   (h.engaged&&!h.impact?hint('Daily gains exhausted. Try another game day.'):!h.engaged?hint('The NPC declines. Confirming still spends time.'):'' )+
   line('Scene changes',ref('feel','Formula'))+changes(h.delta)+
   line('After the scene',ref('ties','Bond rules'))+metrics(['trust','friendship','resentment','stress'],{...r.tie,...r.after.needs})+
   (r.missed.length?hint(r.missed.length+' promise deadlines will be missed.',true):'')+
   hint('Time also affects other people and world cards. Reactions never grant consent or decide your feelings.');
  if(commit)commit.disabled=false;
 }catch(err){el.innerHTML=hint(err.message,true)}
}
function network(b,s,p){
 const saved=S.connection(s,p.id,target),t=saved||S.tie(p.id,target),other=S.connection(s,target,p.id);
 return `<div class="t-cols"><div>${card('Directional relationships',selectNPC(s)+
 select('so-other','Toward',[['player','Me'],...names(s).filter(([id])=>id!==p.id)],target)+
 form('so-link',line(p.name+' → '+name(s,target),badge(saved?'Saved':'Draft'))+
 field('so-label','Relationship','Friend, family, teammate, mentor or rival',t.label,70,'required')+
 fields(bonds,t,'bond-')+hint('Debt measures favors this NPC feels they owe. Rivalry can coexist with friendship. No rating determines consent.')+
 row(action('Save this direction'),btn('interact','Plan a scene',p.id))),ref('ties','Bond rules'))}
 ${target!=='player'?card('Reverse perspective',other?line(name(s,target)+' → '+p.name,badge(other.label))+metrics(bonds,other):hint('No reverse relationship recorded.')+row(btn('reverse','Review reverse direction'))):''}</div>
 <aside>${card('Network · '+s.ties.length,field('so-filter','Find a connection','Name or relationship')+'<div class="so-list" id="so-network"></div>')}</aside></div>`;
}
function drawNetwork(){
 const s=branch().social,query=$('so-filter').value.trim().toLowerCase();
 const rows=s.ties.map((x,i)=>({x,i,line:name(s,x.from)+' → '+name(s,x.to)+' · '+x.label})).filter(r=>r.line.toLowerCase().includes(query));
 $('so-network').innerHTML=rows.slice(0,100).map(r=>btn('select-link',r.line,String(r.i))).join('')+(rows.length>100?hint('Showing 100 of '+rows.length+'. Narrow your search.'):'')||hint('No matching connections.');
}
function pledges(b,s,p){
 const list=s.promises.slice().reverse().sort((x,y)=>Number(y.status==='Pending')-Number(x.status==='Pending')||(x.status==='Pending'?x.due-y.due:0));
 return card('My promises',selectNPC(s)+row(btn('promise','Make a promise',p.id,'primary'),ref('pledge','Deadline rules'))+
 hint('One deadline per commitment. Fulfillment must finish by the due time. All GM turns, including skill use, check deadlines.')+
 (list.length?list.map(q=>`<article class="t-item">${line(name(s,q.who),badge(q.status))}<p>${esc(q.text)}</p><small>Due ${esc(date(q.due))}</small>${q.status==='Pending'?row(badge(fromNow(q.due-b.game.minute)),btn('keep','Record kept',q.id),btn('break','Record broken',q.id)):''}</article>`).join(''):hint('No promises on this timeline.')));
}
function history(b,s,p){
 const rows=s.history.slice().reverse().filter(h=>h.from===p.id||h.to===p.id);
 const pages=Math.max(1,Math.ceil(rows.length/15));journalPage=Math.min(journalPage,pages-1);
 return card('Social journal',selectNPC(s)+hint('Immediate changes from each scene. Passive recovery and missed deadlines are tracked separately. The latest 1,000 scenes are kept here.')+
 (rows.length?rows.slice(15*journalPage,15*journalPage+15).map(h=>`<article class="t-item">${line(h.scene,badge('Turn '+h.turn))}<p>${esc(name(s,h.from))} → ${esc(name(s,h.to))} · ${esc(date(h.minute))}</p>
 <div class="so-quote">${esc(h.cue)}</div>${changes(h.delta)}<small>Openness ${h.openness} · Intensity ${h.impact}% · ${esc(h.event)}</small></article>`).join(''):hint('No scenes involving this NPC yet.'))+
 row(journalPage?btn('newer','Newer'):'',badge((journalPage+1)+' / '+pages),journalPage+1<pages?btn('older','Older'):'','<button data-action="go" data-id="memories">Memories ↗</button>'));
}
const ui=U.views.social={
 section:'people',reset,
 mount(){if($('so-result'))preview();if($('so-network'))drawNetwork()},
 input(el,type){
  if(el.id==='so-filter'){drawNetwork();return}
  if(type==='change'){
   if(el.id==='so-person'){open(ui.section,el.value);return}
   if(el.id==='so-other'){target=el.value;render();return}
   if(el.id==='so-actor'&&el.value){
    const r=branch().codex.find(r=>r.id===el.value);
    if(r)U.assign($('so-editor'),{'so-name':r.title,'so-role':r.inputs.role||'','so-goal':r.inputs.motive||''});
   }
   if(el.id==='so-profile'&&ui.section==='sandbox'){
    labID=el.value;const base=getPreset(labID).base;
    U.assign($('so-scene'),Object.fromEntries(emotions.map(k=>['now-'+k,base[k]])));
    $('so-scene').querySelector('.t-card .t-hint').textContent='Rowan · '+getPreset(labID).role+' · '+getPreset(labID).voice;
   }
  }
  if($('so-result'))preview();
 },
 click(op,el){
  const b=branch(),id=el.dataset.who,s=b?.social;
  if(op==='add-npc'||op==='edit-npc'){
   const context=window.AtlasWorldAtlas.resolve(campaign());
   const pre=S.presets[context.index%S.presets.length];
   edit=op==='add-npc'?'new':id;
   draft=edit==='new'?{...S.person(pre),profile:pre.id}:structuredClone(S.lookup(s,id));
   U.switchTab('people');
  }
  if(op==='companion'){
   const x=window.AtlasWorldAtlas.resolve(campaign()).story.companions[Number(id)];
   U.assign($('so-editor'),{'so-name':x.name,'so-role':x.role,'so-goal':x.goal,'so-voice':x.voice,'so-actor':''});
  }
  if(op==='template-npc'){
   const x=getPreset($('so-profile').value);
   const values={'so-role':x.role,'so-goal':x.goal,'so-voice':x.voice};
   for(const k of traits)values['trait-'+k]=x.traits[k];
   for(const k of emotions)values['base-'+k]=values['now-'+k]=x.base[k];
   U.assign($('so-editor'),values);
  }
  if(op==='set-mood')for(const k of emotions)$('now-'+k).value=$('base-'+k).value;
  if(op==='cancel-npc')open('people');
  if(op==='ties')open('network');
  if(op==='reverse'){[target,selected]=[selected,target];render()}
  if(op==='select-link'){const t=s.ties[Number(id)];selected=t.from;target=t.to;render()}
  if(op==='journal')open('history');
  if(op==='lab')open('sandbox');
  if(op==='older'||op==='newer'){journalPage+=op==='older'?1:-1;render()}
  if(op==='interact'){mode='listen';open('scene',id)}
  if(['promise','keep','break'].includes(op)){
   mode=op;target='player';pending=op==='promise'?'':id;
   selected=pending?s.promises.find(q=>q.id===pending).who:id;U.switchTab('scene');
  }
 },
 submit(f){
  if(ui.section==='sandbox')return;
  if(!branch()||f.dataset.key!==T.guard())throw Error('Timeline changed. Reopen Social life.');
  const d=U.read(f.id);
  if(f.id==='so-editor'){
   const p={...draft};
   delete p.profile;
   for(const k of ['name','role','goal','voice','place','actor','contact','boundary','start','end'])p[k]=d['so-'+k];
   if(!p.name)throw Error('Enter an NPC name.');
   p.faction=Number(d['so-faction']);
   p.base=gather(d,emotions,'base-');p.mood=gather(d,emotions,'now-');p.traits=gather(d,traits,'trait-');p.needs=gather(d,needs,'need-');
   const t={...gather(d,bonds,'bond-'),label:d['so-label']};
   if(updateBranch(b=>{
    if(edit==='new')S.add(b,p,{...S.tie(p.id),...t});
    else{Object.assign(S.lookup(b.social,p.id),p);Object.assign(S.connection(b.social,p.id,'player'),t)}
   })){open('people',p.id);toast('Saved '+p.name+' on this timeline.')}
  }
  if(f.id==='so-link'){
   if(updateBranch(b=>{
    const s=b.social,link=S.connection(s,selected,target);
    const scores={label:d['so-label'],...gather(d,bonds,'bond-')};
    if(link)Object.assign(link,scores);else s.ties.push({...S.tie(selected,target),...scores});
   }))toast('Saved one direction of the relationship.');
  }
  if(f.id==='so-scene'){
   const {a}=inputs(d,false);
   S.preview(branch(),a);
   if(T.commit(a,f.dataset.key)){mode='listen';target='player';open(['promise','keep','break'].includes(d['so-kind'])?'pledges':'history')}
  }
 }
};
window.socialView=function(){
 if(owner!==U.scope())reset();
 const b=branch(),s=b?.social;
 if(!s?.people.some(p=>p.id===selected)){selected=s?.people[0]?.id||'';target='player'}
 if(target!=='player'&&(!S.lookup(s,target)||target===selected))target='player';
 const p=s&&S.lookup(s,selected);
 if(ui.section!=='people'){draft=null;edit=''}
 const body=ui.section==='sandbox'?scene(b,s,p,true):!p&&ui.section!=='people'?intro(b):
  ({people,scene,network,pledges,history})[ui.section](b,s,p);
 const top=(b?.game?`<span>${esc(stamp(b.game))}</span>${goGM}`:badge('Example only'))+ref('feel','Social rules');
 return U.tabs('social','Social life',top,panels,ui.section,body);
};
})();
