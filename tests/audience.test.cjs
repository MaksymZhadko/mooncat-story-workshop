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
