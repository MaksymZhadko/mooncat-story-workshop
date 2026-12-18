'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const origin='https://atlas-crossroads.diperegames.workers.dev';
const root=path.resolve(__dirname,'../server');
const {DatabaseSync}=require('node:sqlite');
function setup(){
 const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync(root+'/schema.sql','utf8'));
 const DB={prepare(sql){
  const stmt=db.prepare(sql);let a=[];
  return {bind(...v){a=v;return this},first:()=>stmt.get(...a),all:()=>({results:stmt.all(...a)}),run:()=>stmt.run(...a)};
 },batch:items=>items.map(x=>x.run())};
 const env={DB,APP_WRAP_KEY:Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64')};
 return {db,env};
}
test('GitHub registration, authenticated session, request, owner approval, expiry and revocation',async()=>{
 const worker=(await import('../server/worker.mjs')).default;
 const {db,env}=setup();
 const real=global.fetch;let actor=71;
 global.fetch=async(url,o)=>{
  if(String(url).includes('app-manifests/'))return Response.json({owner:{id:actor},client_id:'test-client',external_url:origin+'/',client_secret:'not-a-real-credential'});
  if(String(url).includes('access_token')){
   const d=JSON.parse(o.body);assert.equal(d.client_secret,'not-a-real-credential');assert.equal(d.code_verifier.length,43);
   return Response.json({access_token:'test-token'});
  }
  assert.equal(o.headers.Authorization,'Bearer test-token');
  return Response.json({id:actor,type:'User',login:'tester-'+actor});
 };
 const call=(p,c='',options={})=>worker.fetch(new Request(origin+p,{...options,headers:{cookie:c,...options.headers}}),env);
 const cookies=r=>r.headers.getSetCookie().map(c=>c.split(';')[0]).join('; ');
 const forms=async c=>(await(await call('/',c)).text()).match(/name="proof" value="([^"]+)"/)?.[1];
 const submit=async(c,p,id=0,from=origin)=>call(p,c,{method:'POST',headers:{Origin:from},body:new URLSearchParams({proof:await forms(c),member:String(id)})});
 const sign=async id=>{
  actor=id;
  const r=await call('/login'),u=new URL(r.headers.get('location'));
  assert.equal(u.hostname,'github.com');assert.equal(u.searchParams.get('code_challenge_method'),'S256');
  assert.ok(!u.searchParams.has('scope'));
  assert.equal((await call('/callback?code=dummy&state=invalid',cookies(r))).status,403);
  const auth=await call('/callback?code=dummy&state='+u.searchParams.get('state'),cookies(r));
  assert.equal(auth.status,303);assert.match(auth.headers.get('set-cookie'),/Secure; HttpOnly; SameSite=Lax/);return cookies(auth);
 };
 try{
  const register=async()=>{
   const r=await call('/setup'),key=(await r.text()).match(/new\?state=([A-Za-z0-9_-]+)/)[1];
   return call('/registered?code=example&state='+key,cookies(r));
  };
  assert.equal((await call('/play')).status,503);
  assert.equal((await register()).status,403);
  actor=112210705;
  assert.equal((await register()).status,303);
  assert.notEqual(db.prepare('SELECT secret FROM app').get().secret,'not-a-real-credential');
  assert.equal((await call('/play')).status,401);
  const user=await sign(71),owner=await sign(112210705);
  assert.equal((await call('/play',user)).status,403);
  assert.equal((await submit(user,'/request',71,'https://example.org')).status,403);
  assert.equal((await call('/',user)).headers.get('Referrer-Policy'),'same-origin');
  assert.equal((await submit(user,'/request',71,'null')).status,403);
  assert.equal((await call('/request',user,{method:'POST',headers:{Origin:origin},body:new URLSearchParams({proof:'x'.repeat(3000)})})).status,403);
  assert.equal((await call('/request',user,{method:'POST',headers:{Origin:origin},body:new URLSearchParams({proof:'wrong'})})).status,403);
  assert.equal((await submit(user,'/request')).status,303);
  assert.equal((await submit(user,'/approve',71)).status,403);
  assert.equal((await call('/matrix.json',user)).status,403);
  assert.equal((await submit(owner,'/approve',71)).status,303);
  const testBody="<script>const key='atlas.studio.v3'</script>";
  db.prepare('INSERT INTO releases VALUES(?,?)').run('studio',zlib.gzipSync(testBody).toString('base64'));
  const member=await call('/play',user);assert.equal(member.status,200);
  const html=await member.text();assert.match(html,/atlas.studio.member.71.v3/);assert.match(html,/nonce=/);
  assert.ok(!member.headers.has('Access-Control-Allow-Origin'));
  assert.match(member.headers.get('Cache-Control'),/no-store/);
  assert.equal((await submit(owner,'/revoke',71)).status,303);
  assert.equal((await call('/play',user)).status,401);
  assert.equal((await call('/play',await sign(71))).status,403);
  db.exec('UPDATE sessions SET expires=0');
  assert.equal((await call('/play',owner)).status,401);
  const again=await sign(112210705);
  assert.equal((await submit(again,'/logout')).status,303);assert.equal((await call('/play',again)).status,401);
 }finally{global.fetch=real;db.close()}
});
