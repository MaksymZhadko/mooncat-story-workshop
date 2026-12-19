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
 assert.equal((await worker.fetch(new Request(base+'/google/login'),env)).status,503);
});
