'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../site/atlas/core.js'),W=require('../site/atlas/world-rules.js'),S=require('../site/atlas/world-stories.js');
const X=require('../site/atlas/formulas.js'),E=require('../site/atlas/engine.js'),A=require('../site/atlas/casting.js');
global.window={};require('../site/atlas/library.js');
const stories=window.CrossroadsLibrary.stories;
delete global.window;
const run=(kind,fields={})=>W.evaluate(kind,{...W.defaults(kind),...fields});
const setup=()=>S.create(S.setup(stories[0]));
const state=c=>({...C.blank(),selected:c.id,campaigns:[c]});
test('Ten world worksheets have 54 executable formulas and all live outputs use the same cells',()=>{
 const t=C.rules(W.cached),b=X.book(t);
 assert.equal(Object.keys(t).length,10);
 assert.equal(Object.values(t).flat(2).filter(c=>c.f).length,54);
 for(const [k,m] of Object.entries(W.models)){
  const r=run(k);
  for(const o of m.outputs){
   assert.equal(t[m.sheet][o.index][1].v,r[o.id]);
   assert.equal(b.get(m.sheet,...X.coords(o.address)),r[o.id]);
  }
  for(const f of m.inputs.filter(v=>v.min!=null)){
   assert.throws(()=>run(k,{[f.id]:NaN}));
   assert.throws(()=>run(k,{[f.id]:f.max+1}));
  }
 }
 b.set(W.models.actor.sheet,...X.coords(W.models.actor.columns.endurance),19);
 assert.equal(b.get(W.models.actor.sheet,...X.coords(W.models.actor.columns.health)),run('actor',{endurance:19}).health);
 assert.equal(run('actor').health,30);
});
test('All 18 public stories seed every tool, a distinct tradition and a fresh independent timeline',()=>{
 assert.equal(stories.length,18);
 const titles=new Set();
 for(const s of stories){
  const p=S.setup(s),i=S.inspiration(s),c=S.create(p),b=c.branches[0];
  assert.equal(c.character.name,s.hero.name);assert.equal(c.reference,s.title);
  assert.equal(b.codex.length,2);titles.add(b.codex[1].title);
  assert.equal(b.game.xp,0);assert.equal(b.game.skills.length,0);assert.equal(b.game.turn,0);
  assert.deepEqual(b.pools,Object.fromEntries(C.resources.map(k=>[k,s.hero[k]??null])));
  for(const k of Object.keys(W.models))W.evaluate(k,i[k]);
  for(const k of ['device','monster','herb','ailment'])E.resolve(b.game,W.action(k,i[k]));
  p.actor.name='Changed';assert.equal(b.codex[0].inputs.name,s.hero.name);
  assert.equal(A.sheets(c,b)['World codex'].length,3);
  assert.deepEqual(C.parseBackup(JSON.stringify(state(c))),state(c));
 }
 assert.equal(titles.size,18);assert.notEqual(setup().id,setup().id);
 assert.throws(()=>S.create(S.setup()),/title/);
});
test('Matching demo and book codes remain separate for every sandbox preset',()=>{
 const ids=['studio','campaign',...stories.flatMap(s=>[s.code,S.referenceKey(s.code)])];
 assert.equal(new Set(ids).size,2+2*stories.length);
 assert.ok(ids.every(k=>/^[A-Za-z0-9_-]{1,32}$/.test(k)));
 for(let i=1;i<=80;i++){
  const r=run('unit',{opening:i,capacity:100,reserve:i/3,recovery:40,rate:i*.75,request:25});
  assert.ok(Math.abs(r.available-(Math.min(i+40,100)-i/3)*i*.75)<1e-8);
  assert.equal(r.remaining,r.available>=25?r.available-25:'Blocked');
 }
});
test('Energy converts only from a valid positive rate and never frees a reservation',()=>{
 const d={capacity:70,opening:60,reserve:15,recovery:20,rate:2.5,request:20};
 assert.deepEqual(run('unit',d),{restored:70,gate:'Ready',available:137.5,equivalent:8,remaining:117.5});
 assert.equal(run('unit',{...d,reserve:71}).available,0);
 assert.equal(run('unit',{...d,request:138}).remaining,'Blocked');
 assert.throws(()=>run('unit',{rate:''}));assert.throws(()=>run('unit',{rate:0}));
});
test('Saved sandbox presets and codex edits stay scoped across forks and reloads',()=>{
 const c=setup(),b=c.branches[0];
 b.sandboxes=[{code:'studio',pools:Object.fromEntries(C.resources.map(k=>[k,{...W.defaults('unit'),unit:'EU'}]))}];
 const f=C.createBranch('Other path',b);c.branches.push(f);
 f.sandboxes[0].pools.mana.opening=0;
 W.save(f,'actor',{...f.codex[0].inputs,name:'Other'} ,'Second branch',f.codex[0].id);
 assert.notEqual(b.codex[0].title,'Other');assert.equal(b.sandboxes[0].pools.mana.opening,90);
 assert.deepEqual(C.parseBackup(JSON.stringify(state(c))),state(c));
 f.sandboxes[0].pools.mana.rate=2;assert.throws(()=>C.validateState(state(c)),/1 to 1/);
 f.sandboxes[0].pools.mana.rate=1;f.codex.push(f.codex[0]);assert.throws(()=>C.validateState(state(c)),/world record/);
 f.codex.pop();f.codex[0].inputs.body={foo:10};assert.throws(()=>C.validateState(state(c)),/World value/);
});
test('Dice resolve high, low and tied checks, enforce witnesses and keep an immutable roll history',()=>{
 const b=setup().branches[0],d={...W.defaults('dice'),first:11,second:3};
 assert.equal(run('dice',d).result,'Pass');assert.equal(run('dice',{...d,mode:1}).odds,.75);
 assert.equal(run('dice',{...d,mode:-1}).odds,.25);assert.equal(run('dice',{...d,mode:-1}).result,'Miss');
 assert.equal(run('dice',{first:0}).kept,0);assert.throws(()=>run('dice',{first:21}));
 assert.throws(()=>W.save(b,'dice',W.defaults('dice'),'Source'));
 const r=W.save(b,'dice',d,'Witness');assert.match(b.messages.at(-1).text,/total 13 vs 13/);
 assert.throws(()=>W.save(b,'dice',d,'Edited',r.id));
 for(const sides of [2,4,8,12,20,30,100,1000]){
  const rolled=W.die({...d,sides,mode:1});assert.ok(rolled.first>0&&rolled.first<=sides&&rolled.second>0&&rolled.second<=sides);
 }
});
test('Companion agreement, progression, divine authority and harvest gates cannot be skipped',()=>{
 assert.equal(run('beast',{trust:100,access:1,willing:0}).bond,'Waiting');
 assert.equal(run('beast',{trust:100,access:1,willing:1}).bond,'Eligible');
 assert.equal(run('realm',{progress:500,event:0,permission:1}).candidate,'Waiting');
 assert.equal(run('realm',{progress:500,event:1,permission:1,stability:100,strain:0}).candidate,'Candidate');
 assert.equal(run('myth',{witness:1}).miracle,'Unverified');
 assert.equal(run('myth',{authority:1,witness:1}).miracle,'Review');
 assert.throws(()=>W.action('herb',{...W.defaults('herb'),gather:1000}),/No items/);
});
test('Reviewed GM actions match the displayed combat, status and inventory values',()=>{
 const g=setup().branches[0].game;
 const resolve=(k,x={})=>E.resolve(g,W.action(k,{...W.defaults(k),...x})).game;
 assert.equal(resolve('device').items[0].power,run('device').rating);
 assert.equal(resolve('herb').items[0].qty,run('herb').yield);
 assert.equal(resolve('monster').foe.hp,run('monster').health);
 assert.equal(E.resolve(resolve('monster',{hp:1}),{type:'attack'}).xp,run('monster',{hp:1}).reward);
 assert.equal(run('ailment').minutes,54);
 const sick=resolve('ailment',{type:'Disease'});
 assert.equal(E.stats(sick).attack,E.stats(g).attack-1);
 assert.equal(E.resolve(sick,{type:'wait',minutes:54}).game.effects.length,0);
 assert.throws(()=>resolve('ailment',{resist:1}));assert.equal(g.items.length,0);
});
