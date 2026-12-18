'use strict';
(function(root){
const SCHEMA='atlas-patch-register-1', TRACK=['Unreviewed','Planned','In progress','Blocked','Ready for test','Verified by operator','Deferred'];
function validString(x,max){return typeof x==='string'&&x.length<=max;}
function parse(raw){
 if(typeof raw!=='string'||raw.length>8e6)throw Error('Patch file is too large');
 const x=JSON.parse(raw,(k,v)=>{if(['__proto__','prototype','constructor'].includes(k))throw Error('Unsafe JSON key');return v;});
 if(!x||x.schema!==SCHEMA||!Array.isArray(x.records)||x.records.length>10000)throw Error('Invalid patch register');
 const seen=new Set();
 for(const r of x.records){
  if(!r||!validString(r.id,250)||!r.id.trim()||seen.has(r.id))throw Error('Invalid or duplicate record ID');seen.add(r.id);
  for(const k of ['category','title','status','version','source','date'])if(!validString(r[k],2000))throw Error('Invalid '+k);
  if(!validString(r.detail,100000))throw Error('Invalid detail');
 }
 const tracking=x.tracking??{};
 if(!tracking||typeof tracking!=='object'||Array.isArray(tracking))throw Error('Invalid workflow');
 for(const [id,t] of Object.entries(tracking))if(!seen.has(id)||!t||!TRACK.includes(t.status)||!validString(t.note,5000)||!validString(t.updated,100))throw Error('Invalid workflow record');
 return {schema:SCHEMA,records:x.records,tracking};
}
function filter(records,tracking,f){
 const q=(f.query||'').trim().toLowerCase();
 return records.filter(r=>(!f.category||r.category===f.category)&&(!f.version||r.version===f.version)&&(!f.status||r.status===f.status)&&(!f.workflow||(tracking[r.id]?.status||TRACK[0])===f.workflow)&&(!q||[r.id,r.title,r.detail,r.source,r.version,r.status,r.category,tracking[r.id]?.note,JSON.stringify(r.raw??'')].join(' ').toLowerCase().includes(q)));
}
const core={SCHEMA,TRACK,parse,filter};
if(typeof module!=='undefined'&&module.exports){module.exports=core;return;}
root.AtlasPatchCore=core;
const PK='atlas.studio.patch.v1';
const getBase=()=>{const embedded=JSON.parse(document.getElementById('patch-data').textContent);return embedded?parse(JSON.stringify(embedded)):{schema:SCHEMA,records:root.AtlasReleases,tracking:{}};};
let data=getBase(), stored=null, warning='', filters={query:'',category:'',version:'',status:'',workflow:''},page=0;
try{stored=localStorage.getItem(PK);if(stored){data=parse(stored);const known=new Set(data.records.map(x=>x.id));data.records.unshift(...root.AtlasReleases.filter(x=>!known.has(x.id)));}}catch(e){warning='Patch storage could not be read: '+e.message;}
function save(next){
 try{
  if(localStorage.getItem(PK)!==stored)throw Error('Patch register changed in another tab; export this view and reload before writing.');
  const raw=JSON.stringify(next),validated=parse(raw);localStorage.setItem(PK,raw);stored=raw;data=validated;warning='';return true;
 }catch(e){warning='Patch changes not saved: '+e.message;toast(warning);return false;}
}
function table(){
 const el=$('patch-results');if(!el)return;
 const rs=filter(data.records,data.tracking,filters),pages=Math.max(1,Math.ceil(rs.length/20));page=Math.max(0,Math.min(page,pages-1));
 el.innerHTML='<div class="toolbar"><b>'+rs.length+' / '+data.records.length+' records</b><span class="push"></span><button type="button" data-patch="prev" '+(page===0?'disabled':'')+'>Previous</button><span>Page '+(page+1)+' of '+pages+'</span><button type="button" data-patch="next" '+(page+1>=pages?'disabled':'')+'>Next</button></div>'+
 (rs.slice(page*20,page*20+20).map(r=>{const t=data.tracking[r.id];return '<article class="card patch-row"><div class="split"><span class="pill">'+esc(r.category)+' · '+esc(r.version)+'</span><small>'+esc(r.date||'Date not recorded')+'</small></div><h3>'+esc(r.id)+' — '+esc(r.title)+'</h3><div class="patch-meta"><span>Source status: <b>'+esc(r.status)+'</b></span><span>Workflow: <b>'+esc(t?.status||TRACK[0])+'</b></span></div><p class="patch-detail">'+esc(r.detail||'See original record.')+'</p><small>Evidence: '+esc(r.source)+'</small>'+(t?.note?'<p class="patch-detail">Operator note: '+esc(t.note)+'</p>':'')+'<div class="toolbar"><button data-patch="edit" data-id="'+esc(r.id)+'">Update workflow</button><button data-patch="copy" data-id="'+esc(r.id)+'">Copy record</button></div>'+(r.raw?'<details><summary>Original record</summary><pre>'+esc(JSON.stringify(r.raw,null,2))+'</pre></details>':'')+'</article>';}).join('')||'<div class="empty">No matching records.</div>');
}
function options(values,current,all){return '<option value="">'+all+'</option>'+[...new Set(values)].sort().map(v=>'<option value="'+esc(v)+'" '+(current===v?'selected':'')+'>'+esc(v)+'</option>').join('');}
root.patchView=function(){
 const total=data.records.length, releases=data.records.filter(r=>r.category==='Release').length, verified=Object.values(data.tracking).filter(t=>t.status==='Verified by operator').length;
 return '<div class="eyebrow">Development & quality</div><h1>Patch notes & punch list</h1><p class="muted">Historical evidence, release history and your own work queue. No record is a campaign save, and an operator status does not prove a historical repair.</p><div class="grid three patch-stats"><div class="card"><small>Records</small><h2>'+total+'</h2></div><div class="card"><small>Release entries</small><h2>'+releases+'</h2></div><div class="card"><small>Operator verified</small><h2>'+verified+'</h2></div></div><div class="toolbar"><button class="primary" data-patch="add">+ Punch item</button><button data-patch="import">Import private register / backup</button><button data-patch="export">Export full register</button><button data-patch="export-filtered">Export matching CSV</button><input id="patch-file" type="file" accept=".json,application/json" hidden></div>'+(warning?'<div class="notice">'+esc(warning)+'</div>':'')+'<div class="card patch-filters"><label>Search<input id="patch-query" placeholder="ID, title, evidence, note..." value="'+esc(filters.query)+'"></label><div class="form-grid"><label>Category<select id="patch-category">'+options(data.records.map(r=>r.category),filters.category,'All categories')+'</select></label><label>Version<select id="patch-version">'+options(data.records.map(r=>r.version),filters.version,'All versions')+'</select></label><label>Original status<select id="patch-status">'+options(data.records.map(r=>r.status),filters.status,'All statuses')+'</select></label><label>My workflow<select id="patch-workflow">'+options(TRACK,filters.workflow,'All workflow states')+'</select></label></div><button data-patch="clear">Reset filters</button></div><div id="patch-results"></div>';
};
root.renderPatchResults=table;
function edit(id){const r=data.records.find(x=>x.id===id),t=data.tracking[id];if(!r)return;openDialog('Update workflow', '<form id="patch-edit-form"><p class="muted">'+esc(r.id+' · '+r.title)+'</p><p>Original status: '+esc(r.status)+'</p><label>Operator status<select name="status">'+TRACK.map(v=>'<option '+((t?.status||TRACK[0])===v?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label><label>Review notes / evidence<textarea name="note" maxlength="5000">'+esc(t?.note||'')+'</textarea></label><input type="hidden" name="id" value="'+esc(id)+'"><button type="submit" class="primary">Save workflow</button></form>');}
function add(){openDialog('New punch item','<form id="patch-add-form"><label>Title<input name="title" required maxlength="180"></label><label>What needs to change?<textarea name="detail" required maxlength="5000"></textarea></label><label>Version or target<input name="version" maxlength="100" placeholder="Unscheduled"></label><label>Source / evidence<input name="source" required maxlength="500" placeholder="User proposal or test reference"></label><button type="submit" class="primary">Add to backlog</button></form>');}
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-patch]');if(!el)return;
 try{switch(el.dataset.patch){
 case 'prev':page--;table();break;case 'next':page++;table();break;
 case 'edit':edit(el.dataset.id);break;case 'add':add();break;
 case 'clear':filters={query:'',category:'',version:'',status:'',workflow:''};page=0;render();break;
 case 'copy':await copy(JSON.stringify(data.records.find(r=>r.id===el.dataset.id),null,2));break;
 case 'import':$('patch-file').click();break;
 case 'export':download('ATLAS_Patch_Backup.json',JSON.stringify(data,null,2));break;
 case 'export-filtered':{
 const csv=v=>'"'+String(v??'').replace(/^([=+\-@\t\r\n])/,"'$1").replace(/"/g,'""')+'"';
 const keys=['id','category','title','version','date','status','detail','source','workflow','operator_note'];
 const lines=[keys.join(','),...filter(data.records,data.tracking,filters).map(r=>keys.map(k=>csv(k==='workflow'?data.tracking[r.id]?.status||TRACK[0]:k==='operator_note'?data.tracking[r.id]?.note:r[k])).join(','))];
 download('ATLAS_Patch_Filtered.csv',lines.join('\r\n'),'text/csv');break;
 }} }catch(err){toast(err.message);}
});
document.addEventListener('submit',e=>{
 if(!['patch-edit-form','patch-add-form'].includes(e.target.id)||!e.target.reportValidity())return;
 const d=Object.fromEntries(new FormData(e.target)),next=structuredClone(data);
 if(e.target.id==='patch-edit-form'){if(!next.records.some(r=>r.id===d.id))return;next.tracking[d.id]={status:d.status,note:d.note,updated:new Date().toISOString()};}
 else {if(!d.title.trim()||!d.detail.trim()||!d.source.trim()){toast('Title, detail and evidence are required');return;}next.records.unshift({id:C.ident('PUNCH'),category:'Custom punch item',title:d.title,detail:d.detail,status:'User proposal',version:d.version||'Unscheduled',source:d.source,date:new Date().toISOString()});}
 if(save(next)){closeDialog();render();toast('Patch workflow saved separately from campaigns.');}
});
document.addEventListener('input',e=>{if(e.target.id==='patch-query'){filters.query=e.target.value;page=0;table();}});
document.addEventListener('change',async e=>{
 const id=e.target.id;
 if(['patch-category','patch-version','patch-status','patch-workflow'].includes(id)){filters[id.slice(6)]=e.target.value;page=0;table();}
 if(id==='patch-file'&&e.target.files[0]){try{
 const file=e.target.files[0];if(file.size>8e6)throw Error('Patch file exceeds 8 MB');
 const next=parse(await file.text()), map=new Map(data.records.map(r=>[r.id,r]));
 for(const r of next.records){const old=map.get(r.id);if(old&&JSON.stringify(old)!==JSON.stringify(r))throw Error('Conflicting source record '+r.id+'; export and reconcile manually.');map.set(r.id,r);}
 if(!confirm('Merge '+next.records.length+' patch records? Existing evidence stays unchanged; workflow conflicts retain the current local status.'))return;
 const merged={schema:SCHEMA,records:[...map.values()],tracking:{...next.tracking,...data.tracking}};
 if(save(merged)){page=0;render();toast('Patch register imported. No campaign changed.');}
 }catch(err){toast('Patch import rejected: '+err.message);}finally{e.target.value='';}}
});
})(typeof globalThis!=='undefined'?globalThis:this);
