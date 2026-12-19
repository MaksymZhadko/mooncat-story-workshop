// Hand the user's selected exports to the private ATLAS queue. No background site access.
document.getElementById('capture-run').onclick=async function(){
 const note=document.getElementById('note');this.disabled=true;
 try{
 const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
 const target='https://atlas-crossroads.diperegames.workers.dev/play#ooc';
 if(!tab||tab.url!==target){await chrome.tabs.create({url:target});note.textContent='Sign in and choose the export files in OOC continuity.';return}
 const [{result}]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:()=>{
 if(location.href!=='https://atlas-crossroads.diperegames.workers.dev/play#ooc')return false;
 const f=document.querySelector('.oc-batch input[type=file]');
 if(!f)return false;
 f.scrollIntoView({block:'center'});f.focus();return true;
 }});
 note.textContent=result?'Choose all matching files in the highlighted batch field. Review and queue once.':'Finish signing in and bind your profile first.';
 }catch{note.textContent='Open the ATLAS member site and select OOC continuity.'}finally{this.disabled=false}
};
