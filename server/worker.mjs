import {google} from './google.mjs';
import {archive} from './continuity.mjs';
import {batchArchive} from './batch.mjs';
import audienceRules from '../site/atlas/audience.js';
import createTheatre from '../site/atlas/theatre.js';
import eclipse from '../site/atlas/eclipse.js';
import {continuityUI} from './continuity-ui.mjs';
/* ATLAS 3.21 • Account continuity. Credentials never pass through Pages. */
import {storyRead,storyManage} from './story-links.mjs';
import {clientKey,saveRequest} from './saves.mjs';
const BASE='https://atlas-crossroads.diperegames.workers.dev',OWNER=112210705;
const SHELF='https://maksymzhadko.github.io/mooncat-story-workshop/atlas/#lab';
const enc=new TextEncoder(),now=()=>Math.floor(Date.now()/1000);
const bytes=s=>enc.encode(s),str=b=>new TextDecoder().decode(b);
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
const bin=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const rand=()=>b64(crypto.getRandomValues(new Uint8Array(32)));
const hash=async x=>b64(await crypto.subtle.digest('SHA-256',bytes(x)));
const aes=env=>crypto.subtle.importKey('raw',bin(env.APP_WRAP_KEY),'AES-GCM',false,['encrypt','decrypt']);
async function seal(env,scope,obj){
 const iv=crypto.getRandomValues(new Uint8Array(12));
 return b64(iv)+'.'+b64(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:bytes(scope)},await aes(env),bytes(JSON.stringify(obj))));
}
async function unseal(env,scope,value){
 const [iv,data]=value.split('.');
 return JSON.parse(str(await crypto.subtle.decrypt({name:'AES-GCM',iv:bin(iv),additionalData:bytes(scope)},await aes(env),bin(data))));
}
const cookie=(name,v,age)=>'__Host-atlas-'+name+'='+v+'; Max-Age='+age+'; Path=/; Secure; HttpOnly; SameSite=Lax';
const read=(req,key)=>(req.headers.get('Cookie')||'').split(/; */).find(c=>c.startsWith('__Host-atlas-'+key+'='))?.split('=')[1]||'';
const safe=s=>String(s).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const security=(nonce='',studio=false)=>({'Cache-Control':'private, no-store','Content-Type':'text/html; charset=utf-8','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'same-origin','Permissions-Policy':'camera=(),microphone=(),geolocation=()','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:"+(studio?" https://astraing-moon-archive.catela.chatgpt.site/art/cover.webp https://astraing-moon-archive.catela.chatgpt.site/faces/ https://astraing-moon-archive.catela.chatgpt.site/bell/ https://astraing-moon-archive.catela.chatgpt.site/portraits/":"")+"; script-src "+(nonce?"'nonce-"+nonce+"'":"'none'")+"; base-uri 'none'; frame-ancestors 'none'; form-action 'self' https://github.com https://accounts.google.com; connect-src 'self'"});
function redirect(location,cookies=[]){
 const h=new Headers(security());h.set('Location',location);for(const c of cookies)h.append('Set-Cookie',c);
 return new Response(null,{status:303,headers:h});
}
function page(title,body,status=200,flow=null,sessionTag=null){
 const nonce=rand();
 const h=new Headers(security(nonce));if(flow)h.set('Set-Cookie',cookie('flow',flow,600));
 return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safe(title)} · ATLAS</title>
 <style>*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 80% 0,#173139,transparent 55%),#10141b;color:#eeeae0;font:16px/1.6 system-ui;min-height:100vh}main{max-width:800px;margin:auto;padding:9vh 6vw}small{font:600 12px monospace;letter-spacing:2px;color:#a7dad0}h1,h2{font:normal clamp(36px,5vw,54px)/1.08 Georgia;margin:22px 0}h2{font-size:27px}p{color:#c1cbd5}a{color:#a7dad0}button,.button{display:inline-block;font:600 15px system-ui;border:0;border-radius:10px;padding:13px 16px;margin:5px 6px 6px 0;background:#a7dad0;color:#132a30;cursor:pointer;text-decoration:none}form{display:inline-block}article{padding:14px 0;border-bottom:1px solid #345}footer{margin-top:44px;padding-top:16px;border-top:1px solid #345;font-size:14px}b{overflow-wrap:anywhere}.modes{display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));margin:28px 0;gap:12px}.modes a{padding:22px 18px;color:#f0ebe2;border:1px solid #385459;border-radius:14px;background:#18272e;text-decoration:none;font:22px Georgia,serif}.modes small{display:block;margin:0 0 16px}.modes a:last-child small{color:#f6cd8d}.modes a:is(:focus-visible,:hover){border-color:#a7dad0;background:#20363d}body{background:radial-gradient(ellipse at 85% 0,#42121c,transparent 56%),#0d0b0d;color:#fff}main{padding:6vh 5vw}main small,a,footer a{color:#ff8a94}main .button,main button{background:#bf1837;color:white;border-color:#d7374c}main h1{font:normal clamp(36px,6vw,66px)/1.04 Georgia,serif}main .modes a,main article{background:#1d171a;border-color:#46343a;color:#fff}main input{max-width:100%}main code{overflow-wrap:anywhere}</style></head><body><main><small>ATLAS / CROSSROADS &nbsp; 3.21</small><h1>${safe(title)}</h1>${body}<footer><a href="/">Account</a> &nbsp; · &nbsp; <a href="${SHELF}">Public demo shelf ↗</a><p>Member campaigns autosave to your GitHub-linked account on Cloudflare. Public demos stay local. Your GitHub ID, username and access status identify your account. Never send an access token to the project owner.</p></footer></main>${sessionTag!==null?'<script nonce="'+nonce+'">try{const c=new BroadcastChannel("atlas-access");c.postMessage('+JSON.stringify(sessionTag)+');c.close()}catch{}</script>':''}</body></html>`,{status,headers:h});
}
const stop=(msg,code=403)=>page('Access unavailable','<p>'+safe(msg)+'</p>',code);
async function gh(url,body,token){
 const rest=url.startsWith('https://api.github.com/');
 const headers={Accept:rest?'application/vnd.github+json':'application/json','User-Agent':'ATLAS-Crossroads'};

 if(rest)headers['X-GitHub-Api-Version']='2026-03-10';
 if(body)headers['Content-Type']='application/json';
 if(token)headers.Authorization='Bearer '+token;
 const res=await fetch(url,{method:body||url.includes('/app-manifests/')?'POST':'GET',headers,body:body?JSON.stringify(body):undefined,redirect:'manual'});
 if(res.status===429){
  const seconds=Number(res.headers.get('Retry-After'))||0;
  const reset=res.headers.get('X-RateLimit-Remaining')==='0'?Number(res.headers.get('X-RateLimit-Reset'))-now():0;
  throw Object.assign(new Error('GitHub 429'),{retry:Math.ceil(Math.max(60,seconds,reset||0))});
 }
 if(!res.ok)throw new Error('GitHub '+res.status);
 return res.json();
}
const app=env=>env.DB.prepare('SELECT client,secret FROM app WHERE slot=1').first();
async function proof(req,env,url,kind){
 try{
  const p=await unseal(env,'flow',read(req,'flow'));
  if(p.exp>now()&&p.kind===kind&&url.searchParams.get('state')===p.state&&/^[a-zA-Z0-9_-]{4,256}$/.test(url.searchParams.get('code')||''))return p;
 }catch{}
 return null;
}
async function setup(req,env,url){
 if(await app(env))return redirect('/');
 if(url.pathname==='/setup'){
  const state=rand(),flow=await seal(env,'flow',{state,exp:now()+600,kind:'register'});
  const manifest={name:'ATLAS Crossroads by Mooncat',url:BASE+'/',redirect_url:BASE+'/registered',callback_urls:[BASE+'/callback'],description:'Sign in to request access to the ATLAS member studio. No repository permissions.',public:true,hook_attributes:{url:BASE+'/unused',active:false},default_permissions:{},default_events:[],request_oauth_on_install:false};
  return page('Register the GitHub sign-in','<p>One-time setup for MaksymZhadko. GitHub will create an identity app without repository access. No installation or token entry is required.</p><form method="post" action="https://github.com/settings/apps/new?state='+state+'"><input type="hidden" name="manifest" value="'+safe(JSON.stringify(manifest))+'"><button>Register on GitHub</button></form>',200,flow);
 }
 if(!await proof(req,env,url,'register'))return stop('Setup expired. Start again from /setup.');
 let x;
 try{x=await gh('https://api.github.com/app-manifests/'+url.searchParams.get('code')+'/conversions')}
 catch(e){return stop(/^GitHub \d{3}$/.test(e.message)?'Registration failed at '+e.message+'.':'GitHub registration service unreachable.',502)}
 if(x.owner?.id!==OWNER||!x.client_id||!x.client_secret||(x.external_url&&new URL(x.external_url).origin!==BASE))return stop('Only the project owner can complete registration.');
 let encrypted;
 try{encrypted=await seal(env,'github:'+x.client_id,x.client_secret)}catch{return stop('Registration storage could not be secured.',502)}
 try{await env.DB.prepare('INSERT OR IGNORE INTO app(slot,client,secret) VALUES(1,?,?)').bind(x.client_id,encrypted).run()}catch{return stop('Registration storage unavailable.',502)}
 return redirect('/?registered=1',[cookie('flow','',0)]);
}
async function oauth(req,env,url,a){
 if(url.pathname==='/login'){
  const state=rand(),verifier=rand(),flow=await seal(env,'flow',{state,verifier,exp:now()+600,kind:'login'});
  const params=new URLSearchParams({client_id:a.client,redirect_uri:BASE+'/callback',state,code_challenge:await hash(verifier),code_challenge_method:'S256',allow_signup:'false',prompt:'select_account'});
  return redirect('https://github.com/login/oauth/authorize?'+params,[cookie('flow',flow,600)]);
 }
 const p=await proof(req,env,url,'login');
 if(!p)return stop('The sign-in expired or was cancelled. Start again from Account.');
 let step='app configuration';try{
 const secret=await unseal(env,'github:'+a.client,a.secret);
 step='token exchange';
 const auth=await gh('https://github.com/login/oauth/access_token',{client_id:a.client,client_secret:secret,code:url.searchParams.get('code'),redirect_uri:BASE+'/callback',code_verifier:p.verifier});
 if(!auth.access_token)return stop('GitHub did not complete sign-in. Please retry.');
 step='account verification';
 const u=await gh('https://api.github.com/user',null,auth.access_token);
 if(!Number.isSafeInteger(u.id)||u.id<1||!u.login||u.type!=='User')return stop('A personal GitHub identity is required.');
 step='session creation';
 const token=rand(),until=now()+28800;
 const batch=[
  env.DB.prepare('INSERT INTO members(id,login,status,changed) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET login=excluded.login').bind(u.id,u.login,u.id===OWNER?'approved':'new',now()),
  env.DB.prepare('DELETE FROM sessions WHERE expires<=? OR digest=?').bind(now(),await hash(read(req,'session'))),
  env.DB.prepare('INSERT INTO sessions(digest,member,expires) VALUES(?,?,?)').bind(await hash(token),u.id,until)
 ];
 await env.DB.batch(batch);
 return redirect('/',[cookie('flow','',0),cookie('session',token,28800)]);
 }catch(err){
  if(err.retry){
   const response=stop('GitHub temporarily limited login requests. Wait '+err.retry+' seconds, then return to Account and sign in again. Your saves are unchanged.',429);
   response.headers.set('Retry-After',String(err.retry));
   return response;
  }
  return stop('Sign-in failed during '+step+(/^GitHub [0-9]{3}$/.test(err.message)?' ('+err.message+')':'')+'. Return to Account to retry.',502)}
}
async function route(req,env){
 const url=new URL(req.url),p=url.pathname;
 if(url.origin!==BASE)return stop('Use the official address.',404);
 if(!['GET','POST'].includes(req.method))return stop('Method unavailable.',405);
 if(req.method==='GET'&&['/setup','/registered'].includes(p))return setup(req,env,url);
 if(p==='/favicon.ico')return new Response(null,{status:204});
 if(p.startsWith('/story/'))return storyRead(req,env,{hash,unseal,now});
 const a=await app(env);
 if(p==='/health')return Response.json({version:'3.21',configured:!!a},{headers:{'Cache-Control':'no-store'}});
 if(!a)return stop('GitHub registration is pending. The public demos are available below.',503);
 if(req.method==='GET'&&['/login','/callback'].includes(p))return oauth(req,env,url,a);
 const t=read(req,'session'),digest=await hash(t);
 const who=t&&await env.DB.prepare('SELECT id,login,status FROM members JOIN sessions ON member=id WHERE digest=? AND expires>?').bind(digest,now()).first();
 let provider=env;
 if((p==='/'||p==='/play'&&!who||p.startsWith('/google/'))&&!(env.GOOGLE_CLIENT_ID&&env.GOOGLE_CLIENT_SECRET)){
  let rec;try{rec=await env.DB.prepare('SELECT payload FROM google_app WHERE slot=1').first()}catch{}
  if(rec)provider={DB:env.DB,APP_WRAP_KEY:env.APP_WRAP_KEY,...await unseal(env,'google-client',rec.payload)};
 }
 const googleReady=!!(provider.GOOGLE_CLIENT_ID&&provider.GOOGLE_CLIENT_SECRET);
 const googleButton=googleReady?' <a class="button" href="/google/login">Sign in with Google</a>':'';
 if(p==='/api/ooc')return archive(req,env,who,await hash('sync:'+t),BASE,{hash,seal,unseal});
 if(req.method==='GET'&&['/google/login','/google/callback'].includes(p))return google(req,provider,who,digest,url,{BASE,seal,unseal,read,rand,hash,now,stop,redirect,cookie});
 if(p==='/api/story-links')return storyManage(req,env,who,await hash('sync:'+t),BASE,{hash,seal,rand,now});
 if(p.startsWith('/api/saves/')){
  try{return await saveRequest(req,env,who,await hash('sync:'+t),BASE,p.slice('/api/saves/'.length))}catch{return Response.json({error:'unavailable'},{status:503,headers:{'Cache-Control':'no-store'}})}
 }
 if(!who&&p==='/play'&&req.method==='GET')return page('Continue your story','<p>Sign in with GitHub or your linked Google identity. New members can request access after sign-in.</p><a class="button" href="/login">Sign in with GitHub ↗</a>'+googleButton,401,null,'');
 if(!who)return p==='/' &&req.method==='GET'?page('Your member studio','<p>Use GitHub to request access or return with your linked Google account. Both load the same private saves and OOC archives. The owner reviews requests privately. Each member has a separate campaign library. You can play all 18 demos without signing in.</p><a class="button" href="/login">Sign in with GitHub ↗</a>'+googleButton+'<p>ATLAS requests your public account identity. No repository, email or campaign access is required.</p>',200,null,''):stop('Please sign in from Account to open your campaigns.',401);
 const admin=who.id===OWNER,csrf=await hash('form:'+t);
 const form=(to,text,id='')=>'<form method="post" action="/'+to+'"><input type="hidden" name="proof" value="'+csrf+'"><input type="hidden" name="member" value="'+id+'"><button>'+text+'</button></form>';
 if(req.method==='POST'){
  if(req.headers.get('Origin')!==BASE)return stop('Only same-origin forms are accepted. Return to Account and retry.');
  if(req.headers.get('content-type')?.split(';')[0].trim()!=='application/x-www-form-urlencoded')return stop('Use the form on your account page.');
  if(!req.body||Number(req.headers.get('Content-Length'))>2048)return stop('Unexpected form size.');
  let body='',length=0;
  for await(const part of req.body){
   length+=part.byteLength;
   if(length>2048)return stop('Unexpected form size.');
   body+=str(part);
  }
  const d=new URLSearchParams(body);
  if(d.get('proof')!==csrf)return stop('Reload your account page before submitting.');
  if(p==='/google/setup'&&admin&&who.status==='approved'&&!googleReady){
   const id=d.get('client')?.trim(),secret=d.get('secret')?.trim();
   if(!/^\d+-[a-zA-Z0-9_-]{8,150}\.apps\.googleusercontent\.com$/.test(id||'')||!/^GOCSPX-[a-zA-Z0-9_-]{15,150}$/.test(secret||''))return stop('Recheck the web client details.');
   const payload=await seal(env,'google-client',{GOOGLE_CLIENT_ID:id,GOOGLE_CLIENT_SECRET:secret});
   await env.DB.prepare('INSERT INTO google_app(slot,payload) VALUES(1,?)').bind(payload).run();
   return redirect('/');
  }
  if(p==='/google/link')return google(req,provider,who,digest,url,{BASE,seal,unseal,read,rand,hash,now,stop,redirect,cookie});
  if(p==='/google/unlink'){
   await env.DB.batch([env.DB.prepare('DELETE FROM linked_google WHERE member=?').bind(who.id),env.DB.prepare('DELETE FROM sessions WHERE member=?').bind(who.id)]);
   return redirect('/',[cookie('session','',0),cookie('google','',0)]);
  }
  if(p==='/logout'){
   await env.DB.prepare('DELETE FROM sessions WHERE digest=?').bind(digest).run();
   return redirect('/',[cookie('session','',0),cookie('flow','',0)]);
  }
  if(p==='/request'&&!admin&&who.status==='new'){
   await env.DB.prepare("UPDATE members SET status='pending',changed=? WHERE id=? AND status='new'").bind(now(),who.id).run();
   return redirect('/');
  }
  const id=Number(d.get('member')),next=({'/approve':'approved','/deny':'denied','/revoke':'revoked'})[p];
  if(!admin||!next||id===OWNER||!Number.isSafeInteger(id)||id<=0)return stop('Owner review required.');
  const stmt=env.DB.prepare("UPDATE members SET status=?,changed=? WHERE id=? AND status IN ('pending','approved','denied','revoked')").bind(next,now(),id);
  if(next==='revoked')await env.DB.batch([stmt,env.DB.prepare('DELETE FROM sessions WHERE member=?').bind(id),env.DB.prepare('DELETE FROM story_links WHERE owner=?').bind(id)]);
  else await stmt.run();
  return redirect('/');
 }
 if(p==='/play'||p==='/matrix.json'){
  if(who.status!=='approved')return stop('An approved account is required.');
  const release=await env.DB.prepare('SELECT payload FROM releases WHERE name=?').bind(p==='/play'?'studio313':'matrix313').first();
  if(!release)return stop('The member edition is being prepared.',503);
  const stream=new Response(bin(release.payload)).body.pipeThrough(new DecompressionStream('gzip'));
  if(p==='/matrix.json')return new Response(stream,{headers:{...security(),'Content-Type':'application/json','Content-Disposition':'attachment; filename="ATLAS_3_13_Rules_Matrix.json"'}});
  const nonce=rand();
  // Only our bounded, prebuilt release is rendered here. Namespace all local saves by stable account ID.
  const cfg={id:who.id,login:who.login,proof:await hash('sync:'+t),tag:await hash('tag:'+t),cacheKey:await clientKey(env,who.id),workshop:who.id===OWNER?(env.WORKSHOP_ORIGIN||''):''};
  const body=(await new Response(stream).text()).replaceAll('ad-header','writer-banner').replaceAll('ad-card"','writer-item"').replaceAll('.ad-card{','.writer-item{').replaceAll('.ad-card,','.writer-item,').replaceAll('.ad-card ','.writer-item ').replaceAll('Get companion 1.1','Get companion 1.4').replace('ATLAS 3.13','ATLAS 3.21').replace('Studio 3.13','Studio 3.21').replace('publish:window.publishView','publish:window.publishView,ooc:window.oocView').replace('bootstrap.remove();',()=>'('+continuityUI.toString()+')('+batchArchive.toString()+');bootstrap.remove();').replace('</body>',()=>'<script>window.AtlasStage=('+createTheatre.toString()+')();window.AtlasAudience=('+audienceRules.toString()+')();('+eclipse.toString()+')()</script></body>').replaceAll('<script>','<script nonce="'+nonce+'">').replaceAll("'atlas.studio.","'atlas.studio.member."+who.id+".");
  const boot='<script id="atlas-account" type="application/json">'+JSON.stringify(cfg).replaceAll('<','\\u003c')+'</script>';
  return new Response(body.replace('<body>','<body>'+boot),{headers:security(nonce,true)});
 }
 if(p!=='/')return stop('Unknown page.',404);
 const statuses={pending:'Request received. The owner has not yet reviewed your account.',denied:'The project owner declined access.',revoked:'Access has been revoked.',new:'Request the complete ATLAS rules matrix for this account.',approved:'You can open the member edition with all 108 worksheets.'};
 let body='<small>@'+safe(who.login)+' · '+safe(who.status.toUpperCase())+'</small><p>'+statuses[who.status]+'</p>';
 if(who.status==='new')body+=form('request','Request access');
 if(who.status==='approved')body+='<nav class="modes" aria-label="Studio modes"><a href="/play#play"><small>01 · PLAY</small>Story room</a><a href="/play#author"><small>02 · CREATE</small>Writing desk</a><a href="/play#shelf"><small>03 · SHELF</small>Publisher shelf</a></nav><p>GitHub and linked Google sign-ins load the same private library. Your OOC binding is a source label. Queued exports resume on the device where you staged them. Open your campaign on your original device first to upload older member saves. Wait for “Synced” before switching devices.</p><a class="button" href="/play#library">My campaigns</a> <a class="button" href="/play#wiki">Wiki library</a> <a class="button" href="/play#social">Social life</a> <a class="button" href="/play#lab">Open member Test Lab</a> <a class="button" href="/matrix.json">Download matrix</a>';
 if(who.status==='approved'){
 body+='<h2>Connected accounts</h2><a class="button" href="/play#ooc">OOC import &amp; profile</a>';
 if(googleReady){
 const linked=await env.DB.prepare('SELECT member FROM linked_google WHERE member=?').bind(who.id).first();
 body+=linked?form('google/unlink','Disconnect Google and end all sessions'):form('google/link','Connect my Google account');
 }else body+='<p>Google sign-in is awaiting OAuth configuration. Use GitHub for now.</p>';
 }
 if(admin&&who.status==='approved'&&!googleReady)body+='<details><summary>Owner · Register Google OAuth web client</summary><p>Authorized redirect URI <code>'+BASE+'/google/callback</code>. Encrypted once. No billing required.</p><form autocomplete="off" action="/google/setup" method="post"><input type="hidden" name="proof" value="'+csrf+'"><label>Google client ID <input required name="client" spellcheck="false"></label><label>Google client secret <input required type="password" name="secret" autocomplete="new-password"></label><button>Register Google client</button></form></details>';
 body+=form('logout','Sign out');
 if(admin){
  const records=(await env.DB.prepare("SELECT id,login,status FROM members WHERE id<>? AND status<>'new' ORDER BY changed DESC").bind(OWNER).all()).results;
  body+='<h2>Review access</h2><p>Approve only accounts you recognize. Revoking access ends their sessions and disables their story links. Copies already downloaded remain with the recipient.</p>';
  if(!records.length)body+='<p>No requests yet.</p>';
  for(const x of records)body+='<article><b>@'+safe(x.login)+' · '+x.id+'</b> &nbsp; '+safe(x.status)+'<br>'+(x.status==='approved'?form('revoke','Revoke',x.id):form('approve','Approve',x.id)+(x.status==='pending'?form('deny','Deny',x.id):''))+'</article>';
 }
 return page(admin?'Owner dashboard':'Your account',body,200,null,await hash('tag:'+t));
}
export default {async fetch(request,env){try{return await route(request,env)}catch{return stop('The request could not be completed. Return to Account to retry.',502)}}};
