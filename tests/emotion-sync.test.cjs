'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const fixture=require('./worker-fixture.cjs');
const Core=require('../site/atlas/core.js');

// Synthetic sessions and in-memory D1 only. Invoke the Worker directly, with no network.
const origin='https://atlas-crossroads.diperegames.workers.dev';
const hash=value=>createHash('sha256').update(value).digest('base64url');
const first='CMP100001',second='CMP100002';
const cue=(mood,used=false)=>({mood,used});
function campaign(id,mood){
 const c=Core.createCampaign({title:'Same title',age:21});
 c.id=id;
 const b=Core.createBranch('First timeline');
 b.id='BRN100001';b.scene='SCN100001';
 b.astraing={version:1,active:'T001',scenes:{
  T001:{lead:'G001',actors:{G001:cue(mood),K007:cue('E009')}},
  T002:{lead:'K007',actors:{K007:cue('E007'),K055:cue('E011')}}
 }};
 c.branches.push(b);c.activeBranch=b.id;
 return c;
}
async function setup(t){
 const {db,saves,env}=fixture(),worker=(await import('../server/worker.mjs')).default;
 t.after(()=>{db.close();saves.close()});
 db.exec("INSERT INTO app VALUES(1,'fixture','fixture')");
 for(const [id,status] of [[1,'approved'],[2,'approved'],[3,'pending']]){
  db.prepare('INSERT INTO members VALUES(?,?,?,1)').run(id,'fixture'+id,status);
  const session=db.prepare('INSERT INTO sessions VALUES(?,?,?)');
  for(const device of ['pc','phone'])session.run(hash(device+id),id,4102444800);
 }
 function client(token){
  async function post(path,body,expected=200,headers={}){
   const req=new Request(origin+'/api/saves/'+path,{method:'POST',body:JSON.stringify(body),headers:{
    'Content-Type':'application/json',Origin:origin,Cookie:'__Host-atlas-session='+token,
    'X-Atlas-Proof':hash('sync:'+token),...headers
   }});
   const res=await worker.fetch(req,env);
   assert([expected].flat().includes(res.status),token+' '+path+' status '+res.status);
   assert.match(res.headers.get('Cache-Control'),/no-store/);
   return res.json();
  }
  return {post,read:(id,status)=>post('read',{id},status),write:(campaign,base,status)=>post('write',{base,campaign},status)};
 }
 return {pc:client('pc1'),phone:client('phone1'),other:client('pc2'),client,saves};
}

test('A second device restores exactly the chosen timeline, scene, actor and consumed cue',async t=>{
 const {pc,phone}=await setup(t),c=campaign(first,'E015');
 const alternate=structuredClone(c.branches[0]);
 alternate.id='BRN100002';alternate.label='Alternate';alternate.scene='SCN100002';
 alternate.astraing.scenes.T001.actors.G001=cue('E001');
 c.branches.push(alternate);
 assert.equal((await pc.write(c,0)).revision,1);
 const copy=await phone.read(first);
 assert.deepEqual(copy.campaign,c);
 const b=copy.campaign.branches[0];
 b.astraing.scenes.T001.actors.K007=cue('E031',true);
 b.astraing.active='T002';b.revision++;
 assert.equal((await phone.write(copy.campaign,copy.revision)).revision,2);
 const restored=await pc.read(first);
 assert.deepEqual(restored.campaign,copy.campaign);
 const data=restored.campaign.branches[0].astraing;
 assert.equal(data.active,'T002');
 assert.deepEqual(data.scenes.T001.actors,{G001:cue('E015'),K007:cue('E031',true)});
 assert.deepEqual(data.scenes.T002.actors.K007, cue('E007'));
 assert.deepEqual(restored.campaign.branches[1],alternate);
});

test('Matching titles and actor, branch, scene or campaign IDs cannot mix owner saves',async t=>{
 const {pc,phone,other,client}=await setup(t);
 const a=campaign(first,'E015'),b=campaign(second,'E017'),foreign=campaign(first,'E036');
 await pc.write(a,0);await pc.write(b,0);
 await other.read(first,404);
 await other.write(foreign,0);
 await other.read(second,404);
 assert.deepEqual((await other.post('list',{})).saves.map(x=>x.id),[first]);
 assert.deepEqual((await other.read(first)).campaign,foreign);
 assert.deepEqual((await phone.read(first)).campaign,a);
 assert.deepEqual((await phone.read(second)).campaign,b);
 await other.post('read',{id:first,owner:1},400);
 await client('unknown').read(first,401);
 await client('pc3').read(first,403);
 await pc.post('write',{campaign:foreign,base:1},403,{'X-Atlas-Proof':hash('sync:pc2')});
 await pc.post('write',{campaign:foreign,base:1},403,{Origin:'https://example.invalid'});
 assert.deepEqual((await phone.read(first)).campaign,a);
});

