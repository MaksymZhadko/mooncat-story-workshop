const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const site=path.join(__dirname,'../site');
const pages=['index.html','progress/index.html','studio/index.html','atlas/index.html','studio/sources.html'];
for(const file of pages)test('Workshop navigation on '+file,()=>{
  const html=fs.readFileSync(path.join(site,file),'utf8');
  assert.equal(html.split('class="mc-bar"').length,2);
  const links=html.split('class="mc-tabs"')[1].split('</div>')[0];
  assert.equal(links.split('aria-current="page"').length,2);
  const targets=Array.from(links.matchAll(/href="(.*?)"/g),([,href])=>{
    const url=path.join(path.dirname(file),href);
    return url.endsWith('/')?path.join(url,'index.html'):url;
  });
  assert.deepEqual(targets.sort(),pages.filter(p=>p!==file).sort());
  if(file==='studio/index.html'){
    assert.doesNotMatch(html,/<script src=|<link rel="stylesheet"/);
    assert.match(html,/id="mc-menu"/);
  }
});
