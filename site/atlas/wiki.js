/* The reference, the interactive sandbox and the GM editors share one set of inputs.
   These articles describe original design examples. Book metadata is indexed separately. */
(function(root){
'use strict';
const node=typeof module!=='undefined'&&module.exports;
const C=node?require('./core'):root.AtlasCore,W=node?require('./world-rules'):root.AtlasWorldRules;
const M=node?require('./turn-matrix'):root.AtlasTurnMatrix,L=node?require('./load-matrix'):root.AtlasLoad;
const arts=node?require('./wiki-arts'):root.AtlasWikiArts,care=node?require('./wiki-care'):root.AtlasWikiCare;
const wild=node?require('./wiki-world'):root.AtlasWikiWorld,life=node?require('./survival'):root.AtlasSurvival;
const {sheet,sheets,rules,calculate}=M.create('Wiki · ');
const catalog={...arts,...care,...wild,survival:life.entries};
const sections=[
 ['Arts & energy', 'skill energy construction retention species vessel'],
 ['Learning & growth','candidate talent passive manual constitution realm'],
 ['Apothecary & spirit','herb poison disease healing cure curse blessing'],
 ['Wilds & survival','beast monster material survival']
];
const names={
 skill:'Skills',energy:'Energy sources',construction:'Construction',retention:'Energy retained',species:'Species',vessel:'Vessels',
 candidate:'Candidates',talent:'Talents',passive:'Passives',manual:'Skill books',constitution:'Constitutions',realm:'Cultivation stages',
 herb:'Herbs',poison:'Poisons',disease:'Diseases',healing:'Healing',cure:'Cures',curse:'Curses',blessing:'Blessings',
 beast:'Beasts',monster:'Monsters',material:'Materials',survival:'Survival'
};
const groups=sections.map(([name,keys])=>({name,keys:keys.split(' ')}));
const worlds={constitution:'actor',herb:'herb',poison:'ailment',disease:'ailment',healing:'herb',cure:'herb',curse:'ailment',blessing:'myth',beast:'beast',monster:'monster',material:'device',realm:'realm'};
const models={beast:'days positive harm condition ration',monster:'hp power tier vigor terrain armor strike',material:'power wear charge drain retention weight value',realm:'progress target foundation stability refine strain flow integrity control prep barrier'};
const related={skill:'energy construction passive',energy:'retention vessel skill',construction:'energy retention material',retention:'construction vessel constitution',species:'constitution vessel beast',vessel:'species energy realm',candidate:'passive talent manual',talent:'passive candidate constitution',passive:'candidate skill blessing',manual:'skill candidate realm',constitution:'species realm disease',realm:'constitution vessel manual',herb:'healing poison material',poison:'cure herb beast',disease:'healing curse survival',healing:'cure herb blessing',cure:'disease poison curse',curse:'blessing cure monster',blessing:'curse passive healing',beast:'species monster survival',monster:'beast material skill',material:'vessel construction survival',survival:'herb healing monster'};
const clean=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const check=(v,m)=>{if(!v)throw Error(m)};
const family=k=>Object.hasOwn(models,k)?'world':Object.hasOwn(care,k)?'care':k==='survival'?'survival':['species','vessel'].includes(k)?'load':['skill','energy','construction','retention'].includes(k)?'cast':'growth';
// Each setting varies physical demands, training conditions and available resources.
const contexts=[
 ['Standard','Use the starting ratings. Change a field to test your own setting.',1,0,0,0],
 ['Academy','Work under supervision. Lower output leaves time to correct mistakes and an extra hour to rest.',.8,10,-5,-2],
 ['Murim duel','Condense flow for a short contest. Watch for strain when matching a stronger stance.',1.25,6,8,-3],
 ['Dungeon party','Coordinate a longer expedition. Count the cost of carrying equipment between rooms.',1.15,-4,10,4],
 ['Tower trial','Push past a floor guardian. Check capacity before committing to a sustained technique.',1.5,-8,15,2],
 ['Spirit court','Rely on precise control in a setting where wards resist outside influence.',.95,14,20,1],
 ['Wilderness','Spend the day far from shelter. Plan around worn gear and thin provisions.',.9,-10,12,8],
 ['Dark fantasy','Expect lingering curses and scarce recovery. Leave an escape route.',1.35,-15,25,6],
 ['Cyberpunk','Use a calibrated interface. High peak demand competes with limited battery capacity.',1.4,8,5,-1],
 ['Rebirth','Start with a smaller reserve and precise recall. Previous knowledge still needs verification.',.65,12,-10,3]
].map(([title,brief,scale,control,pressure,hours],i)=>({title,brief,scale,control,pressure,hours,i}));
const articles=groups.flatMap((g,index)=>g.keys.flatMap(k=>catalog[k].map(([title,brief,use,tags,defaults],i)=>{
 const id=k+'-'+String(i+1).padStart(2,'0');
 const search=clean([k,names[k],title,brief,use,tags,defaults.pool,defaults.form,defaults.element,defaults.triggerKind,defaults.world?.stage].join(' '));
 return {id,k,index,family:family(k),title,brief,use,tags,defaults,search};
})));
const index=new Map(articles.map(a=>[a.id,a]));
const get=id=>index.get(id);
function find(q='',k=''){
 const words=clean(q).split(' ').filter(Boolean);
 return articles.filter(a=>(!k||a.k===k)&&words.every(w=>a.search.includes(w))).sort((a,b)=>score(b)-score(a));
 function score(a){return words.reduce((n,w)=>n+(clean(a.title).startsWith(w)?4:clean(a.title).includes(w)?2:clean(a.tags).includes(w)?1:0),0)}
}
const cell=v=>({v,f:''});
const directory='Wiki · Directory',scenarios='Wiki · Settings';
sheets[directory]=[['Article','Topic','Name','Description','Example or limit','Tags'],...articles.map(a=>[a.id,names[a.k],a.title,a.brief,a.use,a.tags])].map(r=>r.map(cell));
sheets[scenarios]=[['Setting','Rule','Demand ×','Precision points','Pressure points','Travel hours ±'],...contexts.map(x=>[x.title,x.brief,x.scale,x.control,x.pressure,x.hours])].map(r=>r.map(cell));
sheet('cast','Energy retained','One source, one cast. Advanced mixes and auras open in the Energy laboratory.',{
 eu:[60,'Input EU'],capacity:[150,'Capacity EU'],control:[.8,'Control'],formEfficiency:[.9,'Form'],elementEfficiency:[.95,'Element'],elemental:[1,'Element active'],methodEfficiency:[.95,'Method'],destinationEfficiency:[1,'Delivery']
},[
 ['free','Capacity margin','@capacity-@eu','EU','Negative margin blocks a cast.'],
 ['shaped','After shaping','@eu*@control*@formEfficiency','EU','Control and form apply in succession.'],
 ['converted','After element','@shaped*IF(@elemental=1,@elementEfficiency,1)','EU','Skip this cost with an untyped element.'],
 ['delivered','Energy retained','@converted*@methodEfficiency*@destinationEfficiency','EU','After method and destination losses, before upkeep.'],
 ['loss','Loss','@eu-@delivered','EU','Input minus retained energy.'],
 ['rate','Retention','IFERROR(@delivered/@eu*100,0)','%','A single source skips the mixing factor.']
]);
sheet('growth','Learning','Count observations and forecast XP. A proposal must pass the campaign evidence checks.',{
 threshold:[5,'Events required'],evidence:[3,'Sample observations'],xp:[10,'Base XP'],difficulty:[1.2,'Difficulty'],contribution:[1,'Contribution']
},[
 ['short','Events still needed','MAX(0,@threshold-@evidence)','events','Use separate qualifying events.'],
 ['percent','Progress','MIN(100,100*@evidence/@threshold)','%','The threshold alone never grants an ability.'],
 ['potential','Estimated XP','@xp*@difficulty*@contribution','XP','Before repeat penalties, approval or rounding.']
]);
sheet('care','Effects','Fictional effect strength, independent of GM inventory and the campaign clock.',{
 power:[24,'Base points'],resist:[30,'Resistance or loss'],duration:[3,'Turns'],stacks:[2,'Stacks']
},[
 ['raw','Unmitigated','@power*@stacks','points','Multiply the starting strength by identical applications.'],
 ['tick','Per turn','@raw*(1-@resist/100)','points','A 100% loss leaves no effect.'],
 ['total','Full duration','@tick*@duration','points','Assumes a constant target and no interruption.'],
 ['avoided','Blocked or lost','(@raw-@tick)*@duration','points','These game points are separate from HP.']
]);
Object.assign(sheets,life.sheets);
const unit=(k,title)=>[k,title+' · 0–1',0,1,'any'];
const spec={
 cast:[['eu','Input EU',.001,1e9,'any'],['capacity','Capacity EU',.001,1e9,'any'],unit('control','Control'),unit('formEfficiency','Form'),unit('elementEfficiency','Element'),unit('methodEfficiency','Method'),unit('destinationEfficiency','Delivery')],
 growth:[['evidence','Sample events',0,1e6,1],['threshold','Events required',1,1e6,1],['xp','Base XP',0,1e5,'any'],['difficulty','Difficulty',0,100,'any'],unit('contribution','Contribution')],
 care:[['power','Power',1,100,1],['resist','Resistance or loss · %',0,100,1],['duration','Turns',1,100,1],['stacks','Stacks',1,5,1]],
 load:Object.entries(L.fields).map(([k,[title,min,max,step]])=>[k,title,min,max,step]),survival:life.fields
};
function fields(a){
 if(a.family==='world')return models[a.k].split(' ').map(k=>{
  const f=W.models[worlds[a.k]].inputs.find(x=>x.id===k);return [k,f.label,f.min,f.max,f.step];
 });
 return spec[a.family].filter(([k])=>k!=='elementEfficiency'||a.defaults.element!=='None');
}
function initial(a,i=0){
 const ctx=contexts[i];check(ctx,'Choose a setting.');
 const {scale,control,pressure,hours}=ctx;
 const source=a.family==='world'?a.defaults.world:a.defaults;
 const d={...L.defaults,contribution:1,destinationEfficiency:1,...source};
 const adjust=(k,val)=>{d[k]=val};
 if(i)switch(a.family){
  case 'cast':adjust('eu',d.eu*scale);adjust('control',d.control+control/100);break;
  case 'growth':adjust('difficulty',d.difficulty*scale);adjust('threshold',d.threshold+Math.round(pressure/5));break;
  case 'care':adjust('resist',d.resist+pressure);adjust('power',d.power*scale);adjust('duration',d.duration+Math.sign(hours));break;
  case 'load':adjust('request',d.request*scale);adjust('stress',d.stress+pressure/100);adjust('link',d.link+control/100);break;
  case 'survival':adjust('hours',d.hours+hours);if(ctx.title==='Academy')adjust('rest',d.rest+1);adjust('effort',d.effort*scale);adjust('weather',d.weather+pressure);adjust('shelter',d.shelter+control);break;
  case 'world':
   if(a.k==='monster'){adjust('tier',d.tier*scale);adjust('terrain',d.terrain+pressure/100)}
   if(a.k==='beast'){adjust('days',d.days+hours);adjust('ration',d.ration*scale);adjust('condition',d.condition+control/100)}
   if(a.k==='material'){adjust('wear',d.wear+pressure);adjust('charge',d.charge*scale);adjust('drain',d.drain*scale)}
   if(a.k==='realm'){adjust('strain',d.strain+pressure);adjust('target',d.target*scale);adjust('control',d.control+control/100)}
 }
 return Object.fromEntries(fields(a).map(([k,,min,max,step])=>[k,Math.max(min,Math.min(max,step===1?Math.round(d[k]):Number(d[k].toFixed(6))))]));
}
function build(a,d){
 const {pool,...rest}=a.defaults;
 const extra=!['qi','mana'].includes(pool);
 return {...rest,...d,qi:pool==='qi'?d.eu:0,mana:pool==='mana'?d.eu:0,aux:extra?d.eu:0,auxSource:extra?C.auxiliary.find(x=>x.toLowerCase()===pool):'None',
 mode:'Cast',mixEfficiency:1,turns:0,upkeep:0,effects:[]};
}
function world(a,d){
 const k=worlds[a.k],v={...W.defaults(k),...a.defaults.world};
 if(a.family==='world')Object.assign(v,d);
 // The generic effect scale and the world models use different units. Keep world time and HP explicit.
 if(k==='ailment'){v.severity=Math.min(100,d.power*d.stacks);v.resist=d.resist/100;v.duration=d.duration*10}
 if(k==='herb'){
  v.quality=1-d.resist/100;v.value=d.power;v.renew=d.stacks;
  if(a.k==='healing')v.heal=Math.max(0,Math.round(d.power*v.quality));
 }
 if(k==='myth'){v.followers=Math.min(95,30+d.power);v.memory=100-d.resist;v.challenge=d.resist}
 W.evaluate(k,v);return v;
}
function evaluate(a,d){
 for(const [k,title,min,max,step] of fields(a))check(Number.isFinite(d[k])&&d[k]>=min&&d[k]<=max&&(step!==1||Number.isInteger(d[k])),'Check '+title+' · '+min+' to '+max);
 const f=a.family;
 if(f==='survival')return life.evaluate(d);
 if(f==='load'){
  const model={...L.defaults,...a.defaults,...d},v=L.compute(model);
  return {model,verdict:v.status,rows:L.outputs.filter(([k])=>['supported','matched','limit','held','free','deficit','spare','ratio'].includes(k)).map(([k,label,,unit])=>[label,v[k],unit])};
 }
 if(f==='world'){
  const k=worlds[a.k],model=world(a,d),v=W.evaluate(k,model);
  return {model,verdict:W.models[k].label,rows:W.models[k].outputs.map(o=>[o.label,v[o.id],o.unit])};
 }
 const v=calculate(f,{...d,elementEfficiency:d.elementEfficiency??1,elemental:+(a.defaults.element!=='None')});
 const rows=rules[f].calc.map(o=>[o.label,v[o.id],o.unit]);
 if(f==='cast'){
  const model=build(a,d);
  if(v.free>=0)check(Math.abs(C.construction(model).delivered-v.delivered)<.00001,'Energy preview mismatch');
  return {model,verdict:v.free<0?'Overload':'Within capacity',blocked:v.free<0,rows};
 }
 if(f==='growth')return {verdict:v.short?'In training':'Ready for review',rows};
 return {verdict:v.tick?'Active effect':'Fully resisted',rows,model:world(a,d)};
}
function links(a){
 const f=a.family;
 if(f==='load')return [L.species,L.vessel];
 if(f==='survival')return Object.keys(life.sheets);
 const k=worlds[a.k];
 return [...(rules[f]?[rules[f].name]:[]),...(k?[W.models[k].sheet]:[])];
}
const api={names,articles,contexts,groups,get,find,fields,initial,evaluate,links,worlds,related,rules,sheets,directory,scenarios};
if(node)module.exports=api;else root.AtlasWiki=api;
})(globalThis);
