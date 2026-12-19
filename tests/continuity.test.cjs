const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
test('OOC archives isolate members, reject duplicate and foreign imports, restore ciphertext',async()=>{
 const {db,env}=require('./worker-fixture.cjs')(),worker=(await import('../server/worker.mjs')).default;
 db.exec(fs.readFileSync('server/continuity.sql','utf8'));
 const base='https://atlas-crossroads.diperegames.workers.dev',hash=s=>crypto.createHash('sha256').update(s).digest('base64url');
 db.exec("INSERT INTO app VALUES(1,'test','test')");
 for(let i=1;i<=2;i++){
 db.prepare("INSERT INTO members VALUES(?,?,'approved',1)").run(i,'user'+i);
 db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(hash('token'+i),i,4102444800);
 }
 const profile='https://ooc.ai/profile/test-profile',post=(i,body)=>worker.fetch(new Request(base+'/api/ooc',{method:'POST',headers:{Origin:base,Cookie:'__Host-atlas-session=token'+i,'X-Atlas-Proof':hash('sync:token'+i),'Content-Type':'application/json'},body:JSON.stringify({profile,...body})}),env);
 for(let i=1;i<=2;i++)assert.equal((await post(i,{op:'bind',label:'Test'})).status,200);
 const data={member:'@user1',profile,title:'Test',url:'https://ooc.ai/story/'+'a'.repeat(24)+'/episode/'+'b'.repeat(24),messages:[{role:'gm',text:'private word'.repeat(12000)}]};
 assert.equal((await post(2,{op:'save',data})).status,400);
 const {run}=await (await post(1,{op:'save',data})).json();assert.ok(run);
 assert.equal((await post(1,{op:'save',data})).status,409);
 assert.equal((await post(2,{op:'read',run})).status,404);
 assert.deepEqual(await (await post(1,{op:'read',run})).json(),data);
 assert.equal((await (await post(2,{op:'list'})).json()).list.length,0);
 assert.ok(!db.prepare('SELECT payload FROM ooc_chunks').get().payload.includes('private word'));
 const cap={op:'capture',member:data.member,url:data.url,timeline:'CMP123456/BRN123456',before:7000,after:2000,bucket:'general',text:'private test reply',outcome:'answered',revision:0};
 const list={...cap,op:'tests'};
 assert.equal((await post(2,cap)).status,409);
 assert.equal((await post(1,{...cap,profile:profile+'x'})).status,409);
 assert.equal((await post(1,{...cap,after:1999})).status,409);
 assert.equal((await post(1,cap)).status,200);
 assert.equal((await post(1,{...cap,revision:1})).status,409);
 assert.equal((await post(1,{...cap,revision:1,bucket:'adult',text:'changed'})).status,409);
 assert.equal((await post(1,{op:'record',revision:1,general:0,adult:0})).status,409);
 const log=await (await post(1,list)).json();
 assert.equal(log.rows[0].text,cap.text);assert.equal(log.budget.general,5000);
 assert.ok(!db.prepare('SELECT payload FROM ooc_tests').get().payload.includes(cap.text));
 const other={...cap,timeline:'CMP123456/BRN876543',text:'adult reply',bucket:'adult'};
 assert.equal((await (await post(1,{...other,op:'tests'})).json()).rows.length,0);
 assert.equal((await post(1,other)).status,409);
 assert.equal((await post(1,{...other,revision:1})).status,200);
 assert.equal((await post(1,{...other,revision:2,before:2000,after:2000})).status,200);
 assert.deepEqual(await (await post(1,{op:'budget'})).json(),{general:5000,adult:5000,revision:3});
 assert.equal((await worker.fetch(new Request(base+'/google/login'),env)).status,503);
});
test('Google consent is tied to a session and a unique subject, with no email matching',async t=>{
 const {db,env}=require('./worker-fixture.cjs')(),worker=(await import('../server/worker.mjs')).default;
 db.exec(fs.readFileSync('server/continuity.sql','utf8'));
 const base='https://atlas-crossroads.diperegames.workers.dev',hash=s=>crypto.createHash('sha256').update(s).digest('base64url');
 db.exec("INSERT INTO app VALUES(1,'test','test')");
 Object.assign(env,{GOOGLE_CLIENT_ID:'test',GOOGLE_CLIENT_SECRET:'test-only'});
 for(let i=1;i<=2;i++){
 db.prepare("INSERT INTO members VALUES(?,?,'approved',1)").run(i,'user'+i);
 db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(hash('token'+i),i,4102444800);
 }
 const send=(p,cookie='',options={})=>worker.fetch(new Request(base+p,{...options,headers:{cookie,Origin:base,...options.headers}}),env);
 const start=i=>send('/google/link','__Host-atlas-session=token'+i,{method:'POST',body:new URLSearchParams({proof:hash('form:token'+i)})});
 const callback=(r,i)=>send('/google/callback?code=mock&state='+new URL(r.headers.get('location')).searchParams.get('state'),r.headers.get('set-cookie').split(';')[0]+(i?'; __Host-atlas-session=token'+i:''));
 const original=global.fetch;t.after(()=>{global.fetch=original});
 global.fetch=async url=>Response.json(url.endsWith('/token')?{access_token:'fake'}:{sub:'subject-A'});
 assert.notEqual((await callback(await start(1),2)).status,303);
 assert.equal(db.prepare('SELECT COUNT(*) n FROM linked_google').get().n,0);
 assert.equal((await callback(await start(1),1)).status,303);
 assert.notEqual((await callback(await start(2),2)).status,303);
 assert.equal(db.prepare('SELECT member FROM linked_google').get().member,1);
 const login=await callback(await send('/google/login'));assert.equal(login.status,303);
 assert.match(login.headers.get('set-cookie'),/__Host-atlas-session=/);
 db.exec("UPDATE members SET status='revoked' WHERE id=1");
 assert.notEqual((await callback(await send('/google/login'))).status,303);
});
test('only owner can provision an encrypted Google client once',async()=>{
 const {db,env}=require('./worker-fixture.cjs')(),worker=(await import('../server/worker.mjs')).default;
 db.exec(fs.readFileSync('server/continuity.sql','utf8'));
 const base='https://atlas-crossroads.diperegames.workers.dev',hash=s=>crypto.createHash('sha256').update(s).digest('base64url');
 db.exec("INSERT INTO app VALUES(1,'test','test')");
 const owner=112210705;
 for(let i of [1,owner]){
 db.prepare("INSERT INTO members VALUES(?,?,'approved',1)").run(i,'user'+i);
 db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(hash('token'+i),i,4102444800);
 }
 const client='1234567890-mockclient.apps.googleusercontent.com',secret='GOCSPX-'+'x'.repeat(24);
 const setup=i=>worker.fetch(new Request(base+'/google/setup',{method:'POST',headers:{Cookie:'__Host-atlas-session=token'+i,Origin:base},body:new URLSearchParams({client,secret,proof:hash('form:token'+i)})}),env);
 assert.notEqual((await setup(1)).status,303);
 assert.equal((await setup(owner)).status,303);
 assert.notEqual((await setup(owner)).status,303);
 assert.ok(!db.prepare('SELECT payload FROM google_app').get().payload.includes(secret));
 const begin=await worker.fetch(new Request(base+'/google/login'),env);
 assert.equal(new URL(begin.headers.get('Location')).searchParams.get('client_id'),client);
});
test('audience costs are capped, isolated and revision checked',async()=>{
 const {archive}=await import('../server/continuity.mjs'),{db,env}=require('./worker-fixture.cjs')();
 db.exec(fs.readFileSync('server/continuity.sql','utf8'));
 db.exec("INSERT INTO members VALUES(1,'one','approved',1),(2,'two','approved',1)");
 const post=(id,body)=>archive(new Request('https://fixture.test/api/ooc',{method:'POST',headers:{Origin:'https://fixture.test','Content-Type':'application/json','X-Atlas-Proof':'ok'},body:JSON.stringify(body)}),env,{id,status:'approved'},'ok','https://fixture.test',{});
 const record={op:'record',general:4999,adult:5000,revision:0};
 assert.equal((await post(1,{...record,adult:5001})).status,400);
 assert.equal((await post(1,record)).status,200);
 assert.equal((await post(1,record)).status,409);
 assert.deepEqual(await (await post(2,{op:'budget'})).json(),{general:0,adult:0,revision:0});
 assert.deepEqual(await (await post(1,{op:'budget'})).json(),{general:4999,adult:5000,revision:1});
});
test('a saved audience is fixed and general titles cannot enable mature themes',async()=>{
 const {saveRequest}=await import('../server/saves.mjs'),{env}=require('./worker-fixture.cjs')(),C=require('../site/atlas/core.js');
 const c=C.createCampaign({title:'Lock',age:null}),b=C.createBranch('Main');c.branches=[b];c.activeBranch=b.id;
 const put=base=>saveRequest(new Request('https://fixture.test/api/saves/write',{method:'POST',headers:{Origin:'https://fixture.test','Content-Type':'application/json','X-Atlas-Proof':'ok'},body:JSON.stringify({base,campaign:c})}),env,{id:1,status:'approved'},'ok','https://fixture.test','write');
 c.audience='general';assert.equal((await put(0)).status,200);
 c.boundaries.mature=true;assert.equal((await put(1)).status,400);
 c.audience='18+';assert.equal((await put(1)).status,409);
});
