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
