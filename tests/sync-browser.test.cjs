'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),cp=require('node:child_process');
const http=require('node:http'),zlib=require('node:zlib'),{createHash}=require('node:crypto');
const C=require('../site/atlas/core.js'),bundle=require('../tools/build-member.cjs');
const chrome=process.env.CHROME_BIN||['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'].find(file=>fs.existsSync(file)&&cp.spawnSync(file,['--version']).status===0);
const origin='https://atlas-crossroads.diperegames.workers.dev';
const seed=C.createCampaign({title:'Legacy campaign',age:23}),branch=C.createBranch('Main');
seed.reference='Test reference';
const W=require('../site/atlas/world-rules.js');
W.save(branch,'myth',W.defaults('myth'),'Fixture');
branch.sandboxes=[{code:'studio',pools:Object.fromEntries(C.resources.map(k=>[k,{...W.defaults('unit'),unit:'EU'}]))}];
seed.activeBranch=branch.id;seed.branches=[branch];
const E=require('../site/atlas/engine.js'),L=require('../site/atlas/world-turns.js');
W.save(branch,'herb',W.defaults('herb'),'Fixture');
const oldGame=E.start({place:'Inn',source:'Fixture',faction:'Guard',hp:30,maxHp:30,stamina:99,gold:5,xp:0,minute:500,months:12,days:30});
const act={type:'wait',minutes:1440},result=E.resolve(oldGame,act);
branch.game=result.game;
const event={id:C.ident('EVT'),text:result.text,source:'Fixture',status:'confirmed',at:new Date().toISOString(),engine:{type:act.type,action:act,turn:1,minutes:result.minutes,xp:0,date:E.date(result.game)}};
branch.events.push(event);L.advance(branch,oldGame,event,result.facts);
const Social=require('../site/atlas/social.js');
Social.add(branch,Social.person(Social.presets[7],'Fixture NPC'));
const wiki=require('../site/atlas/wiki.js');
branch.wikiPins=[{id:'survival-02',setting:4,note:'Fixture expedition',values:wiki.initial(wiki.get('survival-02'),4)}];
const initial={...C.blank(),selected:seed.id,campaigns:[seed]};
test('Member build contains no account credentials or offline backup',()=>{
 const html=bundle({A:['</script>']});
 assert.match(html,/window.AtlasCloud=/);assert.match(html,/data-cloud-sync/);
 assert.ok(!html.includes('id="atlas-account"')&&!html.includes(seed.id));
 assert.ok(html.includes('\\u003c/script>'));
 assert.match(html,/id="workbook-data" type="application\/json">null/);
});
async function exercise(step){
 const wait=async(fn,message)=>{
  for(let i=0;i<250;i++){if(fn())return;await new Promise(r=>setTimeout(r,40))}
  throw Error(message+' / '+document.getElementById('storage-status')?.textContent);
 };
 const done=message=>fetch('/finished',{method:'POST',body:message});
 const check=(v,message)=>{if(!v)throw Error(message)};
 const status=()=>document.getElementById('storage-status')?.textContent||'';
 const items=()=>AtlasApp.getState().campaigns;
 const jump=p=>location.replace(p+'#library');
 try{
  await wait(()=>status().startsWith('Synced'),'initial sync');
  check(document.querySelector('[data-cloud-sync]'),'missing manual sync');
  if(step==='/switch'){
   check(items().length===0&&!document.body.innerText.includes('Legacy campaign')&&!document.body.innerText.includes('Fixture NPC'),'shared profile exposed other account');
   check(document.querySelector('.cloud-box').textContent.includes('@fixture72'),'account name');
   return done('switch');
  }
  check(items().length===1&&items()[0].title==='Legacy campaign','unexpected account data');
  check(localStorage.getItem('atlas.studio.member.71.v3')===null,'legacy member data retained');
  check(items()[0].branches[0].wikiPins[0].note==='Fixture expedition','Wiki pin dropped during sync');
  check(items()[0].branches[0].social.people[0].name==='Fixture NPC'&&items()[0].branches[0].social.people[0].mood.anger===35,'NPC lost in migration or sync');
  check(items()[0].branches[0].codex[0].kind==='myth'&&items()[0].branches[0].sandboxes[0].pools.spirit.opening===90,'world records dropped in sync');
  check(items()[0].branches[0].codex[1].live.stats.stockLeft===34&&items()[0].branches[0].events.at(-1).world.checked===2,'live world receipt lost in cloud');
  const library=items()[0].branches[0].codex;
  check(library.length===8&&library.find(r=>r.kind==='beast').source.includes('ref-HW01'),'member auto-fill or demo collision');
  check(library[0].source==='Fixture'&&library[1].source==='Fixture','overwrote reviewed cards');
  if(step==='/old'){
   check(localStorage.getItem('atlas.studio.v3')==='guest','guest key changed');
   check(localStorage.getItem('atlas.studio.member.72.v3')===null,'other key changed');
   document.querySelector('[data-action="go"][data-id="memories"]').click();
   const input=document.querySelector('#notes-form textarea');
   input.focus();input.value='First note';input.dispatchEvent(new Event('input',{bubbles:true}));
   await wait(()=>status().startsWith('Synced'),'auto-save without submit');
   const network=window.fetch;
   window.fetch=(url,...options)=>url.startsWith('/api/saves/')?Promise.reject(Error('offline')):network(url,...options);
   input.value='Edited while offline';input.dispatchEvent(new Event('input',{bubbles:true}));
   await wait(()=>status().includes('saved locally'),'pending offline');
   return jump('/replay');
  }
  check(items()[0].branches[0].notes==='Edited while offline','pending changes missing');
  if(step==='/replay')return jump('/switch');
  check(localStorage.getItem('atlas.studio.v3')===null,'device profile reused');
  document.querySelector('#nav [data-id="energy"]').click();
  document.querySelector('[data-section="pools"]').click();
  const pickPool=id=>{
   const el=document.querySelector('#pool-story');el.value=id;el.dispatchEvent(new Event('change',{bubbles:true}));
   check(document.querySelector('#pool-story').value===id,'pool selection '+id);
  };
  pickPool('HW01');check(document.querySelector('#pool-opening').value!=='','demo balance missing');
  pickPool('ref-HW01');check(document.querySelector('#pool-opening').value==='','book leaked demo balance');
  document.querySelector('#nav [data-id="library"]').click();
  check(document.querySelector('[data-cloud-row]').textContent.includes('revision 3'),'cloud revision mismatch');
  document.querySelector('[data-action="select"]').click();
  check(document.querySelector('#message-text'),'could not resume');
  const c=new BroadcastChannel('atlas-access');c.postMessage('');c.close();
  await wait(()=>document.body.innerText.includes('Sign in again'),'old session stayed visible');
  check(items().length===0&&!document.body.innerText.includes('Legacy campaign')&&!document.body.innerText.includes('Fixture NPC'),'old session in memory');
  return done('fresh');
 }catch(e){await done('FAIL '+e.message)}
}
test('Two browser profiles, a member migration, offline recovery, shared device and logout',{skip:!chrome&&'Install Chrome or set CHROME_BIN',timeout:115000},async()=>{
 const {db,saves,env}=require('./worker-fixture.cjs')(),worker=(await import('../server/worker.mjs')).default;
 const work=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-cloud-'));
 let finish,serverURL;
 const serve=async(req,res)=>{
  const payload=[];for await(const chunk of req)payload.push(chunk);
  const body=Buffer.concat(payload);
  if(req.url==='/finished'){res.end('ok');return finish(body.toString())}
  const page=['/old','/replay','/switch','/fresh'].includes(req.url);
  if(!page&&!req.url.startsWith('/api/saves/')){res.writeHead(404).end();return}
  const token=page?(req.url==='/switch'?'72':req.url==='/fresh'?'73':'71'):req.headers.cookie?.match(/fixture=(\d+)/)?.[1];
  if(!page)assert.equal(req.headers.origin,serverURL);
  const response=await worker.fetch(new Request(origin+(page?'/play':req.url),{
   method:req.method,headers:{Cookie:'__Host-atlas-session='+token,Origin:origin,'Content-Type':req.headers['content-type']||'','X-Atlas-Proof':req.headers['x-atlas-proof']||''},
   body:page?undefined:body}),env);
  let content=await response.text();const headers=Object.fromEntries(response.headers);
  if(page){
   const nonce=content.match(/<script nonce="([^"]+)"/)[1];
   const before=req.url==='/old'?'<script nonce="'+nonce+'">localStorage.setItem("atlas.studio.v3","guest");localStorage.setItem("atlas.studio.member.71.v3",'+JSON.stringify(JSON.stringify(initial))+');</script>':'';
   content=content.replaceAll(origin,serverURL).replace('<body>','<body>'+before).replace('</body>',()=>'<script nonce="'+nonce+'">('+exercise.toString()+')('+JSON.stringify(req.url)+')</script></body>');
   headers['set-cookie']='fixture='+token+'; Path=/; HttpOnly; SameSite=Lax';
  }
  res.writeHead(response.status,headers);res.end(content);
 };
 const server=http.createServer((req,res)=>serve(req,res).catch(err=>{res.writeHead(500).end();finish('FAIL '+err.message)}));
 const visit=async(p,expected)=>{
  let child,timer,errors='';
  try{
   const out=await new Promise((resolve,reject)=>{
    finish=resolve;timer=setTimeout(()=>reject(Error('Browser timeout '+errors.slice(-500))),50000);
    child=cp.spawn(chrome,['--headless','--disable-gpu','--disable-background-networking','--no-first-run','--window-size=390,900','--user-data-dir='+path.join(work,expected),serverURL+p+'#library'],{stdio:['ignore','ignore','pipe']});
    child.stderr.on('data',x=>errors+=x);
    child.on('error',reject);child.on('exit',()=>reject(Error('Browser closed '+errors.slice(-500))));
   });
   assert.equal(out,expected);
  }finally{clearTimeout(timer);if(child&&child.exitCode===null&&child.pid){const exited=new Promise(r=>child.once('close',r));child.kill();await exited}}
 };
 try{
  db.exec("INSERT INTO app VALUES(1,'fixture','unused')");
  const mock={'World Index':[['Fixture'],['Practice'],['ID','Type','Genre','Title','Links','Notes'],['HW01','A','Horror','Test reference','—','Example']].map(r=>r.map(v=>({v,f:''})))};
  db.prepare('INSERT INTO releases VALUES(?,?)').run('studio312',zlib.gzipSync(bundle(mock)).toString('base64'));
  for(const id of [71,72])db.prepare('INSERT INTO members VALUES(?,?,?,?)').run(id,'fixture'+id,'approved',0);
  for(const token of ['71','72','73'])db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(createHash('sha256').update(token).digest('base64url'),token==='72'?72:71,Math.floor(Date.now()/1000)+3600);
  await new Promise(r=>server.listen(0,'127.0.0.1',r));serverURL='http://127.0.0.1:'+server.address().port;
  await visit('/old','switch');await visit('/fresh','fresh');
  assert.equal(saves.prepare('SELECT count(*) AS n FROM campaign_heads').get().n,1);
 }finally{
  server.close();server.closeAllConnections();db.close();saves.close();
  // Chrome can still finish writing a profile in a helper process after the main process exits.
  for(let attempt=1;;attempt++){
   try{await fs.promises.rm(work,{recursive:true,force:true,maxRetries:3,retryDelay:150});break}
   catch(e){
    if(attempt>=5||!['ENOTEMPTY','EBUSY','EPERM'].includes(e.code))throw e;
    await new Promise(r=>setTimeout(r,attempt*200));
   }
  }
 }
});
