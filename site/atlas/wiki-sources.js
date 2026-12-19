/* Reference counts use explicit project links, never genre guesses or campaign state. */
(function(root){
'use strict';
const text=value=>typeof value==='string'?value.replace(/[\u0000-\u001f\u007f]+/g,' ').trim().slice(0,2000):'';
const norm=s=>text(s).normalize('NFKD').toLowerCase().replace(/\p{M}+/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const code=s=>/^[a-z0-9][a-z0-9_-]{0,39}$/i.test(text(s))?text(s):'';
const power=s=>/^P[0-9]{4}$/.test(text(s))?text(s):'';
const unique=values=>Array.from(new Set(values));
const byTitle=(a,b)=>a.title.localeCompare(b.title,'en')||a.id.localeCompare(b.id,'en');
function build(stories=[],data={}){
 const books=[],byID=new Map(),used=new Set(),terms=new Map();
 const rows=k=>Array.isArray(data?.[k])?data[k].slice(3).filter(Array.isArray).map(row=>row.map(c=>text(c?.v))):[];
 function define(id,title,family='',meaning='',cost=''){
  if(id&&title&&!byID.has(id))byID.set(id,{id,title,family,meaning,cost,books:[]});
 }
 for(const [key,family,title,,,,meaning,cost] of rows('Power Ontology')){
  define(power(key),title,family,meaning,cost);
 }
 function add(kind,key,title,genre,summary,ids,fallback=''){
  const id=(kind==='Story'?'story-':'ref-')+key;
  if(!key||!title||used.has(id))return;
  used.add(id);
  const links=unique(ids.filter(k=>byID.has(k)));
  for(const k of links)byID.get(k).books.push(id);
  const topics=links.map(k=>byID.get(k).title).join(' · ')||fallback;
  const b={id,code:key,title,genre,kind,summary,links,topics};
  books.push(b);
  // Keep topic names separate so a hit on one concept cannot promote every linked concept.
  terms.set(id,[id,key,title,genre,summary,!links.length?fallback:''].map(norm).join(' '));
 }
 for(const s of Array.isArray(stories)?stories:[]){
  const key=code(s?.code),title=text(s?.title);
  if(!key||!title||used.has('story-'+key))continue;
  const topics=Array.isArray(s.rules?.topics)?s.rules.topics:[];
  for(const t of topics)define(power(t?.code),text(t?.name));
  add('Story',key,title,text(s.genre),text(s.pitch),topics.map(t=>power(t?.code)),text(s.rules?.sheet));
 }
 for(const [key,,genre,title,raw,summary] of rows('World Index')){
  add('Book',code(key),title,genre,summary,raw?.match(/\bP\d{4}\b/g)||[]);
 }
 const concepts=[...byID.values()];
 for(const c of concepts)terms.set(c.id,[c.id,c.family,c.title,c.meaning,c.cost].map(norm).join(' '));
 const genres=unique(books.map(b=>b.genre).filter(Boolean)).sort((a,b)=>a.localeCompare(b,'en'));
 function search(query='',genre='',kind=''){
  const words=unique(norm(query).split(' ').filter(Boolean)),group=norm(genre),type=norm(kind);
  const matching=[],hits=new Map();
  for(const b of books){
   if((group&&norm(b.genre)!==group)||(type&&norm(b.kind)!==type))continue;
   const remaining=words.filter(word=>!terms.get(b.id).includes(word));
   const ids=remaining.length?b.links.filter(k=>remaining.every(word=>terms.get(k).includes(word))):b.links;
   if(remaining.length&&!ids.length)continue;
   matching.push(b);
   for(const id of ids){
    if(!hits.has(id))hits.set(id,[]);
    hits.get(id).push(b.id);
   }
  }
  const ranked=[];
  for(const c of concepts){
   const matched=hits.get(c.id)||[];
   if(matched.length||(!type&&!group&&!c.books.length&&words.every(w=>terms.get(c.id).includes(w)))){
    ranked.push({...c,books:matched,count:matched.length});
   }
  }
  ranked.sort((a,b)=>b.count-a.count||byTitle(a,b));
  return {books:matching,concepts:ranked};
 }
 return {books,concepts,genres,search};
}
const api={build};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AtlasWikiSources=api;
})(globalThis);
