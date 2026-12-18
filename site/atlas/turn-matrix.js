/* Executable, deterministic rules shared by the turn resolver and Rules matrix. */
(function(root){
'use strict';
const X=typeof module!=='undefined'&&module.exports?require('./formulas.js'):root.AtlasFormulas;
const cell=(v,f='')=>({v,f});
function create(prefix){
const sheets={},rules={};
function sheet(key,title,description,inputs,outputs){
 const rows=[['Measure','Value','Unit','Meaning'].map(v=>cell(v))],address={},names={},defaults={};
 const name=prefix+title;
 const add=(id,label,value,f,unit,note)=>{
  rows.push([cell(label),cell(value,f),cell(unit),cell(note)]);
  address[id]='B'+rows.length;names[id]=label;
 };
 for(const [id,[n,label,note]] of Object.entries(inputs)){
  add(id,label,n,'','Input',note||'Read from this timeline');defaults[id]=n;
 }
 const calc=[];
 for(const [id,label,expr,unit,note] of outputs){
  const f='='+expr.replace(/@([a-zA-Z]+)/g,(_,ref)=>{if(!address[ref])throw Error('Missing factor '+ref);return address[ref]});
  add(id,label,null,f,unit,note);
  calc.push({id,label,f,unit,note,row:rows.length-1});
 }
 sheets[name]=rows;rules[key]={name,title,description,defaults,names,calc,address};
 const book=X.book({[name]:rows});
 for(const o of calc)rows[o.row][1].v=book.get(name,o.row,1);
}
function calculate(key,values){
 const m=rules[key],book=X.book(sheets);
 for(const k of Object.keys(m.defaults)){
  const v=values[k];if(!Number.isFinite(v))throw Error('Missing '+key+' factor '+k);
  book.set(m.name,...X.coords(m.address[k]),v);
 }
 return Object.fromEntries(m.calc.map(o=>[o.id,book.get(m.name,o.row,1)]));
}
return {sheet,sheets,rules,calculate};
}
const {sheet,sheets,rules,calculate}=create('Turn · ');
sheet('clock','World clock','Use elapsed game time and successful GM actions. A preview or a failed action never ticks.',{
 before:[1380,'Starting minute'],after:[1500,'Ending minute'],xp:[15,'Character XP earned'],oldHp:[24,'Starting HP'],hp:[22,'Ending HP']
},[
 ['minutes','Time passed','MAX(0,@after-@before)','min','Zero for bookkeeping'],
 ['days','Midnights crossed','INT(@after/1440)-INT(@before/1440)','days','Grow patches and feed companions once at midnight'],
 ['hours','Hour boundaries','INT(@after/60)-INT(@before/60)','hours','World clock, independent of turn count'],
 ['hurt','Net health loss','MAX(0,@oldHp-@hp)','HP','Use net change for strain'],
 ['practice','Learning from XP','MIN(20,INT(@xp/5))','points','One point per five earned XP, up to 20 per action']
]);
sheet('actor','Actors','The protagonist mirrors the GM. Other actors retain their own identity and are tracked by place.',{
 hp:[22,'Current health'],maxHp:[30,'Maximum health'],energy:[75,'Stamina'],base:[2,'Physical check bonus'],town:[1,'At home or present'],hero:[1,'Protagonist']
},[
 ['health','Health fraction','IF(@hero=1,@hp/@maxHp,0)','ratio','Only the protagonist inherits player health'],
 ['penalty','Exhaustion','IF(@hero=1,IF(@energy<10,2,IF(@energy<25,1,0)),0)','points','Physical checks lose 1 below 25 stamina or 2 below 10'],
 ['bonus','Physical check','@base-@penalty','points','Available in the Dice tab'],
 ['here','Present','IF(OR(@town=1,@hero=1),1,0)','flag','Presence alone does not imply an alliance']
]);
sheet('beast','Companions','Willing companions learn from travel, care and combat. Food is drawn only from a supply you assign.',{
 oldTrust:[41,'Prior trust'],oldCondition:[1,'Condition fraction'],prior:[80,'Growth'],needed:[100,'Evolution goal'],days:[1,'Midnights'],daily:[2,'Daily rations'],size:[1.1,'Size factor'],
 supply:[10,'Assigned units'],care:[0,'Care this turn'],trip:[1,'Travel completed'],fight:[0,'Fought together'],rest:[0,'Rested'],willing:[1,'Agreement'],access:[1,'Access'],threshold:[60,'Trust threshold'],catalyst:[0,'Catalyst available']
},[
 ['need','Rations due','ROUNDUP(@daily*@size,0)*@days*@willing','units','Round each day separately'],
 ['ate','Rations taken','MIN(@supply,@need)','units','Limited by assigned inventory'],
 ['short','Unfed days','IF(@need>0,ROUNDUP((@need-@ate)*@days/@need,0),0)','days','A partial ration counts as a missed day'],
 ['condition','Current condition','MAX(0,MIN(1,@oldCondition+(@rest*0.05+@care*0.1)*@willing-@short*0.1))','ratio','Rest and care restore condition'],
 ['trust','Current trust','MAX(0,MIN(100,@oldTrust+@care*3+@willing*(@trip+@fight)-@short*2))','points','Care gives 3, travel and combat give 1 each'],
 ['growth','Growth','MIN(1000000,@prior+@willing*IF(@condition>0,@care*2+@trip+@fight*2,0))','points','A companion in good condition can grow'],
 ['bond','Bond ready','IF(AND(@trust>=@threshold,@willing=1,@access=1,@condition>0),1,0)','flag','Both agreement and access are required'],
 ['evolution','Evolution ready','IF(AND(@growth>=@needed,@catalyst=1,@bond=1),1,0)','flag','A proposal for the GM, never an assumed transformation']
]);
sheet('monster','Encounters','Linked opponents follow actual damage. Only the GM pays victory XP.',{
 oldHp:[24,'HP before action'],hit:[7,'Damage dealt'],maxHp:[24,'Initial HP'],attack:[6,'Enemy attack'],armor:[2,'Player armor'],strike:[7,'Player attack'],counter:[4,'Actual counter damage'],won:[0,'Won this turn']
},[
 ['hp','Remaining HP','MAX(0,@oldHp-@hit)','HP','Fleeing preserves remaining HP'],
 ['health','Health fraction','@hp/@maxHp','ratio','Relative to initial health'],
 ['danger','Next unguarded hit','IF(@hp>0,MAX(0,@attack-@armor),0)','HP','Assumes unchanged armor'],
 ['hits','Estimated hits left','ROUNDUP(@hp/MAX(1,@strike),0)','hits','Uses current attack'],
 ['reward','Victory XP in receipt','@won*MIN(100,5+ROUNDUP(@maxHp/2,0))','XP','Already included in the GM award']
]);
sheet('herb','Herb patches','Harvest uses current stock. Only crossed midnights add new growth.',{
 stock:[28,'Stock before harvest'],capacity:[40,'Habitat capacity'],renew:[6,'Regrowth per day'],days:[1,'Midnights'],gather:[8,'Gathered now'],quality:[0.8,'Yield fraction'],price:[5,'Unit value'],inventory:[6,'Inventory after action']
},[
 ['allowed','Harvest valid','IF(AND(@gather<=@stock,@stock<=@capacity),1,0)','flag','Do not borrow future growth'],
 ['yield','Usable harvest','IF(@allowed=1,INT(@quality*@gather),0)','units','Gathering costs ten minutes'],
 ['stockLeft','Patch after turn','MIN(@capacity,@stock-@allowed*@gather+@days*@renew)','units','Regrowth is capped'],
 ['grown','New growth','@stockLeft-@stock+@allowed*@gather','units','Actual replacement after the cap'],
 ['worth','Inventory value','@inventory*@price','gold','Base value before faction prices']
]);
sheet('ailment','Afflictions','The GM owns status expiry, cleansing and HP damage. A linked card follows that single effect.',{
 before:[465,'Starting minute'],after:[525,'Ending minute'],until:[515,'Expires at minute'],poison:[1,'Poison'],cured:[0,'Cleansed'],initial:[54,'Applied duration'],oldHp:[24,'HP before clock']
},[
 ['left','Time remaining','IF(@cured=1,0,MAX(0,@until-@after))','min','A cleanse ends harmful effects immediately'],
 ['ticks','Poison ticks','IF(AND(@poison=1,@cured=0),MAX(0,INT(MIN(@until,@after)/60)-INT(@before/60)),0)','ticks','Count hour boundaries only up to expiry'],
 ['damage','HP loss','MIN(@oldHp,@ticks*2)','HP','The clock applies this once, including at an exact expiry boundary'],
 ['remaining','Fraction remaining','MIN(1,@left/MAX(1,@initial))','ratio','Resistance has already reduced the starting duration']
]);
sheet('device','Devices','A linked weapon drains on strikes, armor on counters, an accessory on rest. All can be tested manually.',{
 initial:[32,'Stored EU'],wear:[20,'Existing wear'],rate:[4,'EU per use'],rating:[8,'Base power'],eff:[0.85,'Efficiency'],trigger:[1,'Triggered'],cap:[32,'Charge capacity'],repair:[0,'Service now']
},[
 ['used','Activation','IF(AND(@trigger=1,@initial>=@rate,@wear<100),1,0)','flag','A depleted device cannot fire'],
 ['spent','Charge spent','@used*@rate','EU','Stored energy, separate from player balances'],
 ['charge','Remaining charge','IF(@repair=1,@cap,MAX(0,@initial-@spent))','EU','Service restores the original capacity'],
 ['worn','Current wear','IF(@repair=1,0,MIN(100,@wear+@used))','points','One point per activation'],
 ['available','Working','IF(AND(@charge>=@rate,@worn<100),1,0)','flag','Broken or empty equipment automatically disengages'],
 ['power','Item power','@available*INT(@rating*(100-@worn)/100)','points','Applied to the linked inventory entry'],
 ['output','Delivered energy','@spent*@eff','EU','Display only, never credited to another pool'],
 ['uses','Remaining uses','MIN(INT(@charge/@rate),ROUNDUP(100-@worn,0))','uses','Limited by charge and durability'],
 ['bill','Service price','ROUNDUP(@wear+MAX(0,@cap-@initial),0)','gold','One gold per wear point and missing EU, rounded up']
]);
sheet('realm','Realm growth','Practice, training, casting and earned XP contribute. A verified trial and permission are mandatory for promotion.',{
 prior:[80,'Prior progress'],target:[100,'Goal'],foundation:[0.9,'Foundation'],oldStable:[65,'Core stability'],minimum:[50,'Stability threshold'],practice:[3,'XP contribution'],train:[1,'Training action'],cast:[0,'Skill use'],meditate:[0,'Meditation'],rest:[0,'Rested'],hurt:[0,'Net HP lost'],permission:[1,'World access'],trial:[0,'Trial confirmed'],done:[0,'Stage already reached']
},[
 ['gain','Progress gained','IF(@done=1,0,@practice+10*@train+2*@cast+5*@meditate)','points','Training gives 10, skills 2, meditation 5 plus XP contribution'],
 ['progress','Progress','MIN(1000000,@prior+@gain)','points','Preserved even if authorization is pending'],
 ['stability','Core stability','MIN(100,MAX(0,@oldStable+5*@rest+3*@meditate-@cast-IF(@hurt>0,2,0)))','points','Rest and meditation counter strain'],
 ['ready','Readiness','MIN(1,@progress*@foundation/@target)','ratio','Effective progress divided by goal'],
 ['eligible','Eligible','IF(AND(@ready>=1,@stability>=@minimum),1,0)','flag','Full readiness and stable core'],
 ['advance','Promote once','IF(AND(@eligible=1,@permission=1,@trial=1,@done=0,@gain>0),1,0)','flag','No repeated promotion on idle turns']
]);
sheet('myth','Living traditions','Visits and rites change local memory. A belief alone cannot create a divine power.',{
 memory:[75,'Tradition retained'],support:[60,'Support'],opposition:[20,'Opposition'],visit:[1,'Arrived at sacred site'],rite:[0,'Rite performed'],away:[1,'Midnights away'],witness:[0,'Miracle witnessed'],authority:[0,'Authority confirmed']
},[
 ['retained','Tradition now','MAX(0,MIN(100,@memory+2*@visit+4*@rite-@away))','points','Visits give 2, rites 4, days away cost 1'],
 ['reach','Cultural reach','@support*@retained/100','points','Support weighted by memory'],
 ['tension','Tension','MIN(100,@opposition+(100-@retained)/2)','points','Opposition rises as memory fades'],
 ['review','Review intervention','@witness*@authority','flag','Only a prompt for the GM']
]);
sheet('dice','Check history','Preserve the recorded outcome. No automatic rerolls or additional awards.',{
 turn:[40,'GM turn'],logged:[38,'Turn recorded'],total:[14,'Recorded total'],target:[12,'Difficulty']
},[
 ['age','Turns since check','MAX(0,@turn-@logged)','turns','Elapsed GM turns, independent of game time'],
 ['margin','Margin','@total-@target','points','Signed margin of the saved result'],
 ['passed','Passed','IF(@margin>=0,1,0)','flag','Ties pass']
]);
sheets['World update order']=[['System','Worksheet','When it runs','Responsibility'],...Object.values(rules).map((m,i)=>[m.title,m.name,i?'After the GM action':'Once per successful turn',m.description])].map(row=>row.map(v=>cell(v)));
const api={sheets,rules,calculate,create};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AtlasTurnMatrix=api;
})(globalThis);
