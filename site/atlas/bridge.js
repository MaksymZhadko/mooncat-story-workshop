/* Ephemeral research shelf. Only reviewed cards are written to a branch. */
(function(){
'use strict';
const {workshop:origin,login}=JSON.parse($('atlas-account')?.textContent||'{}');
const active=()=>!memberPage||window.AtlasCloud?.eligible();
let peer,nonce,rows=[],ready=false,kind='',query='',page=0;
function send(action,extra={}){
 if(peer&&!peer.closed)peer.postMessage({channel:'mooncat.v1',nonce,action,...extra},origin);
}
function reset(){
 send('disconnect');peer=null;nonce=null;ready=false;rows=[];page=0;kind=query='';
}
function load(list){
 if(!Array.isArray(list)||list.length>8000)throw Error('Expected up to 8,000 research cards');
 const checked=list.map(window.AtlasDesk.packet);
 if(!active())return;
 rows=checked;page=0;kind=query='';mount();
}
window.addEventListener('message',e=>{
 const m=e.data;
 if(!active()||!peer||e.source!==peer||e.origin!==origin||m?.channel!=='mooncat.v1'||m.nonce!==nonce)return;
 try{
  if(m.action==='ready')send('hello',{account:'@'+login});
  if(m.action==='library'){load(m.rows);ready=true;mount();toast('Moon Cat connected. Review a card before saving.')}
  if(m.action==='decline'){reset();mount()}
 }catch(err){toast(err.message)}
});
window.addEventListener('pagehide',()=>{reset();mount()});
const btn=(a,l)=>'<button type="button" data-moon="'+a+'">'+l+'</button>';
function panel(){
 return '<div class="moonBox"><div class="eyebrow">Moon Cat / Research</div><h3>Workshop library</h3><p>Browse a temporary copy. Only cards you review and save enter this timeline.</p><div class="toolbar">'+(origin?btn('connect','Connect Moon Cat ↗'):'')+btn('file','Open private library')+btn('save','Export approved brief')+'<input hidden type="file" id="moon-file" accept=".json"><span id="moon-tools"></span></div></div>';
}
function mount(){
 if(!active())return;
 const modes=$('modes');
 if(modes)modes.innerHTML=[['play','Play'],['author','Author'],['publish','OOC Publish']].map(([id,label],i)=>'<button data-action="go" data-id="'+(id==='play'&&!branch()?'discover':id)+'" aria-pressed="'+((['author','publish'].includes(route)?route:'play')===id)+'"><small>0'+(i+1)+'</small> '+label+'</button>').join('');
 if($('op-library')&&branch())$('op-library').dataset.atlasTarget=campaign().id+'/'+branch().id;
 if($('op-reply')&&branch())$('op-reply').dataset.atlasTarget=campaign().id+'/'+branch().id;
 if($('moon-tools'))$('moon-tools').innerHTML=(ready?btn('refresh','Refresh ↗')+btn('return','Send brief ↗'):'')+(rows.length||peer?btn('clear','Disconnect'):'');
 const node=$('moon-library');if(!node)return;
 node.innerHTML=rows.length?'<section class="moonBox"><h3>'+rows.length+' research cards</h3><div class="toolbar"><input type="search" placeholder="Search names, settings, IDs…" aria-label="Search Moon Cat" id="moon-q"><select id="moon-kind" aria-label="Research type"><option value="">All collections</option>'+Array.from(new Set(rows.map(r=>r.type))).map(k=>'<option>'+esc(k)+'</option>').join('')+'</select></div><div id="moon-list"></div></section>':'';
 if(rows.length){
  const q=$('moon-q'),k=$('moon-kind');q.value=query;k.value=kind;
  q.oninput=k.onchange=()=>{query=q.value;kind=k.value;page=0;show()};show();
 }
}
function show(){
 const list=rows.map((r,i)=>({r,i})).filter(({r})=>(!kind||r.type===kind)&&JSON.stringify(r).toLowerCase().includes(query.toLowerCase()));
 $('moon-list').innerHTML='<div class="toolbar">'+(page?btn('prev','Previous'):'')+'<span>'+list.length+' matches · page '+(page+1)+'</span>'+(list.length>(page+1)*8?btn('next','Next'):'')+'</div>'+list.slice(page*8,page*8+8).map(({r,i})=>btn(i,'<small>'+esc(r.type)+' · '+esc(r.id)+'</small><br>'+esc(r.title)+' ↗')).join('');
}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-moon]')?.dataset.moon;if(!active()||a===undefined)return;
 try{
  if(a==='connect'&&origin){
   reset();nonce=crypto.randomUUID().replaceAll('-','');peer=window.open(origin+'/workshop.html#atlas-'+nonce,'_blank');mount();
   if(!peer)throw Error('Allow popups or open a private library file.');
  }else if(a==='clear'){reset();mount()}
  else if(a==='file'){
   const file=$('moon-file');file.value='';
   file.onchange=async()=>{try{const f=file.files[0];if(!f)return;if(f.size>12000000)throw Error('Select a library under 12 MB');
    const data=JSON.parse(await f.text());if(!active()||!file.isConnected)return;
    if(data.kind!=='mooncat.library.v1')throw Error('Choose Download selected library in Moon Cat.');
    reset();load(data.rows)
   }catch(err){toast(err.message)}};file.click();
  }else if(a==='next'||a==='prev'){page+=a==='next'?1:-1;show()}
  else if(a==='save'||a==='return'){
   const packet=AtlasDesk.outgoing(branch());
   if(a==='save')download('ATLAS-brief.json',JSON.stringify(packet));
   else if(!peer||peer.closed||!ready)throw Error('Reconnect Moon Cat first.');
   else if(confirm('Send this approved brief to Moon Cat for review?\n\n'+Object.values(packet.fields).join('\n'))){send('return',{packet});peer.focus()}
  }else if(a==='refresh'&&ready){send('refresh');peer.focus()}
  else if(/^\d+$/.test(a))AtlasDesk.receive(rows[Number(a)]);
 }catch(err){toast(err.message)}
});
window.AtlasBridge={panel,mount,reset};
})();
