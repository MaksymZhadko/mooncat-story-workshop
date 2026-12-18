'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../site/atlas/core.js'),F=require('../site/atlas/factors.js'),X=require('../site/atlas/formulas.js');
const build=patch=>({id:C.ident('BLD'),qi:30,mana:20,aux:0,auxSource:'None',vessel:'Core',capacity:100,mode:'Aura',
 element:'None',form:'Sphere',destination:'Self',method:'Circulation',control:.8,formEfficiency:.9,elementEfficiency:.1,methodEfficiency:.95,
 destinationEfficiency:.9,mixEfficiency:.9,turns:3,upkeep:2,...patch});
const close=(n,v)=>assert.ok(Math.abs(n-v)<1e-8,`${n} != ${v}`);
test('Worked aura example traces all losses and skips the non-elemental factor',()=>{
 const z=C.construction(build({effects:[{kind:'Healing',eu:15},{kind:'Spirit',eu:5}]}));
 close(z.delivered,27.702);close(z.effect,21.702);close(z.unassigned,1.702);
 assert.equal(z.maxTicks,13);assert.equal(z.stages[2].skipped,true);
 close(z.stages.reduce((a,s)=>a+s.loss,0)+z.upkeep+z.allocated+z.unassigned,50);
});
test('All seven additional pools pay their own costs. No charge for unused unknown pools',()=>{
 for(const auxSource of C.auxiliary){
  const k=auxSource.toLowerCase(),b=C.createBranch('Main'),x=build({auxSource,aux:20,qi:0,mana:0});
  b.pools[k]=25;const y=C.commitBudget(b,[x],0);
  assert.equal(y.remaining[k],5);assert.equal(b.pools.qi,null);assert.equal(b.pools.mana,null);
  assert.equal(C.construction(x).mixed,false);
  const copy=C.createBranch('Fork',b);copy.pools[k]++;assert.equal(b.pools[k],5);
 }
});
test('Extra sources count for mix retention, shared vessel limits and balance limits',()=>{
 const x=build({auxSource:'Spirit',aux:20,mana:0}),y={...x,id:C.ident('BLD')};
 assert.ok(C.construction(x).mixed);
 assert.throws(()=>C.budget([x,y],{qi:100,mana:100,spirit:30}),/budget exceeded/);
 assert.throws(()=>C.budget([x],{qi:100,mana:100}),/unknown/);
 assert.throws(()=>C.construction(build({auxSource:'Shadow',aux:1})),/auxiliary/);
 assert.throws(()=>C.construction(build({aux:60,auxSource:'Spirit'})),/capacity/);
});
test('Invalid effect splits stop the batch before any campaign mutation',()=>{
 const b=C.createBranch('Main');b.pools={qi:100,mana:100};const old=structuredClone(b);
 for(const effects of [[{kind:'Other',eu:22}],[{kind:'Spirit',eu:-1}],[{kind:'Aura',eu:5},{kind:'Aura',eu:5}]]){
  assert.throws(()=>C.commitBudget(b,[build({effects})],0));assert.deepEqual(b,old);
 }
});
test('Recovery is capped before prior reservations. Missing or invalid balances fail',()=>{
 const p={capacity:100,opening:90,recovery:20,reserve:15};
 assert.equal(F.pool(p),85);assert.throws(()=>F.pool({...p,opening:null}));assert.throws(()=>F.pool({...p,reserve:101}));
});
test('Permissions consider every source and require evidence for spending',()=>{
 const x=build({auxSource:'Ambient',aux:20}),v={world:true,actor:true,prereq:true,verified:true,mix:true,source:'event'};
 assert.deepEqual(F.access([x],v).systems,['Qi','Mana','Ambient','Aura','Non-elemental']);
 assert.equal(F.access([x],v).checks.length,0);
 for(const k of Object.keys(v))assert.ok(F.access([x],{...v,[k]:false}).checks.length);
});
test('A trigger requires evidence, all gates and a unique event in this timeline',()=>{
 const b=C.createBranch('Main'),v={evidence:3,threshold:3,access:true,cooldown:true,prerequisites:true,approved:true,event:'EVT000001',source:'Scene 4',name:'Water sense'};
 assert.ok(F.trigger(v,b).ready);
 for(const k of ['access','cooldown','prerequisites','approved','source','name','event'])assert.ok(!F.trigger({...v,[k]:false},b).ready);
 b.memories.push({candidate:v});
 assert.ok(F.trigger({...v,name:' water  Sense '},b).duplicate);
 assert.ok(F.trigger(v,C.createBranch('Other')).ready);
});
test('XP novelty and duplicate awards are checked by event and track',()=>{
 const v={base:50,difficulty:1.5,contribution:.6,novelty:.75,event:'A',verified:true,source:'Review',track:'character'},b=C.createBranch('Main');
 assert.equal(F.xp(v,b).raw,33.75);assert.equal(F.xp(v,b).whole,33);assert.ok(F.xp(v,b).ready);
 b.game={claims:['a']};assert.ok(F.xp(v,b).duplicate);
 assert.ok(F.xp({...v,track:'skill-2'},b).ready);
 b.events.push({award:{event:'a',track:'skill-2'}});assert.ok(F.xp({...v,track:'skill-2'},b).duplicate);
 assert.throws(()=>F.xp({...v,novelty:1.1},b));
});
test('Practice preview distinguishes XP, mastery, output, upkeep and cooldown',()=>{
 const r=F.practice({prior:20,practice:5,learning:1,required:100,power:10,synergy:1,condition:.8,cooldown:10,elapsed:3,cost:2,ticks:5,sustain:1,learned:true,funded:true,access:true});
 assert.deepEqual(r,{xp:25,mastery:.25,output:2,remaining:7,upkeep:10,ready:false});
 assert.deepEqual(F.growth({coefficient:100,growth:1.15,current:100,level:3},50),{goal:133,total:150,missing:0,surplus:17});
});
const v=value=>({v:value,f:''}),fx=f=>({v:'snapshot',f});
test('Temporary inputs propagate through conditional gates and cross-sheet ranges without editing the source',()=>{
 const data={'Access check':[[v('0'),v('Yes')]],Energy:[
  [v('30'),v('20'),fx('=SUM(A1:B1)*0.8*0.9*0.95*0.9*0.9')],
  [v('2'),v('3'),fx('=IF(AND(\'Access check\'!$A$1=1,\'Access check\'!B1="Yes"),C1-A2*B2,"Blocked")')]
 ]};
 const b=X.book(data);assert.equal(b.get('Energy',1,2),'Blocked');
 b.set('Access check',0,0,1);close(b.get('Energy',1,2),21.702);assert.equal(b.size,1);
 b.set('Energy',0,0,10);close(b.get('Energy',1,2),10.6212);
 assert.equal(data.Energy[0][0].v,'30');assert.throws(()=>b.set('Energy',0,2,999));
 b.reset();assert.equal(b.size,0);assert.equal(b.get('Energy',1,2),'Blocked');
});
test('Formula runner supports criteria, absolute addresses, empty cells and text',()=>{
 const b=X.book({T:[[v('A'),v('6'),v('1')],[v('B'),v('4'),v('1')],[v('A'),v('3'),v('0')],
 [fx('=SUMIFS(B1:B3,A1:A3,"A",C1:C3,1)'),fx('=COUNTIFS(A1:A3,"A",B1:B3,">2")'),fx('=IFERROR(1/0,42)')],
 [fx('=A1&"|"&B1'),fx('=COUNTIF(A1:A4,"B")'),fx('=IF(D5="","blank","bad")')]]});
 assert.deepEqual([0,1,2].map(c=>b.get('T',3,c)),[6,2,42]);
 assert.deepEqual([0,1,2].map(c=>b.get('T',4,c)),['A|6',1,'blank']);
});
test('Formula runner rejects script strings, unsupported operations, huge ranges and cycles',()=>{
 for(const formula of ['=A1','=alert(1)','=document.cookie','=SUM(A1:ZZ10000)','=WEBSERVICE("x")','=constructor()','=1+2;3']){
  assert.throws(()=>X.book({T:[[fx(formula)]]}).get('T',0,0));
 }
});
test('Index finds formulas and field values across sheets and identifies wide columns correctly',()=>{
 const s=F.index({One:[[v('Power'),v('Cost')],[v('Fire'),fx('=SUM(B3:B8)')]],Two:[[v('Fire'),v(2)]]});
 assert.equal(F.find(s,{query:'fire'}).length,2);assert.equal(F.find(s,{query:'sum',formula:true}).length,1);
 assert.equal(F.find(s,{sheet:'One',field:0,value:'Fire'}).length,1);
 assert.equal(F.column(32),'AG');assert.deepEqual(X.coords('$AG$33'),[32,32]);
});
