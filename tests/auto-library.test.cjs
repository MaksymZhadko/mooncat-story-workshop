'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const C=require('../site/atlas/core'),E=require('../site/atlas/engine'),A=require('../site/atlas/casting'),H=require('../site/atlas/crossroads');
const R=require('../site/atlas/world-atlas'),S=require('../site/atlas/world-stories'),W=require('../site/atlas/world-rules'),T=require('../site/atlas/world-turns'),L=require('../site/atlas/load-matrix');
const {replica}=require('../site/atlas/sync-state');
const window={};vm.runInNewContext(fs.readFileSync(__dirname+'/../site/atlas/library.js','utf8'),{window});
const stories=structuredClone(window.CrossroadsLibrary.stories);
const mock={'World Index':[[],[],[],['HW01','A','Horror','Echo garden','P0031','Fixture'].map(v=>({v}))],
 'Power Ontology':[[],[],[],['P0031','Sense','Echo witness'].map(v=>({v}))]};
const lib=R.catalog(stories,mock);
function make(name='Ari',genre='Murim'){
 const c=C.createCampaign({title:'Shared title',age:null,name,genre}),b=C.createBranch('First');
 c.branches=[b];c.activeBranch=b.id;
 return c;
}
const state=c=>({...C.blank(),campaigns:[c],selected:c.id});
const find=(c,k)=>c.branches[0].codex.find(r=>r.kind===k);
function turn(b,a){
 const old=b.game,out=E.resolve(old,a);
 const event={id:C.ident('EVT'),text:out.text,source:'Fixture',status:'confirmed',at:'',engine:{type:a.type,action:a,turn:out.game.turn,minutes:out.minutes,xp:out.xp,date:E.date(out.game)}};
 b.events.push(event);b.game=out.game;T.advance(b,old,event,out.facts);b.revision++;
 return event;
}
test('The searchable matrix contains 240 usable, named designs per category, with no stored dice results',()=>{
 assert.equal(R.count,240);assert.equal(Object.keys(R.groups).length,12);
 const ids=new Set();
 for(const k of Object.keys(R.groups)){
  const list=R.list(k);assert.equal(new Set(list.map(x=>x.name)).size,240);
  for(const r of list){
   ids.add(r.code);const d=R.entry(k,r.i);
   if(k==='species'||k==='vessel')assert.ok(L.compute({...L.defaults,...d}).limit>0);
   else{
    const v=W.evaluate(k,d);
    if(k==='dice')assert.equal(v.result,'Unrolled');
    if(k==='unit')assert.equal(v.gate,'Ready');
    if(k==='herb')assert.ok(v.yield>0);
   }
  }
 }
 assert.equal(ids.size,2880);assert.equal(L.sheets[L.index].length,2881);
 assert.throws(()=>R.entry('actor',240));assert.throws(()=>R.entry('unknown',2));
});
test('A book has its own namespace even when a demo shares its code',()=>{
 const c=make();c.reference='  eChO  Garden ';
 assert.equal(lib.resolve(c).code,'ref-HW01');assert.equal(lib.fill(c),8);
 assert.ok(find(c,'realm').inputs.law.includes('Echo witness'));
 const s=stories.find(x=>x.code==='HW01'),demo=H.campaign(s,H.blank(s));
 assert.equal(lib.resolve(demo).code,'story-HW01');lib.fill(demo);
 assert.notEqual(find(c,'myth').title,find(demo,'myth').title);
 assert.equal(lib.resolve({reference:'ref-HW01'}).type,'Book');
 assert.equal(lib.resolve({reference:'HW01',genre:'Alchemy'}).type,'Custom reference');
 assert.equal(lib.resolve({source:'Crossroads HW01 · original demo',title:'Renamed'}).story.code,'HW01');
 assert.equal(lib.resolve({title:s.title,genre:'Murim'}).story.code,'HW01');
});
test('Quick creations and same-title imports fill missing categories without rewriting history, supplies, ages, skills or known cards',()=>{
 const a=make(),b=make('Iris','Cyberpunk');
 const old=C.blank(),both={...state(a),campaigns:[a,b]};
 const br=a.branches[0],user=W.save(br,'beast',{...W.defaults('beast'),name:'A custom fox'},'Player');
 const events=structuredClone(br.events);
 assert.equal(lib.reconcile(both,old),15);
 assert.equal(find(a,'beast'),user);assert.deepEqual(br.events,events);
 assert.equal(find(a,'actor').title,'Ari');assert.equal(find(b,'actor').title,'Iris');
 assert.notEqual(find(a,'monster').title,find(b,'monster').title);
 assert.ok(!br.game);assert.equal(br.messages.length,0);assert.equal(br.pools.qi,null);assert.equal(a.character.age,null);
 const stable=JSON.stringify(both);assert.equal(lib.reconcile(both),0);assert.equal(JSON.stringify(both),stable);
 const roundtrip=C.parseBackup(stable);assert.deepEqual(roundtrip,both);
 const prior=structuredClone(both);
 find(a,'herb').inputs.gather=1;W.save(br,'herb',find(a,'herb').inputs,'Reviewed',find(a,'herb').id);
 a.reference='Echo garden';assert.equal(lib.reconcile(both,prior),6);
 assert.equal(find(a,'herb').inputs.gather,1);assert.deepEqual(b,prior.campaigns[1]);
});
test('All demo and guided paths fill only missing records. Templates never fabricate turns or play a scenario',()=>{
 for(const story of stories){
  const c=H.campaign(story,H.blank(story)),b=c.branches[0],old=structuredClone(b.game),expected=S.inspiration(story);
  assert.equal(lib.fill(c),8);assert.deepEqual(b.game,old);
  assert.equal(find(c,'monster').title,expected.monster.name);
  assert.equal(lib.fill(c),0);
  const oldGuided=S.create(S.setup(story));assert.equal(lib.fill(oldGuided),6);
  const receipt=turn(b,{type:'wait',minutes:1440});assert.equal(receipt.world.checked,8);
  assert.equal(b.game.xp,old.xp);assert.deepEqual(b.game.items,old.items);assert.equal(b.game.foe,null);
  assert.deepEqual(b.game.effects,[]);assert.equal(b.codex.filter(r=>r.kind==='dice').length,0);
  assert.equal(lib.fill(c,{...c,genre:'other'}),0);
  C.validateState(state(c));
 }
});
test('Gaps on old sibling timelines are independent, deterministic on two devices, and respect the timeline limit',()=>{
 const c=make();c.branches.push(C.createBranch('Parallel',c.branches[0]));
 const mirror=structuredClone(c);assert.equal(lib.fill(c),16);lib.fill(mirror);assert.deepEqual(c,mirror);
 const [a,b]=c.branches;
 assert.notEqual(a.heroCard,b.heroCard);a.codex[0].title='Independent';assert.equal(b.codex[0].title,'Ari');
 const old=structuredClone(c);b.codex=b.codex.filter(r=>r.kind!=='monster');
 assert.equal(lib.fill(c),1);assert.deepEqual(a,old.branches[0]);assert.equal(b.codex.length,8);
 a.codex=a.codex.filter(r=>r.kind==='actor');
 while(a.codex.length<499)a.codex.push({...a.codex[0],id:C.ident('ACT')});
 assert.equal(lib.fill(c),1);assert.equal(a.codex.length,500);assert.equal(lib.fill(c),0);
 assert.equal(lib.missing(a).length,6);C.validateState(state(c));
});
test('Capacity respects lineage, wear, reserve, empty vessels, bad numbers and shared loads',()=>{
 assert.equal(L.compute(L.defaults).ratio,.8);
 assert.equal(L.compute(L.defaults).free,130);
 for(const props of [{stress:1},{integrity:0},{link:0},{affinity:0}]){
  const r=L.compute({...L.defaults,...props});assert.equal(r.status,'Unavailable');assert.equal(r.free,0);
 }
 assert.equal(L.compute({...L.defaults,request:131}).status,'Overload');
 assert.equal(L.compute({...L.defaults,request:130}).status,'Near limit');
 assert.equal(L.compute({...L.defaults,stress:.5}).deficit,30);
 for(const change of [{reserve:-1},{request:Infinity},{channels:.5},{frame:0},{link:1.2},{lineage:''}])assert.throws(()=>L.compute({...L.defaults,...change}));
 const x={id:C.ident('BLD'),vesselPreset:L.defaults,capacity:130,qi:100,mana:0,aux:0,auxSource:'None',mode:'Cast',method:'Channel',form:'Flare',vessel:'Core',destination:'Self',element:'None',turns:0,upkeep:0,control:.8,formEfficiency:1,elementEfficiency:1,methodEfficiency:1,mixEfficiency:1,destinationEfficiency:1};
 assert.equal(C.construction(x).delivered,80);
 assert.throws(()=>C.construction({...x,capacity:160}),/load/);
 assert.throws(()=>C.budget([x,{...x,id:C.ident('BLD')}],{qi:500,mana:0}),/overloaded/);
});
test('Linked load, campaign matrix, saved presets and GM receipt agree across a cast, fork and backup',()=>{
 const s=stories[0],c=H.campaign(s,H.blank(s)),b=c.branches[0];lib.fill(c);
 const d=b.vesselPreset={...L.defaults,request:15};
 const build={qi:15,mana:0,aux:0,auxSource:'None',vesselPreset:{...d},capacity:C.vesselLoad(d).free,vessel:d.vessel,mode:'Cast',method:'Flow',form:'Seal',element:'None',destination:'Self',turns:0,upkeep:0,control:1,formEfficiency:1,elementEfficiency:1,methodEfficiency:1,mixEfficiency:1,destinationEfficiency:1,effects:[]};
 const skill=b.game.skills[0];skill.effect='Ward';b.pools.qi=25;
 const rule=C.skillRule('Ward','mana','Reviewed');
 skill.rule={...rule,resource:'build',build,review:{actor:true,world:true,prereq:true,verified:true}};
 A.record(c,b,A.resolve(c,b,skill.id));b.revision++;
 assert.equal(b.pools.qi,10);assert.equal(b.events.at(-1).world.checked,8);assert.equal(b.events.at(-1).allocations[0].vesselPreset.lineage,'Human');
 const data=A.sheets(c,b);assert.equal(data['Build Queue'][1].at(-1),115);assert.equal(data['Saved vessel load'].find(r=>r[0]==='spare')[1],115);
 const fork=C.createBranch('Second',b);fork.vesselPreset.request=5;c.branches.push(fork);
 assert.equal(b.vesselPreset.request,15);const backup=JSON.stringify(state(c));assert.deepEqual(C.parseBackup(backup),state(c));
 b.game.skills[0].rule.build.vesselPreset.integrity=0;assert.throws(()=>C.validateState(state(c)),/load/);
});
test('Clean, stale, remote and unsynced upgrades are separated from player edits',async()=>{
 const original=make(),id=original.id,latest=structuredClone(original);
 latest.character.name='Current';latest.branches[0].notes='Remote edit';
 let row={campaign:latest,revision:2,updated:250},writes=0;
 const create=()=>{
  const local=C.blank(),warnings=[];
  const d=replica({state:local,upgrade:c=>lib.fill(c),refresh(){},save(){},announce:t=>warnings.push(t),defer:()=>false,async request(op,a){
   if(op==='list')return {saves:[{id,revision:row.revision}]};
   if(op==='read')return structuredClone(row);
   assert.equal(a.base,row.revision);writes++;
   row={campaign:structuredClone(a.campaign),revision:a.base+1,updated:300};return row;
  }});
  return {local,d,warnings};
 };
 const first=create(),second=create();
 for(const {d} of [first,second])d.hydrate([{campaign:structuredClone(original),base:1,updated:200,dirty:false}]);
 await first.d.sync();await second.d.sync();await first.d.sync();
 assert.equal(writes,1);
 for(const {d,local,warnings} of [first,second]){
  assert.equal(d.pending(),0);assert.equal(warnings.length,0);assert.equal(local.campaigns.length,1);
  assert.equal(local.campaigns[0].branches[0].notes,'Remote edit');assert.equal(find(local.campaigns[0],'actor').title,'Current');
 }
 const other=create();other.d.hydrate([]);await other.d.sync();
 assert.deepEqual(other.local.campaigns[0],row.campaign);assert.equal(writes,1);
});
