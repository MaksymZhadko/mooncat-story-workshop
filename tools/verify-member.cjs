'use strict';
const A=require('../site/atlas/casting.js'), C=require('../site/atlas/core.js'),E=require('../site/atlas/engine.js'),H=require('../site/atlas/crossroads.js'),assert=require('node:assert/strict');
const fs=require('node:fs'),X=require('../site/atlas/formulas.js');
const load=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const data=C.rules(load(process.argv[2])),library=load(process.argv[3]),before=JSON.stringify(data);
assert.equal(Object.keys(data).length,65);assert.equal(library.stories.length,18);
const W=require('../site/atlas/world-rules.js'),S=require('../site/atlas/world-stories.js');
const TM=require('../site/atlas/turn-matrix.js');
const F=require('../site/atlas/world-atlas.js'),L=require('../site/atlas/load-matrix.js');
const world=F.catalog(library.stories,data),T=require('../site/atlas/world-turns.js');
const Social=require('../site/atlas/social.js');
const Wiki=require('../site/atlas/wiki.js');
const extended=C.rules({...data,...W.cached,...TM.sheets,...L.sheets,...Social.sheets,...Wiki.sheets});
assert.equal(Object.keys(extended).length,108);
assert.deepEqual(require('./build-member.cjs').fullMatrix(data),extended);
const wikiSources=require('../site/atlas/wiki-sources.js').build(library.stories,data);
assert.equal(wikiSources.books.length,218);
const bookConcepts=wikiSources.search('','','Book').concepts;
assert.equal(bookConcepts.length,253);
assert.equal(bookConcepts.reduce((total,c)=>total+c.count,0),578);
assert.equal(extended[Wiki.directory].length,553);
let socialChecks=0;
function socialCheck(c,b,person){
 Social.add(b,person);
 const op=Social.prepare(b,{who:person.id,scene:'listen-1'}),p=Social.preview(b,op);
 const prior=b.game,r=E.resolve(prior,op);
 const ev={id:C.ident('EVT'),status:'confirmed',source:'Test',at:'',text:r.text,engine:{type:op.type,action:op,turn:r.game.turn,minutes:r.minutes,xp:r.xp,date:E.date(r.game)}};
 b.game=r.game;b.events.push(ev);T.advance(b,prior,ev,r.facts);assert.equal(ev.world.checked,8);
 assert.deepEqual(person,p.after);assert.equal(b.social.through,b.game.turn);
 C.parseBackup(JSON.stringify({...C.blank(),campaigns:[c]}));socialChecks++;
}
for(const s of library.stories){
 const sample=S.inspiration(s);
 const fresh=H.campaign(s,H.blank(s));
 S.addToRun(fresh,s);assert.equal(fresh.branches[0].codex.length,8);
 for(const npc of s.companions){
  const p=Social.person(Social.presets[socialChecks%240],npc.name);
  Object.assign(p,{role:npc.role,goal:npc.goal,voice:npc.voice});socialCheck(fresh,fresh.branches[0],p);
 }
 const p=S.setup(s);p.worldSet=sample;
 const live=S.create(p).branches[0],prior=live.game,op={type:'wait',minutes:1440},result=E.resolve(prior,op);
 live.game=result.game;
 const event={id:C.ident('EVT'),engine:{type:'wait',action:op,turn:1,minutes:result.minutes,xp:0},text:result.text};
 live.events.push(event);
 require('../site/atlas/world-turns.js').advance(live,prior,event,result.facts);
 assert.equal(event.world.checked,8);
 assert.equal(live.codex.find(r=>r.kind==='herb').live.stats.stockLeft,34);
 for(const k of Object.keys(W.models))W.evaluate(k,sample[k]);
 const b=S.create(S.setup(s)).branches[0];assert.equal(b.codex.length,2);
 for(const k of ['herb','device','monster','ailment'])E.resolve(b.game,W.action(k,sample[k]));
}
const book=X.book(extended);
let formulas=0;
for(const [sheet,rows] of Object.entries(extended))rows.forEach((row,i)=>row.forEach((cell,j)=>{
 if(!cell.f)return;
 formulas++;
 const v=book.get(sheet,i,j);
 assert.ok(v===cell.v||cell.v!==''&&cell.v!=null&&Number.isFinite(v)&&Math.abs(v-Number(cell.v))<1e-8,sheet+' row '+(i+1)+', column '+(j+1));
}));
assert.equal(formulas,1606);
const mapped=new Set();
for(const ref of world.books){
 const c=C.createCampaign({title:'Unrelated fixture',reference:ref.title,age:null,genre:'Original'}),b=C.createBranch('Member test');
 c.reference=ref.title;c.branches.push(b);c.activeBranch=b.id;
 const match=world.resolve(c);assert.equal(match.code,S.referenceKey(ref.code));mapped.add(match.index);
 assert.equal(F.clean(match.genre),F.clean(F.themes[Math.floor(match.index/10)]));
 assert.equal(world.fill(c),8);assert.equal(world.fill(c),0);
 assert.ok(b.codex.every(r=>r.source.includes(match.code)));
 b.game=E.start({place:'Dock',source:'Fixture',faction:'Observers',hp:30,maxHp:30,stamina:99,gold:5,xp:0,minute:500,months:12,days:30});
 const old=b.game,a={type:'wait',minutes:1440},r=E.resolve(old,a);
 const ev={id:C.ident('EVT'),status:'confirmed',source:'Test',at:'',text:r.text,engine:{type:a.type,action:a,turn:1,minutes:r.minutes,xp:r.xp,date:E.date(r.game)}};
 b.game=r.game;b.events.push(ev);T.advance(b,old,ev,r.facts);
 assert.equal(ev.world.checked,8);assert.ok(b.codex.every(r=>r.live.turn===1));
 socialCheck(c,b,Social.person(Social.presets[match.index],'Book test'));
 C.parseBackup(JSON.stringify({...C.blank(),campaigns:[c]}));
}
assert.equal(mapped.size,200);
for(const [i,genre] of [...data['Genre Profiles'].slice(3).map(row=>row[1].v),...F.themes].entries()){
 const c=C.createCampaign({title:'Fixture',age:null,genre}),b=C.createBranch('Profile '+i);
 c.activeBranch=b.id;c.branches.push(b);assert.equal(world.fill(c),8);
 b.game=E.start({place:'Dock',source:'Test',faction:'City',hp:30,maxHp:30,stamina:90,gold:0,xp:0,minute:500,months:12,days:30});
 socialCheck(c,b,Social.person(Social.presets[world.resolve(c).index],'Genre test'));
}
assert.equal(extended['Library index'].length-1,2880);
let actions=0,proposals=0,spends=0;
function turn(c,b,id=9){
 const a=A.resolve(c,b,id,data),preview=A.resolve(c,b,id);
 assert.deepEqual(a.pools,preview.pools);assert.equal(a.text,preview.text);assert.equal(a.xp,preview.xp);
 assert.deepEqual(a.game,preview.game);assert.ok(a.cast.trace.length>=9);
 A.record(c,b,a);b.revision++;actions++;if(a.candidate)proposals++;if(a.cast.cost)spends++;
 C.parseBackup(JSON.stringify({...C.blank(),campaigns:[c],selected:c.id}));
}
for(const s of library.stories){
 const c=H.campaign(s,H.blank(s)),b=c.branches[0];
 for(let k=0;k<3;k++){
  if(k)b.game=E.resolve(b.game,{type:'wait',minutes:5}).game;
  b.game.hp=b.game.maxHp-4;
  if(['Strike','Fury'].includes(b.game.skills[0].effect))b.game=E.resolve(b.game,{type:'encounter',name:'Opponent',hp:1,attack:1}).game;
  if(!A.preview(b,9).readyNow){
   // A depleted demo pool must block the cast. Refill just the test fixture.
   assert.ok(k>0);const before=JSON.stringify(b);assert.throws(()=>A.resolve(c,b,9,data),/budget exceeded/);
   assert.equal(before,JSON.stringify(b));b.pools={qi:s.hero.qi,mana:s.hero.mana};
  }
  turn(c,b);
 }
}
assert.equal(proposals,18);
for(const key of [...C.resources,'build']){
 const s=library.stories[0],c=H.campaign(s,H.blank(s)),b=c.branches[0];b.pools=Object.fromEntries(C.resources.map(k=>[k,100]));
 const r=C.skillRule('Ward','mana','approved');
 r.resource=key;
 if(key==='build'){
   r.review={actor:true,world:true,mix:true,prereq:true,verified:true};
   r.build={qi:30,mana:20,aux:0,auxSource:'None',vessel:'Body',capacity:100,element:'None',form:'Sphere',method:'Circulation',mode:'Aura',destination:'Self',control:.8,formEfficiency:.9,methodEfficiency:.95,destinationEfficiency:.9,elementEfficiency:1,mixEfficiency:.9,upkeep:2,turns:3,effects:[{kind:'Aura',eu:4},{kind:'Combat',eu:10}]};
 }
 b.game.skills[0].rule=r;turn(c,b);
 if(key==='build'){
  assert.ok(Math.abs(b.events.at(-1).cast.effect-21.702)<1e-8);
  assert.equal(b.pools.qi,70);assert.equal(b.pools.mana,80);
 }
}
assert.equal(before,JSON.stringify(data));
const powers=new Set(data['Power Ontology'].slice(3).map(r=>r[0].v)),refs=data['World Index'].slice(3),all=refs.flatMap(r=>String(r[4].v).match(/P\d{4}/g)||[]);
const scenarios=['studio','campaign',...library.stories.map(s=>s.code),...refs.map(r=>S.referenceKey(r[0].v))];
assert.equal(new Set(scenarios).size,220);assert.ok(scenarios.every(k=>/^[A-Za-z0-9_-]{1,32}$/.test(k)));
assert.equal(new Set(library.stories.map(s=>S.inspiration(s).unitName)).size,18);
assert.equal(refs.length,200);assert.equal(powers.size,253);assert.equal(all.length,578);
assert.equal(new Set(all).size,253);assert.ok(all.every(k=>powers.has(k)));
assert.equal(data['Genre Profiles'].length-3,12);
assert.equal(new Set(refs.map(r=>r[2].v)).size,20);
assert.equal(socialChecks,272);
console.log({socialChecks,worksheets:Object.keys(extended).length,presets:extended['Library index'].length-1,bookTurns:mapped.size,scenarios:scenarios.length,formulas,actions,proposals,spends,books:refs.length,genres:new Set(refs.map(r=>r[2].v)).size,linked:all.length,unique:new Set(all).size,concepts:powers.size,invalid:all.filter(k=>!powers.has(k))});
