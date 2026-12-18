/* One branch, one validated GM action, one world receipt. No timer and no background writes. */
(function(root){
'use strict';
const local=typeof module!=='undefined'&&!!module.exports;
const W=local?require('./world-rules.js'):root.AtlasWorldRules;
const E=local?require('./engine.js'):root.AtlasEngine;
const M=local?require('./turn-matrix.js'):root.AtlasTurnMatrix;
const {calculate:calc}=M;
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const n=x=>Number(x.toFixed(4)),yes=x=>Number(!!x);
const item=(g,id)=>g.items.find(x=>x.id===id);
const matches=(a,b)=>!!a&&a.trim().toLowerCase()===b.trim().toLowerCase();
const actionNames={beast:'Care for companion',monster:'Start encounter',herb:'Gather herbs',ailment:'Apply condition',device:'Register device',realm:'Meditate',myth:'Observe rite'};
function options(r){
 const s=r.live?.stats;
 if(r.kind==='device'&&s?.item)return [['activate','Use charge'],['service','Repair & recharge']];
 if(r.kind==='monster'&&s?.won)return [];
 if(r.kind==='monster'&&s?.active||r.kind==='ailment'&&s?.active)return [];
 if(r.kind==='realm'&&s?.done&&s.stage===r.inputs.next)return [];
 return actionNames[r.kind]?[['apply',r.kind==='monster'&&s?.engaged?'Resume encounter':actionNames[r.kind]]]:[];
}
function prepare(b,r,mode='apply',food){
 check(b?.game,'Start the local GM first');
 const g=b.game,s=r.live?.stats||{},d=r.inputs,k=r.kind;
 check(options(r).some(([v])=>v===mode),'This action is unavailable. Review the current record.');
 const v=W.evaluate(k,d);
 let a;
 if(k==='beast'){
  const id=food??s.food??0,stock=item(g,id);
  if(id)check(stock&&['Resource','Material','Healing'].includes(stock.kind),'Choose an available ration supply');
  a={type:'companion',name:r.title,food:id};
 }else if(k==='realm')a={type:'meditate',name:r.title};
 else if(k==='myth'){
  check(!d.site||matches(g.place,d.site),'Travel to '+d.site+' before observing this rite');
  a={type:'rite',name:r.title};
 }else if(k==='herb'){
  const stock=Math.min(d.capacity,s.stockLeft??d.stock);
  check(d.gather<=stock,'Only '+stock+' growth available. Lower the harvest or wait for regrowth.');
  a=W.action(k,{...d,stock,renew:0});
  if(s.item)a={type:'adjust',item:s.item,delta:a.qty};
 }else if(k==='device'&&s.item){
  check(item(g,s.item)?.qty>0,'Recover the device before using it');
  if(mode==='service'){
   const bill=Math.ceil(s.worn+Math.max(0,d.charge-s.charge));
   check(bill>0,'This device is already fully serviced');
   check(d.charge>=d.drain,'Capacity is below the charge needed for one use');
   a={type:'service',name:r.title,bill};
  }else{
   check(s.available,'Device needs service');
   a={type:'activate',name:r.title};
  }
 }else if(k==='monster'){
  a=W.action(k,d);
  a.maxHp=s.engaged?s.maxHp:v.health;
  if(s.engaged)a.hp=s.hp;
 }else{
  a=W.action(k,d);
  if(k==='ailment')check(!g.effects.some(t=>t.name===d.type),'That condition is already active. Clear it or wait for expiry.');
 }
 return {...a,worldId:r.id,worldKind:k,source:(r.title+' · '+r.source).slice(0,500)};
}
function createEntry(kind,d,source){
 const tmp={codex:[],events:[],messages:[]};
 return W.save(tmp,kind,d,source);
}
function attach(b,entry,a){
 if(!entry)return;
 check(a.worldId===entry.id&&a.worldKind===entry.kind&&!b.codex?.some(r=>r.id===entry.id),'Duplicate world entry');
 (b.codex??=[]).push(entry);
}
function statsFor(b,r,old,a,facts,time){
 const g=b.game,s=r.live?.stats||{},d=r.inputs,k=r.kind,now=a.worldId===r.id;
 const v=r.value,is=t=>yes(a.type===t),acting=t=>yes(now&&a.type===t);
 const fight=yes(old.foe&&a.type!=='flee'),arrived=!!(is('travel')&&g.place!==old.place);
 const result=(f,show)=>{
  const z=calc(k,f),[status,summary,extra={},note='']=show(z);
  return {live:{turn:g.turn,minute:g.minute,status,summary,stats:{...z,...extra},factors:f},note};
 };
 switch(k){
 case 'actor':{
  const hero=yes(r.id===b.heroCard);
  return result({hp:hero?g.hp:0,maxHp:hero?g.maxHp:1,energy:hero?g.stamina:100,base:v.modifier,town:yes(matches(d.home,g.place)),hero},z=>[
   hero?(g.hp?'Protagonist':'Incapacitated'):z.here?'Present':'Elsewhere',
   (hero?g.hp+'/'+g.maxHp+' HP · '+g.stamina+' stamina · ':d.role+' · ')+'physical check '+(z.bonus>=0?'+':'')+z.bonus,
   hero?{hp:g.hp,stamina:g.stamina,xp:g.xp}:{}]);
 }
 case 'beast':{
  const food=now?a.food:s.food||0,bag=item(g,food);
  const f={oldTrust:s.trust??v.newTrust,oldCondition:s.condition??d.condition,prior:s.growth??d.growth,
   needed:d.needed,days:time.days,daily:d.ration,size:d.size,supply:bag?.qty||0,care:acting('companion'),trip:yes(arrived),fight,rest:is('rest'),
   willing:d.willing,access:d.access,threshold:d.threshold,catalyst:d.catalyst};
  return result(f,z=>{
   if(z.ate){check(bag&&!bag.equipped&&bag.qty>=z.ate,'Ration balance changed');bag.qty-=z.ate}
   const msg=[z.ate?'Consumed '+z.ate+' × '+bag.name:'',z.short?z.short+' unfed day(s)':'',z.evolution&&!s.evolution?'Evolution ready':''].filter(Boolean).join(' · ');
   return [z.short?'Needs food':z.evolution?'Evolution ready':z.bond?'Bond ready':d.willing?'Companion':'Awaiting agreement',
    'Trust '+n(z.trust)+' · growth '+n(z.growth)+'/'+d.needed+' · condition '+n(z.condition*100)+'%',{food},msg];
  });
 }
 case 'monster':{
  const active=!!(now||s.active),engaged=yes(s.engaged||now),won=yes(active&&facts.victory),maxHp=s.engaged?s.maxHp:v.health;
  const combat=E.stats(g);
  return result({oldHp:now?g.foe.hp:s.engaged?s.hp:v.health,hit:active?facts.hit:0,maxHp,attack:active&&g.foe?g.foe.attack:v.attack,
   armor:combat.armor,strike:combat.attack,counter:active?facts.counter:0,won},z=>{
   const still=yes(active&&g.foe),defeated=yes(won||s.won);
   if(still)check(g.foe.hp===z.hp,'Monster HP and GM outcome disagree');
   if(won)check(z.reward===facts.victory,'Victory XP and matrix disagree');
   return [defeated?'Defeated':still?'In combat':engaged?'Disengaged':'Scouted',
    n(z.hp)+'/'+maxHp+' HP · '+(defeated?'victory recorded':z.hits+' hits left · '+z.danger+' incoming'),
    {active:still,engaged,won:defeated,maxHp},
    won?'Victory · '+z.reward+' XP included':active&&facts.counter?'Counter −'+facts.counter+' HP':''];
  });
 }
 case 'herb':{
  const id=s.item||(now?g.items.at(-1).id:null),inventory=item(g,id)?.qty||0;
  return result({stock:Math.min(d.capacity,s.stockLeft??d.stock),capacity:d.capacity,renew:d.renew,days:time.days,gather:now?d.gather:0,quality:d.quality,price:d.value,inventory},z=>{
   if(now)check(z.yield===(a.qty??a.delta)&&z.allowed,'Harvest and GM inventory disagree');
   return [z.stockLeft<d.gather?'Regrowing':'Harvestable',z.stockLeft+'/'+d.capacity+' growth · '+inventory+' in inventory · '+z.worth+' gold',
    id?{item:id,inventory}:{inventory},[z.grown?'Regrew '+z.grown:'',z.yield?'Harvested '+z.yield:''].filter(Boolean).join(' · ')];
  });
 }
 case 'ailment':{
  const active=!!(now||s.active),effect=g.effects.find(e=>e.name===d.type);
  const until=now?effect.until:s.until||0,cured=yes(active&&!effect&&a.type==='use'&&item(old,a.item)?.kind==='Cleanse');
  const initial=now?v.minutes:s.initial??v.minutes;
  return result({before:old.minute,after:g.minute,until:active?until:0,poison:yes(active&&d.type==='Poison'),cured,initial,oldHp:facts.beforePoison??old.hp},z=>{
   if(active&&d.type==='Poison')check(z.damage===facts.poison,'Poison and GM outcome disagree');
   const linked=yes(active&&effect&&z.left>0);
   return [linked?'Active':cured||s.cured&&!now?'Cleansed':until?'Expired':'Prepared',
    d.type+' · '+z.left+' min left · '+((s.loss||0)+z.damage)+' total HP lost',
    {active:linked,until,initial,loss:(s.loss||0)+z.damage,cured:now?0:cured||s.cured||0},z.damage?'−'+z.damage+' HP from poison':''];
  });
 }
 case 'device':{
  const id=s.item||(now?g.items.at(-1).id:null),gear=item(g,id),was=item(old,id);
  const strike=!!(is('attack')||is('cast')&&['Strike','Fury'].includes(old.skills.find(x=>x.id===a.skill)?.effect));
  const trigger=yes(acting('activate')||was?.equipped&&gear?.equipped&&(
   gear.kind==='Weapon'&&strike||gear.kind==='Armor'&&fight&&!facts.victory||gear.kind==='Accessory'&&is('rest')));
  return result({initial:s.item?s.charge:d.charge,wear:s.item?s.worn:d.wear,rate:d.drain,rating:d.power,eff:d.retention,trigger,cap:d.charge,repair:acting('service')},z=>{
   if(gear){
    if(acting('service'))check(z.bill===a.bill,'Service bill changed');
    gear.power=z.power;gear.spent=!z.available;if(gear.spent)gear.equipped=false;
   }
   return [!gear?'Blueprint':!gear.qty?'Out of stock':!z.available?'Needs service':gear.equipped?'Equipped':'In inventory',
    n(z.charge)+' EU · '+z.uses+' uses · '+n(100-z.worn)+'% durability · power '+z.power,
    id?{item:id}:{},z.used?'Used '+n(z.spent)+' EU'+(!z.available?' · disengaged':''):''];
  });
 }
 case 'realm':{
  const restart=!!(s.done&&s.stage===d.stage&&s.stage!==d.next);
  const done=yes(s.done&&!restart);
  return result({prior:restart?d.progress:s.progress??d.progress,target:d.target,foundation:d.foundation,oldStable:s.stability??v.stable,minimum:d.minStable,
   practice:time.practice,train:is('train'),cast:is('cast'),meditate:acting('meditate'),rest:is('rest'),hurt:time.hurt,
   permission:d.permission,trial:d.event,done},z=>{
   const complete=yes(done||z.advance);
   const stage=z.advance?d.next:s.stage??d.stage;
   return [complete?'Advanced':z.eligible?'Awaiting trial':z.ready>=1?'Stabilize':'In practice',
    (stage||'Unranked')+' · '+n(z.progress)+' points · '+n(z.ready*100)+'% ready · stability '+n(z.stability),
    {stage,done:complete},z.advance?'Advanced to '+d.next:z.gain?'+'+z.gain+' progress':''];
  });
 }
 case 'myth':{
  const site=matches(d.site,g.place),visit=yes(arrived&&site);
  return result({memory:s.retained??d.memory,support:d.followers,opposition:d.challenge,visit,rite:acting('rite'),away:matches(d.site,old.place)?0:time.days,witness:d.witness,authority:d.authority},z=>[
   z.review?'Review witness':site?'At sacred site':'Tradition','Memory '+n(z.retained)+' · reach '+n(z.reach)+' · tension '+n(z.tension),{},visit?'Sacred site reached':'']);
 }
 case 'dice':{
  const logged=s.logged??Math.max(0,g.turn-1);
  return result({turn:g.turn,logged,total:v.total,target:d.target},z=>[z.passed?'Passed':'Missed','Total '+v.total+' vs '+d.target+' · margin '+z.margin,{logged}]);
 }
 default:throw Error('Unknown world record');
 }
}
function advance(b,old,event,facts){
 const g=b.game,act=event.engine.action,records=b.codex||[];
 if(b.social||act.type==='social')(local?require('./social.js'):root.AtlasSocial).advance(b,old,event);
 if(!records.length)return;
 check(!event.world&&g.turn===old.turn+1&&g.turn===event.engine.turn&&event.id===b.events.at(-1)?.id,'World turn is stale or already settled');
 if(act.worldId)check(records.some(r=>r.id===act.worldId&&r.kind===act.worldKind),'World record not found');
 const f={before:old.minute,after:g.minute,xp:event.engine.xp,oldHp:old.hp,hp:g.hp},time=calc('clock',f);
 const changes=[],ids=new Set();
 // Supplies are consumed before inventory balances are displayed. Gear wear affects the next strike.
 const order=['device','beast','herb','monster','ailment','realm','actor','myth','dice'];
 const sorted=records.slice().sort((a,b)=>order.indexOf(a.kind)-order.indexOf(b.kind));
 if(!b.heroCard){
  const hero=records.find(r=>r.kind==='actor'&&r.source.startsWith('Player-reviewed story builder'));
  if(hero)b.heroCard=hero.id;
 }
 for(const r of sorted){
  const prev=r.live;
  check(!prev||prev.turn<g.turn,'This record already advanced');
  const {live,note}=statsFor(b,r,old,act,facts,time);
  if(live.stats.item){
   check(!ids.has(live.stats.item),'Two records cannot manage the same item');ids.add(live.stats.item);
  }
  const changed=prev?.summary!==live.summary||prev?.status!==live.status;
  if(changed||note||r.id===act.worldId){
   const detail=[note,prev&&prev.status!==live.status?prev.status+' → '+live.status:live.status,live.summary].filter(Boolean).join(' · ');
   changes.push({id:r.id,kind:r.kind,title:r.title,detail:detail.slice(0,800)});
  }
  r.live=live;
 }
 E.validate(g);
 event.world={version:1,turn:g.turn,checked:records.length,changes};
 const highlights=changes.filter(x=>x.kind!=='actor'&&x.kind!=='dice').slice(0,3);
 if(highlights.length){
  const tail='\n'+highlights.map(x=>x.title+' · '+x.detail).join('\n')+(changes.length>highlights.length?'\nSee the world ledger for all changes.':'');
  event.text+=tail;
  const msg=b.messages.at(-1);if(msg?.source===event.id)msg.text+=tail;
 }
}
const tableNames=['World state','Turn calculations','World ledger'];
function tables(b){
 const current=[['Record','Type','Name','Turn','Status','Current state','Origin']],factors=[['Record','Name','Worksheet','Cell','Measure','Value','Rule']],ledger=[['Turn','Date','Action','Record','System','Name','Change']];
 for(const r of b.codex||[]){
  const m=M.rules[r.kind],l=r.live;
  current.push([r.id,r.kind,r.title,l?.turn??null,l?.status||'Pending first turn',l?.summary||'',r.source]);
  if(!l)continue;
  for(const [key,label] of Object.entries(m.names)){
   const expr=m.calc.find(o=>o.id===key);
   factors.push([r.id,r.title,m.name,m.address[key],label,expr?l.stats[key]:l.factors[key],expr?.f||'Input']);
  }
 }
 for(let i=b.events.length-1;i>=0&&ledger.length<10000;i--){
  const e=b.events[i];if(!e.world)continue;
  for(const c of e.world.changes){
   if(ledger.length>=10000)break;
   ledger.push([e.engine.turn,e.engine.date,e.engine.type,c.id,c.kind,c.title,c.detail]);
  }
 }
 return Object.fromEntries(tableNames.map((k,i)=>[k,[current,factors,ledger][i]]));
}
const api={prepare,options,createEntry,attach,advance,tableNames,tables};
if(local)module.exports=api;else root.AtlasWorldTurns=api;
})(globalThis);
