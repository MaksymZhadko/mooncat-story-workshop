'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.join(__dirname,'../site/atlas');
const expected={"access.js":"5f06bb25b19cd0f647f614a91e02c09f40f4b306","app.js":"a01d26a7ee096a9f0dc1e01645b01297dd94d161","bridge.js":"16fc83575cca39b5cbfe8be295b0b6206d44d9f6","cast-ui.js":"4fd76effb70c1f21d1a0363d70900e2a6884949d","casting.js":"88169be94184de7bc5d17a278a35cdcb516214c1","core.js":"b5303e59891c33c01b03a303a135a2ae801b3a05","crossroads.js":"8e0061bb4300f26b9d0154e8f63be82686ae641c","desk.css":"1a55308edc89e0083bc382f0946bd03ae9476cdf","desk.js":"7d14ad8be44e7d61dea9806d18ab6a05e81e1a45","energy.js":"266db30811d720ee6c4227bace59ad26c05e9b09","engine.js":"7c4800c1e1a94f69100d44a61fd0532838b53c93","events.js":"e75e76f0736d8e3d006638e0f71976ce5eb3907f","factors.js":"4978bcd06b83acde79401b88481431b2cc2489ee","formulas.js":"d8c850895452779177a4cdffa97d798d747333c2","index.html":"cdd09ad9181179bc940fde0d3154eccda10e899a","lab.css":"5578ce15f5891808b28af92350c9b1d0419be8ab","lab.js":"ddd4fb912716adadc96648be004b1556abcdd077","library-ui.js":"6170e50d07794c6f9f043ae17146d97c12f458ae","library.js":"4844721e7e1d28c08cd886eb721eaf2b27f309d5","links.js":"5d9c40dc21888c5c0107b2e5616f9fdc053b7ea7","load-matrix.js":"1f0d4b95694c79a1afc0d1e4e82a078597a2434a","matrix.js":"24b1de1d5d54337d8cb67ff3df23660c68dbb047","modes.css":"b75c610cb4a2ffb0daef20f821b782dfd413ef2c","patches.js":"0ff6616398df54f3378e0f171552d635223b2101","progression.js":"cd6a519af5a724b92d749e7f578efd0a1a558e57","publish.css":"053c2ccdf1ee31720ab749857215048df5132cd8","publish.js":"a415b19f82337aa5fe92ed82db03955d3dd15294","releases.js":"6e68301bd96748cac9a192732ce565c35ebd46d1","sandbox.js":"7e3d4cfd3e3ef0ac3c229c5fc20132d7bdd76d30","session.js":"0ef2a85c129ec8fbcc5b36bbad14476fabda0d26","social-ui.js":"bbc8df23f8be3ef6f30b3e3357b606c1a4ef6000","social.css":"a02d025015deb890453207c50d9ef66ec917000e","social.js":"e61021773b5f733195f66953b6b8d9e945a5073b","style.css":"d1d3c9d155c8a6ec48b0e797f681a78eab220bca","survival.js":"824f58db6795540f92969b0405a856a30754c050","sync-state.js":"32bb71566f9199573b8e21298cc4da4e12f8b973","sync.js":"0dc9ef17eed29c4f018aad0b1edd677cd6ad1fef","toolkit.js":"ceb8161d532f928d974c03e9b1c61d0f2d26850d","tools.css":"e2e634c4e58a76a8e657a3a84237e0dd633b3c3c","turn-matrix.js":"2647e93eb475caf6b9763d69b3421a69669d4a59","turn-ui.js":"5001f37f6aec038f2fa3a5a8d5d48d5158c82ba6","turns.css":"ccad6ca3a3d101c8bdd8abd458a7e4926e9bec07","views.js":"8515cbd304c33f02386781c6f1c0a88338cca686","wiki-arts.js":"fca191af873265493fa45522a0092c3dd2ba88b9","wiki-care.js":"6c6898444f9a602bd3ca353134e2bfc27630b7eb","wiki-sources.js":"885c820860fc3f4ce9ea206312a168586b3e6bd0","wiki-ui.js":"b5a220bc0d41145b7eaa9d3f04fcf1f4f12a8fce","wiki-world.js":"31838a663fa597405ddec4d9c4990694d7e0e80d","wiki.css":"a1e1ba19ec011443f0411d67b528bc85917607d5","wiki.js":"a81d075d99a758a1111e2933a88c186f09a86dc4","world-atlas.js":"b1f8a13e7d9b446a8b7c75192346fa12dfa1d995","world-rules.js":"919eb8ba5c10e10645debabe4e79d13f230c2a1f","world-stories.js":"9093d3724d6df09f0483eaeb948648e5b6717aeb","world-turns.js":"efa55e45f9867b97ada61f8b930098b8b0822cdc","world-ui.js":"593af5355762e688862156a9bf799bf8789b8c14","world.css":"bd741f1a485e2303c6d90694211f69b6c6725e5e","eclipse.js":"38f83f0644105475e3f4b6fb9c83bd4065d93d5b","audience.js":"26103d532abfdf0716892f33314cbb0ace61be30","theatre.js":"6116441933dbaf781d5693a5ea57378d2caea52d","gm.js":"db598874ecb8d03900cca9e17713b8b96b2af219","press.js":"efa57efaae6776e0dc911fdbe0daad3c408219c3","people.json":"54c5111e638cf17be854074f2b2387e640a425ec","lands.json":"3eabfbac81a0925f1971d4b708aa9d934f3d54df","arts.json":"357f165fdd294f87de29701266a5f4f633e17c0b","cover.webp":"57726f406e012217890368604961314814993fef"};
test('ATLAS release files match packaged source bytes',()=>{for(const [name,hash] of Object.entries(expected)){const b=fs.readFileSync(path.join(root,name));assert.equal(crypto.createHash('sha1').update(Buffer.from('blob '+b.length+'\0')).update(b).digest('hex'),hash,name);}});
test('ATLAS public shell contains no preloaded campaign or personal matrix',()=>{const h=fs.readFileSync(path.join(root,'index.html'),'utf8');assert.match(h,/id="rules-data" type="application\/json">null/);assert.match(h,/id="workbook-data" type="application\/json">null/);assert.match(h,/id="patch-data" type="application\/json">null/);assert.doesNotMatch(h,/https:\/\/ooc\.ai\/story\//);});
test('Director keeps actor, visible expression and clothing aligned with the public book',()=>{
 const vm=require('node:vm'),window={},ctx={window,document:{addEventListener(){}}};
 const read=name=>fs.readFileSync(path.join(root,name),'utf8');
 for(const file of ['gm.js','press.js'])vm.runInNewContext(read(file),ctx);
 const G=window.MoonGM,frame=window.MoonPress.frame,people=JSON.parse(read('people.json'))['KB People'].slice(1);
 assert.equal(people.length,7900);
 assert.equal(people.filter(p=>p[8]==='Yes').length,700);
 const base='https://kurobane-art.diperegames.workers.dev/v2/';
 for(const p of people){
  const f=frame(p,'I','M',G.step({},{}));
  assert.equal(f.src,base+p[0]+'/1/0.svg');
  assert.equal(f.controlled,p[0]==='K-P');
 }
 for(const id of ['K-H','K-P','H02-B01','H07-B03',people.at(-1)[0]]){
  const p=people.find(x=>x[0]===id),heir=id==='K-H'||id==='K-P';
  for(const route of ['I','II'])for(const avatar of ['M','F'])for(let i=0;i<24;i++){
   const actor=id+(heir&&avatar==='F'?'F':'');
   let s=G.step({}, {action:'dressed',available:true,reason:'Witnessed',look:i});
   for(let j=0;j<27;j++){
    s=G.step(s,{visible:j,action:'speech',available:true,look:(i+1)%24,reason:'Mentioned'});
    const f=frame(p,route,avatar,s),u=new URL(f.url,'https://example.com');
    assert.equal(f.actor,actor);
    assert.equal(f.controlled,id===(route==='I'?'K-P':'K-H'));
    assert.equal(f.src,base+actor+'/'+(j+1)+'/'+(i+1)+'.svg');
    assert.equal(u.searchParams.get('person'),id);
    assert.equal(u.searchParams.get('sex'),heir?avatar:null);
    assert.equal(u.searchParams.get('look'),G.wear[i].toLowerCase());
    assert.equal(u.searchParams.get('mood'),G.moods[j].toLowerCase());
    assert.equal(u.hash,'#cast/'+p[2]);
   }
  }
 }
});

test('Hosted ATLAS routes through the migration page without sending local campaign data',()=>{
 const vm=require('node:vm');
 const getSource=name=>fs.readFileSync(path.join(root,name),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
 const html=getSource('index.html'),reader=getSource('reader.html');
 for(const hostname of ['maksymzhadko.github.io','localhost','','atlas-crossroads.diperegames.workers.dev']){
   let target;
   vm.runInNewContext(html,{location:{hostname,hash:'#wiki',replace:u=>target=u}});
   assert.equal(target,hostname==='maksymzhadko.github.io'?'./reader.html#wiki':undefined);
 }
 for(const hash of ['','#shelf','#lab','#wiki','#unknown','#outside/nothing'])for(const local of [false,true]){
   let target;const els={};
   const ctx={location:{hash,replace:u=>target=u},document:{getElementById:id=>els[id]??={append(){}},createElement:()=>({addEventListener(){}})},localStorage:{getItem:()=>local?'{"campaigns":[{}]}':null}};
   vm.runInNewContext(reader,ctx);
   assert.equal(target,local?undefined:'https://atlas-crossroads.diperegames.workers.dev'+(['#lab','#wiki'].includes(hash)?'/play'+hash:'/shelf'));
   if(local)assert.equal(els['local-info'].hidden,false);
 }
});
