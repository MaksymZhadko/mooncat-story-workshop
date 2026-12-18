/* Studio 3.5. Deterministic workbook tools. No campaign mutations. */
(function(root){
'use strict';
const Core=typeof module!=='undefined'?require('./core.js'):root.AtlasCore;
const number=(v,name,lo=0,hi=1e12)=>{
 if(typeof v!=='number'||!Number.isFinite(v)||v<lo||v>hi)throw Error('Check '+name+' ('+lo+' to '+hi+')');
 return v;
};
const unit=(x,label)=>number(x,label,0,1);
const key=s=>String(s??'').trim().normalize('NFKC').replace(/\s+/g,' ').toLowerCase();
const clean=v=>typeof v==='string'&&v.trim().length>0;
const positive=(x,label)=>number(x,label,.000001);
function pool({capacity,opening,reserve,recovery}){
 number(capacity,'capacity');number(opening,'opening balance');number(reserve,'reserve');number(recovery,'recovery');
 if(opening>capacity)throw Error('Opening balance exceeds capacity');
 const restored=Math.min(capacity,opening+recovery);
 if(reserve>restored)throw Error('Reserve exceeds available energy');
 return restored-reserve;
}
function access(queue,proof){
 const systems=new Set(),checks=[];
 let mixed=false;
 for(const row of queue){
  if(row.qi)systems.add('Qi');if(row.mana)systems.add('Mana');if(row.aux)systems.add(row.auxSource);
  if(row.mode==='Aura')systems.add('Aura');
  systems.add(row.element==='None'?'Non-elemental':'Elements');
  mixed||=Core.construction(row).mixed;
 }
 for(const [k,title] of [['world','World availability'],['actor','Actor access'],['prereq','Prerequisites'],['verified','Technique verified'],['mix','Mix permitted']]){
  if((k!=='mix'||mixed)&&!proof[k])checks.push(title);
 }
 if(!clean(proof.source))checks.push('Evidence source');
 return {systems:[...systems],mixed,checks};
}
function trigger(d,b){
 number(d.evidence,'evidence');positive(d.threshold,'threshold');
 const same=m=>m?.candidate&&key(m.candidate.name)===key(d.name)&&key(m.candidate.event)===key(d.event);
 const duplicate=!!d.recorded||!!b?.memories.some(same);
 const tests=[
  ['Skill or trait name',clean(d.name)],['Event reference',clean(d.event)],['Evidence source',clean(d.source)],
  ['Evidence threshold',d.evidence>=d.threshold],['Actor access',!!d.access],['Prerequisites',!!d.prerequisites],
  ['Cooldown ready',!!d.cooldown],['GM review',!!d.approved],['Unique event for this skill',!duplicate]
 ];
 return {tests,progress:Math.min(1,d.evidence/d.threshold),duplicate,ready:tests.every(t=>t[1])};
}
function practice(d){
 const xp=number(d.prior,'prior XP')+number(d.practice,'practice')*number(d.learning,'learning');
 const mastery=Math.min(1,xp/positive(d.required,'mastery threshold'));
 const output=number(d.power,'base effect')*number(d.synergy,'synergy')*number(d.condition,'condition')*mastery;
 const remaining=Math.max(0,number(d.cooldown,'cooldown')-number(d.elapsed,'elapsed time'));
 const upkeep=number(d.cost,'upkeep')*number(d.ticks,'ticks')*number(d.sustain,'upkeep factor');
 return {xp,mastery,output,remaining,upkeep,ready:!!(d.access&&d.learned&&d.funded&&!remaining)};
}
function xp(d,b){
 const raw=Core.xp(d)*unit(d.novelty,'novelty');
 const whole=Math.floor(raw+1e-9),id=key(d.event),char=d.track==='character';
 const duplicate=!!d.recorded||!!b?.events.some(e=>
  (e.award&&key(e.award.event)===id&&e.award.track===d.track)||
  ((e.cast&&(char||e.cast.track===d.track)||char&&e.engine?.xp>0)&&key(e.id)===id))||
  (char&&!!b?.game?.claims.some(c=>key(c)===id));
 const tests=[['Event reference',!!id],['Evidence source',clean(d.source)],['Evidence verified',!!d.verified],
  ['Unique event on this track',!duplicate],['Award from 1 to 100,000 whole XP',whole>=1&&whole<=100000]];
 return {raw,whole,duplicate,tests,ready:tests.every(t=>t[1])};
}
function growth(d,extra=0){
 const goal=Math.ceil(positive(d.coefficient,'level base')*number(d.growth,'growth',1,100)**(number(d.level,'level',1,10000)-1));
 if(!Number.isSafeInteger(goal))throw Error('Level target exceeds the calculator range');
 const total=number(d.current,'current level XP')+number(extra,'additional XP');
 return {goal,total,missing:Math.max(0,goal-total),surplus:Math.max(0,total-goal)};
}
function column(i){
 let s='';for(i++;i;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s;
}
function index(data){
 return Object.entries(data).map(([name,rows])=>{
  const width=rows.reduce((w,r)=>Math.max(w,r.length),0);
  const header=rows.length>=3&&rows[0].filter(c=>c.v!==null&&c.v!=='').length<=1&&rows[2].filter(c=>typeof c.v==='string'&&c.v).length>=2?2:
   (rows[0]?.length>1&&rows[0].every(c=>typeof c.v==='string'&&!!c.v&&!c.f)?0:-1);
  const labels=Array.from({length:width},(_,i)=>rows[header]?.[i]?.v||column(i));
  let total=0;
  const entries=rows.map((cells,i)=>{
   const count=cells.filter(c=>!!c.f).length;total+=count;
   return {name,cells,i,count,labels,search:key([name,...cells.flatMap(c=>[c.v,c.f])].join(' '))};
  });
  return {name,labels,entries,total,width,header,description:header===2?rows[0][0]?.v:''};
 });
}
function find(list,{sheet='',query='',formula=false,field=-1,value='',includeHeader=false}={}){
 const terms=key(query).split(' ').filter(Boolean);
 return list.filter(s=>!sheet||s.name===sheet).flatMap(s=>s.entries.filter(r=>{
  if(!includeHeader&&!terms.length&&r.i<=s.header)return false;
  if(formula&&!r.count)return false;
  if(field>=0&&value&&String(r.cells[field]?.v??'')!==value)return false;
  return terms.every(t=>r.search.includes(t)||key(r.name+'!'+(r.i+1))===t);
 }));
}
const api={pool,access,trigger,practice,xp,growth,key,column,index,find};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AtlasFactors=api;
})(globalThis);
