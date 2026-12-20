/* A reviewed, plain-text handoff. The OOC account and its registration UI stay on ooc.ai. */
(function(root){
'use strict';
const steps=['Profile','Prompt','Intro','Stats','Media','Keywords','Endings','Review'];
const limits={title:50,hook:50,genre:80,premise:3000,cast:3000,lore:3000,prompt:3000,opening:3000,hooks:1500,media:1200,description:1000,tags:250,target:200,nickname:64};
const groups={
 stats:[7,{name:20,min:6,value:6,max:6,unit:6,rule:500}],
 keywords:[20,{keys:150,body:800}],
 endings:[8,{name:40,turn:6,when:500,epilogue:1000}]
};
const stages=['Draft','Copied to OOC','Tested on OOC','Registered on OOC'];
const prompt='Narrate in first person through my immediate senses. I choose my actions and words. Let NPCs pursue their own goals and react only to what they know.\n\nWhen I attempt something risky, show a warning and the likely cost. Resolve one attempt at a time. Charge each cost once. If the attempt fails, change the situation and leave another way forward.\n\nCarry forward the clock, location, injuries, items and promises. A plan stays pending until it happens. When a deadline arrives, show a consequence. Stop at a decision I can influence.';
const sample={
 title:'The Bell at Low Tide',hook:'The bell rings once for every forgotten name.',genre:'Fantasy',
 premise:'At dawn the sea returns to a drowned town. A child’s name is missing from the evacuation roll. The ferryman refuses to launch until the count is right.',
 opening:'A bell hums under my boots. Between two broken planks I see a folded slip of blue paper. The ferryman holds out a shaking hand. “One minute. Then we cut the rope.”',
 cast:'Neri, the ferryman, protects the last boat. He saw a blue coat in the bell tower but cannot identify its owner.',
 lore:'The tide washes ink off every unsealed page. Wax preserves a name for one crossing.',
 hooks:'If I recover the slip, reveal a dry wax seal. If I call toward the tower, answer with two knocks and advance the tide. Leave other actions open.',
 description:'A race against the tide in a town where records decide who survives. A missing name, a nervous ferryman and one last crossing stand between a family and safety.',
 stats:[{name:'Tide',min:'0',value:'1',max:'6',unit:'steps',rule:'Raise once after a noisy delay. At 5 the pier begins to break. At 6 the boat must leave.'}],
 keywords:[{keys:'seal, wax',body:'The wax records a family crest. A matching mark is carved inside the boat.'},{keys:'tower, bell',body:'A second bell answers from the submerged cellar, where a survivor waits.'}],
 endings:[{name:'All aboard',turn:'10',when:'The survivor is aboard and the sealed name matches the roll.',epilogue:'The last rope falls. Through the mist I hear every voice answer the roll.'}]
};
const bytes=s=>new TextEncoder().encode(s).length;
const fresh=()=>({...Object.fromEntries(Object.keys(limits).map(k=>[k,''])),prompt,stage:stages[0],keywords:[],stats:[],endings:[]});
function cleanURL(raw,profile=false){
 if(typeof raw!=='string'||!/^https:\/\/(?:www\.)?ooc\.ai\//i.test(raw.trim()))return '';
 try{
  const u=new URL(raw.trim());
  if(!['https://ooc.ai','https://www.ooc.ai'].includes(u.origin)||u.username||u.password)return '';
  const path=u.pathname.replace(/\/$/,'');
  if(profile)return /^\/profile(?:\/[\w@.-]{1,80})?$/.test(path)?'https://ooc.ai'+path:'';
  const match=/^\/(builder\/)?(story|character)\/([a-f0-9]{24})(?:\/episode\/([a-f0-9]{24}))?$/i.exec(path);
  if(!match||match[4]&&(match[1]||match[2]!=='story'))return '';
  return 'https://ooc.ai'+path.toLowerCase()+(match[1]&&u.searchParams.get('type')==='edit'?'?type=edit':'');
 }catch{return ''}
}
const target=url=>{const x=cleanURL(url);return x.includes('/story/')?x.split('/episode/')[0]:''};
function shelf(data,old){
 if(!data||data.kind!=='ooc.library.v1'||!Array.isArray(data.titles)||data.titles.length>150)throw Error('Use a companion profile or title snapshot.');
 const profile=cleanURL(data.profile,true),label=typeof data.label==='string'?data.label.trim():'';
 if(!profile||!label||label.length>64||/[\x00-\x1f<>]/.test(label))throw Error('Check the OOC profile and display name.');
 if(old&&(old.profile!==profile||old.label!==label))throw Error('Different OOC profile. Disconnect the current profile first.');
 const titles=new Map();
 for(const r of [...(old?.titles||[]),...data.titles]){
  const url=cleanURL(r?.url),title=typeof r?.title==='string'?r.title.trim():'';
  if(!url||!title||title.length>160||/[\x00-\x1f]/.test(title))throw Error('Invalid OOC title or link.');
  titles.set(url,{title,url});
 }
 if(titles.size>150)throw Error('Limit this timeline to 150 links.');
 return {kind:data.kind,profile,label,titles:[...titles.values()]};
}
function validate(d){
 function shape(v,spec,extra=[]){
  if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(k=>!Object.hasOwn(spec,k)&&!extra.includes(k)))throw Error('Unexpected publication field');
  for(const [k,n] of Object.entries(spec))if(typeof v[k]!=='string'||v[k].length>n||/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(v[k]))throw Error('Check the '+k+' field (limit '+n+').');
 }
 shape(d,limits,['stage','shelf','pulled',...Object.keys(groups)]);
 if(d.shelf!==undefined){
  if(JSON.stringify(shelf(d.shelf))!==JSON.stringify(d.shelf)||d.nickname!==d.shelf.label||!Number.isSafeInteger(d.pulled)||d.pulled<1||d.pulled>8640000000000000)throw Error('Invalid private OOC library.');
 }else if(d.pulled!==undefined)throw Error('Missing OOC profile.');
 for(const [name,[max,spec]] of Object.entries(groups)){
  if(!Array.isArray(d[name])||d[name].length>max)throw Error('Too many or invalid '+name);
  for(const row of d[name])shape(row,spec);
 }
 if(!stages.includes(d.stage))throw Error('Invalid handoff status');
 if(d.target&&!target(d.target))throw Error('Use an OOC story or story builder URL without tracking parameters.');
 if(bytes(JSON.stringify(d))>64000)throw Error('Publication draft exceeds 64 KB. Shorten the longest fields.');
 return d;
}
function issues(d){
 const errors=[];
 try{validate(d)}catch(e){return [e.message]}
 for(const [k,label] of Object.entries({title:'title',hook:'one-line introduction',genre:'genre',premise:'premise',opening:'opening scene',prompt:'narration prompt',description:'detailed description'})){
  if(!d[k].trim())errors.push('Add a '+label+'.');
 }
 if(d.title&&(!/^[\p{L}\p{M}\p{N} ]+$/u.test(d.title)||Array.from(d.title.trim()).length<2))errors.push('Use 2–50 letters, numbers and spaces for the title.');
 const names=new Set(),numeric=s=>/^-?\d+$/.test(s)&&Math.abs(Number(s))<=99999;
 for(const [i,r] of d.stats.entries()){
  const name=r.name.trim().toLowerCase();
  if(!name||names.has(name)||!r.rule.trim()||![r.min,r.value,r.max].every(numeric)||+r.min>+r.value||+r.value>+r.max)errors.push('Check stat '+(i+1)+' for a unique name, valid numbers and a change rule.');
  names.add(name);
 }
 for(const [i,r] of d.keywords.entries())if(!terms(r).length||!r.body.trim())errors.push('Finish keyword note '+(i+1)+'.');
 for(const [i,r] of d.endings.entries())if(!r.name.trim()||!r.when.trim()||!r.epilogue.trim()||!/^\d+$/.test(r.turn)||+r.turn<10||+r.turn%5!==0)errors.push('Finish ending '+(i+1)+' and set its first check to turn 10 or a later multiple of 5.');
 return errors;
}
const terms=r=>r.keys.toLowerCase().split(',').map(x=>x.trim()).filter(Boolean);
const matches=(d,q)=>d.keywords.filter(r=>terms(r).some(k=>q.toLowerCase().includes(k))).slice(0,3);
// Allowlist the actual story fields. Never serialize a campaign, the draft object, or an account link.
function packet(d){
 const errors=issues(d);if(errors.length)throw Error(errors[0]);
 const {title,hook,genre,premise,cast,lore,prompt,opening,hooks,media,stats,keywords,endings,description,tags}=d;
 return structuredClone({title,hook,genre,premise,cast,lore,prompt,opening,hooks,stats,media,keywords,endings,description,tags});
}
function story(d){
 const p=packet(d);
 return [p.title,p.hook,p.genre,'PREMISE\n'+p.premise,p.cast&&'CAST\n'+p.cast,p.lore&&'SETTING\n'+p.lore,'NARRATION\n'+p.prompt,'INTRO\n'+p.opening,p.hooks&&'CHOICES\n'+p.hooks,
  ...p.stats.map(s=>'STAT · '+s.name+' · '+s.value+' '+s.unit+' ['+s.min+' to '+s.max+']\n'+s.rule),p.media&&'MEDIA CUES\n'+p.media,
  ...p.keywords.map(n=>'KEYWORDS · '+n.keys+'\n'+n.body),...p.endings.map(e=>'ENDING · '+e.name+' · From turn '+e.turn+'\n'+e.when+'\n'+e.epilogue),
  'DESCRIPTION\n'+p.description,p.tags].filter(Boolean).join('\n\n');
}
const api={cleanURL,shelf,fresh,validate,target,issues,matches,packet,story,sample};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
root.AtlasPublish=api;
if(typeof document==='undefined')return;
const tabs=new Map();
api.fromShelf=d=>{
 if(!branch())throw Error('Select a campaign timeline first, or use Prepare OOC text.');
 const t=session();
 if(t.dirty||branch().publication)throw Error('This timeline has a draft. Use an empty timeline or export the text packet.');
 packet(d);t.d=structuredClone(d);t.dirty=true;t.step=0;closeDialog();go('publish');
};
function session(){
 const b=branch(),key=[root.AtlasCloud?.login||'local',campaign().id,b.id].join('/');
 const stored=JSON.stringify(b.publication||null);
 let t=tabs.get(key);
 if(!t||(!t.dirty&&t.base!==stored)){
  t={key,base:stored,step:t?.step||0,d:structuredClone(b.publication||fresh()),dirty:false};
  tabs.set(key,t);
 }
 return t;
}
const action=(k,label,cls='')=>'<button type="button" data-pub="'+esc(k)+'" class="'+cls+'">'+esc(label)+'</button>';
const ext=(url,label)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(label)+' ↗</a>';
const titles=()=>[ext('https://ooc.ai/profile','Profile'),ext('https://ooc.ai/my-title','My Titles'),ext('https://ooc.ai/history','History')].join(' · ');
function accountBox(d){
 const s=d.shelf;
 return '<div class="op-library"><p>'+ (s?'Imported for <b>'+esc(s.label)+'</b> · '+s.titles.length+' links<br>'+esc(new Date(d.pulled).toLocaleString())+' · '+ext(s.profile,'Open profile'):'Open OOC in another tab. Sign in there and use the companion to pull visible links.')+'</p>'+
 '<small>Manual snapshot · identity unverified. Saved with this ATLAS timeline. Profile opens the person currently signed in on OOC.</small>'+
 '<details><summary>Import or refresh links</summary><p>Use Pull visible links on OOC, then Insert here in the companion. Check both accounts before saving.</p>'+
 ext('https://github.com/MaksymZhadko/mooncat-story-workshop/raw/main/ATLAS-Companion.zip','Get companion 1.4')+
 '<label>Private import<textarea autocomplete="off" rows="4" id="op-library" maxlength="60000" placeholder="Paste a companion snapshot or an OOC profile URL"></textarea></label>'+action('pull','Review import')+'</details>'+
 (s?'<details><summary>Browse '+s.titles.length+' links</summary>'+s.titles.map((r,i)=>'<p>'+ext(r.url,r.title)+'<br><small>'+esc(r.url.split('/').slice(3).join('/'))+'</small> '+(target(r.url)?action('pick:'+i,'Use story','small'):'')+'</p>').join('')+'</details>'+action('unlink','Disconnect profile','small'):'')+'</div>';
}
const value=(d,path)=>path.split('.').reduce((v,k)=>v[k],d);
function field(path,label,rows=0,hint=''){
 const [g,,k]=path.split('.'),v=value(session().d,path),max=k?groups[g][1][k]:limits[g];
 const attr='id="op-'+path+'" data-pub-field="'+path+'" maxlength="'+max+'" placeholder="'+esc(hint)+'" autocomplete="off"';
 return '<div class="op-field"><div><label for="op-'+path+'">'+esc(label)+'</label><small id="op-len-'+path+'">'+v.length+'/'+max+'</small>'+action('copy:'+path,'Copy','small quiet')+'</div>'+
 (rows?'<textarea rows="'+rows+'" '+attr+'>'+esc(v)+'</textarea>':'<input '+attr+' value="'+esc(v)+'">')+'</div>';
}
const row=(...fields)=>'<div class="op-row">'+fields.join('')+'</div>';
function group(kind,name,fn){
 const list=session().d[kind],max=groups[kind][0];
 return list.map((item,i)=>'<div class="op-item"><div class="row"><strong>'+name+' '+(i+1)+'</strong>'+(i&&kind==='keywords'?action('up:'+i,'↑ Priority','small'):'')+action('remove:'+kind+':'+i,'Remove','small quiet')+'</div>'+fn((k,...args)=>field(kind+'.'+i+'.'+k,...args))+'</div>').join('')+(list.length<max?action('add:'+kind,'+ Add '+name.toLowerCase()):'');
}
function review(d){
 const misses=issues(d),text=misses.length?'':story(d);
 return field('description','Detailed description',4)+field('tags','Hashtags')+
 '<section id="op-check">'+checklist(misses,text)+'</section>'+
 '<p class="muted">In OOC, upload the cover, select the audience and model, and double-check the permanent age rating. Test privately before choosing visibility and registering.</p>'+
 '<details><summary>Bring an OOC response back into ATLAS</summary><label for="op-reply">Paste the scene for private review. This does not apply stats or mark an event as confirmed.</label><textarea id="op-reply" rows="6" maxlength="10000"></textarea>'+action('reply','Review pasted scene')+'</details>'+
 (root.AtlasLinks?.panel()||'');
}
function checklist(misses,text){
 if(misses.length)return '<div class="notice"><strong>Before export</strong><ul>'+misses.map(m=>'<li>'+esc(m)+'</li>').join('')+'</ul></div>';
 return '<h3>Review the exact story text</h3><pre class="op-proof">'+esc(text)+'</pre><small>'+bytes(text).toLocaleString('en-US')+' bytes · Anyone with a story link can read this text, including endings. Leave out private details.</small>'+
 '<label class="check"><input type="checkbox" id="op-reviewed">I reviewed the story text for sharing.</label><div class="toolbar">'+action('text','Copy story')+action('json','Download JSON')+action('txt','Download text')+(bytes(text)<=24000?action('link','Create story link','primary'):'<small>Shorten to 24,000 bytes for a story link.</small>')+'</div>'+
 '<p class="muted">Use the individual Copy buttons to fill the OOC builder. The files are ATLAS handoffs. OOC may not read an external link or import this JSON.</p>';
}
function pane(t){
 const d=t.d;
 switch(t.step){
 case 0:return '<p>Start with approved Author material or try a standalone example. Only fields here appear in the story handoff.</p><div class="toolbar">'+action('fill','Use approved fields')+action('example','Try a sample')+'</div>'+field('title','Story name',0,'Letters, numbers and spaces')+field('hook','One-line introduction')+field('genre','Genre')+'<p class="muted">Choose a cover directly in OOC.</p>';
 case 1:return field('premise','Premise and stakes',4)+field('cast','Cast and visible motivations',3)+field('lore','Public setting rules',3)+field('prompt','Narration and turn rules',7)+'<small>These are natural-language instructions for the story model. No code runs on OOC.</small>';
 case 2:return field('opening','Opening scene',6,'What can I notice right now?')+field('hooks','Conditional prompts',5,'If I ask for help, the guard names a price. If I wait, the ferry leaves.')+'<p class="muted">Give each action a consequence. Leave the final choice to the player.</p>';
 case 3:return '<p>Use up to seven stats per start. Set whole numbers from −99,999 to 99,999. Keep the starting value within the range.</p>'+group('stats','Stat',f=>row(f('name','Name'),f('unit','Unit'))+row(f('min','Minimum'),f('value','Start'),f('max','Maximum'))+f('rule','When it changes and how the world reacts',3))+action('meters','Use current HP and stamina','quiet');
 case 4:return '<p>Write one cue per scene. Describe a visible event and the image it should trigger. Upload images to OOC separately.</p>'+field('media','Scene cues',6,'First snowfall → show the bridge covered in frost.')+'<small>Keep file paths, private links and account data out of these cues.</small>';
 case 5:return '<p>Enter comma-separated triggers. Move important notes up. Try a line to preview the first three matches in priority order.</p>'+group('keywords','Note',f=>f('keys','Keywords')+f('body','Information to recall',3))+'<hr><label>Test a sentence<input id="op-test" placeholder="I look closely at the wax seal."></label><div id="op-hits" aria-live="polite"></div><small>Local substring test. OOC may match differently.</small>';
 case 6:return '<p>Plan separate outcomes. Check from turn 10, then every five turns. Set rarity, art and exact stat conditions in OOC.</p>'+group('endings','Ending',f=>row(f('name','Ending name'),f('turn','First check'))+f('when','Required actions and conditions',3)+f('epilogue','Epilogue',3));
 case 7:return review(d);
 }
}
function linked(d){
 const url=target(d.target);
 return url?ext(url,'Open linked story'):'';
}
root.publishView=function(){
 if(!branch())return '<h1>Publish to OOC</h1><p>Choose a campaign to keep the draft and its destination on a single timeline.</p><div class="toolbar">'+titles()+' · '+ext('https://help.ooc.ai/guide/user/tutorial/story/1','Creator guide')+'</div>'+noCampaign();
 const t=session(),d=t.d;
 return '<section class="op" id="op-editor"><div class="eyebrow">OOC · Story builder</div><h1>Prepare your story</h1><div class="toolbar"><span class="pill">'+esc(campaign().title)+' · '+esc(branch().label)+'</span><span id="op-status" role="status">'+(t.dirty?'Unsaved edits':branch().publication?'Saved draft':'New draft')+'</span><span class="push"></span>'+action('reset','Revert edits','quiet')+action('save','Save draft','primary')+'</div>'+
 '<div class="op-layout"><div class="op-body"><nav class="op-steps" aria-label="Story fields">'+steps.map((label,i)=>'<button data-pub="step:'+i+'" '+(t.step===i?'aria-current="step"':'')+'><span>0'+(i+1)+'</span> '+label+'</button>').join('')+'</nav><section class="card"><div class="op-heading"><h2>'+steps[t.step]+'</h2>'+ext('https://help.ooc.ai/guide/user/tutorial/story/'+(t.step+1),'OOC guide')+'</div>'+pane(t)+'<div class="toolbar">'+(t.step?action('step:'+(t.step-1),'← Back','quiet'):'')+'<span class="push"></span>'+(t.step<7?action('step:'+(t.step+1),steps[t.step+1]+' →','primary'):action('save','Save draft','primary'))+'</div></section></div>'+
 '<aside class="card op-side"><div class="eyebrow">Destination · Private</div><h3>My OOC account</h3><div class="toolbar">'+titles()+' · '+ext('https://ooc.ai/','OOC home')+'</div><p>Choose a timeline before importing.</p>'+accountBox(d)+
 (d.shelf?'':field('nickname','Account label',0,'For profile link imports'))+field('target','Story or builder URL',0,'https://ooc.ai/story/…')+'<div id="op-url">'+linked(d)+'</div><label>My progress<select id="op-stage">'+stages.map(s=>'<option '+(d.stage===s?'selected':'')+'>'+s+'</option>').join('')+'</select></label><small>Self-reported. Editing story fields resets progress. Never paste passwords or tokens.</small><hr><h3>Publish checklist</h3><p>Use Review for the full preview, private return path and optional share link.</p>'+action('step:7','Review & export')+'<p class="muted">Field counters show draft limits. Check the current OOC form before registering.</p></aside></div></section>';
};
function mark(t,reset=true){
 t.dirty=true;
 $('op-status').textContent='Unsaved edits';
 if(reset){t.d.stage=stages[0];$('op-stage').value=t.d.stage}
}
function preview(t){
 if(t.step===7){
  const errors=issues(t.d);
  $('op-check').innerHTML=checklist(errors,errors.length?'':story(t.d));
 }
 if(t.step===5){
  const hits=matches(t.d,$('op-test').value);
  $('op-hits').innerHTML=hits.map(r=>'<p class="notice"><b>'+esc(r.keys)+'</b><br>'+esc(r.body)+'</p>').join('')||'<small>No matches</small>';
 }
}
document.addEventListener('input',e=>{
 const el=e.target;
 if(!el.closest('#op-editor')||!branch())return;
 const t=session(),d=t.d,path=el.dataset.pubField;
 if(el.id==='op-test')return preview(t);
 if(el.id==='op-stage'){d.stage=el.value;mark(t,false);return}
 if(!path)return;
 const [name,index,k]=path.split('.');
 if(k)d[name][index][k]=el.value;
 else d[name]=el.value;
 $('op-len-'+path).textContent=el.value.length+'/'+el.maxLength;
 if(name==='target')$('op-url').innerHTML=linked(d);
 mark(t);preview(t);
});
async function incoming(text,t){
 if(!text||bytes(text)>20000)throw Error('Paste a scene up to 20 KB.');
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([t.key,t.d.target,text])));
 const id=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
 if(route!=='publish'||!branch()||session()!==t||$('op-reply')?.value.trim()!==text)throw Error('Scene changed. Review again.');
 if(root.AtlasDesk?.receive)return root.AtlasDesk.receive({kind:'atlas.story.v1',type:'memory',id,title:'OOC scene',fields:{summary:text},revision:'1'});
 if(branch().messages.some(m=>m.source==='OOC draft '+id))throw Error('This scene was already submitted.');
 if(updateBranch(b=>b.messages.push({id:C.ident('MSG'),role:'gm',text,status:'proposed',source:'OOC draft '+id,at:new Date().toISOString()})))go('play');
}
document.addEventListener('click',async e=>{
 const el=e.target.closest('#op-editor [data-pub]');
 if(!el||!branch()||route!=='publish')return;
 try{
  const [cmd,opt,n]=el.dataset.pub.split(':'),t=session(),d=t.d;
  switch(cmd){
  case 'pull':{
   const raw=$('op-library').value.trim();
   const data=cleanURL(raw,true)?{kind:'ooc.library.v1',profile:raw,label:d.nickname,titles:[]}:JSON.parse(raw);
   if(data.member&&data.member!==$('edition-label').textContent)throw Error('Use the ATLAS account selected in the companion.');
   const result=shelf(data,d.shelf);
   if(!d.shelf&&d.nickname&&d.nickname!==result.label)throw Error('Clear the previous account label first.');
   const next=validate({...d,shelf:result,nickname:result.label,pulled:Date.now(),target:target(d.target)});
   if(d.target&&!next.target)throw Error('Fix the destination before importing.');
   if(!confirm('Save current draft and private OOC links for '+result.label+' in '+campaign().title+' / '+branch().label+'? Verify your profile and titles. Existing links stay unless updated.\n'+result.profile+'\n'+result.titles.map(r=>r.title+'  '+r.url).join('\n')))return;
   if(JSON.stringify(branch().publication||null)!==t.base)throw Error('Newer draft available. Revert and review.');
   if(updateBranch(b=>{b.publication=structuredClone(next)})){tabs.delete(t.key);render();toast('Private snapshot saved. Check ATLAS sync status.')}
   return;
  }
  case 'pick':d.target=target(d.shelf.titles[+opt].url);break;
  case 'unlink':{
   if(!confirm('Remove this profile, title list and destination from the current draft? Story content stays.'))return;
   if(JSON.stringify(branch().publication||null)!==t.base)throw Error('Newer draft available. Revert and review.');
   const next={...d,nickname:'',target:'',stage:'Draft'};delete next.shelf;delete next.pulled;
   validate(next);if(updateBranch(b=>{b.publication=structuredClone(next)})){tabs.delete(t.key);render()}return;
  }
  case 'step':t.step=+opt;render();$('op-editor').scrollIntoView({block:'start'});return;
  case 'reset':if(!t.dirty||confirm('Discard your unsaved publication edits?')){tabs.delete(t.key);render()}return;
  case 'copy':{
   const text=value(d,opt);if(!text.trim())throw Error('Add some text first.');
   try{await navigator.clipboard.writeText(text);toast('Copied for OOC.')}catch{await copy(text)}
   return;
  }
  case 'save':{
   const next=structuredClone(validate({...d,target:target(d.target)||d.target}));
   if(JSON.stringify(branch().publication||null)!==t.base)throw Error('Another edit arrived. Copy your changes before using Revert edits.');
   if(updateBranch(b=>{b.publication=next})){
    t.base=JSON.stringify(next);t.dirty=false;render();toast('Draft saved to this timeline.');
   }
   return;
  }
  case 'fill':{
   const source=root.AtlasDesk?.publicDraft(branch())||{};
   const keys=['title','genre','premise','cast','lore','opening','hooks'].filter(k=>typeof source[k]==='string'&&source[k].trim());
   if(!keys.length)throw Error('Approve public material in Author mode first.');
   if(keys.some(k=>d[k]&&d[k]!==source[k])&&!confirm('Replace matching story fields with your approved Author text?'))return;
   for(const k of keys)d[k]=source[k];
   break;
  }
  case 'example':
   if(!confirm('Replace the editor with a sample and clear its destination? Revert edits restores the saved draft until you save.'))return;
   t.d={...fresh(),...structuredClone(sample),...(d.shelf?{nickname:d.nickname,shelf:d.shelf,pulled:d.pulled}:{})};break;
  case 'add':{
   const [max,spec]=groups[opt];
   if(d[opt].length>=max)throw Error('Draft limit reached.');
   d[opt].push(Object.fromEntries(Object.keys(spec).map(k=>[k,({min:'0',value:'0',max:'100',turn:'10'})[k]||''])));break;
  }
  case 'remove':if(!confirm('Remove this draft entry?'))return;d[opt].splice(+n,1);break;
  case 'up':d.keywords.splice(+opt-1,0,...d.keywords.splice(+opt,1));break;
  case 'meters':{
   const g=branch().game;
   if(!g)throw Error('Start the local GM in Play mode first.');
   if(g.maxHp>99999)throw Error('HP is above the OOC limit. Choose a scale manually.');
   const keep=d.stats.filter(s=>!['hp','stamina'].includes(s.name.trim().toLowerCase()));
   if(keep.length>5)throw Error('Leave two stat slots open.');
   if(!confirm('Copy current HP and stamina into the shareable draft, replacing matching stats?'))return;
   d.stats=keep.concat({name:'HP',min:'0',max:String(g.maxHp),value:String(g.hp),unit:'HP',rule:'Reduce after confirmed harm. Recover on healing, up to the maximum.'},{name:'Stamina',min:'0',max:'100',value:String(g.stamina),unit:'pts',rule:'Spend on exertion. Recover with rest. At zero, offer a low-effort route.'});break;
  }
  case 'reply':await incoming($('op-reply').value.trim(),t);return;
  case 'link':case 'json':case 'txt':case 'text':{
   const text=story(d);
   if(!$('op-reviewed')?.checked||document.querySelector('#op-check .op-proof')?.textContent!==text)throw Error('Review the current story text and check the box first.');
   if(cmd==='link'){
    if(!root.AtlasLinks?.open)throw Error('Story links require the online studio.');
    await root.AtlasLinks.open(text);
   }else if(cmd==='json')download('ATLAS_OOC_story.json',JSON.stringify(packet(d),null,2));
   else if(cmd==='txt')download('ATLAS_OOC_story.txt',text,'text/plain');
   else await copy(text);
   return;
  }
  default:return;
  }
  mark(t);render();
 }catch(err){toast(err.message)}
});
})(typeof window==='undefined'?globalThis:window);
