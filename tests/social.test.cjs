'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../site/atlas/core'),S=require('../site/atlas/social'),E=require('../site/atlas/engine'),T=require('../site/atlas/world-turns');
const W=require('../site/atlas/world-rules'),A=require('../site/atlas/casting'),X=require('../site/atlas/formulas');
function setup(minute=480){
 const c=C.createCampaign({title:'Test',name:'Player',age:null}),b=C.createBranch('Main');
 c.activeBranch=b.id;c.branches=[b];b.pools.qi=100;
 b.game=E.start({minute,source:'Fixture',place:'Dock',days:30,months:12,hp:30,maxHp:30,stamina:100,gold:0,xp:0,faction:'City'});
 const p=S.person(S.presets[1],'Mara');S.add(b,p);
 return {c,b,p,t:b.social.ties[0],state:{...C.blank(),campaigns:[c],selected:c.id}};
}
function step(b,a){
 const old=b.game,r=E.resolve(old,a),id=C.ident('EVT'),at=new Date().toISOString();
 const e={id,text:r.text,at,source:'Test',status:'confirmed',engine:{type:a.type,action:a,turn:r.game.turn,xp:r.xp,minutes:r.minutes}};
 b.events.push(e);b.game=r.game;b.messages.push({id:C.ident('MSG'),text:r.text,role:'gm',at,status:'confirmed',source:id});
 T.advance(b,old,e,r.facts);b.revision++;
 return {old,e};
}
const run=(b,scene,d={})=>step(b,S.prepare(b,{who:b.social.people[0].id,scene,...d}));
const wait=(b,minutes)=>step(b,{type:'wait',minutes});
const roundtrip=state=>assert.deepEqual(C.parseBackup(JSON.stringify(state)),state);
const pledge=b=>run(b,'promise-1',{hours:1,text:'Return the map'}).e.id;
test('two catalogues, 11 worksheets and every editable formula agree',()=>{
 assert.equal(new Set(S.presets.map(p=>p.title)).size,240);
 assert.equal(new Set(S.situations.map(p=>p.id)).size,240);
 const sheets=C.rules(S.sheets),book=X.book(sheets);assert.equal(Object.keys(sheets).length,11);
 let total=0;
 for(const [key,m] of Object.entries(S.rules)){
  const r=S.calc(key,m.defaults);
  for(const x of m.calc){
   assert.equal(book.get(m.name,x.row,1),sheets[m.name][x.row][1].v);
   assert.equal(r[x.id],book.get(m.name,x.row,1));total++;
  }
 }
 assert.equal(total,53);
});
test('all 240 social profiles and situations produce bounded, reproducible turns',()=>{
 for(const [i,scene] of S.situations.entries()){
  const {b,state}=setup(506);const p=S.person(S.presets[i],'Someone',b.social.people[0].id);
  b.social.people[0]=p;
  const d={scene:scene.id,who:p.id,text:'Example',hours:4};
  if(['break','keep'].includes(scene.kind))d.promise=pledge(b);
  const before=JSON.stringify(state),r=S.preview(b,d);
  assert.equal(JSON.stringify(state),before);
  const {e}=run(b,scene.id,d);
  assert.equal(e.engine.minutes,scene.minutes);assert.equal(b.game.minute,r.minute);
  assert.deepEqual(p,r.after);assert.deepEqual(b.social.ties[0],r.tie);
  assert.deepEqual({...r.interaction.h,event:e.id},b.social.history.at(-1));roundtrip(state);
 }
});
test('a social scene advances the world once and shares observable memory only',()=>{
 const {c,b,p,state}=setup();p.goal='A private goal';p.boundary='No discussion of maps';
 W.save(b,'herb',W.defaults('herb'),'Fixture');
 const {old,e}=run(b,'listen-1');
 assert.equal(e.social.checked,1);assert.equal(e.world.checked,1);assert.equal(b.codex[0].live.turn,1);
 assert.equal(e.text,b.messages.at(-1).text);assert.equal(b.memories.at(-1).source,e.id);
 assert.equal(b.memories.at(-1).kind,'Relationships');
 const packet=JSON.stringify([S.context(b),b.events,b.memories,b.messages]);
 assert.ok(!packet.includes(p.goal)&&!packet.includes('openness')&&!packet.includes('composure'));
 assert.match(packet,/Mara/);assert.equal(A.sheets(c,b)['NPC emotions'][1][1],p.name);
 assert.throws(()=>T.advance(b,old,e,{}),/already settled/);roundtrip(state);
});
test('paired encounters only change the selected perspective and never create reciprocity',()=>{
 const {b,p,t,state}=setup(),q=S.person(S.presets[3],'Reed');S.add(b,q);
 run(b,'listen-1',{to:q.id});
 assert.equal(t.trust,35);assert.equal(S.connection(b.social,p.id,q.id).trust,38);
 assert.equal(S.connection(b.social,q.id,p.id),undefined);assert.deepEqual(q.mood,q.base);
 assert.throws(()=>run(b,'listen-1',{to:p.id}),/different/);
 assert.throws(()=>run(b,'promise-1',{to:q.id}),/your own/);
 q.contact='Needs space';assert.throws(()=>run(b,'aid-2',{to:q.id}),/Needs space/);roundtrip(state);
});
test('contact, place, overnight visits, refusal and combat take priority',()=>{
 const {b,p,t}=setup(1380);p.start=22;p.end=1;
 assert.equal(S.access(b.game,p,120).allowed,true);assert.equal(S.access(b.game,p,121).allowed,false);
 p.contact='No contact';assert.throws(()=>run(b,'greet-0'),/No contact/);
 p.contact='Open';p.place='Market';assert.throws(()=>run(b,'greet-0'),/Market/);
 p.place='DOCK';p.needs.stress=100;p.needs.energy=0;p.mood.fear=100;p.mood.anger=100;t.resentment=100;t.trust=0;
 run(b,'team-7');assert.equal(b.social.history[0].engaged,false);assert.equal(t.trust,0);
 assert.equal(b.game.turn,1);b.game.foe={};assert.throws(()=>run(b,'chat-0'),/combat/);
});
test('hourly recovery never resets trust, fifth gain stops, harm persists and midnight resets',()=>{
 const {b,p,t}=setup();
 for(let i=0;i<4;i++)run(b,'listen-1');
 const prior=t.trust;run(b,'listen-1');assert.equal(t.trust,prior);
 run(b,'insult-1');assert.equal(t.trust,prior-8);assert.ok(p.mood.anger>p.base.anger);
 wait(b,2880);assert.deepEqual(p.mood,p.base);assert.equal(t.trust,prior-8);
 run(b,'listen-1');assert.equal(t.trust,prior-5);assert.equal(t.count,1);
});
test('only an eligible public player action affects linked faction trust, with caps',()=>{
 const {b,p}=setup();p.faction=1;
 run(b,'praise-1');assert.equal(b.game.factions[0].trust,0);
 run(b,'praise-7');assert.equal(b.game.factions[0].trust,2);
 const q=S.person(S.presets[5],'Peer');S.add(b,q);run(b,'insult-8',{to:q.id});assert.equal(b.game.factions[0].trust,2);
 b.game.factions[0].trust=-99;run(b,'rumor-7');assert.equal(b.game.factions[0].trust,-100);
});
test('deadline at the exact minute, broken commitments and no replay',()=>{
 for(const [kind,status,improved] of [['keep','Kept',true],['break','Broken',false]]){
  const {b,t,state}=setup(),id=pledge(b);
  assert.throws(()=>pledge(b),/pending/);wait(b,55);
  const {e}=run(b,kind+'-1',{promise:id});
  const q=b.social.promises[0];
  assert.equal(q.due,b.game.minute);assert.equal(q.status,status);assert.equal(q.result,e.id);assert.equal(t.trust>35,improved);
  assert.throws(()=>run(b,'keep-1',{promise:id}),/pending/);wait(b,200);assert.equal(q.status,status);roundtrip(state);
 }
});
test('overdue promises settle once and long waits equal short waits',()=>{
 const {b,t,state}=setup();const id=pledge(b),fork=C.createBranch('Split',b);
 wait(b,60);assert.equal(b.social.promises[0].status,'Pending');
 assert.throws(()=>run(b,'keep-0',{promise:id}),/deadline/);
 wait(b,1);assert.equal(b.social.promises[0].status,'Missed');assert.equal(t.trust,27);
 wait(b,500);wait(fork,561);
 assert.deepEqual(fork.social.people,b.social.people);assert.deepEqual(fork.social.ties,b.social.ties);
 assert.equal(t.trust,27);roundtrip(state);
});
test('skill casts without world cards check promises, backups and forks remain isolated',()=>{
 const {c,b,p,state}=setup();
 step(b,{type:'learn',name:'Rain',mode:'Active',effect:'Ward'});
 b.game.skills[0].rule=C.skillRule('Ward','qi','Fixture');
 pledge(b);wait(b,60);
 const child=C.createBranch('Fork',b);c.branches.push(child);
 const cast=A.resolve(c,b,b.game.skills[0].id);A.record(c,b,cast);
 assert.equal(b.social.promises[0].status,'Missed');assert.equal(b.social.through,b.game.turn);
 assert.equal(child.social.promises[0].status,'Pending');assert.equal(child.social.ties[0].trust,35);
 assert.equal(b.social.ties[0].trust,27);assert.notEqual(p,child.social.people[0]);
 assert.equal(b.pools.qi,95);roundtrip(state);
});
test('invalid, duplicate, foreign and protagonist references are rejected, legacy saves stay empty',()=>{
 const {b,p,t,state}=setup();
 const legacy=structuredClone(state);delete legacy.campaigns[0].branches[0].social;roundtrip(legacy);
 for(const mutate of [x=>x.people[0].mood.joy=101,x=>x.people[0].traits.empathy='30',x=>x.through++,x=>x.ties.push(t),
  x=>x.people.push(p),x=>x.people[0].faction=50,x=>x.people[0].actor='ACT000000',x=>x.ties[0].to='NPC000000']){
  const draft=structuredClone(state);mutate(draft.campaigns[0].branches[0].social);
  assert.throws(()=>C.validateState(draft));
 }
 const record=W.save(b,'actor',W.defaults('actor'),'Fixture');p.actor=record.id;roundtrip(state);
 b.heroCard=p.actor;assert.throws(()=>C.validateState(state),/actor/);
});
