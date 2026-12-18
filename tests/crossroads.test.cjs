'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../site/atlas/core.js'), E=require('../site/atlas/engine.js'), X=require('../site/atlas/crossroads.js');
const library={};require('node:vm').runInNewContext(require('node:fs').readFileSync(__dirname+'/../site/atlas/library.js','utf8'),{window:library});
const all=structuredClone(library.CrossroadsLibrary.stories);
test('18 unique demos, 8+8 references and two specials',()=>{
 assert.equal(all.length,18);assert.equal(new Set(all.map(s=>s.code)).size,18);
 for(const f of ['Manhwa','Manga'])assert.equal(all.filter(s=>s.category===f&&s.inspiration.catalog.rank<=5).length,8);
 for(const s of all){X.storyCheck(s);assert.equal(s.gm.clues.length,3)}
});
test('bulk import preserves fresh IDs, privacy and independent campaigns',()=>{
 const r=C.parseBackup(JSON.stringify(X.backup(all))),r2=X.backup(all);
 assert.equal(r.campaigns.length,18);assert.equal(r.selected,null);
 r.campaigns.forEach((c,i)=>{
  const s=all[i],text=JSON.stringify(c);
  assert.notEqual(c.id,r2.campaigns[i].id);
  for(const privateText of [s.gm.truth,...s.gm.clues,...s.finale.choices.map(c=>c.result)])assert.ok(!text.includes(privateText));
  assert.equal(c.branches[0].game.turn,0);
  assert.equal(c.branches[0].game.skills.length,2);
 });
});
test('all 864 routes and intermediate backups validate in Studio',()=>{
 let n=0;
 for(const s of all)for(const d of [1,20])for(const pay of [false,true])for(const a of [0,1,2]){
  const r=X.resolve(s,X.blank(s),a,d,pay);
  C.parseBackup(JSON.stringify(X.backup([s],{[s.code]:r})));
  for(const b of [0,1]){
   const mid=X.resolve(s,r,b);
   C.parseBackup(JSON.stringify(X.backup([s],{[s.code]:mid})));
   for(const c of [0,1]){
    const fin=X.resolve(s,mid,c),record=C.parseBackup(JSON.stringify(X.backup([s],{[s.code]:fin}))).campaigns[0];
    const branch=record.branches[0],g=branch.game;
    assert.equal(branch.events.length,3);assert.equal(g.place,s.finale.location);
    assert.equal(g.xp,50);assert.equal(g.turn,3);assert.equal(g.items[4].qty,pay?0:1);
    assert.equal(g.minute,s.world.minute+(d===1?70:60));
    assert.equal(X.journal(s,fin)[2].text,s.finale.choices[c].result);
    assert.throws(()=>X.resolve(s,fin,0));
    const fork=C.createBranch('Different path',branch);assert.equal(E.resolve(fork.game,{type:'wait',minutes:60}).game.minute,g.minute+60);
    assert.throws(()=>E.resolve(g,{type:'award',source:s.code+'-scene-1',amount:5}),/already/);n++;
   }
  }
 }
 assert.equal(n,864);
});
test('fixed matrix test has 54 rows, obeys equality and has no side effects',()=>{
 const saved=JSON.stringify(all),a=all[0].opening.checks[0],roll=a.dc-all[0].hero.abilities[a.ability];
 assert.equal(X.matrix(all).length,54);
 assert.equal(X.check(all[0],0,roll).pass,true);
 assert.equal(X.check(all[0],0,roll-1).pass,false);
 assert.equal(X.check(all[0],0,roll-2,true).pass,true);
 assert.equal(X.check(all[0],0,1,false,-10,40).chance,0);
 for(const r of [0,21,4.2,NaN])assert.throws(()=>X.matrix(all,r));
 assert.equal(JSON.stringify(all),saved);
});
test('playlist movement is bounded. Invalid and unsafe templates stop before use',()=>{
 const ids=['a','b','c'];assert.deepEqual(X.order(ids,'a',-1),ids);assert.deepEqual(X.order(ids,'b',-1),['b','a','c']);assert.equal(ids[0],'a');
 for(const fn of [s=>s.code='abc"',s=>s.hero.active.effect='Hack',s=>s.inspiration.sources[0].url='javascript:void(0)',s=>s.opening.checks.pop(),s=>s.hero.abilities.CHA=NaN]){
  const s=structuredClone(all[0]);fn(s);assert.throws(()=>X.storyCheck(s))
 }
});
