/* Shared member and public edition. Only approved public author fields reach the reader. */
function eclipse(){
'use strict';
if(window.__lunar)return;window.__lunar=true;
const css=document.createElement('style');
css.textContent=`
:root{--bg:#0c0a0c;--panel:#171417;--panel2:#211d20;--line:#3b3136;--ink:#fff9f8;--muted:#bfb2b7;--accent:#ff6277;--soft:#3e151e;--green:#ffe0e4;--radius:14px;color-scheme:dark}
body{background:#0c0a0c;color:var(--ink);font:15px/1.6 system-ui,sans-serif;letter-spacing:.005em}
body *{scrollbar-color:#593140 #120f11;scrollbar-width:thin}
#main{max-width:1560px;padding:22px clamp(16px,3vw,48px) 90px}
body .shell{grid-template-columns:228px minmax(0,1fr)}
body .rail{background:#100e10;padding:21px 13px;border-color:#30262c}
.rail .brand{padding:0 10px;gap:10px;margin:0 0 24px;letter-spacing:.2em;font:700 21px Georgia,serif;display:flex;align-items:center}
.brand small{display:block;letter-spacing:.22em;color:#fd8493;font:10px system-ui}
.rail .nav{gap:2px}.rail .nav button{padding:9px 11px;line-height:1.25;font-size:13px;color:#c6bbc0;text-align:left;display:flex;gap:10px;align-items:center;border-radius:8px;background:none}
.rail .nav button.active,.rail .nav button:hover{color:white;background:linear-gradient(90deg,#59172a,#2a141d);box-shadow:inset 3px 0 #f13755}
.rail .nav button b{color:#f66a7f;flex:none}.nav button[data-id=library],.nav button[data-id=world],.nav button[data-id=access]{margin-top:12px}
.rail-bottom{color:var(--muted)}body .top{height:auto;min-height:62px;padding:10px clamp(16px,3vw,48px);background:#100e10f7;gap:12px;z-index:8}
body .top-status{font-size:12px;color:#e9bbc4}.top .primary{padding:9px 15px}.top-name{font-weight:600}
body #modes{border:none;border-bottom:1px solid var(--line);margin:0 clamp(16px,3vw,48px);background:none;padding:0;gap:24px;border-radius:0}
body #modes button{border-radius:0;padding:16px 8px;color:#c5b6ba;font-size:15px;display:flex;gap:9px;align-items:center;justify-content:center}
body #modes button[aria-pressed=true]{color:white;background:linear-gradient(transparent,#42142166);border-color:transparent;border-bottom:2px solid #ff345c}
body #modes button svg{width:25px;height:25px;color:#ff526c}
body button,body select,body textarea,body input{border-color:#44363e;color:#fff8f8;background:#211b20;border-radius:9px;max-width:100%}
body :is(input,textarea,select){background:#100e11;border-color:#473a40}
body button:hover,body button:focus-visible,body a:focus-visible{border-color:#ff7388;outline-color:#ff7388}
body .primary,#main button.primary,dialog button.primary{background:#bf1736;border:1px solid #f03955;color:#fff;box-shadow:0 3px 18px #b4052426;font-weight:680}
body .primary:hover,#main button.primary:hover{background:#db1539}
body a,#main a{color:#ff93a3;text-underline-offset:3px}
#main :is(.card,.lx-block,.cloud-box,.moonBox,.genre-card,.op-proof,.list-entry,.message,.notice,.empty,.composer,.reader,.writer-item,.r-card,.op-item,.launch-grid button),body dialog{background:#181518;border-color:#392f35;color:#fffafa}
#main :is(.message.player,.pill,.active,.op-steps [aria-current],.chips button.active,.on,.good){background:#3a1722;color:#ffced7;border-color:#793147}
#main :is(.muted,small,.footnote,.message-header,.op-field label){color:#c9bbc0}
#main :is(.eyebrow,.launch-grid i),.eyebrow{color:#fa778b;font:650 11px/1.6 system-ui;letter-spacing:.19em;text-transform:uppercase}
#main h1,.reading h1{font:normal clamp(34px,4.5vw,66px)/1.02 Georgia,serif;letter-spacing:-.04em;margin:8px 0 18px}
#main h2{font-size:clamp(19px,2vw,26px);line-height:1.23;letter-spacing:-.02em}
#main h3{line-height:1.25}#main :is(article,section,div){min-width:0}#main,.reading{overflow-wrap:anywhere}
.lunarHero{isolation:isolate;overflow:hidden;position:relative;display:flex;align-items:center;border:1px solid #58313b;border-radius:18px;background:radial-gradient(ellipse at 78% 30%,#751729,#280e1a 45%,#140e13 78%);min-height:330px;margin-bottom:24px}
.lunarHero>svg{position:absolute;width:64%;height:100%;right:0;bottom:0;z-index:-2}
.lunarHero:before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#120e13 3%,#160e13ed 32%,transparent 66%);z-index:-1}
.lunarIntro{width:56%;padding:clamp(24px,3.4vw,56px)}
#main .lunarHero h1{font:normal clamp(34px,4.1vw,68px)/1.02 Georgia,serif;letter-spacing:-.035em;text-wrap:balance}
.lunarIntro p{color:#e0cfd4;max-width:44ch;line-height:1.55;font-size:15px}
.lunarIntro .toolbar{margin:20px 0 0}.lunarIntro .toolbar button{font-size:14px}
.stack15{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(215px,100%),1fr));gap:18px;margin-top:16px}
.stack15 .book15{padding:0;overflow:hidden;text-align:left;background:#181417;border:1px solid #413038;display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;border-radius:13px;transition:transform .18s}
.book15 svg{width:100%;display:block;aspect-ratio:1.65;background:#260d17}
.stack15 .book15:hover{transform:translateY(-3px);border-color:#ee4963}
.book15 span{display:block;padding:15px 16px 18px;color:white;line-height:1.14;font:normal 21px/1.15 Georgia,serif}
.book15 small{display:block;font:600 10px/1.5 system-ui;letter-spacing:.12em;text-transform:uppercase;margin-bottom:8px}
.lunarBar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:22px 0}
.lunarBar h2{margin:0 auto 0 0}.lunarBar input,.lunarBar select{width:auto;max-width:100%;flex:0 1 220px;margin:0}
#main .shelfTabs{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 18px}.shelfTabs button[aria-pressed=true]{background:#99152c;border-color:#fd4962}
.lore15{padding:clamp(18px,3vw,38px);background:#181418;border-radius:15px;max-width:950px;border:1px solid #422835}
.lore15 p{font:normal clamp(18px,1.7vw,22px)/1.65 Georgia,serif;color:#efe1e5;white-space:pre-wrap;max-width:70ch}
.lore15 hr{border:0;border-top:1px solid #4c333d;margin:22px 0}
#main .writer-banner{border-color:#622339;background:radial-gradient(ellipse at top right,#5e1225,transparent 70%),#1b1018}
#main .writer-banner h1{font-size:clamp(30px,4vw,52px)}
#main .ad-numbers b,#main .ad-over,#main .op-field small,#main .ad-chip{color:#ff8fa2}
#main .ad-guide,#main .op-steps button,#main .ad-chip,#main .op-library,#main .ad-numbers{background:#231920;border-color:#4d323e}
#main .op-steps button[aria-current]{background:#641a30}
#main .ad-form,#main .ad{--paper:#ff95a5}
#main .writer-banner>.ad-numbers{min-width:245px}
@media(max-width:560px){#main .writer-banner>.ad-numbers{min-width:0}.writer-banner .toolbar button{flex:auto}}
#main .cover{background:linear-gradient(142deg,#73142c,#1c1016)!important}
#main .genre-card .cover svg{width:100%;height:100%}
.oc-batch,.rating15,.audit15{border:1px solid #56303a;border-radius:14px;padding:20px;margin:16px 0;background:linear-gradient(135deg,#25151b,#171417)}
#main #oc-list{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr))}
#main .rating15 label{display:flex;align-items:center;gap:10px;color:white;font-weight:500;margin:12px 0}
.rating15 input[type=radio]{width:18px;accent-color:#fa4161;margin:0}
#audit-output{white-space:pre-line}.audit15 progress{width:100%;accent-color:#e52d4c}
#main .oc-batch input{max-width:100%}#main .batch-line{color:#ffc1ca}
#main details>summary{cursor:pointer;color:#ffb7c5;line-height:1.4;padding:12px 0}
@media(max-width:1080px){body .shell{grid-template-columns:190px minmax(0,1fr)}.lunarIntro{width:61%}.lunarHero>svg{right:-6%}}
@media(max-width:820px){body .shell{display:block}body .rail{display:none}body .top{position:relative;display:flex;flex-wrap:wrap;gap:9px;padding:13px 16px}.top .mobile-nav{display:block;width:100%;font-size:16px;margin:0}.top .top-name{display:none}.top .top-status{margin-right:auto;max-width:54%;overflow-wrap:anywhere}body #modes{position:sticky;top:0;z-index:7;background:#0e0b0df7;margin:0;gap:0}body #modes button{font-size:14px;padding:12px 2px;gap:6px}#main{padding-top:14px}.lunarBar input,.lunarBar select{flex:1 1 145px}body button{min-height:42px}body input,body textarea,body select{font-size:16px}.lunarBar h2{width:100%}}
@media(max-width:600px){.lunarHero{display:block;padding-top:168px;min-height:0}.lunarHero>svg{top:0;right:0;width:100%;height:211px}.lunarHero:before{background:linear-gradient(0deg,#160f14 0%,#160f14 calc(100% - 215px),transparent calc(100% - 146px))}.lunarIntro{padding:18px 20px 23px;width:100%}.lunarIntro p{font-size:14px;margin:10px 0}.stack15{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.book15 span{font-size:17px;padding:12px}.book15 small{letter-spacing:.07em;font-size:9px}.lunarIntro .toolbar button{flex:auto}.shelfTabs button{padding:8px 10px;font-size:13px}.oc-batch,.rating15,.audit15{padding:15px}.op-steps{overflow-x:auto}#main .grid.two{grid-template-columns:minmax(0,1fr)}}
@media(prefers-reduced-motion:reduce){.stack15 .book15:hover{transform:none}}
`;
document.head.append(css);
const mark=k=>'<svg aria-hidden="true" width="36" height="36" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">'+[
'<path d="M5 8L15 14Q20 12 25 14L35 8 33 26Q20 43 7 26Z M11 21l5 2m13-2-5 2m-6 4h4l-2 2z"/>',
'<path d="M3 5L17 13H23L37 5 32 21 35 24 20 36 5 24 8 21Z M5 24L15 25 20 35 25 25 35 24M11 18l6 4m12-4-6 4"/>',
'<path d="M24 4A16 16 0 1 0 36 26 15 15 0 0 1 24 4Z"/><path d="M30 7l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="currentColor" stroke="none"/>'
][k]+'</svg>';
function image(i=0,wide=false){
const x=wide?378:220+(i*71)%160,y=143+(i%4)*8,r=wide?120:90+(i%4)*11;
const pine=(x,y,h)=>'<path transform="translate('+x+' '+y+') scale('+h/100+')" d="M-2 0v-20l-24 4 15-19-10 2 13-22-9 3 13-22-7 4L0-100 12-69 5-72 17-51 9-53 23-33 11-35 26-16 3-19V0Z"/>';
const cat='<g transform="translate(282 313)"><path fill="#0e090e" stroke="#ffe1da" stroke-width="1.4" d="M-35-4Q-49-37-23-64L-15-84Q-35-97-29-110L-30-135-11-120Q2-124 14-119L34-131 29-104Q30-92 17-84L19-67Q42-36 28-4Z"/><path stroke="#0d080d" stroke-width="12" fill="none" stroke-linecap="round" d="M-16-8Q-112 6-110-34C-108-67-72-47-86-35"/><path fill="#ff4357" d="M-16-81L18-84 20-77-18-74Z M-15-79Q-60-85-74-70L-66-68-85-59Q-51-66-15-75Z"/><path fill="#fff" d="M-16-105l10 3-2 3Zm34 0-10 3 2 3Z"/></g>';
const fox='<g transform="translate(405 313)"><path d="M3 0C89-9 80-137 181-120Q145-108 153-80C166-24 85 16 3 0" fill="#cf1737"/><path d="M116-89Q132-124 181-120Q145-108 153-80L130-62 137-85 119-70Z" fill="#ffe6df"/><path d="M-29-4L-22-85-50-100-24-123-29-166-4-142Q14-146 23-137L51-161 43-113 52-103 29-88Q68-42 48-4Z" fill="#f33449" stroke="#ffe5dc" stroke-width="1.7"/><path d="M-49-100L-11-107 6-97 18-109 46-105 18-86 23-74 0-42-23-87Z" fill="#fff0e7"/><path d="M-50-100L-39-103-41-95ZM-24-119l13 5-8 1ZM-22-149l14 11-9 6ZM45-147l-14 13 8 6ZM-25-5l8-43 6 43ZM-4-5l5-29 7 29Z" fill="#180b10"/></g>';
const tower='<path fill="#1b0c15" d="M0 0v-62l-20-4Q18-72 28-95L3-98Q20-103 31-121L30-149 36-121Q46-102 65-98L41-95Q45-77 83-66L62-62V0Z"/><path fill="#ffd6ce" d="M13-57h5v15h-5zm17 0h5v15h-5zm17 0h5v15h-5z"/>';
return '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 390" preserveAspectRatio="xMidYMid slice"><path fill="#2b0c19" d="M0 0H640V390H0Z"/>'+
 Array.from({length:54},(_,k)=>'<circle fill="#fff2ef" opacity=".6" cx="'+(k*89%640)+'" cy="'+(k*k*23%213)+'" r="'+(k%3*.42+.5)+'"/>').join('')+
 '<circle fill="none" stroke="#fb7180" opacity=".42" cx="'+x+'" cy="'+y+'" r="'+(r+12)+'"/><circle fill="'+(i%3===1?'#ff3756':'#ffe8df')+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>'+
 '<path d="M0 182L75 165 108 172 186 107 224 152 256 160 339 211 400 183 426 185 504 100 588 180 640 121V390H0Z" fill="#a82a43"/><path d="M0 231L186 107 157 151 180 144 122 212ZM329 235L504 100 466 156 486 148 431 215Z" fill="#ffb8b8" opacity=".75"/><path d="M0 194Q110 154 206 208T437 211L552 153 640 209V390H0Z" fill="#701329"/><path fill="#e64454" d="M0 238H640V390H0Z"/>'+
 Array.from({length:18},(_,k)=>'<path stroke="#ffcdc5" opacity=".6" d="M'+(x-74+((k*37)%99))+' '+(241+k*5)+'h'+(12+k*33%87)+'"/>').join('')+
 '<g transform="translate('+(i%2?420:116)+' 247) scale(.86)">'+tower+'</g><g fill="#290c19">'+Array.from({length:14},(_,k)=>pine(k*15+(i%2?362:42),251,27+k*51%61)).join('')+'</g>'+
 '<path fill="#190a13" d="M0 204Q162 228 275 266L109 264 0 296ZM640 181L460 262 640 252Z"/><g fill="#0f090f">'+pine(585,307,217)+pine(625,319,272)+pine(47,337,245)+pine(98,321,139)+pine(548,311,118)+'</g>'+
 (wide?cat+fox:i%3===1?'<g transform="translate(-64 0)">'+fox+'</g>':i%3===2?cat:'<g transform="translate(-33 0)">'+cat+fox+'</g>')+
 '<path fill="#0e090e" d="M0 283L128 309 209 297 302 303 388 302 500 308 640 278V390H0Z"/><path fill="#ec3551" d="M525 94l18-10-8 10zm-38-25 11-3-6 7zm-323 198 18-6-9 10zM212 85l16-5-6 9zm252 258l17-8-9 10zm97-76 11-8-3 10z"/></svg>';
}
const goButton=(id,title,primary=false)=>'<button data-action="go" data-id="'+id+'" class="'+(primary?'primary':'')+'">'+title+'</button>';
const hero=(label,title,desc,actions,i=0)=>'<section class="lunarHero">'+image(i,true)+'<div class="lunarIntro"><div class="eyebrow">'+esc(label)+'</div><h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p><div class="toolbar">'+actions+'</div></div></section>';
let current=null,chapter=0,term='',genre='';
const books=()=>window.CrossroadsLibrary.stories;
function preview(){
 const d=window.AtlasDesk.publicDraft(branch());if(!d.title&&!d.opening&&!d.premise&&!d.cast&&!d.lore)return '';
 return '<details class="lore15"><summary>Preview approved writing · '+esc(d.title||'Current timeline')+'</summary><small>Private preview · '+esc(campaign().audience||'Unrated')+' · Play + Publish cards only</small>'+[['Premise',d.premise],['Opening',d.opening],['Cast',d.cast],['World',d.lore],['Story hooks',d.hooks]].filter(row=>row[1]).map(([title,value])=>'<h2>'+title+'</h2><p>'+esc(value)+'</p>').join('')+'</details>';
}
function shelf(){
 const s=current===null?null:books()[current];
 if(s){
 const body=['<p>'+esc(s.opening.narration)+'</p>','<h2>'+esc(s.world.region)+'</h2><p>'+esc(s.world.primer)+'</p><small>'+esc(s.world.location)+'</small>',[s.hero,...s.companions].map(x=>'<h2>'+esc(x.name)+'</h2><p>'+esc(x.role||x.archetype)+' · '+esc(x.goal||x.weapon)+'</p>').join(''),s.factions.map(x=>'<h2>'+esc(x)+'</h2>').join('')+'<p>'+esc(s.rules.tableRule)+'</p>','<h2>'+esc(s.material.name)+'</h2><p>'+esc(s.material.affinity)+' · '+esc(s.material.use)+'</p><h2>'+esc(s.plant.name)+'</h2><p>'+esc(s.plant.role)+'</p>'][chapter];
 return hero(s.genre,s.title,s.pitch,'<button data-shelf="back">← All stories</button><button data-shelf="play" class="primary">Try this story</button>',current)+'<div class="shelfTabs">'+['Opening','World','Cast','Factions','Field guide'].map((n,i)=>'<button data-shelf="chapter" data-index="'+i+'" aria-pressed="'+(i===chapter)+'">'+n+'</button>').join('')+'</div><section class="lore15">'+body+'</section>';
 }
 return hero('03 / Publisher · Reader preview','The Moon Shelf','Explore the worlds, meet their casts and read the opening scenes. Your campaign notes stay private.',goButton('publish','Prepare for OOC',true)+goButton('author','Author desk'))+
 '<div class="lunarBar"><h2>Story collection</h2><input id="story-search" aria-label="Search shelf" placeholder="Search title, hero or world" type="search" value="'+esc(term)+'"><select aria-label="Filter shelf" id="story-genre"><option value="">All genres</option>'+Array.from(new Set(books().map(x=>x.genre))).map(g=>'<option '+(g===genre?'selected':'')+'>'+esc(g)+'</option>').join('')+'</select></div><div id="book-grid" class="stack15"></div>';
}
function fillBooks(){
 const draw=()=>{
 const q=term.toLowerCase();
 $('book-grid').innerHTML=books().map((s,i)=>(genre&&s.genre!==genre||![s.title,s.genre,s.world.region,s.hero.name,...s.companions.map(x=>x.name)].join(' ').toLowerCase().includes(q))?'':'<button class="book15" data-shelf="read" data-index="'+i+'">'+image(i)+'<span><small>'+String(i+1).padStart(2,'0')+' / '+esc(s.genre)+'</small>'+esc(s.title)+'</span></button>').join('')||'<p>No matches. Clear the search or choose another genre.</p>';
 };
 $('story-search').oninput=e=>{term=e.target.value;draw()};$('story-genre').onchange=e=>{genre=e.target.value;draw()};draw();
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-shelf]');if(!btn)return;
 const {shelf:k,index}=btn.dataset;
 if(k==='play')return window.openAtlasBook(books()[current].code);
 if(k==='back')current=null;
 if(k==='read'){current=Number(index);chapter=0}
 if(k==='chapter')chapter=Number(index);
 render();if(k!=='chapter')window.scrollTo(0,0);
});
function historyReport(){
 const keys=[['Dialogue',/\b(say|ask|tell|talk|reply|speak|whisper|answer)\b/i],['Travel',/\b(go|walk|move|enter|leave|travel|return)\b/i],['Training',/\b(train|study|practice|learn|cultivate|meditate)\b/i],['Time changes',/\b(skip|time flow|days? later|months? later|years? later)\b/i],['Combat',/\b(attack|strike|fight|combat|parry|shoot|kill|blade)\b/i],['Care',/\b(heal|comfort|protect|save|help|treat)\b/i],['Affection',/\b(hug|kiss|cuddle|love|romance)\b/i],['Power and control',/\b(force|obey|submit|dominate|coerce|control|slave)\b/i]];
 const rows=state.campaigns.filter(c=>c.source.startsWith('OOC run · ')).map(c=>{
 const msgs=c.branches[0].messages.filter(m=>m.role==='player'&&m.source?.startsWith('https://ooc.ai/'));
 return {title:c.title,id:c.id.slice(-6),count:msgs.length,counts:keys.map(([k,re])=>[k,msgs.filter(m=>re.test(m.text)).length])};
 });
 return '<p>Original player messages only · '+rows.reduce((n,x)=>n+x.count,0)+' turns across '+rows.length+' imported campaigns. English keywords can overlap. They cannot establish age, consent or an official rating.</p>'+rows.map(r=>'<details><summary>'+esc(r.title)+' · '+esc(r.id)+' · '+r.count+' turns</summary>'+r.counts.map(([k,n])=>'<div class="kv"><span>'+k+'</span><strong>'+n+'</strong></div>').join('')+'</details>').join('');
}
function rating(){
 const c=campaign();if(!c)return '';
 const locked=c.audience;
 return '<details class="rating15" '+(route==='settings'?'open':'')+'><summary>Age restrictions · '+(locked==='18+'?'18+ only':locked==='general'?'Suitable for minors':'Choose audience')+'</summary><p>Applies to this ATLAS title and its branches. Locking is permanent here. Set the rating separately in OOC, where administrators may review it.</p><fieldset '+(locked?'disabled':'')+'><legend>Title audience</legend><label><input type="radio" name="audience15" value="general" '+(locked==='general'?'checked':'')+'> Suitable for minors under 18</label><label><input type="radio" name="audience15" value="18+" '+(locked==='18+'?'checked':'')+'> Not suitable for minors under 18</label></fieldset><p>General disables mature, oppression and intimate scene options. An 18+ label grants no automatic opt-in. Intimate scenes still require age 21+, consent and fade to black.</p>'+(locked?'':'<button type="button" id="lock15">Lock audience for this title</button>')+'</details>';
}
function auditPanel(){
 return '<details class="audit15"><summary>Audience tests · 10,000 checks &amp; history review</summary><p>Budget ceilings · 5,000 OOC credits per audience. This simulation spends zero. No title is published or reclassified.</p><button type="button" id="run15">Run local test matrix</button><p id="audit-output" role="status"></p><div id="ledger15"></div><h3>Private action summary</h3><button id="history15" type="button">Analyze imported history</button><div id="history-output"></div></details>';
}
function tests(){
 const age=[null,0,13,16,17,18,19,20,21,27];
 const results=[];
 for(const restricted of [false,true]){
 let failures=0,eligible=0,view=0;
 for(let n=0;n<5000;n++){
 const viewer=age[n%10],a=age[Math.floor(n/10)%10],b=age[Math.floor(n/100)%10],variant=Math.floor(n/1000);
 const trial={audience:restricted?'18+':'general',character:{age:a},boundaries:{romance:true}};
 const allowed=window.AtlasAudience.canView(trial.audience,viewer,true);
 const person=(years,mask)=>({age:years,consent:mask!==1,capable:mask!==2,canStop:mask!==3,free:mask!==4,adultPresenting:true});
 const result=C.adultEligibility({enabled:window.AtlasAudience.flags(trial).romance&&allowed,self:person(a,n%2?variant:0),partner:person(b,n%2?0:variant)}).eligible;
 const expected=restricted&&[18,19,20,21,27].includes(viewer)&&[21,27].includes(a)&&[21,27].includes(b)&&variant===0;
 if(result!==expected||allowed!==(restricted?n%10>=5:true))failures++;
 if(result)eligible++;if(allowed)view++;
 }
 results.push((restricted?'18+ only':'General')+' · '+(5000-failures).toLocaleString('en-US')+'/5,000 passed · '+view+' viewer checks allowed · '+eligible+' eligible intimate scene checks');
 }
 return results.join('\n');
}
function controls(){
 const c=campaign(),area=$('main');
 if(['settings','publish'].includes(route)&&c){
 const target=route==='settings'?area.querySelector('h1'):area.querySelector('#op-editor h1');
 if(target)target.insertAdjacentHTML('afterend',rating());
 if($('lock15'))$('lock15').onclick=()=>{
 const choice=area.querySelector('input[name=audience15]:checked')?.value;
 if(!choice)return toast('Choose an audience first.');
 if(!confirm('Permanently lock '+c.title+' to '+choice+'? '+(choice==='general'?'This disables all mature theme options.':'')))return;
 write(()=>{if(c!==campaign()||c.audience)throw Error('Title changed.');c.audience=choice;if(choice==='general')c.boundaries={mature:false,romance:false,oppression:false}});
 };
 if(c.audience==='general')for(const el of area.querySelectorAll('#boundaries-form input[type=checkbox]')){el.checked=false;el.disabled=true}
 }
 if(['settings','lab','ooc'].includes(route)){
 const h=area.querySelector('h1')||area.firstElementChild;if(h)h.insertAdjacentHTML('afterend',auditPanel());
 if(memberPage&&$('ledger15')&&window.atlasLedger){const node=$('ledger15');node.closest('details').addEventListener('toggle',()=>{if(node.closest('details').open&&!node.children.length)window.atlasLedger(node).catch(e=>{node.textContent=e.message})})}
 if($('run15'))$('run15').onclick=()=>{$('audit-output').textContent=tests()};
 if($('history15'))$('history15').onclick=()=>{$('history-output').innerHTML=historyReport()};
 }
}
const rules16=window.AtlasAudience;
const basePacket=packet;
const makePacket=(allow=false)=>{
 const c=campaign();
 return basePacket().replace('Ordinary scenes use one substantial flowing paragraph.',()=>rules16.pacing(c,branch()).text).replace(/^Content: mature themes [^\n]+/m,()=>rules16.instructions(rules16.effective(c,branch()),allow));
};
packet=()=>makePacket(false);
function showFlags(){
 const c=campaign();if(!c)return;
 const f=rules16.flags(rules16.effective(c,branch())),adult=rules16.restricted(rules16.effective(c,branch()));
 const label=branch()?.manualGeneral?'General override':c.audience==='general'?'General':adult?'18+':'Unrated · General limits';
 const host=$('main');
 if(['settings','play','session'].includes(route)){
 const details=document.createElement('details');details.className='rating15';
 details.innerHTML='<summary>GM limits · '+label+' · '+(f.mature?'Mature themes on':'Low intensity')+'</summary><p style="white-space:pre-line">'+esc(rules16.instructions(rules16.effective(c,branch())))+'</p><p>'+ (f.romance?'Scene check available. Check consent again for every scene.':'Intimacy off. A rating alone never enables it.')+'</p>'+(route==='settings'?'':goButton('settings','Review GM settings'));
 const pace=rules16.pacing(c,branch()),stats=pace.stats;
 const names={auto:'Automatic',normal:'Standard',dialogue:'Short dialogue',scene:'Developed scene'};
 const box=document.createElement('section');box.className='oc-batch';
 box.innerHTML='<div class="eyebrow">GM response style · current timeline</div><h3>'+names[pace.mode]+'</h3><p>'+esc(pace.text)+'</p><small>'+(stats.answered?stats.answered+' answered turns · '+stats.blocks+' original response blocks · '+stats.multi+' multi-part turns · '+stats.typical.toLocaleString('en-US')+' median characters · '+stats.dated+' turns with calendar or clock cues. Source ratings and charges are not inferred.':'Automatic uses standard pacing until this timeline has at least five imported OOC replies.')+'</small>';
 if(route==='settings'){
 box.insertAdjacentHTML('beforeend','<label>Response style<select id="pace17">'+Object.entries(names).map(([k,v])=>'<option value="'+k+'" '+(k===pace.setting?'selected':'')+'>'+v+'</option>').join('')+'</select></label><button type="button">Save response style</button>');
 const selected=branch();
 box.querySelector('button').onclick=()=>{
 const value=box.querySelector('select').value;
 if(c!==campaign()||selected!==branch()||!Object.hasOwn(names,value))return toast('Review the active timeline first.');
 if(updateBranch(b=>{if(value==='auto')delete b.gmPacing;else b.gmPacing=value}))toast('Response style saved for this timeline.');
 };
 }
 details.append(box);
 const target=host.querySelector('.rating15')||host.querySelector('h1,h2')||host.firstElementChild;
 if(target)target.after(details);
 if(route==='settings'&&memberPage&&window.manual18&&c.source?.startsWith('OOC run · ')){
 const node=document.createElement('details');node.id='manual18';node.className='audit15';node.innerHTML='<summary>Loading manual OOC tests…</summary>';details.after(node);
 window.manual18(node,c,branch()).catch(e=>{node.textContent=e.message});
 if(branch().manualGeneral){
 const undo=document.createElement('button');undo.textContent='Remove General override';
 undo.onclick=()=>{if(c===campaign()&&undo.isConnected)updateBranch(x=>delete x.manualGeneral)};
 box.append(undo);
 }
 }
 }
 if(route==='settings'){
 const form=$('boundaries-form');
 if(!form)return;
 if(!adult){
 for(const input of form.querySelectorAll('input,button')){input.disabled=true;if(input.type==='checkbox')input.checked=false}
 form.insertAdjacentHTML('beforebegin','<p>Only a locked 18+ title can enable these preferences. Saved history and ages are unchanged.</p>');
 }else if(!rules16.safeAge(c.character?.age)){
 form.elements.romance.disabled=true;form.elements.romance.checked=false;
 form.insertAdjacentHTML('beforebegin','<p>Romance requires a recorded current age of 21 or older. Unknown ages stay unknown.</p>');
 }
 const scene=$('adult-form');
 if(scene){
 const submit=scene.querySelector('button');submit.disabled=!f.romance;
 if(!f.romance)scene.insertAdjacentHTML('beforebegin','<p>Scene check unavailable. This requires an 18+ title, an eligible character and an explicit romance opt-in.</p>');
 else{
 scene.insertAdjacentHTML('beforeend',' <button type="button" id="once16">Copy GM packet for this scene</button><p>This checks eligibility now. The next ordinary GM packet returns to non-intimate play.</p>');
 const key=[c.id,branch().id,branch().revision];
 $('once16').onclick=async()=>{
 if(campaign()!==c||key[1]!==branch()?.id||key[2]!==branch()?.revision||!rules16.flags(rules16.effective(c,branch())).romance)return toast('The campaign changed. Review the scene again.');
 if(!scene.reportValidity())return;
 const d=new FormData(scene),common={adultPresenting:d.has('adult-presenting'),consent:d.has('consent'),capable:d.has('capable'),canStop:d.has('can-stop'),free:d.has('free')};
 const r=C.adultEligibility({enabled:true,self:{...common,age:c.character.age},partner:{...common,age:d.get('partner-age')?Number(d.get('partner-age')):null}});
 if(!r.eligible){$('adult-result').textContent=r.reasons.join(' · ');return}
 const value=makePacket(true);scene.reset();$('adult-result').textContent='One scene checked. No ongoing permission saved.';await copy(value);
 };
 scene.addEventListener('input',()=>{$('adult-result').textContent=''});
 }
 }
 }
 if(route==='publish'&&$('op-check')){
 const section=document.createElement('fieldset');section.className='rating15';section.id='review16';
 section.innerHTML='<legend>Audience review · '+label+'</legend><p>This is a manual review against the <a target="_blank" rel="noreferrer" href="https://help.ooc.ai/content-creation-policy">OOC content policy</a>. It does not certify a title.</p>'+
 '<label><input type="checkbox" name="common">No sexualization of minors or childlike characters, exploitative sexual content, or encouragement of abuse, crime or self-harm.</label>'+
 '<label><input type="checkbox" name="cover">The cover is non-provocative, with no nudity, explicit violence or excessive blood.</label>'+
 '<label><input type="checkbox" name="rating">I checked the text, triggers, endings and scene images. '+(adult?'No explicit sexual imagery or gratuitous gore. I will use a destination with adult verification.':'No sexual implications, depicted assaults, torture or murder, excessive profanity or other material harmful to minors.')+'</label><p role="status"></p>';
 $('op-check').before(section);
 if(adult){const link=host.querySelector('[data-pub="link"]');if(link){link.disabled=true;link.title='Public links cannot verify age.'}}
 }
}
document.addEventListener('input',e=>{
 if(!e.target.matches('[data-pub-field]')||!$('review16'))return;
 for(const x of $('review16').querySelectorAll('input'))x.checked=false;
 $('review16').querySelector('[role=status]').textContent='Text changed. Review the new version.';
});
document.addEventListener('click',ev=>{
 const button=ev.target.closest('[data-pub]');if(route!=='publish'||!button||!['text','json','txt','link'].includes(button.dataset.pub))return;
 const section=$('review16'),checked=name=>section?.querySelector('input[name='+name+']')?.checked;
 const reasons=rules16.review(campaign(),{common:checked('common'),cover:checked('cover'),rating:checked('rating'),link:button.dataset.pub==='link'});
 if(!reasons.length)return;
 ev.stopImmediatePropagation();
 if(section)section.querySelector('[role=status]').textContent=reasons.join(' ');
 const box=!campaign()?.audience?$('main').querySelector('details.rating15'):section;
 if(box){box.open=true;box.scrollIntoView({block:'center'})}toast(reasons[0]);
},true);
const prior=render;
nav.splice(3,0,['shelf','☾','Publisher shelf']);
const brand=document.querySelector('.rail .brand');brand.innerHTML=mark(2)+'<div>ATLAS<small>MOON STUDIO</small></div>';
const oldAccess=nav.find(x=>x[0]==='access');if(oldAccess)oldAccess[2]='Account access';
const modes=[['play','Play'],['author','Create'],['shelf','Shelf']];
const paint=()=>{
 if(memberPage&&!window.AtlasCloud?.eligible())return;
 const active=['author','world','energy','rules','progression','wiki'].includes(route)?1:['publish','shelf'].includes(route)?2:0;
 $('modes').innerHTML=modes.map(([k,label],i)=>'<button data-action="go" data-id="'+(k==='play'&&!branch()?'discover':k)+'" aria-pressed="'+(active===i)+'">'+mark(i)+label+'</button>').join('');
 if(route==='shelf'){$('main').innerHTML=shelf();if($('book-grid')){fillBooks();if(branch())$('main').querySelector('.lunarHero').insertAdjacentHTML('afterend',preview())}}
 if(route==='discover'){
 const h=$('main').querySelector('.hero');
 if(h)h.outerHTML=hero('01 / Play · Story studio','Under a crimson moon','Choose a world, create your character or return to a saved adventure.',goButton('library','My campaigns',true)+'<button data-world="story">Guided setup</button>'+goButton('shelf','Browse stories'));
 $('main').querySelectorAll('.cover').forEach((el,i)=>{el.innerHTML=image(i)});
 }
 if(route==='library'){
 const h=$('main').querySelector('h1');
 if(h){
 const actions='<button class="primary" data-action="new">New campaign</button>'+goButton(memberPage?'ooc':'shelf',memberPage?'OOC archive':'Reader shelf');
 if(h.previousElementSibling?.classList.contains('eyebrow'))h.previousElementSibling.remove();
 if(h.nextElementSibling?.matches('p.muted'))h.nextElementSibling.remove();
 h.outerHTML=hero('01 / Play · '+state.campaigns.length+' campaigns','My campaigns','Each campaign has its own timelines, memories and resources. '+(memberPage?'Wait for Synced before switching devices.':'Saves stay on this device.'),actions);
 }
 }
 if(route==='access'&&memberPage){
 const card=$('main').querySelector('.card p');
 if(card)card.textContent='Sign in with the original GitHub account or its linked Google account. Both restore the same private archives and campaigns. OOC remains a separate source profile.';
 }
 if(route==='publish'){
 const intro=$('main').querySelector('#op-editor h1');if(intro)intro.insertAdjacentHTML('beforebegin','<div class="toolbar">'+goButton('shelf','← Publisher shelf')+'</div>');
 }
 controls();showFlags();
};
render=function(){prior();paint()};
if(location.hash==='#shelf')route='shelf';
if(!memberPage||window.AtlasCloud?.eligible())render();
}
if(typeof module!=='undefined'&&module.exports)module.exports=eclipse;else eclipse();
