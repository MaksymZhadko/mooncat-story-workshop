'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const C=require('../site/atlas/core.js'),E=require('../site/atlas/engine.js'),F=require('../site/atlas/factors.js');
const A=require('../site/atlas/casting.js'),H=require('../site/atlas/crossroads.js');
const w={};vm.runInNewContext(fs.readFileSync(__dirname+'/../site/atlas/library.js','utf8'),{window:w});
const stories=structuredClone(w.CrossroadsLibrary.stories);
function setup(effect='Ward',resource='qi'){
 const c=C.createCampaign({title:'Test',age:22,name:'Fox'}),b=C.createBranch('North');
 c.branches.push(b);c.activeBranch=b.id;b.pools={qi:90,mana:60,spirit:12};
 const g=E.start({source:'fixture',place:'Ford',faction:'City',hp:25,maxHp:25,stamina:100,gold:10,xp:0,minute:500,months:12,days:30});
 b.game=E.resolve(g,{type:'learn',name:'Rain',mode:'Active',effect}).game;
 const s=b.game.skills[0];s.rule=C.skillRule(effect,resource,'test rule');
 return {c,b,s};
}
const apply=(c,b,id=2)=>{const r=A.resolve(c,b,id);A.record(c,b,r);b.revision++;return r};
const recover=b=>{b.game=E.resolve(b.game,{type:'wait',minutes:5}).game;b.revision++};
const save=c=>JSON.stringify({...C.blank(),selected:c.id,campaigns:[c]});
const same=c=>assert.deepEqual(C.parseBackup(save(c)).campaigns[0],c);
const aura={qi:30,mana:20,aux:0,auxSource:'None',capacity:100,vessel:'Body',control:.8,form:'Sphere',method:'Circulation',mode:'Aura',destination:'Self',element:'None',formEfficiency:.9,elementEfficiency:1,methodEfficiency:.95,destinationEfficiency:.9,mixEfficiency:.9,turns:3,upkeep:2,effects:[{kind:'Martial',eu:20}]};
const review={world:true,actor:true,prereq:true,verified:true,mix:true};
test('one use charges one branch and records a single anchored transaction',()=>{
 const {c,b}=setup(),before=save(c);
 const r=A.resolve(c,b,2);assert.equal(save(c),before);assert.equal(r.cast.xp,4);
 A.record(c,b,r);b.revision++;
 assert.equal(b.game.xp,4);assert.equal(b.pools.qi,85);assert.equal(b.game.stamina,92);
 assert.equal(b.game.skills[0].ready,503);assert.equal(b.game.minute,501);
 assert.equal(b.events.length,1);assert.equal(b.messages[0].source,b.events[0].id);
 assert.equal(b.memories[0].source,b.events[0].id);assert.equal(b.usedBuilds.length,1);
 assert.equal(A.summary(b).get(2).xp,4);same(c);
 assert.throws(()=>A.record(c,b,r),/stale/);assert.throws(()=>A.resolve(c,b,2),/cooldown/);
});
test('every source supports single-pool cost, rank scaling and unknown unused balances',()=>{
 for(const pool of C.resources){
  const {c,s,b}=setup('Ward',pool);b.pools={qi:null,mana:null,[pool]:15};s.rank=3;
  const r=apply(c,b);assert.equal(r.cast.cost,7);assert.equal(b.pools[pool],8);same(c);
 }
});
test('non-energy techniques keep stamina costs and honor earlier saves',()=>{
 const {c,b,s}=setup();delete s.rule;b.pools={qi:null,mana:null};
 const r=apply(c,b);assert.equal(b.game.stamina,92);assert.equal(r.cast.cost,0);assert.equal(b.usedBuilds.length,0);same(c);
});
test('insufficient, unknown, passive, invalid target and low stamina actions roll back completely',()=>{
 for(const fn of [(b,s)=>s.mode='Passive',b=>b.pools.qi=null,b=>b.pools.qi=4,b=>b.game.stamina=7,(b,s)=>s.effect='Strike',(b,s)=>s.effect='Remedy',b=>b.game.hp=0]){
  const {c,b,s}=setup();fn(b,s);const before=save(c);assert.throws(()=>apply(c,b));assert.equal(save(c),before);
 }
});
test('a linked aura charges its inputs once, with upkeep included and no standalone GM bypass',()=>{
 const {c,b,s}=setup();Object.assign(s.rule,{resource:'build',build:structuredClone(aura),review});
 assert.throws(()=>E.resolve(b.game,{type:'cast',skill:2}),/campaign/);
 const a=apply(c,b);assert.equal(a.cast.upkeep,6);assert.ok(Math.abs(a.cast.effect-21.702)<1e-8);
 assert.deepEqual(b.pools,{qi:60,mana:40,spirit:12});same(c);
 recover(b);apply(c,b);assert.equal(new Set(b.usedBuilds).size,2);assert.equal(b.pools.mana,20);
});
test('unapproved mixes, broken budgets, zero output and invalid values are rejected on load',()=>{
 for(const fn of [r=>r.review.mix=false,r=>r.review.actor=false,r=>r.build.turns=.5,r=>r.build.effects[0].eu=22,r=>r.build.control=0,r=>r.cooldown=-5,r=>r.difficulty=999,r=>r.threshold=1.2,r=>r.triggerKind='illegal']){
  const {c,s}=setup();Object.assign(s.rule,{resource:'build',...structuredClone({review,build:aura})});fn(s.rule);
  assert.throws(()=>C.parseBackup(save(c)));
 }
});
test('a victory includes a single counter-free victory bonus and separate practice XP',()=>{
 const {b,c}=setup('Strike');b.game=E.resolve(b.game,{type:'encounter',hp:1,name:'Dummy',attack:100}).game;
 const r=apply(c,b);assert.equal(b.game.hp,25);assert.equal(b.game.foe,null);
 assert.equal(r.xp,11);assert.equal(r.cast.victory,6);assert.equal(r.award.amount,5);assert.equal(b.game.xp,11);
 for(const track of ['character','skill-2'])assert.ok(F.xp({...r.award,track,verified:true},b).duplicate);
 assert.throws(()=>A.resolve(c,b,2,null,r.event),/Duplicate/);
});
test('candidate fires once after qualifying uses, rename retains history and cooldown',()=>{
 const {b,c,s}=setup();Object.assign(s.rule,{threshold:2,triggerKind:'Talent',base:10});
 const first=apply(c,b),prior=first.cast.name;
 A.editSkill(b,2,'Wind',A.rule(b.game.skills[0]));assert.throws(()=>apply(c,b),/cooldown/);
 recover(b);const second=apply(c,b);assert.equal(second.cast.xp,9);assert.equal(second.candidate.name,'Wind');
 assert.equal(first.cast.name,prior);assert.equal(b.game.skills.length,1);
 recover(b);const third=apply(c,b);assert.equal(third.cast.xp,8);assert.equal(third.candidate,null);
 assert.equal(b.memories.filter(m=>m.kind==='Goals'&&m.status==='proposed').length,1);
 assert.equal(A.summary(b).get(2).xp,27);
 b.game=E.resolve(b.game,{type:'wait',minutes:1440}).game;assert.equal(A.preview(b,2).novelty,1);same(c);
});
test('trigger evidence uses stable skill and family keys and does not mint mastery',()=>{
 for(const kind of C.triggerTypes){
  const {c,b,s}=setup();Object.assign(s.rule,{threshold:1,triggerKind:kind});
  const r=apply(c,b);assert.equal(r.candidate.triggerKind,kind);assert.equal(r.game.skills[0].rank,1);same(c);
 }
});
test('zero XP uses cannot be reassigned and do not turn into negative awards',()=>{
 const {b,c,s}=setup();s.rule.novelty=0;const r=apply(c,b);
 assert.equal(r.cast.xp,0);assert.equal(r.game.xp,0);assert.ok(F.xp({...r.award,base:5,novelty:1,track:'character'},b).duplicate);
});
test('edited names and source references never change identity, history, previous branches or campaign access',()=>{
 const {b,c}=setup();const r=apply(c,b),parent=JSON.stringify(b),fork=C.createBranch('fork',b);c.branches.push(fork);c.activeBranch=fork.id;
 const ids=[c.id,fork.id];
 A.rename(c,fork,{title:'Other title',name:'Rook',label:'South',genre:'Cyberpunk',reference:'Book one'});
 assert.deepEqual([c.id,c.activeBranch],ids);assert.equal(c.reference,'Book one');assert.equal(c.character.name,'Rook');
 assert.throws(()=>A.record(c,fork,r));assert.throws(()=>A.resolve(c,b,2),/Timeline/);
 recover(fork);apply(c,fork);assert.equal(JSON.stringify(b),parent);same(c);
});
test('campaign data contains nine sheets, links skill IDs to charges, and leaves unknowns blank',()=>{
 const {c,b}=setup();apply(c,b);const m=A.sheets(c,b);
 assert.deepEqual(Object.keys(m),A.sheetNames);
 for(const rows of Object.values(m))for(const row of rows)assert.equal(row.length,rows[0].length);
 assert.equal(m['Cast History'][1][2],2);assert.equal(m['EU Pools'][1][1],85);assert.equal(m['EU Pools'][3][1],undefined);
 assert.equal(m['Trigger Ledger'][1][3],1);assert.equal(m['XP Ledger'][1][4],4);
});
test('all 18 playable books have viable active rules and keep their own accounts and passives',()=>{
 const {campaigns}=H.backup(stories);let physical=0;
 for(const c of campaigns){
  const b=c.branches[0],s=b.game.skills[0];assert.equal(c.reference,c.title);
  if(s.effect==='Remedy')b.game.hp--;
  if(['Strike','Fury'].includes(s.effect))b.game=E.resolve(b.game,{type:'encounter',hp:1,name:'Spar',attack:1}).game;
  if(!apply(c,b,s.id).cast.cost)physical++;
  assert.throws(()=>apply(c,b,10),/Passive/);same(c);
 }
 assert.equal(physical,5);
});
test('malformed cast records and broken member formula references fail closed',()=>{
 const {c,b}=setup();const before=save(c);assert.throws(()=>A.resolve(c,b,2,{}),/worksheet/);assert.equal(before,save(c));
 apply(c,b);b.events[0].cast.after.qi=100;assert.throws(()=>C.parseBackup(save(c)),/charge/);
});
test('the encrypted Worker accepts a linked cast, isolates equal campaign IDs and rejects stale saves',async()=>{
 const {saveRequest}=await import('../server/saves.mjs'),{env,saves,db}=require('./worker-fixture.cjs')();
 const origin='https://example.invalid';
 async function call(id,action,body){
  return saveRequest(new Request(origin+'/api/saves/'+action,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-Atlas-Proof':'sample'},body:JSON.stringify(body)}),env,{id,status:'approved'},'sample',origin,action);
 }
 const {b,c,s}=setup();Object.assign(s.rule,{resource:'build',review,build:aura,threshold:1});
 const unplayed=structuredClone(c);apply(c,b);
 assert.equal((await call(71,'write',{campaign:c,base:0})).status,200);
 assert.equal((await call(72,'read',{id:c.id})).status,404);
 assert.equal((await call(72,'write',{campaign:unplayed,base:0})).status,200);
 const read=async id=>(await (await call(id,'read',{id:c.id})).json()).campaign;
 assert.deepEqual(await read(71),c);assert.deepEqual(await read(72),unplayed);
 assert.equal((await call(71,'write',{campaign:unplayed,base:0})).status,409);
 assert.equal((await call(71,'read',{id:c.id,owner:72})).status,400);
 db.close();saves.close();
});
