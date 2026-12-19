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
 const r=await db.prepare('UPDATE ooc_budget SET general=?,adult=?,revision=revision+1 WHERE member=? AND revision=?').bind(d.general,d.adult,id,d.revision).run();
 if((r.meta?.changes??r.changes)!==1)return reply({error:'Budget changed on another device. Reload to review.'},409);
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
