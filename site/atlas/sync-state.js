/* Replication rules shared by the browser and the integration tests. */
(function(root){
'use strict';
const Core=typeof module!=='undefined'?require('./core.js'):root.AtlasCore;
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function check(c){
 Core.validateState({...Core.blank(),campaigns:[c]});
 return c;
}
function conflictCopy(c){
 const id=Core.ident('CMP'),suffix=' (conflict '+id.slice(-6)+')';
 return {...c,id,title:c.title.slice(0,120-suffix.length)+suffix,
  source:('Separate copy of '+c.id+' after simultaneous edits. '+c.source).slice(0,2000)};
}
function encryptedCache(account){
 const enc=new TextEncoder();
 const key=crypto.subtle.importKey('raw',Uint8Array.from(atob(account.cacheKey),x=>x.charCodeAt(0)),'AES-GCM',false,['encrypt','decrypt']);
 const context=(k,iv)=>({name:'AES-GCM',iv,additionalData:enc.encode('ATLAS/browser/'+account.id+'/'+k)});
 return {
  async pack(k,data){
   const iv=crypto.getRandomValues(new Uint8Array(12));
   const body=await crypto.subtle.encrypt(context(k,iv),await key,enc.encode(JSON.stringify(data)));
   return {k,iv,body,tag:crypto.randomUUID()};
  },
  async unpack(row){
   const data=await crypto.subtle.decrypt(context(row.k,row.iv),await key,row.body);
   return JSON.parse(new TextDecoder().decode(data),(k,v)=>{if(['prototype','constructor','__proto__'].includes(k))throw Error('Unsafe key');return v});
  }
 };
}
function replica(opts){
 const {state,save,request,announce,upgrade=()=>0}=opts;
 const tracks=new Map();
 const find=id=>state.campaigns.find(c=>c.id===id);
 const put=c=>{
  check(c);
  const i=state.campaigns.findIndex(x=>x.id===c.id);
  if(i<0){
   if(state.campaigns.length>=100)throw Error('Campaign limit reached. Export your local workspace before continuing.');
   state.campaigns.push(c);
  }else state.campaigns[i]=c;
  if(!state.selected)state.selected=c.id;
 };
 const retain=(c,base,updated,dirty,old=[])=>{
  const m={base,updated,dirty,old};
  tracks.set(c.id,m);
  return m;
 };
 const record=(c,m)=>save({campaign:c,base:m.base,updated:m.updated,dirty:m.dirty},m.old);
 function mark(c){
  const prev=tracks.get(c.id);
  const m=retain(c,prev?.base||0,Date.now(),true,prev?.old);
  record(c,m);
 }
 function changed(prior){
  const originals=new Map(prior.campaigns.map(c=>[c.id,c]));
  for(const c of state.campaigns)if(!equal(c,originals.get(c.id)))mark(c);
 }
 function hydrate(records){
  // Clean cache is a convenience. Unacknowledged local changes always take precedence.
  const sorted=records.slice().sort((a,b)=>Number(a.dirty)-Number(b.dirty)||b.updated-a.updated);
  for(const row of sorted){
   const c=check(row.campaign),prior=tracks.get(c.id),keys=row.key?[row.key]:[];
   if(!Number.isSafeInteger(row.base)||row.base<0||!Number.isFinite(row.updated))throw Error('Invalid cached revision');
   if(!prior){put(c);retain(c,row.base,row.updated,row.dirty,keys);continue}
   if(!row.dirty)continue;
   if(equal(c,find(c.id))){
    // Re-check an interrupted upload even if another tab has already seen its value.
    retain(c,Math.max(prior.base,row.base),row.updated,true,[...prior.old,...keys]);continue;
   }
   if(prior.dirty){
    const copy=conflictCopy(c);put(copy);
    const m=retain(copy,0,row.updated,true,keys);record(copy,m);
    announce('Recovered separate edits as '+copy.title);
   }else{put(c);retain(c,row.base,row.updated,true,keys)}
  }
  // Fill after deduplication. Clean upgrades are reproducible, so don't journal them
  // as user edits while offline. A newer remote checkpoint can safely supersede them.
  for(const c of state.campaigns){
   const m=tracks.get(c.id);
   if(upgrade(c)){
    check(c);
    if(!m.dirty){m.fillOnly=true;m.dirty=true}
    else record(c,m);
   }
  }
  state.selected=[...tracks].sort((a,b)=>b[1].updated-a[1].updated)[0]?.[0]||null;
 }
 function apply(remote){
  const c=check(remote.campaign),id=c.id,m=tracks.get(id),prev=find(id);
  if(m&&remote.revision<m.base)return;
  const filled=!!upgrade(c);
  if(prev&&m.dirty&&!m.fillOnly&&!equal(prev,c)){
   const copy=conflictCopy(prev);put(copy);
   const other=retain(copy,0,Date.now(),true,m.old);
   record(copy,other);
   if(state.selected===id)state.selected=copy.id;
   announce('Both edits kept. This device’s version is '+copy.title+'.');
  }
  const refresh=!equal(prev,c);
  put(c);
  const next=retain(c,remote.revision,remote.updated,filled,m?.old);
  if(filled)next.fillOnly=true;
  else record(c,next);
  if(refresh){state.revision++;opts.refresh(id)}
 }
 async function read(id){
  const r=await request('read',{id});
  if(r.campaign?.id!==id||!Number.isSafeInteger(r.revision)||r.revision<1)throw Error('Unexpected cloud record');
  return r;
 }
 async function sync(){
  const {saves}=await request('list',{});
  if(!Array.isArray(saves))throw Error('Unexpected save index');
  for(const h of saves){
   const m=tracks.get(h.id);
   if(!m||h.revision>m.base){
    if(opts.defer(h.id))continue;
    const remote=await read(h.id);
    if(!opts.defer(h.id))apply(remote);
   }
  }
  let rejected;
  for(const [id,m] of tracks){
   if(!m.dirty)continue;
   const c=structuredClone(find(id));
   let answer;
   try{answer=await request('write',{base:m.base,campaign:c})}
   catch(e){
    // A single over-limit or malformed save must not block unrelated campaigns.
    if([400,413,422].includes(e.status)){rejected??=e;continue}
    if(e.status!==409)throw e;
    const remote=await read(id);
    if(!opts.defer(id))apply(remote);
    continue;
   }
   const latest=tracks.get(id);
   if(!Number.isSafeInteger(answer.revision)||answer.revision<1)throw Error('Missing cloud acknowledgement');
   // Never mark a newer local edit as synced on receipt of an earlier response.
   if(latest!==m){
    const current=retain(find(id),answer.revision,latest.updated,true,latest.old);
    record(find(id),current);
   }else{
    const current=retain(c,answer.revision,answer.updated,false,m.old);
    record(c,current);
   }
  }
  if(rejected)throw rejected;
 }
 return {mark,changed,hydrate,sync,tracks,pending:()=>[...tracks.values()].filter(m=>m.dirty).length};
}
const api={encryptedCache,replica,conflictCopy};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AtlasReplica=api;
})(globalThis);
