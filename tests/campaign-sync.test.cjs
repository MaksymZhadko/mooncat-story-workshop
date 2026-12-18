'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {encryptedCache,replica}=require('../site/atlas/sync-state.js');
const C=require('../site/atlas/core.js');
function make(title='Rook'){
 const c=C.createCampaign({title,name:'Ari',age:24}),b=C.createBranch('Main');
 c.branches=[b];c.activeBranch=b.id;
 return c;
}
function cloud(){
 const rows=new Map();
 let clock=100;
 return {rows,async request(op,{base,campaign,id}){
  if(op==='list')return {saves:[...rows].map(([id,row])=>({id,revision:row.revision}))};
  if(op==='read')return structuredClone(rows.get(id));
  const prior=rows.get(campaign.id);
  if(prior&&JSON.stringify(prior.campaign)===JSON.stringify(campaign))return prior;
  if(base!==(prior?.revision||0))throw Object.assign(Error('conflict'),{status:409});
  const written={campaign:structuredClone(campaign),revision:base+1,updated:++clock};
  rows.set(campaign.id,written);
  return written;
 }};
}
function device(db,records=[]){
 const state=C.blank(),journal=[],announcements=[];
 const props={state,request:db.request,save:x=>journal.push(structuredClone(x)),defer:()=>false,refresh(){},announce:x=>announcements.push(x)};
 const d=replica({...props,defer:id=>props.defer(id),request:(op,x)=>props.request(op,x)});d.hydrate(records);
 const edit=fn=>{const old=structuredClone(state);fn(state);C.validateState(state);d.changed(old)};
 return {...d,props,state,edit,journal,announcements};
}
test('A new device restores branches, campaign choices and notes from the cloud',async()=>{
 const db=cloud(),a=device(db),b=device(db),c=make();
 c.branches.push(C.createBranch('Alternate',c.branches[0]));c.activeBranch=c.branches[1].id;
 c.branches[1].notes='金 • recovery';c.branches[0].pools.qi=42;
 a.edit(s=>s.campaigns.push(c));assert.equal(a.pending(),1);await a.sync();
 assert.equal(a.pending(),0);await b.sync();
 assert.deepEqual(b.state.campaigns,[c]);assert.equal(b.state.selected,c.id);
 b.edit(s=>s.campaigns[0].branches[0].pools.qi=12);await b.sync();await a.sync();
 assert.deepEqual(a.state.campaigns,b.state.campaigns);assert.equal(a.tracks.get(c.id).base,2);
});
test('Separate campaigns with the same name change independently on two devices',async()=>{
 const db=cloud(),a=device(db),b=device(db);
 a.edit(s=>s.campaigns.push(make(),make()));await a.sync();await b.sync();
 a.edit(s=>s.campaigns[0].world='Port');b.edit(s=>s.campaigns[1].world='City');
 await a.sync();await b.sync();await a.sync();assert.equal(db.rows.size,2);
 assert.deepEqual(a.state.campaigns.map(c=>c.world),['Port','City']);
 assert.deepEqual(b.state.campaigns,a.state.campaigns);
});
test('Offline edits to one campaign retain both versions across a restart and a conflict',async()=>{
 const db=cloud(),a=device(db),b=device(db),c=make('x'.repeat(120));
 a.edit(s=>s.campaigns.push(c));await a.sync();await b.sync();
 b.edit(s=>s.campaigns[0].world='Cave');
 b.props.request=async()=>{throw Error('offline')};await assert.rejects(b.sync(),/offline/);
 assert.equal(b.pending(),1);
 a.edit(s=>s.campaigns[0].world='Hill');await a.sync();
 const restart=device(db,[b.journal[0],b.journal.at(-1)]);
 await restart.sync();
 const copy=restart.state.campaigns[1];
 assert.match(copy.title,/conflict/);assert.ok(copy.title.length<=120);assert.equal(copy.world,'Cave');
 assert.equal(restart.state.selected,copy.id);assert.equal(db.rows.get(c.id).campaign.world,'Hill');
 assert.equal(db.rows.get(copy.id).campaign.world,'Cave');assert.equal(restart.pending(),0);
 assert.equal(restart.announcements.length,1);
 await a.sync();assert.equal(a.state.campaigns.length,2);
});
test('Changing a note while the previous change is uploading stays pending',async()=>{
 const db=cloud(),a=device(db),c=make();
 a.edit(s=>s.campaigns.push(c));let previous;
 a.props.request=async(op,data)=>{
  if(op==='write'){previous=data.campaign;a.edit(s=>s.campaigns[0].branches[0].notes='new text')}
  return db.request(op,data);
 };
 await a.sync();assert.equal(a.pending(),1);assert.equal(previous.branches[0].notes,'');
 assert.equal(a.journal.at(-1).base,1);assert.ok(a.journal.at(-1).dirty);
 a.props.request=db.request;await a.sync();assert.equal(a.pending(),0);
 assert.equal(db.rows.get(c.id).campaign.branches[0].notes,'new text');
});
test('Lost acknowledgement replays once, with no extra conflict or revision',async()=>{
 const db=cloud(),a=device(db),c=make();a.edit(s=>s.campaigns.push(c));
 a.props.request=async(op,data)=>{
  const response=await db.request(op,data);if(op==='write')throw Error('dropped');
  return response;
 };
 await assert.rejects(a.sync(),/dropped/);const restart=device(db,a.journal);
 await restart.sync();assert.equal(restart.pending(),0);assert.equal(db.rows.size,1);assert.equal(db.rows.get(c.id).revision,1);
});
test('Remote updates wait for a form and a server conflict keeps both copies',async()=>{
 const db=cloud(),a=device(db),b=device(db);
 a.edit(s=>s.campaigns.push(make()));await a.sync();await b.sync();
 a.edit(s=>s.campaigns[0].world='remote');await a.sync();
 b.props.defer=()=>true;await b.sync();assert.equal(b.state.campaigns[0].world,'');
 b.edit(s=>s.campaigns[0].world='device');await b.sync();assert.equal(b.pending(),1);
 b.props.defer=()=>false;await b.sync();assert.equal(b.pending(),0);
 assert.deepEqual(b.state.campaigns.map(c=>c.world),['remote','device']);
});
test('Simultaneous edits between list and write trigger a compare-and-set conflict',async()=>{
 const db=cloud(),a=device(db),b=device(db);
 a.edit(s=>s.campaigns.push(make()));await a.sync();await b.sync();
 a.edit(s=>s.campaigns[0].world='remote');b.edit(s=>s.campaigns[0].world='local');
 b.props.request=async(op,x)=>{if(op==='write')await a.sync();return db.request(op,x)};
 await b.sync();assert.equal(db.rows.size,2);assert.equal(b.pending(),0);
 assert.deepEqual(b.state.campaigns.map(c=>c.world),['remote','local']);
});
test('Two pending tab versions survive reopening, identical pending entries coalesce',async()=>{
 const db=cloud(),c=make(),record={campaign:c,updated:31,base:0,dirty:true};
 const d=device(db,[record,record,{...record,updated:22,campaign:{...c,world:'Other tab'}}]);
 assert.equal(d.pending(),2);await d.sync();assert.equal(db.rows.size,2);
 assert.deepEqual(d.state.campaigns.map(c=>c.world),['','Other tab']);
});
test('IndexedDB payload is unreadable with a different account, key or record name',async()=>{
 const user={id:71,cacheKey:Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64')};
 const x=encryptedCache(user),plain={campaign:make('Private Citadel'),base:3,dirty:true};
 const packed=await x.pack('pending/tab/A',plain);
 assert.ok(!Buffer.from(packed.body).includes('Private Citadel'));
 assert.deepEqual(await encryptedCache({...user}).unpack(packed),plain);
 await assert.rejects(encryptedCache({...user,id:72}).unpack(packed));
 await assert.rejects(encryptedCache({...user,cacheKey:Buffer.alloc(32).toString('base64')}).unpack(packed));
 await assert.rejects(x.unpack({...packed,k:'saved/B'}));
 new Uint8Array(packed.body)[0]^=1;await assert.rejects(x.unpack(packed));
});
test('One rejected campaign leaves the rest of the library free to sync',async()=>{
 const db=cloud(),a=device(db);
 a.edit(s=>s.campaigns.push(make('Large'),make('Small')));
 a.props.request=async(op,x)=>{
  if(op==='write'&&x.campaign.title==='Large')throw Object.assign(Error('limit'),{status:413});
  return db.request(op,x);
 };
 await assert.rejects(a.sync(),/limit/);
 assert.equal(a.pending(),1);assert.equal(db.rows.size,1);assert.equal([...db.rows.values()][0].campaign.title,'Small');
});
