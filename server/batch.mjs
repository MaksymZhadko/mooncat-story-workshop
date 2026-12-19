// The browser only queues exports that the signed-in member selects.
// Every item is encrypted before persistence and rechecked at upload time.
export function batchArchive(user,call,validate){
 const member='@'+user.login,id=user.id,encoder=new TextEncoder(),decoder=new TextDecoder();
 const key=crypto.subtle.importKey('raw',Uint8Array.from(atob(user.cacheKey),x=>x.charCodeAt(0)),'AES-GCM',false,['encrypt','decrypt']);
 const db=new Promise((ok,bad)=>{
 const r=indexedDB.open('atlas.imports.'+id,1);
 r.onupgradeneeded=()=>r.result.createObjectStore('runs');
 r.onsuccess=()=>ok(r.result);r.onerror=()=>bad(r.error);
 });
 const op=async (name,...args)=>new Promise((ok,bad)=>{db.then(d=>{
 const tx=d.transaction('runs',name==='get'||name==='getAllKeys'?'readonly':'readwrite'),r=tx.objectStore('runs')[name](...args);
 tx.oncomplete=()=>ok(r.result);tx.onabort=()=>bad(tx.error)
 }).catch(bad)});
 let running=false,paused=false,report='Checking this device…',pending=[],profileURL='',done=0;
 const status=text=>{report=text;let out=document.getElementById('oc-status');if(out)out.textContent=text};
 const resume=async()=>{
 if(running||paused||!window.AtlasCloud?.eligible()||!navigator.onLine)return;
 running=true;
 try{
 const keys=await op('getAllKeys');
 if(!keys.length){status('No queued imports on this device.');return}
 const {profile,list}=await call({op:'list'}),known=new Set(list.map(x=>x.url));
 if(!profile)throw Error('Bind the original profile to resume.');
 for(const token of keys){
 if(paused||!window.AtlasCloud.eligible())break;
 const row=await op('get',token);if(!row)continue;
 const data=validate(JSON.parse(decoder.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:row.iv,additionalData:encoder.encode(id+'/'+token)},await key,row.cipher))),profile);
 if(!known.has(data.url)){await call({op:'save',profile:profile.url,data});known.add(data.url);done++}
 await op('delete',token);
 status(done+' uploaded this session · '+(await op('getAllKeys')).length+' remaining');
 }
 if(!paused&&!(await op('getAllKeys')).length){
 if(route==='ooc'&&!document.getElementById('oc-json')?.value&&!pending.length)render();
 toast('Private imports synchronized. Open OOC continuity to review.');
 }
 }catch(e){status('Import queue paused. '+e.message+' Retry to resume.')}
 finally{running=false}
 };
 window.addEventListener('online',resume);
 window.addEventListener('pagehide',()=>{paused=true;pending=[]});
 window.addEventListener('pageshow',()=>{paused=false;resume()});
 let attempts=0;const starter=setInterval(()=>{if(window.AtlasCloud?.eligible()){clearInterval(starter);resume()}else if(++attempts>90)clearInterval(starter)},1000);
 window.atlasBatch=(host,profile,list)=>{
 if(profileURL!==profile.url){pending=[];profileURL=profile.url}
 const box=document.createElement('section');box.className='oc-batch';
 box.innerHTML='<div class="eyebrow">Encrypted queue</div><h2>Import a collection</h2><p>Choose one or more authorized JSON exports. Each run needs its original URL, matching member and profile. This browser resumes queued uploads after sign-in. Stored archives sync across devices.</p><label>Conversation files<input type="file" accept=".json" multiple></label><p role="status"></p><div class="toolbar"><button type="button" class="primary" disabled>Queue verified runs</button><button type="button">Retry uploads</button><button type="button">Example format</button></div><p class="batch-line"></p>';
 host.firstElementChild.after(box);
 const input=box.querySelector('input'),note=box.querySelector('[role=status]'),[add,retry,sample]=box.querySelectorAll('button');
 box.lastChild.id='oc-status';status(report);
 const known=new Set(list.map(x=>x.url));
 sample.onclick=()=>download('ATLAS-run-format.json',JSON.stringify({member,profile:profile.url,runs:[{url:'REPLACE_WITH_ORIGINAL_EPISODE_URL',title:'Story title',messages:[{role:'player',text:'Original turn'},{role:'gm',text:'Original narration'}],memories:[{kind:'Long-term',text:'Original memory'}],progress:'Last confirmed checkpoint'}]},null,2));
 const review=async files=>{
 pending=[];add.disabled=true;let duplicates=0,errors=0;const seen=new Set(known);
 const source=Array.from(files);if(source.reduce((n,f)=>n+f.size,0)>256000000){note.textContent='Select smaller batches under 256 MB.';return}
 for(const f of source){
 try{
 const doc=JSON.parse(await f.text());
 const rows=Array.isArray(doc)?doc:doc.runs||[doc];if(!Array.isArray(rows))throw Error();
 for(const item of rows){
 try{
 if(doc.runs&&(doc.profile&&doc.profile!==profile.url||doc.member&&doc.member!==member))throw Error();
 const d=validate({...item,member:item.member??doc.member,profile:item.profile??doc.profile},profile);
 if(encoder.encode(JSON.stringify(d)).length>7900000)throw Error();
 if(seen.has(d.url)){duplicates++;continue}seen.add(d.url);pending.push(d);
 }catch{errors++}
 }
 }catch{errors++}
 }
 note.textContent=pending.length+' ready · '+duplicates+' existing or repeated · '+errors+' invalid or mismatched. '+(pending.length?'Check the selected account and source before queuing.':'');
 add.disabled=!pending.length;
 };
 input.onchange=()=>review(input.files);
 window.acceptAtlasFiles=review;
 retry.onclick=()=>{paused=false;resume()};
 add.onclick=async()=>{
 if(!window.AtlasCloud.eligible())return;add.disabled=true;input.disabled=true;
 try{
 for(const row of pending){
 const token=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(id+profile.url+row.url)))).join('-');
 const iv=crypto.getRandomValues(new Uint8Array(12)),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode(id+'/'+token)},await key,encoder.encode(JSON.stringify(row)));
 if(!await op('get',token))await op('put',{iv,cipher},token);
 }
 note.textContent='Queued '+pending.length+' runs.';pending=[];input.value='';await resume();
 }catch(e){note.textContent='Could not stage this batch. '+e.message;add.disabled=false}finally{input.disabled=false}
 };
 };
}
