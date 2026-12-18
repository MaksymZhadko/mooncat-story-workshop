/* The playtest shelf is isolated from Studio until the player makes a copy. */
(function(){
'use strict';
const X=window.Crossroads, stories=window.CrossroadsLibrary.stories.slice();
const source=code=>stories.find(s=>s.code===code);
let ids=stories.map(s=>s.code),current=ids[0],tab='Play',category='All',find='',showGM=false;
const runs=Object.create(null), run=s=>runs[s.code]??(runs[s.code]=X.blank(s));
let tests={roll:10,spend:false,adj:0,dc:null,q:'',only:false}, report=null;
const pad=n=>String(n).padStart(2,'0');
const action=(k,label,cls='',extra='')=>'<button type="button" data-lab="'+k+'" class="'+cls+'" '+extra+'>'+label+'</button>';
const foot=(k,text)=>'<span class="lx-stat"><small>'+esc(k)+'</small><b>'+esc(text)+'</b></span>';
const card=(heading,body)=>'<section class="lx-block"><h3>'+esc(heading)+'</h3>'+body+'</section>';
const para=t=>'<p>'+esc(t)+'</p>';
const list=items=>'<ul>'+items.map(i=>'<li>'+esc(i)+'</li>').join('')+'</ul>';
const categories=()=>['All',...new Set(stories.map(s=>s.category))];
const fmtDay=n=>pad(Math.floor(n/60)%24)+':'+pad(n%60);
const storySet=()=>ids.map(source).filter(s=>(category==='All'||s.category===category)&&
 [s.title,s.genre,s.tone,s.code,s.pitch,s.world.region,s.hero.name,s.rules.sheet,...s.inspiration.sources.map(z=>z.title)].join(' ').toLowerCase().includes(find.toLowerCase().trim()));
function shelf(){
 const set=storySet();
 return (set.length?set.map(s=>{
  const on=current===s.code,stage=run(s).log.length;
  return action('choose','<span>'+pad(ids.indexOf(s.code)+1)+'</span><span><b>'+esc(s.title)+'</b><small>'+esc(s.category)+' · '+esc(s.genre)+(stage?' · '+(stage===3?'Finished':stage+'/3'):'')+'</small></span>',
    'lx-book'+(on?' on':''),'data-code="'+s.code+'" '+(on?'aria-current="true"':''));
 }).join(''):'<p class="muted">No matching stories. Try a title, region or genre.</p>')+
 action('clear','Show all '+ids.length,'small');
}
function banner(s){
 const n=ids.indexOf(current),r=run(s);
 return '<div class="lx-head"><div><div class="lx-kicker">Vol. '+pad(n+1)+' / '+ids.length+' &nbsp; · &nbsp; '+esc(s.world.region)+' &nbsp; · &nbsp; '+esc(s.genre)+'</div><h1>'+esc(s.title)+'</h1><p>'+esc(s.pitch)+'</p></div>'+
 '<div class="lx-mark" aria-hidden="true"><svg width="124" height="124" viewBox="0 0 120 120" fill="none" stroke="currentColor"><circle cx="60" cy="60" r="48"/><circle cx="60" cy="60" r="54" stroke-dasharray="1 6"/><path d="M60 5L73 47L115 60L73 73L60 115L47 73L5 60L47 47Z M60 5V115 M5 60H115 M23 23L97 97 M23 97L97 23"/><path fill="currentColor" d="M60 26L64 56L94 60L64 64L60 94L56 64L26 60L56 56Z"/></svg></div></div>'+
 '<div class="lx-controls">'+action('prev','← Previous','small',n===0?'disabled':'')+action('next','Next story →','small',n===ids.length-1?'disabled':'')+
 '<span class="muted">'+esc(s.tone)+' · '+r.log.length+' of 3 choices</span></div>';
}
function play(s){
 const r=run(s),log=X.journal(s,r),view=X.scenes(s,r),n=log.length,l=log.at(-1);
 const spent=log[0]?.spend,clock=s.world.minute+log.reduce((a,x)=>a+x.minutes,0);
 let html='<div class="lx-stats">'+foot('Character',r.name)+foot('Health',s.hero.hp+' HP')+foot('Local time',fmtDay(clock))+foot('XP',log.reduce((a,x)=>a+x.xp,0))+foot('Material',spent?'Spent':'1 in pack')+'</div>';
 if(l)html+='<div class="lx-outcome" role="status"><b>'+esc(l.detail)+' &nbsp; · &nbsp; +'+l.xp+' XP</b>'+para(l.text)+'</div>';
 html+='<div class="lx-paper"><div class="lx-kicker">'+(n===3?'The next lead':'Scene '+pad(n+1)+' &nbsp; / &nbsp; '+esc(view.location))+'</div><p>'+esc(view.narration)+'</p></div>';
 if(!n){
  html+='<div class="lx-check"><label><input type="checkbox" id="lx-spend"> Spend '+esc(s.material.name)+' for +2</label><small>'+esc(s.material.use)+'</small></div>';
 }
 if(n<3){
  html+='<h3>'+(n===0?'How do I approach this?':n===1?'Whose plan do I back?':'What do I decide?')+'</h3><div class="lx-actions">';
  for(const [i,a] of view.choices.entries()){
   const ability=n?'':a.ability+' '+X.sign(s.hero.abilities[a.ability])+' · DC '+a.dc;
   html+=action('act','<span>'+String.fromCharCode(65+i)+'</span><b>'+esc(a.action)+'</b><small>'+esc(ability|| (n===1?s.companions[i].name:'Choose →'))+'</small>','lx-act','data-choice="'+i+'" data-stage="'+n+'" data-code="'+s.code+'"');
  }
  html+='</div><small>'+(n===0?'Selecting an action rolls a d20. A miss advances the story with a cost.':'This choice resolves directly. Your other stories stay unchanged.')+'</small>';
 }else html+=card('After the ending',para(s.gm.camp)+'<p>You earned 50 XP. Copy the run into Studio to keep playing with a GM.</p>');
 if(log.length)html+='<details class="lx-history"><summary>Read this playthrough</summary>'+para(s.opening.narration)+log.map((x,i)=>'<b>'+esc(x.action)+' · '+esc(x.detail)+'</b>'+para(x.text)+(i===0?para(s.crossroads.narration):i===1?para(s.finale.narration):'')).join('')+'</details>';
 return html+'<div class="lx-controls">'+action('copy','Copy to Studio','primary')+action('export','Export this run')+action('reset','Restart','quiet')+'</div><small>Playtests stay in this tab. Export or copy your run before reloading. Each copy has a new campaign ID.</small>';
}
function party(s){
 const h=s.hero,a=h.ancestry,r=run(s);
 return card('Your character','<form id="lx-hero" class="lx-inline"><label>Name<input name="name" required maxlength="80" value="'+esc(r.name)+'"></label><label>Age<input name="age" type="number" required min="21" max="1000000" value="'+r.age+'"></label><button>Apply</button></form>'+
  para(h.archetype+' · '+a.name+' · '+a.code)+(a.description?para(a.description):'')+'<div class="lx-stats">'+Object.entries(h.abilities).map(([k,v])=>foot(k,X.sign(v))).join('')+'</div>'+
  list([h.weapon+' · Equipped weapon (+3 attack)',h.armor+' · Equipped armor (+2 defense)',h.active.name+' · Active '+h.active.effect,h.passive.name+' · Passive '+h.passive.effect,
   h.gold+' '+h.currency+' · '+h.stamina+' stamina · '+h.qi+' Qi · '+h.mana+' Mana']))+
 '<div class="lx-two">'+s.companions.map(p=>card(p.name,'<small>'+esc(p.role)+'</small>'+para(p.goal)+'<blockquote>“'+esc(p.voice)+'”</blockquote>')).join('')+'</div>'+
 card('Factions',para(s.factions.join('   /   '))+para('Both begin at neutral trust. Backing a companion records your relationship choice. Studio handles trade and diplomacy separately.'));
}
function wiki(s){
 const w=s.world,m=s.material,p=s.plant,k=s.inspiration.catalog;
 return card(w.region+' · '+w.sphere,para(w.primer)+(w.openRifts===null?'':para('Andefan has 26 continental plates and twelve waterways around the Webheart Sea. The regional census lists '+w.openRifts+' open Rifts.'))+
 (['MU01','MU03','RV02'].includes(s.code)?para('Wulin reference · Qi circulates along meridians and gathers in the dantian. Neili is usable internal power. Earth steadies a stance and Water redirects force.'):''))+
 '<div class="lx-two">'+card(m.name,'<small>'+esc(m.code)+' · '+esc(m.affinity)+'</small>'+para(m.use)+(m.property?para(m.property)+para('Limit · '+m.limit):''))+
 card(p.name,'<small>'+esc(p.code)+' · '+esc(p.role)+'</small>'+para('A field clue for the GM. The plant is separate from the carried material.')+(p.trait?para(p.trait)+para('Caution · '+p.caution):''))+'</div>'+
 card('Rules • '+s.rules.sheet,para('The Test Lab runs a compact d20 house rule. The GM can use the named worksheet and these optional topics for longer play.')+(s.rules.topics.length?list(s.rules.topics.map(t=>t.code+' · '+t.name)):'')+
  para('Topics require separate evidence to unlock. The fields for class, currency, age, resources and calendar are demo defaults.')+action('matrix','Test these checks','small'))+
 card('Story inspiration',para(s.inspiration.approach)+(k?para('Reading catalog · '+s.category+' · '+k.genre+' · #'+k.rank+' within the genre. Rankings are from the project’s 200-title list.'):'')+
 s.inspiration.sources.map(x=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(x.url)+'">'+esc(x.title)+' ↗</a>').join('<br>'))+
 card('Play boundaries',para(s.content)+para('First-person perspective. Keep each timeline separate. Leave the next voluntary action to the player. No romance or mature themes are enabled in the starter settings.'));
}
function gm(s){
 if(!showGM)return card('Behind the screen',para('The prep sheet reveals the truth, three clues, both endings and a follow-up hook. It is hidden during regular play. The data is included in the demo file.')+action('reveal','Reveal GM notes','primary'));
 const g=s.gm,e=g.encounter;
 const branch=v=>card(v.location,para(v.narration)+v.choices.map(c=>'<b>'+esc(c.action)+'</b>'+para(c.result)).join(''));
 return action('hide','Hide spoilers','small')+card('The pressure',para(g.opposition)+para('Table rule · '+s.rules.tableRule))+
 card('What happened',para(g.truth)+list(g.clues)+para('Offer one clue through observation and one through testimony. Keep the third for a blocked investigation.'))+
 card('Escalation',para('A missed opening roll triggers the first step. A second delay in GM-led play triggers step two.')+'<ol>'+g.clock.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol>')+
 card('Optional encounter · '+e.name,para(e.hp+' HP · '+e.attack+' attack. Enter these values in Studio under Local GM & turns → Combat if the party engages.')+para('Alternative · '+e.bypass))+
 card('Opening checks',s.opening.checks.map(a=>'<details><summary>'+esc(a.ability+' · '+a.action)+'</summary>'+para('Success · '+a.success)+para('Complication · '+a.complication)+'</details>').join(''))+
 branch(s.crossroads)+branch(s.finale)+card('At camp',para(g.camp)+para(g.sequel))+action('author','Download filled story JSON')+' '+action('print','Print this sheet');
}
function orderView(){
 return card('Play order',para('Move stories into the sequence you want. Next story follows this list. Each run stays separate.')+
 '<div class="lx-controls">'+action('reset-order','Restore order','small')+action('order-save','Export playlist','small')+action('order-load','Load playlist','small')+'</div>'+
 ids.map((code,i)=>'<div class="lx-order">'+action('choose',pad(i+1)+' · '+esc(source(code).title),'quiet','data-code="'+code+'"')+
 action('up','↑','small','data-code="'+code+'" aria-label="Move up '+esc(source(code).title)+'" '+(!i?'disabled':''))+
 action('down','↓','small','data-code="'+code+'" aria-label="Move down '+esc(source(code).title)+'" '+(i===ids.length-1?'disabled':''))+'</div>').join(''));
}
function compute(){
 const rows=X.matrix((tests.only?[source(current)]:ids.map(source)),tests.roll,tests.spend,tests.adj,tests.dc);
 const term=tests.q.trim().toLowerCase();
 return rows.filter(x=>[x.code,x.title,x.worksheet,x.approach,x.ability].join(' ').toLowerCase().includes(term));
}
function matrix(){
 report=compute();
 const ok=report.filter(x=>x.pass).length;
 let found=[],count=0;
 const needle=tests.q.trim().toLowerCase(),names=Object.keys(rules);
 if(needle)for(const [key,rs] of Object.entries(rules)){
  for(const [i,r] of rs.entries()){
   const text=r.map(c=>String(c.v??'')+(c.f?' '+c.f:'')).filter(Boolean).join(' · ');
   if(text.toLowerCase().includes(needle)){count++;if(found.length<20)found.push(para(key+' · row '+(i+1)+' — '+text.slice(0,440)))}
  }
 }
 return card('Test the matrix',para('Use one fixed roll for every approach. Compare the target, success chance and written result without changing any run. This view reveals possible outcomes.')+
 '<form id="lx-matrix"><div class="lx-two"><label>Search text or worksheet<input name="q" value="'+esc(tests.q)+'" placeholder="DEX, Dungeons, oath…" maxlength="140"></label><label>Fixed d20<input type="number" name="roll" required min="1" max="20" value="'+tests.roll+'"></label><label>Extra modifier<input name="adj" type="number" required min="-10" max="10" value="'+tests.adj+'"></label><label>Override DC<input name="dc" type="number" min="1" max="40" placeholder="Use story DC" value="'+(tests.dc??'')+'"></label></div>'+
 '<div class="lx-controls"><label><input type="checkbox" name="spend" '+(tests.spend?'checked':'')+'> Use material (+2)</label><label><input type="checkbox" name="only" '+(tests.only?'checked':'')+'> Current story only</label></div>'+
 '<div class="lx-controls"><button class="primary">Run tests</button>'+action('matrix-reset','Reset filters')+action('matrix-export','Export results','small',report.length?'':'disabled')+'</div></form>'+
 '<p role="status" id="lx-summary">'+report.length+' checks · '+ok+' successes · '+(report.length-ok)+' complications</p><div class="lx-table">'+
 (report.length?report.map(x=>'<details><summary><span class="'+(x.pass?'lx-good':'lx-cost')+'">'+(x.pass?'PASS':'COST')+'</span> '+esc(x.code+' · '+x.ability+' · '+x.total+'/'+x.dc+' · '+x.chance+'%')+'<br>'+esc(x.approach)+'</summary><small>'+esc(x.title+' / '+x.worksheet)+'</small>'+para(x.calculation)+para(x.outcome)+'</details>').join(''):para('No demo matches that search. Clear the text or switch to all stories.'))+'</div>')+
 card('Local worksheet text',para(names.length?names.length+' sheets loaded. Search above to match cell text and formulas. The test reads saved cell values. Formulas stay as text.':'Use a rules JSON from the member pack to search the full matrix. The demo checks work without it.')+action('rules','Open rules matrix','small')+
 (needle&&names.length?para(count+' matching rows · first '+found.length+' shown')+found.join(''):''));
}
function guide(){
 return card('Get started',para('Choose a title, optionally edit the hero in Party, and select an approach in Play. The first roll needs a total of 12. A miss adds ten minutes and one threat. The last two decisions belong to you.')+
 para('The three beats award 10, 15 and 25 XP. A new run begins at day one. Starting pools and stats are suggested rules. Free text in Studio still needs a GM.')+
 para('Move titles under Order. Export a playlist to keep the sequence. Export this run creates a Studio backup. A backup carries the past choices and next prompt. It does not replay the scripted buttons in Studio.')+
 '<div class="lx-controls">'+action('all','Export all starters')+action('load-story','Load story template')+action('bundle','Export GM library')+'</div>'+
 '<small>Load a completed single-story template with a unique code. It stays in this tab. The GM library contains all outcomes.</small>')+
 card('/atlas · Launch menu','<ol><li>Continue a verified save through My campaigns.</li><li>Start a new campaign or copy a test run.</li><li>Import or reconcile a prior session.</li><li>Set up the character and world.</li><li>Review saves, anchors and continuity.</li><li>Set rules, tone and narration.</li></ol>')+
 card('Sources and scope',para('Eight manhwa and eight manga from the ATLAS reading catalog inspired original scenarios. The other two explore party decisions and cyberpunk. Open Wiki for each reference.')+para('Setting and field references include the Andefan world guide, Sapiens Codex, Universal Materials, Grand Botanical Codex, Murim Wulin database and ATLAS rules matrix. New locations, people, clues and events are fictional examples. No historical campaign was loaded.'));
}
const pages={'Play':play,'Party':party,'Wiki':wiki,'World':s=>window.AtlasWorldUI.storyPanel(s),'GM prep':gm,'Order':orderView,'Test matrix':matrix,'Guide':guide};
window.labView=()=>{
 const s=source(current);
 return '<div id="lx"><div class="lx-top"><div><div class="lx-kicker">ATLAS / Crossroads</div><h2>Test Lab</h2></div><div class="lx-controls">'+action('all','Export all starters','small')+action('guide','How to play','small')+'</div></div>'+
 '<div class="lx-layout"><aside class="lx-shelf"><div class="lx-filter"><input id="lx-find" type="search" value="'+esc(find)+'" aria-label="Search demos" placeholder="Find a story or source"><select id="lx-filter" aria-label="Story collection">'+categories().map(x=>'<option '+(x===category?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></div><div id="lx-list">'+shelf()+'</div></aside>'+
 '<section id="lx-page" tabindex="-1">'+banner(s)+'<nav class="lx-tabs" aria-label="Demo tools">'+Object.keys(pages).map(k=>action('tab',k,tab===k?'on':'','aria-pressed="'+(tab===k)+'" data-tab="'+k+'"')).join('')+'</nav>'+
 '<div id="lx-body">'+pages[tab](s)+'</div></section></div><input id="lx-file" type="file" accept=".json,application/json" hidden></div>';
};
function save(name,body){if(body?.schema==='atlas-studio')window.AtlasWorldAtlas.reconcile(body);download(name+'.json',JSON.stringify(body,null,2))}
function redraw(scroll=false){
 if(route!=='lab')return;
 const before=$('lx-list')?.scrollTop||0;
 render();$('lx-list').scrollTop=before;
 if(scroll){$('lx-page').focus({preventScroll:true});$('lx-page').scrollIntoView({block:'start'})}
}
window.openAtlasBook=k=>{if(ids.includes(k)){category='All';find='';go('lab');selectStory(k)}};
function selectStory(k){if(!ids.includes(k))return;current=k;showGM=false;tab='Play';redraw(true)}
document.addEventListener('click',ev=>{
 const el=ev.target.closest('[data-lab]');if(!el||route!=='lab')return;
 const {lab:k,code,choice,stage}=el.dataset,s=source(current);
 try{
  if(k==='choose')return selectStory(code);
  if(k==='prev'||k==='next')return selectStory(ids[ids.indexOf(current)+(k==='next'?1:-1)]);
  if(k==='clear'){category='All';find=''}
  if(k==='tab'){tab=el.dataset.tab;showGM=false}
  if(k==='guide')tab='Guide';
  if(k==='matrix'){tab='Test matrix';tests={q:'',roll:10,spend:false,adj:0,dc:null,only:true}}
  if(k==='reveal'||k==='hide')showGM=k==='reveal';
  if(k==='print')return window.print();
  if(k==='act'){
   if(current!==code||Number(stage)!==run(s).log.length)return;
   runs[current]=X.resolve(s,run(s),Number(choice),undefined,!!$('lx-spend')?.checked);
  }
  if(k==='reset'){if(!confirm('Restart just this demo? Its unsaved choices and character edits will be cleared.'))return;runs[current]=X.blank(s)}
  if(k==='copy'){
   const c=X.campaign(s,run(s));window.AtlasStories.addToRun(c,s);
   if(!confirm(window.AtlasCloud?'Create a campaign with its world library and sync it to @'+window.AtlasCloud.login+'?':'Create a separate Studio campaign and world library from this run? It will be saved on this device.'))return;
   if(write(()=>{state.campaigns.push(c);state.selected=c.id})){queue=[];go('play');toast('New campaign created from this run.')}
   return;
  }
  if(k==='all')return save('ATLAS_Starters',X.backup(ids.map(source)));
  if(k==='export')return save('ATLAS_'+current+'_Run',X.backup([s],runs));
  if(k==='author')return save('ATLAS_'+current+'_Story',s);
  if(k==='bundle')return save('ATLAS_GM_Library',{...window.CrossroadsLibrary,stories:ids.map(source)});
  if(k==='up'||k==='down')ids=X.order(ids,code,k==='up'?-1:1);
  if(k==='reset-order')ids=stories.map(s=>s.code);
  if(k==='order-save')return save('ATLAS_Playlist',{schema:'atlas-playlist',version:1,codes:ids});
  if(k==='rules')return go('rules');
  if(k==='matrix-reset')tests={q:'',roll:10,spend:false,adj:0,dc:null,only:false};
  if(k==='matrix-export')return save('ATLAS_Matrix_Test',{schema:'atlas-test-report',version:1,settings:tests,current,rows:report});
  if(k==='order-load'||k==='load-story'){const f=$('lx-file');f.value='';f.dataset.mode=k;return f.click()}
  redraw(['act','reset','tab','guide','matrix'].includes(k));
 }catch(e){toast(e.message)}
});
document.addEventListener('submit',ev=>{
 const f=ev.target;if(!['lx-hero','lx-matrix'].includes(f.id))return;
 ev.preventDefault();if(!f.reportValidity())return;
 const data=Object.fromEntries(new FormData(f)),s=source(current);
 try{
  if(f.id==='lx-hero'){
   runs[current]=X.validRun(s,{...run(s),name:data.name.trim(),age:Number(data.age)});toast('Demo character updated.');
  }else{
   tests={q:data.q,roll:Number(data.roll),adj:Number(data.adj),dc:data.dc===''?null:Number(data.dc),spend:!!data.spend,only:!!data.only};
  }
  redraw();
 }catch(e){toast(e.message)}
});
document.addEventListener('input',ev=>{if(ev.target.id==='lx-find'){find=ev.target.value;$('lx-list').innerHTML=shelf()}});
document.addEventListener('change',async ev=>{
 const f=ev.target;
 if(f.id==='lx-filter'){category=f.value;$('lx-list').innerHTML=shelf();return}
 if(f.id!=='lx-file'||!f.files?.length)return;
 try{
  const file=f.files[0],mode=f.dataset.mode;
  if(file.size>80000)throw Error('Choose a single story or playlist under 80 KB');
  const data=JSON.parse(await file.text(),(key,v)=>{if(['__proto__','prototype','constructor'].includes(key))throw Error('Unsafe key');return v});
  if(mode==='order-load'){
   const a=data.codes;
   if(data.schema!=='atlas-playlist'||data.version!==1||!Array.isArray(a)||a.length!==ids.length||new Set(a).size!==ids.length||!a.every(x=>ids.includes(x)))throw Error('Playlist must include each available story exactly once.');
   ids=a;redraw();toast('Playlist loaded.');return;
  }
  if(ids.length>=100||ids.includes(data.code))throw Error('Choose a unique story code and keep the shelf under 101 entries.');
  X.storyCheck(data);
  // Try all views before committing a template. All imported prose is rendered as text.
  wiki(data);party(data);play(data);
  stories.push(data);ids.push(data.code);find='';category='All';selectStory(data.code);
 }catch(e){toast('File rejected. '+e.message)}
});
})();
