// Render the shared navigation at build time. Creator stays self-contained.
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '../site');
const pages = [
  ['home','Home','index.html'], ['progress','Plan','progress/index.html'],
  ['studio','Create','studio/index.html'], ['atlas','ATLAS','atlas/index.html'],
  ['help','Help','studio/sources.html']
];
const style = fs.readFileSync(path.join(root,'workshop.css'),'utf8');
const menu = fs.readFileSync(path.join(root,'workshop.js'),'utf8');
for (const [key,name,file] of pages) {
  const target = path.join(root,file), base = key==='home'?'./':'../';
  let html = fs.readFileSync(target,'utf8');
  const tabs = pages.map(([id,label,url])=>id===key?
    '<span aria-current="page">'+label+'</span>':
    '<a href="'+base+url.replace('index.html','')+'">'+label+'</a>').join('');
  const header = '<div class="mc-bar" role="banner"><div class="mc-logo">'+
    '<svg aria-hidden="true" viewBox="0 0 40 40" width="36" height="36" fill="currentColor"><path d="M27 2A18 18 0 1 0 38 25 16 16 0 0 1 27 2"/><path d="M14 28V16l5 4h6l5-4v12q-8 8-16 0M32 3l1.5 4L38 9l-4.5 1.5L32 15l-2-4.5L26 9l4-2Z"/></svg>'+
    'Moon Cat</div><div class="mc-tabs" role="navigation" aria-label="Workspaces">'+tabs+'</div></div>';
  const mobile = ['home','studio','progress'].includes(key);
  const css = key==='studio'?'<style>'+style+'</style>':'<link rel="stylesheet" href="'+base+'workshop.css">';
  const js = !mobile?'':key==='studio'?'<script>'+menu+'</script>':'<script src="'+base+'workshop.js"></script>';
  const block = (id,value)=>'<!-- mc-'+id+' -->'+value+'<!-- /mc-'+id+' -->';
  html=html.replace(/<!-- mc-(\w+) -->[\s\S]*?<!-- \/mc-\1 -->/g,'')
    .replace('</head>',()=>block('style',css)+'</head>')
    .replace('<body>',()=>'<body>'+block('bar',header+(mobile?'<button hidden id="mc-menu" aria-expanded="false" aria-controls="mc-panel">☰ Sections</button>':'')))
    .replace('</body>',()=>block('script',js)+'</body>');
  if(mobile)html=html.replace('<aside>','<aside id="mc-panel">');
  fs.writeFileSync(target,html);
}