test('Stale emotion edits never replace the winning save and retrying an acknowledgement is idempotent',async t=>{
 const {pc,phone}=await setup(t);
 await pc.write(campaign(first,'E015'),0);
 const [left,right]=await Promise.all([pc.read(first),phone.read(first)]);
 for(const [snapshot,mood] of [[left,'E031'],[right,'E002']]){
  snapshot.campaign.branches[0].astraing.scenes.T001.actors.G001=cue(mood);
  snapshot.campaign.branches[0].revision++;
 }
 const saved=await phone.write(right.campaign,right.revision);
 assert.equal(saved.revision,2);
 assert.deepEqual(await phone.write(right.campaign,right.revision),saved);
 assert.equal((await pc.write(left.campaign,left.revision,409)).error,'conflict');
 assert.deepEqual((await pc.read(first)).campaign,right.campaign);
});

test('Two devices racing to save revision one produce a single complete winner',async t=>{
 const {pc,phone}=await setup(t),original=campaign(first,'E015');
 await pc.write(original,0);
 const choices=[structuredClone(original),structuredClone(original)];
 choices[0].branches[0].astraing.scenes.T001.actors.G001=cue('E022');
 choices[1].branches[0].astraing.scenes.T002.actors.K007=cue('E030');
 for(const c of choices)c.branches[0].revision++;
 const replies=await Promise.all([pc,phone].map((device,i)=>device.write(choices[i],1,[200,409])));
 assert.equal(replies.filter(r=>r.error==='conflict').length,1);
 const winner=replies.findIndex(r=>r.revision===2);
 assert.notEqual(winner,-1);
 assert.deepEqual((await pc.read(first)).campaign,choices[winner]);
 assert.deepEqual((await phone.read(first)).campaign,choices[winner]);
});

test('Failed chunk writes roll back both the revision and all actor data',async t=>{
 const {pc,phone,saves}=await setup(t),original=campaign(first,'E015');
 await pc.write(original,0);
 const snapshot=await phone.read(first),edited=structuredClone(original);
 edited.branches[0].astraing.scenes.T001.actors.G001=cue('E012');
 edited.branches[0].revision++;
 // Fail after the existing encrypted chunks have been deleted inside the batch.
 saves.exec("CREATE TEMP TRIGGER interrupt_save BEFORE INSERT ON campaign_chunks BEGIN SELECT RAISE(ABORT, 'fixture write interrupted'); END");
 await pc.write(edited,snapshot.revision,503);
 saves.exec('DROP TRIGGER interrupt_save');
 assert.deepEqual(await phone.read(first),snapshot);
 assert.equal((await pc.write(edited,snapshot.revision)).revision,2);
 assert.deepEqual((await phone.read(first)).campaign,edited);
});

test('A forged offstage mood never replaces a valid revision',async t=>{
 const {pc,phone}=await setup(t),c=campaign(first,'E029');
 await pc.write(c,0);
 const forged=structuredClone(c);
 forged.branches[0].astraing.scenes.T001.actors.K090=cue('E002');
 await pc.write(forged,1,400);
 assert.deepEqual((await phone.read(first)).campaign,c);
});

test('Scene cast is installed in the member release and never enabled by a forged session',async t=>{
 const {db,env,saves}=fixture(),worker=(await import('../server/worker.mjs')).default;
 t.after(()=>{db.close();saves.close()});
 db.exec("INSERT INTO app VALUES(1,'fixture','fixture'); INSERT INTO members VALUES(1,'fixture','approved',1)");
 db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(hash('preview'),1,4102444800);
 const stub=require('node:zlib').gzipSync('<html><body>ATLAS 3.13</body></html>').toString('base64url');
 db.prepare('INSERT INTO releases VALUES(?,?)').run('studio313',stub);
 const get=key=>worker.fetch(new Request(origin+'/play',{headers:{Cookie:'__Host-atlas-session='+key}}),env);
 const stranger=await get('different');assert.equal(stranger.status,401);assert.ok(!(await stranger.text()).includes('window.AtlasStage='));
 const member=await get('preview'),body=await member.text();
 assert.equal(member.status,200);assert.match(body,/window.AtlasStage=/);assert.match(body,/Find a principal actor/);
 const csp=member.headers.get('Content-Security-Policy');
 assert.ok(csp.includes("connect-src 'self'")&&csp.includes('https://astraing-moon-archive.catela.chatgpt.site/faces/'));
 const matches=[...body.matchAll(/<script nonce="([^"]+)">([\s\S]+?)<\/script>/g)];
 assert.equal(matches.length,1);assert.ok(csp.includes('nonce-'+matches[0][1]));new (require('node:vm').Script)(matches[0][2]);
});
