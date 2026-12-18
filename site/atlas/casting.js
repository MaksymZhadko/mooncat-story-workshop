/* One read-only calculation for a preview or turn. Never accept an outcome from a form. */
(function(root){
'use strict';
const local=typeof module!=='undefined'&&!!module.exports;
const C=local?require('./core.js'):root.AtlasCore,E=local?require('./engine.js'):root.AtlasEngine;
const F=local?require('./factors.js'):root.AtlasFactors,X=local?require('./formulas.js'):root.AtlasFormulas;
const assert=(pass,msg)=>{if(!pass)throw Error(msg)};
const amount=n=>Number(n.toFixed(5));
const poolTitle=k=>k==='qi'?'Qi':k.charAt(0).toUpperCase()+k.slice(1);
const days=minute=>Math.floor(minute/1440);
const track=id=>'skill-'+id;
const same=(a,b)=>a===b||Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b));
function find(b,id){
 const s=b?.game?.skills.find(x=>x.id===id);
 assert(s,'Select a learned skill on the current timeline');return s;
}
function title(name,max=100){
 assert(typeof name==='string'&&name.trim()&&name.trim().length<=max,'Enter a name of 1 to '+max+' characters');
 return name.trim();
}
function rule(s){
 // An old save never granted permission to draw from an energy pool.
 return s.rule?C.validateSkillRule(s.rule):C.skillRule(s.effect,'stamina','Legacy skill · original stamina cost');
}
function sourceFor(pools){
 return C.resources.filter(k=>pools[k]>0).sort((a,b)=>pools[b]-pools[a])[0]||'stamina';
}
function summary(b){
 const map=new Map(),today=days(b.game.minute);
 for(const s of b.game.skills)map.set(s.id,{xp:0,uses:0,today:0,evidence:0,recorded:false,kind:rule(s).triggerKind});
 for(const event of b.events){
  const a=event.award,d=event.cast;
  if(a&&Number.isSafeInteger(a.amount)&&a.amount>=0&&/^skill-\d+$/.test(a.track)){
   const m=map.get(Number(a.track.slice(6)));if(m)m.xp+=a.amount;
  }
  const m=d&&map.get(d.skill);
  if(!m)continue;
  m.uses++;
  if(days(d.minute)===today)m.today++;
  if(d.kind===m.kind){m.evidence++;if(d.candidate)m.recorded=true}
 }
 return map;
}
function build(s,r,cost){
 if(r.resource==='stamina')return null;
 if(r.resource==='build')return structuredClone(r.build);
 const aux=!['qi','mana'].includes(r.resource);
 return {qi:r.resource==='qi'?cost:0,mana:r.resource==='mana'?cost:0,aux:aux?cost:0,auxSource:aux?poolTitle(r.resource):'None',
  vessel:'Technique '+s.id,capacity:cost,form:s.effect,mode:'Cast',method:'Direct',element:'None',
  destination:['Fury','Strike'].includes(s.effect)?'Target':'Self',turns:0,upkeep:0,control:1,formEfficiency:1,
  elementEfficiency:1,methodEfficiency:1,mixEfficiency:1,destinationEfficiency:1,effects:[]};
}
// An editable skill row is also the public edition's executable GM matrix.
// Text entered by a player is always a value, never a formula.
function model(s,r,m,g){
 const fixed=r.resource==='build'?C.construction(r.build).input:r.resource==='stamina'?0:null;
 const rows=[
  ['Factor','A','B','C','Value','Rule'],
  ['Input EU',fixed??r.eu,fixed===null?r.perRank:0,s.rank,'=B2+C2*MAX(0,D2-1)','Base + extra EU per rank above one'],
  ['Novelty',r.novelty,r.decay,m.today,'=MAX(0,B3*(1-C3*D3))','Initial novelty × (1 − decay × uses today)'],
  ['Use XP',r.base,r.difficulty,r.contribution,'=INT(B4*C4*D4*E3+0.000000001)','Base × challenge × contribution × novelty, rounded down'],
  ['Cooldown remaining',s.ready,g.minute,0,'=MAX(0,B5-C5)','Ready minute − current minute'],
  ['Ready after use',g.minute,r.cooldown,0,'=B6+C6','Start minute + cooldown in game minutes'],
  ['Evidence',m.evidence,1,r.threshold,'=B7+C7','Earlier matching uses + this successful use'],
  ['Trigger',+m.recorded,+(s.mode==='Active'),1,'=IF(AND(E7>=D7,B8=0,C8=1,E5=0),"Candidate","Waiting")','Threshold, active mode, no earlier candidate and cooldown clear'],
  ['Skill XP',m.xp,r.required,0,'=B9+E4','Current track + whole use XP'],
  ['Mastery',r.required,0,0,'=MIN(1,E9/B10)','Skill XP after use / mastery threshold'],
  ['Use eligibility',+(s.mode==='Active'),g.stamina,g.hp,'=IF(AND(B11=1,C11>=8,D11>0,E5=0),"Eligible","Blocked")','Also check the energy pools and target before acting']
 ];
 const cells=rows.map((row,i)=>row.map((v,j)=>i&&j===4?{f:v,v:null}:{v,f:''}));
 const book=X.book({Turn:cells});
 const get=i=>book.get('Turn',i-1,4);
 return {rows:rows.slice(1).map(([name,a,b,c,formula,reason],i)=>({name,a,b,c,formula,reason,value:get(i+2)})),
  cost:get(2),novelty:get(3),xp:get(4),left:get(5),ready:get(6),count:get(7),trigger:get(8),total:get(9),mastery:get(10),gate:get(11)};
}
function preview(b,id,history){
 const s=find(b,id),r=rule(s),g=b.game,m=(history||summary(b)).get(id);
 const calc=model(s,r,m,g),x=build(s,r,calc.cost);
 const energy=x?C.construction(x):null;
 const reasons=[];
 if(s.mode!=='Active')reasons.push('Passive · applies automatically');
 if(!g.hp)reasons.push('Recover before acting');
 if(calc.left)reasons.push(calc.left+' min cooldown');
 if(g.stamina<8)reasons.push('Needs 8 stamina');
 if(['Strike','Fury'].includes(s.effect)&&!g.foe)reasons.push('Needs an opponent');
 if(s.effect==='Remedy'&&g.hp>=g.maxHp)reasons.push('Health is already full');
 let budget;
 if(x)try{budget=C.budget([{...x,id:'BLD000000'}],b.pools)}catch(err){reasons.push(err.message)}
 const next={...calc,s,r,m,x,energy,budget,reasons};
 next.propose=calc.trigger==='Candidate';
 next.readyNow=!reasons.length&&calc.gate==='Eligible';
 return next;
}
// Evaluate only the dependencies of the current action against the bundled,
// immutable member workbook. A local reference import cannot change a save.
function workbook(data,c,b,p,event,buildId){
 const w=X.book(data),trace=[],g=b.game,r=p.r,s=p.s,x=p.x;
 function set(sheet,cell,value){w.set(sheet,...X.coords(cell),value)}
 function fill(sheet,row,values){values.forEach((v,i)=>{if(v!==undefined)w.set(sheet,row-1,i,v)})}
 function read(sheet,cell,expected){
  const [i,j]=X.coords(cell),value=w.get(sheet,i,j);
  assert(same(value,expected),'Matrix mismatch at '+sheet+'!'+cell+' · check this technique before recording');
  trace.push({sheet,cell,value});return value;
 }
 const actor=c.id,src=r.source;
 set('Start','B5',c.id);set('Start','B6',b.id);set('Start','B7',b.scene);
 set('Parameters','B4','Planning');set('Parameters','B7',actor);set('Parameters','B19',1);
 read('Parameters','B14',1);
 if(x){
  const systems=F.access([x],{}).systems;
  const rows={Qi:5,Mana:4,Divine:11,Spirit:10,Ambient:34,Demonic:12,Psychic:13,Bloodline:14,Arcane:35,Elements:6,'Non-elemental':7,Aura:8};
  for(const system of systems)fill('World Access',rows[system],[undefined,1,1,1,undefined,src]);
  C.resources.forEach((k,i)=>{
   const balance=b.pools[k]??null;
   fill('EU Pools',4+i,[undefined,balance,balance,0,0]);
  });
  // Deselect example entries so no example spends the player's resources.
  for(let i=5;i<=33;i++)set('Build Queue','B'+i,0);
  fill('Build Queue',4,[buildId,1,actor,x.qi,x.mana,x.auxSource,x.aux,x.element,x.form,x.control,x.vessel,x.capacity,
    x.destination,x.method,x.mode,x.formEfficiency,x.elementEfficiency,x.methodEfficiency,x.destinationEfficiency,x.mixEfficiency,
    +(r.review?.mix===true),x.upkeep,x.turns,1]);
  read('EU Pools','B18','Reserved');
  read('Build Queue','Y4',p.cost);read('Build Queue','AC4',p.energy.delivered);
  read('Build Queue','AE4',p.energy.upkeep);read('Build Queue','AF4',p.energy.effect);
  for(const [i,k] of C.resources.entries())if(p.budget.demand[k])read('EU Pools','I'+(4+i),p.budget.remaining[k]);
  const split=(x.effects||[]).filter(e=>e.eu>0);
  for(let i=4;i<=53;i++)set('Effect Budget','E'+i,0);
  split.forEach((e,i)=>fill('Effect Budget',4+i,[event+'-'+i,buildId,e.kind,e.eu,1]));
  split.forEach((e,i)=>read('Effect Budget','I'+(4+i),e.eu));
  read('Energy Allocation','E13','Eligible');
 }
 fill('Skill Registry',7,[undefined,s.ready*60,g.minute*60]);
 fill('Skill Registry',8,[undefined,1,+(s.mode==='Active'),1]);
 read('Skill Registry','E7',p.left*60);read('Skill Registry','E8','Eligible');
 fill('Trigger Ledger',4,[event+'-T',r.triggerKind,track(s.id),event,p.count,r.threshold,1,1,1,1,+p.m.recorded,undefined,src]);
 const trigger=read('Trigger Ledger','L4',p.trigger);
 for(const [i,target] of ['Character',track(s.id)].entries()){
  fill('XP Ledger',4+i,[event,actor,target,r.base,r.difficulty,r.contribution,p.novelty,1,0,undefined,undefined,undefined,src]);
 }
 const xp=[];
 for(const i of [4,5]){
  read('XP Ledger','L'+i,'Candidate');
  const raw=read('XP Ledger','K'+i,r.base*r.difficulty*r.contribution*p.novelty);
  xp.push(Math.floor(raw+1e-9));
 }
 assert(xp.every(a=>a===p.xp),'XP rounding mismatch');
 fill('Skill Registry',4,[undefined,p.m.xp,xp[1],1]);set('Skill Registry','C5',r.required);
 read('Skill Registry','E4',p.total);read('Skill Registry','E5',p.mastery);
 return {trace,trigger,xp:xp[0]};
}
function resolve(c,b,id,data,event=C.ident('EVT')){
 assert(c.activeBranch===b.id&&c.branches.includes(b),'Timeline changed');
 assert(/^EVT\d{6,}$/.test(event)&&!b.events.some(e=>e.id===event),'Duplicate or invalid skill event');
 const p=preview(b,id);
 assert(p.readyNow,p.reasons.join(' · ')||'Blocked by GM rules');
 const {s,r,x,energy}=p,buildId=x?C.ident('BLD'):null;
 const checked=data?workbook(data,c,b,p,event,buildId):{trace:[],trigger:p.trigger,xp:p.xp};
 const skillTrack=track(s.id),g=b.game;
 for(const t of [skillTrack,'character']){
  const check=F.xp({...r,novelty:p.novelty,event,track:t,verified:true},b);
  assert(!check.duplicate&&check.whole===checked.xp,'XP already granted or inconsistent');
 }
 const proposed=checked.trigger==='Candidate';
 const candidate={triggerKind:r.triggerKind,name:s.name,skill:s.id,event,source:r.source,profession:'Any profession',
  evidence:p.count,threshold:r.threshold,access:true,prerequisites:true,cooldown:true,approved:true,recorded:false};
 if(proposed)assert(F.trigger(candidate,b).ready,'Trigger already recorded');
 const allocations=x?[{...x,id:buildId}]:[];
 const pools=x?C.budget(allocations,b.pools,b.usedBuilds).remaining:{...b.pools};
 const result=E.resolve(g,{type:'cast',skill:id},{skill:id,cooldown:p.ready-g.minute,xp:checked.xp});
 const victory=result.xp-checked.xp;
 const demand=Object.fromEntries(Object.entries(p.budget?.demand||{}).filter(([,n])=>n>0));
 const cast={version:1,skill:id,name:s.name,rank:s.rank,minute:g.minute,ready:p.ready,cooldown:r.cooldown,stamina:8,
  track:skillTrack,kind:r.triggerKind,count:p.count,threshold:r.threshold,candidate:proposed,recorded:p.m.recorded,
  cost:p.cost,delivered:energy?.delivered||0,upkeep:energy?.upkeep||0,effect:energy?.effect||0,demand,
  before:Object.fromEntries(Object.keys(demand).map(k=>[k,b.pools[k]])),after:Object.fromEntries(Object.keys(demand).map(k=>[k,pools[k]])),
  victory,xp:checked.xp,total:p.total,mastery:p.mastery,novelty:p.novelty,trace:checked.trace};
 const award={track:skillTrack,event,amount:checked.xp,label:s.name+' · skill XP',source:r.source,
  base:r.base,difficulty:r.difficulty,contribution:r.contribution,novelty:p.novelty};
 const cost=Object.entries(demand).map(([k,n])=>amount(n)+' '+poolTitle(k)).join(' + ')||'0';
 const text=result.text+' '+cost+' EU · 8 stamina · '+r.cooldown+' min cooldown. +'+checked.xp+' skill XP'+
  (victory?' · '+victory+' victory XP included in character XP.':'.')+' '+r.triggerKind+' · '+p.count+'/'+r.threshold+
  (proposed?' · candidate added to Goals.':p.m.recorded?' · already proposed.':'.');
 return {...result,text,cast,award,allocations,candidate:proposed?candidate:null,pools,event,revision:b.revision,branch:b.id,campaign:c.id};
}
// Called only inside the normal validated, rollback-capable campaign write.
function record(c,b,r,at=new Date().toISOString()){
 assert(c.id===r.campaign&&c.activeBranch===r.branch&&b.id===r.branch&&b.revision===r.revision&&
  b.game.turn+1===r.game.turn&&!b.events.some(e=>e.id===r.event),'This turn is stale or already recorded');
 const id=r.event,source=r.award.source;
 const engine={type:'cast',action:{type:'cast',skill:r.cast.skill},date:E.date(r.game),minutes:r.minutes,xp:r.xp,turn:r.game.turn};
 const old=b.game;b.game=r.game;b.pools=r.pools;
 b.usedBuilds.push(...r.allocations.map(x=>x.id));
 b.events.push({id,at,source,status:'confirmed',text:r.text,engine,cast:r.cast,award:r.award,allocations:r.allocations});
 b.messages.push({id:C.ident('MSG'),at,role:'gm',status:'confirmed',source:id,text:r.text});
 b.memories.push({id:C.ident('MEM'),at,kind:'Long-term',status:'confirmed',source:id,text:engine.date+' · '+r.text});
 if(b.codex?.length||b.social)(local?require('./world-turns.js'):root.AtlasWorldTurns).advance(b,old,b.events.at(-1),r.facts);
 if(r.candidate)b.memories.push({id:C.ident('MEM'),at,kind:'Goals',status:'proposed',source:id,candidate:r.candidate,
  text:r.cast.kind+' candidate · '+r.cast.name+' · '+r.cast.count+' qualifying uses. Review before granting any unlock.'});
}
function editSkill(b,id,name,settings){
 const s=find(b,id),next=title(name);
 assert(!b.game.skills.some(x=>x.id!==id&&F.key(x.name)===F.key(next)),'This skill name is already in use');
 const checked=C.validateSkillRule(settings),former=s.name;
 s.name=next;s.rule=structuredClone(checked);
 b.events.push({id:C.ident('EVT'),at:new Date().toISOString(),source:checked.source,status:'confirmed',
  text:'Skill rules updated · '+(former===next?next:former+' → '+next)+' · '+checked.resource+' · '+checked.cooldown+' min cooldown.',ruleFor:id});
}
function rename(c,b,d){
 const next={title:title(d.title,120),name:d.name.trim()?title(d.name):'',label:title(d.label),genre:title(d.genre,80),reference:d.reference.trim()?title(d.reference):''};
 const changes=[['Campaign',c.title,next.title],['Character',c.character.name,next.name],['Timeline',b.label,next.label],['Genre',c.genre,next.genre],['Reference',c.reference||'',next.reference]].filter(([,a,v])=>a!==v);
 assert(changes.length,'No names or references changed');
 if(c.character.name!==next.name&&next.name){
  const actor=b.codex?.find(x=>x.id===b.heroCard);if(actor){actor.title=next.name;actor.inputs.name=next.name}
 }
 c.title=next.title;c.character.name=next.name;b.label=next.label;c.genre=next.genre;c.reference=next.reference;
 b.events.push({id:C.ident('EVT'),at:new Date().toISOString(),source:'Player · edit names',status:'confirmed',
  text:changes.map(([k,a,v])=>k+' · '+(a||'Unspecified')+' → '+(v||'Unspecified')).join(' / ')});
}
// Generate read-only views on demand, never persist a second copy of a campaign.
function sheets(c,b){
 const g=b.game,map=summary(b),all=g.skills.map(s=>preview(b,s.id,map));
 const tables={
  'Skill Registry':[['Skill','ID','Mode','Effect','Rank','Energy source','Next EU','Base EU','EU per rank','Cooldown min','Ready minute','Remaining min','Current XP','Mastery target','Eligibility','Evidence'],
   ...all.map(p=>[p.s.name,p.s.id,p.s.mode,p.s.effect,p.s.rank,p.r.resource,p.s.mode==='Active'?p.cost:0,p.r.eu,p.r.perRank,p.r.cooldown,p.s.ready,p.left,p.m.xp,p.r.required,p.reasons.join(' · ')||'Ready',p.r.source])],
  'Actor & timeline':[['Campaign','Campaign ID','Timeline','Branch ID','Scene','Revision','Genre','Book','Character','Age','Location','Minute','Turn','HP','Stamina','Lifetime XP','Level','Gold','Opponent'],
   [c.title,c.id,b.label,b.id,b.scene,b.revision,c.genre,c.reference,c.character.name,c.character.age,g.place,g.minute,g.turn,g.hp,g.stamina,g.xp,E.level(g),g.gold,g.foe?.name]],
  'EU Pools':[['Source','Available EU','Linked active techniques'],...C.resources.map(k=>[poolTitle(k),b.pools[k],all.filter(p=>p.s.mode==='Active'&&(p.x?.[k]>0||p.x?.aux&&p.x.auxSource.toLowerCase()===k)).map(p=>p.s.name).join(', ')])],
  'Build Queue':[['Skill','ID','Source mode','Qi EU','Mana EU','Extra','Extra EU','Element','Form','Method','Mode','Vessel','Capacity','Destination','Control','Form retention','Element retention','Method retention','Mix retention','Delivery retention','EU per tick','Ticks','Requested EU','Delivered EU','Upkeep EU','Effect EU','Allocated EU','Free EU','Approval','Species','Load ratio','Spare EU'],
   ...all.filter(p=>p.x).map(({s,r,x,energy:e})=>[s.name,s.id,r.resource,x.qi,x.mana,x.auxSource,x.aux,x.element,x.form,x.method,x.mode,x.vessel,x.capacity,x.destination,x.control,x.formEfficiency,x.elementEfficiency,x.methodEfficiency,x.mixEfficiency,x.destinationEfficiency,x.upkeep,x.turns,e.input,e.delivered,e.upkeep,e.effect,e.allocated,e.unassigned,r.source,x.vesselPreset?.lineage,x.vesselPreset?C.vesselLoad(x.vesselPreset).ratio:null,x.vesselPreset?C.vesselLoad(x.vesselPreset).spare:null])],
  'Effect Budget':[['Skill','ID','Post-upkeep EU',...C.disciplines],...all.filter(p=>p.x).map(p=>[p.s.name,p.s.id,p.energy.effect,...C.disciplines.map(k=>p.x.effects?.find(d=>d.kind===k)?.eu??0)])],
  'Trigger Ledger':[['Skill','ID','Family','Evidence','Threshold','State','Cooldown ready','Uses so far','Source'],...all.map(p=>[p.s.name,p.s.id,p.r.triggerKind,p.m.evidence,p.r.threshold,p.m.recorded?'Proposed':p.readyNow&&p.propose?'Next use qualifies':'Waiting',!p.left,p.m.uses,p.r.source])],
  'XP Rules':[['Skill','ID','Base XP','Challenge','Contribution','Initial novelty','Loss per use','Uses today','Current novelty','Possible use XP','Current mastery'],...all.map(p=>[p.s.name,p.s.id,p.r.base,p.r.difficulty,p.r.contribution,p.r.novelty,p.r.decay,p.m.today,p.novelty,p.s.mode==='Active'?p.xp:0,Math.min(1,p.m.xp/p.r.required)])],
  'XP Ledger':[['Event','Date','Track','Character XP','Skill XP','Base','Challenge','Contribution','Novelty','Evidence'],
   ...b.events.filter(e=>e.award||e.engine?.xp).slice(-9999).reverse().map(e=>[e.id,e.at,e.award?.track||'character',e.engine?.xp||0,e.award?.track?.startsWith?.('skill-')?e.award.amount:0,e.award?.base,e.award?.difficulty,e.award?.contribution,e.award?.novelty,e.source])],
  'Cast History':[['Event','Skill at use','Skill ID','Turn','Minute','Ready minute','Spent EU','Delivered EU','Effect EU','Stamina','Trigger family','Evidence','Threshold','Proposed','Use XP','Victory XP','Charge split'],
   ...b.events.filter(e=>e.cast).slice(-9999).reverse().map(e=>{const v=e.cast;return [e.id,v.name,v.skill,e.engine?.turn,v.minute,v.ready,v.cost,v.delivered,v.effect,v.stamina,v.kind,v.count,v.threshold,v.candidate,v.xp,v.victory,JSON.stringify(v.demand)]})]
 };
 if(b.vesselPreset){
  const d=b.vesselPreset;
  tables['Saved vessel load']=[['Measure','Value','Source'],...Object.entries(d).map(([k,v])=>[k,v,'Sandbox input']),...Object.entries(C.vesselLoad(d)).map(([k,v])=>[k,v,'Matrix result'])];
 }
 if(b.sandboxes?.length)tables['Sandbox presets']=[['Scenario','Pool','Unit','EU per unit','Capacity','Opening','Reserve','Recovery','Requested EU'],...b.sandboxes.flatMap(s=>C.resources.map(k=>{
  const p=s.pools[k];return [s.code,k,p.unit,p.rate,p.capacity,p.opening,p.reserve,p.recovery,p.request];
 }))];
 if(b.codex?.length)tables['World codex']=[['ID','Category','Name','Source','Recorded','Fields','Results'],...b.codex.map(x=>[x.id,x.kind,x.title,x.source,x.at,JSON.stringify(x.inputs),JSON.stringify(x.value)])];
 if(b.social)Object.assign(tables,(local?require('./social.js'):root.AtlasSocial).tables(b));
 if(b.codex?.length)Object.assign(tables,(local?require('./world-turns.js'):root.AtlasWorldTurns).tables(b));
 return tables;
}
const sheetNames=['Skill Registry','Actor & timeline','EU Pools','Build Queue','Effect Budget','Trigger Ledger','XP Rules','XP Ledger','Cast History'];
const api={sheetNames,sheets,rule,find,sourceFor,track,summary,preview,workbook,resolve,record,editSkill,rename,poolTitle};
if(local)module.exports=api;else root.AtlasCasting=api;
})(globalThis);
