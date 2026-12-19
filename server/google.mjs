export async function google(req,env,who,digest,url,{BASE,seal,unseal,read,rand,hash,now,stop,redirect,cookie}){
 const client_id=env.GOOGLE_CLIENT_ID,client_secret=env.GOOGLE_CLIENT_SECRET,redirect_uri=BASE+'/google/callback';
 if(!client_id||!client_secret)return stop('Google sign-in is awaiting provider configuration.',503);
 const link=url.pathname==='/google/link';
 const db=env.DB;
 if(link||url.pathname==='/google/login'){
 if(link&&who?.status!=='approved'||!link&&who)return stop('Use Account to check the signed-in member.');
 const state=rand(),verifier=rand(),flow=await seal(env,'google-flow',{state,verifier,link,member:who?.id||null,digest,exp:now()+600});
 return redirect('https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({client_id,redirect_uri,response_type:'code',scope:'openid',prompt:'select_account',state,code_challenge:await hash(verifier),code_challenge_method:'S256'}),[cookie('google',flow,600)]);
 }
 if(url.pathname!=='/google/callback')return stop('Unknown route.',404);
 try{
 const f=await unseal(env,'google-flow',read(req,'google')),code=url.searchParams.get('code');
 if(!code||f.exp<=now()||f.state!==url.searchParams.get('state')||f.digest!==digest||f.member!==(who?.id||null)||f.link&&who?.status!=='approved')return stop('Google session changed. Try again.');
 const token=await fetch('https://oauth2.googleapis.com/token',{method:'POST',redirect:'error',body:new URLSearchParams({client_id,client_secret,redirect_uri,code,code_verifier:f.verifier,grant_type:'authorization_code'})});
 if(!token.ok)throw Error();
 const {access_token}=await token.json();if(!access_token)throw Error();
 const result=await fetch('https://openidconnect.googleapis.com/v1/userinfo',{redirect:'error',headers:{Authorization:'Bearer '+access_token}});
 if(!result.ok)throw Error();
 const {sub}=await result.json();if(typeof sub!=='string'||!sub||sub.length>255)throw Error();
 const subject=await hash('Google:'+sub);
 if(f.link){
 await db.prepare('INSERT INTO linked_google(member,subject) VALUES(?,?)').bind(who.id,subject).run();
 return redirect('/',[cookie('google','',0)]);
 }
 const member=await db.prepare("SELECT member FROM linked_google JOIN members ON members.id=member WHERE subject=? AND status='approved'").bind(subject).first();
 if(!member)return stop('No approved account is linked. Sign in with GitHub first.');
 const t=rand();
 await db.prepare('INSERT INTO sessions(digest,member,expires) VALUES(?,?,?)').bind(await hash(t),member.member,now()+28800).run();
 return redirect('/',[cookie('google','',0),cookie('session',t,28800)]);
 }catch{return stop('Could not verify or link Google. Check the account and retry.')}
}
