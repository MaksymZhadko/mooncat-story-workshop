'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createHash,randomBytes}=require('node:crypto');
const setup=require('./worker-fixture.cjs');
const root='https://atlas-crossroads.diperegames.workers.dev';
const hash=value=>createHash('sha256').update(value).digest('base64url');
const sample='Raven & Pearl\nA traveler returns. <img src=x>\n旅';
const make=(text=sample,ttl=3600)=>({op:'create',consent:true,text,ttl});
async function context(){
 const {storyRead,storyManage}=await import('../server/story-links.mjs');
 const {db,env}=setup();
 db.exec(`CREATE TABLE IF NOT EXISTS story_links (digest TEXT PRIMARY KEY, owner INTEGER NOT NULL REFERENCES members(id), created INTEGER NOT NULL, expires INTEGER NOT NULL, payload TEXT NOT NULL);
 INSERT INTO members VALUES(1,'user-a','approved',1),(2,'user-b','approved',1),(3,'user-c','pending',1);`);
 let clock=100000;
 const vault=new Map();
 const helpers={hash,now:()=>clock,rand:()=>randomBytes(32).toString('base64url'),
  async seal(_,scope,text){const key=randomBytes(24).toString('hex');vault.set(scope+key,text);return key},
  async unseal(_,scope,body){return vault.get(scope+body)}};
 const manage=(data,id=1,headers={},method='POST')=>{
  const who=id&&db.prepare('SELECT id,status FROM members WHERE id=?').get(id);
  const req=new Request(root+'/api/story-links',{method,headers:{Origin:root,'Content-Type':'application/json','X-Atlas-Proof':'proof-'+id,...headers},body:method==='POST'?JSON.stringify(data):undefined});
  return storyManage(req,env,who,'proof-'+id,root,helpers);
 };
 const read=(url,method='GET')=>storyRead(new Request(url,{method}),env,helpers);
 return {db,read,manage,tick:s=>{clock+=s}};
}
test('only the reviewed plaintext and never account data is readable, until revoked',async()=>{
 const {manage,read,db}=await context();
 const created=await manage(make());assert.equal(created.status,201);
 const {id,url,expires}=await created.json();assert.equal(expires,103600);
 assert.match(url,/\/story\/[a-zA-Z0-9_-]{43}$/);
 assert(!JSON.stringify(db.prepare('SELECT * FROM story_links').get()).includes(url.split('/').pop()));
 const snapshot=await read(url);
 assert.match(snapshot.headers.get('Content-Type'),/^text\/plain/);
 assert.equal(snapshot.headers.get('X-Content-Type-Options'),'nosniff');
 assert.match(snapshot.headers.get('Content-Security-Policy'),/sandbox/);
 assert.match(snapshot.headers.get('X-Robots-Tag'),/noindex/);
 assert.match(snapshot.headers.get('Cache-Control'),/no-store/);
 assert.equal(await snapshot.text(),sample);
 for(const target of [root+'/story/'+id,url+'?mode=live',url+'x',root+'/story/'])assert.equal((await read(target)).status,404);
 assert.equal((await read(url,'POST')).status,404);
 assert.deepEqual(await(await manage({op:'list'})).json(),{links:[{id,created:100000,expires}]});
 assert.deepEqual(await(await manage({op:'list'},2)).json(),{links:[]});
 assert.equal((await manage({op:'revoke',id},2)).status,404);
 assert.equal((await read(url)).status,200);
 assert.equal((await manage({op:'revoke',id})).status,200);
 assert.equal((await read(url)).status,404);
 assert.equal(db.prepare('SELECT payload FROM story_links').get().payload,'');
});
test('proof, active membership, exact origin, consent, payload bounds and expiry are enforced',async()=>{
 const {manage,read,db,tick}=await context();
 assert.equal((await manage(make(),null)).status,401);
 assert.equal((await manage(make(),3)).status,403);
 assert.equal((await manage(make(),1,{Origin:'https://example.com'})).status,403);
 assert.equal((await manage(make(),1,{'X-Atlas-Proof':'proof-2'})).status,403);
 assert.equal((await manage(make(),1,{},'GET')).status,405);
 assert.equal((await manage(make(),1,{'Content-Type':'text/plain'})).status,415);
 for(const body of [{...make(),consent:false},make(' '),make('x',60),make('a\u0000'),make('€'.repeat(8001)),{...make(),owner:2},{...make(),campaign:{}},{op:'constructor'}])
  assert.equal((await manage(body)).status,400);
 assert.equal((await manage(make('a'.repeat(51000)))).status,413);
 const entry=await(await manage(make('€'.repeat(8000),604800))).json();
 db.exec("UPDATE members SET status='revoked' WHERE id=1");
 assert.equal((await read(entry.url)).status,404);
 db.exec("UPDATE members SET status='approved' WHERE id=1");
 tick(604799);assert.equal((await read(entry.url)).status,200);
 tick(1);assert.equal((await read(entry.url)).status,404);
 assert.deepEqual(await(await manage({op:'list'})).json(),{links:[]});
 assert.equal(db.prepare('SELECT COUNT(*) AS n FROM story_links').get().n,0);
});
test('per-account active count, rolling creation limit and cleanup',async()=>{
 const {manage,tick}=await context();
 const links=[];
 for(let i=0;i<10;i++)links.push(await(await manage(make())).json());
 assert.equal((await manage(make())).status,429);
 assert.equal((await manage(make(),2)).status,201);
 for(const {id} of links.slice(0,3))await manage({op:'revoke',id});
 for(let i=0;i<2;i++)assert.equal((await manage(make())).status,201);
 assert.equal((await manage(make())).status,429);
 tick(3600);assert.equal((await manage(make())).status,201);
});
