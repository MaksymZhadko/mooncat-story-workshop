/* Member-only persistence. Public Pages and downloaded copies never send campaigns. */
(function(){
'use strict';
const bootstrap=document.getElementById('atlas-account');
if(!bootstrap||location.origin!=='https://atlas-crossroads.diperegames.workers.dev')return;
const account=JSON.parse(bootstrap.textContent);
bootstrap.remove();
if(!Number.isSafeInteger(account.id)||account.id<1||!account.proof||!account.cacheKey||KEY!=="atlas.studio.member."+account.id+".v3")throw Error('Missing member session');
const cipher=AtlasReplica.encryptedCache(account),tabID=crypto.randomUUID();
delete account.cacheKey;
let database,model,queueLocal=Promise.resolve(),job,localWrites=0,timer,locked=false,ready=false;
let mode='Loading saves…',lastError='',notice='',nextRun=false,lastSuccess=0,cacheError='',deferred=false;
let beganEditing=false,needsRender=false,channel;
const eligible=()=>!locked&&ready;
const currentStatus=()=>localWrites?'Saving on device…':lastError||(cacheError?mode+' · '+cacheError:mode);
function paint(){
 const label=currentStatus(),el=$('storage-status');
 if(el){el.textContent=label;el.title='@'+account.login+' · '+label;el.classList.toggle('cloud-error',!!(lastError||cacheError))}
 for(const node of document.querySelectorAll('[data-cloud-status]')){node.textContent=label;node.classList.toggle('cloud-error',!!(lastError||cacheError))}
 for(const node of document.querySelectorAll('[data-cloud-notice]')){node.textContent=notice;node.hidden=!notice}
 for(const node of document.querySelectorAll('[data-cloud-sync]'))node.disabled=!!job||!eligible();
}
function controls(){
 return '<section class="cloud-box"><div><b>GitHub · @'+esc(account.login)+'</b><div data-cloud-status role="status">'+esc(currentStatus())+'</div></div><button type="button" data-cloud-sync>Sync now</button><a href="/">Account</a><div data-cloud-notice class="cloud-alert" '+(notice?'':'hidden')+'>'+esc(notice)+'</div></section>';
}
function row(id){
 const m=model?.tracks.get(id);
 return !m?'':m.dirty?'<small>Cloud save pending</small>':'<small>Cloud revision '+m.base+' · '+esc(new Date(m.updated).toLocaleString())+'</small>';
}
function openCache(){
 return new Promise((yes,no)=>{
  const r=indexedDB.open('atlas.campaign.cache.1.'+account.id,1);
  r.onupgradeneeded=()=>r.result.createObjectStore('records',{keyPath:'k'});
  r.onsuccess=()=>yes(r.result);r.onerror=r.onblocked=()=>no(Error('Device storage unavailable'));
 });
}
function transact(mode,fn){
 return new Promise((yes,no)=>{
  const t=database.transaction('records',mode),s=t.objectStore('records');
  const op=fn(s);
  t.oncomplete=()=>yes(op?.result);t.onabort=()=>no(t.error||Error('Device write failed'));
 });
}
function persist(data,old){
 if(!database)return;
 const record=structuredClone(data),id=record.campaign.id;
 // A tab writes its own pending copy. Acknowledgements retire only an exact draft.
 const draft='pending/'+tabID+'/'+id;
 const key=record.dirty?draft:'saved/'+id;
 const stale=old.slice();
 localWrites++;
 queueLocal=queueLocal.then(async()=>{
  const packed=await cipher.pack(key,record);
  packed.version=record.base;
  await transact('readwrite',store=>{
   if(record.dirty)store.put(packed);
   else{
    const prior=store.get(key);
    prior.onsuccess=()=>{if(!prior.result||prior.result.version<=record.base)store.put(packed)};
    store.delete(draft);
   }
   for(const entry of stale){
    if(!entry.k.startsWith('pending/')||entry.k===key)continue;
    const prev=store.get(entry.k);
    prev.onsuccess=()=>{if(prev.result?.tag===entry.tag)store.delete(entry.k)};
   }
  });
 }).catch(()=>{cacheError='Device save failed'}).finally(()=>{localWrites--;paint()});
}
function lock(){
 if(locked)return;
 locked=true;window.AtlasBridge?.reset();clearTimeout(timer);clearTimeout(toastTimer);
 state.campaigns.length=0;state.selected=null;queue=[];model?.tracks.clear();window.AtlasWikiUI?.reset();window.AtlasSandbox?.reset();window.AtlasLibraryUI?.reset();window.AtlasWorldUI?.reset();window.AtlasUI?.views.social?.reset();window.AtlasUI?.drafts.clear();
 // Remove rendered data immediately on session change, including any open dialog.
 document.body.replaceChildren();
 const node=document.createElement('main');
 node.innerHTML='<h1>Sign in again</h1><p>This member session ended or changed. Open the same GitHub account to resume pending saves.</p><a href="/">Return to GitHub sign-in</a>';
 document.body.append(node);
}
async function request(op,body){
 if(locked)throw Error('Session ended');
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),30000);
 try{
  const json=JSON.stringify(body);
  const response=await fetch('/api/saves/'+op,{method:'POST',credentials:'same-origin',redirect:'error',referrerPolicy:'same-origin',cache:'no-store',
   headers:{'Content-Type':'application/json','X-Atlas-Proof':account.proof},body:json,signal:ctrl.signal,
   keepalive:op==='write'&&json.length<14000});
  if([401,403].includes(response.status)){lock();throw Error('Sign in again')}
  if(!response.ok){
   const msg=({400:'Save format rejected. Export a backup.',409:'Another device saved first.',413:'Campaign exceeds the 8 MiB upload limit. Export it.',422:'100 cloud campaigns reached. Export this workspace.'})[response.status];
   throw Object.assign(Error(msg||'Cloud unavailable. Retrying.'),{status:response.status});
  }
  const value=await response.json();
  if(locked)throw Error('Session ended');
  return value;
 }finally{clearTimeout(timeout)}
}
function schedule(ms){
 clearTimeout(timer);
 if(eligible())timer=setTimeout(()=>sync(),ms);
}
function editing(){
 return !!$('dialog')?.open||!!$('message-text')?.value||beganEditing||
  !!document.activeElement?.closest('#main input,#main textarea,#main select');
}
function refresh(id){
 if(locked)return;
 if(state.selected===id)queue=[];
 if(['lab','patches','discover','sources','access'].includes(route))return;
 if(editing()){needsRender=true;return}
 render();
}
function announce(s){notice=s;toast(s);paint()}
async function cycle(){
 if(!eligible())return;
 lastError='';mode='Syncing…';deferred=false;paint();
 try{
  await model.sync();
  if(locked)return;
  lastSuccess=Date.now();
  const n=model.pending();
  mode=deferred?'Cloud update waiting · finish editing':n?n+' pending':'Synced · '+new Date(lastSuccess).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
  if(route==='library'&&!editing()&&!document.querySelector('#main input:focus')&&needsRender){needsRender=false;render()}
 }catch(e){
  if(locked)return;
  lastError=e.status?e.message:navigator.onLine?'Cloud unavailable · retrying':'Offline · waiting to sync';
  if(model.pending())lastError+=cacheError?' · export a backup':' · saved locally';
 }
}
function sync(){
 if(!eligible())return;
 if(job){nextRun=true;return job}
 clearTimeout(timer);
 job=cycle().finally(()=>{
  job=null;
  if(locked)return;
  if(route==='library'&&!editing())for(const el of document.querySelectorAll('[data-cloud-row]'))el.innerHTML=row(el.dataset.cloudRow);
  paint();
  const retry=nextRun||(!lastError&&!deferred&&model.pending());
  nextRun=false;
  schedule(retry?400:lastError?15000:document.hidden?120000:45000);
 });
 paint();return job;
}
function changed(old){
 if(!eligible())throw Error('Wait for your member saves to load.');
 model.changed(old);
 if(model.pending()){
  mode=navigator.onLine?'Changes pending':'Offline · waiting to sync';lastError='';
  schedule(400);
 }
 paint();
}
async function start(){
 const records=[];
 try{
  database=await openCache();
  const rows=await transact('readonly',s=>s.getAll());
  for(const row of rows)records.push({...await cipher.unpack(row),key:{k:row.k,tag:row.tag}});
 }catch{
  cacheError='Device cache unavailable';
  if(database){database.close();database=null}
 }
 model=AtlasReplica.replica({state,save:persist,request,refresh,announce,upgrade:c=>window.AtlasWorldAtlas.fill(c),defer(id){
  if(state.selected===id&&editing()){deferred=true;return true}return false;
 }});
 let legacy;
 try{
  legacy=localStorage.getItem(KEY);
  if(legacy){
   const prior=C.parseBackup(legacy);
   for(const c of prior.campaigns)records.push({campaign:c,base:0,dirty:true,updated:0});
  }
 }catch{legacy=null;notice='Previous device backup could not be read. It was left unchanged.'}
 model.hydrate(records);
 if(legacy&&database&&!cacheError){
  for(const c of state.campaigns){
   const m=model.tracks.get(c.id);
   if(m.dirty)persist({campaign:c,base:m.base,updated:m.updated,dirty:true},m.old);
  }
  await queueLocal;
  try{if(!cacheError&&localStorage.getItem(KEY)===legacy)localStorage.removeItem(KEY)}catch{}
 }
 if(locked)return;
 $('edition-label').textContent='@'+account.login;
 ready=true;render();sync();
}
try{
 channel=new BroadcastChannel('atlas-access');
 channel.onmessage=e=>{if(e.data!==account.tag)lock()};
}catch{}
window.addEventListener('online',()=>sync());
window.addEventListener('focus',()=>{if(Date.now()-lastSuccess>2500)sync()});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
window.addEventListener('pagehide',()=>{if(model?.pending())sync()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden||model?.pending())sync()});
window.addEventListener('beforeunload',e=>{if(!locked&&(localWrites||(cacheError&&model?.pending()))){e.preventDefault();e.returnValue=''}});
document.addEventListener('click',e=>{if(e.target.closest('[data-cloud-sync]'))sync()});
document.addEventListener('input',e=>{
 if(!eligible()||!e.target.closest('#main'))return;
 if(e.target.matches('#notes-form textarea')){
  const b=branch();if(!b||b.notes===e.target.value)return;
  b.notes=e.target.value;b.revision++;state.revision++;
  model.mark(campaign());mode=navigator.onLine?'Changes pending':'Offline · waiting to sync';lastError='';schedule(400);paint();
 }else if(e.target.closest('#main form')&&!e.target.closest('#lx'))beganEditing=true;
});
document.addEventListener('focusout',()=>setTimeout(()=>{
 if(eligible()&&!editing()&&(deferred||needsRender)){if(needsRender){needsRender=false;render()}schedule(500)}
},200));
window.AtlasCloud={controls,changed,row,paint,start,eligible,sync,rendered(){beganEditing=false;paint()},login:account.login};
})();
