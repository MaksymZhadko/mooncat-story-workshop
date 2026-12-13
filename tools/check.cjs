'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../site');let scripts=0,links=0;
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);}
for(const f of walk(root)){const text=fs.readFileSync(f,'utf8');
if(f.endsWith('.js')){new vm.Script(text,{filename:f});scripts++;}
if(f.endsWith('.html')){for(const [,attrs,code] of text.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){if(!/application\/json/.test(attrs)&&code.trim()){new vm.Script(code,{filename:f});scripts++;}}
for(const [,u] of text.matchAll(/(?:href|src)=["']([^"']+)["']/g)){if(/^(?:https?:|#|data:|blob:|mailto:)/.test(u))continue;let part=u.split(/[?#]/)[0];if(!part)continue;let full=path.resolve(path.dirname(f),decodeURIComponent(part));if(!full.startsWith(root+path.sep)&&full!==root)throw Error('Link outside site: '+f+' '+u);if(part.endsWith('/')||fs.existsSync(full)&&fs.statSync(full).isDirectory())full=path.join(full,'index.html');if(!fs.existsSync(full))throw Error('Missing local link: '+f+' -> '+u);links++;}}
if(/https:\/\/ooc\.ai\/story\/[a-f0-9]{24}|PRIVATE-MEMORY|drive\.google\.com\/drive\/folders\//.test(text))throw Error('Private-data marker in public site: '+f);
}
console.log(scripts+' scripts parsed; '+links+' local links resolved; public-file privacy checks passed.');
