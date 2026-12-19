/* The author desk stores reviewed cards on a single timeline. Source receipts and
   private notes are deliberately absent from both outbound representations. */
(function(root){
'use strict';
const TYPES=['story','actor','world','memory','reference','effect','issue','genre','return'];
const KINDS={story:'Story brief',actor:'Character',world:'Lore',memory:'Continuity',reference:'Reference',effect:'Effect',issue:'Correction',genre:'Genre',cue:'Scene cue'};
const BRIEF=['title','genre','premise','opening','hooks','cast','lore'];
const CUE=['trigger','condition','scene','choices'];
const NAMES={title:'Title',genre:'Genre',premise:'Premise and stakes',opening:'Opening scene',hooks:'Conflicts and possible choices',cast:'Cast and visible motives',lore:'Discoverable world details',text:'Content',trigger:'Trigger words or phrases, separated by commas',condition:'Condition the GM must check',scene:'What becomes visible',choices:'Possible approaches, one per line'};
const ROUTE={private:'Private',gm:'Play',public:'Play + Publish'};
const bytes=x=>new TextEncoder().encode(JSON.stringify(x)).byteLength;
const isObject=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const need=(ok,message='Invalid author card')=>{if(!ok)throw Error(message)};
const str=(s,max,required=false)=>typeof s==='string'&&s.length<=max&&(!required||s.trim().length>0);
const safeKey=k=>str(k,100,true)&&!['__proto__','prototype','constructor'].includes(k)&&!/[\u0000-\u001f]/.test(k);
const keys=k=>k==='story'?BRIEF.slice(1):k==='cue'?CUE:['text'];
const empty=()=>({version:1,revision:0,cards:[]});
const sizeLimit=120000;
function sourceValid(p){
 need(TYPES.includes(p?.type)&&str(p.id,256,true)&&str(p.revision,160,true),'Invalid story source or revision');
}
function packet(p){
 need(isObject(p)&&p.kind==='atlas.story.v1'&&isObject(p.fields)&&str(p.title,500,true),'Choose an ATLAS story packet');
 sourceValid(p);
 const entries=Object.entries(p.fields);
 need(entries.length<=80&&entries.every(([k,v])=>safeKey(k)&&str(v,24576)),'Invalid incoming story fields');
 need(bytes(p)<=24576,'Story packet exceeds 24 KiB. Select fewer fields.');
 return {kind:p.kind,type:p.type,id:p.id,title:p.title,fields:Object.fromEntries(entries),revision:p.revision};
}
const sameSource=(p,q)=>!!p&&!!q&&p.id===q.id&&p.type===q.type;
const duplicate=(a,p)=>a.cards.some(c=>sameSource(c.origin,p)&&c.origin.revision===p.revision);
function validate(a){
 if(a===undefined)return;
 need(isObject(a)&&a.version===1&&Number.isSafeInteger(a.revision)&&a.revision>=0&&Array.isArray(a.cards),'Invalid author desk');
 need(a.cards.length<=250&&bytes(a)<=sizeLimit,'Author desk full. Keep up to 250 cards and 120 KB per timeline.');
 const ids=new Set(),sources=new Set(),approved=new Set();
 let brief=false;
 for(const c of a.cards){
  need(isObject(c)&&str(c.id,100,true)&&!ids.has(c.id)&&Number.isSafeInteger(c.rev)&&c.rev>0);
  ids.add(c.id);
  need(Object.hasOwn(KINDS,c.kind)&&typeof c.kind==='string'&&Object.hasOwn(ROUTE,c.visibility)&&typeof c.visibility==='string');
  need(str(c.title,500,true)&&str(c.evidence,800)&&str(c.note,4000)&&isObject(c.fields));
  const fields=keys(c.kind);
  need(Object.keys(c.fields).every(k=>fields.includes(k))&&fields.every(k=>str(c.fields[k],30000)));
  need(fields.some(k=>c.fields[k].trim()),'Enter some story material');
  if(c.origin){
   sourceValid(c.origin);
   const k=JSON.stringify([c.origin.type,c.origin.id]);
   const ref=JSON.stringify([k,c.origin.revision]);
   need(!sources.has(ref),'This revision is already on this timeline');
   sources.add(ref);
   if(c.visibility!=='private'){
    need(!approved.has(k),'Move the older version of this source to Private first');
    approved.add(k);
   }
  }
  if(c.kind==='cue'){
   need(c.fields.trigger.split(',').some(s=>s.trim())&&c.fields.scene.trim()&&c.fields.choices.trim(),'Add a trigger, an observable change and a choice');
  }
  if(c.visibility!=='private'){
   need(c.confirmed===true,'Review this material before sharing');
   if(['memory','issue'].includes(c.kind))need(c.evidence.trim(),'A confirmed correction or memory needs an evidence reference');
   if(c.kind==='story'){
    need(!brief,'Only one story brief can be active. Make the current brief private first.');
    brief=true;
   }
  }
 }
 return true;
}
function revise(author,card){
 const a=author||empty();validate(a);
 const prev=a.cards.find(x=>x.id===card.id);
 need(!prev||prev.rev===card.rev,'A newer version exists. Reopen the card.');
 const saved={...card,rev:(prev?.rev||0)+1};
 const next={...a,revision:a.revision+1,cards:prev?a.cards.map(x=>x.id===card.id?saved:x):[saved,...a.cards]};
 validate(next);return next;
}
function incoming(author,raw,selected,id){
 const p=packet(raw),a=author||empty();validate(a);
 need(!duplicate(a,p),'This revision is already on this timeline');
 const rows=Object.entries(p.fields).filter(([k,v])=>selected.includes(k)&&v.trim());
 need(rows.length,'Select at least one field');
 const kind=p.type==='return'?'story':p.type;
 const fields=Object.fromEntries(keys(kind).map(k=>[k,'']));
 for(const [k,v] of rows){
  if(kind==='story'&&Object.hasOwn(fields,k))fields[k]=v;
 }
 const other=rows.filter(([k])=>!Object.hasOwn(fields,k)||kind!=='story');
 if(other.length){
  const key=kind==='story'?'premise':'text';
  fields[key]=[fields[key],...other.map(([k,v])=>k+' · '+v)].filter(Boolean).join('\n');
 }
 return revise(a,{id,kind,title:p.title,rev:0,visibility:'private',confirmed:false,evidence:'',note:'',fields,origin:{type:p.type,id:p.id,revision:p.revision}});
}
function cueLine(c){
 return ['When '+c.fields.trigger,...[c.fields.condition].filter(Boolean).map(v=>'Check '+v),c.fields.scene,'Options, including another approach',c.fields.choices].join('\n');
}
function combine(cards){
 const obj=Object.fromEntries(BRIEF.map(k=>[k,'']));
 const story=cards.find(c=>c.kind==='story');
 if(story){obj.title=story.title;for(const k of BRIEF.slice(1))obj[k]=story.fields[k];}
 for(const c of cards){
  if(c.kind==='story')continue;
  const target=c.kind==='actor'?'cast':c.kind==='cue'?'hooks':'lore';
  const body=c.kind==='cue'?cueLine(c):c.fields.text;
  obj[target]=[obj[target],c.title+' — '+body].filter(Boolean).join('\n\n');
 }
 return obj;
}
function cardsOf(b){
 validate(b?.author);
 return b?.author?.cards||[];
}
const publicDraft=b=>combine(cardsOf(b).filter(c=>c.visibility==='public'));
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu,' ').trim();
function matches(c,text){
 const source=' '+normalize(text)+' ';
 return c.fields.trigger.split(',').map(normalize).some(key=>key&&source.includes(' '+key+' '));
}
function gm(b,action){
 const reviewed=cardsOf(b).filter(c=>c.visibility!=='private');
 if(action===undefined)action=b?.messages?.at(-1)?.role==='player'?b.messages.at(-1).text:'';
 const ready=reviewed.filter(c=>c.kind!=='cue'||matches(c,action));
 if(!ready.length)return {};
 return {guidance:'Narrate in first person from my available senses. Treat the opening as a starting suggestion only. Check the scene conditions and resolve my attempt once. Show the consequences and leave my next action open. Other actors know only what they could have learned.',...combine(ready)};
}
function outgoing(b){
 const fields=publicDraft(b);
 need(Object.values(fields).some(v=>v.trim()),'Approve at least one card for publication first');
 return packet({kind:'atlas.story.v1',type:'return',id:b.id,title:fields.title||'ATLAS story',revision:String(b.author.revision),fields});
}
const api={publicDraft,gm,outgoing,validate,packet,revise,incoming,matches};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}

