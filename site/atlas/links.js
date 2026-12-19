/* Snapshot sharing is deliberately independent of campaign saves and drafts. */
(function(){
'use strict';
const host='https://atlas-crossroads.diperegames.workers.dev';
function credentials(){
 const el=document.getElementById('atlas-account');
 if(!el||location.origin!==host)return null;
 const {proof,login}=JSON.parse(el.textContent);
 return proof ? {proof,login} : null;
}
const credentialsHere=credentials();
const live=()=>!!credentialsHere && !!window.AtlasCloud?.eligible();
const when=unix=>esc(new Date(unix*1000).toLocaleString());
const memberLink='<a href="'+host+'/" target="_blank" rel="noopener noreferrer">Open ATLAS member sign-in ↗</a>';
function panel(){
 if(!credentialsHere)return '<section class="card"><h3>Read-only story links</h3><p>Members can share an expiring copy of reviewed text. Local drafts stay here. You can also copy individual fields into OOC.</p>'+memberLink+'</section>';
 return '<section class="card"><div class="split"><h3>Story links</h3><button type="button" data-link-list>Manage links</button></div>'+
 '<p class="muted">Links across all stories for @'+esc(credentialsHere.login)+'. Each is a fixed text snapshot. Changes to your drafts stay private.</p>'+
 '<div data-link-results role="status"></div></section>';
}
async function send(body){
 if(!live())throw Error('Wait for your account to connect.');
 let response;
 try{
  response=await fetch('/api/story-links',{method:'POST',credentials:'same-origin',redirect:'error',cache:'no-store',
    headers:{'Content-Type':'application/json','X-Atlas-Proof':credentialsHere.proof},
    body:JSON.stringify(body),signal:AbortSignal.timeout(25000)});
 }catch{throw Error('Connection interrupted. Check Manage links before trying again.')}
 if(!response.ok){
  if([401,403].includes(response.status))window.AtlasCloud?.sync();
  const messages={400:'Check the story length and remove hidden control characters.',401:'Sign in again.',403:'Your account changed. Reload this page.',404:'This link is no longer available.',429:'Limit reached. Up to 10 active links and 12 creations per hour are allowed.'};
  throw Error(messages[response.status]||'Story links unavailable. Check Manage links before trying again.');
 }
 const result=await response.json();
 if(!live())throw Error('Sign in again.');
 return result;
}
async function list(out){
 out.textContent='Checking links…';
 const {links}=await send({op:'list'});
 if(!links.length){out.textContent='No active story links.';return}
 out.innerHTML=links.map(({id,created,expires})=>
  '<div class="toolbar"><b>#'+esc(id.slice(0,8))+'</b><small>Created '+when(created)+' · Ends '+when(expires)+'</small>'+
  '<button type="button" class="danger push" data-link-revoke="'+esc(id)+'">Revoke</button></div>'
 ).join('')+'<small>The full address appears only when you create the link.</small>';
}
document.addEventListener('click',async event=>{
 const btn=event.target.closest('[data-link-list],[data-link-revoke]');
 if(!btn||btn.disabled)return;
 const out=btn.closest('section')?.querySelector('[data-link-results]');
 if(!out)return;
 const id=btn.dataset.linkRevoke;
 if(id&&!confirm('Revoke #'+id.slice(0,8)+' for everyone? Previously copied text cannot be recalled.'))return;
 btn.disabled=true;
 try{
  if(id)await send({op:'revoke',id});
  await list(out);
 }catch(e){out.textContent=e.message}
 finally{btn.disabled=false}
});
function open(text){
 if(!live())return openDialog('Member story links','<p>Sign in to the member edition with your approved GitHub account to create links. You can always copy reviewed text directly.</p>'+memberLink);
 if(typeof text!=='string'||!text.trim())return toast('Write a story before sharing.');
 const bytes=new TextEncoder().encode(text).length;
 if(bytes>24000)return toast('Shorten the story to 24,000 UTF-8 bytes. This version uses '+fmt(bytes)+'.');
 const current=()=>JSON.stringify([campaign()?.id,branch()?.id,branch()?.revision]);
 const source=current();
 openDialog('Review before sharing',
  '<p>Anyone with this link can read and copy the text below until expiry. Remove private details and spoilers. Revoking a link cannot remove copies.</p>'+
  '<label>Snapshot · '+fmt(bytes)+' bytes<textarea rows="10" id="sl-preview" readonly></textarea></label>'+
  '<label>Expires in<select id="sl-ttl"><option value="3600">1 hour</option><option value="86400">24 hours</option><option value="604800">7 days</option></select></label>'+
  '<label class="check"><input type="checkbox" id="sl-agree">I have permission to share this text with anyone who gets the link.</label>'+
  '<div class="toolbar"><button type="button" class="primary" id="sl-create" disabled>Create read-only link</button><button type="button" data-action="close">Cancel</button></div>'+
  '<small id="sl-info" role="status">No account or live campaign access is granted.</small>');
 const button=$('sl-create'),agree=$('sl-agree'),info=$('sl-info'),ttl=$('sl-ttl');
 $('sl-preview').value=text;
 agree.onchange=()=>{button.disabled=!agree.checked};
 button.onclick=async()=>{
  if(!agree.checked||button.disabled)return;
  if(!live()||source!==current()){info.textContent='Your selection changed. Reopen the review.';return}
  button.disabled=agree.disabled=ttl.disabled=true;
  info.textContent='Creating snapshot…';
  try{
   const entry=await send({op:'create',ttl:Number(ttl.value),consent:true,text});
   if(!$('dialog')?.open||!button.isConnected){toast('Link created. Revoke it in Manage links if needed.');return}
   openDialog('Read-only link created',
    '<p><b>#'+esc(entry.id.slice(0,8))+'</b> · Ends '+when(entry.expires)+'</p>'+
    '<label>Copy the address now. It is shown only once.<textarea id="sl-url" rows="3" readonly></textarea></label>'+
    '<div class="toolbar"><button type="button" class="primary" id="sl-copy">Copy link</button><button type="button" data-action="close">Done</button></div>'+
    '<p class="muted">OOC may not open external URLs. Copy the builder fields directly into OOC when needed. This snapshot does not update with the story.</p>');
   const address=$('sl-url');address.value=entry.url;
   $('sl-copy').onclick=async()=>{
    address.focus();address.select();
    try{await navigator.clipboard.writeText(address.value);toast('Link copied.')}
    catch{toast('Copy the selected address manually.')}
   };
   $('dialog').addEventListener('close',()=>{address.value='';},{once:true});
   const out=document.querySelector('[data-link-results]');
   if(out)out.textContent='Link created. Choose Manage links to see the updated list.';
  }catch(e){
   info.textContent=e.message;
   button.disabled=agree.disabled=ttl.disabled=false;
  }
 };
}
window.AtlasLinks=Object.freeze({panel,open});
})();
