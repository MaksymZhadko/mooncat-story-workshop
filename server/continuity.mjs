// Encrypted, immutable run archive. A profile label is never a login credential.
export async function archive(req,env,who,proof,base,{hash,seal,unseal}){
 const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
 if(who?.status!=='approved'||req.method!=='POST'||req.headers.get('Origin')!==base||req.headers.get('X-Atlas-Proof')!==proof||req.headers.get('Content-Type')!=='application/json')return reply({error:'Sign in again.'},403);
 const id=who.id,db=env.DB,q=(sql,...values)=>db.prepare(sql).bind(id,...values),scope='ooc:'+id+':';
 try{
 let size=0;const parts=[];
 for await(const p of req.body){size+=p.length;if(size>8000000)return reply({error:'Archive limit is 8 MB per run.'},413);parts.push(p)}
 const d=JSON.parse(await new Blob(parts).text());
 if(d.op==='budget'||d.op==='record'){
 const ledger=()=>q('SELECT general,adult,revision FROM ooc_budget WHERE member=?').first();
 if(d.op==='record'){
 if(![d.general,d.adult].every(n=>Number.isInteger(n)&&n>=0&&n<=5000)||!Number.isSafeInteger(d.revision))return reply({error:'Enter whole credits from 0 to 5,000 per audience.'},400);
 await q('INSERT OR IGNORE INTO ooc_budget(member) VALUES(?)').run();
 const r=await db.prepare('UPDATE ooc_budget SET general=?,adult=?,revision=revision+1 WHERE member=? AND revision=? AND ? >= (SELECT coalesce(sum(cost),0) FROM ooc_tests WHERE member=? AND bucket=\'general\') AND ? >= (SELECT coalesce(sum(cost),0) FROM ooc_tests WHERE member=? AND bucket=\'adult\')').bind(d.general,d.adult,id,d.revision,d.general,id,d.adult,id).run();
 if((r.meta?.changes??r.changes)!==1)return reply({error:'Reload the budget. Totals cannot fall below saved receipts.'},409);
 }
 return reply(await ledger()||{general:0,adult:0,revision:0});
 }
 const row=await q('SELECT payload FROM ooc_profile WHERE member=?').first();
 const profile=row?await unseal(env,scope+'profile',row.payload):null;
 if(d.op==='list'){
 const list=(await q('SELECT run,summary FROM ooc_runs WHERE member=?').all()).results;
 return reply({profile,list:await Promise.all(list.map(async r=>({...await unseal(env,scope+r.run,r.summary),run:r.run})))});
 }
 if(d.op==='bind'&&!profile&&/^https:\/\/ooc\.ai\/profile\/[\w-]{6,100}$/.test(d.profile)&&typeof d.label==='string'&&d.label.trim()&&d.label.length<=64){
 await q('INSERT INTO ooc_profile(member,payload) VALUES(?,?)',await seal(env,scope+'profile',{url:d.profile,label:d.label})).run();return reply({ok:true});
 }
 if(!profile||profile.url!==d.profile)return reply({error:'Check your OOC profile binding.'},409);
 if(d.op==='tests'||d.op==='capture'){
 if(d.member!=='@'+who.login||!/^CMP\d{6,30}\/BRN\d{6,30}$/.test(d.timeline)||typeof d.url!=='string')return reply({error:'Check the active account and timeline.'},409);
 const run=await hash(scope+profile.url+d.url);
 if(!await q('SELECT run FROM ooc_runs WHERE member=? AND run=?',run).first())return reply({error:'Open the matching archived episode or chat.'},409);
 const target=await hash(scope+run+':'+d.timeline);
 const ledger=async()=>await q('SELECT general,adult,revision FROM ooc_budget WHERE member=?').first()||{general:0,adult:0,revision:0};
 if(d.op==='capture'){
 const {before,after,bucket,text,outcome,revision}=d;
 if(!['general','adult'].includes(bucket)||!['answered','redirected','refused','unclear'].includes(outcome)||typeof text!=='string'||!text.trim()||text.length>20000||![before,after,revision].every(x=>Number.isSafeInteger(x)&&x>=0)||before<after)return reply({error:'Check the reply, outcome, audience and balances.'},400);
 const cost=before-after,b=await ledger();
 if(revision!==b.revision||cost+b[bucket]>5000)return reply({error:'Review the latest budget. This receipt is stale or exceeds the ceiling.'},409);
 const receipt=await hash(JSON.stringify([scope,run,before,after,text.trim()]));
 const sealed=await seal(env,scope+target+receipt,{text:text.trim(),outcome,before,after,at:Date.now()});
 await q('INSERT OR IGNORE INTO ooc_budget(member) VALUES(?)').run();
 const result=await db.prepare('INSERT INTO ooc_tests(member,target,receipt,bucket,cost,payload) SELECT member,?,?,?,?,? FROM ooc_budget WHERE member=? AND revision=? AND NOT EXISTS(SELECT 1 FROM ooc_tests WHERE member=? AND (receipt=? OR (target=? AND bucket<>?)))').bind(target,receipt,bucket,cost,sealed,id,revision,id,receipt,target,bucket).run();
 if((result.meta?.changes??result.changes)!==1)return reply({error:'Duplicate receipt, different rating or stale budget. Refresh the log.'},409);
 return reply({ok:true});
 }
 const counts=(await q('SELECT bucket,count(*) AS n,sum(cost) AS spent FROM ooc_tests WHERE member=? AND target=? GROUP BY bucket',target).first());
 const rows=(await q('SELECT receipt,payload FROM ooc_tests WHERE member=? AND target=? ORDER BY rowid DESC LIMIT 25',target).all()).results;
 return reply({counts,budget:await ledger(),rows:await Promise.all(rows.map(r=>unseal(env,scope+target+r.receipt,r.payload)))});
 }
 if(d.op==='read'&&typeof d.run==='string'){
 const rows=(await q('SELECT part,payload FROM ooc_chunks WHERE member=? AND run=? ORDER BY part',d.run).all()).results;
 if(!rows.length)return reply({error:'No such run.'},404);
 return reply(JSON.parse((await Promise.all(rows.map(r=>unseal(env,scope+d.run+':'+r.part,r.payload)))).join('')));
 }
 if(d.op!=='save'||d.data?.member!=='@'+who.login||d.data.profile!==profile.url||!/^https:\/\/ooc\.ai\/(story\/[a-f0-9]{24}\/episode|character\/[a-f0-9]{24}\/chat)\/[a-f0-9]{24}$/.test(d.data.url)||typeof d.data.title!=='string'||d.data.title.length>120||!Array.isArray(d.data.messages)||!d.data.messages.length)return reply({error:'Invalid import.'},400);
 const run=await hash(scope+profile.url+d.data.url);
 if(await q('SELECT run FROM ooc_runs WHERE member=? AND run=?',run).first())return reply({error:'Already archived. Open the existing run.'},409);
 const summary=await seal(env,scope+run,{title:d.data.title,url:d.data.url,count:d.data.messages.length});
 const ops=[q('INSERT INTO ooc_runs VALUES(?,?,?)',run,summary)],s=JSON.stringify(d.data);
 for(let i=0;i<s.length;i+=100000){
 const n=i/100000;ops.push(q('INSERT INTO ooc_chunks VALUES(?,?,?,?)',run,n,await seal(env,scope+run+':'+n,s.slice(i,i+100000))));
 }
 await db.batch(ops);return reply({ok:true,run});
 }catch{return reply({error:'Archive operation failed. Reload and verify the run.'},400)}
}
