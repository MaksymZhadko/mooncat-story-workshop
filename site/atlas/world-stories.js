/* Crossroads traditions. All eighteen are original, optional in-world accounts. */
(function(root){
'use strict';
const local=typeof module!=='undefined'&&module.exports;
const C=local?require('./core.js'):root.AtlasCore;
const E=local?require('./engine.js'):root.AtlasEngine;
const W=local?require('./world-rules.js'):root.AtlasWorldRules;
const lore={
 D20:['The ninth bell','Vey, keeper of crossings','Refuge','The sea once had no floor. Vey sounded a bell and each echo became a room where a traveler could sleep.','Divers say the rooms grew around shipwrecks and the sound is a warning.','Leave one empty berth at high tide.','Refuse shelter and a staircase floods.','Lost souls serve one year as ferry lights.','Who rang the bell from the one room still dry?','Tideglass ray','Turns transparent at the sound of brass','Bell diver','Harbor witness','Barnacle dream','Abalone scale','Salt-stitched blue coat'],
 NEON:['The missing minute','Signal Mother','Borrowed time','Station lore says the first train stole a minute from midnight and hid a city inside it.','Maintenance crews trace the story to the first timetable correction.','At 00:01 workers turn every screen face down.','Sell a colleague’s last memory and the gates stop recognizing you.','Names of the departed appear on unused platforms.','Why is a dead engineer clocking in early?','Relay kestrel','Mimics broken ticket scanners','Signal reader','Ghost conductor','Echo lag','Transit cell','Copper-thread jacket and cracked visor'],
 MU01:['The first eaves','Sae, the unarmed teacher','Breath and shelter','Before there were mountains, Sae caught a rainstorm on one palm. The drops she spared became the peaks.','The roofers say the first teacher was a child tracing leaks with a stick.','At the first rain every student repairs a stranger’s roof.','Charge for shelter and the next lesson washes away.','Old masters return as rain on their students’ doorsteps.','A dry tile sings a form missing from the school records.','Slate swallow','Repeats the rhythm of an opponent’s steps','Reed breath','Cloud marrow','Hollow breath','Breath cycle','Patched indigo training robe'],
 RV02:['The guard with two shadows','The Reed Twins','Duty to rivals','Two guardians planted their spears on opposite banks. The first bridge grew between the shafts overnight.','Both names belonged to one deserter who chose to save civilians.','Exchange guard posts at the winter thaw.','Speak one name alone and the pass divides again.','Travelers meet their other shadow beyond the snow.','A third spear stands at the midpoint of the bridge.','Snow reed lynx','Leaves two alternating trails','Twin step','White ridge','Winter mark','Frost mote','Wool mantle with two clan knots'],
 IS02:['The second river','Ilo of the mirrored banks','Boundaries','Ilo poured two rivers into one channel. One bears boats and the other carries every road people chose against.','Surveyors claim a displaced settlement drew the second river on a map first.','Carry a bowl of upstream water back to its source.','Erase a dwelling and your own reflection leaves home.','The dead tend the paths on the other bank.','A drowned milepost now points uphill.','Mirror otter','Collects reflections of lost tools','Bank walker','Keeper of two shores','River reversal','River bead','Canvas survey coat with chalk cuffs'],
 TW01:['Stairs without a summit','The Last Belayer','Remembrance','The first climber cut a name into each stone step until there were too many steps for one lifetime.','Porters say the tower grew downward as names were buried.','Write a stranger’s name inside a glove before climbing.','Claim another’s ascent and the lift forgets your floor.','A forgotten climber becomes a handrail.','An empty glove carries the handwriting of the next champion.','Chalk gecko','Fades from view whenever someone applauds','Rope bearer','Name keeper','Chalk silence','Floor mark','Climbing harness and chalk-white gloves'],
 RG04:['The unwritten hour','Aven of the last desk','Consequences','The first dawn was an unanswered question. Aven lent the world one day to prepare a reply.','The archivists insist that the question changes with every generation.','Leave the last seat empty at the first lecture.','Mark an answer before hearing it and lose an hour.','The departed become notes in the margins of unfinished work.','A blank examination sheet has started counting heartbeats.','Margin owl','Turns its head toward an answer before it is spoken','Ink apprentice','Hour scholar','Missing hour','Glyph charge','Black academic coat with mirrored buttons'],
 FH01:['The walking crown','The Root Regent','Stewardship','A ruler planted a crown during a famine. It sprouted a thousand trees, each bearing a different seal.','Gardeners teach that the trees predate the crown.','Seat the newest gardener at the head of the harvest table.','Cut down a dissenting tree and its voice passes into your heir.','The just return as shade over a public road.','A seal with no family has ripened on every branch.','Amber fruit bat','Sleeps under the tree least likely to bear fruit','Keeper of seeds','Crown gardener','Amber blight','Orchard seal','Green court coat with amber trim'],
 SC01:['The house that waited','Nema of the spare key','Chosen kin','Nema gathered the heat left behind in empty kitchens and built the first home around it.','A census ledger calls the house a refuge founded by twelve cooks.','Set a place for a guest who has no address.','Lock out a caretaker and wake to a door with no handle.','Lost relatives return as warmth in a borrowed coat.','A locked attic has begun serving breakfast for thirteen.','Hearth dormouse','Follows the footsteps of absent residents','Key bearer','Hearth keeper','Porcelain hush','Hearth ember','Apron of old house keys'],
 MU03:['The borrowed hand','The Unfinished Master','Ownership of motion','A master left his last technique unfinished so that every student could return one movement to the world.','A clinic ledger lists the move as the first licensed reflex.','Train the weaker hand in silence on the first day of spring.','Steal a movement and your reflection learns it first.','The departed teach one final gesture in dreams.','A novice’s shadow bows to a teacher no one can see.','Clockwork stoat','Dodges before the bell rings','Iron tendon','Twin pulse','Borrowed tremor','Pulse cycle','Slate practice wraps over steel joints'],
 BT01:['The cloth of peace','Keeper of the last banner','Witness','A seamstress joined the torn edges of two armies’ flags. Night fell on both camps at once for the first time.','Veterans say the seam hid a list of soldiers the generals abandoned.','Mend a rival’s banner before signing a treaty.','Count the dead twice and the sun casts a second shadow.','Those without graves vote through the shadows of their friends.','A blue stitch appears for every broken promise.','Soot antler stag','Grows a new tine when a ceasefire fails','Ash oath','Banner council','Ashbound oath','Oath knot','Weathered red mantle and ash-stained boots'],
 RD01:['The first furrow','Oru the empty-handed','Restitution','Oru drove an oar through an abandoned battlefield. The first harvest grew in the furrow.','Local farmers say the crop grew only after the raiders left.','Harvest the last strip by hand and give it away.','Accept praise for a debt repaid and the tide takes the seed.','Friends of the coast return in the calls of gannets.','A field has sprouted the names of the people who once lived here.','Shore ox','Refuses to tread on an old road','Oar carrier','Field keeper','Salt ache','Tide token','Tarred sailcloth and a woven belt'],
 FA03:['The long evening','The slow star','Patience','Light from the first lantern traveled so slowly that an entire forest grew beneath it before it reached the village.','Children say the forest was walking away from the light.','Carry a flame to a neighbor who once moved away.','Blow out a borrowed light and a year passes unnoticed.','The departed ride home inside the first fireflies.','An undelivered lamp casts a shadow of next year’s orchard.','Blue orchard hart','Waits beside roads that no longer exist','Wick tender','Keeper of dusk','Cinder sleep','Star spark','Blue traveling cloak and a long brass lantern'],
 FA05:['The price of glass','Kera of the hairline fault','Repair','Kera repaired the sky by moving its first crack into a stone. Every window remembers the bargain.','Foundry workers say the stone was a second sky with people of its own.','Display one imperfect piece in every workshop.','Hide a defect and it travels into a gift.','A glass soul rings when someone admits a mistake.','A flawless window rings continuously under the hospital.','Quartz salamander','Glows around concealed fractures','Glass reader','Fault keeper','Splinter veil','Prism shard','Reinforced apron and smoked goggles'],
 DE01:['The seventh witness','The Listener at the lake','Testimony','The lake kept the first spoken sentence beneath the ice so that every later account could be compared to it.','Interpreters say the words were never recorded in a human language.','Repeat a stranger’s story only in their presence.','Supply an invented word and the lake no longer echoes your name.','Each departed voice becomes one ripple on a windless day.','A recording begins with a question made of silence.','White reed crane','Answers only the person who asked first','Listener','Keeper of records','Lake hush','Archive seal','Gray interpreter’s scarf with seven pins'],
 SV01:['The uncounted traveler','The standing guest','Hospitality','The last star offered its seat to a traveler and became the road that carried them both.','Porters insist the first rule was deliberately mistranslated.','Leave one chair on the platform after the last crossing.','Call a traveler surplus and your ticket loses its number.','Those who give up a seat guide the next crossing.','A passenger’s shadow has its own numbered ticket.','Platform hare','Counts footsteps instead of faces','Wayfarer','Gate arbiter','Seat fever','Transit chip','Yellow rain cape and a canvas satchel'],
 HW01:['The joiner’s lullaby','Mother of quiet rooms','Names','The first joiner taught wood to hum so that no one sleeping alone would be forgotten.','Woodcutters say the trees are reciting names they want returned.','Cover the empty chair at sundown.','Sing your own name indoors and the floor remembers your weight.','Voices settle in the grain of the oldest living tree.','A new cradle hums a name absent from every family register.','Velvet ear moth','Falls silent beside a newly carved name','Quiet listener','Choir warden','Whisper rot','Hush note','Dark felt hood and a mute wooden bell'],
 DS04:['The first small fear','The Keeper of blushes','Mercy','The city grew around a warm coal dropped by the first person to apologize. Its sparks became little household fears.','Clerks claim the coal was an unpaid bill that caught fire.','Write one harmless mistake in the public book each summer.','Sell another person’s shame and your signature disappears.','The dead become the laughter that breaks a long silence.','An unclaimed apology is earning interest under the courthouse.','Pocket jackal','Carries an anxious thought under its tongue','Petitioner','Keeper of pardons','Ink fright','Pact stamp','Ink-blue waistcoat with a silver clasp']
};
function inspiration(s){
 const data=lore[s?.code];if(!data)return null;
 const [name,deity,domain,origin,dissent,rite,taboo,afterlife,hook,beast,tell,stage,next,ailment,unit,garb]=data;
 const h=s.hero,f=s.factions[0],place=s.world.location,area=s.world.region;
 const out={};
 for(const k of Object.keys(W.models))out[k]=W.defaults(k);
 Object.assign(out.myth,{name,deity,domain,origin,dissent,rite,taboo,afterlife,hook,faith:f,site:place});
 const a=h.abilities;
 Object.assign(out.actor,{name:h.name,role:h.archetype,lineage:h.ancestry.name,garb,home:area,faction:f,motive:s.pitch,
  ...Object.fromEntries(W.stats.map((k,i)=>[k.toLowerCase(),Math.max(0,10+2*a[['STR','CON','DEX','INT','WIS','WIS','CHA','INT','CHA'][i]])]))});
 Object.assign(out.beast,{name:beast,species:beast,habitat:area,feature:tell,path:beast+' → Guardian of '+area});
 Object.assign(out.monster,{name:s.gm.encounter.name,hp:s.gm.encounter.hp,power:s.gm.encounter.attack,habitat:place,tell:'The air changes near '+place+'.',counter:s.gm.encounter.bypass,loot:s.material.name});
 Object.assign(out.herb,{name:s.plant.name,habitat:s.plant.biome||area,appearance:s.plant.trait||'',lore:s.plant.caution||s.plant.role||'',season:'Local growing season',heal:0});
 Object.assign(out.device,{name:s.material.name+' focus',material:s.material.name,function:s.material.use,failure:s.material.limit||''});
 Object.assign(out.realm,{name:area+' · '+domain,stage,next,law:rite,risk:taboo});
 Object.assign(out.ailment,{name:ailment,type:'Curse',tell:tell,counter:rite});
 Object.assign(out.dice,{name:s.opening.checks[0].action.slice(0,100),modifier:a[s.opening.checks[0].ability],target:s.opening.checks[0].dc});
 return {...out,unitName:unit};
}
function mythText(d){return [d.name+' · '+d.deity+' · '+d.domain,d.origin,'Another account · '+d.dissent,d.faith+' · '+d.site,d.rite,d.taboo,d.afterlife,'Unresolved · '+d.hook].join('\n')}
function setup(catalog){
 const s=catalog,book=s&&inspiration(s);
 const actor=book?.actor||{...W.defaults('actor'),name:'',lineage:'',role:'',motive:''};
 const scene={title:s?.title||'',genre:s?.genre||'Fantasy',region:s?.world.region||'',place:s?.world.location||'',faction:s?.factions[0]||'',
  premise:s?.pitch||'',world:s?.world.primer||'',opening:s?.opening.narration||'',tone:s?.tone||'',reference:s?.title||'',age:s?.hero.age??'',
  hp:s?.hero.hp??30,stamina:s?.hero.stamina??100,gold:s?.hero.gold??0,minute:s?.world.minute??480,days:30,months:12,
  ...Object.fromEntries(C.resources.map(k=>[k,s?.hero[k]??'']))};
 return {scene,actor,myth:book?.myth||W.defaults('myth'),useMyth:!!book,story:s?.code||''};
}
const living=['beast','monster','herb','ailment','device','realm'];
function populate(b,sample,source){
 let count=0;
 for(const k of living){
  const d=sample[k];
  if(b.codex?.some(r=>r.kind===k&&r.title===d.name.trim()))continue;
  W.save(b,k,d,source);count++;
 }
 return count;
}
function addToRun(c,story){
 const data=inspiration(story),b=c.branches.find(x=>x.id===c.activeBranch);
 if(!data||!b||b.codex?.length)return;
 const source='Crossroads world library · '+story.code;
 b.heroCard=W.save(b,'actor',{...data.actor,name:c.character.name},source).id;
 W.save(b,'myth',data.myth,source+' · in-world belief');
 populate(b,data,source);
 C.validateState({...C.blank(),campaigns:[c],selected:c.id});
}
function create(plan){
 const {actor,scene:d,myth,useMyth}=plan;
 for(const k of ['title','genre','region','place','faction','premise'])if(!d[k]?.trim())throw Error('Complete '+k+' first');
 if(!actor.name.trim())throw Error('Name your character');
 const c=C.createCampaign({title:d.title,genre:d.genre,name:actor.name.trim(),age:d.age===''?null:d.age,
  world:[d.region,d.premise,d.world,d.tone].filter(Boolean).join('\n')});
 if(d.reference)c.reference=d.reference;
 const b=C.createBranch('Main timeline');c.branches.push(b);c.activeBranch=b.id;
 const source='Player-reviewed story builder'+(plan.story?' · '+plan.story:'');
 c.source=source;
 for(const k of C.resources)b.pools[k]=d[k]===''?null:d[k];
 b.game=E.start({place:d.place,faction:d.faction,source,hp:d.hp,maxHp:d.hp,stamina:d.stamina,gold:d.gold,xp:0,minute:d.minute,months:d.months,days:d.days});
 b.heroCard=W.save(b,'actor',{...actor,home:d.region,faction:d.faction},source).id;
 if(useMyth)W.save(b,'myth',myth,source+' · in-world belief');
 if(plan.worldSet)populate(b,plan.worldSet,source+' · world library');
 if(d.opening?.trim())b.messages.push({id:C.ident('MSG'),at:new Date().toISOString(),source,role:'gm',text:d.opening.trim(),status:'confirmed'});
 C.validateState({...C.blank(),campaigns:[c],selected:c.id});
 return c;
}
// Some of the demo codes are also IDs in the independent World Index.
const referenceKey=id=>'ref-'+id;
const api={lore,inspiration,mythText,setup,create,referenceKey,living,populate,addToRun};
if(local)module.exports=api;else root.AtlasStories=api;
})(globalThis);
