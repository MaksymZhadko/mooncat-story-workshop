'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const file=name=>fs.readFileSync(path.join(__dirname,'../site/atlas',name+'.js'),'utf8');
const Core=require('../site/atlas/core.js'),stage=require('../site/atlas/theatre.js')();
const ready=()=>{const b=Core.createBranch('Test');stage.enter(b,'T001');stage.choose(b,'T001','G001','E015');return b};
test('Every principal actor, scene and emotion resolves to valid check values',()=>{
 assert.equal(Object.keys(stage.actors).length,103);
 assert.equal(Object.keys(stage.moods).length,36);
 assert.equal(Object.keys(stage.scenes).length,56);
 const seen=new Set();
 for(const s of Object.values(stage.scenes)){
  const b=Core.createBranch('Preview');
  const row=stage.enter(b,s.id);
  assert.ok(s.name&&s.summary&&s.guide&&s.left&&s.right);
  for(const [a,initial] of Object.entries(s.defaults)){
   assert.equal(row.actors[a].mood,initial);seen.add(a);
   for(const id in stage.moods){
    stage.choose(b,s.id,a,id);
    const z=stage.cue(b,a);
    assert.ok(z.focus>=0&&z.focus<=10&&z.speech>=0&&z.speech<=10&&z.strength>=1&&z.strength<=3);
    assert.ok(stage.packet(b).includes('/faces/'+a+'/'+id+'.webp'));
   }
  }
 }
 assert.equal(seen.size,103);
});
test('Real GM packet wrapper includes current cast, not other scenes or deactivated states',()=>{
 const b=ready(),c=Core.createCampaign({title:'Synthetic',age:17});
 stage.choose(b,'T001','K007','E031');
 const env={branch:()=>b,campaign:()=>c,stage,window:{AtlasAudience:require('../site/atlas/audience.js')(),AtlasDesk:{gm:()=>''},AtlasEngine:{context:()=>[]},AtlasSocial:{context:()=>[]}}};
 const source=file('events'),ui=file('eclipse');
 const packet=vm.runInNewContext(source.slice(source.indexOf('function packet(){'),source.indexOf('function doImport('))+ui.slice(ui.indexOf('const rules16=window.AtlasAudience'),ui.indexOf('function showFlags()'))+';packet',env);
 const out=packet();
 assert.match(out,/Virelle Noct \(G001\) · Panic 2\/3/);assert.match(out,/Lead · Renn \(K007\) · Serenity/);
 assert.ok(out.includes('/faces/G001/E015.webp')&&out.includes('/faces/K007/E031.webp'));
 assert.match(out,/Focus 6, Speech 5/);assert.match(out,/Preserve player agency/);
 stage.enter(b,'T002');assert.doesNotMatch(packet(),/G001\/E015/);
 b.astraing.active=null;assert.doesNotMatch(packet(),/\/faces\//);
});
test('Checks update the correct actor once, only on committed turns, without mutating the player roll',()=>{
 const b=ready(),old=structuredClone(stage.actors.G001);
 const turn=t=>{const id=Core.ident('EVT'),n=b.events.length,first=b.messages.length;
  const ev={id,engine:{type:t,xp:7},text:'base',status:'confirmed'};b.events.push(ev);b.messages.push({role:'gm',text:'base',source:id});
  stage.record(b,n,first,()=>4);return ev};
 assert.equal(turn('wait').astraing.result,null);
 assert.equal(stage.cue(b,'G001').used,false);
 const social=turn('social'),r=social.astraing.result;
 assert.equal(r.delta,-2);assert.equal(r.total,9);assert.equal(r.pass,false);
 assert.equal(social.engine.xp,7);
 assert.equal(b.messages.at(-1).text,social.text);assert.match(social.text,/Hesitate/);
 const frozen=JSON.stringify(social);
 stage.choose(b,'T001','G001','E015');
 assert.equal(stage.cue(b,'G001').used,true);
 assert.equal(turn('cast').astraing.result.delta,0);
 assert.equal(stage.cue(b,'K007').used,false);
 assert.deepEqual(stage.actors.G001,old);
 stage.record(b,0,0,()=>{throw Error('replay')});assert.equal(JSON.stringify(social),frozen);
 stage.enter(b,'T002');stage.choose(b,'T002','K007','E031');assert.equal(stage.cue(b,'K007').strength,1);assert.equal(turn('attack').astraing.result.delta,0);stage.choose(b,'T002','K007','E008');assert.equal(turn('attack').astraing.result.delta,1);
 stage.enter(b,'T001');assert.equal(stage.cue(b,'K007').mood,'E009');
});
test('Bad imports and stale actor, emotion and scene IDs are rejected',()=>{
 const b=ready();
 for(const [a,id] of [['K091','E001'],['K007','E999'],['__proto__','E001'],['G001','constructor']])assert.throws(()=>stage.choose(b,'T001',a,id));
 assert.throws(()=>stage.choose(b,'T002','K007','E010'));assert.throws(()=>stage.enter(b,'T000'));
 for(const patch of [x=>x.version++,x=>delete x.scenes.T001.actors.G001,x=>x.scenes.T001.actors.G001.used=1,x=>x.active='T056',x=>x.scenes.T001.actors.G001.mood='E000',x=>x.scenes.T001.actors.G001.image='other']){
  const copy=structuredClone(b.astraing);patch(copy);assert.throws(()=>stage.validate(copy))
 }
});
