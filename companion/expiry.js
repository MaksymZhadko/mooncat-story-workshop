/* Temporary transfers expire. Pairing is checked again on each click. */
chrome.alarms.onAlarm.addListener(async alarm => {
  if (!alarm.name.startsWith('handoff-')) return;
  const {handoff} = await chrome.storage.session.get('handoff');
  if (handoff && alarm.name === 'handoff-' + handoff.id && Date.now() >= handoff.expires) {
    await chrome.storage.session.remove('handoff');
  }
});

// Opera supplies the selected text on a deliberate context-menu click.
// Never execute code on the source tab or read its other messages.
chrome.runtime.onInstalled.addListener(()=>{
 chrome.contextMenus.removeAll(()=>chrome.contextMenus.create({id:'log18',title:'Send reply to ATLAS for review',contexts:['selection'],documentUrlPatterns:['https://ooc.ai/story/*/episode/*','https://ooc.ai/character/*/chat/*']}));
});
chrome.tabs.onRemoved.addListener(async id=>{
 const {paired18:p}=await chrome.storage.session.get('paired18');
 if(p?.tab===id){await chrome.storage.session.remove('paired18');await chrome.action.setBadgeText({text:''})}
});
chrome.contextMenus.onClicked.addListener(async info=>{
 if(info.menuItemId!=='log18')return;
 try{
 const {paired18:p}=await chrome.storage.session.get('paired18');
 if(!p||p.until<=Date.now()||info.frameId>0||!info.selectionText?.trim()||info.selectionText.length>20000)throw Error();
 const u=new URL(info.pageUrl);
 if(u.origin+u.pathname.replace(/\/$/,'')!==JSON.parse(p.target).url)throw Error();
 // Confirm the destination before passing any private text into its isolated world.
 const [check]=await chrome.scripting.executeScript({target:{tabId:p.tab},func:()=>location.href==='https://atlas-crossroads.diperegames.workers.dev/play#settings'&&document.getElementById('manual18')?.dataset.target});
 if(check?.result!==p.target||!check.documentId)throw Error();
 const [r]=await chrome.scripting.executeScript({target:{tabId:p.tab,documentIds:[check.documentId]},args:[p.target,info.selectionText],func:(target,text)=>{
 const box=document.getElementById('manual18'),field=box?.querySelector('textarea');
 if(location.href!=='https://atlas-crossroads.diperegames.workers.dev/play#settings'||box?.dataset.target!==target||!field||field.value||field.disabled)return false;
 box.open=true;field.value=text;field.dispatchEvent(new Event('input',{bubbles:true}));field.focus();return true;
 }});
 if(!r?.result)throw Error();
 await chrome.tabs.update(p.tab,{active:true});await chrome.action.setBadgeText({text:'OK'});
 }catch{await chrome.action.setBadgeText({text:'!'})}
});
