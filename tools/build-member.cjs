'use strict';
// Run only for the member Worker. Never place this output in site/ or in git.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const base=path.resolve(__dirname,'../site/atlas');
function bundle(matrix,library){
 const file=name=>fs.readFileSync(path.join(base,name),'utf8');
 const safe=x=>JSON.stringify(x).replaceAll('<','\\u003c');
 // Public multi-workspace navigation is not deployed to the separately authenticated member origin.
 const html=file('index.html').replace(/<!-- OSO_UNIFIED_STYLE_START -->[\s\S]*?<!-- OSO_UNIFIED_STYLE_END -->/g,'').replace(/<!-- OSO_UNIFIED_SCRIPT_START -->[\s\S]*?<!-- OSO_UNIFIED_SCRIPT_END -->/g,'').replace(/\.js\?v=\d+(?=")/g,'.js').replace('ATLAS 7 | Story Studio','ATLAS 3.13 | Crossroads • Member edition')
  .replace('content="no-referrer"','content="same-origin"')
  .replace(/<link rel="stylesheet" href="\.\/([\w.-]+)">/g,(_,name)=>'<style>'+file(name)+'</style>')
  .replace('id="rules-data" type="application/json">null',()=>'id="rules-data" type="application/json">'+safe(matrix))
  .replace(/<script src="\.\/([\w.-]+)"><\/script>/g,(_,name)=>{
   // The Worker adds these once, after the account bootstrap.
   if(['theatre.js','audience.js','eclipse.js'].includes(name))return '';
   const src=name==='library.js'&&library?'window.CrossroadsLibrary='+safe(library)+';':file(name);
   if(/<\/script/i.test(src))throw Error('Unsafe script content in '+name);
   return '<script>\n'+src+'\n</script>';
  });
 if(!html.includes('window.AtlasCloud=')||html.includes('src="./')||!html.includes('id="patch-data" type="application/json">null'))throw Error('Unexpected member shell');
 return html;
}
function fullMatrix(matrix){
 const C=require('../site/atlas/core.js'),W=require('../site/atlas/world-rules.js'),M=require('../site/atlas/turn-matrix.js');
 const L=require('../site/atlas/load-matrix.js'),S=require('../site/atlas/social.js');
 return C.rules({...matrix,...W.cached,...M.sheets,...L.sheets,...S.sheets,...require('../site/atlas/wiki.js').sheets});
}
module.exports=bundle;
module.exports.fullMatrix=fullMatrix;
if(require.main===module){
 const json=file=>JSON.parse(fs.readFileSync(file,'utf8'));
 const matrix=json(process.argv[2]),library=json(process.argv[3]);
 if(!matrix||!library||library.stories?.length!==18)throw Error('Missing member matrix or story library');
 const content=process.argv[4]==='--matrix'?JSON.stringify(fullMatrix(matrix)):bundle(matrix,library);
 const output=zlib.gzipSync(content,{level:9}).toString('base64');
 if(output.length>1900000)throw Error('Member bundle exceeds the release storage budget');
 process.stdout.write(output);
}
