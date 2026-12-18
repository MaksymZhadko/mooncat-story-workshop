/* World sources are immutable designs. No player data or campaign cache lives in this module. */
(function(root){
'use strict';
const node=typeof module!=='undefined'&&module.exports;
const W=node?require('./world-rules.js'):root.AtlasWorldRules;
const S=node?require('./world-stories.js'):root.AtlasStories;
const C=node?require('./core.js'):root.AtlasCore;
const clean=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[\p{P}\p{S}\s]+/gu,' ').trim();
const short=s=>String(s).slice(0,100).trim();
const kinds=['actor','myth',...S.living];
const groups={actor:'Actors',beast:'Beasts',monster:'Monsters',herb:'Herbs',ailment:'Poisons & curses',device:'Devices',realm:'Realms',myth:'Mythology',dice:'Dice checks',species:'Species',vessel:'Vessels',unit:'Energy units'};
// Theme, location, role, family, pet, threat, flora, affliction, device, two stages,
// tradition, check, vessel, measured unit and a local rule for the encounter.
const themes=[
 ['Horror','Hollow parish','Bell finder','Mothfolk','whisper moth','faceless usher','veil nettle','dream rot','chime trap','Watcher','Keeper of names','The empty choir','Find the voice behind the wall','Bone bell','Echo','Leave the last bell silent'],
 ['Isekai','Crosswind ferry','Interpreter','Windkin','mirror otter','gate mimic','wayroot','tongue fog','passage dial','Arrival','Bridge keeper','The river that ran inland','Translate the ferryman’s warning','Gate shard','Transit bead','Return a borrowed word to its speaker'],
 ['Revenge','Ash tribunal','Petitioner','Cinderborn','ink raven','debt hunter','gallows lily','oath fever','witness seal','Claimant','Arbiter','The last petition','Trace a false signature','Signet','Oath knot','Offer the accuser a chance to retract'],
 ['Betrayal','Broken truce','Standard bearer','Ironkin','banner hound','splinter knight','truce fern','divided sight','pledge ring','Outcast','Shield giver','The banner with two shadows','Identify the changed guard','Oath plate','Pact mark','Speak the names of both companies'],
 ['Second chance','Lantern kitchen','Caretaker','Hearthfolk','hearth mouse','hunger shade','kindleleaf','porcelain sleep','warming stone','Guest','Keeper of keys','The borrowed doorstep','Recognize an old promise','Hearthstone','Ember','Set aside a place for the last arrival'],
 ['Romance','Moonlit quay','Courier','Pearlkin','ribbon dove','letter thief','paper rose','rose hush','courier brooch','Messenger','Trusted envoy','The sealed letter','Recover a letter without opening it','Pearl locket','Heart mote','Ask before opening another person’s letter'],
 ['Drama','Festival square','Stagehand','Chorus folk','stage finch','mask collector','ribbon orchid','false applause','light wheel','Understudy','Director','The missing encore','Spot the swapped costume','Resonator','Beat','Make room for the missing performer'],
 ['Fake heir','Ivory orchard','Genealogist','Orchard folk','seal lynx','crown warden','crest ivy','amber veil','lineage lens','Witness','Steward','The seed that wore a crown','Authenticate the third seal','Crown jewel','Seal','Read the earliest register aloud'],
 ['Redemption','Salt terraces','Field keeper','Tideborn','shore ox','wreck guard','brine reed','salt ache','tide clock','Debtor','Restorer','The oar and the plough','Repair the sluice gate','Tide bowl','Tide token','Mend the gate before claiming a harvest'],
 ['Murim','Bamboo courtyard','Disciple','Cloudfolk','ridge crane','iron palm guardian','wind ginseng','hollow pulse','breath gauge','Rooted stance','Open meridian','The roofless school','Read an opponent’s stance','Dantian','Breath','Return the training sword before the third bow'],
 ['Tower','Hanging stair','Climber','Cliffkin','chalk gecko','landing keeper','rope moss','height hush','climbing brace','Belayer','Floor guide','The forgotten step','Find the hidden landing','Rune socket','Floor mark','Mark a return path before ascending'],
 ['Survival','Last reservoir','Forager','Dunefolk','cistern hare','water stalker','dew vine','dry echo','ration meter','Scout','Warden','The spring below the dunes','Locate the oldest water trail','Field flask','Drop','Divide the reserve before leaving the shelter'],
 ['Lost chance','End station','Archivist','Mistborn','ticket jay','empty carriage','platform grass','minute loss','return whistle','Passenger','Conductor','The unsent departure','Reconstruct a torn timetable','Watch case','Minute','Stamp the unused ticket'],
 ['Regression','Clockwork court','Time scribe','Glasskin','hour owl','cycle breaker','repeat bloom','clock drift','anchor watch','Observer','Cycle keeper','The day with no noon','Detect the first divergence','Time crystal','Tick','Record a change before the bell repeats'],
 ['Detective','Lantern precinct','Examiner','Nightfolk','track ferret','false witness','trace lichen','mirror stain','evidence lens','Observer','Inspector','The nameless witness','Separate the two sets of tracks','Lens frame','Insight','Compare two independent accounts'],
 ['Fantasy','Starfall bridge','Pathfinder','Sylvan','lantern hart','mirror sentinel','star lotus','spell haze','wayfinder focus','Spark','Core keeper','The thread of starlight','Read a broken ward','Mana core','Spark','Restore the broken ward before crossing'],
 ['Otome','Garden court','Diplomat','Petalborn','fan peacock','thorn herald','court violet','velvet chill','invitation fan','Visitor','Ambassador','The forgotten invitation','Read the seating order','Enamel clasp','Petal','Return the seat denied to a guest'],
 ['End of world','Rift shelter','Salvager','Riftborn','radio gull','dust walker','shelter kelp','rift sickness','signal beacon','Runner','Shelter chief','The sky after silence','Find a safe route through the dust','Shield cell','Pulse','Leave a beacon at the last safe door'],
 ['Humor','Crooked market','Street performer','Puddlekin','coin magpie','fee troll','jester bean','hiccup hex','decoy purse','Apprentice','Master of revels','The coin that paid itself','Distract a suspicious crowd','Trick box','Chime','Pay for a joke with another joke'],
 ['Dark story','Blackwater mine','Lamp keeper','Umbral','coal badger','hollow bailiff','shroud cap','ash hunger','gloom lantern','Wanderer','Keeper of embers','The sun below the mine','Recover the lost shift list','Ember cage','Cinder','Light a lamp for each missing miner'],
 ['Cyberpunk','Night interchange','Signal runner','Synthkin','relay kestrel','patrol drone','fiber bloom','echo lag','phase visor','Operator','Relay architect','The lost signal','Recover a broken transmission','Neural implant','Cell','Route a distress call through an idle relay'],
 ['Party dungeon','Sunken vault','Expedition lead','Stonefolk','torch newt','vault keeper','cavern mint','chalk fever','trap compass','Delver','Vault guide','The lantern under the sea','Spot the false floor','Rune focus','Glyph','Return one relic to the entrance'],
 ['Kingdom','Canal citadel','Quartermaster','Riverkin','courier ibis','canal raider','harbor thyme','lock fever','cargo balance','Clerk','Guild speaker','The first lock','Reconcile two cargo ledgers','Guild seal','Crest','Open the public lock before the royal one'],
 ['Academy','Prism hall','Researcher','Prismborn','quartz stoat','failed construct','prism sprout','splinter veil','resonance caliper','Novice','Master artisan','The flawed prism','Locate the flaw in a lens','Crystal array','Facet','Show the flaw in your work to another student']
];
// Each edition changes the ecology, game economy and encounter tradeoffs together.
const variants=[
 ['Rain','Ira','finds shelter before thunder','Its leaves close before a storm','drops a trail of wet prints','rain glass','sheltered canals',.94,.89,1,1],
 ['Frost','Nell','waits in cold air for movement','Ice crystals rim each stem','gathers frost in the shade','pale steel','snow terraces',1.13,.72,2,3],
 ['Gilded','Tari','collects lost coins','Fine gold veins trace the edges','marks each approach with a toll','hammered brass','trading roads',1.02,.81,3,2],
 ['Ember','Aven','sleeps beside cooling stones','Its tips glow after dusk','leaves a bright afterimage','emberstone','hot springs',1.22,.8,4,5],
 ['Mist','Nim','tracks a voice through fog','It grows in perfect circles','moves only behind cover','cloud silk','fog banks',.82,.97,2,1],
 ['Thorn','Rell','builds a wall around its den','Hooked bracts catch on clothes','clears narrow paths through brush','ironwood','hedged paths',1.28,.84,4,4],
 ['Tide','Oli','returns to its nest at low water','Salt beads collect beneath it','follows the sound of running water','pearl shell','tidal pools',1.08,.9,3,3],
 ['Chalk','Miri','memorizes every tunnel entrance','A pale outline marks old growth','leaves powder on every surface','white slate','quarry steps',1.16,.77,5,2],
 ['Night','Kes','warns the camp when lights go out','Small dark buds open at midnight','moves against the direction of shadows','star silver','moon gardens',.9,.95,1,4],
 ['Verdant','Lio','leads lost travelers to a spring','New shoots appear in pairs','guards the oldest tree','living amber','forest clearings',1.06,.93,2,2]
];
const aliases=[
 ['horror|folk horror'],['isekai|transmigration'],['revenge|court intrigue|revenge court intrigue'],['betrayal'],['second chance|rebirth|reincarnation|rebirth reincarnation'],['romance'],['drama'],['fake heir'],['redemption|family|slice of life|redemption family slice of life'],['murim|tech murim|wuxia|xianxia|cultivation|martial arts'],['tower|system|litrpg|system litrpg tower'],['survival|survival game|psychological|psychological games'],['lost chance'],['regression|time loops|regression time loops'],['detective|mystery'],['fantasy|high fantasy'],['otome'],['end of world|apocalypse'],['humor|comedy'],['dark story|dark survival|dark fantasy|dark fantasy survival'],['cyberpunk|sci fi|science fiction'],['party dungeon|dungeon|dnd|d d|dungeons dragons|dungeons and dragons'],['kingdom|empire|business|kingdom empire business'],['alchemy|crafting|academy|research|crafting academy research']
];
const genres=new Map(aliases.flatMap(([s],i)=>s.split('|').map(k=>[k,i])));
const count=themes.length*variants.length;
function hash(s){
 let h=2166136261;
 for(const ch of s)h=Math.imul(h^ch.codePointAt(0),16777619);
 return h>>>0;
}
function descriptor(i){
 if(!Number.isInteger(i)||i<0||i>=count)throw Error('Unknown entry');
 const t=Math.floor(i/variants.length),j=i%variants.length;
 const [genre,site,role,species,beast,enemy,plant,condition,gear,stage,next,myth,check,vessel,unit,law]=themes[t];
 const [style,person,habit,appearance,tell,material,habitat,frame,affinity,grade,risk]=variants[j];
 return {i,t,j,genre,site,role,species,beast,enemy,plant,condition,gear,stage,next,myth,check,vessel,unit,law,style,person,habit,appearance,tell,material,habitat,frame,affinity,grade,risk};
}
const titles={
 actor:d=>d.person+' · '+d.role,beast:d=>d.style+' '+d.beast,monster:d=>d.style+' '+d.enemy,herb:d=>d.style+' '+d.plant,
 ailment:d=>d.style+' '+d.condition,device:d=>d.style+' '+d.gear,realm:d=>d.style+' path · '+d.next+' of '+d.site,
 myth:d=>d.myth+' · '+d.style+' rite',dice:d=>d.check+' · '+d.style,species:d=>d.style+' '+d.species,
 vessel:d=>d.style+' '+d.vessel,unit:d=>d.style+' '+d.unit.toLowerCase()
};
function entry(k,i,context={}){
 const d=descriptor(i),{t,j,grade,risk,style,role,site,habit,habitat,appearance,material,law,stage,next,tell}=d;
 if(!Object.hasOwn(groups,k))throw Error('Choose a category');
 const name=titles[k](d),place=short(context.place||site),faction=short(context.faction||site+' guild');
 const setting=context.theme?(' · '+context.theme):'';
 const common=(extra)=>({...W.defaults(k),name,...extra});
 const strength=(t+j)%5;
 switch(k){
 case 'actor':return common({lineage:titles.species(d),role,garb:style+' traveling coat with a '+material+' clasp',home:place,faction,motive:law+setting,strength:9+strength,endurance:8+grade,will:10+risk,spirit:10+(j%4),focus:12+(t%3)});
 case 'beast':return common({species:d.beast,habitat:short(place+' · '+habitat),feature:'It '+habit+'.',path:name+' → '+style+' guardian of '+site,trust:15+3*j,positive:0,harm:0,size:.5+grade*.3,ration:1+strength%3,growth:0,needed:80+10*risk});
 case 'monster':return common({species:d.enemy,habitat:place,tell:'It '+tell+'.',counter:law+'.',loot:style+' fragment of '+material,hp:10+3*grade+strength,power:2+risk,tier:1+(t%3)*.25});
 case 'herb':return common({habitat:short(place+' · '+habitat),appearance:appearance+'.',lore:'Marks the approach to '+site+'. A local custom asks visitors to '+law.toLowerCase()+'.',season:style+' season',stock:12+2*grade,capacity:30+grade*4,renew:2+grade,gather:3+strength,quality:.6+.04*j,value:3+risk,heal:0});
 case 'ailment':return common({type:['Poison','Curse','Poison','Disease','Poison','Injury','Curse','Poison','Curse','Disease'][j],tell:'A '+style.toLowerCase()+' mark appears in my reflection.',counter:law+' at '+site+'.',duration:60+30*risk,severity:25+5*risk+strength});
 case 'device':return common({type:['Accessory','Armor','Weapon'][j%3],material,function:d.check+setting,failure:'Falls silent when the '+material+' housing cracks.',power:3+grade,wear:0,charge:30+5*j+strength,drain:2+risk,retention:d.affinity,weight:grade,value:12+grade*risk});
 case 'realm':return common({stage,next,law:law+setting,risk:'Failure bars the next trial at '+site+' until a witness returns.',progress:0,target:80+10*grade+5*strength,stability:60+2*j,minStable:40+5*risk,refine:0,strain:0});
 case 'myth':return common({deity:'The '+style+' witness',domain:next,origin:'The first '+role.toLowerCase()+' followed a '+d.beast+' into the '+habitat+'. At dawn, '+site+' stood where it had slept.',dissent:'The guild says the settlement already existed. The animal led a lost party back to its gates.',faith:faction,site:place,rite:law+'.',taboo:'Break the custom and the oldest road to '+site+' disappears.',afterlife:'Lost travelers return in the call of a '+d.beast+'.',hook:appearance+' even though the season has passed. Who brought the plant here?',followers:20+grade*10,memory:45+4*j});
 case 'dice':return common({modifier:grade-2,target:9+risk+strength,first:0,second:0});
 case 'species':return {lineage:name,frame:d.frame,affinity:d.affinity,adaptation:.7+strength*.05,stress:0,channels:4+grade+strength,perChannel:21+2*(t%6)};
 case 'vessel':return {vessel:name,capacity:100+grade*30+strength*10,integrity:1,link:d.affinity,occupied:0,reserve:5*risk};
 case 'unit':return {unit:name,capacity:120+grade*20,opening:95+strength*10,reserve:5*risk,recovery:grade,rate:[1,2,.5,4,1.5,.25,3,.8,5,2.5][j],request:10+grade};
 }
}
function list(k){
 if(!Object.hasOwn(groups,k))throw Error('Choose a category');
 return Array.from({length:count},(_,i)=>{
  const d=descriptor(i);
  return {i,name:titles[k](d),genre:d.genre,place:d.site,style:d.style,code:k+'-'+String(i+1).padStart(3,'0')};
 });
}
function catalog(stories,data={}){
 const byCode=new Map(stories.map(s=>[s.code,s])),byTitle=new Map(stories.map(s=>[clean(s.title),s]));
 const concepts=new Map((data['Power Ontology']||[]).slice(3).map(row=>[row[0].v,row[2].v]));
 const books=(data['World Index']||[]).slice(3).map(row=>{
  const [code,,genre,title,links]=row.map(c=>c.v);
  const topic=(String(links).match(/P\d{4}/g)||[]).map(id=>concepts.get(id)).filter(Boolean).slice(0,2).join(' / ');
  return {code,genre,title,topic};
 });
 const byReference=new Map(books.map(b=>[clean(b.title),b]));
 const byID=new Map(books.map(b=>[clean(S.referenceKey(b.code)),b]));
 const profile=new Map((data['Genre Profiles']||[]).slice(3).map(row=>[clean(row[1].v),row[1].v]));
 function resolve(c){
  const ref=clean(c.reference),label=ref||clean(c.title);
  const match=String(c.source||'').match(/(?:Crossroads |Player-reviewed story builder · )([A-Z0-9]+)(?:\s|\.|$)/);
  const book=byReference.get(label)||byID.get(ref);
  const story=!book&&(byTitle.get(label)||(!ref&&match&&byCode.get(match[1]))||stories.find(s=>ref==='story '+clean(s.code)));
  const genre=book?.genre||story?.genre||profile.get(ref)||c.genre||'Fantasy';
  const family=genres.get(clean(genre))??genres.get(clean(c.genre))??15;
  const slot=book&&/\d\d$/.test(book.code)?(Number(book.code.slice(-2))+9)%10:hash(label+'|'+clean(genre))%10;
  const index=family*10+slot;
  const type=book?'Book':story?'Story':ref&&!profile.has(ref)?'Custom reference':'Genre';
  const title=book?.title||story?.title||(type==='Custom reference'?c.reference:genre);
  const code=book?S.referenceKey(book.code):story?'story-'+story.code:'theme-'+index;
  return {code,type,title,genre,index,story,book,theme:book?.topic||title};
 }
 function sample(c,b,p=resolve(c)){
  const ctx={place:b.game?.place,faction:b.game?.factions?.[0]?.name,theme:p.theme};
  const cards=p.story?S.inspiration(p.story):Object.fromEntries([...kinds,'dice'].map(k=>[k,entry(k,p.index,ctx)]));
  cards.actor.name=c.character.name.trim()||'Protagonist';
  if(!p.story){
   // Appearance and lineages are proposals. Only a player's own choices establish them.
   Object.assign(cards.actor,{lineage:'',garb:'',role:'Protagonist',motive:'',...Object.fromEntries(W.stats.map(s=>[s.toLowerCase(),10]))});
  }
  return cards;
 }
 const missing=b=>kinds.filter(k=>!b.codex?.some(r=>r.kind===k));
 function fill(c,previous){
  let changes=0;
  const retheme=previous&&(previous.reference!==c.reference||previous.genre!==c.genre);
  const p=resolve(c);
  const source=('Automatic · '+p.type+' · '+p.title+' · '+p.genre+' · '+p.code).slice(0,480);
  const pending=new Map();
  for(const b of c.branches){
   const gaps=missing(b).slice(0,500-(b.codex?.length||0));
   const revise=retheme?(b.codex||[]).filter(r=>!r.live&&r.auto===true&&r.source!==source&&kinds.includes(r.kind)):[];
   if(!gaps.length&&!revise.length||b.revision>=1e9)continue;
   const examples=sample(c,b,p),ids=new Set((b.codex||[]).map(r=>r.id));
   const rows=(b.codex||[]).slice();
   const make=(k,id)=>{
    const inputs=examples[k],value=W.evaluate(k,inputs);
    // Use stable IDs for concurrent first opens of the exact same checkpoint.
    if(!id){
     const key=[c.id,b.id,k].join('/');
     id=(k==='actor'?'ACT':'FCT')+String(hash(key)).padStart(10,'0')+String(hash(key+'#')).padStart(10,'0');
     let offset=0;const base=id;while(ids.has(id))id=base+String(++offset);
     ids.add(id);
    }
    return {id,kind:k,title:inputs.name,inputs,value,source,at:'',auto:true};
   };
   for(const r of revise)rows[rows.indexOf(r)]=make(r.kind,r.id);
   for(const k of gaps)rows.push(make(k));
   const patch={codex:rows,revision:b.revision+1};
   if(gaps.includes('actor'))patch.heroCard=rows.find(r=>r.kind==='actor').id;
   pending.set(b,patch);
   changes+=revise.length+gaps.length;
  }
  if(!changes)return 0;
  const candidate={...c,branches:c.branches.map(b=>pending.has(b)?{...b,...pending.get(b)}:b)};
  C.validateState({...C.blank(),campaigns:[candidate]});
  if(new TextEncoder().encode(JSON.stringify({campaign:candidate,base:1e9})).length>8388608)return 0;
  for(const [b,patch] of pending)Object.assign(b,patch);
  return changes;
 }
 function reconcile(state,prior){
  const old=new Map((prior?.campaigns||[]).map(c=>[c.id,c]));
  let count=0;
  for(const c of state.campaigns){
   const prev=old.get(c.id);
   if(!prev||prev.genre!==c.genre||prev.reference!==c.reference||prev.branches.length!==c.branches.length)count+=fill(c,prev);
  }
  return count;
 }
 return {resolve,sample,missing,fill,reconcile,books};
}
const api={groups,themes:themes.map(a=>a[0]),count,list,entry,descriptor,clean,catalog,kinds};
if(node)module.exports=api;
else root.AtlasWorldAtlas={...api,...catalog(root.CrossroadsLibrary.stories,builtInMatrix)};
})(globalThis);
