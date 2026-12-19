const test=require('node:test'),assert=require('node:assert/strict'),policy=require('../site/atlas/audience.js')();
const ratings=['general','18+',undefined];
const make=(audience,age)=>({audience,character:{age},boundaries:{mature:true,romance:true,oppression:true}});
test('adult access needs verified adult viewer status, regardless of character ages',()=>{
 for(const age of [0,17,18,20,21,35,null,Infinity,'21'])for(const verified of [false,true]){
 assert.equal(policy.canView('18+',age,verified),verified&&[18,20,21,35].includes(age));
 assert.equal(policy.canView('general',age,verified),true);
 assert.equal(policy.canView(undefined,age,verified),false);
 }
});
test('no automatic scene opt-in, legacy flags cannot authorize a general or unrated scene',()=>{
 for(const audience of ratings)for(const age of [null,17,18,20,21,30]){
 const c=make(audience,age),before=JSON.stringify(c);
 assert.match(policy.instructions(c),/No intimate/);
 assert.equal(policy.instructions(c,true).includes('This scene only'),audience==='18+'&&age>=21);
 assert.equal(policy.flags(c).mature,audience==='18+');
 assert.equal(JSON.stringify(c),before);
 }
});
test('rating review gates text, covers and links independently',()=>{
 const checked={common:true,cover:true,rating:true};
 for(const audience of ratings){
 assert.equal(policy.review({audience},checked).length===0,!!audience);
 assert.equal(policy.review({audience},{...checked,link:true}).length===0,audience==='general');
 for(const x of Object.keys(checked))assert(policy.review({audience},{...checked,[x]:false}).length);
 }
});
test('separate test receipts reject overrun, zero charges, refunds, missing numbers and fractions',()=>{
 assert.equal(policy.receipt(4875,10000,9875),5000);
 for(const args of [[4876,10000,9875],[0,5,6],[0,7,7],[0,null,7],[0,8.5,7],[0,5,-5],[0,NaN,0]])assert.throws(()=>policy.receipt(...args));
});
function sample17(n,size){
 const url='https://ooc.ai/story/'+'a'.repeat(24)+'/episode/'+'b'.repeat(24);
 const c={source:'OOC run · '+url},b={messages:[]};
 function add(role,text){b.messages.push({role,text,source:url+' · message '+(b.messages.length+1)})}
 for(let i=0;i<n;i++){add('player','Go');add('gm','Day 3 '+'x'.repeat(size))}
 return {c,b,add};
}
test('Pacing counts one turn per player action and preserves existing clock cues',()=>{
 const {c,b,add}=sample17(5,1800);add('gm','continued');
 const p=policy.pacing(c,b);
 assert.deepEqual(p.stats,{answered:5,typical:1806,multi:1,dated:5,blocks:6});
 assert.equal(p.mode,'scene');assert.match(p.text,/Never invent a date/);
 assert.equal(policy.pacing(c,{messages:[]}).mode,'normal');
});
test('Ignore local messages and unrelated runs, require five replies and honor timeline override',()=>{
 const {c,b,add}=sample17(4,500);
 b.messages.push({role:'gm',text:'x'.repeat(5000)});
 assert.equal(policy.pacing(c,b).mode,'normal');
 add('player','stay');add('gm','yes');
 assert.equal(policy.pacing(c,b).mode,'dialogue');
 assert.equal(policy.history({source:c.source.replace(/b$/,'c')},b).answered,0);
 b.gmPacing='scene';assert.equal(policy.pacing(c,b).mode,'scene');
 b.gmPacing='invalid';assert.equal(policy.pacing(c,b).setting,'auto');
});
test('Reviewed examples inform pacing without unlocking adult permissions',()=>{
 const rows=Array.from({length:5},()=>({outcome:'answered',text:'hello'}));
 assert.equal(policy.analyze(rows,'adult').mode,'dialogue');
 assert.equal(policy.analyze(rows,'general').strict,true);
 rows.push({outcome:'refused'},{outcome:'redirected'});
 assert.equal(policy.analyze(rows,'adult').strict,true);
 const c=make('18+',25);
 assert.equal(policy.flags(policy.effective(c,{manualGeneral:true})).romance,false);
 assert.equal(policy.flags(c).romance,true);
});
