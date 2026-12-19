/* Reviewed triggers, live skill book and track-aware XP. */
(function(){
'use strict';
const UI=window.AtlasUI,{F,views,num,field,select,check,card,refs,bar,pair,ring,tabs,read,tests,hint,switchTab}=UI;
const E=window.AtlasEngine,actions=window.AtlasSkillActions;
const families={
 Talent:'Look for repeated aptitude across separate attempts.',
 'Passive skill':'Identify behavior maintained without an activation command.',
 'Active skill':'Cite a deliberate, successful use of the technique.',
 'Activity skill':'Count qualifying practice in trade, study, craft or combat.',
 Trait:'Document a lasting pattern or adaptation.',
 Bloodline:'Establish ancestry and the catalyst for awakening.',
 Title:'Cite the achievement and who recognizes it.',
 'Class evolution':'Check the prior class and its required milestone.',
 Resistance:'Document both exposure and recovery.',
 Enlightenment:'Record the insight and a demonstration of understanding.',
 'Bond evolution':'Identify mutual trust and the shared milestone.',
 Quest:'Check the world condition and what the character knows.',
 'Technique discovery':'Describe the discovery and how it was reproduced.',
 'Craft unlock':'Reference a completed experiment and its materials.',
 'Realm breakthrough':'Verify current realm, core stability and prerequisites.'
};
const professions=['Any profession','Mage','Martial artist','Spirit practitioner','Beast tamer','Priest','Talisman artisan','Array master','Necromancer','Alchemist','Blacksmith','Enchanter','Healer','Rogue','Ranger','Cultivator','Summoner','Artificer','Merchant','Scholar','Commander'];
const sessionLink=()=>branch()?'<button class="t-link" type="button" data-panel="Skills">Start local GM →</button>':'<button type="button" class="t-link" data-action="go" data-id="library">My campaigns →</button>';
const readyText=()=>branch()?'Initialize the local GM to manage learned skills and award XP.':'Open a campaign to keep records on its current timeline.';
const trackOptions=()=>[['character','Character'],...(branch()?.game?.skills||[]).map(s=>['skill-'+s.id,s.name+' · skill XP'])];
const trackTotal=k=>(branch()?.events||[]).reduce((a,e)=>a+(e.award?.track===k&&Number.isSafeInteger(e.award.amount)?e.award.amount:0),0);
const eventFields=()=>{
 const events=branch()?.events.slice().reverse()||[];
 return `${events.length?select('recent','Use a recorded event',[['','Select or enter a reference below'],...events.slice(0,150).map(e=>[e.id,e.id.slice(-6)+' · '+e.text.slice(0,60)])]):''}
 <div class="t-grid">${field('event','Event ID','Event or external reference','',150)}${field('source','Evidence source','Scene, journal or GM ruling','',500)}</div>`;
};
function triggers(){
 return `<div class="t-cols"><form id="trigger-form" data-calc data-draft>
 ${card('Candidate',`<div class="t-grid">${select('triggerKind','Trigger family',Object.keys(families))}${select('profession','Profession',professions)}</div>
 <p class="t-hint" id="trigger-help"></p>${field('name','Skill, trait or talent','Name the candidate')}
 <div class="t-grid">${num('evidence','Qualifying events',0,0,1e9,1)}${num('threshold','Required events',3,1,1e9,1)}</div>`,refs('Trigger Engine','Trigger rules'))}
 ${card('Evidence & review',`${eventFields()}<div class="t-grid t-checks">
 ${check('access','Actor has access')}${check('prerequisites','Prerequisites met')}${check('cooldown','Cooldown ready or exempt')}${check('approved','GM reviewed the evidence')}${check('recorded','Already recorded elsewhere')}</div>`,refs('Trigger Ledger'))}
 </form><aside class="t-side"><section class="t-card t-feature"><div class="t-line"><h2>Eligibility</h2><span class="t-badge">Live check</span></div><div id="trigger-result" role="status"></div><button form="trigger-form" class="primary t-full" id="record-trigger" disabled>Record candidate</button>
 ${hint(branch()?'A candidate goes to Goals for review. Learning a skill is a separate action.':readyText())}${branch()?'':sessionLink()}</section></aside></div>`;
}
function triggerResult(){
 const d=read('trigger-form'),r=F.trigger(d,branch()),count=r.tests.filter(t=>t[1]).length;
 $('trigger-help').textContent=families[d.triggerKind];
 $('trigger-result').innerHTML=`<div class="t-visual">${ring(r.progress,'evidence',fmt(r.progress*100)+'%')}<div class="t-number"><small>${r.duplicate?'Already recorded':r.ready?'Ready to record':'Checks passed'}</small><b>${count} / ${r.tests.length}</b>${fmt(d.evidence)} of ${fmt(d.threshold)} events</div></div>${tests(r.tests)}`;
 UI.summary('Eligibility',count+' of '+r.tests.length+' checks');
 $('record-trigger').disabled=!r.ready||!branch();
}
function saveTrigger(){
 const d=read('trigger-form'),r=F.trigger(d,branch());if(!r.ready||!branch())throw Error('Complete the checks on a selected timeline.');
 if(updateBranch(b=>b.memories.push({id:C.ident('MEM'),kind:'Goals',status:'proposed',at:new Date().toISOString(),
  source:d.event+' · '+d.source,text:d.triggerKind+' candidate · '+d.name+' ('+d.profession+'). Evidence '+d.evidence+'/'+d.threshold+'. GM review recorded. Mastery pending.',candidate:d
 }))){switchTab('records');toast('Candidate added to this timeline’s Goals.')}
}
function skillBook(){
 const b=branch(),g=b?.game;
 if(!g)return card('Skill book',`${hint(readyText())}${sessionLink()}<div class="t-row"><button data-section="practice">Try the practice calculator</button><button data-section="triggers">Check evidence</button></div>`);
 const anchor=actions.guard(),stop=!!g.foe||!g.hp;
 const tap=(type,id,text,disabled)=>`<form data-turn="${type}" data-anchor="${anchor}"><select name="skill" aria-label="Skill" hidden><option value="${id}">${id}</option></select><button class="small" ${disabled?'disabled':''}>${text}</button></form>`;
 const past=window.AtlasCasting.summary(b);
 const list=g.skills.map(s=>{
  const cool=Math.max(0,s.ready-g.minute),active=s.mode==='Active';
  const preview=window.AtlasCasting.preview(b,s.id,past);
  const reason=!active?'Always on':preview.readyNow?'Ready':preview.reasons[0];
  return `<article class="t-item"><div class="t-line"><h3>${esc(s.name)}</h3><span class="t-badge">${s.mode}</span></div>
   ${pair(s.effect+' · Rank '+s.rank+' / 10',reason)}${bar(s.rank/10)}
   ${pair('Skill XP ledger',fmt(preview.m.xp))}
   <div class="t-row">${tap('train',s.id,'Train · 15 stamina',stop||s.rank>=10||g.stamina<15)}
   ${tap('convert',s.id,active?'Make passive':'Make active',stop||s.rank<2||g.xp<30||g.stamina<10||cool)}
   </div>${window.AtlasCastUI.entry(preview)}</article>`;
 }).join('');
 return `<div class="t-cols"><div>${card('Learned skills',`${pair('Level '+E.level(g)+' · '+fmt(g.xp)+' XP',fmt(g.stamina)+' stamina')}${bar((g.xp%100)/100)}
  ${stop?hint(g.foe?'An encounter is active. Using a skill can draw a counterattack.':'Recover before taking skill actions.',true):''}
  ${b.events.at(-1)?.engine?hint(b.events.at(-1).text):''}${list||hint('No learned skills on this timeline yet.')}
  ${hint('Training takes 60 minutes and grants one rank and 15 character XP. Switching mode requires rank 2, 30 lifetime XP, 10 stamina and 15 minutes with no active cooldown.')}<button class="t-link" data-panel="Skills">Local GM controls →</button>`,refs('Skill Registry'))}</div>
  <aside>${card('Learn a skill',`<form data-turn="learn" data-anchor="${anchor}">${field('name','Skill name','Established technique','',100,'required')}
  <div class="t-grid">${select('mode','Mode',['Active','Passive'])}${select('effect','Effect',E.powers)}</div>${window.AtlasCastUI.learn()}${field('source','Source','Evidence or GM ruling','',200,'required')}
  <button class="primary t-full" ${stop?'disabled':''}>Confirm learned skill</button></form>
  ${hint('Strike boosts damage. Fury favors low health. Ward improves defense. Remedy restores health. Confirm access to the selected source. Edit costs, XP and triggers after learning.')}
  <button data-section="xp" class="t-link">Review an XP award →</button>`)}</aside></div>`;
}
function practice(){
 return `<div class="t-cols"><form data-draft data-calc id="practice-form">
 ${card('Learning & mastery',`${select('practiceTrack','Starting XP',[['manual','Enter a value'],...trackOptions().slice(1)])}
 <div class="t-grid">${num('prior','Prior skill XP',20)}${num('required','XP for mastery',100,.000001)}${num('practice','Practice earned',5)}${num('learning','Learning multiplier',1)}</div>
 <div class="t-grid t-three">${num('power','Base effect',10)}${num('synergy','Synergy',1)}${num('condition','Condition',.8)}</div>`,refs('Skill Registry'))}
 ${card('Cooldown & maintenance',`<div class="t-grid">${num('cooldown','Cooldown · seconds',10)}${num('elapsed','Elapsed · seconds',3)}</div><div class="t-grid t-three">${num('cost','EU per tick',2)}${num('ticks','Ticks',5,0,1e6,1)}${num('sustain','Upkeep factor',1)}</div><div class="t-grid t-checks">${check('access','Actor has access')}${check('learned','Skill learned')}${check('funded','Resources available')}</div>`)}
 </form><aside class="t-side"><section class="t-card t-feature"><div class="t-line"><h2>Practice result</h2><span class="t-badge">Preview</span></div><div id="practice-result" role="status"></div>${hint('This calculator uses the workbook model. Train from the skill book to change actual rank.')}<button data-section="book" class="t-link">Open skill book →</button></section></aside></div>`;
}
function practiceResult(){
 const f=$('practice-form'),sel=f.elements.namedItem('practiceTrack');
 $('prior').readOnly=sel.value!=='manual';if($('prior').readOnly)$('prior').value=trackTotal(sel.value);
 const d=read(f.id),r=F.practice(d);
 UI.summary('Mastery',fmt(r.mastery*100)+'%');
 $('practice-result').innerHTML=`<div class="t-visual">${ring(r.mastery,'mastery',fmt(r.mastery*100)+'%')}<div class="t-number"><small>Skill XP</small><b>${fmt(r.xp)}</b>${r.ready?'Eligible':'Waiting'}</div></div>
 ${pair('Proficiency output',fmt(r.output))}${pair('Cooldown left',fmt(r.remaining)+' s')}${pair('Maintenance',fmt(r.upkeep)+' EU')}${pair('XP to mastery',fmt(Math.max(0,d.required-r.xp)))}${hint('Output = base effect × synergy × condition × mastery.')}`;
}
function xpForm(){
 return `<div class="t-cols"><form id="xp-form" data-calc data-draft>
 ${card('Award factors',`<div class="t-grid">${select('track','Recipient track',trackOptions())}${num('base','Base XP',100)}
 ${num('difficulty','Challenge multiplier',1,0,100)}${num('contribution','Contribution · 0–1',1,0,1)}
 ${num('novelty','Novelty · 0–1',1,0,1)}</div>${hint('Base × challenge × contribution × novelty. An award rounds down to whole XP.')}`,refs('XP Ledger','XP rules'))}
 ${card('Verify event',`${eventFields()}${check('verified','Evidence verified')}${check('recorded','Already awarded elsewhere')}`)}
 ${card('Level projection',`<div class="t-grid">${num('current','XP in this level',0)}${num('level','Level',1,1,10000,1)}${num('coefficient','Base threshold',100,.000001)}${num('growth','Growth per level',1.15,1,100)}</div>
 <div id="growth-result"></div>${hint('Optional workbook curve. The local GM grants a level every 100 lifetime XP.')}`,refs('XP Progression'))}</form>
 <aside class="t-side"><section class="t-card t-feature"><div class="t-line"><h2>XP preview</h2><span class="t-badge">${esc(UI.actor())}</span></div>
 <div id="xp-result" role="status"></div><button id="award-xp" form="xp-form" class="primary t-full" disabled>Confirm award</button>
 ${branch()?.game?hint('Only character awards change your level. A skill award updates its own XP ledger.'):hint(readyText())+sessionLink()}</section></aside></div>`;
}
function xpResult(){
 const d=read('xp-form'),b=branch(),g=b?.game;
 $('growth-result').textContent='';
 const r=F.xp(d,b),char=d.track==='character',prior=g?(char?g.xp:trackTotal(d.track)):null;
 $('xp-result').innerHTML=`<div class="t-amount"><b>${fmt(r.raw)}</b> XP</div>${pair('Whole XP',fmt(r.whole))}
 ${pair('Track total',fmt(prior))}${prior!==null?pair('After approval',fmt(prior+r.whole)):''}
 ${char&&g?pair('Projected level',fmt(1+Math.floor((prior+r.whole)/100))):''}${tests(r.tests)}
 ${r.duplicate?hint('This event has already been counted on this track.',true):''}${g&&(g.foe||!g.hp)?hint('Finish combat and recover before confirming.',true):''}`;
 UI.summary('XP preview',fmt(r.raw)+' XP');
 $('award-xp').disabled=!r.ready||!g||!!g.foe||!g.hp;
 try{
  const p=F.growth(d,r.whole);
  $('growth-result').innerHTML=pair('Next threshold',fmt(p.goal)+' XP')+bar(p.total/p.goal)+pair(p.missing?'Still needed':'Surplus',fmt(p.missing||p.surplus)+' XP');
 }catch(e){$('growth-result').innerHTML=hint(e.message,true)}
}
function saveXP(){
 const b=branch(),g=b?.game,d=read('xp-form'),r=F.xp(d,b);
 if(!r.ready||!g||g.foe||!g.hp)throw Error('Check the event and current timeline first');
 const label=trackOptions().find(t=>t[0]===d.track)?.[1];if(!label)throw Error('Select the XP track again');
 const key=actions.guard();
 if(!confirm('Award '+fmt(r.whole)+' XP to '+label+' in '+campaign().title+' / '+b.label+'?'))return;
 if(key!==actions.guard())throw Error('Timeline changed. Review the award.');
 const award={track:d.track,event:d.event,amount:r.whole,label,source:d.source,base:d.base,difficulty:d.difficulty,contribution:d.contribution,novelty:d.novelty};
 if(d.track==='character'){
  actions.commit({type:'award',source:d.event,amount:r.whole,review:award},key);
 }else if(updateBranch(target=>target.events.push({id:C.ident('EVT'),text:label+' · +'+r.whole+' XP for '+d.event,source:d.source,status:'confirmed',at:new Date().toISOString(),award})))toast('Skill XP recorded.');
}
function records(){
 const b=branch();
 const lines=[...(b?.memories||[]).filter(m=>m.candidate||m.kind==='Goals'&&m.text.includes(' candidate:')),...(b?.events||[]).filter(e=>e.award||e.ruleFor||e.engine?.xp||['convert','learn'].includes(e.engine?.type))].sort((a,b)=>String(b.at).localeCompare(String(a.at)));
 return card('Timeline records',`${lines.map(m=>`<article class="t-item"><div class="t-line"><span class="t-badge">${m.kind?'Candidate':m.award?esc(m.award.label):esc(m.engine?.type||'Rule change')}</span><small>${esc(m.at)}</small></div><p>${esc(m.text)}</p>${m.cast?window.AtlasCastUI.receipt(m):''}<small>${esc(m.id)} · ${esc(m.source)}${m.award?' · '+esc(m.award.event)+' · '+esc(m.award.source):''}</small></article>`).join('')||hint('Candidate proposals, skill changes and XP events will appear here.')}`,refs('Event Records'));
}
function refresh(){
 const config={triggers:['trigger-result',triggerResult,'record-trigger'],practice:['practice-result',practiceResult],xp:['xp-result',xpResult,'award-xp']}[ui.section];
 if(!config)return;
 try{config[1]()}catch(e){UI.summary('Check your inputs','Review');$(config[0]).innerHTML=hint(e.message,true);if(config[2])$(config[2]).disabled=true}
}
const ui=views.progression={section:'triggers',mount:refresh,
 input(el){
  if(el.id==='recent'&&el.value){const e=branch().events.find(x=>x.id===el.value);if(e){$('event').value=e.id;$('source').value=e.source.slice(0,500)}}
  refresh();
 },
 submit(f){if(f.id==='trigger-form')saveTrigger();if(f.id==='xp-form')saveXP()}
};
window.progression=()=>{
 const g=branch()?.game;
 return tabs('progression','Skills, talents & triggers',`<span>${g?fmt(g.skills.length)+' skills · '+fmt(g.xp)+' XP':'15 trigger families'}</span><button type="button" data-wiki-read="manual-01">Wiki · skill books</button>${refs('Skill Registry','Skill rules')}`,
 [['triggers','Trigger check'],['book','Skill book'],['practice','Practice'],['xp','XP awards'],['records','Records']],ui.section,
 ({triggers,book:skillBook,practice,xp:xpForm,records})[ui.section]());
};
})();
