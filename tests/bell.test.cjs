const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const src=fs.readFileSync('site/atlas/eclipse.js','utf8');
const ctx=vm.createContext({});
vm.runInContext(src.slice(src.indexOf('const bellClamp'),src.indexOf('function memberBell')),ctx);
const book=vm.runInContext('bellData',ctx);
test('20 interludes resolve each actor, beat and emotion without changing another story',()=>{
 assert.equal(book.scenes.length,20);assert.equal(new Set(book.scenes.map(s=>s.image)).size,20)
 const host={querySelector:()=>({querySelector:()=>({}),querySelectorAll:()=>[]})};
 for(const s of book.scenes){
 assert.equal(s.image.split('/').pop(),'scene'+s.id.slice(2)+'.webp')
 for(const beat of ['opening','mutualYes','after','stop']){
 const state={[s.id]:{beat,t:5}};
 ctx.checkedBell({bell6:{page:s.id,pages:state}});
 ctx.bellReader(host,book,s.id,state,null,null,'https://astraing-moon-archive.catela.chatgpt.site/','member')
 assert.ok(host.innerHTML.includes(s.image))
 s.cast.forEach((id,i)=>{
 const a=book.actors[id];assert.ok(a.age>=21);assert.ok(host.innerHTML.includes(a.name));assert.ok(host.innerHTML.includes(s.beats[beat][i]+'" selected'));
 for(const e of book.emotions)for(const t of [0,10]){
 const z=ctx.bellScore(a,e,t);assert.ok(z.focus>=0&&z.focus<=10&&z.speech>=0&&z.speech<=10&&z.strength>=1&&z.strength<=3)
 }
 })
 }
 }
 assert.throws(()=>ctx.checkedBell({bell6:{page:'T001',pages:{}}}))
 assert.throws(()=>ctx.checkedBell({bell6:{page:'AB01',pages:{AB01:{beat:'stop',t:4,moods:['E001','unknown']}}}}))
})
