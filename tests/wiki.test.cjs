'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../site/atlas/core'),K=require('../site/atlas/wiki'),W=require('../site/atlas/world-rules'),L=require('../site/atlas/load-matrix'),X=require('../site/atlas/formulas');
test('the Wiki has 23 topics of 24 distinct articles with searchable descriptions and ten editable contexts',()=>{
 assert.equal(Object.keys(K.names).length,23);assert.equal(K.articles.length,552);
 assert.equal(new Set(K.articles.map(x=>x.id)).size,552);assert.equal(K.contexts.length,10);
 assert.ok(K.find('INTERNAL qi').some(x=>x.id==='energy-01'));
 assert.ok(K.find('meridian').length);assert.equal(K.find('xyzzyq').length,0);
 for(const k of Object.keys(K.names)){
  const rows=K.find('',k);assert.equal(rows.length,24);
  assert.equal(new Set(rows.map(x=>x.title)).size,24);
  for(const a of rows){
   assert.ok(a.brief.length>12&&a.use.length>12&&a.tags);assert.equal(a,K.get(a.id));
   assert.ok(K.related[k].split(' ').every(name=>K.names[name]));
   assert.equal(new Set(K.contexts.map(x=>JSON.stringify(K.initial(a,x.i)))).size,10,a.title);
   for(const sheet of K.links(a))assert.ok(K.sheets[sheet]||W.cached[sheet]||L.sheets[sheet]);
  }
 }
});
test('all 5,520 scenarios evaluate without altering templates, game state or input values',()=>{
 const prior=JSON.stringify(K.articles);
 for(const a of K.articles)for(const x of K.contexts){
  const d=K.initial(a,x.i),copy=structuredClone(d),r=K.evaluate(a,d);
  assert.deepEqual(copy,d);
  assert.ok(r.verdict&&r.rows.length&&r.rows.every(v=>typeof v[1]==='string'||Number.isFinite(v[1])),a.title);
  if(a.family==='growth'){
   assert.ok(C.triggerTypes.includes(a.defaults.triggerKind));
   assert.ok(Math.abs(C.xp({base:d.xp,difficulty:d.difficulty,contribution:d.contribution})-r.rows[2][1])<1e-6);
  }
  if(a.family==='cast'&&!r.blocked)assert.ok(Math.abs(C.construction(r.model).delivered-r.rows[3][1])<1e-6);
  if(a.family==='world'||a.family==='care')W.evaluate(K.worlds[a.k],r.model);
 }
 assert.equal(JSON.stringify(K.articles),prior);
});
test('Wiki worksheet values agree with their formulas and react to overrides',()=>{
 const sheets=C.rules(K.sheets),book=X.book(sheets);let count=0;
 for(const [name,rows] of Object.entries(sheets))rows.forEach((r,i)=>r.forEach((c,j)=>{
  if(c.f){count++;assert.equal(c.v,book.get(name,i,j))}
 }));
 assert.equal(count,39);
 const a=K.get('energy-01'),d=K.initial(a);assert.equal(K.evaluate(a,{...d,capacity:1}).blocked,true);
 assert.equal(K.evaluate(a,{...d,control:0}).rows[3][1],0);
 assert.throws(()=>K.evaluate(a,{...d,control:1.01}),/Control/);
 assert.throws(()=>K.evaluate(a,{...d,eu:NaN}),/Input/);
 const p=K.get('poison-01'),r=K.evaluate(p,{...K.initial(p),resist:100});
 assert.equal(r.rows[1][1],0);assert.equal(r.model.resist,1);
 assert.equal(K.get('cure-01').title,r.model.counter);
});
test('pins restore with saves and fork independently without changing history or balances',()=>{
 const c=C.createCampaign({title:'A fork',age:null}),b=C.createBranch('Main');
 c.branches.push(b);c.activeBranch=b.id;const s={...C.blank(),campaigns:[c],selected:c.id};
 const a=K.get('survival-01');b.wikiPins=[{id:a.id,setting:2,note:'Camp',values:K.initial(a,2)}];
 const other=C.createBranch('Other',b);c.branches.push(other);
 other.wikiPins[0].values.hp=1;other.wikiPins[0].note='Near defeat';
 assert.notEqual(other.wikiPins[0].values.hp,b.wikiPins[0].values.hp);assert.equal(b.wikiPins[0].note,'Camp');
 assert.equal(b.events.length,0);assert.equal(b.pools.qi,null);assert.deepEqual(C.parseBackup(JSON.stringify(s)),s);
 const pin=b.wikiPins[0];b.wikiPins.push(pin);assert.throws(()=>C.validateState(s));b.wikiPins.pop();
 for(const bad of [{setting:10},{note:'x'.repeat(501)},{values:{hp:NaN}},{values:{hp:'100'}},{id:'<script>'}]){
  b.wikiPins=[{...pin,...bad}];assert.throws(()=>C.validateState(s));
 }
});
