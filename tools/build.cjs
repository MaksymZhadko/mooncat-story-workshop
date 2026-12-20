/* Deterministic, idempotent repairs to the retained single-file Creator edition. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),studio=path.join(root,'site/studio/index.html');
let html=fs.readFileSync(studio,'utf8');
function replaceOnce(from,to){if(!html.includes(from))throw Error('Creator repair target changed: '+from.slice(0,90));html=html.replace(from,to);}
if(!html.includes('OSO_ORGANIZER_REPAIRS_V2')){
replaceOnce('function mark(action,detail){dirty=true;',"/* OSO_ORGANIZER_REPAIRS_V2 */\nlet editRevision=0,deviceWrite=false,deviceSeen=false,deviceLease=null;\nfunction mark(action,detail){editRevision++;dirty=true;");
const start=html.indexOf('async function saveDevice(){'),end=html.indexOf('async function loadDevice(){',start);
if(start<0||end<start)throw Error('Creator storage repair targets missing.');
const replacement=`async function saveDevice(){
 if(deviceWrite)throw Error('A device save is already running.');
 C.validateSource(data);const snapshot=C.copy(data),revision=editRevision;deviceWrite=true;let db;
 try{db=await database();const previous=await new Promise((resolve,reject)=>{const r=db.transaction('workspace','readonly').objectStore('workspace').get('current');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
 const before=previous===undefined?null:JSON.stringify(previous);
 if(!deviceSeen&&before!==null){if(!confirm('A Creator device save already exists. Replace it with this workspace? Its previous contents will be exported first. Cancel to use Load device save instead.'))return;download('oso-previous-device-save.json',previous);}
 if(deviceSeen&&before!==deviceLease)throw Error('Another tab changed the Creator device save. Export your work and reload before overwriting.');
 await new Promise((resolve,reject)=>{const tx=db.transaction('workspace','readwrite'),store=tx.objectStore('workspace'),r=store.get('current');let conflict=false;r.onsuccess=()=>{const current=r.result===undefined?null:JSON.stringify(r.result);if(current!==before){conflict=true;tx.abort();return;}store.put(snapshot,'current');};tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error||Error('Device save failed.'));tx.onabort=()=>reject(Error(conflict?'Concurrent Creator save detected. Export and reconcile.':'Device save aborted.'));});
 deviceSeen=true;deviceLease=JSON.stringify(snapshot);dirty=editRevision!==revision;
 $('#storage-status').textContent=dirty?'A snapshot was saved; newer edits still need saving.':'Saved on this device. This Creator save is not encrypted.';
 tell('Creator snapshot saved. Use Command center to encrypt an exported JSON backup.');
 }finally{deviceWrite=false;db?.close();}
}
`;
html=html.slice(0,start)+replacement+html.slice(end);
replaceOnce('async function loadDevice(){const db=await database();',"async function loadDevice(){if(deviceWrite)throw Error('Wait for the current save to finish.');const db=await database();");
replaceOnce('data=imported;dirty=false;render();',"data=imported;deviceSeen=true;deviceLease=JSON.stringify(saved);editRevision++;dirty=false;render();");
replaceOnce("function go(name){view=name;render();window.scrollTo(0,0);}","function go(name){if(!Object.hasOwn(views,name))throw Error('Unknown workshop section.');view=name;if(/^https?:$/.test(location.protocol))history.replaceState(null,'','#'+name);render();window.scrollTo(0,0);}");
replaceOnce("render();\n})();", "const requestedView=location.hash.slice(1)||new URLSearchParams(location.search).get('view');if(Object.hasOwn(views,requestedView))view=requestedView;\nrender();\n})();");
replaceOnce('<div class="tools">','<div class="tools"><a class="button-link" href="../progress/">Command center</a>');
replaceOnce('Private story progress · 10 stories','Command center · Stories, prompts &amp; bot roles');
fs.writeFileSync(studio,html);
}
const home=path.join(root,'site/index.html');let index=fs.readFileSync(home,'utf8');
if(index.includes('Private story progress'))index=index.replace('Private story progress','Command center: projects, prompts &amp; bots');
else if(!index.includes('href="progress/"'))index=index.replace('<div class="actions">','<div class="actions"><a class="button" href="progress/">Command center: projects, prompts &amp; bots</a>');
fs.writeFileSync(home,index);
fs.writeFileSync(path.join(root,'site/.nojekyll'),'');
fs.writeFileSync(path.join(root,'site/release.json'),JSON.stringify({release:'organizer-2.0',commit:process.env.GITHUB_SHA||'local-build',privateDataBundled:false,aiConnected:false,automaticDriveSync:false},null,2)+'\n');
console.log('Organizer navigation, guarded Creator saves and section routing built.');
require('./interface.cjs');
