'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.join(__dirname,'../site/atlas');
const expected={'index.html':'9d6ff6f179d6a391b0a664a04b73018b7081e456','core.js':'f00449b37b6817c9d735e3254c84b9758bc8ca41','style.css':'86e80b8659fe9c0db33c955ee44397ea352e4dfe','app.js':'87fe02555712868993f6abb592477819490c2352','views.js':'48c208a714e50082ec1b6a0cd23cfc2411633c26','events.js':'9dadf99e2081f60f53125d837015a48defd05ff6'};
test('ATLAS release files match offline-tested source bytes',()=>{for(const [name,hash] of Object.entries(expected)){const b=fs.readFileSync(path.join(root,name));assert.equal(crypto.createHash('sha1').update(Buffer.from('blob '+b.length+'\0')).update(b).digest('hex'),hash,name);}});
test('ATLAS public shell contains no preloaded campaign or personal matrix',()=>{const h=fs.readFileSync(path.join(root,'index.html'),'utf8');assert.match(h,/id="rules-data" type="application\/json">null/);assert.match(h,/id="workbook-data" type="application\/json">null/);assert.doesNotMatch(h,/https:\/\/ooc\.ai\/story\//);});
