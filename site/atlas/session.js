/* Branch-local turn controls, history and explicit reconciliation. */
(function(){
'use strict';
const E=window.AtlasEngine;
let tab='Turns',review=null;
const tabs=['Turns','Inventory','World','Combat','Skills','Continuity'];
const field=(k,title,v='',max=100)=>`<label>${title}<input required name="${k}" maxlength="${max}" value="${esc(v)}"></label>`;
const num=(k,title,v,min=0,max=1e9)=>`<label>${title}<input type="number" name="${k}" value="${v}" min="${min}" max="${max}" step="1" required></label>`;
const select=(k,title,arr)=>`<label>${title}<select name="${k}" required>${arr.map(x=>typeof x==='string'?`<option>${esc(x)}</option>`:`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></label>`;
const source=()=>field('source','Evidence or GM ruling','',200);
const card=(title,body)=>`<section class="card"><h2>${title}</h2>${body}</section>`;
const grid=(...cards)=>`<div class="grid two">${cards.join('')}</div>`;
const head=(g)=>`<div class="eyebrow">${esc(campaign().title)} / ${esc(branch().label)} · Revision ${branch().revision}</div>
<div class="split"><h1>${g?esc(g.place):'Campaign controls'}</h1><button data-action="go" data-id="play">Story room</button></div>
${g?`<div class="r-clock">${E.date(g)} · Turn ${g.turn}</div><div class="r-stats">${[['Health',g.hp+' / '+g.maxHp],['Stamina',g.stamina+' / 100'],['Gold',fmt(g.gold)],['Level '+E.level(g),fmt(g.xp)+' XP'],['Attack / armor',E.stats(g).attack+' / '+E.stats(g).armor],['Qi / Mana',fmt(branch().pools.qi)+' / '+fmt(branch().pools.mana)]].map(([title,v])=>`<div class="kpi"><span>${title}</span><strong>${v}</strong></div>`).join('')}</div>`:''}
<div class="chips">${tabs.map(t=>`<button data-panel="${t}" class="${t===tab?'active':''}">${t}</button>`).join('')}</div>`;
const guard=()=>[campaign().id,branch().id,branch().revision].join('/');
const form=(type,title,fields='',note='')=>`<form data-turn="${type}" data-anchor="${guard()}" class="r-form">${note?`<p class="muted">${note}</p>`:''}${fields?`<div class="form-grid">${fields}</div>`:''}<button class="primary" type="submit">${title}</button></form>`;
const quick=(...list)=>`<div class="r-actions">${list.map(([k,title])=>form(k,title)).join('')}</div>`;
const entries=(rows,empty)=>rows.length?rows.map(x=>`<div class="list-entry">${x}</div>`).join(''):`<p class="muted">${empty}</p>`;
function setup(){
 return card('Start the local GM',form('start','Confirm starting values',
 field('place','Current location')+field('faction','First faction')+num('hp','Current HP',30,0,1e6)+num('maxHp','Maximum HP',30,1,1e6)+num('stamina','Stamina',100,0,100)+num('gold','Gold',0)+num('xp','Lifetime XP',0)+num('minute','Minutes since calendar epoch',480,0,1e12)+num('days','Days per month',30,1,400)+num('months','Months per year',12,1,100)+source(),
 'Review these proposed values for this branch. Its first faction starts neutral with 50 stock, 500 gold and +5 daily income. The calendar starts at Year 1, Month 1, Day 1. Each day has 1,440 minutes. Existing Qi, Mana and story records stay intact.'))
}
function turns(g){
 return grid(card('Take a turn',`<p class="muted">Every submitted action resolves immediately in the current timeline. Free-form actions stay in the story room for GM review.</p>
 ${g.foe?encounter(g):form('travel','Travel',field('place','Destination')+num('minutes','Journey in minutes',60,1,1440),'Travel costs 1 stamina per started hour plus 1 per 25 cargo weight, rounded up.')+
 form('rest','Rest',num('minutes','Minutes of rest',60,30,1440),'Recover 1 HP per 15 minutes and 1 stamina per 3 minutes. Equipment and skills can improve healing.')+
 form('wait','Advance clock',num('minutes','Minutes',60,1,525600))}`),
 card('Recent outcomes',entries(branch().events.filter(e=>e.engine).slice(-6).reverse().map(e=>`<small>${esc(e.engine.date)} · ${esc(e.engine.type)}</small><p>${esc(e.text)}</p>`),'Choose an action to begin.')));
}
function inventory(g){
 const i=g.items,wear=i.filter(x=>x.qty&&E.types.slice(0,3).includes(x.kind)),usable=i.filter(x=>x.qty&&['Healing','Cleanse'].includes(x.kind));
 return grid(card('Pack · '+E.stats(g).weight+' weight',entries(i.map(x=>`<b>${esc(x.name)} × ${x.qty}</b> ${x.equipped?'<span class="pill good">Equipped</span>':''}<br><small>${x.kind} · Power ${x.power} · Weight ${x.weight} · Base price ${x.price}</small>`),'Register gear, supplies or a custom resource below.')+
 (wear.some(x=>!x.equipped)?form('equip','Equip',select('item','Available gear',wear.filter(x=>!x.equipped))):'')+
 (wear.some(x=>x.equipped)?form('unequip','Unequip',select('item','Worn gear',wear.filter(x=>x.equipped))):'')+
 (usable.length?form('use','Use one',select('item','Remedy',usable)):'')+
 (i.length?form('adjust','Record change',select('item','Entry',i)+num('delta','Signed quantity',1,-1e6,1e6)+source()):'')),
 card('Register item or resource',form('record','Add entry',field('name','Name')+select('kind','Type',E.types)+num('qty','Quantity',1,0,1e6)+num('weight','Weight per unit',1,0,1000)+num('power','Power',2,0,1000)+num('price','Base gold price',5,0,1e6)+source(),'Weapon power adds attack, armor reduces damage and accessories improve rest. Healing restores HP. Cleanse removes harmful conditions. Set quantity to zero to list a market item.')));
}
function world(g){
 const f=g.factions,goods=g.items.filter(i=>i.price);
 return grid(card('Factions',entries(f.map(x=>`<b>${esc(x.name)}</b> · ${E.mood(x)}<br>Trust ${x.trust} · Treasury ${x.treasury} · Stock ${x.stock}/100<br><small>Base income ${x.income} gold per day</small>`),'')+
 form('envoy','Send envoy',select('faction','Recipient',f),'Spend 10 gold and 60 minutes for +15 trust. At ±30, factions become allied or hostile.')+
 form('faction','Add faction',field('name','Name')+num('trust','Trust',0,-100,100)+num('treasury','Treasury',500)+num('stock','Market supply',50,0,100)+num('income','Daily income',5,-10000,10000)+source())),
 card('Market',goods.length?`<p class="muted">Supply and trust affect prices. Factions share a stock limit across their goods.</p>
 ${f.map(x=>`<details><summary>${esc(x.name)} · Buy / sell</summary>${goods.map(i=>`<div class="kv"><span>${esc(i.name)}</span><b>${E.price(i,x,'buy')} / ${E.price(i,x,'sell')}</b></div>`).join('')}</details>`).join('')}
 ${['buy','sell'].map(t=>form(t,t==='buy'?'Buy goods':'Sell goods',select('faction','Market',f)+select('item','Goods',goods)+num('qty','Units',1,1,100))).join('')}`:'Register an item with a positive base price in Inventory to trade.'));
}
function encounter(g){
 const f=g.foe;
 return f?`<h3>${esc(f.name)} · ${f.hp} / ${f.maxHp} HP</h3><progress aria-label="Opponent health" value="${f.hp}" max="${f.maxHp}"></progress><p>Incoming attack ${f.attack} · My armor ${E.stats(g).armor}</p>
 ${quick(['attack','Attack · 4 stamina'],['brace','Brace · +8 stamina'],['flee','Withdraw'])}
 <small>Brace blocks 6 extra damage. Using a skill, remedy or equipment also gives the opponent a counterattack.</small>${casts(g)}`:
 form('encounter','Begin encounter',field('name','Opponent')+num('hp','Opponent HP',20,1,1e6)+num('attack','Attack',5,1,1000)+source(),'Enter an established opponent. Victory awards XP automatically. At zero HP the fight ends and recovery is required.');
}
function combat(g){
 return grid(card('Encounter',encounter(g)),card('Conditions',entries(g.effects.map(e=>`<b>${e.name}</b> · ${e.until-g.minute} minutes left`),'No active conditions.')+
 form('condition','Apply condition',select('name','Effect',E.conditions)+num('minutes','Duration in minutes',60,1,525600)+source(),'Disease reduces attack by 1. Injury reduces attack by 2. Curse halves attack. Poison costs 2 HP at hourly boundaries. Guard adds 5 armor. Haste shortens new journeys by 25%.')));
}
function casts(g){
 return g.skills.length?window.AtlasCastUI.quick():'';
}
function skills(g){
 const ss=g.skills;
 return grid(card('Skill book',entries(ss.map(s=>`<b>${esc(s.name)}</b> · ${s.mode} ${s.effect} · Rank ${s.rank}<br><small>${s.ready>g.minute?'Cooldown '+(s.ready-g.minute)+' min':'Ready'}</small>`),'No skills registered.')+casts(g)+
 (ss.length?form('train','Train for 60 minutes',select('skill','Skill',ss),'Spend 15 stamina for +1 rank and 15 XP, up to rank 10.')+form('convert','Switch active / passive',select('skill','Skill',ss),'Requires rank 2 and 30 lifetime XP. Costs 10 stamina and 15 minutes.'):'')+
 form('award','Confirm XP award',num('amount','XP',10,1,100000)+source(),'Enter a unique event reference. Repeat awards from the same reference are blocked.')),
 card('Learn a skill',form('learn','Confirm skill',field('name','Name')+select('mode','Mode',['Active','Passive'])+select('effect','Effect',E.powers)+window.AtlasCastUI.learn()+source(),'Confirm the world, actor and technique have access to the selected source. Edit the cost and trigger in the skill book.')+
 '<p>Strike improves damage. Fury is strongest at half health or below. Ward grants Guard or passive armor. Remedy restores health or improves rest.</p><p class="muted">Each 100 lifetime XP grants a level. Level bonuses add up to 50 points of attack.</p>'));
}
function recall(q=''){
 const b=branch(),live=E.context(b);
 const current=new Set(live.map(m=>m.id));const matches=[...b.memories.map(m=>({...m,history:!current.has(m.id)})),...b.events,...b.messages].sort((a,b)=>String(a.at||'').localeCompare(String(b.at||''))).filter(x=>[x.id,x.text,x.source,x.status,x.kind].join(' ').toLowerCase().includes(q.trim().toLowerCase())).reverse();
 return `<small>${matches.length} matching records · up to 100 shown</small>`+entries(matches.slice(0,100).map(m=>`<b>${esc(m.kind||m.role||'Event')} · ${m.history?'Superseded':esc(m.status)}</b><p>${esc(m.text)}</p><small>${esc(m.id)} · ${esc(m.source)}</small>${current.has(m.id)?`<p><button class="small" data-correct="${esc(m.id)}">Append correction</button></p>`:''}`),'No matches.');
}
function continuity(){
 return grid(card('Search this timeline','<label>Memory, event, message or source<input id="recall" type="search" placeholder="Search history"></label><div id="hits">'+recall()+'</div>'),
 card('Compare a checkpoint',`<p>Choose a Studio v3 backup with the same campaign and timeline IDs. Review differences before bringing in memories. Current balances, messages and time stay in place.</p><input type="file" id="compare-save" accept=".json"><div id="review-list">${reviewHTML()}</div><div class="toolbar"><button data-action="checkpoint">Export checkpoint</button><button data-action="go" data-id="memories">Add memory</button></div>`));
}
function reviewHTML(){
 if(!review||review.key!==guard())return '';
 return `<p>Incoming revision ${review.revision} · ${review.items.length} differences</p>`+entries(review.items.map(({record:r,local:l,state:s},i)=>`<b>${s} · ${esc(r.kind)}</b><p>${esc(r.text)}</p><small>${esc(r.source)} · ${esc(r.status)}</small>${l?`<p>Local record · ${esc(l.text)}</p>`:''}<div class="toolbar"><button data-review="${i}">Keep as ${l?'disputed':'proposed'}</button><button data-skip="${i}">Skip</button></div>`),'No pending differences.');
}
window.sessionView=function(){
 const b=branch();if(!b)return noCampaign();const g=b.game;
 return `<div class="r-session">${head(g)}<div class="toolbar"><button data-action="go" data-id="social">Social life · ${b.social?.people.length||0} NPCs ↗</button></div>${g?window.AtlasTurnUI.ribbon(b):''}${tab==='Continuity'?continuity():!g?setup():`
 ${!g.hp?'<div class="notice">Incapacitated. Rest or use a remedy.</div>':''}
 ${g.foe&&tab!=='Combat'&&tab!=='Turns'?'<div class="notice">Encounter active. <button data-panel="Combat">Return to combat</button></div>':''}
 ${b.events.at(-1)?.engine?`<div role="status" class="r-outcome">${esc(b.events.at(-1).text)}</div>`:''}
 ${({Turns:turns,Inventory:inventory,World:world,Combat:combat,Skills:skills})[tab](g)}`}</div>`;
};
function commit(a,key,entry){
 if(!branch()||guard()!==key)throw Error('Timeline changed. Review the current state.');
 if(a.type==='award'&&branch().events.some(e=>e.engine?.xp>0&&window.AtlasFactors.key(e.id)===window.AtlasFactors.key(a.source)))throw Error('This event already granted XP');
 const initial=a.type==='start',b=branch();
 if(a.type==='social')a=window.AtlasSocial.prepare(b,a);
 if(initial&&b.game)throw Error('Already initialized');
 if(a.type==='cast'){
  const outcome=window.AtlasCasting.resolve(campaign(),b,a.skill,memberPage?builtInMatrix:null);
  if(updateBranch(target=>window.AtlasCasting.record(campaign(),target,outcome))){
   toast('Turn '+outcome.game.turn+' · '+fmt(outcome.cast.cost)+' EU · +'+outcome.xp+' XP · '+outcome.cast.count+'/'+outcome.cast.threshold+' uses');
   return true;
  }
  return false;
 }
 if(a.type==='award'&&b.events.some(e=>e.cast&&window.AtlasFactors.key(e.id)===window.AtlasFactors.key(a.source)))throw Error('This cast already settled XP');
 const r=initial?{game:E.start(a),text:'The campaign rules take effect at '+a.place+'.',minutes:0,xp:0}:E.resolve(b.game,a);
 if(a.type==='learn'){
  const skill=r.game.skills.at(-1);
  skill.rule=C.skillRule(skill.effect,a.powerSource||'stamina',a.source);
  r.text+=' Source · '+window.AtlasCasting.poolTitle(skill.rule.resource)+'.';
 }
 const at=new Date().toISOString(),id=C.ident('EVT');
 const event={id,at,text:r.text,source:a.source||'Local GM · '+a.type,status:'confirmed',engine:{type:a.type,action:a,date:E.date(r.game),minutes:r.minutes,xp:r.xp,turn:r.game.turn}};
 if(updateBranch(target=>{
  if(a.type==='award'&&a.review)event.award=a.review;
  const old=target.game;
  window.AtlasWorldTurns.attach(target,entry,a);
  target.game=r.game;target.events.push(event);
  target.messages.push({id:C.ident('MSG'),role:'gm',status:'confirmed',source:id,at,text:r.text});
  if(!initial)window.AtlasWorldTurns.advance(target,old,event,r.facts);
  if(['travel','learn','convert','faction'].includes(a.type)||r.xp>0)target.memories.push({id:C.ident('MEM'),kind:'Long-term',status:'confirmed',source:id,at,text:E.date(r.game)+' · '+r.text});
 })){toast('Saved turn '+r.game.turn+' · '+E.date(r.game));return true}
 return false;
}
window.AtlasSkillActions={guard,commit,skills};
document.addEventListener('submit',ev=>{
 const f=ev.target;if(!f.dataset.turn&&f.id!=='amend-memory')return;
 ev.preventDefault();try{
 const d=Object.fromEntries(new FormData(f));
 if(f.id==='amend-memory'){
  if(guard()!==f.dataset.anchor)throw Error('Timeline changed');
  const prev=E.context(branch()).find(x=>x.id===d.previous);
  if(!prev||!d.text.trim()||!d.source.trim())throw Error('A current anchor, correction and source are required.');
  if(updateBranch(b=>b.memories.push({id:C.ident('MEM'),kind:prev.kind,text:d.text,source:d.source,replaces:prev.id,at:new Date().toISOString(),status:'confirmed'})))closeDialog();
  return;
 }
 for(const el of f.querySelectorAll('input[type=number],select[name=item],select[name=skill],select[name=faction]'))d[el.name]=Number(el.value);
 if(d.source!==undefined&&!d.source.trim())throw Error('Supply a source.');
 commit({...d,type:f.dataset.turn},f.dataset.anchor);
 }catch(e){toast(e.message)}
});
document.addEventListener('input',ev=>{if(ev.target.id==='recall')$('hits').innerHTML=recall(ev.target.value)});
document.addEventListener('change',async ev=>{
 if(ev.target.id!=='compare-save')return;
 const file=ev.target.files[0],key=guard();if(!file)return;
 review=null;$('review-list').innerHTML='';
 try{
  if(file.size>12e6)throw Error('File limit is 12 MB');
  const incoming=C.parseBackup(await file.text());
  if(!branch()||key!==guard()||!$('review-list'))return;
  const other=incoming.campaigns.find(c=>c.id===campaign().id)?.branches.find(b=>b.id===branch().id);
  if(!other)throw Error('No matching campaign and branch IDs. Open the correct timeline first.');
  review={key,revision:other.revision,items:E.compare(branch(),other)};
  $('review-list').innerHTML=reviewHTML();
 }catch(e){toast(e.message)}
});
document.addEventListener('click',ev=>{
 const el=ev.target.closest('button');if(!el)return;
 const d=el.dataset;
 try{
 if(tabs.includes(d.panel)){tab=d.panel;closeDialog();go('session')}
 if(d.correct){
  const m=E.context(branch()).find(x=>x.id===d.correct);if(!m)return;
  openDialog('Append a sourced correction',`<form id="amend-memory" data-anchor="${guard()}"><p>${esc(m.text)}</p><input type="hidden" name="previous" value="${esc(m.id)}"><label>Corrected fact<textarea name="text" required maxlength="20000"></textarea></label>${source()}<button class="primary">Confirm correction</button></form>`);
 }
 if(d.review!==undefined||d.skip!==undefined){
  if(!review||review.key!==guard())throw Error('Reload this checkpoint for review.');
  const i=Number(d.review??d.skip),{record,local}=review.items[i];
  if(d.review!==undefined){
   if(!updateBranch(b=>b.memories.push({id:C.ident('MEM'),kind:record.kind,text:record.text,source:('Comparison '+record.id+' · '+record.source).slice(0,1000),at:new Date().toISOString(),status:local?'disputed':'proposed',importedId:record.id,importedStatus:record.status,importedSource:record.source})))return;
   review.key=guard();
  }
  review.items.splice(i,1);$('review-list').innerHTML=reviewHTML();
 }
 }catch(e){toast(e.message)}
});
})();
