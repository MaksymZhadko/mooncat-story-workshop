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
 await run('insert',current.fingerprint,handoff.text,handoff.expires);
 await clear();el('note').textContent='Inserted. Review before saving.';
});
protect(async()=>{
 current=await run('inspect');
 pending=(await chrome.storage.session.get('handoff')).handoff;
 if(!pending)return;
 if(pending.expires<=Date.now())return clear();
 el('preview').value=pending.text;
 el('note').textContent=pending.site+' '+pending.member+' → '+current.site+' '+current.member+' '+current.link;
 el('put').disabled=pending.site===current.site;
})();
