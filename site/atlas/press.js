(function(){
'use strict';
const G=window.MoonGM,P=window.AtlasPublish,base='https://kurobane-forty-houses.catela.chatgpt.site/',key='moon.shelf.books.1',slot='moon.shelf.cast.1';
const artBase='https://kurobane-art.diperegames.workers.dev/v2/';
const link=(p,label)=>'<a href="'+base+p+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>';
const btn=(k,label)=>'<button type="button" data-press="'+esc(k)+'">'+esc(label)+'</button>';
const fields={title:'Title',hook:'Hook',genre:'Genre',premise:'Premise and conflict',cast:'NPCs · identity, voice, goal, evidence, outfit',lore:'World, law and cost',opening:'First-person intro',hooks:'Choices and ending conditions',prompt:'GM instructions',description:'Shelf description',media:'Art and SFX'};
const read=k=>JSON.parse(localStorage.getItem(k)||'{}');
const labels={lands:'World & cultivation',people:'7,900 NPCs',arts:'3,789 arts & Qi'};
const buttons=()=>Object.entries(labels).map(([k,v])=>btn('matrix/'+k,v)).join('')+btn('matrix/gm','GM rules & checks')+btn('matrix/all','Load all 13 sheets')+btn('cast','Direct an NPC');
let pool={},active='';
const get=k=>pool[k]??=(fetch('./'+k+'.json').then(r=>{if(!r.ok)throw Error('Worksheet unavailable');return r.json()}).catch(e=>{delete pool[k];throw e}));
function shelf(q,genre){
 let html='';
 if((!genre||['Murim','Dark fantasy'].includes(genre))&&'kurobane family the two heirs ren pay grandfather sebastian murim dark fantasy yomikage hakaigo kasane'.includes(q))
 html='<section class="feature19"><a href="'+base+'" target="_blank" rel="noopener"><img src="cover.webp" width="168" style="width:clamp(95px,22vw,168px);max-width:100%;border-radius:5px" alt="The Two Heirs cover"></a><article><div class="gilt19">Murim · House 01</div><h2>Kurobane Family<br>The Two Heirs</h2><p>Five men carried my grandmother. The ledger paid six. Whoever collected the last wage knows which child went home.</p><div class="links19">'+link('','Open book')+link('academy.html?heir=ren#Strips','I · Ren')+link('academy.html?heir=pay#Strips','II · Pay')+link('gallery.html','Portraits')+btn('tools','Matrix & GM')+'</div></article></section>';
 try{for(const [id,b] of Object.entries(read(key)))if(!genre&&[b.title,b.genre,b.cast].join(' ').toLowerCase().includes(q))html+='<article class="card"><small>Local shelf · '+esc(b.genre)+'</small><h2>'+esc(b.title)+'</h2><p>'+esc(b.hook)+'</p>'+btn('edit/'+id,'Open draft')+'</article>'}catch{}
 return html;
}
function tools(){
 openDialog('Kurobane · Director', '<p>Choose a volume to load into Rules matrix. Private workbooks stay separate. For trade, edit Delay in KB Districts. A pass margin of zero or more succeeds in GM Checks.</p><div class="toolbar">'+buttons()+'</div><p>'+link('atlas.html','Districts & ruins')+' · '+link('index.html#trees/H01','Family trees')+' · '+link('academy.html#Realms','Realms')+'</p><h3>Book first</h3><p>Save a draft on this device, review the NPCs and rules, then prepare a text packet for OOC. This never posts automatically.</p>'+btn('new','New shelf book')+btn('ren','Adapt Ren')+btn('pay','Adapt Pay')+btn('script','Download GM script'));
}
function draft(route){
 const b=Object.assign(P.fresh(),{prompt:G.script});
 if(!['ren','pay'].includes(route))return b;
 return Object.assign(b,{title:'Kurobane Family The Two Heirs',genre:'Murim',hook:'Five bearers. Six wages. Two heirs.',premise:'Father switched his children at birth. Only the maternal patriarch disputes the register. A burial guild buys titles under erased names. The winter ferry feeds a war between sects.',cast:'Ren, 18, temple healer. Pay, 18, favored and calculating. Sebastian serves Grandfather. Mother protects Pay. Father controls the seal. The player controls '+(route==='ren'?'Ren':'Pay')+'.',lore:'Kinship, registration and authority are separate. Verify independent records. Win two of Ink, Rice and Steel. D03 18:00 steward hearing. A porter earns two copper an hour.',opening:route==='ren'?'D01 · 15:10 · Yomikage temple\nThe incense flares. A man bows in the doorway behind Grandmother’s tablet. “Young master. I’ve come to take you home.”':'D01 · 17:40 · Kasane\nI stand between my parents. The doors part. Grandfather leads a stranger over our threshold. Father says, “Welcome home.” Mother tightens her grip on my sleeve.',hooks:'Refuse, bargain, investigate or seize the vote. No forced redemption. HP below zero ends play. Zero allows rescue. Earned conclusions from turn 500. Leave unresolved play open.',description:'A funeral receipt threatens a dynasty. Trace the missing bearer or bury the witness before the household votes.',media:base+'gallery.html · Use '+artBase+'ID/N/C.svg for the visible speaker. Ren K-P and Pay K-H use K-PF and K-HF in the female timeline. Keep the same ID throughout. Never voice the player or show them as an NPC. N is the visible expression, 1–27 in GM Faces order ('+G.moods.join(', ')+'). C is the persistent garment, initially 0 for the profile outfit, then 1–24 in GM Costume order ('+G.wear.join(', ')+'). Change N alone on a reaction. Change C only after putting on available clothes or a justified change with enough elapsed time. If the image fails, use text and retain the same ID, N and C.'});
}
function edit(id,b){
 active=id;
 openDialog('Book → Shelf → OOC',Object.entries(fields).map(([k,v])=>'<label>'+v+'<textarea rows="'+(k==='prompt'?7:2)+'" data-page="'+k+'">'+esc(b[k])+'</textarea></label>').join('')+'<div class="toolbar">'+btn('save','Save book')+btn('packet','Prepare OOC text')+btn('stage','Stage in OOC Publish')+'</div><p id="press-msg" role="status"></p>');
}
function save(packet){
 const b=P.fresh();document.querySelectorAll('[data-page]').forEach(e=>b[e.dataset.page]=e.value.trim());
 if(!b.title)throw Error('Name the book first.');
 const all=read(key);
 if(packet){
 if(!active||JSON.stringify(all[active])!==JSON.stringify(b))throw Error('Save this revision to the shelf first.');
 if(!b.cast||!b.lore||!b.hooks)throw Error('Complete the cast, world and ending gates.');
 if(packet==='stage')return P.fromShelf(b);download('Atlas-OOC.txt',P.story(b),'text/plain');$('press-msg').textContent='Validated and exported for OOC review.';return;
 }
 active=active||crypto.randomUUID();all[active]=b;localStorage.setItem(key,JSON.stringify(all));$('press-msg').textContent='Saved locally. Review before transfer.';if(route==='shelf')render();
}
function frame(p,routeId,avatar,s){
 const id=p[0],heir=id==='K-H'||id==='K-P';
 const actor=heir&&avatar==='F'?id+'F':id,player=routeId==='I'?'K-P':'K-H';
 const src=artBase+actor+'/'+(s.mood+1)+'/'+(s.look+1)+'.svg';
 const url='index.html?person='+encodeURIComponent(id)+(heir?'&sex='+avatar:'')+'&mood='+encodeURIComponent(G.moods[s.mood].toLowerCase())+(s.look<0?'':'&look='+encodeURIComponent(G.wear[s.look].toLowerCase()))+'#cast/'+p[2];
 return {actor,src,url,controlled:id===player};
}
async function cast(){
 const rows=(await get('people'))['KB People'].slice(1).sort((a,b)=>Number(b[8]==='Yes')-Number(a[8]==='Yes'));
 const choices=(list,i)=>list.map((m,k)=>'<option value="'+k+'" '+(k===i?'selected':'')+'>'+esc(m)+'</option>').join('');
 const pageSize=80;
 let matches=[],page=0;
 openDialog('NPC direction · local rehearsal',
 '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(165px,100%),1fr));gap:8px">'+
 '<label>Opening<select id="kc-route"><option value="I">I · I play Ren</option><option value="II">II · I play Pay</option></select></label>'+
 '<label>Heir timeline<select id="kc-avatar"><option value="M">Male heirs</option><option value="F">Female heirs</option></select></label>'+
 '<label>Show<select id="kc-tier"><option value="all">All 7,900</option><option value="key">700 key actors</option><option value="rest">7,200 others</option></select></label></div>'+
 '<input type="search" id="kc-query" aria-label="Name, ID, house or office" placeholder="Name, ID, house or office"><select id="kc-id" aria-label="Select NPC" style="max-width:100%;width:100%"></select>'+
 '<div class="toolbar"><button type="button" id="kc-prev" aria-label="Previous actors">‹</button><small id="kc-count" role="status"></small><button type="button" id="kc-next" aria-label="Next actors">›</button></div>'+
 '<div id="kc-body" style="overflow-wrap:anywhere"></div>'+
 '<small>Each opening and heir timeline saves separately on this device. Portraits use shared painted layers and individual expression studies for selected actors.</small>');
 const picker=$('kc-id'),q=$('kc-query'),timeline=$('kc-avatar'),opening=$('kc-route'),body=$('kc-body');
 function show(){
  const selected=picker.value,p=matches.find(x=>x[0]===selected);
  if(!p){body.textContent='No matching profile.';return}
  const routeId=opening.value,avatar=timeline.value,lane=slot+'.'+routeId+(avatar==='F'?'.F':'');
  const s=G.step(read(lane)[selected]||{mood:selected==='K-H'?1:0},{});
  const {actor,src,url,controlled}=frame(p,routeId,avatar,s),label=G.wear[s.look]||'Signature outfit';
  const story=actor==='K-HF'?p[11].replace('on a boy','on a girl'):p[11];
  body.innerHTML='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(225px,100%),1fr));gap:12px;align-items:start;margin:12px 0">'+
   '<div style="display:grid;justify-items:center;gap:8px;min-width:0">'+
   '<small>'+esc(p[2])+' · '+esc(p[5])+' · '+esc(p[7])+' · '+(p[8]==='Yes'?'Key':'Cast')+'</small>'+
   '<a href="'+src+'" target="_blank" rel="noopener"><img id="kc-img" style="display:block;width:182px;max-width:100%;aspect-ratio:320/424;object-fit:contain;border-radius:10px" alt="'+esc(p[1]+' · '+G.moods[s.mood]+' · '+label)+'" src="'+src+'"></a>'+
   '<small>'+esc(actor)+' · '+(controlled?'Player preview · never voice this character':'Speaker')+'</small>'+
   '<b>'+G.moods[s.mood]+' · '+label+'</b><small>'+esc(s.reason)+'</small>'+link(url,'View portrait & family')+'</div>'+
   '<div style="min-width:0"><h3>'+esc(p[1])+' · '+esc(p[3])+'</h3>'+
   '<label>Visible reaction<select id="kc-m">'+choices(G.moods,s.mood)+'</select></label>'+
   '<label>Action<select id="kc-a"><option value="">Dialogue only</option><option value="dressed">Put on garment</option><option value="transition">Offscreen change</option></select></label>'+
   '<div id="kc-change" hidden><label>Garment<select id="kc-w">'+choices(G.wear,s.look)+'</select></label>'+
   '<label><input type="checkbox" id="kc-ok"> Garment available</label>'+
   '<label>Reason or witnessed action<input id="kc-r" placeholder="Reason or witnessed action"></label>'+
   '<label id="kc-time" hidden>Elapsed minutes<input id="kc-t" type="number" min="1" placeholder="Elapsed minutes"></label></div>'+
   '<button type="button" id="kc-run">Apply beat</button><p id="kc-status" role="status"></p></div></div>'+
   '<strong>'+esc(p[6])+'</strong><p>'+esc(story)+'</p><p>'+esc(p[10])+'</p><small>'+esc(p[9])+'</small><hr>';
  const action=$('kc-a'),img=$('kc-img');
  img.onerror=()=>{if(img.isConnected)$('kc-status').textContent='Portrait unavailable. Open the book to see this expression and garment.'};
  action.onchange=()=>{$('kc-change').hidden=!action.value;$('kc-time').hidden=action.value!=='transition'};
  $('kc-run').onclick=()=>{
   const e={visible:+$('kc-m').value,action:action.value,look:+$('kc-w').value,available:$('kc-ok').checked,reason:$('kc-r').value,minutes:+$('kc-t').value};
   const denied=e.action&&(!e.available||!e.reason.trim()||(e.action==='transition'&&!(e.minutes>0)));
   const all=read(lane);all[selected]=G.step(s,e);
   try{localStorage.setItem(lane,JSON.stringify(all))}catch{$('kc-status').textContent='Storage unavailable. The beat was not saved.';return}
   show();$('kc-status').textContent=denied?'Reaction saved. Clothing held. Confirm availability and describe the change. Offscreen changes also require elapsed minutes.':all[selected].look===s.look?'Reaction saved. Clothing held.':'Changed and saved.';
  };
 }
 function list(){
  const start=page*pageSize,a=matches.slice(start,start+pageSize);
  picker.innerHTML=a.map(p=>'<option value="'+esc(p[0])+'">'+esc(p[0]+' · '+p[1])+'</option>').join('');
  $('kc-prev').disabled=page===0;$('kc-next').disabled=start+a.length>=matches.length;
  $('kc-count').textContent=matches.length?(start+1)+'–'+(start+a.length)+' of '+matches.length:'0 results';
  show();
 }
 function query(){
  const tier=$('kc-tier').value,term=q.value.trim().toLowerCase(),alias=term==='k-hf'||term==='k-pf';
  if(alias)timeline.value='F';
  matches=rows.filter(p=>tier==='all'||(tier==='key')===(p[8]==='Yes')).filter(p=>alias?p[0]+'F'===term.toUpperCase():[p[0],p[1],p[2],p[5],p[6]].join(' ').toLowerCase().includes(term));
  if(term){
   const priority=p=>p[0].toLowerCase()===term?0:p[1].toLowerCase().split(' · ')[0]===term?1:p[1].toLowerCase().split(' ')[0]===term?2:3;
   matches.sort((a,b)=>priority(a)-priority(b));
  }
  page=0;list();
 }
 $('kc-prev').onclick=()=>{if(page>0){page--;list()}};
 $('kc-next').onclick=()=>{if((page+1)*pageSize<matches.length){page++;list()}};
 picker.onchange=opening.onchange=show;
 timeline.onchange=()=>{if(/^k-[hp]f$/i.test(q.value.trim())&&timeline.value==='M'){q.value=picker.value;query()}else show()};
 $('kc-tier').onchange=q.oninput=query;query();
}
document.addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-press]');if(!b)return;
 const [op,id]=b.dataset.press.split('/');
 try{
 if(op==='tools')tools();
 if(op==='cast')await cast();
 if(op==='script')download('Atlas-GM.txt',G.script,'text/plain');
 if(op==='matrix'){b.disabled=true;const rows=id==='all'?Object.assign({},G.sheets(),...await Promise.all(Object.keys(labels).map(get))):id==='gm'?G.sheets():await get(id);if(!b.isConnected)return;window.moonMatrix(rows)}
 if(['ren','pay','new'].includes(op))edit('',draft(op));
 if(op==='edit')edit(id,read(key)[id]);
 if(['save','packet','stage'].includes(op))save(op==='save'?false:op);
 }catch(e){if($('press-msg'))$('press-msg').textContent=e.message;else toast(e.message)}finally{b.disabled=false}
});
window.MoonPress={shelf,btn,draft,frame};
})();
