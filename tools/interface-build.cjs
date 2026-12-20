/* Idempotent presentation build. Existing workspaces, storage keys and schemas stay intact. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),site=path.join(root,'site');
const read=p=>fs.readFileSync(path.join(site,p),'utf8'),write=(p,s)=>fs.writeFileSync(path.join(site,p),s);
function replace(s,from,to){if(!s.includes(from))throw Error('Unified interface target changed: '+from.slice(0,100));return s.replace(from,to);}
function patch(file,marker,fn){let s=read(file);if(!s.includes(marker)){s=fn(s);if(!s.includes(marker))throw Error('Missing patch marker: '+file);write(file,s);}}
patch('app.js','OSO_UNIFIED_ROUTER_V1',s=>{
 s=replace(s,"const key='mooncat-story-workshop-v1';",`const key='mooncat-story-workshop-v1';
 /* OSO_UNIFIED_ROUTER_V1 */
 let deviceLease=null,loadedDevice=false;
 try{deviceLease=localStorage.getItem(key);}catch{deviceLease=undefined;}`);
 s=s.replaceAll("document.querySelectorAll('nav button')","document.querySelectorAll('nav button[data-view]')");
 s=replace(s,"function go(v){view=v;render();}",`function go(v,fromHistory=false){
  if(!Object.hasOwn(labels,v))return null;
  view=v;if(!fromHistory&&/^https?:$/.test(location.protocol)&&location.hash!=='#'+v)history.pushState(null,'','#'+v);
  render();window.scrollTo(0,0);return true;
 }
 window.OSONavigate=go;
 const navigateHistory=()=>{const v=location.hash.slice(1)||'overview';if(v!==view)go(v,true);};
 window.addEventListener('popstate',navigateHistory);window.addEventListener('hashchange',navigateHistory);`);
 s=replace(s,"try{localStorage.setItem(key,JSON.stringify(data));dirty=false;",`try{
 const current=localStorage.getItem(key);
 if(deviceLease===undefined||current!==deviceLease)throw Error('Another tab changed the device save, or storage was unavailable. Export this tab, then load the current save before writing.');
 if(deviceLease&&!loadedDevice){if(!confirm('Replace the existing device save with this working copy? A backup of the previous save will be downloaded first.'))return;download('mooncat-previous-device-save.json',C.validate(JSON.parse(deviceLease)));}
 const serialized=JSON.stringify(data);localStorage.setItem(key,serialized);deviceLease=serialized;loadedDevice=true;dirty=false;`);
 s=replace(s,"data=parsed;selected=data.sessions[0]?.id||'';dirty=false;render();", "data=parsed;selected=data.sessions[0]?.id||'';deviceLease=v;loadedDevice=true;dirty=false;render();");
 s=replace(s," render();\n})();", " const initial=location.hash.slice(1)||new URLSearchParams(location.search).get('view');if(Object.hasOwn(labels,initial))view=initial;\n render();\n})();");
 return s;
});
patch('progress/app.js','OSO_UNIFIED_ROUTER_V1',s=>{
 s=replace(s,"function go(next){if(pending&&!confirm('Discard unapplied definition edits?'))return;pending=false;view=next;render();}",`/* OSO_UNIFIED_ROUTER_V1 */
function go(next,fromHistory=false){
 if(!PAGES.some(x=>x[0]===next))return null;
 if(pending&&!confirm('Discard unapplied definition edits?')){if(fromHistory)history.replaceState(null,'','#'+view);return false;}
 pending=false;view=next;
 if(!fromHistory&&/^https?:$/.test(location.protocol)&&location.hash!=='#'+next)history.pushState(null,'','#'+next);
 render();window.scrollTo(0,0);return true;
}
window.OSONavigate=go;
const navigateHistory=()=>{const next=location.hash.slice(1)||'dashboard';if(next!==view)go(next,true);};
window.addEventListener('popstate',navigateHistory);window.addEventListener('hashchange',navigateHistory);`);
 s=replace(s,"render();if(locked)$('storage-status')", "const initial=location.hash.slice(1)||new URLSearchParams(location.search).get('view');if(PAGES.some(x=>x[0]===initial))view=initial;\nrender();if(locked)$('storage-status')");return s;
});
patch('studio/index.html','OSO_UNIFIED_ROUTER_V1',s=>{
 s=replace(s,"function go(name){if(!Object.hasOwn(views,name))throw Error('Unknown workshop section.');view=name;if(/^https?:$/.test(location.protocol))history.replaceState(null,'','#'+name);render();window.scrollTo(0,0);}",`/* OSO_UNIFIED_ROUTER_V1 */
function go(name,fromHistory=false){if(!Object.hasOwn(views,name))return null;view=name;if(!fromHistory&&/^https?:$/.test(location.protocol)&&location.hash!=='#'+name)history.pushState(null,'','#'+name);render();window.scrollTo(0,0);return true;}
window.OSONavigate=go;
const navigateHistory=()=>{const name=location.hash.slice(1)||'build';if(name!==view)go(name,true);};
window.addEventListener('popstate',navigateHistory);window.addEventListener('hashchange',navigateHistory);`);
 s=replace(s,"document.querySelectorAll('a[href=\"sources.html\"]').forEach(a=>{a.href='#settings';a.textContent='Settings & references';a.onclick=e=>{e.preventDefault();go('settings');};});", "/* Help links retain their real destination; Settings remains in the native navigation. */");
 return s;
});
patch('atlas/app.js','OSO_UNIFIED_ROUTER_V1',s=>{
 s=replace(s,"function go(next){route=nav.some(x=>x[0]===next)?next:'discover';history.replaceState(null,'','#'+route);render();window.scrollTo(0,0);}",`/* OSO_UNIFIED_ROUTER_V1 */
function go(next){if(!nav.some(x=>x[0]===next))return null;route=next;if(location.hash!=='#'+route)history.pushState(null,'','#'+route);render();window.scrollTo(0,0);return true;}
window.OSONavigate=go;`);
 return s;
});
patch('index.html','oso-home-head',s=>{
 const start=s.indexOf('<header>'),end=s.indexOf('</header>',start)+9;
 if(start<0||end<9)throw Error('Home header missing.');
 const header=`<header class="oso-home-head"><div><p class="eyebrow">YOUR WORKSHOP / SOURCE LEDGER</p><h1 id="view-title">Make the next chapter hold.</h1></div><div class="actions"><label class="button" tabindex="0" id="import-label">Import workspace<input type="file" id="import" accept="application/json,.json,.txt,text/plain" hidden></label><button id="new-session" class="primary">+ New record</button><details><summary>More actions</summary><div class="oso-data-actions"><button id="demo">Try a sample</button><a class="button" href="atlas/">Open ATLAS Studio</a><a class="button" href="atlas/#lab">Play demos &amp; test matrix</a><a class="button" href="progress/">Command center: projects, prompts &amp; bots</a><a class="button" href="studio/">Open Creator Workshop</a></div></details></div></header>`;
 return s.slice(0,start)+header+s.slice(end);
});
const css=read('ui/workshop.css'),js=read('ui/workshop.js');
if(js.includes('</script>')||css.includes('</style>'))throw Error('Unsafe inline asset closing tag.');
for(const [file,workspace,base] of [['index.html','home','./'],['studio/index.html','create','../'],['progress/index.html','organize','../'],['atlas/index.html','play','../'],['studio/sources.html','help','../']]){
 let html=read(file);
 html=html.replace(/<!-- OSO_UNIFIED_STYLE_START -->[\s\S]*?<!-- OSO_UNIFIED_STYLE_END -->/g,'');
 html=html.replace(/<!-- OSO_UNIFIED_SCRIPT_START -->[\s\S]*?<!-- OSO_UNIFIED_SCRIPT_END -->/g,'');
 // Keep the original body tag compatible with the member account bootstrap and standalone tests.
 html=html.replace(/<body([^>]*)>/,(_,attrs)=>'<body'+attrs.replace(/ data-oso-(?:workspace|base)="[^"]*"/g,'')+'>');
 html=html.replace(/name="viewport" content="[^"]*"/,'name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"');
 if(workspace==='help')html=html.replace("default-src 'none'; style-src 'self';","default-src 'none'; script-src 'self'; style-src 'self';");
 const inline=workspace==='create';
 const style=inline?`<style id="oso-unified-style">${css}</style>`:`<link rel="stylesheet" href="${base}ui/workshop.css?v=unified-1">`;
 const script=inline?`<script id="oso-unified-script" data-oso-workspace="${workspace}" data-oso-base="${base}">${js}</script>`:`<script src="${base}ui/workshop.js?v=unified-1" data-oso-workspace="${workspace}" data-oso-base="${base}"></script>`;
 html=html.replace('</head>',`<!-- OSO_UNIFIED_STYLE_START -->${style}<!-- OSO_UNIFIED_STYLE_END --></head>`);
 html=html.replace('</body>',`<!-- OSO_UNIFIED_SCRIPT_START -->${script}<!-- OSO_UNIFIED_SCRIPT_END --></body>`);
 write(file,html);
}
const releasePath=path.join(site,'release.json');
if(fs.existsSync(releasePath)){const release=JSON.parse(fs.readFileSync(releasePath,'utf8'));release.interfaceVersion='unified-1.0';fs.writeFileSync(releasePath,JSON.stringify(release,null,2)+'\n');}
console.log('Unified interface built: five pages, native guarded routing, responsive navigation, portable Creator preserved.');
