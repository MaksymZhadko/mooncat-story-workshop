'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),cp=require('node:child_process');
const chrome=process.env.CHROME_BIN||['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'].find(file=>fs.existsSync(file)&&cp.spawnSync(file,['--version']).status===0);
function exercise(){
 const $q=s=>{const n=document.querySelector(s);if(!n)throw Error('Missing '+s);return n};
 const ok=(truth,what)=>{if(!truth)throw Error(what)};
 const click=s=>$q(s).click();
 const submit=(selector,values={})=>{
  const f=$q(selector);
  for(const [name,v] of Object.entries(values))f.elements.namedItem(name).value=v;
  ok(f.checkValidity(),'invalid form '+selector);f.requestSubmit();
 };
 const turn=(type,values={})=>submit('[data-turn="'+type+'"]',values);
 const panel=t=>click('[data-panel="'+t+'"]');
 try{
  ok(AtlasApp.getState().campaigns.length===0,'personal data in app');
  click('[data-action="go"][data-id="lab"]');
  ok(document.querySelectorAll('.lx-book').length===18,'demo count');
  ok(document.documentElement.scrollWidth<=innerWidth,'lab width');
  click('[data-tab="Test matrix"]');ok($q('#lx-summary').textContent.startsWith('54 checks'),'matrix');
  submit('#lx-matrix',{q:'D20',roll:1});ok($q('#lx-summary').textContent.startsWith('3 checks'),'text search');
  click('[data-tab="Order"]');click('[data-lab="down"][data-code="D20"]');
  ok($q('.lx-order button').dataset.code==='NEON','reorder');
  click('[data-tab="GM prep"]');ok(!$q('#lx-body').textContent.includes('The pressure'),'hidden GM');
  click('[data-lab="reveal"]');ok($q('#lx-body').textContent.includes('The pressure'),'GM reveal');
  click('[data-tab="Play"]');click('#lx-spend');
  for(let i=0;i<3;i++)click('[data-lab="act"][data-choice="0"]');
  ok($q('#lx-body').textContent.includes('50 XP'),'ending');
  ok(AtlasApp.getState().campaigns.length===0,'contaminated campaigns');
  click('[data-action="go"][data-id="access"]');
  ok($q('#main').textContent.includes('GitHub access'),'access tab');
  click('[data-action="go"][data-id="discover"]');
  click('.top [data-action="new"]');
  submit('#new-form',{title:'Browser fixture',age:25});
  panel('Turns');
  turn('start',{place:'Dock',faction:'City',source:'Test setup',gold:60});
  ok(branch().game.hp===30,'setup');
  turn('travel',{place:'Pass',minutes:90});
  ok(branch().game.place==='Pass','travel');
  panel('Inventory');turn('record',{name:'Sword',source:'Test'});
  turn('equip');ok(branch().game.items[0].equipped,'equip');
  panel('World');turn('buy');turn('envoy');
  ok(branch().game.gold===45,'trade and diplomacy');
  panel('Combat');turn('encounter',{name:'Wisp',hp:4,source:'Test fight'});turn('attack');
  ok(branch().game.xp>0&&!branch().game.foe,'combat XP');
  panel('Skills');turn('learn',{name:'Moon',source:'Teacher'});turn('train');turn('train');turn('convert');
  ok(branch().game.skills[0].mode==='Passive','passive');
  panel('Continuity');click('[data-correct]');submit('#amend-memory',{text:'Revised memory',source:'Correction'});
  ok(AtlasEngine.context(branch()).some(m=>m.text==='Revised memory'),'memory correction');
  const json=localStorage.getItem('atlas.studio.v3');
  ok(AtlasCore.parseBackup(json).campaigns[0].branches[0].game.items[0].qty===2,'native storage');
  click('#main [data-id="play"]');click('[data-action="branch"]');submit('#branch-form',{label:'New path'});
  panel('Turns');turn('wait',{minutes:60});
  ok(campaign().branches[0].game.minute+60===branch().game.minute,'fork isolation');
  panel('Combat');ok(document.documentElement.scrollWidth<=innerWidth,'viewport overflow');
  const move=path=>click('#nav [data-id="'+path+'"]');
  const section=path=>click('#studio-tool [data-section="'+path+'"]');
  const input=(s,v)=>{
   const f=$q(s);
   if(f.type==='checkbox')f.checked=v;else f.value=v;
   f.dispatchEvent(new Event('input',{bubbles:true}));
   f.dispatchEvent(new Event('change',{bubbles:true}));
  };
  const width=name=>ok(document.documentElement.scrollWidth<=innerWidth,name+' overflow');
  window.confirm=()=>true;
  move('energy');width('builder');
  ok($q('#energy-result').textContent.includes('80'),'initial preview');
  click('[data-tool="sample"][data-key="Workbook aura"]');
  ok($q('#energy-result').textContent.includes('21.702'),'workbook aura');
  input('#splitHealing','30');ok($q('#add-energy').disabled,'effect cap');
  input('#splitHealing','5');click('#add-energy');section('batch');width('queue');
  ok($q('#budget-result').textContent.includes('fits'),'sandbox pools');
  click('[data-action="pools"]');submit('#pools-form',{qi:100,mana:100,spirit:9,'pool-evidence':'Established energy'});
  for(const c of document.querySelectorAll('#permissions input[type=checkbox]'))c.click();
  input('#source','Test evidence');
  ok(!$q('#commit-batch').disabled,'verified costs');click('#commit-batch');
  ok(branch().pools.qi===70&&branch().pools.mana===80&&branch().pools.spirit===9,'actual cost');
  ok(AtlasApp.getQueue().length===0,'queue cleared');
  section('builder');ok($q('#qi').value==='30','builder draft preserved');
  move('progression');width('triggers');
  input('#name','River');input('#event','sc1');input('#source','Observed');input('#evidence','3');
  for(const k of ['access','prerequisites','cooldown','approved'])click('#trigger-form [name="'+k+'"]');
  ok(!$q('#record-trigger').disabled,'qualifies');click('#record-trigger');
  ok(branch().memories.at(-1).candidate?.name==='River','candidate memory');
  section('triggers');ok($q('#record-trigger').disabled,'repeated candidate blocked');
  section('practice');ok($q('#practice-result').textContent.includes('25%'),'practice preview');width('practice');
  section('book');width('skills');ok($q('#studio-tool').textContent.includes('Moon'),'learned skills');
  section('xp');width('xp');
  const earlier=branch().game.xp;input('#event','award-1');input('#source','Further review');input('#novelty','.5');
  click('#xp-form [name="verified"]');click('#award-xp');
  ok(branch().game.xp===earlier+50&&$q('#award-xp').disabled,'unique character award');
  input('#track','skill-'+branch().game.skills[0].id);click('#award-xp');
  ok(branch().game.xp===earlier+50&&branch().events.at(-1).award?.amount===50,'skill track');
  move('rules');width('reader');
  ok($q('#mx-title').textContent==='Casting','public starter');
  click('.mx-rule h3 button');click('[data-tool="edit"]');submit('#mx-edit',{field1:'100'});
  ok($q('#dialog-body').textContent.includes('140'),'temporary formula recalculation');click('[data-action="close"]');
  click('[data-tool="undo"]');input('#rule-query','cooldown');ok($q('#mx-title').textContent.includes('All matching'),'global search');
  click('[data-tool="layout"][data-key="table"]');width('table');ok($q('#rules-table').textContent.includes('Cooldown'),'table');
  click('[data-tool="clear"]');input('#sheet-select','Skill Registry');click('#formula-toggle');
  ok($q('#rules-table').textContent.includes('=B2+C2'),'formula text');
  click('#mx-only');ok($q('#rules-table').textContent.includes('Maintenance'),'formula filter');
  move('energy');click('[data-sheet="EU Pools"]');ok($q('#mx-title').textContent==='EU Pools','cross-tab rules');

  document.body.textContent='ATLAS_BROWSER_PASS';
 }catch(e){document.body.textContent='ATLAS_BROWSER_FAIL '+e.message+' '+document.getElementById('toast')?.textContent}
}
for(const width of [390,1440])test('Studio in headless Chrome at '+width,{skip:!chrome&&'Install Chrome or set CHROME_BIN'},()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-test-')),dir=path.join(tmp,'atlas');
 try{
  fs.cpSync(path.resolve(__dirname,'../site/atlas'),dir,{recursive:true});
  const file=path.join(dir,'index.html');
  fs.appendFileSync(file,'<script>('+exercise.toString()+')()</script>');
  // A cold Chrome process can exit with no document on a busy runner.
  // Retry only an empty launch. Any rendered failure is final.
  let run;
  for(let attempt=1;attempt<=2;attempt++){
   run=cp.spawnSync(chrome,['--headless','--disable-gpu','--disable-background-networking','--no-first-run','--user-data-dir='+path.join(tmp,'profile-'+attempt),'--window-size='+width+',900','--dump-dom',require('node:url').pathToFileURL(file).href],{encoding:'utf8',timeout:90000,maxBuffer:4e6});
   if(run.stdout?.trim())break;
   console.warn('Chrome produced no DOM on launch',attempt,run.error?.message||run.status,run.stderr?.slice(-400));
  }
  assert.ifError(run.error);
  assert.equal(run.status,0,run.stderr.slice(-1200));
  assert.ok(run.stdout.trim(),'No document returned by Chrome after two launches');
  assert.ok(run.stdout.includes('<body>ATLAS_BROWSER_PASS</body>'),run.stdout.slice(-800));
 }finally{fs.rmSync(tmp,{recursive:true,force:true,maxRetries:4})}
});
