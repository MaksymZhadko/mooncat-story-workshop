/* Fictional expedition scores. Work on copies and never read a campaign or its clock. */
(function(root){
'use strict';
const M=typeof module!=='undefined'&&module.exports?require('./turn-matrix.js'):root.AtlasTurnMatrix;
const {sheets,rules,sheet,calculate}=M.create('Survival · ');
const fields=[
 ['hours','Active hours',0,72,1],['rest','Extra rest hours',0,24,1],['party','Party size',1,12,1],
 ['effort','Effort',0,100,1],['food','Food tokens',0,5000,1],['water','Water tokens',0,5000,1],
 ['weather','Weather severity',0,100,1],['shelter','Protection',0,100,1],['air','Air quality',0,100,1],
 ['dread','Dread',0,100,1],['hp','Starting health',0,100,1],['stamina','Starting stamina',0,100,1],['sanity','Starting sanity',0,100,1]
];
const example={hours:6,rest:2,party:3,effort:40,food:32,water:38,weather:25,shelter:50,air:100,dread:20,hp:90,stamina:80,sanity:85};
const inputs=(...keys)=>Object.fromEntries(keys.map(key=>{
 const [,label,lo,hi]=fields.find(f=>f[0]===key);
 return [key,[example[key],label,'Whole game units from '+lo+' to '+hi+'.']];
}));
sheet('supplies','Supplies','Travel and camp consume shared tokens. Round each traveler’s needs before multiplying by party size.',
 inputs('hours','rest','party','effort','food','water','weather'),[
 ['time','Total duration','@hours+@rest','h','Rest is additional time on the route.'],
 ['rations','Food needed','@party*(@time+ROUNDUP(@hours*@effort/100,0))','tokens','One per hour with an extra cost for active effort.'],
 ['drinks','Water needed','@party*(@time+ROUNDUP((@hours*@effort+@time*@weather)/100,0))','tokens','Severe weather raises the supply cost even during camp.'],
 ['foodUsed','Food spent','MIN(@food,@rations)','tokens','Use only what the expedition carries.'],
 ['waterUsed','Water spent','MIN(@water,@drinks)','tokens','Use only what the expedition carries.'],
 ['foodLeft','Food remaining','@food-@foodUsed','tokens','Shared party balance.'],
 ['waterLeft','Water remaining','@water-@waterUsed','tokens','Shared party balance.'],
 ['foodGap','Food shortage','@rations-@foodUsed','tokens','Extra tokens needed to complete this route fully supplied.'],
 ['waterGap','Water shortage','@drinks-@waterUsed','tokens','Extra tokens needed to complete this route fully supplied.'],
 ['hunger','Hunger','MIN(100,ROUNDUP(4*@foodGap/@party,0))','/100','Shortage points per traveler.'],
 ['thirst','Thirst','MIN(100,ROUNDUP(6*@waterGap/@party,0))','/100','Water deficits carry a heavier penalty.']
]);
sheet('exposure','Exposure','Rate terrain, air quality and supernatural pressure over the entire expedition.',
 inputs('hours','rest','weather','shelter','air','dread'),[
 ['time','Time exposed','@hours+@rest','h','The world clock would advance throughout camp.'],
 ['climate','Weather strain','MIN(100,ROUNDUP(@time*@weather*(100-@shelter)/2000,0))','/100','Protection reduces weather strain in the field and at camp.'],
 ['breath','Air strain','MIN(100,ROUNDUP(@time*(100-@air)/10,0))','/100','Protection against weather does not affect local air quality.'],
 ['fear','Fear pressure','MIN(100,ROUNDUP(@time*@dread*(200-@shelter)/4000,0))','/100','Even full cover only halves ambient dread.'],
 ['danger','Physical exposure','MIN(100,@climate+@breath)','/100','Combined weather and air strain.'],
 ['quiet','Effective rest','INT(@rest*(100-@danger)*(100-@fear)/10000)','h','Only complete quiet hours count for recovery.']
]);
const supplyExample=calculate('supplies',example),exposureExample=calculate('exposure',example);
sheet('recovery','Recovery','Apply strain before recovery. Zero health stops the expedition and no rest can restore it within this leg.',{
 ...inputs('hours','effort','hp','stamina','sanity'),
 hunger:[supplyExample.hunger,'Hunger','From Supplies.'],thirst:[supplyExample.thirst,'Thirst','From Supplies.'],
 danger:[exposureExample.danger,'Physical exposure','From Exposure.'],fear:[exposureExample.fear,'Fear pressure','From Exposure.'],
 quiet:[exposureExample.quiet,'Effective rest hours','From Exposure.']
},[
 ['cost','Travel fatigue','ROUNDUP(@hours*(100+@effort*4)/100,0)','points','Active effort costs one to five stamina per hour.'],
 ['debt','Excess fatigue','MAX(0,@cost-@stamina)','points','Effort beyond the starting reserve strains health.'],
 ['damage','Health at risk','ROUNDUP((@hunger+2*@thirst+2*@danger+@debt)/5,0)','HP','Shortages, exposure and overexertion accumulate.'],
 ['low','Health before camp','MAX(0,@hp-@damage)','HP','Check this before awarding rest benefits.'],
 ['safe','Supplied rest','IF(AND(@low>0,@hunger=0,@thirst=0),@quiet,0)','h','A shortage or collapse prevents recovery.'],
 ['health','Final health','MIN(100,@low+2*@safe)','HP','Two health per supplied rest hour.'],
 ['reserve','Final stamina','MIN(100,MAX(0,@stamina-@cost-@thirst-@hunger)+8*@safe)','/100','Supply pressure reduces stamina. Rest restores eight per hour.'],
 ['focus','Final sanity','MIN(100,MAX(0,@sanity-@fear-INT(@danger/4))+4*@safe)','/100','Dread and exposure lower this game meter. Rest restores four per hour.'],
 ['alert','Route risk','IF(OR(@health=0,@focus=0),3,IF(OR(@low<25,@reserve=0,@focus<25,@danger>=65),2,IF(OR(@thirst>0,@hunger>0,@reserve<30,@fear>=35),1,0)))','tier','0 ready, 1 strained, 2 high risk, 3 halted.']
]);
const verdicts=['Ready · reserves cover this leg','Strained · check shortages and reserves','High risk · shorten the route or improve conditions','Halted · health or sanity reached zero'];
function evaluate(d){
 for(const [key,label,min,max] of fields){
  const n=d?.[key];
  if(!Number.isSafeInteger(n)||n<min||n>max)throw Error(label+' must be a whole number from '+min+' to '+max+'.');
 }
 const supplies=calculate('supplies',d),exposure=calculate('exposure',d);
 const recovery=calculate('recovery',{...d,hunger:supplies.hunger,thirst:supplies.thirst,danger:exposure.danger,fear:exposure.fear,quiet:exposure.quiet});
 const rows=[];
 function push(key,values,ids){
  for(const id of ids){
   const item=rules[key].calc.find(x=>x.id===id);
   rows.push([item.label,values[id],item.unit]);
  }
 }
 push('recovery',recovery,['health','reserve','focus']);
 push('supplies',supplies,['time','foodLeft','waterLeft','foodGap','waterGap','hunger','thirst']);
 push('exposure',exposure,['climate','breath','fear']);
 push('recovery',recovery,['safe']);
 return {rows,verdict:verdicts[recovery.alert],supplies,exposure,recovery};
}
const entry=(title,brief,exampleText,tags,values)=>[title,brief,exampleText,tags,{...example,...values}];
const entries=[
 entry('Winter pass','A ridge crossing exposes the whole caravan to freezing winds.','The sheltered switchbacks add two active hours. Compare them with the shorter, exposed crest.','fantasy mountain cold caravan travel',{hours:8,party:4,effort:65,weather:85,shelter:30,food:62,water:90}),
 entry('Glass desert','Mirages split a caravan route into several false trails.','Trade half a day of travel for a guide or accept a longer crossing with fewer water tokens.','desert fantasy heat thirst navigation',{hours:12,party:5,effort:50,weather:90,shelter:20,food:120,water:120}),
 entry('Flooded ruins','Rising water cuts off a dungeon shortcut while the party searches for a key.','The upper gallery has cleaner air. Its locked doors add another hour to the search.','dungeon exploration flood air ruins',{hours:4,rest:0,effort:80,air:45,weather:35,dread:45}),
 entry('Endless forest','A spirit path loops back to the same clearing each time the sun moves.','Trust the guide to shorten the route or spend extra hours marking each fork.','isekai spirits forest navigation hunger',{hours:14,rest:3,effort:35,food:52,water:91,dread:42,shelter:65}),
 entry('Ashfall shelter','A volcanic plain forces a choice between waiting under cover and reaching a gate.','A stone roof blocks the ash storm but a failing air rune makes a long stay costly.','volcano fantasy shelter storm oxygen',{hours:2,rest:8,party:2,weather:95,shelter:95,air:55,food:32,water:45}),
 entry('Open sea drift','A broken sail leaves the crew between two islands.','Raise effort to row straight for the closer island or drift longer at low effort.','ocean pirates storm shipwreck rations',{hours:10,rest:5,party:6,effort:70,weather:58,shelter:24,food:140,water:164}),
 entry('Demon fog','A fog bank drains composure even when its illusions miss.','A warded wagon raises protection. Moving slowly in it adds another hour of dread.','murim horror curse sanity mist',{hours:7,rest:1,party:2,effort:45,weather:40,shelter:10,air:83,dread:98,sanity:56}),
 entry('Sealed cultivation cave','A martial artist enters seclusion while a barrier slowly closes.','A longer retreat spends more supplies. Compare it with a shorter cycle in better air.','murim cultivation qi seclusion stamina',{hours:8,rest:8,party:1,effort:18,weather:0,shelter:100,air:86,dread:22,food:16,water:19}),
 entry('Tower endurance floor','The next portal opens after a fixed series of climbing trials.','Spend reserve stamina on the direct stairs or test a longer low-effort ramp.','tower manhwa progression trial stamina',{hours:9,rest:0,party:1,effort:95,weather:0,food:18,water:20,stamina:32,dread:35}),
 entry('Night watch','A party guards a village wall as unseen creatures circle the perimeter.','Stone parapets reduce wind. A night of alarms still limits useful rest.','fantasy horror defense night camp',{hours:6,rest:5,party:4,effort:20,weather:15,shelter:75,dread:55,food:53,water:66}),
 entry('Whiteout rescue','A scouting team searches for lost travelers before another storm front arrives.','Returning with two additional people increases supply demand. Test the return leg separately.','rescue winter snow escort weather',{hours:5,rest:1,party:2,effort:85,weather:100,shelter:25,air:92,food:22,water:32,stamina:46}),
 entry('Refugee column','A displaced settlement moves its stores through a mountain gate.','An extra wagon increases supplies but slows the column and adds effort.','kingdom war caravan escort rationing',{hours:10,rest:4,party:12,effort:28,food:185,water:220,weather:30,shelter:58,dread:30}),
 entry('Undercity blackout','A courier loses access to lit routes when a district grid fails.','The market streets avoid stale air but require a longer detour through unlit alleys.','cyberpunk city darkness courier air',{hours:4,rest:0,party:1,effort:60,weather:0,shelter:68,air:60,dread:48,food:9,water:9}),
 entry('Orbital hull breach','A damaged shuttle has one functioning atmosphere compartment.','A short sprint through thin air costs stamina. Waiting for a drone extends exposure.','sci fi space vacuum oxygen station',{hours:2,rest:0,party:3,effort:98,weather:0,shelter:95,air:10,dread:76,stamina:28}),
 entry('Toxic planet survey','A survey crew maps a valley under shifting alien clouds.','A sealed rover improves air quality and cover. A ridge survey on foot covers more ground per hour.','sci fi alien exploration planet weather',{hours:7,rest:2,party:4,effort:54,weather:63,shelter:74,air:52,dread:20,food:60,water:72}),
 entry('Sunken archive','An air bubble around a library weakens while explorers copy lost records.','Spend another hour on a second scroll or leave before air strain doubles.','underwater dungeon library magic oxygen',{hours:1,rest:0,party:2,effort:42,air:32,weather:0,dread:24,food:4,water:4}),
 entry('Siege rationing','A garrison has cover and clean air while food stores dwindle.','Reduce the number stationed on the wall or bring more tokens from the keep.','kingdom politics siege hunger fortress',{hours:8,rest:8,party:8,effort:25,shelter:98,weather:4,dread:16,food:95,water:150}),
 entry('Haunted inn','A protected room offers sleep while a repeating nightmare erodes sanity.','A short vigil may cost less sanity than staying until morning. Compare effective rest.','horror ghost nightmare rest sanity',{hours:0,rest:9,party:1,weather:0,shelter:100,dread:100,sanity:21,food:10,water:10}),
 entry('Beast migration','A herd crosses the trail and separates a hunting party from its supplies.','Take the long outer route to reduce dread or cut across the herd with greater effort.','beast wilderness hunting tracking forest',{hours:6,rest:1,party:3,effort:72,weather:30,shelter:10,dread:65,food:25,water:34}),
 entry('Mana storm','Unstable currents buffet a floating academy during a practical exam.','A barrier improves weather protection but leaves arcane dread in place.','academy mage mana magic exposure',{hours:3,rest:3,party:5,weather:89,shelter:82,dread:72,effort:50,food:45,water:72}),
 entry('Blighted harvest','A farming settlement sends a small crew to salvage a ruined crop.','Doubling the party could shorten the search while using a larger share of the stores.','survival crafting farming village famine',{hours:8,rest:2,party:2,weather:45,effort:68,shelter:38,food:18,water:43,hp:70}),
 entry('Abyssal descent','A rope team ventures below the last mapped landing of a chasm.','A lower staging camp cuts the climb but extends time in thin air and darkness.','abyss cave climbing fear darkness',{hours:10,rest:3,party:4,weather:5,air:53,dread:85,shelter:30,effort:90,food:100,water:100}),
 entry('Broken time loop','A traveler repeats a dangerous road while starting reserves fall each cycle.','Run the journey again using the previous result as your new starting meters.','regression rebirth time loop fatigue',{hours:5,rest:1,party:1,effort:52,weather:20,dread:59,hp:50,stamina:37,sanity:44,food:9,water:10}),
 entry('Safe haven','A clean, protected camp offers the party a chance to rebuild reserves.','Compare two and six extra rest hours. More recovery costs additional supplies.','rest shelter camp recovery sanctuary',{hours:0,rest:6,party:3,effort:0,weather:0,shelter:100,dread:0,hp:53,stamina:12,sanity:55,food:24,water:24})
];
const api={sheets,rules,entries,fields,evaluate};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AtlasSurvival=api;
})(globalThis);
