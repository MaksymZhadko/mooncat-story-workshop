/* Original ATLAS sandbox. UI, campaign snapshots and reference tables share these cells. */
(function(root){
'use strict';
const local=typeof module!=='undefined'&&module.exports;
const X=local?require('./formulas.js'):root.AtlasFormulas;
const C=local?require('./core.js'):root.AtlasCore;
const text=(id,label,value='',wide=false)=>({id,label,value,wide});
const n=(id,label,value,min=0,max=1000000,step='any')=>({id,label,value,min,max,step});
const whole=(id,label,v,min=0,max=1000000)=>n(id,label,v,min,max,1);
const ratio=(key,label,v)=>n(key,label,v,0,1);
const score=(key,label,v)=>n(key,label,v,0,100);
const flag=(id,label)=>({...whole(id,label,0,0,1),flag:true});
const section=(title,...fields)=>({title,fields});
const row=(id,label,expr,rule,unit='')=>({id,label,expr,rule,unit});
const stats=['Strength','Endurance','Agility','Intellect','Focus','Perception','Will','Spirit','Harmony'];
const abilities=stats.map(k=>whole(k.toLowerCase(),k,10,0,1000));
const facets=['Body','Mind','Soul'];
const people=section('Identity',text('name','Name','Iven Reed'),text('lineage','Ancestry or species','Human'),text('role','Role','Pathfinder'),text('pronouns','Pronouns'),text('motive','Goal','Bring a lost expedition home',true));
const appearance=section('Appearance',text('height','Height or scale'),text('build','Build'),text('skin','Skin, fur or scales'),text('hair','Hair or crest'),text('eyes','Eyes'),text('pose','Stance or pose'),text('garb','Clothing and gear','',true),text('marks','Distinctive features','',true));
const attitude=section('Story ties',text('faction','Allegiance'),text('home','Home'),text('secret','Private knowledge','',true),text('voice','Voice and manner','',true));
const attrGroups=facets.map((k,i)=>section(k,...abilities.slice(i*3,i*3+3)));
const traits=[...facets.map((name,i)=>row(name.toLowerCase(),name,'AVERAGE('+abilities.slice(i*3,i*3+3).map(f=>'@'+f.id).join(',')+')','Mean of the three '+name.toLowerCase()+' attributes')),
 row('balance','Balance','IFERROR(MIN(@body,@mind,@soul)/MAX(@body,@mind,@soul),0)','Lowest group divided by the highest','ratio'),
 row('health','Suggested maximum HP','MAX(1,INT(10+@endurance+@body))','Ten plus endurance and body, rounded down','HP'),
 row('modifier','Physical check bonus','INT((@body-10)/2)','One point for every two body points around ten'),
 row('qi','Suggested Qi ceiling','INT(@body*3+@soul*2)','Physical and spiritual potential only','EU'),
 row('mana','Suggested Mana ceiling','INT(@mind*3+@soul*2)','Mental and spiritual potential only','EU')];
const type=(label,sheet,summary,parts,outputs,refs=[])=>({label,sheet,summary,parts,outputs,refs,inputs:parts.flatMap(p=>p.fields)});
const models={
 actor:type('Actors','Actor statistics','Design a hero, companion, rival or witness. Appearance is independent of ability.',[people,appearance,attitude,...attrGroups],traits,['Body Mind Soul','Social Bonds']),
 beast:type('Beasts','Beast companions','Track a living companion’s trust, food, independence and evolution.',[
  section('Species and habitat',text('name','Beast name','Reed fox'),text('species','Species','Marsh runner'),text('habitat','Habitat','Reed flats'),text('feature','Tell or instinct','Hides shiny objects under reeds',true),text('path','Evolution path','Reed fox → Lantern fox',true)),
  section('Trust',score('trust','Previous trust',35),score('positive','Care and evidence',8),score('harm','Harm or fear',2),score('threshold','Bond threshold',60),flag('willing','Mutual agreement'),flag('access','Bond access verified')),
  section('Resonance',ratio('affinity','Affinity',.7),ratio('communication','Communication',.8),ratio('compatibility','Compatibility',.9),ratio('condition','Condition',1)),
  section('Upkeep and growth',n('ration','Rations per day',2),whole('days','Travel days',3),n('size','Size factor',1.1),n('growth','Growth',80),n('needed','Growth target',100,1),flag('catalyst','Catalyst confirmed'))],
  [row('newTrust','Trust after interaction','MIN(100,MAX(0,@trust+@positive-@harm))','Prior trust + care − harm','/100'),
   row('bond','Bond eligibility','IF(AND(@newTrust>=@threshold,@willing=1,@access=1),"Eligible","Waiting")','Threshold, agreement and access must all pass'),
   row('resonance','Resonance','@affinity*@communication*@compatibility','Affinity × communication × compatibility','ratio'),
   row('cooperate','Cooperation','@newTrust/100*@communication*@willing*@condition','Trust × communication × willingness × condition','ratio'),
   row('food','Pack rations','ROUNDUP(@ration*@days*@size,0)','Round up the total ration demand'),
   row('evolution','Evolution','IF(AND(@growth>=@needed,@catalyst=1),"Candidate","Waiting")','Requires growth and an established catalyst')],['Beasts Bonds','Spirits Summons']),
 monster:type('Monsters','Monster encounters','Build an encounter around a tell, a counter and an alternative to fighting.',[
  section('Encounter',text('name','Creature','Kilnback sentinel'),text('species','Type','Construct'),text('habitat','Territory','Collapsed foundry'),text('tell','Warning sign','The bellows stop',true),text('counter','Weakness or bypass','Replace its missing maker’s seal',true),text('loot','Possible reward','Blue iron shard')),
  section('Threat',whole('hp','Base HP',24,1,100000),whole('power','Base attack',6,1,100),n('tier','Tier factor',1,.1,10),ratio('vigor','Condition',1),n('terrain','Terrain factor',1,0,3),whole('armor','Player armor',2,0,10000),whole('strike','Player attack',8,1,100000))],
  [row('health','Encounter HP','MAX(1,ROUNDUP(@hp*@tier*@vigor,0))','Health × tier × condition','HP'),
   row('attack','Enemy attack','MAX(1,ROUNDUP(@power*@tier*@vigor,0))','Strike × tier × condition'),
   row('incoming','Damage after armor','MAX(0,@attack-@armor)','Attack − player armor','HP'),
   row('rounds','Hits to defeat','ROUNDUP(@health/@strike,0)','Assumes unchanging player attack'),
   row('threat','Threat estimate','@attack*@terrain*@rounds','Attack × terrain × estimated rounds'),
   row('reward','Victory XP','MIN(100,5+ROUNDUP(@health/2,0))','Local GM victory bonus. Awarded only on victory','XP')],['Combat Conditions','Dungeons Quests']),
 dice:type('Dice','Dice checks','Roll once, keep the higher or lower die, or enter two witnessed results. Ties pass.',[
  section('Check',text('name','Attempt','Read the broken seal'),whole('sides','Die sides',20,2,1000),whole('modifier','Modifier',2,-10000,10000),whole('target','Difficulty',13,-10000,10000),{...whole('mode','Roll mode',0,-1,1),options:[['0','Normal'],['1','Advantage'],['-1','Disadvantage']]}),
  section('Rolled faces',whole('first','First die · 0 if unrolled',0,0,1000),whole('second','Second die · 0 if unused',0,0,1000))],
  [row('chance','Single die odds','MAX(0,MIN(1,(@sides+1+@modifier-@target)/@sides))','Passing faces divided by sides','ratio'),
   row('odds','Chance to pass','IF(@mode=1,1-(1-@chance)^2,IF(@mode=-1,@chance^2,@chance))','Higher or lower of two independent dice','ratio'),
   row('kept','Kept face','IF(OR(@first<1,@first>@sides,AND(@mode<>0,OR(@second<1,@second>@sides))),0,IF(@mode=1,MAX(@first,@second),IF(@mode=-1,MIN(@first,@second),@first)))','Only an actual in-range result counts'),
   row('total','Total','IF(@kept>0,@kept+@modifier,"Unrolled")','Kept face plus modifier'),
   row('result','Outcome','IF(@kept=0,"Unrolled",IF(@total>=@target,"Pass","Miss"))','Meet or beat the difficulty')],['Combat Conditions']),
 herb:type('Herbs','Herb gathering','Model a fictional plant patch, its renewal and its value as a game item.',[
  section('Field guide',text('name','Plant','Dawnlace'),text('habitat','Habitat','Silver marsh'),text('appearance','Identification','Its flowers turn like small clocks',true),text('lore','Story use','Marks the door to a sleeping shrine',true),text('season','Season','Double moon')),
  section('Patch',whole('stock','Current growth',28),whole('capacity','Habitat capacity',40,1),whole('renew','New growth',6),whole('gather','Collected',8),ratio('quality','Yield quality',.8),whole('value','Value per item',5),whole('heal','Healing per item · HP',4,0,1000))],
  [row('standing','Growth before collection','MIN(@capacity,@stock+@renew)','Cap new growth at habitat capacity'),
   row('allowed','Collection check','IF(AND(@stock<=@capacity,@gather<=@standing),"Allowed","Blocked")','No collection beyond current stock'),
   row('remaining','Growth left','IF(@allowed="Allowed",@standing-@gather,@standing)','Growth after an allowed collection'),
   row('yield','Usable items','IF(@allowed="Allowed",INT(@gather*@quality),0)','Whole game items recovered'),
   row('worth','Trade value','@yield*@value','Items × base price','gold'),
   row('recovery','Potential healing','@yield*@heal','Only a GM inventory use restores HP','HP')],['Travel Ecology','Medicine Survival']),
 ailment:type('Poisons & curses','Afflictions','Test fictional game conditions, including poison, disease, injury and curses. Values are game points.',[
  section('Condition',text('name','Name','Glassfever'),{...text('type','Condition','Poison'),options:['Poison','Disease','Injury','Curse']},text('tell','Visible sign','My shadow starts to splinter',true),text('counter','Fictional counter','The bell of a quiet shrine',true)),
  section('Resistance',score('severity','Previous severity',45),score('recovery','Recovery',10),score('worsen','Worsening',5),ratio('resist','Resistance',.25),ratio('ward','Protection',.2),whole('duration','Base minutes',90,1,525600),flag('identified','Identified'),flag('compatible','Counter is available'))],
  [row('stack','Combined resistance','1-(1-@resist)*(1-@ward)','Independent protection falls on the remaining fraction','ratio'),
   row('pressure','Severity','MIN(100,MAX(0,@severity-@recovery+@worsen))','Recovery and pressure applied to severity','/100'),
   row('effective','Remaining pressure','@pressure*(1-@stack)','Severity after resistance','points'),
   row('minutes','Effective duration','IF(@effective>0,MAX(1,ROUNDUP(@duration*(1-@stack)-0.000000001,0)),0)','Reduced duration in world time','min'),
   row('cleanse','Relief check','IF(AND(@compatible=1,@identified=1),"Candidate","Waiting")','Requires identification and a matching counter')],['Medicine Survival','Status Stacking']),
 device:type('Devices','Devices and relics','Compare equipment, charge limits, wear and maintenance across genres.',[
  section('Equipment',text('name','Gear','Lantern compass'),{...text('type','Slot','Accessory'),options:['Weapon','Armor','Accessory','Material']},text('material','Material','Riverglass'),text('function','Use','Point to the last place I told the truth',true),text('failure','Failure mode','Cracks when carried through a lie',true)),
  section('Ratings',whole('power','Base power',8,0,1000),score('wear','Wear',20),n('charge','Stored EU',32),n('drain','EU per use',4,.0001),ratio('retention','Efficiency',.85),whole('weight','Weight',2,0,1000),whole('value','Base price',30))],
  [row('remaining','Durability','100-@wear','Maximum durability minus wear','/100'),row('rating','GM item power','INT(@power*@remaining/100)','Equipment power after wear'),
   row('usable','Delivered per use','@drain*@retention','Input × efficiency','EU'),row('uses','Full uses','INT(@charge/@drain)','Whole uses before recharge'),row('loss','Transfer loss','@drain-@usable','Charge lost per use','EU')],['Equipment Loot','Craft Research']),
 realm:type('Realms','Realm progression','Compare cultivation, cores and other paths without treating the same rank as equal across worlds.',[
  section('Path',text('name','Path','Silver tide'),text('stage','Current realm','Mortal'),text('next','Next realm','Spirit tide'),text('law','World law','Pass through a gate without carrying a weapon',true),text('risk','Risk','The gate remembers my last vow',true)),
  section('Growth',n('progress','Verified progress',80),n('target','Threshold',100,1),ratio('foundation','Foundation quality',.9),score('stability','Stability',70),score('refine','Refinement',10),score('strain','Strain',15),score('minStable','Minimum stability',50)),
  section('Trial',n('flow','Channel flow',50),ratio('integrity','Integrity',.8),ratio('control','Control',.9),ratio('base','Base probability',.4),ratio('prep','Preparation',.2),ratio('barrier','Barrier',.15),flag('permission','World prerequisites met'),flag('event','Trial confirmed'))],
  [row('readiness','Readiness','MIN(1,@progress/@target*@foundation)','Progress ratio × quality','ratio'),
   row('stable','Core stability','MIN(100,MAX(0,@stability+@refine-@strain))','Stability + refinement − strain','/100'),
   row('ceiling','Flow ceiling','@flow*@integrity*@control','Nominal flow × integrity × control','EU/tick'),
   row('odds','Trial probability','MIN(1,MAX(0,@base+@prep-@barrier))','Base + preparation − barrier','ratio'),
   row('candidate','Transition','IF(AND(@readiness>=1,@stable>=@minStable,@permission=1,@event=1),"Candidate","Waiting")','Requires complete progress, stable core, authority and a verified event')],['Realm Paths','Cultivation']),
 myth:type('Mythology','Myth and worship','Write competing accounts of creation. Give the belief a cost, a visible custom and a consequence in the present.',[
  section('Creation and belief',text('name','Myth title','The first crossing'),text('deity','Deity or patron','The Ferryman of Rain'),text('domain','Domain or law','Safe passage'),text('origin','Creation story','The first river was drawn with a thread pulled from the sky.',true),text('dissent','A conflicting account','The first ferryman was a runaway, and the river was his trail.',true)),
  section('Living tradition',text('faith','Keepers of the myth','Bridge keepers'),text('site','Sacred place','The ford of lost names'),text('rite','Rite or festival','Every spring, one crossing is free.',true),text('taboo','Taboo and consequence','A broken promise renders the bridge invisible.',true),text('afterlife','Afterlife or return','The departed cross back as rain.',true),text('hook','Present-day mystery','A dry bridge demands a name no one remembers.',true)),
  section('Influence',score('followers','Community support',60),score('memory','Tradition retained',75),score('challenge','Opposition',20),flag('witness','Miracle witnessed'),flag('authority','Divine access confirmed'))],
  [row('reach','Cultural reach','@followers*@memory/100','Support × retained tradition','/100'),
   row('tension','Religious tension','MIN(100,@challenge+(100-@memory)/2)','Opposition plus lost tradition','/100'),
   row('miracle','Intervention','IF(AND(@witness=1,@authority=1),"Review","Unverified")','Belief alone cannot grant a divine ability')],['Priest Divine','World Systems']),
 unit:type('EU units','Native energy units','Compare one story unit to EU after recovery, caps and reserves.',[
  section('Balance',n('capacity','Capacity',100,0,1e12),n('opening','Opening',90,0,1e12),n('reserve','Reserved',0,0,1e12),n('recovery','Recovery',0,0,1e12),n('rate','EU per unit',1,.000000001,1e9),n('request','Requested EU',10,0,1e12))],
  [row('restored','After recovery','MIN(@capacity,@opening+@recovery)','Opening plus recovery, capped at capacity'),
   row('gate','Balance check','IF(OR(@opening>@capacity,@reserve>@restored),"Blocked","Ready")','Opening and previous reservations must fit'),
   row('available','Available EU','IF(@gate="Ready",(@restored-@reserve)*@rate,0)','Available native units × EU per unit','EU'),
   row('equivalent','Request in native units','@request/@rate','Requested EU divided by rate'),
   row('remaining','After request','IF(AND(@gate="Ready",@request<=@available),@available-@request,"Blocked")','Check the entire request before deducting','EU')],['EU Pools'])
};
const cell=(v,f='')=>({v,f});
const cached={};
for(const [key,m] of Object.entries(models)){
 const rows=[['Metric','Value','Unit','Rule'].map(v=>cell(v))],columns={};
 for(const f of m.inputs){
  if(f.min===undefined)continue;
  rows.push([cell(f.label),cell(f.value),cell(f.flag?'0 / 1':'Input'),cell(f.options?'−1 lower, 0 normal, 1 higher':'Range '+f.min+' to '+f.max)]);
  columns[f.id]='B'+rows.length;
 }
 for(const o of m.outputs){
  const code='='+o.expr.replace(/@([a-z]+)/gi,(_,id)=>{if(!columns[id])throw Error('Unknown factor '+id);return columns[id]});
  rows.push([cell(o.label),cell(null,code),cell(o.unit),cell(o.rule)]);
  o.index=rows.length-1;o.address='B'+rows.length;o.formula=code;columns[o.id]=o.address;
 }
 const book=X.book({[m.sheet]:rows});
 for(const o of m.outputs)rows[o.index][1].v=book.get(m.sheet,o.index,1);
 m.columns=columns;cached[m.sheet]=rows;
}
function defaults(k){return Object.fromEntries(models[k].inputs.map(f=>[f.id,f.value]))}
function evaluate(k,d){
 const m=Object.hasOwn(models,k)&&models[k];if(!m)throw Error('Unknown model');
 const b=X.book(cached);
 for(const f of m.inputs){
  const v=d[f.id];
  if(f.min===undefined){if(typeof v!=='string'||v.length>(f.wide?1200:100)||f.options&&!f.options.includes(v))throw Error('Check '+f.label);continue}
  if(!Number.isFinite(v)||v<f.min||v>f.max||f.step===1&&!Number.isInteger(v))throw Error('Check '+f.label+' · '+f.min+' to '+f.max);
  b.set(m.sheet,...X.coords(m.columns[f.id]),v);
 }
 if(k==='dice'&&(d.first>d.sides||d.second>d.sides))throw Error('The roll is larger than this die');
 return Object.fromEntries(m.outputs.map(o=>[o.id,b.get(m.sheet,o.index,1)]));
}
function roll(sides){
 if(!Number.isInteger(sides)||sides<2||sides>1000)throw Error('Choose 2–1000 sides');
 const max=2**32-(2**32%sides),v=new Uint32Array(1);
 do{root.crypto.getRandomValues(v)}while(v[0]>=max);
 return v[0]%sides+1;
}
function die(d){
 return {...d,first:roll(d.sides),second:d.mode?roll(d.sides):0};
}
function save(b,kind,d,source,prior){
 const value=evaluate(kind,d);
 if(!d.name?.trim()||!source?.trim())throw Error('Enter a name and a source');
 if(kind==='dice'&&!value.kept)throw Error('Roll the dice or enter witnessed values first');
 if(kind==='dice'&&prior)throw Error('Save rolls as new records');
 const model=models[kind],inputs=Object.fromEntries(model.inputs.map(f=>[f.id,d[f.id]]));
 const cards=b.codex??=[],at=new Date().toISOString();
 const prev=prior&&cards.find(x=>x.id===prior&&x.kind===kind);
 if(prior&&!prev)throw Error('Reopen the record on this timeline');
 const item={id:prior||C.ident(kind==='actor'?'ACT':'FCT'),kind,title:d.name.trim(),inputs,value,source:source.trim(),at};
 if(prev){
  if(prev.live){
   const s=prev.live.stats;
   if((s.item||s.active||s.engaged)&&(prev.title!==item.title||['type','heal','power','drain','charge','wear'].some(k=>prev.inputs[k]!==inputs[k])))throw Error('Save a new card to change a linked identity or equipment rating');
   item.live=prev.live;
  }
  cards[cards.indexOf(prev)]=item;
 }else cards.push(item);
 const summary=model.outputs.map(f=>f.label+' '+format(value[f.id],f.unit)).join(' · ');
 const e={id:C.ident('EVT'),at,source:item.id+' · '+item.source,status:'confirmed',text:(prev?'Edited ':'Recorded ')+model.label+' · '+item.title+' · '+summary};
 b.events.push(e);
 if(kind==='dice')b.messages.push({id:C.ident('MSG'),at,source:e.id,role:'gm',status:'confirmed',text:'I record a d'+d.sides+' check'+' for '+item.title+'. '+d.first+(d.mode?' and '+d.second:'')+' · total '+value.total+' vs '+d.target+' · '+value.result+'.'});
 return item;
}
function format(v,unit){
 if(typeof v!=='number')return String(v);
 const z=unit==='ratio'?v*100:v;return z.toLocaleString('en-US',{maximumFractionDigits:4})+(unit==='ratio'?'%':unit?' '+unit:'');
}
function action(kind,d){
 const v=evaluate(kind,d),name=d.name.trim();
 if(!name)throw Error('Enter a name');
 if(kind==='monster')return {type:'encounter',name,hp:v.health,attack:v.attack};
 if(kind==='herb'){
  if(v.yield<1)throw Error('No items can be collected');
  return {type:'record',name,kind:d.heal>0?'Healing':'Material',power:d.heal,qty:v.yield,price:d.value,weight:0};
 }
 if(kind==='device')return {type:'record',name,kind:d.type,power:v.rating,qty:1,price:d.value,weight:d.weight};
 if(kind==='ailment'){
  if(!v.minutes)throw Error('This condition has no duration');
  return {type:'condition',name:d.type,minutes:v.minutes};
 }
 throw Error('No GM action for this entry');
}
const api={models,stats,cached,defaults,evaluate,format,die,save,action};
if(local)module.exports=api;else root.AtlasWorldRules=api;
})(globalThis);
