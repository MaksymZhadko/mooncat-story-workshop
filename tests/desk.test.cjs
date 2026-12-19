'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const D=require('../site/atlas/desk.js');
const packet=(extra={})=>({kind:'atlas.story.v1',id:'source-A',title:'A tower',type:'story',fields:{premise:'Lost bells',opening:'I stand at the shore',lore:'SECRETS'},revision:'one',...extra});
const approve=(a,v='public',more={})=>D.revise(a,{...a.cards[0],visibility:v,confirmed:true,note:'NEVER INCLUDE',...more});
test('Desk keeps selected data private until approved and omits hidden fields on both paths',()=>{
 let author=D.incoming(undefined,packet(),['premise','opening'],'one');
 assert.doesNotMatch(JSON.stringify(author),/SECRETS/);
 assert.deepEqual(D.gm({author}),{});assert.throws(()=>D.outgoing({author}),/Approve/);
 author=approve(author,'gm');assert.equal(D.gm({author}).premise,'Lost bells');assert.equal(D.publicDraft({author}).premise,'');
 author=approve(author);const b={author,id:'branch-1'};
 const p=D.outgoing(b);assert.equal(p.fields.opening,'I stand at the shore');
 assert.equal(p.revision,'3');assert.equal(p.type,'return');assert.equal(p.id,b.id);
 assert.doesNotMatch(JSON.stringify([D.gm(b),p]),/NEVER INCLUDE|source-A|SECRETS/);
});
test('Duplicate source revisions are blocked per branch and new revisions cannot silently substitute approved text',()=>{
 const first=approve(D.incoming(undefined,packet(),['premise'],'one'));
 assert.throws(()=>D.incoming(first,packet(),['opening'],'two'),/already/);
 const next=D.incoming(first,packet({revision:'two',fields:{premise:'Revised'}}),['premise'],'two');
 assert.equal(D.gm({author:next}).premise,'Lost bells');
 assert.throws(()=>approve(next),/older version|one story brief/);
 assert.equal(first.cards.length,1);assert.doesNotThrow(()=>D.incoming(undefined,packet(),['opening'],'other'));
});
test('Memory needs evidence and user approval. New private text does not enter play',()=>{
 const a=D.incoming(undefined,packet({type:'memory'}),['premise'],'one');
 assert.throws(()=>approve(a),/evidence/);
 assert.throws(()=>approve(a,'gm',{confirmed:false}),/Review/);
 const b=approve(a,'gm',{evidence:'confidential source'});
 assert.match(D.gm({author:b}).lore,/Lost bells/);assert.doesNotMatch(JSON.stringify(D.gm({author:b})),/confidential/);
});
test('Only current player action and matching whole phrases cue an approved scene in play',()=>{
 const cue={kind:'cue',id:'cue',title:'The bell',note:'backstage',fields:{trigger:'ring, bell rope',scene:'A lantern fades',condition:'Tide is out',choices:'Listen or watch'},evidence:'',visibility:'gm',confirmed:true};
 const b={author:D.revise(undefined,cue),messages:[{role:'player',text:'I spring up.'}]};
 assert.deepEqual(D.gm(b),{});assert.match(D.gm(b,'Examine BELL-ROPE!').hooks,/lantern/);
 b.messages.push({role:'gm',text:'ring'});assert.deepEqual(D.gm(b),{});assert.equal(D.publicDraft(b).hooks,'');
});
test('Malformed source fields, excess bytes, accidental empty imports and stale edits rejected',()=>{
 for(const fields of [{constructor:'no'},{a:4},{a:'雪'.repeat(9000)}])assert.throws(()=>D.packet(packet({fields})));
 assert.throws(()=>D.incoming(undefined,packet(),[],'one'),/Select/);
 const a=D.incoming(undefined,packet(),['premise'],'one');
 assert.throws(()=>D.revise(approve(a),a.cards[0]),/newer/);
 const large='雪'.repeat(24000);
 assert.throws(()=>D.revise(a,{...a.cards[0],fields:{...a.cards[0].fields,opening:large,lore:large}}),/120 KB/);
});
