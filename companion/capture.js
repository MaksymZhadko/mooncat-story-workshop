// Active tab only. Read rendered messages, never the page's session or network traffic.
async function captureRun(profile,member,label){
 try{
 const url=location.origin+location.pathname;
 if(window!==top||!/^https:\/\/ooc\.ai\/(story\/[a-f0-9]{24}\/episode|character\/[a-f0-9]{24}\/chat)\/[a-f0-9]{24}$/.test(url))throw Error('Open an episode or chat in OOC.');
 const title=[...document.links].find(a=>a.href===url.split(/\/(episode|chat)\//)[0]&&a.innerText.trim())?.innerText.trim();
 if(!title)throw Error('Wait for the title to load.');
 const check=()=>{if(location.origin+location.pathname!==url||document.hidden||![...document.links].some(a=>a.pathname==='/profile'&&a.innerText.trim()===label))throw Error('Check your source account and keep the same tab active.')};
 const wait=async(ms=550)=>{await new Promise(r=>setTimeout(r,ms));check()};
 const panel=()=>[...document.querySelectorAll('[role=dialog]')].find(x=>x.querySelector('h2')?.innerText.trim()==='Memories');
 const read=()=>document.querySelector('[class*="max-w-[768px]"] > .px-3');
 const body=read();if(!body)throw Error('No supported conversation found.');
 let scroller=body.parentElement;while(scroller&&!['auto','scroll'].includes(getComputedStyle(scroller).overflowY))scroller=scroller.parentElement;
 if(!scroller)throw Error('Chat scroll area unavailable.');
 const mem=[],coverage=[];
 const add=(kind,text)=>{if(text?.trim())mem.push({kind,text:text.trim()})};
 const show=[...document.querySelectorAll('button')].find(x=>x.innerText.trim()==='Memories'&&x.getBoundingClientRect().x<innerWidth);
 check();
 if(!panel()&&show){show.click();await wait(1200)}
 if(!panel())throw Error('Open the OOC settings sidebar and Memories, then retry.');
 const choose=async name=>{const btn=[...panel().querySelectorAll('button')].find(x=>x.innerText.trim().split(/\s/)[0]===name);if(!btn)throw Error('Memory controls changed.');btn.click();await wait(850);return Number(btn.innerText.match(/\d+/)?.[0]||0)};
 if(url.includes('/chat/')){
 add('Long-term',panel().querySelector('textarea')?.value);
 if(!mem.length&&!/more messages/i.test(panel().innerText))throw Error('Character memory is still loading.');
 coverage.push(mem.length?'Character memory captured':'No generated character memory');
 }else{
 const count=await choose('Long-term');
 const headings=()=>[...panel().querySelectorAll('h3')];
 for(let i=0;headings().length<count&&i<80;i++){
 let s=headings().at(-1);if(!s)break;s.scrollIntoView({block:'end'});await wait(850);
 }
 for(const h of headings()){
 if(!h.parentElement.querySelector('p')){h.click();await wait(320)}
 const p=h.parentElement.querySelector('p');if(!p?.innerText.trim())throw Error('A memory did not expand. Retry after loading.');
 add('Long-term',h.innerText+'\n'+p.innerText);
 }
 if(count!==mem.length)throw Error('Incomplete long-term list. Load all cards first.');
 coverage.push(count+' long-term');
 for(const [name,kind] of [['Temporary','Recent'],['Relationships','Relationships'],['Goal','Goals']]){
 const expected=await choose(name);
 const lines=[...panel().querySelectorAll('p')].slice(1).map(x=>x.innerText.trim()).filter(Boolean);
 if(expected&&lines.length<expected)throw Error('Incomplete '+name+' panel.');
 if(name==='Goal')add(kind,lines.join('\n'));
 else for(let i=0;i<lines.length;i+=2)add(kind,lines.slice(i,i+2).join('\n'));
 coverage.push(name+': '+lines.length+' visible lines');
 }
 }
 const close=panel().querySelector('button');
 if(!close||close.innerText.trim())throw Error('Cannot identify the memory close button.');
 close.click();await wait();
 if(panel())throw Error('Close the memory panel and retry.');
 const rows=()=>[...read().children].flatMap(x=>{
 let role,text;
 if(x.classList.contains('gap-3')&&x.classList.contains('pb-1'))return [];
 if(x.classList.contains('justify-end')||x.classList.contains('border-t')){role='player';text=x.innerText}
 else if(x.classList.contains('my-8')){role='gm';text=x.innerText}
 else if(x.firstElementChild?.classList.contains('min-h-5')){role='gm';text=x.firstElementChild.firstElementChild?.innerText}
 else if(!x.innerText.trim())return [];
 else throw Error('Unrecognized message layout. Review in OOC.');
 if(!text?.trim())throw Error('Empty message. Wait for OOC to load.');
 return [{role,text}];
 });
 scroller.scrollTop=scroller.scrollHeight;await wait(900);
 let messages=rows(),stable=0;
 for(let n=0;n<400&&stable<4;n++){
 check();scroller.scrollTop=0;await wait(1000);
 const older=rows();
 let k=Math.min(older.length,messages.length);
 while(k&&!older.slice(-k).every((r,i)=>r.role===messages[i].role&&r.text===messages[i].text))k--;
 if(!k||k<3&&k!==messages.length)throw Error('Lost message continuity. Reload this run and retry.');
 stable=older.length===k&&scroller.scrollTop<2?stable+1:0;
 messages=older.slice(0,older.length-k).concat(messages);
 }
 if(!messages.length||stable<4)throw Error('Opening scene not reached.');
 check();return {profile,member,url,title,messages,memories:mem,progress:'Continue from the final recorded message. Preserve uncertainties.',coverage:coverage.join(' · ')+' · Rendered text only. Check the opening and ending. No source total available.'};
 }catch(e){return {error:e.message}}
}
document.getElementById('capture-run').onclick=async function(){
 const note=document.getElementById('note');this.disabled=true;
 try{
 const [tab]=await chrome.tabs.query({active:true,currentWindow:true}),get=id=>document.getElementById(id).value.trim();
 const profile=get('profile-url'),member='@'+get('target-member').replace(/^@/,''),label=get('source-label');
 if(!/^https:\/\/ooc\.ai\/profile\/[\w-]{6,100}$/.test(profile)||!/^@[a-z0-9-]{1,39}$/i.test(member)||!label)throw Error('Verify your public profile, display name and ATLAS member.');
 note.textContent='Keep this popup open. Reading memory cards and loading older messages…';
 const [{result:r}]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:captureRun,args:[profile,member,label]});
 if(!r||r.error)throw Error(r?.error||'Capture interrupted.');
 const a=document.createElement('a');a.download='ooc-'+r.url.slice(-12)+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(r)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
 note.textContent=r.messages.length+' messages · '+r.memories.length+' memories. Load the private JSON in ATLAS → OOC continuity.';
 }catch(e){note.textContent=e.message}finally{this.disabled=false}
};
