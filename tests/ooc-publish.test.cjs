const test=require('node:test'),assert=require('node:assert/strict'),p=require('../site/atlas/publish.js'),C=require('../site/atlas/core.js');
test('OOC story fields exclude account data and private notes',()=>{
 const d={...p.fresh(),...structuredClone(p.sample),nickname:'not-in-story',target:'https://ooc.ai/story/'+'b'.repeat(24)};
 assert.deepEqual(p.issues(d),[]);assert.doesNotMatch(p.story(d),/not-in-story|ooc\.ai/);
 assert.throws(()=>p.packet({...d,notes:'private'}));assert.throws(()=>p.validate({...d,target:'https://not-ooc.ai/'}));
 assert.throws(()=>p.validate({...d,stats:Array(8).fill(d.stats[0])}));
 d.stats[0].value='99999';assert.throws(()=>p.packet(d));
});
test('Only three notes match and a timeline fork has no inherited publication target',()=>{
 const b=C.createBranch('Test');b.publication={...p.fresh(),...p.sample};
 assert.equal(p.matches({keywords:Array(5).fill({keys:'bell'})},'Bell').length,3);
 assert.equal(C.createBranch('Next',b).publication,undefined);
});
test('Companion source parses and does not request persistent host access',()=>{
 const fs=require('node:fs'),vm=require('node:vm'),manifest=require('../companion/manifest.json');
 assert.equal(manifest.host_permissions,undefined);
 for(const name of ['page','expiry','popup'])new vm.Script(fs.readFileSync(__dirname+'/../companion/'+name+'.js','utf8'));
});
test('OOC profile snapshots stay private and merge by link, never display title',()=>{
 const url='https://www.ooc.ai/story/'+'c'.repeat(24),profile='https://ooc.ai/profile';
 const a={kind:'ooc.library.v1',profile,label:'UserA',titles:[{title:'Test',url:url+'?q=abc'}]};
 const b=p.shelf(a);assert.equal(b.titles[0].url,url.replace('www.',''));
 assert.deepEqual(p.shelf(a,b),b);
 assert.throws(()=>p.shelf({...a,label:'userB'},b));
 assert.throws(()=>p.shelf({...a,profile:'https://ooc.ai.example.com/profile'}));
 assert.equal(p.target(url+'/episode/'+'a'.repeat(24)+'?q=x'),b.titles[0].url);
 assert.equal(p.target(profile),'');
 const doc={...p.fresh(),...p.sample,nickname:a.label,shelf:b,pulled:Date.now()};
 assert.doesNotMatch(p.story(doc),/UserA|ooc\.ai/);
 const c=C.createCampaign({title:'test',age:null}),br=C.createBranch('Main');c.activeBranch=br.id;c.branches=[br];br.publication=doc;
 const backup=JSON.stringify({...C.blank(),campaigns:[c]});
 assert.equal(C.parseBackup(backup).campaigns[0].branches[0].publication.shelf.label,'UserA');
 assert.equal(C.createBranch('Fork',br).publication,undefined)
});
test('Companion pull ignores hidden and third party links and keeps episodes separate',async()=>{
 const page=require('../companion/page.js'),url='https://ooc.ai/story/'+'d'.repeat(24);
 const w={};w.top=w;global.window=w;global.location=new URL('https://ooc.ai/my-title');
 global.document={visibilityState:'visible',querySelectorAll:()=>[url,url+'?q=x',url+'/episode/'+'a'.repeat(24),'https://example.com/',url.replaceAll('d','e')].map((href,i)=>({href,innerText:'Demo',getClientRects:()=>i===4?[]:[1],closest:()=>null}))};
 try{const r=await page('inspect');assert.equal((await page('pull',r.fingerprint,'',Date.now()+10000)).titles.length,2);
 assert.ok((await page('pull','mismatch','',Date.now()+10000)).error)}
 finally{delete global.location;delete global.document;delete global.window}
});
test('Manual delivery targets the paired ATLAS document only and rejects another run',async()=>{
 const vm=require('node:vm'),fs=require('node:fs');
 let clicked,delivered=0,badge;
 const url='https://ooc.ai/story/'+'a'.repeat(24)+'/episode/'+'b'.repeat(24);
 const p={target:JSON.stringify({url}),tab:5,until:Date.now()+10000};
 const noop={addListener(){}};
 const chrome={runtime:{onInstalled:noop},alarms:{onAlarm:noop},tabs:{onRemoved:noop,update(){}},
 contextMenus:{onClicked:{addListener(fn){clicked=fn}}},action:{setBadgeText(x){badge=x.text}},storage:{session:{get:async()=>({paired18:p})}},
 scripting:{executeScript:async x=>{
 assert.equal(x.target.tabId,5);
 if(!x.args)return [{result:p.target,documentId:'paired'}];
 assert.equal(x.target.documentIds[0],'paired');assert.equal(x.args[1],'reply');delivered++;return [{result:true}];
 }}};
 vm.runInNewContext(fs.readFileSync('companion/expiry.js','utf8'),{chrome,URL});
 const info={menuItemId:'log18',selectionText:'reply',pageUrl:url};
 await clicked({...info,pageUrl:url+'x'});assert.equal(delivered,0);assert.equal(badge,'!');
 await clicked(info);assert.equal(delivered,1);assert.equal(badge,'OK');
 p.until=0;await clicked(info);assert.equal(delivered,1);
});
