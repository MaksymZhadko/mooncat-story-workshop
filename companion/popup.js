'use strict';
const el=id=>document.getElementById(id);
let current,tab,pending;
async function run(...args){
 const [selected]=await chrome.tabs.query({active:true,currentWindow:true});
 if(!selected||tab&&tab!==selected.id)throw Error('Reopen on the selected tab.');
 tab=selected.id;
 const [frame]=await chrome.scripting.executeScript({target:{tabId:tab},func:storyPage,args});
 if(!frame.result||frame.result.error)throw Error(frame.result?.error||'No selection');
 return frame.result;
}
async function clear(){
 await chrome.storage.session.remove('handoff');pending=null;
 el('preview').value='';el('put').disabled=true;el('note').textContent='Transfer cleared.';
}
const protect=fn=>async()=>{try{await fn()}catch(e){el('note').textContent=e.message}};
el('pull').onclick=protect(async()=>{
 const label=el('label').value.trim(),member='@'+el('member').value.trim().replace(/^@/,'');
 if(!label||!/^@[a-z0-9-]{1,39}$/i.test(member))throw Error('Enter both account names.');
 const expires=Date.now()+300000;
 const {profile,titles}=await run('pull',current.fingerprint,'',expires);
 const text=JSON.stringify({kind:'ooc.library.v1',label,member,profile,titles},null,1);
 el('preview').value=text;
 if(!titles.length&&!profile.includes('/profile/'))el('note').textContent='No visible titles. Check sign-in and open My Titles.';
 const handoff={id:crypto.randomUUID(),site:'OOC',snapshot:true,text,member,expires};
 await chrome.storage.session.set({handoff});
 await chrome.alarms.create('handoff-'+handoff.id,{when:expires});
 el('note').textContent=titles.length+' visible links. '+(titles.length?'':'Check sign-in or open My Titles. ' )+'Open ATLAS Publish as '+member+' and reopen this extension within five minutes.';
});
el('clear').onclick=protect(clear);
el('start').onclick=protect(async()=>{
 if(!current)return;
 const expires=Date.now()+300000;
 const {site,text,member}=await run('selection',current.fingerprint,'',expires);
 const handoff={id:crypto.randomUUID(),site,text,member,expires};
 await chrome.storage.session.set({handoff});
 await chrome.alarms.create('handoff-'+handoff.id,{when:expires});
 el('preview').value=text;el('put').disabled=true;
 el('note').textContent='Staged from '+site+'. Click inside the other site’s text box, then reopen within five minutes.';
});
el('put').onclick=protect(async()=>{
 const {handoff}=await chrome.storage.session.get('handoff');
 if(!handoff||handoff.id!==pending?.id||handoff.site===current.site||Date.now()>=handoff.expires)throw Error('Transfer changed or expired.');
 if(!confirm('Insert the preview into '+current.site+' '+current.member+' in this tab?'))return;
 await run(handoff.snapshot?'snapshot':'insert',current.fingerprint,handoff.text,handoff.expires);
 await clear();el('note').textContent='Inserted. Review before saving.';
});
protect(async()=>{
 const [target]=await chrome.tabs.query({active:true,currentWindow:true});
 if(target?.url==='https://atlas-crossroads.diperegames.workers.dev/play#ooc'){
 el('note').textContent='Verify your member and OOC profile in ATLAS.';for(const k of ['start','preview','put','clear'])el(k).hidden=true;return}
 current=await run('inspect');
 el('pullbox').hidden=!current.library;el('start').hidden=!!current.library;
 if(current.library)el('note').textContent='Only use your own profile and check the preview.';
 pending=(await chrome.storage.session.get('handoff')).handoff;
 if(!pending)return;
 if(pending.expires<=Date.now())return clear();
 el('preview').value=pending.text;
 el('note').textContent=pending.site+' '+pending.member+' → '+current.site+' '+current.member+' '+current.link;
 if(pending.snapshot)el('put').textContent='Insert here for review';
 el('put').disabled=pending.site===current.site||!!current.library||(pending.snapshot&&pending.member!==current.member);
})();
