'use strict';
// Run only for the member Worker. Never place this output in site/ or in git.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const base=path.resolve(__dirname,'../site/atlas');
function bundle(matrix,library){
 const file=name=>fs.readFileSync(path.join(base,name),'utf8');
 const safe=x=>JSON.stringify(x).replaceAll('<','\\u003c');
 const html=file('index.html').replace('ATLAS 7 | Story Studio','ATLAS 3.10 | Crossroads • Member edition')
  .replace('content="no-referrer"','content="same-origin"')
  .replace(/<link rel="stylesheet" href="\.\/([\w.-]+)">/g,(_,name)=>'<style>'+file(name)+'</style>')
  .replace('id="rules-data" type="application/json">null',()=>'id="rules-data" type="application/json">'+safe(matrix))
  .replace(/<script src="\.\/([\w.-]+)"><\/script>/g,(_,name)=>{
   const src=name==='library.js'&&library?'window.CrossroadsLibrary='+safe(library)+';':file(name);
   if(/<\/script/i.test(src))throw Error('Unsafe script content in '+name);
   return '<script>\n'+src+'\n</script>';
  });
 if(!html.includes('window.AtlasCloud=')||html.includes('src="./')||!html.includes('id="patch-data" type="application/json">null'))throw Error('Unexpected member shell');
 return html;
}
module.exports=bundle;
if(require.main===module){
 const json=file=>JSON.parse(fs.readFileSync(file,'utf8'));
 const matrix=json(process.argv[2]),library=json(process.argv[3]);
 if(!matrix||!library||library.stories?.length!==18)throw Error('Missing member matrix or story library');
 const output=zlib.gzipSync(bundle(matrix,library),{level:9}).toString('base64');
 if(output.length>1900000)throw Error('Member bundle exceeds the release storage budget');
 process.stdout.write(output);
}
