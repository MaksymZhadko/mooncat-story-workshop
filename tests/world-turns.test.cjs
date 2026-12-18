'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const C=require('../site/atlas/core'),W=require('../site/atlas/world-rules'),M=require('../site/atlas/turn-matrix'),E=require('../site/atlas/engine'),L=require('../site/atlas/world-turns'),A=require('../site/atlas/casting'),S=require('../site/atlas/world-stories');
const w={};vm.runInNewContext(fs.readFileSync(__dirname+'/../site/atlas/library.js','utf8'),{window:w});
const stories=structuredClone(w.CrossroadsLibrary.stories);
function setup(){
 const c=S.create(S.setup(stories[0])),b=c.branches[0];b.pools.qi=100;
 b.game.hp=b.game.maxHp=100;b.game.gold=100;
 return {c,b};
}
const save=c=>({...C.blank(),campaigns:[c],selected:c.id});
const checked=c=>assert.deepEqual(C.parseBackup(JSON.stringify(save(c))),save(c));
const put=(b,k,d={})=>W.save(b,k,{...W.defaults(k),...d},'GM test');
function step(b,a,entry){
 const old=b.game,r=E.resolve(old,a),id=C.ident('EVT'),at=new Date().toISOString();
 const event={id,source:'GM',at,text:r.text,status:'confirmed',engine:{turn:r.game.turn,type:a.type,action:a,minutes:r.minutes,xp:r.xp,date:E.date(r.game)}};
 L.attach(b,entry,a);b.game=r.game;b.events.push(event);
 b.messages.push({id:C.ident('MSG'),source:id,role:'gm',at,text:r.text,status:'confirmed'});
 L.advance(b,old,event,r.facts);b.revision++;
 return {event,old,r};
}
const act=(b,r,mode,food)=>step(b,L.prepare(b,r,mode,food));
const wait=(b,minutes)=>step(b,{type:'wait',minutes});
test('Every worksheet calculates exactly what is displayed and every demo advances its own collection',()=>{
 assert.equal(Object.keys(M.sheets).length,11);
 assert.equal(Object.values(M.sheets).flat(2).filter(x=>x.f).length,53);
 C.rules(M.sheets);
 for(const [k,m] of Object.entries(M.rules)){
  const z=M.calculate(k,m.defaults);
  for(const o of m.calc)assert.equal(z[o.id],M.sheets[m.name][o.row][1].v);
 }
 for(const s of stories){
  const plan=S.setup(s);plan.worldSet=S.inspiration(s);
  const c=S.create(plan),b=c.branches[0];
  assert.equal(S.populate(b,plan.worldSet,'repeat'),0);assert.equal(b.codex.length,8);
  wait(b,1440);checked(c);
  assert.ok(b.codex.every(r=>r.live.turn===1));assert.equal(b.events.at(-1).world.checked,8);
  for(const r of b.codex){
   const z=M.calculate(r.kind,r.live.factors);
   for(const [key,v] of Object.entries(z))assert.equal(r.live.stats[key],v);
  }
 }
});
test('Harvest uses only present stock, shares a stable inventory ID, regrows on midnights and feeds a willing companion',()=>{
 const {c,b}=setup(),h=put(b,'herb'),pet=put(b,'beast',{willing:1,access:1,trust:70});
 act(b,h);const id=h.live.stats.item;
 assert.equal(h.live.stats.stockLeft,20);assert.equal(b.game.items[0].qty,6);
 act(b,h);assert.equal(b.game.items.length,1);assert.equal(h.live.stats.stockLeft,12);assert.equal(b.game.items[0].qty,12);
 act(b,pet,'apply',id);assert.equal(pet.live.stats.bond,1);
 const old=pet.live.stats.trust;
 wait(b,1440-b.game.minute);assert.equal(h.live.stats.stockLeft,18);assert.equal(h.live.stats.inventory,9);
 assert.equal(pet.live.stats.ate,3);assert.equal(pet.live.stats.trust,old);
 wait(b,4*1440);assert.equal(h.live.stats.stockLeft,40);assert.equal(b.game.items[0].qty,0);
 assert.equal(pet.live.stats.short,1);assert.equal(pet.live.stats.trust,old-2);
 const x=put(b,'herb',{name:'New herb',stock:1,gather:3,renew:100});assert.throws(()=>L.prepare(b,x),/growth/);
 checked(c);
});
test('Device uses the linked equipment only on matching turns, disengages and requires paid service',()=>{
 const {c,b}=setup(),d=put(b,'device',{type:'Weapon',charge:8,wear:0,drain:4}),m=put(b,'monster',{hp:100,power:1});
 act(b,d);step(b,{type:'equip',item:d.live.stats.item});wait(b,240);assert.equal(d.live.stats.charge,8);
 act(b,m);step(b,{type:'attack'});assert.equal(d.live.stats.charge,4);assert.equal(m.live.stats.hp,b.game.foe.hp);
 step(b,{type:'attack'});assert.equal(d.live.stats.uses,0);assert.equal(b.game.items[0].equipped,false);assert.equal(b.game.items[0].power,0);
 step(b,{type:'flee'});const left=m.live.stats.hp;
 assert.throws(()=>step(b,{type:'equip',item:d.live.stats.item}),/Service/);
 act(b,d,'service');assert.equal(b.game.gold,90);assert.equal(d.live.stats.charge,8);
 act(b,m);assert.equal(b.game.foe.hp,left);assert.equal(b.game.foe.maxHp,100);
 checked(c);
});
test('Injury, poison damage and cleansing reconcile with the clock without charging HP twice',()=>{
 const {c,b}=setup();const x=put(b,'ailment',{duration:120,resist:0,ward:0});
 act(b,x);assert.throws(()=>L.prepare(b,put(b,'ailment',{name:'Second'})),/already active/);
 wait(b,60);assert.equal(x.live.stats.left,60);assert.equal(x.live.stats.damage,2);assert.equal(b.game.hp,98);
 wait(b,60);assert.equal(x.live.status,'Expired');assert.equal(x.live.stats.loss,4);assert.equal(b.game.hp,96);
 wait(b,480);assert.equal(x.live.stats.loss,4);
 act(b,x);step(b,{type:'record',name:'Antidote',kind:'Cleanse',power:0,qty:1,price:0,weight:0});
 step(b,{type:'use',item:b.game.items[0].id});assert.equal(x.live.status,'Cleansed');wait(b,300);
 assert.equal(b.game.hp,96);assert.equal(x.live.stats.left,0);checked(c);
});
test('Casting and victory settle together once with cooldown, XP, opponent state, realm and hero',()=>{
 const {c,b}=setup(),m=put(b,'monster',{hp:3}),r=put(b,'realm',{target:80,foundation:1,permission:1,event:1});
 step(b,{type:'learn',mode:'Active',effect:'Strike',name:'Impact'});const skill=b.game.skills[0];skill.rule=C.skillRule('Strike','qi','Fixture');act(b,m);
 const before=JSON.stringify(b),cast=A.resolve(c,b,skill.id);assert.equal(JSON.stringify(b),before);
 A.record(c,b,cast);assert.equal(b.game.foe,null);assert.equal(m.live.status,'Defeated');assert.equal(r.live.status,'Advanced');
 assert.equal(r.live.stats.stage,r.inputs.next);assert.equal(m.live.stats.reward,cast.cast.victory);
 assert.equal(b.game.xp,cast.xp);assert.equal(b.pools.qi,94);assert.equal(b.codex[0].live.stats.xp,cast.xp);assert.ok(b.game.skills[0].ready>b.game.minute);
 assert.throws(()=>A.record(c,b,cast),/stale/);assert.throws(()=>L.prepare(b,m));
 const amount=r.live.stats.progress;wait(b,5);assert.equal(r.live.stats.advance,0);assert.equal(r.live.stats.progress,amount);
 assert.equal(m.live.stats.reward,0);checked(c);
});
test('Unverified trials cannot unlock a realm, and clock, draft and branch boundaries survive save/load',()=>{
 const {c,b}=setup(),r=put(b,'realm',{foundation:1,target:80,event:0,permission:1}),dice=put(b,'dice',{first:18});
 const {old,event,r:result}=act(b,r);
 assert.equal(r.live.status,'Awaiting trial');assert.equal(r.live.stats.progress,85);
 assert.throws(()=>L.advance(b,old,event,result.facts),/already/);
 const copy=C.createBranch('Alternative',b);c.branches.push(copy);const frozen=JSON.stringify(b);wait(copy,1440);
 assert.equal(JSON.stringify(b),frozen);assert.equal(copy.codex.at(-1).live.stats.age,dice.live.stats.age+1);
 const a=A.sheets(c,b);assert.equal(a['World state'].length,5);assert.ok(a['Turn calculations'].length>20);assert.ok(a['World ledger'].length>1);
 checked(c);copy.codex[0].live.turn+=5;assert.throws(()=>C.validateState(save(c)),/clock/);
});
test('Alternative mythology, care and travel obey place, permission and time',()=>{
 const {c,b}=setup(),myth=b.codex[1],pet=put(b,'beast',{willing:0,access:1});
 act(b,myth);assert.equal(myth.live.stats.retained,79);
 step(b,{type:'travel',place:'Sanctuary',minutes:5});
 assert.throws(()=>L.prepare(b,myth),/Travel/);wait(b,1440);
 assert.equal(myth.live.stats.retained,78);assert.equal(pet.live.stats.need,0);
 step(b,{type:'travel',place:myth.inputs.site,minutes:5});
 assert.equal(myth.live.stats.retained,80);assert.equal(pet.live.stats.growth,80);checked(c);
});
test('Direct application creates a single record with no pre-existing campaign edits',()=>{
 const {c,b}=setup(),r=L.createEntry('herb',W.defaults('herb'),'Witness'),prior=JSON.stringify(b);
 const action=L.prepare(b,r);assert.equal(JSON.stringify(b),prior);
 step(b,action,r);assert.equal(b.codex.filter(x=>x.id===r.id).length,1);assert.equal(b.game.turn,1);checked(c);
});
