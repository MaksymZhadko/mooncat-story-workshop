/* Signed-in campaign sync. D1 has no native per-user policies. Scope every statement. */
import '../site/atlas/engine.js';
import createTheatre from '../site/atlas/theatre.js';
const theatreRules=createTheatre();
import * as CoreModule from '../site/atlas/core.js';
const C=Reflect.get(CoreModule,'default')||globalThis.AtlasCore;
const enc=new TextEncoder(),bytes=x=>enc.encode(x),decode=x=>new TextDecoder('utf-8',{fatal:true}).decode(x);
const MAX=8*1024*1024,CHUNK=384*1024,MAX_COUNT=100;
const okID=s=>typeof s==='string'&&/^CMP[0-9]{6,70}$/.test(s);
function base64(u){
 const a=new Uint8Array(u);let out='';
 for(let i=0;i<a.length;i+=8192)out+=String.fromCharCode(...a.subarray(i,i+8192));
 return btoa(out);
}
const bin=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function derive(env,owner,label){
 const key=await crypto.subtle.importKey('raw',bin(env.SAVE_KEY),'HKDF',false,['deriveBits']);
 return crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt:bytes('atlas.crossroads.saves.v1'),info:bytes(label+'/'+owner)},key,256);
}
export async function clientKey(env,owner){return base64(await derive(env,owner,'browser'))}
const keyFor=async(env,owner)=>crypto.subtle.importKey('raw',await derive(env,owner,'server'),'AES-GCM',false,['encrypt','decrypt']);
const compress=async(data,unpack=false)=>new Uint8Array(await new Response(new Response(data).body.pipeThrough(unpack?new DecompressionStream('gzip'):new CompressionStream('gzip'))).arrayBuffer());
const params=(owner,id,v,g)=>({name:'AES-GCM',iv:bin(g),additionalData:bytes('ATLAS3/'+owner+'/'+id+'/'+v)});
function checked(c){
 if(!c||!okID(c.id))throw Error('Invalid campaign ID');
 C.validateState({...C.blank(),campaigns:[c]});
 for(const b of c.branches)theatreRules.validate(b.astraing);
 return c;
}
async function unpack(env,owner,id){
 const rows=await env.SAVES.prepare('SELECT h.revision,h.updated,h.generation,h.parts,c.part,c.payload FROM campaign_heads h JOIN campaign_chunks c ON c.owner=h.owner AND c.campaign=h.campaign WHERE h.owner=? AND h.campaign=? ORDER BY c.part').bind(owner,id).all();
 if(!rows.results.length)return null;
 const h=rows.results[0];
 if(h.parts!==rows.results.length||rows.results.some((r,i)=>r.part!==i))throw Error('Incomplete campaign');
 const data=bin(rows.results.map(r=>r.payload).join(''));
 const zipped=await crypto.subtle.decrypt(params(owner,id,h.revision,h.generation),await keyFor(env,owner),data);
 const c=checked(JSON.parse(decode(await compress(zipped,true))));
 if(c.id!==id)throw Error('Campaign mismatch');
 return {campaign:c,revision:h.revision,updated:h.updated};
}
async function store(env,owner,c,base){
 const id=c.id,revision=base+1,updated=Date.now(),data=bytes(JSON.stringify(c)),db=env.SAVES;
 const checksum=base64(await crypto.subtle.digest('SHA-256',data));
 const existing=()=>db.prepare('SELECT revision,checksum,updated FROM campaign_heads WHERE owner=? AND campaign=?').bind(owner,id).first();
 const prior=await existing();
 // A lost acknowledgement can safely be retried. An old base never replaces another version.
 if(prior?.checksum===checksum)return {revision:prior.revision,updated:prior.updated};
 if((prior?.revision||0)!==base)return {status:409,error:'conflict'};
 if(c.audience!==undefined&&(!['18+','general'].includes(c.audience)||c.audience==='general'&&Object.values(c.boundaries).some(Boolean)))return {status:400,error:'audience'};
 if(prior){
 const previous=(await unpack(env,owner,id)).campaign;
 if(previous.audience&&previous.audience!==c.audience)return {status:409,error:'audience-locked'};
 }
 const stamp=base64(crypto.getRandomValues(new Uint8Array(12)));
 const cipher=await crypto.subtle.encrypt(params(owner,id,revision,stamp),await keyFor(env,owner),await compress(data));
 const payload=base64(cipher),parts=Math.ceil(payload.length/CHUNK);
 const head=base===0?
  db.prepare('INSERT OR IGNORE INTO campaign_heads(owner,campaign,revision,generation,updated,checksum,parts) SELECT ?,?,?,?,?,?,? WHERE (SELECT count(*) FROM campaign_heads WHERE owner=?)<?').bind(owner,id,revision,stamp,updated,checksum,parts,owner,MAX_COUNT):
  db.prepare('UPDATE campaign_heads SET revision=?,generation=?,updated=?,checksum=?,parts=? WHERE owner=? AND campaign=? AND revision=?').bind(revision,stamp,updated,checksum,parts,owner,id,base);
 // The unique generation guards chunks even when a concurrent compare-and-set won.
 const guard='EXISTS (SELECT 1 FROM campaign_heads WHERE owner=? AND campaign=? AND generation=?)';
 const batch=[head,db.prepare('DELETE FROM campaign_chunks WHERE owner=? AND campaign=? AND '+guard).bind(owner,id,owner,id,stamp)];
 for(let i=0;i<parts;i++)batch.push(db.prepare('INSERT INTO campaign_chunks(owner,campaign,part,payload) SELECT ?,?,?,? WHERE '+guard).bind(owner,id,i,payload.slice(i*CHUNK,(i+1)*CHUNK),owner,id,stamp));
 const [written]=await db.batch(batch);
 if(written.meta.changes===1)return {revision,updated};
 const latest=await existing();
 if(latest?.checksum===checksum)return {revision:latest.revision,updated:latest.updated};
 return !base&&!latest?{status:422,error:'limit'}:{status:409,error:'conflict'};
}
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin','Referrer-Policy':'no-referrer'}});
const fail=(error,status)=>reply({error},status);
export async function saveRequest(req,env,who,proof,origin,path){
 if(!who)return fail('sign-in',401);
 if(who.status!=='approved'||!Number.isSafeInteger(who.id)||who.id<1)return fail('approval',403);
 if(req.method!=='POST')return fail('method',405);
 if(req.headers.get('Origin')!==origin||req.headers.get('X-Atlas-Proof')!==proof)return fail('session-changed',403);
 if(!['list','read','write'].includes(path))return fail('not-found',404);
 if(req.headers.get('Content-Type')?.split(';')[0]!=='application/json'||!req.body)return fail('json',415);
 const owner=who.id,max=path==='write'?MAX:1024;
 if(Number(req.headers.get('Content-Length'))>max)return fail('too-large',413);
 let input;
 try{
  let size=0;const parts=[];
  for await(const p of req.body){size+=p.byteLength;if(size>max)return fail('too-large',413);parts.push(p)}
  const raw=decode(await new Blob(parts).arrayBuffer());
  input=JSON.parse(raw,(k,v)=>{if(['constructor','prototype','__proto__'].includes(k))throw Error('Bad key');return v});
  const fields={list:[],read:['id'],write:['base','campaign']}[path];
  if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!fields.includes(k)))throw Error('Unexpected fields');
  if(path==='read'&&!okID(input.id))throw Error('Invalid id');
  if(path==='write'){
   if(!Number.isSafeInteger(input.base)||input.base<0||input.base>=1e9)throw Error('Invalid version');
   checked(input.campaign);
  }
 }catch{return fail('invalid',400)}
 if(path==='list'){
  const r=await env.SAVES.prepare('SELECT campaign AS id,revision,updated FROM campaign_heads WHERE owner=? ORDER BY updated DESC,campaign').bind(owner).all();
  return reply({saves:r.results});
 }
 if(path==='read'){
  const item=await unpack(env,owner,input.id);
  return item?reply(item):fail('missing',404);
 }
 const result=await store(env,owner,input.campaign,input.base);
 return result.status?fail(result.error,result.status):reply(result);
}
