'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const S=require('../site/atlas/survival.js'),X=require('../site/atlas/formulas.js');
const camp=S.entries.find(e=>e[0]==='Safe haven')[4];
const testCamp=(extra={})=>S.evaluate({...camp,...extra});
test('all 24 survival situations run the same bounded, read-only forecast',()=>{
 assert.equal(S.entries.length,24);
 assert.equal(new Set(S.entries.map(e=>e[0])).size,24);
 const keys=S.fields.map(x=>x[0]).sort();
 for(const [title,brief,tradeoff,tags,d] of S.entries){
  assert.ok([title,brief,tradeoff,tags].every(s=>s.trim().length));
  assert.deepEqual(Object.keys(d).sort(),keys);
  const before=structuredClone(d),value=S.evaluate(Object.freeze(d));
  assert.deepEqual(d,before);assert.deepEqual(S.evaluate(d),value);
  assert.ok(value.verdict.length>0&&value.rows.length===14);
  assert.ok(value.rows.every(([name,n,unit])=>name&&Number.isSafeInteger(n)&&n>=0&&unit));
  for(const k of ['health','reserve','focus'])assert.ok(value.recovery[k]>=0&&value.recovery[k]<=100);
  for(const [kind,need] of [['food','rations'],['water','drinks']]){
   assert.equal(value.supplies[kind+'Used']+value.supplies[kind+'Left'],d[kind]);
   assert.equal(value.supplies[kind+'Used']+value.supplies[kind+'Gap'],value.supplies[need]);
  }
 }
});
test('all survival worksheet defaults and formulas agree with their cached cells',()=>{
 assert.equal(Object.keys(S.sheets).length,3);
 const book=X.book(S.sheets);let n=0;
 for(const r of Object.values(S.rules))for(const o of r.calc){
  assert.equal(book.get(r.name,o.row,1),S.sheets[r.name][o.row][1].v);n++;
 }
 assert.equal(n,26);
});
test('shared supplies only pay actual balances and shortages cancel rest',()=>{
 const full=testCamp(),short=testCamp({food:16,water:12});
 assert.equal(full.supplies.rations,18);assert.equal(full.supplies.drinks,18);
 assert.equal(full.recovery.safe,6);assert.equal(full.recovery.health,65);
 assert.equal(full.recovery.reserve,60);assert.equal(full.recovery.focus,79);
 assert.equal(short.supplies.foodLeft,0);assert.equal(short.supplies.waterLeft,0);
 assert.equal(short.supplies.foodGap,2);assert.equal(short.supplies.waterGap,6);
 assert.equal(short.supplies.hunger,3);assert.equal(short.supplies.thirst,12);assert.equal(short.recovery.safe,0);
 assert.equal(testCamp({party:6}).supplies.rations,36);
});
test('protection reduces weather and dread while air remains an independent constraint',()=>{
 const env={weather:85,air:60,dread:50,water:100};
 const open=testCamp({...env,shelter:0}),cover=testCamp({...env,shelter:100});
 assert.ok(open.exposure.climate>cover.exposure.climate);
 assert.ok(open.exposure.fear>cover.exposure.fear);
 assert.equal(open.exposure.breath,cover.exposure.breath);
 assert.ok(cover.exposure.breath>0);assert.equal(cover.exposure.climate,0);
 const halt=testCamp({hp:1,air:0});assert.equal(halt.recovery.health,0);
 assert.equal(halt.recovery.alert,3);assert.equal(halt.recovery.safe,0);
});
test('zero elapsed time keeps starting meters and extremes stay bounded',()=>{
 const idle=testCamp({rest:0,food:0,water:0,weather:100,dread:100,air:0});
 assert.deepEqual(idle.rows.slice(0,3).map(x=>x[1]),[camp.hp,camp.stamina,camp.sanity]);
 assert.equal(idle.supplies.rations+idle.supplies.drinks,0);
 const extreme=testCamp({hours:72,rest:24,party:12,food:0,water:0,effort:100,weather:100,shelter:0,air:0,dread:100});
 assert.equal(extreme.recovery.alert,3);assert.equal(extreme.exposure.danger,100);
 assert.equal(extreme.supplies.hunger,100);assert.equal(extreme.supplies.thirst,100);
 const full=testCamp({hp:99,stamina:99,sanity:99});
 assert.deepEqual(full.rows.slice(0,3).map(x=>x[1]),[100,100,100]);
});
test('survival controls reject fractional, missing and out-of-range input',()=>{
 for(const [k,label,min,max] of S.fields){
  for(const v of [null,'5',NaN,Infinity,undefined,min-1,max+1,min+0.5]){
   assert.throws(()=>testCamp({[k]:v}),err=>err.message.startsWith(label));
  }
 }
});
