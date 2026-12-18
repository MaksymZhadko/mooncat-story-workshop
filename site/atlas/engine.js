/* Studio 3.2. Pure, deterministic and scoped to one timeline. */
(function(root){
'use strict';
const check=(ok,why)=>{if(!ok)throw Error(why)};
function number(n,lo=0,hi=1e9){
 check(Number.isSafeInteger(n)&&n>=lo&&n<=hi,'Expected a whole number from '+lo+' to '+hi);
 return n;
}
function label(s,max=100){
 check(typeof s==='string'&&s.trim()&&s.length<=max,'Supply a label or source up to '+max+' characters');
 return s.trim();
}
const types=['Weapon','Armor','Accessory','Healing','Cleanse','Material','Resource'];
const powers=['Strike','Ward','Fury','Remedy'];
const conditions=['Injury','Poison','Curse','Disease','Guard','Haste'];
const active=(g,k)=>g.effects.some(x=>x.name===k);
const mood=f=>f.trust>=30?'Allied':f.trust<=-30?'Hostile':'Neutral';
const level=g=>1+Math.floor(g.xp/100);
function date(g){
 const day=Math.floor(g.minute/1440),part=n=>String(n).padStart(2,'0');
 return 'Year '+(1+Math.floor(day/(g.months*g.days)))+' · Month '+(1+Math.floor(day/g.days)%g.months)+' · Day '+(day%g.days+1)+' · '+part(Math.floor(g.minute/60)%24)+':'+part(g.minute%60);
}
function validate(g){
 check(g&&g.version===1,'Unknown rules profile');
 label(g.place);label(g.origin,500);
 number(g.days,1,400);number(g.months,1,100);number(g.minute,0,1e12);
 number(g.maxHp,1,1e6);number(g.hp,0,g.maxHp);number(g.stamina,0,100);
 number(g.gold);number(g.xp);number(g.turn);number(g.next,1);
 for(const [key,cap] of [['items',500],['factions',30],['skills',100],['effects',conditions.length],['claims',5000]]){
  check(Array.isArray(g[key])&&g[key].length<=cap,'Invalid '+key+' collection');
 }
 check(g.factions.length,'Supply a faction');
 const ids=new Set(),slots=new Set();
 for(const x of [...g.items,...g.factions,...g.skills]){
  label(x.name);number(x.id,1,g.next-1);check(!ids.has(x.id),'Duplicate identity');ids.add(x.id);
 }
 for(const x of g.items){
  check(types.includes(x.kind)&&typeof x.equipped==='boolean','Invalid item');
  number(x.qty,0,1e6);number(x.power,0,1000);number(x.price,0,1e6);number(x.weight,0,1000);
  if(x.equipped){check(x.qty&&types.slice(0,3).includes(x.kind)&&!slots.has(x.kind),'Equipment conflict');slots.add(x.kind)}
 }
 for(const f of g.factions){number(f.trust,-100,100);number(f.stock,0,100);number(f.treasury);number(f.income,-10000,10000)}
 for(const s of g.skills){check(powers.includes(s.effect)&&['Active','Passive'].includes(s.mode),'Invalid skill');number(s.rank,1,10);number(s.ready,0,1e12)}
 check(new Set(g.effects.map(e=>e.name)).size===g.effects.length,'Duplicate condition');
 for(const e of g.effects){check(conditions.includes(e.name),'Invalid effect');number(e.until,g.minute+1,1e12)}
 check(new Set(g.claims).size===g.claims.length,'Duplicate XP anchor');for(const c of g.claims)label(c,200);
 if(g.foe!==null){label(g.foe.name);number(g.foe.hp,1,1e6);number(g.foe.attack,1,1000);number(g.foe.maxHp,g.foe.hp,1e6)}
 return g;
}
function start(x){
 const g={version:1,origin:label(x.source,500),place:label(x.place),days:x.days,months:x.months,minute:x.minute,
 hp:x.hp,maxHp:x.maxHp,stamina:x.stamina,gold:x.gold,xp:x.xp,turn:0,next:1,items:[],skills:[],effects:[],foe:null,claims:[],factions:[]};
 g.factions.push({id:g.next++,name:label(x.faction),trust:0,stock:50,treasury:500,income:5});
 return validate(g);
}
const pick=(xs,id)=>{const x=xs.find(i=>i.id===id);check(x,'Select a valid entry');return x};
function price(item,f,side){
 check(item.price>0,'This entry has no trade price');
 const cost=Math.max(1,Math.ceil(item.price*(150-f.stock-Math.trunc(f.trust/4))/100));
 return side==='sell'?Math.max(1,Math.floor(cost*.6)):cost;
}
function stats(g){
 let attack=4+Math.min(50,level(g)),armor=0,regen=0;
 for(const x of g.items.filter(x=>x.equipped)){
  if(x.kind==='Weapon')attack+=x.power;
  if(x.kind==='Armor')armor+=x.power;
  if(x.kind==='Accessory')regen+=x.power;
 }
 for(const s of g.skills.filter(s=>s.mode==='Passive')){
  if(s.effect==='Strike')attack+=s.rank;
  if(s.effect==='Fury'&&g.hp*2<=g.maxHp)attack+=s.rank*3;
  if(s.effect==='Ward')armor+=s.rank;
  if(s.effect==='Remedy')regen+=s.rank;
 }
 if(active(g,'Guard'))armor+=5;
 if(active(g,'Curse'))attack=Math.floor(attack/2);
 if(active(g,'Injury'))attack-=2;
 if(active(g,'Disease'))attack--;
 return {attack:Math.max(1,attack),armor,regen,weight:g.items.reduce((v,x)=>v+x.weight*x.qty,0)};
}
function advance(g,minutes,notes,facts){
 number(minutes,1,525600);
 const old=g.minute,end=old+minutes;
 const poison=g.effects.find(x=>x.name==='Poison');
 if(poison){
  const ticks=Math.floor(Math.min(end,poison.until)/60)-Math.floor(old/60);
  facts.beforePoison=g.hp;const loss=Math.min(g.hp,ticks*2);facts.poison=loss;if(loss){g.hp-=loss;notes.push('Poison costs '+loss+' HP.')}
 }
 for(let day=Math.floor(old/1440)+1;day<=Math.floor(end/1440);day++){
  for(const f of g.factions){
   const prior=mood(f);
   f.treasury=Math.max(0,f.treasury+f.income+(f.stock>=50?2:-2));
   f.stock=Math.max(0,Math.min(100,f.stock+(f.treasury?2:-3)));
   f.trust=Math.max(-100,Math.min(100,f.trust+(f.treasury===0?-2:day%7===0?-Math.sign(f.trust):0)));
   if(mood(f)!==prior)notes.push(f.name+' becomes '+mood(f).toLowerCase()+'.');
  }
 }
 g.minute=end;
 g.effects=g.effects.filter(e=>{if(e.until>end)return true;notes.push(e.name+' expires.');return false});
}
function resolve(input,a,cast){
 const g=structuredClone(validate(input)),out=[],before=g.minute,facts={hit:0,counter:0,victory:0,poison:0};
 let time=0,combat=false,damage=0,guard=false,award=0;
 const effect=(name,minutes)=>{
  const until=g.minute+number(minutes,1,525600);
  const e=g.effects.find(x=>x.name===name);if(e)e.until=Math.max(until,e.until);else g.effects.push({name,until});
 };
 const spend=(n)=>{check(g.stamina>=n,'Insufficient stamina. Rest or brace.');g.stamina-=n};
 const heal=(n)=>{const gain=Math.min(g.maxHp-g.hp,n);g.hp+=gain;return gain};
 const unique=(xs)=>{const name=label(a.name);check(!xs.some(x=>x.name.toLowerCase()===name.toLowerCase()),'Name already registered');return name};
 const item=()=>pick(g.items,a.item), faction=()=>pick(g.factions,a.faction),skill=()=>pick(g.skills,a.skill);
 if(g.foe)check(['attack','brace','flee','cast','use','equip','unequip'].includes(a.type),'Resolve the encounter or withdraw first');
 if(!g.hp)check(['rest','use','flee','record','adjust'].includes(a.type),'Incapacitated. Rest, recover or use a healing item.');
 switch(a.type){
 case 'record':{
  const name=unique(g.items);g.items.push({id:g.next++,name,qty:a.qty,kind:a.kind,power:a.power,price:a.price,weight:a.weight,equipped:false});
  if(a.worldId&&a.worldKind==='herb')time=10;out.push('I record '+a.qty+' × '+name+' in my ledger.');break}
 case 'adjust':{
  const x=item();number(a.delta,-1e6,1e6);check(a.delta,'Enter a quantity change');x.qty+=a.delta;check(x.qty>=Number(x.equipped),'Insufficient free quantity. Unequip first.');
  if(a.worldId&&a.worldKind==='herb')time=10;out.push(x.name+' balance changes by '+a.delta+' to '+x.qty+'.');break}
 case 'equip':case 'unequip':{
  const x=item(),on=a.type==='equip';check(!on||!x.spent,'Service this device before equipping it.');check(x.qty&&types.slice(0,3).includes(x.kind)&&x.equipped!==on,'Select available equipment');
  for(const y of g.items)if(y.kind===x.kind)y.equipped=false;x.equipped=on;
  out.push('I '+a.type+' '+x.name+'.');time=1;combat=!!g.foe;break}
 case 'use':{
  const x=item();check(x.qty>0,'No units left');
  if(x.kind==='Healing'){check(g.hp<g.maxHp&&x.power>0,'Healing would have no effect');out.push('I recover '+heal(x.power)+' HP with '+x.name+'.')}
  else{check(x.kind==='Cleanse'&&g.effects.some(e=>conditions.slice(0,4).includes(e.name)),'Select a usable remedy');g.effects=g.effects.filter(e=>!conditions.slice(0,4).includes(e.name));out.push('I use '+x.name+'. Harmful conditions clear.')}
  x.qty--;time=1;combat=!!g.foe;break}
 case 'social':{
  check(/^NPC[0-9]{6,70}$/.test(a.who),'Choose a social profile.');
  time=number(a.minutes,1,180);out.push('The conversation takes '+time+' minutes.');break}
 case 'companion':case 'meditate':case 'rite':case 'activate':case 'service':{
  check(/^FCT[0-9]{6,70}$/.test(a.worldId),'Choose an entry from the world library');
  const title=label(a.name);
  if(a.type==='companion'){spend(2);time=10;out.push('I tend to '+title+'.')}
  if(a.type==='meditate'){spend(4);time=30;out.push('I practice '+title+'.')}
  if(a.type==='rite'){spend(1);time=15;out.push('I observe the rite of '+title+'.')}
  if(a.type==='activate'){time=1;out.push('I activate '+title+'.')}
  if(a.type==='service'){
   const cost=number(a.bill,1,1000100);check(g.gold>=cost,'Not enough gold for service');
   g.gold-=cost;time=10;out.push('I pay '+cost+' gold to repair and recharge '+title+'.');
  }
  break}
 case 'faction':{
  const name=unique(g.factions);g.factions.push({id:g.next++,name,trust:a.trust,stock:a.stock,treasury:a.treasury,income:a.income});out.push(name+' enters the regional ledger.');break}
 case 'buy':case 'sell':{
  const x=item(),f=faction(),buy=a.type==='buy',qty=number(a.qty,1,100),total=price(x,f,a.type)*qty;
  if(buy){check(f.stock>=qty&&g.gold>=total,'Insufficient market stock or gold')}
  else check(x.qty-Number(x.equipped)>=qty&&f.treasury>=total&&f.stock+qty<=100,'Check free units, treasury or market capacity');
  const cost=buy?total:-total;g.gold-=cost;f.treasury+=cost;x.qty+=buy?qty:-qty;f.stock+=buy?-qty:qty;
  out.push('I '+a.type+' '+qty+' × '+x.name+' for '+total+' gold at '+f.name+'.');time=10;break}
 case 'envoy':{
  const f=faction();check(g.gold>=10&&f.trust<100,'Requires 10 gold and room to improve relations');g.gold-=10;f.treasury+=10;f.trust=Math.min(100,f.trust+15);
  out.push('I contribute 10 gold to '+f.name+'. Relations reach '+f.trust+' ('+mood(f)+').');time=60;break}
 case 'travel':{
  const target=label(a.place);check(target!==g.place,'Already at this location');const minutes=number(a.minutes,1,1440);const cost=Math.ceil(minutes/60)+Math.ceil(stats(g).weight/25);spend(cost);
  time=active(g,'Haste')?Math.ceil(minutes*.75):minutes;out.push('I set out for '+target+' with '+stats(g).weight+' units of cargo.');break}
 case 'wait':time=number(a.minutes,1,525600);out.push('Time passes at '+g.place+'.');break;
 case 'rest':{
  time=number(a.minutes,30,1440);out.push('I rest at '+g.place+'.');break}
 case 'condition':check(conditions.includes(a.name),'Choose a status');effect(a.name,a.minutes);out.push(a.name+' applies for '+a.minutes+' minutes.');break;
 case 'encounter':{
  g.foe={name:label(a.name),hp:a.hp,maxHp:a.worldId?a.maxHp:a.hp,attack:a.attack};out.push('I face '+g.foe.name+' at '+g.place+'.');break}
 case 'attack':check(g.foe,'Set an opponent first');spend(4);damage=stats(g).attack;combat=true;time=1;break;
 case 'brace':check(g.foe,'No active encounter');g.stamina=Math.min(100,g.stamina+8);guard=true;combat=true;time=1;out.push('I brace for the next blow and catch my breath.');break;
 case 'flee':check(g.foe,'No active encounter');out.push('I break away from '+g.foe.name+'.');g.foe=null;time=5;break;
 case 'learn':{
  const name=unique(g.skills);g.skills.push({id:g.next++,name,effect:a.effect,mode:a.mode,rank:1,ready:0});out.push('I add '+name+' to my '+a.mode.toLowerCase()+' skills.');break}
 case 'train':{
  const s=skill();check(s.rank<10,'Maximum skill rank');spend(15);s.rank++;award=15;time=60;out.push('I train '+s.name+' to rank '+s.rank+'.');break}
 case 'convert':{
  const s=skill();check(s.rank>=2&&g.xp>=30&&s.ready<=g.minute,'Requires rank 2, 30 lifetime XP and no cooldown');spend(10);s.mode=s.mode==='Active'?'Passive':'Active';time=15;out.push(s.name+' changes to '+s.mode+'.');break}
 case 'cast':{
  const s=skill();check(s.mode==='Active'&&s.ready<=g.minute,'Skill is passive or cooling down');// A bound technique must pass the campaign matrix before the combat step.
  check(!s.rule||cast?.skill===s.id,'Use the campaign skill resolver');
  const duration=number(cast?.cooldown??3,1,525600);
  if(cast)award=number(cast.xp,0,100000);
  spend(8);s.ready=g.minute+duration;time=1;combat=!!g.foe;out.push('I activate '+s.name+'.');
  if(s.effect==='Strike'||s.effect==='Fury'){check(g.foe,'An opponent is required');damage=stats(g).attack+s.rank*(s.effect==='Fury'&&g.hp*2<=g.maxHp?6:3)}
  if(s.effect==='Ward')effect('Guard',3+s.rank);
  if(s.effect==='Remedy'){check(g.hp<g.maxHp,'HP already full');out.push('I recover '+heal(s.rank*6)+' HP.')}break}
 case 'award':{
  const key=label(a.source,200).toLowerCase();check(!g.claims.includes(key),'XP already awarded for this source');g.claims.push(key);award=number(a.amount,1,100000);out.push('The reviewed award is recorded.');break}
 default:throw Error('Unsupported action. Use the story room for free-form play.');
 }
 if(combat){
  const f=g.foe;
  if(damage){const dealt=Math.min(damage,f.hp);f.hp-=dealt;facts.hit=dealt;out.push('My strike deals '+dealt+' damage to '+f.name+'.')}
  if(!f.hp){out.push(f.name+' falls.');facts.victory=Math.min(100,5+Math.ceil(f.maxHp/2));award+=facts.victory;g.foe=null}
  else{
   const hit=Math.min(g.hp,Math.max(0,f.attack-stats(g).armor-(guard?6:0)));facts.counter=hit;g.hp-=hit;
   out.push(f.name+' counters for '+hit+' damage.');
   if(hit&&g.hp*3<=g.maxHp){effect('Injury',180);out.push('An injury weakens my attacks.')}
   if(!g.hp){g.foe=null;out.push('The encounter ends in defeat.')}
  }
 }
 if(time)advance(g,time,out,facts);
 if(a.type==='rest'){g.stamina=Math.min(100,g.stamina+Math.floor(time/3));out.push('I recover '+heal(Math.floor(time/15)+stats(g).regen)+' HP.')}
 if(a.type==='travel'&&g.hp){g.place=label(a.place);out.push('I arrive at '+g.place+'.')}
 if(!g.hp){g.foe=null;out.push('I need recovery before I can act again.')}
 if(award){g.xp+=award;out.push('I earn '+award+' XP.');if(level(g)>level(input))out.push('I reach level '+level(g)+'.')}
 g.turn++;
 return {game:validate(g),text:out.join(' '),minutes:g.minute-before,xp:award,facts};
}
function compare(b,other){
 check(b.id===other.id,'Different branch. Reconcile the matching timeline only.');
 const byId=new Map(b.memories.map(m=>[m.id,m]));
 return other.memories.map(m=>{
  const prev=byId.get(m.id);
  const collision=b.memories.find(x=>x.kind===m.kind&&x.source&&x.source===m.source&&x.text!==m.text);
  const same=b.memories.some(x=>x.importedId===m.id&&x.text===m.text&&x.kind===m.kind&&x.importedSource===m.source&&x.importedStatus===m.status)||prev&&['text','source','kind','status'].every(k=>prev[k]===m[k]);
  return {record:m,local:prev||collision,state:same?'Same':prev||collision?'Conflict':'Incoming'};
 }).filter(x=>x.state!=='Same');
}
function context(b){
 const superseded=new Set(b.memories.filter(m=>m.status==='confirmed'&&m.replaces).map(m=>m.replaces));
 return b.memories.filter(m=>!superseded.has(m.id));
}
const api={start,resolve,validate,compare,context,types,powers,conditions,stats,price,date,level,mood};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AtlasEngine=api;
})(globalThis);