const chip=(v)=>'<span class="ad-chip ad-'+v+'">'+ROUTE[v]+'</span>';
const button=(k,label,id='',style='')=>'<button type="button" data-desk="'+k+'" data-card="'+esc(id)+'" class="'+style+'">'+esc(label)+'</button>';
const guard=()=>JSON.stringify([campaign()?.id,branch()?.id,branch()?.revision,branch()?.author?.revision]);
const find=id=>cardsOf(branch()).find(c=>c.id===id);
const preview=c=>c.kind==='cue'?c.fields.scene:Object.values(c.fields).filter(v=>v.trim()).join(' · ');
const profile=c=>'<div class="writer-item"><div class="ad-meta"><span>'+KINDS[c.kind]+' · v'+c.rev+'</span>'+chip(c.visibility)+'</div><h3>'+esc(c.title)+'</h3><p>'+esc(preview(c).slice(0,220))+'</p><div class="ad-meta">'+button('edit','Review & edit',c.id,'small')+(c.visibility!=='private'?button('hide','Make private',c.id,'small quiet'):button('delete','Remove',c.id,'small quiet'))+'</div></div>';
function authorView(){
 const b=branch(),c=campaign(),a=b?.author||empty();
 const bridge=root.AtlasBridge?.panel?.()||'';
 const library='<div id="moon-library"></div>';
 if(!b)return '<div class="ad"><div class="eyebrow">Author</div><h1>Story desk</h1>'+noCampaign()+bridge+library+'</div>';
 const counts=v=>a.cards.filter(x=>x.visibility===v).length,approved=counts('gm')+counts('public');
 const editing=a.cards.find(x=>x.kind==='story'&&x.visibility!=='private')||a.cards.find(x=>x.kind==='story');
 return `<section class="ad">
 <header class="writer-banner"><div><div class="ad-over">Author &nbsp; / &nbsp; ${esc(b.label)} &nbsp; · &nbsp; Revision ${a.revision}</div>
 <h1>${esc(c.title)}</h1><p>Collect scenes and lore here. Each new card starts private.</p>
 <div class="toolbar">${button(editing?'edit':'add',editing?'Edit story brief':'Write a story brief',editing?.id||'story','primary')}${button('add','+ Scene cue','cue')}${button('add','+ Card','world')}</div></div>
 <div class="ad-numbers"><div><b>${counts('private')}</b>Private</div><div><b>${approved}</b>In play</div><div><b>${counts('public')}</b>For OOC</div></div></header>
 <div class="ad-split"><section class="card"><h2>Timeline cards</h2>
 <div class="ad-meta"><label>Show<select id="ad-filter"><option value="">All cards</option><option value="private">Private drafts</option><option value="gm">Play only</option><option value="public">Play + Publish</option></select></label>
 <label>Search<input id="ad-search" type="search" placeholder="Name or wording"></label></div>
 <div id="ad-cards">${a.cards.map(profile).join('')||'<p class="ad-guide">Start with a brief, import a Moon Cat record, or try a sample cue.</p>'}</div>
 <small>${a.cards.length} / 250 cards &nbsp; · &nbsp; ${Math.ceil(bytes(a)/1000)} / 120 KB</small></section>
 <div><section class="card ad-test"><div class="ad-over">Rehearsal</div><h2>Test a scene</h2>
 <p>Try an action to see which approved cues reach the GM. The test leaves time and resources unchanged.</p>
 <label>Player action<textarea id="ad-trial" rows="3" maxlength="2000" placeholder="I examine the bell rope."></textarea></label>
 <div class="toolbar">${button('test','Preview GM brief','','primary')}${button('sample','Try a sample cue','','quiet')}</div>
 <div aria-live="polite" id="ad-feedback"></div>
 <hr><div class="ad-meta"><button type="button" data-action="go" data-id="play">Story room ↗</button><button type="button" data-action="go" data-id="publish">OOC Publish ↗</button></div></section>
 <section class="card ad-help"><h3>Who sees each card?</h3><p>${chip('private')} Only in this desk and private backups.</p><p>${chip('gm')} Included in the GM brief when relevant.</p><p>${chip('public')} Also available to Publish and Moon Cat. Sending still requires your action.</p><small>Changing approval affects future drafts. Already copied text and existing links need a separate update.</small></section></div></div>
 ${bridge}${library}</section>`;
}
const sample={kind:'cue',title:'The bell under the bridge',fields:{trigger:'bell rope, tug the bell, bell tower',condition:'The tide is out and the watch has not arrived.',scene:'A second rope rises through the mud, wet and freshly knotted. Across the canal a lantern goes out.',choices:'Follow the rope under the bridge.\nSignal to the lantern keeper.\nWait in cover and listen.'}};
const errorBox='<p id="ad-error" role="alert" class="danger"></p>';
function commit(form,change,msg){
 const key=form.dataset.guard;
 need(key===guard(),'The timeline changed. Reopen this card.');
 if(updateBranch(b=>{b.author=change(b.author)})){closeDialog();toast(msg)}
}
function editor(kind,existing,initial){
 need(branch()&&Object.hasOwn(KINDS,kind),'Open a timeline before editing');
 const card=existing||initial||{};
 const field=(key,val,max=30000,rows=3)=>`<label>${esc(NAMES[key])}<textarea name="${key}" rows="${rows}" maxlength="${max}">${esc(val||'')}</textarea></label>`;
 const options=Object.entries(KINDS).map(([k,name])=>`<option value="${k}" ${kind===k?'selected':''}>${name}</option>`).join('');
 const controls=Object.entries(ROUTE).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
 const backdrop=existing?.origin;
 openDialog(existing?'Review '+KINDS[kind].toLowerCase():'Add a card',`<form id="ad-edit" class="ad-form" data-guard="${esc(guard())}" data-id="${esc(existing?.id||'')}" data-kind="${kind}">
 <small>${esc(campaign().title)} · ${esc(branch().label)} · ${existing?'v'+existing.rev+' · '+ROUTE[existing.visibility]:'New private draft'}</small>
 ${backdrop?'<p class="mono">Source '+esc(backdrop.type)+' · '+esc(backdrop.id)+' · '+esc(backdrop.revision)+'</p>':''}
 ${existing?'':'<label>Card type<select id="ad-kind">'+options+'</select></label>'}
 <label>Title<input required maxlength="500" name="title" value="${esc(card.title??(kind==='story'?campaign().title:''))}"></label>
 ${keys(kind).map(k=>field(k,card.fields?.[k]??(k==='genre'?campaign().genre:''),30000,k==='opening'?5:3)).join('')}
 ${kind==='cue'?'<small>Use complete words. Any one phrase in the latest player action can suggest this cue. The GM checks the condition before resolving it.</small>':''}
 <div class="ad-internal"><h3>Always private</h3><label>Evidence or event reference<input name="evidence" maxlength="800" value="${esc(card.evidence||'')}" placeholder="Required for sharing continuity or corrections"></label>
 <label>Author notes and secrets<textarea maxlength="4000" name="note" rows="3">${esc(card.note||'')}</textarea></label></div>
 <label>Save for<select name="visibility" id="ad-visibility">${controls}</select></label>
 <small>Edits return to Private unless approved again. The title and all content above the private section will be included.</small>
 <label id="ad-confirm-wrap" hidden><input type="checkbox" name="confirmed">I verified the facts and approve this version for the selected audience.</label>
 ${errorBox}<button class="primary" type="submit">Save card</button></form>`);
}
function receive(raw){
 const p=packet(raw),b=branch();
 need(b,'Choose a campaign and timeline before importing');
 need(!$('dialog').open,'Finish the current dialog and select the transfer again');
 const rows=Object.entries(p.fields).filter(([,v])=>v.trim());
 need(rows.length,'This source has no written fields');
 need(!duplicate(b.author||empty(),p),'This revision is already on this timeline');
 const prior=b.author?.cards.find(c=>sameSource(c.origin,p));
 openDialog('Review incoming material',`<form id="ad-incoming" class="ad-form" data-guard="${esc(guard())}">
 <div class="ad-over">${esc(p.type)} · ${esc(p.revision)}</div><h2>${esc(p.title)}</h2>
 <p>Choose fields to keep in <b>${esc(campaign().title)} · ${esc(b.label)}</b>. This saves the title and selected fields as a private draft. Gameplay and approved cards stay unchanged.</p>
 ${prior?'<p class="notice">This source already has another revision. Compare both before approving a replacement.</p>':''}
 <label><input type="checkbox" id="ad-all">Select all fields</label>
 ${rows.map(([k,v],i)=>`<label class="ad-select"><input type="checkbox" name="pick" value="${i}"><b>${esc(k)}</b><span>${esc(v)}</span></label>`).join('')}
 ${errorBox}<button class="primary" type="submit">Save selected fields privately</button></form>`);
 const form=$('ad-incoming');
 form.addEventListener('submit',ev=>{
  ev.preventDefault();
  try{
   const chosen=new FormData(form).getAll('pick').map(i=>rows[Number(i)][0]);
   commit(form,a=>incoming(a,p,chosen,C.ident('BLD')),'Private card saved in Author.');
  }catch(e){$('ad-error').textContent=e.message}
 });
 return true;
}
root.authorView=authorView;root.AtlasDesk={...api,receive};
function refreshCards(){
 const q=$('ad-search').value.toLowerCase(),aud=$('ad-filter').value;
 $('ad-cards').innerHTML=cardsOf(branch()).filter(c=>(!aud||c.visibility===aud)&&[c.title,KINDS[c.kind],...Object.values(c.fields)].join(' ').toLowerCase().includes(q)).map(profile).join('')||'<p class="ad-guide">No matching cards.</p>';
}
document.addEventListener('input',ev=>{if(ev.target.id==='ad-search')refreshCards()});
document.addEventListener('change',ev=>{
 const e=ev.target;
 if(e.id==='ad-filter')refreshCards();
 if(e.id==='ad-kind'){
  const before=e.form.dataset.kind;
  if(e.form.querySelector('textarea:invalid')||Array.from(e.form.querySelectorAll('textarea, input[type=text], input:not([type])')).some(x=>x.value!==x.defaultValue)){
   if(!confirm('Switch card type and discard unsaved text?')){e.value=before;return}
  }
  editor(e.value);
 }
 if(e.id==='ad-visibility'){
  $('ad-confirm-wrap').hidden=e.value==='private';
  e.form.elements.confirmed.checked=false;
  e.form.elements.confirmed.required=e.value!=='private';
 }
 if(e.id==='ad-all')for(const box of e.form.querySelectorAll('input[name="pick"]'))box.checked=e.checked;
});
document.addEventListener('submit',ev=>{
 const form=ev.target;if(form.id!=='ad-edit')return;ev.preventDefault();
 try{
  const d=Object.fromEntries(new FormData(form)),kind=form.dataset.kind;
  const previous=form.dataset.id?find(form.dataset.id):null;
  const card={id:previous?.id||C.ident('BLD'),kind,title:d.title.trim(),visibility:d.visibility,confirmed:d.visibility!=='private'&&d.confirmed==='on',evidence:d.evidence.trim(),note:d.note.trim(),rev:previous?.rev||0,fields:Object.fromEntries(keys(kind).map(k=>[k,d[k].trim()]))};
  if(previous?.origin)card.origin=previous.origin;
  commit(form,a=>revise(a,card),'Card saved · '+ROUTE[card.visibility]);
 }catch(e){$('ad-error').textContent=e.message}
});
document.addEventListener('click',ev=>{
 const el=ev.target.closest('[data-desk]');if(!el)return;
 try{
  const op=el.dataset.desk,id=el.dataset.card,b=branch(),c=find(id);
  if(op==='add')editor(id);
  if(op==='edit'&&c)editor(c.kind,c);
  if(op==='sample')editor('cue',null,sample);
  if(op==='delete'&&c?.visibility==='private'&&confirm('Remove this private card from this timeline?')){
   updateBranch(x=>{x.author.cards=x.author.cards.filter(t=>t.id!==id);x.author.revision++});
  }
  if(op==='hide'&&c)updateBranch(x=>{x.author=revise(x.author,{...c,visibility:'private',confirmed:false})});
  if(op==='test'){
   const text=$('ad-trial').value.trim(),ready=gm(b,text);
   const count=cardsOf(b).filter(t=>t.kind==='cue'&&t.visibility!=='private'&&matches(t,text)).length;
   $('ad-feedback').innerHTML='<p aria-live="polite">'+count+' matching cue'+(count===1?'':'s')+'</p>'+(ready.guidance?'<div class="ad-brief">'+Object.values(ready).filter(Boolean).map(esc).join('\n\n')+'</div>'+button('copy','Copy GM brief'):'<p class="muted">Approve a brief for play or try a trigger from an approved scene cue.</p>');
  }
  if(op==='copy')copy($('ad-feedback').querySelector('.ad-brief').textContent);
 }catch(e){toast(e.message)}
});
})(typeof window==='undefined'?globalThis:window);
