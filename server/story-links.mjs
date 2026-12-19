/*
 * Story links are independent snapshots. No campaign lookup and no ambient
 * account access on GET. The plaintext bearer is returned once, on creation.
 */
const linkCap = /^[A-Za-z0-9_-]{43}$/;
const commonHeaders = {
  'Cache-Control':'private, no-store, max-age=0',
  'Referrer-Policy':'no-referrer',
  'X-Content-Type-Options':'nosniff',
  'X-Robots-Tag':'noindex, nofollow, noarchive, nosnippet',
  'Content-Security-Policy':"default-src 'none'; base-uri 'none'; frame-ancestors 'none'; sandbox",
  'X-Frame-Options':'DENY'
};
const raw = (body, status=200) => new Response(body, {status,headers:{
  ...commonHeaders,'Content-Type':'text/plain; charset=utf-8'
}});
const json = (body,status=200) => Response.json(body,{status,headers:{
  ...commonHeaders,'Cross-Origin-Resource-Policy':'same-origin'
}});
const invisible = () => raw('This story link is unavailable.',404);
const scope = (owner,digest,expiry) => 'story/1/'+owner+'/'+digest+'/'+expiry;
const utf8 = new TextEncoder();
const valid = text => typeof text==='string' && text.trim().length>0 &&
  !/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/u.test(text) &&
  utf8.encode(text).length<=24000;

export async function storyRead(req,env,{hash,unseal,now}){
  const url = new URL(req.url);
  const token = url.pathname.slice('/story/'.length);
  if(req.method!=='GET' || !url.pathname.startsWith('/story/') || url.search || !linkCap.test(token))return invisible();
  try {
    const digest = await hash('story:'+token);
    const row = await env.DB.prepare(
      "SELECT l.owner,l.expires,l.payload FROM story_links l JOIN members m ON m.id=l.owner WHERE l.digest=? AND l.expires>? AND m.status='approved'"
    ).bind(digest,now()).first();
    if(!row)return invisible();
    const body = await unseal(env,scope(row.owner,digest,row.expires),row.payload);
    return valid(body) && row.expires>now() ? raw(body) : invisible();
  }catch{return invisible()}
}

async function parse(req){
  const chunks=[];
  let size=0;
  if(Number(req.headers.get('Content-Length'))>50000)return null;
  for await (const part of req.body){
    size+=part.byteLength;
    if(size>50000)return null;
    chunks.push(part);
  }
  const text=new TextDecoder('utf-8',{fatal:true}).decode(await new Blob(chunks).arrayBuffer());
  const body=JSON.parse(text);
  if(!body||Array.isArray(body)||typeof body!=='object')throw Error();
  const fields={list:['op'],create:['op','consent','ttl','text'],revoke:['op','id']};
  if(typeof body.op!=='string'||!Object.hasOwn(fields,body.op)||Object.keys(body).some(k=>!fields[body.op].includes(k)))throw Error();
  if(body.op==='create' && (body.consent!==true || ![3600,86400,604800].includes(body.ttl) || !valid(body.text)))throw Error();
  if(body.op==='revoke' && (typeof body.id!=='string'||!linkCap.test(body.id)))throw Error();
  return body;
}

export async function storyManage(req,env,who,proof,origin,{hash,seal,rand,now}){
  if(!who)return json({error:'sign-in'},401);
  if(who.status!=='approved'||!Number.isSafeInteger(who.id)||who.id<1)return json({error:'approval'},403);
  if(req.method!=='POST')return json({error:'method'},405);
  if(!proof||req.headers.get('Origin')!==origin||req.headers.get('X-Atlas-Proof')!==proof)return json({error:'session-changed'},403);
  if(req.headers.get('Content-Type')?.split(';')[0]!=='application/json'||!req.body)return json({error:'json'},415);
  let data;
  try{data=await parse(req)}catch{return json({error:'invalid'},400)}
  if(!data)return json({error:'too-large'},413);
  const owner=who.id,time=now(),db=env.DB;
  try{
    if(data.op==='revoke'){
      // Retain only a rate-limit marker until it ages out of the hourly quota.
      const result=await db.prepare("UPDATE story_links SET expires=0,payload='' WHERE owner=? AND digest=? AND expires>?")
        .bind(owner,data.id,time).run();
      return (result.meta||result).changes===1 ? json({revoked:true}) : json({error:'missing'},404);
    }
    const clean=db.prepare('DELETE FROM story_links WHERE expires<=? AND created<=?').bind(time,time-3600);
    if(data.op==='list'){
      await clean.run();
      const rows=await db.prepare('SELECT digest AS id,created,expires FROM story_links WHERE owner=? AND expires>? ORDER BY created DESC,digest')
        .bind(owner,time).all();
      return json({links:rows.results});
    }
    const token=rand(),digest=await hash('story:'+token),expires=time+data.ttl;
    const encrypted=await seal(env,scope(owner,digest,expires),data.text);
    // Check counts and membership atomically. Revoke/recreate cannot bypass the hourly quota.
    const insert=db.prepare(`INSERT INTO story_links(digest,owner,created,expires,payload)
      SELECT ?,?,?,?,? WHERE EXISTS(SELECT 1 FROM members WHERE id=? AND status='approved')
      AND (SELECT COUNT(*) FROM story_links WHERE owner=? AND expires>?)<10
      AND (SELECT COUNT(*) FROM story_links WHERE owner=? AND created>?)<12`)
      .bind(digest,owner,time,expires,encrypted,owner,owner,time,owner,time-3600);
    const [,result]=await db.batch([clean,insert]);
    if((result.meta||result).changes!==1)return json({error:'limit'},429);
    return json({id:digest,url:origin+'/story/'+token,expires},201);
  }catch{return json({error:'unavailable'},503)}
}
