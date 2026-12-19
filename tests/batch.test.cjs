const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
test('465 encrypted exports resume after interruption, skip saved and repeated IDs, reject foreign input',async()=>{
 const {batchArchive}=await import('../server/batch.mjs');
 const dbs=new Map(),cloud=new Set(),key=Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64');
 const profile={url:'https://ooc.ai/profile/tester123'},member='@sample';
 const indexedDB={open(name){
 if(!dbs.has(name))dbs.set(name,new Map());const store=dbs.get(name);
 const r={result:{transaction(){const tx={objectStore(){return new Proxy({},{get:(_,method)=>(...args)=>{
 let result;if(method==='getAllKeys')result=[...store.keys()];else if(method==='put')store.set(args[1],args[0]);else result=store[method](args[0]);
 queueMicrotask(()=>tx.oncomplete());return {result};
 }})}};return tx}}};queueMicrotask(()=>r.onsuccess());return r;
 }};
 const records=Array.from({length:465},(_,n)=>({url:'https://ooc.ai/story/'+'a'.repeat(24)+'/episode/'+n.toString(16).padStart(24,'0'),title:'Private test story',messages:[{role:'gm',text:'private test'}],progress:'keep',memories:[]}));
 const call=async d=>{
 if(d.op==='list')return{profile,list:[...cloud].map(url=>({url}))};
 if(cloud.size===123&&!resumed)throw Error('connection interrupted');
 assert(!cloud.has(d.data.url));cloud.add(d.data.url);
 };
 let resumed=false;
 const device=(id=44)=>{
 const add={},retry={},sample={},note={},input={},buttons=[add,retry,sample],box={lastChild:{},querySelector:q=>q==='input'?input:note,querySelectorAll:()=>buttons};
 const ctx={crypto,atob,indexedDB,TextEncoder,TextDecoder,queueMicrotask,navigator:{onLine:true},window:{AtlasCloud:{eligible:()=>true},addEventListener(){}},document:{createElement:()=>box,getElementById:()=>null},route:'library',toast(){},setInterval:fn=>{ctx.run=fn;return 1},clearInterval(){}};
 const batch=vm.runInNewContext('('+batchArchive.toString()+')',ctx);
 batch({login:'sample',cacheKey:key,id},call,(d,p)=>{if(d.member!==member||d.profile!==p.url)throw Error('wrong member');return d});
 ctx.window.atlasBatch({firstElementChild:{after(){}}},profile,[]);
 return {add,retry,note,ctx};
 };
 const a=device();
 const doc={member,profile:profile.url,runs:[...records,records[0],{...records[1],member:'@another'}]};
 await a.ctx.window.acceptAtlasFiles([{size:100,text:async()=>JSON.stringify(doc)}]);
 assert.match(a.note.textContent,/465 ready · 1 existing or repeated · 1 invalid/);
 await a.add.onclick();
 const store=dbs.get('atlas.imports.44');assert.equal(cloud.size,123);assert.equal(store.size,342);
 for(const row of store.values()){assert.deepEqual(Object.keys(row),['iv','cipher']);assert.equal(Buffer.from(row.cipher).includes('private test'),false)}
 resumed=true;await device(77).retry.onclick();assert.equal(cloud.size,123);
 const b=device();b.ctx.run();
 for(let i=0;i<200&&store.size;i++)await new Promise(r=>setTimeout(r,10));
 assert.equal(cloud.size,465);assert.equal(store.size,0);
});
