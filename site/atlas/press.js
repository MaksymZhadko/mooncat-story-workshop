(function(){
'use strict';
const G=window.MoonGM,P=window.AtlasPublish,base='https://kurobane-forty-houses.catela.chatgpt.site/',key='moon.shelf.books.1',slot='moon.shelf.cast.1';
const link=(p,label)=>'<a href="'+base+p+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>';
const btn=(k,label)=>'<button type="button" data-press="'+esc(k)+'">'+esc(label)+'</button>';
const fields={title:'Title',hook:'Hook',genre:'Genre',premise:'Premise and conflict',cast:'NPCs · identity, voice, goal, evidence, outfit',lore:'World, law and cost',opening:'First-person intro',hooks:'Choices and ending conditions',prompt:'GM instructions',description:'Shelf description',media:'Art and SFX'};
const read=k=>JSON.parse(localStorage.getItem(k)||'{}');
const labels={lands:'World & cultivation',people:'7,900 NPCs',arts:'3,789 arts & Qi'};
const buttons=()=>Object.entries(labels).map(([k,v])=>btn('matrix/'+k,v)).join('')+btn('matrix/gm','GM rules & checks')+btn('matrix/all','Load all 13 sheets')+btn('cast','Direct an NPC');
let pool={},active='',selected='K-P';
const get=k=>pool[k]??=(fetch('./'+k+'.json').then(r=>{if(!r.ok)throw Error('Worksheet unavailable');return r.json()}).catch(e=>{delete pool[k];throw e}));
function shelf(q,genre){
 let html='';
 if((!genre||['Murim','Dark fantasy'].includes(genre))&&'kurobane family the two heirs ren pay grandfather sebastian murim dark fantasy yomikage hakaigo kasane'.includes(q))
 html='<section class="feature19"><a href="'+base+'" target="_blank" rel="noopener"><img src="./cover.webp" width="168" style="width:clamp(95px,22vw,168px);max-width:100%;border-radius:5px" alt="The Two Heirs cover"></a><article><div class="gilt19">Murim · House 01</div><h2>Kurobane Family<br>The Two Heirs</h2><p>Five men carried my grandmother. The ledger paid six. Whoever collected the last wage knows which child went home.</p><div class="links19">'+link('','Open book')+link('academy.html?heir=ren#Strips','I · Ren')+link('academy.html?heir=pay#Strips','II · Pay')+link('gallery.html','Portraits')+btn('tools','Matrix & GM')+'</div></article></section>';
 try{for(const [id,b] of Object.entries(read(key)))if(!genre&&[b.title,b.genre,b.cast].join(' ').toLowerCase().includes(q))html+='<article class="card"><small>Local shelf · '+esc(b.genre)+'</small><h2>'+esc(b.title)+'</h2><p>'+esc(b.hook)+'</p>'+btn('edit/'+id,'Open draft')+'</article>'}catch{}
 return html;
}
function tools(){
 openDialog('Kurobane · Director', '<p>Choose a volume to load into Rules matrix. Private workbooks stay separate. For trade, edit Delay in KB Districts. A pass margin of zero or more succeeds in GM Checks.</p><div class="toolbar">'+buttons()+'</div><p>'+link('atlas.html','Districts & ruins')+' · '+link('index.html#trees/H01','Family trees')+' · '+link('academy.html#Realms','Realms')+'</p><h3>Book first</h3><p>Save a draft on this device, review the NPCs and rules, then prepare a text packet for OOC. This never posts automatically.</p>'+btn('new','New shelf book')+btn('ren','Adapt Ren')+btn('pay','Adapt Pay')+btn('script','Download GM script'));
}
function draft(route){
 const b=Object.assign(P.fresh(),{prompt:G.script});
 if(!['ren','pay'].includes(route))return b;
 return Object.assign(b,{title:'Kurobane Family The Two Heirs',genre:'Murim',hook:'Five bearers. Six wages. Two heirs.',premise:'Father switched his children at birth. Only the maternal patriarch disputes the register. A burial guild buys titles under erased names. The winter ferry feeds a war between sects.',cast:'Ren, 18, temple healer. Pay, 18, favored and calculating. Sebastian serves Grandfather. Mother protects Pay. Father controls the seal. The player controls '+(route==='ren'?'Ren':'Pay')+'.',lore:'Kinship, registration and authority are separate. Verify independent records. Win two of Ink, Rice and Steel. D03 18:00 steward hearing. A porter earns two copper an hour.',opening:route==='ren'?'D01 · 15:10 · Yomikage temple\nThe incense flares. A man bows in the doorway behind Grandmother’s tablet. “Young master. I’ve come to take you home.”':'D01 · 17:40 · Kasane\nI stand between my parents. The doors part. Grandfather leads a stranger over our threshold. Father says, “Welcome home.” Mother tightens her grip on my sleeve.',hooks:'Refuse, bargain, investigate or seize the vote. No forced redemption. HP below zero ends play. Zero allows rescue. Earned conclusions from turn 500. Leave unresolved play open.',description:'A funeral receipt threatens a dynasty. Trace the missing bearer or bury the witness before the household votes.',media:base+'gallery.html · Stay in one outfit. Face numbers 1–27 follow the GM Faces sheet.'});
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
async function cast(){
 const rows=(await get('people'))['KB People'].slice(1);
 const choices=(list,i)=>list.map((m,k)=>'<option value="'+k+'" '+(k===i?'selected':'')+'>'+esc(m)+'</option>').join('');
 openDialog('NPC direction · local rehearsal','<input type="search" id="kc-query" placeholder="Name, ID, house or office"><select id="kc-id" aria-label="Select NPC"></select><div id="kc-body"></div>');
 const picker=$('kc-id'),q=$('kc-query');
 function show(){
 const p=rows.find(x=>x[0]===selected);if(!p)return;
 const s=G.step(read(slot)[selected],{}),house=selected.startsWith('K-');
 const url='index.html?person='+encodeURIComponent(selected)+(s.look<0&&house?'&plate='+(s.mood+1):'&look='+encodeURIComponent(G.wear[Math.max(0,s.look)].toLowerCase())+'&mood='+G.moods[s.mood].toLowerCase())+'#cast/'+p[2];
 $('kc-body').innerHTML=(house&&s.look<0?'<img width="168" alt="'+G.moods[s.mood]+'" src="'+base+'art/'+selected+'/'+(s.mood+1)+'.webp">':'')+'<h3>'+esc(p[1])+' · '+esc(p[3])+' · '+esc(p[6])+'</h3><p>'+esc(p[11])+'</p><p>'+esc(p[10])+'</p><small>'+esc(p[9])+'</small><p>'+link(url,'View portrait & family')+'</p><b>'+G.moods[s.mood]+' · '+(G.wear[s.look]||'Signature outfit')+'</b> '+esc(s.reason)+'<label>Visible reaction<select id="kc-m">'+choices(G.moods,s.mood)+'</select></label><label>Action<select id="kc-a"><option value="">Dialogue only</option><option value="dressed">Put on garment</option><option value="transition">Offscreen change</option></select></label><label>Garment<select id="kc-w">'+choices(G.wear,s.look)+'</select></label><label><input type="checkbox" id="kc-ok"> Garment available</label><input id="kc-r" placeholder="Reason or witnessed action"><input id="kc-t" type="number" placeholder="Elapsed minutes"><button id="kc-run">Apply beat</button><p id="kc-status"></p>';
 $('kc-run').onclick=()=>{const all=read(slot),e={visible:+$('kc-m').value,action:$('kc-a').value,look:+$('kc-w').value,available:$('kc-ok').checked,reason:$('kc-r').value,minutes:+$('kc-t').value};all[selected]=G.step(s,e);localStorage.setItem(slot,JSON.stringify(all));show();$('kc-status').textContent=all[selected].look===s.look?'Clothing held. A change needs access, evidence and time offscreen.':'Changed and saved.'};
 }
 picker.onchange=()=>{selected=picker.value;show()};
 q.oninput=()=>{let a=rows.filter(p=>[p[0],p[1],p[2],p[5],p[6]].join(' ').toLowerCase().includes(q.value.toLowerCase())).slice(0,80);picker.innerHTML=a.map(p=>'<option value="'+esc(p[0])+'">'+esc(p[0]+' · '+p[1])+'</option>').join('');if(a.length)picker.onchange();else $('kc-body').textContent='No matching profile.'};
 const prev=selected;q.oninput();if(rows.slice(0,80).some(x=>x[0]===prev)){picker.value=prev;picker.onchange()}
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
window.MoonPress={shelf,btn,draft};
})();
