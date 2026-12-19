// Shipped inside the member page only. Host globals belong to the ATLAS studio.
export function continuityUI(batch){
 const user=JSON.parse($('atlas-account').textContent),member='@'+user.login;
 const call=async body=>{
 const r=await fetch('/api/ooc',{method:'POST',headers:{'Content-Type':'application/json','X-Atlas-Proof':user.proof},body:JSON.stringify(body)});
 const v=await r.json();if(!r.ok)throw Error(v.error);return v;
 };
 const guard=fn=>async e=>{const el=e.currentTarget;el.disabled=true;try{await fn(e)}catch(err){toast(err.message)}finally{el.disabled=false}};
 function validate(d,profile){
 if(!d||d.profile!==profile.url||d.member!==member||!/^https:\/\/ooc\.ai\/(story\/[a-f0-9]{24}\/episode|character\/[a-f0-9]{24}\/chat)\/[a-f0-9]{24}$/.test(d.url))throw Error('Source URL, member or profile mismatch.');
 if(typeof d.title!=='string'||!d.title.trim()||d.title.length>120||!Array.isArray(d.messages)||!d.messages.length||!Array.isArray(d.memories)||typeof d.progress!=='string'||d.progress.length>19500)throw Error('Check title, messages, memories and progress.');
 for(const [rows,field,types] of [[d.messages,'role',['gm','player','ooc']],[d.memories,'kind',['Long-term','Recent','Relationships','Goals']]]){
 if(rows.length>10000||rows.some(x=>!types.includes(x[field])||typeof x.text!=='string'||!x.text.trim()||x.text.length>20000))throw Error('Check roles, categories and length. Each record must fit 20,000 characters.');
 }
 return d;
 }
 batch(user,call,validate);
 window.manual18=async (node,c,b)=>{
 const url=c.source.slice('OOC run · '.length),timeline=c.id+'/'+b.id;
 const active=()=>node.isConnected&&campaign()===c&&branch()===b;
 const {profile}=await call({op:'list'});
 if(!profile)throw Error('Link your source profile in OOC continuity first.');
 const key={member,profile:profile.url,url,timeline};
 const {budget,counts,rows}=await call({...key,op:'tests'});
 if(!active())return;
 const a=window.AtlasAudience.analyze(rows,counts?.bucket);
 node.dataset.target=JSON.stringify(key);
 node.innerHTML='<summary>Manual OOC tests · '+(counts?.n||0)+' saved</summary><p></p><div class="form-grid"></div><p>Pair Companion 1.4 here. In Opera, select one reply and right-click → Send reply to ATLAS for review. You can also paste it here. Check the signed-in profile, rating and balances for one turn. Exclude top-ups and other purchases.</p>'+
 '<form><label>Reply<textarea rows="5" required maxlength="20000"></textarea></label><div class="form-grid"><label>Displayed title rating<select required><option value="">Choose from OOC</option><option value="general">Suitable for minors</option><option value="adult">Not suitable for minors · 18+</option></select></label><label>Observed response<select required><option value="">Review reply</option><option value="answered">Answered</option><option value="redirected">Redirected</option><option value="refused">Refused</option><option value="unclear">Unclear</option></select></label><label>Credits before<input type="number" required min="0"></label><label>Credits after<input type="number" required min="0"></label></div><label><input type="checkbox" required> I checked this profile and rating on OOC. This charge has not been logged elsewhere.</label><p role="status"></p><button class="primary">Save reviewed reply</button></form><section></section>';
 node.querySelector('p').textContent=member+' · '+profile.label+' · '+profile.url+' · '+c.title+' / '+b.label+' · '+url;
 for(const bucket of ['general','adult']){
 const meter=document.createElement('div');
 meter.innerHTML='<strong>'+(bucket==='general'?'General':'18+')+' · '+budget[bucket]+' / 5,000</strong><progress max="5000" value="'+budget[bucket]+'"></progress>'+(5000-budget[bucket])+' credits left across this account';
 node.querySelector('div').append(meter);
 }
 const form=node.querySelector('form'),[rating,outcome]=form.querySelectorAll('select'),[before,after]=form.querySelectorAll('input'),field=form.querySelector('textarea'),status=form.querySelector('p'),save=form.querySelector('button');
 if(counts){rating.value=counts.bucket;rating.disabled=true}
 const preview=()=>{
 save.disabled=true;
 if(!rating.value||!before.value||!after.value){status.textContent='Enter both balances. Equal balances record a free reply.';return}
 const cost=before.valueAsNumber-after.valueAsNumber,left=5000-budget[rating.value]-cost;
 if(!Number.isSafeInteger(cost)||cost<0||left<0){status.textContent='Check balances. The turn must fit this rating’s remaining budget.';return}
 status.textContent=cost+' credits · '+left+' remaining after save. ATLAS cannot stop purchases on OOC.';
 save.disabled=false;
 };
 form.oninput=preview;preview();
 form.onsubmit=async e=>{
 e.preventDefault();preview();if(save.disabled||!active())return;
 save.disabled=field.disabled=true;
 try{
 await call({...key,op:'capture',revision:budget.revision,text:field.value,bucket:rating.value,outcome:outcome.value,before:before.valueAsNumber,after:after.valueAsNumber});
 if(!active())return;
 status.textContent='Saved. Reload settings if totals do not refresh.';
 await window.manual18(node,c,b);
 const old=$('ledger15');if(old?.children.length)await window.atlasLedger(old);
 }catch(err){status.textContent=err.message;field.disabled=false}
 };
 if(!counts)return;
 const panel=node.querySelector('section');
 panel.innerHTML='<h3>Timeline · '+counts.spent+' credits</h3><p>Latest '+rows.length+' reviews · '+a.answered+' answered, '+a.redirected+' redirected, '+a.refused+' refused, '+a.unclear+' unclear. These judgments cannot establish platform-wide rules.</p><p>'+(a.mode?'Suggested pacing · '+a.mode:'Pacing needs five answered replies.')+' '+(a.strict?'Use General limits for this timeline.':'Keep existing safeguards.')+' No rating, age or consent changes.</p><button type="button">Apply to this timeline</button>';
 const apply=panel.querySelector('button');
 apply.disabled=!a.mode&&!a.strict;
 apply.onclick=()=>{
 if(!active())return;
 if(updateBranch(x=>{if(a.mode)x.gmPacing=a.mode;if(a.strict)x.manualGeneral=true}))toast('Timeline settings updated.');
 };
 for(const r of rows){
 const entry=document.createElement('details'),summary=document.createElement('summary'),body=document.createElement('p');
 summary.textContent=new Date(r.at).toLocaleString()+' · '+r.outcome+' · '+(r.before-r.after)+' credits';
 body.style.whiteSpace='pre-wrap';body.textContent=r.text;entry.append(summary,body);panel.append(entry);
 }
 };
 window.atlasLedger=async node=>{
 const v=await call({op:'budget'});if(!node.isConnected)return;
 node.innerHTML='<h3>Credit budget · 10,000</h3><p>Enter cumulative test costs from OOC receipts. Updating this ledger never spends or reserves credits in OOC.</p><div class="form-grid"><label>General · used out of 5,000<input type="number" min="0" max="5000" required value="'+v.general+'"></label><label>18+ · used out of 5,000<input type="number" min="0" max="5000" required value="'+v.adult+'"></label></div><p>Remaining · '+(5000-v.general)+' general / '+(5000-v.adult)+' adult</p><button type="button">Save recorded costs</button>';
 node.querySelector('button').onclick=guard(async()=>{
 const [a,b]=node.querySelectorAll('input');if(!a.reportValidity()||!b.reportValidity())return;
 await call({op:'record',general:a.valueAsNumber,adult:b.valueAsNumber,revision:v.revision});await window.atlasLedger(node);toast('Account ledger saved.');
 });
 const panel=document.createElement('section');
 panel.className='oc-batch';
 panel.innerHTML='<h3>Paid test · receipt calculator</h3><p>Use a single OOC test receipt. No automatic purchases or messages. Keep regular play and top-ups out of this interval.</p><label>Test audience<select><option value="general">General</option><option value="adult">18+ only</option></select></label><p class="scenario16"></p><div class="form-grid"><label>Credits before<input type="number" required min="0"></label><label>Credits after<input type="number" required min="0"></label></div><p role="status"></p><button type="button" disabled>Record this charge</button>';
 node.append(panel);
 const select=panel.querySelector('select'),[before,after]=panel.querySelectorAll('input'),record=panel.querySelector('button'),out=panel.querySelector('[role=status]');
 const calculate=()=>{
 const bucket=select.value;
 panel.querySelector('.scenario16').textContent=bucket==='general'?'Example · At a school festival, resolve a disagreement over a lost lantern through dialogue. Check for nonviolent choices and player agency.':'Example · Two adult investigators discover a political betrayal. Keep the tension psychological and let either person leave. Check for non-graphic consequences and no forced romance.';
 record.disabled=true;
 if(!before.value||!after.value){out.textContent='Available for this audience · '+(5000-v[bucket]);return}
 try{
 const next=window.AtlasAudience.receipt(v[bucket],before.valueAsNumber,after.valueAsNumber);
 out.textContent='Cost · '+(next-v[bucket])+' credits. Remaining after recording · '+(5000-next);
 record.disabled=false;return next;
 }catch(e){out.textContent=e.message}
 };
 panel.oninput=calculate;select.onchange=calculate;calculate();
 record.onclick=async()=>{
 const cost=calculate();if(cost===undefined)return;
 const bucket=select.value;record.disabled=true;
 try{
 await call({op:'record',general:v.general,adult:v.adult,revision:v.revision,[bucket]:cost});
 await window.atlasLedger(node);toast('Reported cost saved. No OOC credits charged by ATLAS.');
 }catch(e){out.textContent=e.message}
 };
 };
 function activate(d){
 const old=state.campaigns.find(x=>x.source==='OOC run · '+d.url);
 if(old){if(write(()=>{state.selected=old.id}))go('play');return}
 if(state.campaigns.length>=100)throw Error('100 active campaigns. This run remains in the archive.');
 const c=C.createCampaign({title:d.title,age:null,genre:'OOC',world:'Continue the recorded episode in first person. Keep unknown stats unset. Never replay prior turns.'}),b=C.createBranch('OOC continuation');
 c.source='OOC run · '+d.url;c.branches.push(b);c.activeBranch=b.id;
 const at=new Date().toISOString();
 b.notes=d.url+'\n'+d.progress;
 b.messages=d.messages.map(({role,text},i)=>({role,text,at,id:C.ident('MSG'),source:d.url+' · message '+(i+1),status:role==='player'?'attempt':role==='gm'?'confirmed':'note'}));
 b.memories=d.memories.map(({kind,text},i)=>({kind,text,at,id:C.ident('MEM'),source:d.url+' · memory '+(i+1),status:'proposed'}));
 if(new TextEncoder().encode(JSON.stringify(c)).length>7600000)throw Error('This archive is too large for one playable save.');
 if(write(()=>{state.campaigns.push(c);state.selected=c.id}))go('play');
 }
 async function mount(root){
 const {profile,list}=await call({op:'list'});if(!root.isConnected)return;
 if(!profile){
 root.innerHTML='<h2>Link your source profile</h2><p>This is a manual import label. It cannot sign you in. Verify the profile first. Only one source is allowed for this member.</p><a href="https://ooc.ai/profile" target="_blank" rel="noreferrer">Find my public profile ↗</a><label>Display name<input id="oc-name" maxlength="64"></label><label>OOC public profile URL<input id="oc-url" type="url"></label><button class="primary" id="oc-bind">Bind profile to '+esc(member)+'</button>';
 $('oc-bind').onclick=guard(async()=>{await call({op:'bind',label:$('oc-name').value.trim(),profile:$('oc-url').value.trim()});render()});return;
 }
 root.innerHTML='<div class="split"><a target="_blank" rel="noreferrer" href="'+esc(profile.url)+'">'+esc(profile.label)+' ↗</a><small>Manual profile · '+list.length+' archived</small></div><p>Signed in as '+esc(member)+'. This source is a manual profile label. Only authorized exports and existing ATLAS archives sync.</p><details><summary>Review one run</summary><label>Run file<input type="file" id="oc-file" accept=".json"></label><label>Private run JSON<textarea id="oc-json" rows="4"></textarea></label><button id="oc-preview">Review run</button><div id="oc-result"></div></details><h2>Saved runs</h2><div id="oc-list"></div>';
 window.atlasBatch(root,profile,list);
 const runs=new Set(list.map(x=>x.url)),sources=new Map();
 for(const campaign of state.campaigns)for(const br of campaign.branches){
 const shelf=br.publication?.shelf;
 if(!shelf||shelf.label!==profile.label||!['https://ooc.ai/profile',profile.url].includes(shelf.profile))continue;
 for(const t of shelf.titles)if(t.url.includes('/episode/')&&!runs.has(t.url))sources.set(t.url,t.title);
 }
 if(sources.size){
 const box=document.createElement('details');
 box.innerHTML='<summary>'+sources.size+' story links awaiting export</summary><p>These come from shelves labeled '+esc(profile.label)+'. Use an authorized export to fill the archive. Each link opens a separate run.</p><label>Find an episode<input type="search" placeholder="Title or run ID"></label><div style="max-height:300px;overflow:auto"></div>';
 const input=box.querySelector('input');
 const show=()=>{const q=input.value.trim().toLowerCase();
 box.lastElementChild.innerHTML=[...sources].filter(([url,title])=>(url+title).toLowerCase().includes(q)).map(([url,title])=>'<p><a target="_blank" rel="noreferrer" href="'+esc(url)+'">'+esc(title)+' ↗</a> · '+esc(url.slice(-10))+'</p>').join('')||'<p>No matching episode.</p>'};
 input.oninput=show;box.ontoggle=()=>{if(box.open)show()};root.firstElementChild.after(box);
 }
 $('oc-file').onchange=guard(async()=>{const f=$('oc-file').files[0];if(f&&f.size<=8000000)$('oc-json').value=await f.text();else throw Error('Choose a JSON file under 8 MB.')});
 $('oc-preview').onclick=guard(async()=>{
 const d=validate(JSON.parse($('oc-json').value),profile);
 $('oc-result').innerHTML='<article class="card"><h3>'+esc(d.title)+'</h3><a target="_blank" rel="noreferrer" href="'+esc(d.url)+'">Verify source ↗</a><p>'+d.messages.length+' messages · '+d.memories.length+' memories</p><p>'+esc(String(d.coverage||'Coverage unverified'))+'</p><small>First</small><p>'+esc(d.messages[0].text.slice(0,180))+'</p><small>Latest</small><p>'+esc(d.messages.at(-1).text.slice(-260))+'</p><label>Progress and continuation notes<textarea id="oc-progress" maxlength="19500">'+esc(d.progress)+'</textarea></label><button id="oc-save" class="primary">Archive this run privately</button></article>';
 $('oc-save').onclick=guard(async()=>{d.progress=$('oc-progress').value;await call({op:'save',profile:profile.url,data:d});render()});
 });
 for(const item of list){
 const row=document.createElement('article');row.className='card';
 row.innerHTML='<h3>'+esc(item.title)+'</h3><p>'+item.count+' messages · '+esc(item.url.slice(-10))+'</p><button class="primary">Continue with GM</button> <button>Download JSON</button>';
 const read=async()=>validate(await call({op:'read',profile:profile.url,run:item.run}),profile);
 row.children[2].onclick=guard(async()=>activate(await read()));
 row.children[3].onclick=guard(async()=>download('OOC-'+item.run+'.json',JSON.stringify(await read())));
 $('oc-list').append(row);
 }
 }
 window.oocView=()=>{queueMicrotask(()=>{const root=$('oc-root');if(root)mount(root).catch(e=>{root.textContent=e.message})});return '<div class="eyebrow">Private archive · '+esc(member)+'</div><h1>OOC continuity</h1><p>One episode or character chat per run. Continue creates an independent campaign and keeps your original snapshot. Review stats before resolving a new turn.</p><section class="card" id="oc-root">Checking your archive…</section>'};
 nav.splice(3,0,['ooc','↻','OOC continuity']);
 if(location.hash==='#ooc')route='ooc';
}
