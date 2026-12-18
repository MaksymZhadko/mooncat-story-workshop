/* The two load worksheets and the validated save model use the same physical limits. */
(function(root){
'use strict';
const node=typeof module!=='undefined'&&module.exports;
const C=node?require('./core.js'):root.AtlasCore;
const X=node?require('./formulas.js'):root.AtlasFormulas;
const A=node?require('./world-atlas.js'):root.AtlasWorldAtlas;
const species='Species limits',vessel='Vessel load',index='Library index';
const defaults={lineage:'Human',channels:8,perChannel:25,frame:1,affinity:.9,adaptation:1,stress:0,vessel:'Core',capacity:150,integrity:1,link:1,occupied:10,reserve:10,request:100};
const fields={
 channels:['Channels',1,100,1,'Number of channels available to this species'],
 perChannel:['EU per channel',.001,1e6,'any','Unmodified throughput of one channel'],
 frame:['Frame factor',.25,4,'any','Species size and structure, relative to 1'],
 affinity:['Affinity',0,1,'any','Fraction of the channel flow compatible with the energy source'],
 adaptation:['Adaptation',0,1,'any','Fraction usable with current training'],
 stress:['Strain',0,1,'any','Fraction temporarily unavailable'],
 capacity:['Rated capacity · EU',.001,1e9,'any','Maximum for this vessel before damage'],
 integrity:['Integrity',0,1,'any','Remaining structural strength'],
 link:['Compatibility',0,1,'any','Fraction retained by the vessel connection'],
 occupied:['Occupied · EU',0,1e9,'any','Energy already in use'],
 reserve:['Reserved · EU',0,1e9,'any','Safety margin unavailable to the build'],
 request:['Requested · EU',0,1e9,'any','Combined input before casting losses']
};
const outputs=[
 ['potential','Channel capacity','@channels*@perChannel*@frame','EU','All channels at full output'],
 ['attuned','Adapted flow','@potential*@affinity*@adaptation','EU','After energy affinity and training'],
 ['supported','Species limit','@attuned*(1-@stress)','EU','Available flow under current strain'],
 ['intact','Undamaged capacity','@capacity*@integrity','EU','After wear or damage'],
 ['matched','Vessel limit','@intact*@link','EU','After compatibility losses'],
 ['limit','Safe ceiling','MIN(@matched,@supported)','EU','Lower of the species and vessel limits'],
 ['held','Committed space','@occupied+@reserve','EU','Existing use and safety reserve'],
 ['free','Capacity for a new build','MAX(0,@limit-@held)','EU','Use this capacity in the Energy builder'],
 ['total','Combined load','@held+@request','EU','Used, reserved and requested energy'],
 ['deficit','Overload','MAX(0,@total-@limit)','EU','Reduce input or release capacity before casting'],
 ['spare','Headroom','MAX(0,@limit-@total)','EU','Space remaining after this request'],
 ['ratio','Load ratio','IFERROR(@total/@limit,0)','ratio','1 means 100% load. Zero capacity is unavailable.'],
 ['status','Load check','IF(@limit=0,"Unavailable",IF(@deficit>0.000000001,"Overload",IF(@ratio>=0.9,"Near limit","Ready")))','Gate','A 90% warning still permits a request within the limit']
];
const cell=(v,f='')=>({v,f});
const sheets={};
for(const name of [species,vessel]){
 const rows=[['Measure','Value','Unit','Rule'].map(v=>cell(v))],addr={};
 for(const [id,[label,,,,note]] of Object.entries(fields).slice(0,name===species?6:12)){
  addr[id]='B'+(rows.length+1);
  rows.push([cell(label),cell(defaults[id]),cell('Input'),cell(note)]);
 }
 for(const [id,label,expr,unit,note] of outputs.slice(0,name===species?3:13)){
  const f='='+expr.replace(/@([a-z]+)/gi,(_,field)=>addr[field]);
  addr[id]='B'+(rows.length+1);
  rows.push([cell(label),cell(null,f),cell(unit),cell(note)]);
 }
 sheets[name]=rows;
 const book=X.book({[name]:rows});
 for(let i=1;i<rows.length;i++)if(rows[i][1].f)rows[i][1].v=book.get(name,i,1);
}
const ids=Object.keys(A.groups);
sheets[index]=[['Entry','Category','Preset','Genre','Area','Variant'],...ids.flatMap(k=>A.list(k).map(r=>[r.code,A.groups[k],r.name,r.genre,r.place,r.style]))].map(row=>row.map(v=>cell(v)));
function compute(d){
 const exact=C.vesselLoad(d),book=X.book({[vessel]:sheets[vessel]});
 Object.keys(fields).forEach((k,i)=>book.set(vessel,i+1,1,d[k]));
 const results={};
 outputs.forEach(([k],i)=>{
  const r=book.get(vessel,i+13,1);
  if(r!==exact[k]&&(!Number.isFinite(r)||Math.abs(r-exact[k])>1e-8))throw Error('Matrix mismatch for '+k);
  results[k]=r;
 });
 return results;
}
const api={fields,outputs,defaults,sheets,species,vessel,index,compute};
if(node)module.exports=api;else root.AtlasLoad=api;
})(globalThis);
