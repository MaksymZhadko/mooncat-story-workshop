/* The same editable worksheet definitions drive previews, GM turns and offline examples. */
(function(root){
'use strict';
const local=typeof module!=='undefined'&&!!module.exports;
const M=local?require('./turn-matrix.js'):root.AtlasTurnMatrix;
const C=local?require('./core.js'):root.AtlasCore;
const E=local?require('./engine.js'):root.AtlasEngine;
const {sheet,sheets,rules,calculate:calc}=M.create('Social · ');
const {emotions,bonds,traits,needs}=C.socialKeys;
const cap=k=>k[0].toUpperCase()+k.slice(1);
const zip=(keys,values)=>Object.fromEntries(keys.map((k,i)=>[k,values[i]]));
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const clamp=expr=>'MAX(0,MIN(100,'+expr+'))';
const vector=(keys,fn)=>Object.fromEntries(keys.map(k=>[k,fn(k)]));
const columns=(keys,prefix,n)=>Object.fromEntries(keys.map(k=>[prefix+k,[n,cap(k)+' · '+prefix]]));
const data=(name,rows)=>{sheets[name]=rows.map(r=>r.map(v=>({v,f:''})))};
// Temperament, resting emotions and a characteristic way of speaking.
const temperaments=[
 ['Steady',[60,50,40,80,45,55],[45,55,40,12,10,12,5,8,15,10],'Waits a beat before answering.'],
 ['Warm',[90,85,20,55,65,40],[65,70,55,8,12,20,12,9,30,20],'Uses names and asks a follow-up question.'],
 ['Reserved',[55,20,65,75,55,35],[28,42,50,20,15,20,10,13,10,8],'Leaves long pauses between short answers.'],
 ['Competitive',[35,65,50,45,55,90],[45,60,70,12,30,10,20,50,10,18],'Turns a comparison into a challenge.'],
 ['Watchful',[50,30,90,65,55,60],[25,35,55,45,25,15,8,12,10,25],'Checks the exits before speaking.'],
 ['Inquisitive',[65,70,40,50,95,55],[45,60,85,15,12,10,10,10,15,35],'Repeats the least familiar word as a question.'],
 ['Tender',[95,45,55,35,55,25],[40,45,45,30,10,35,32,10,25,15],'Speaks softly and offers time to answer.'],
 ['Blunt',[35,55,40,50,45,95],[40,55,45,10,35,12,5,20,10,15],'Cuts greetings short and asks for specifics.'],
 ['Playful',[65,95,20,30,85,70],[75,65,75,10,15,10,15,15,25,30],'Makes a small joke, then checks the reaction.'],
 ['Reflective',[75,35,50,85,85,40],[35,60,70,15,10,30,20,10,20,15],'Restates the question in different words.']
];
const roles=[
 ['Neighbor','Keep the courtyard safe'],['Sibling','Recover a missing family letter'],['Guardian','Find a steady home for the household'],
 ['Childhood friend','Reopen the old meeting place'],['Travel companion','Bring everyone to the next stop'],['Apprentice','Earn a first independent commission'],
 ['Mentor','Pass a difficult craft to someone new'],['Classmate','Prepare for the public trial'],['Librarian','Restore a damaged catalogue'],
 ['Healer','Arrange care for night workers'],['Artisan','Recover tools lent in an emergency'],['Merchant','Secure fair terms for the market'],
 ['Innkeeper','Keep a neutral table for rival crews'],['Courier','Clear a disputed delivery'],['Performer','Win a place on the festival bill'],
 ['Rival','Beat the record fairly'],['Scout','Map a safe route home'],['Captain','Keep a divided patrol together'],
 ['Guild delegate','Win support for a new charter'],['Sect elder','Settle a succession dispute'],['Envoy','Reopen talks across the border'],
 ['Shrine keeper','Preserve the names of the missing'],['Mechanic','Keep a failing transit line running'],['Network broker','Trace a false rumor to its source']
];
const presets=roles.flatMap(([role,goal],i)=>temperaments.map(([style,t,e,voice],j)=>({
 id:'P'+(i*10+j+1),title:style+' · '+role,role,goal,voice,traits:zip(traits,t),base:zip(emotions,e)
})));
// Event profile. Columns follow the schema in core.js. A scene never transfers items, currency or abilities.
const scenes=[
 ['greet','Greet',5,0,[5,1,2,-2,-1,0,0,0,1,1],[1,1,1,2,0,0,0],[-1,-1,2],0,'offers a greeting'],
 ['listen','Listen',15,0,[5,4,4,-4,-5,-3,-2,-1,6,0],[3,2,3,3,-2,0,0],[-6,-2,5],0,'makes time to listen'],
 ['chat','Share news',10,20,[3,3,9,0,0,0,0,0,1,5],[1,1,2,4,0,0,0],[-1,-2,3],0,'shares news'],
 ['meal','Talk over a meal',30,25,[8,5,3,-2,-3,-3,0,0,5,1],[2,1,5,4,-1,0,0],[-4,5,7],0,'joins the table for a conversation'],
 ['play','Play a game',25,30,[9,1,7,-2,0,-2,0,1,1,4],[1,1,4,3,0,2,0],[-4,-5,5],0,'starts a friendly game'],
 ['home','Help with chores',30,20,[5,6,1,-2,-2,-1,0,0,8,3],[4,4,3,3,-2,0,3],[-8,4,4],0,'offers a hand with the chores'],
 ['check','Check in',10,0,[3,4,1,-5,-2,-3,-1,0,4,0],[2,1,3,2,-1,0,0],[-5,-1,4],0,'asks how the day is going'],
 ['comfort','Offer comfort',20,25,[3,8,0,-7,-2,-8,-4,0,6,0],[4,2,4,2,-2,0,0],[-8,-2,6],0,'offers comfort'],
 ['train','Practice together',40,35,[5,6,8,-1,0,0,0,2,2,3],[2,5,3,4,0,3,0],[1,-10,5],0,'proposes a practice session'],
 ['teach','Offer guidance',25,30,[4,6,8,-4,0,0,-2,0,4,4],[3,5,2,3,0,-1,2],[-3,-4,3],0,'offers guidance'],
 ['advice','Ask for advice',15,22,[3,2,5,0,0,0,0,0,1,1],[2,3,2,3,0,0,0],[-1,-2,3],0,'asks for advice'],
 ['praise','Give credit',10,0,[8,4,3,-2,-2,0,-3,-3,5,5],[2,4,3,2,-1,-1,0],[-4,-1,6],2,'gives credit for good work'],
 ['aid','Do a favor',30,22,[6,5,2,-3,-2,0,0,0,10,4],[4,4,3,3,-3,0,6],[-8,5,6],1,'lends practical help'],
 ['team','Organize a group task',45,38,[4,7,6,0,-1,0,0,1,3,2],[4,5,3,5,-1,1,0],[0,-8,8],3,'organizes a shared task'],
 ['invite','Extend an invitation',5,28,[4,6,6,0,0,0,-2,-2,2,4],[1,1,2,2,0,0,0],[-2,-1,5],0,'extends an invitation'],
 ['debate','Disagree respectfully',20,18,[0,0,6,0,3,0,0,1,0,2],[-1,2,0,3,1,2,0],[4,-4,0],0,'challenges an idea respectfully'],
 ['challenge','Issue a challenge',15,30,[2,2,7,2,5,0,0,5,0,4],[0,3,-1,2,1,7,0],[4,-3,0],0,'issues a challenge'],
 ['insult','Insult',5,0,[-9,-5,0,4,16,5,8,2,-6,9],[-8,-7,-7,1,10,5,0],[12,-6,-8],-2,'makes a cutting remark'],
 ['rumor','Repeat a rumor',10,0,[-6,-3,3,9,10,4,5,4,-5,8],[-7,-5,-4,1,7,3,0],[10,-4,-7],-3,'repeats an unverified rumor'],
 ['apology','Apologize',10,0,[1,4,1,-2,-6,-1,-1,0,2,2],[1,2,1,1,-3,-1,0],[-3,-1,2],0,'offers an apology'],
 ['mend','Make amends',30,25,[3,6,2,-4,-8,-3,-2,-1,4,1],[4,4,2,2,-6,-2,-3],[-6,-2,4],1,'takes a step toward repair'],
 ['promise','Make a promise',5,0,[2,6,2,-1,0,0,0,0,1,1],[0,0,0,0,0,0,0],[0,-1,1],0,'makes a commitment'],
 ['keep','Keep a promise',5,0,[9,8,0,-6,-4,-2,0,0,10,2],[9,6,5,2,-4,-1,0],[-7,1,5],0,'confirms the commitment was fulfilled'],
 ['break','Break a promise',5,0,[-12,-12,-3,5,18,12,2,0,-8,8],[-16,-8,-8,1,13,4,0],[14,-6,-8],0,'withdraws the commitment']
];
const approaches=[
 ['Brief',70,60,0],['Ordinary',100,100,0],['One to one',110,120,2],['At length',125,180,5],
 ['In a hurry',60,50,6],['After work',95,130,5],['On a walk',105,140,2],
 ['With the crew',100,130,8],['In the neighborhood',110,150,10],['At a gathering',125,170,14]
];
const situations=scenes.flatMap(([kind,label,time,gate,e,b,n,standing,phrase])=>approaches.map(([mode,scale,duration,extra],i)=>({
 id:kind+'-'+i,kind,label,mode,scale,minutes:Math.ceil(time*duration/100),gate:gate?gate+extra:0,
 emotions:zip(emotions,e),bonds:zip(bonds,b),needs:zip(needs,n),standing:i>=7?standing:0,phrase
})));
const situationsByID=new Map(situations.map(s=>[s.id,s]));
const presetName='Social · NPC profiles',sceneName='Social · Situations';
data(presetName,[['Profile','Role','Objective','Voice',...traits,...emotions],...presets.map(x=>[x.title,x.role,x.goal,x.voice,...Object.values(x.traits),...Object.values(x.base)])]);
data(sceneName,[['Action','Setting','Minutes','Intensity %','Openness needed','Public standing',...emotions,...bonds,...needs],...situations.map(x=>[x.label,x.mode,x.minutes,x.scale,x.gate,x.standing,...Object.values(x.emotions),...Object.values(x.bonds),...Object.values(x.needs)])]);
sheet('settle','Emotional baseline','Move toward the personal baseline only as game hours pass.',{
 before:[480,'Start minute'],after:[605,'End minute'],composure:[60,'Composure'],...columns(emotions,'base',30),...columns(emotions,'now',45)
},[
 ['hours','Hour boundaries','INT(@after/60)-INT(@before/60)','h','Only in-world time advances feelings.'],
 ['step','Recovery limit','@hours*(1+INT(@composure/25))','points','One to five points per game hour.'],
 ...emotions.map(k=>[k,cap(k),'MAX(@now'+k+'-@step,MIN(@base'+k+',@now'+k+'+@step))','/100','Move in either direction without overshooting.'])
]);
sheet('access','Time and place','Check the whole visit, including shifts that span midnight.',{
 minute:[1110,'Starting minute'],duration:[30,'Visit length'],start:[8,'Opening hour'],end:[20,'Closing hour'],here:[1,'Present here'],open:[1,'Contact permitted']
},[
 ['clock','Time of day','@minute-1440*INT(@minute/1440)','min','Local time since midnight.'],
 ['elapsed','Minutes into window','@clock-60*@start+IF(@clock<60*@start,1440,0)','min','Handles overnight visits.'],
 ['span','Window length','60*(@end-@start+IF(@end<=@start,24,0))','min','Identical hours mean always available.'],
 ['fits','Time available','IF(OR(@start=@end,@elapsed+@duration<=@span),1,0)','flag','All minutes must fit.'],
 ['allowed','Can approach','IF(AND(@open=1,@here=1,@fits=1),1,0)','flag','Contact boundaries always apply.']
]);
sheet('willing','Openness','Response to this approach only. No automatic consent, affection, or success.',{
 sociability:[60,'Sociability'],curiosity:[50,'Curiosity'],assertiveness:[40,'Assertiveness'],energy:[70,'Energy'],stress:[20,'Stress'],anger:[15,'Anger'],fear:[10,'Fear'],interest:[55,'Interest'],trust:[40,'Trust'],resentment:[10,'Resentment'],friendship:[20,'Friendship'],gate:[35,'Demand']
},[
 ['score','Openness',clamp('INT((@sociability+@curiosity+@interest+@energy+2*@trust+@friendship+200-@stress-@anger-@fear-@resentment)/9)'),'/100','Availability and recent feelings influence conversation.'],
 ['threshold','Effort needed','IF(@gate=0,0,@gate+INT(@assertiveness/25))','points','Low-pressure moments have no effort threshold.'],
 ['engage','Responds','IF(@score>=@threshold,1,0)','flag','A refusal spends time without awarding trust.']
]);
sheet('practice','Repeated contact','Track each direction separately. Daily contact reduces repeated rewards.',{
 visits:[2,'Prior contacts today'],intensity:[110,'Setting intensity'],engage:[1,'Responds'],harm:[0,'Disruptive event']
},[
 ['novelty','Daily weight','MAX(0,100-25*@visits)','%','Fifth contact and later give no additional positive progress.'],
 ['impact','Effective strength','IF(@engage=0,0,INT(@intensity*IF(@harm=1,100,@novelty)/100))','%','Damage to a bond retains its weight.']
]);
const scaled=(k,expr='@impact')=>'IF(@change'+k+'<0,-1,1)*INT(ABS(@change'+k+')*('+expr+')/100+0.5)';
const after=(k,expr)=>clamp('@old'+k+'+'+scaled(k,expr));
sheet('feel','Emotional response','Apply the encounter after passive recovery.',{
 impact:[100,'Effective strength'],empathy:[65,'Empathy'],vigilance:[55,'Vigilance'],composure:[65,'Composure'],...columns(emotions,'old',30),...columns(emotions,'change',5)
},[
 ['good','Warmth','INT(@impact*(75+@empathy/2)/100)','%','Empathy scales joy, hope and gratitude.'],
 ['alarm','Sensitivity','INT(@impact*(100+(@vigilance-@composure)/2)/100)','%','Vigilance and composure shape anger and fear.'],
 ...emotions.map(k=>[k,cap(k),after(k,['anger','fear'].includes(k)?'@alarm':['joy','hope','gratitude'].includes(k)?'@good':'@impact'),'/100','Mixed feelings can coexist.'])
]);
sheet('ties','Directional bonds','Each NPC holds an independent view of the other person.',{
 impact:[100,'Effective strength'],...columns(bonds,'old',25),...columns(bonds,'change',3)
},[
 ...bonds.map(k=>[k,cap(k),after(k),'/100',k==='debt'?'Outstanding favors felt by this NPC.':'Only this direction changes.']),
 ['rapport','Rapport',clamp('INT((2*@trust+@respect+@friendship+@familiarity-@resentment)/5)'),'/100','Descriptive only. Rivalry can coexist with trust.']
]);
sheet('needs','Daily life','Energy, stress and belonging continue between scenes.',{
 hours:[2,'Elapsed hours'],days:[1,'Midnights'],sociability:[60,'Sociability'],impact:[100,'Effective strength'],...columns(needs,'old',50),...columns(needs,'change',3)
},[
 ['stress','Stress',clamp('MAX(0,@oldstress-@hours*2)+'+scaled('stress')),'/100','Recover two points per hour.'],
 ['energy','Energy',clamp('MIN(100,@oldenergy+@hours*4)+'+scaled('energy')),'/100','Regain four points per hour between interactions.'],
 ['belonging','Belonging',clamp('MAX(0,@oldbelonging-@days*(1+INT(@sociability/35)))+'+scaled('belonging')),'/100','Social needs increase at midnight.']
]);
sheet('pledge','Promises','Settle an open promise exactly once. A missed deadline has its own consequences.',{
 now:[1620,'End minute'],due:[1560,'Deadline'],open:[1,'Still pending'],oldtrust:[55,'Trust'],oldresentment:[5,'Resentment'],oldsadness:[20,'Sadness'],oldstress:[15,'Stress']
},[
 ['left','Time remaining','@due-@now','min','Negative means overdue.'],
 ['miss','Newly missed','IF(AND(@open=1,@left<0),1,0)','flag','Completion at the deadline counts.'],
 ['trust','Trust after deadline','MAX(0,@oldtrust-8*@miss)','/100','A missed promise costs eight trust.'],
 ['resentment','Resentment after deadline','MIN(100,@oldresentment+6*@miss)','/100','A missed promise adds six resentment.'],
 ['sadness','Sadness after deadline','MIN(100,@oldsadness+6*@miss)','/100','Temporary disappointment.'],
 ['stress','Stress after deadline','MIN(100,@oldstress+4*@miss)','/100','Temporary pressure.']
]);
sheet('standing','Faction standing','Only a public action with a linked faction changes its standing toward the player.',{
 linked:[1,'Faction linked'],player:[1,'Player initiated'],impact:[100,'Effective strength'],standing:[2,'Public change'],prior:[10,'GM faction trust']
},[
 ['change','Standing change','IF(AND(@linked=1,@player=1,@impact>0),@standing,0)','points','Private encounters and NPC pairs have no faction effect.'],
 ['result','Faction trust','MAX(-100,MIN(100,@prior+@change))','points','Same rating used by merchants and diplomacy.']
]);
function person(profile=presets[0],name='',id=C.ident('NPC')){
 const {role,goal,voice,traits,base}=structuredClone(profile);
 return {id,name,role,goal,voice,traits,base,mood:{...base},needs:{stress:20,energy:75,belonging:50},
  start:0,end:0,place:'',actor:'',faction:0,contact:'Open',boundary:''};
}
function tie(from,to='player'){
 return {from,to,label:'Acquaintance',...zip(bonds,[35,40,10,5,0,0,0]),count:0,day:0};
}
function add(b,p,link=tie(p.id)){
 check(b.game,'Initialize the GM clock first.');
 const s=b.social??={version:1,through:b.game.turn,people:[],ties:[],promises:[],history:[]};
 check(s.people.length<250,'This timeline already has 250 NPCs.');
 check(!s.people.some(x=>x.id===p.id),'NPC already exists.');
 s.people.push(p);s.ties.push(link);
}
const lookup=(s,id)=>s.people.find(p=>p.id===id);
const connection=(s,from,to)=>s.ties.find(t=>t.from===from&&t.to===to);
const timeOf=hour=>String(hour).padStart(2,'0')+':00';
function access(g,p,duration=1){
 const here=!p.place||p.place.toLowerCase()===g.place.toLowerCase(),open=p.contact==='Open';
 const r=calc('access',{minute:g.minute,duration,start:p.start,end:p.end,here:+here,open:+open});
 return {allowed:!!r.allowed,reason:!open?p.contact:!here?'At '+p.place:!r.fits?'Visit between '+timeOf(p.start)+' and '+timeOf(p.end):'Available'};
}
function checkContact(g,p,duration){
 check(p,'Select an NPC from this timeline.');
 const x=access(g,p,duration);
 check(x.allowed,p.name+' · '+x.reason);
}
const situation=id=>situationsByID.get(id);
function prepare(b,d){
 const g=b.game,s=b.social,x=situation(d.scene),to=d.to||'player';
 check(g&&s&&s.through===g.turn&&x,'Select a valid NPC and situation.');
 check(!g.foe&&g.hp,'Finish combat or recover first.');
 const p=lookup(s,d.who);
 checkContact(g,p,x.minutes);
 check(p.id!==to,'Choose two different people.');
 if(to!=='player')checkContact(g,lookup(s,to),x.minutes);
 const a={type:'social',who:p.id,to,scene:x.id,minutes:x.minutes};
 if(['promise','keep','break'].includes(x.kind)){
  check(to==='player','Only your own promises can be recorded.');
  if(x.kind==='promise'){
   check(typeof d.text==='string'&&d.text.trim()&&d.text.length<=160,'Describe your commitment.');
   check(Number.isInteger(d.hours)&&d.hours>=1&&d.hours<=8760,'Enter a deadline of 1 to 8,760 hours.');
   check(!s.promises.some(y=>y.who===p.id&&y.status==='Pending'&&y.text.toLowerCase()===d.text.trim().toLowerCase()),'This promise is already pending.');
   a.text=d.text.trim();a.hours=d.hours;
  }else{
   const q=s.promises.find(y=>y.who===p.id&&y.id===d.promise&&y.status==='Pending');
   check(q,'Select a pending promise to this person.');
   check(q.due>=g.minute+x.minutes,'This scene would finish after the deadline.');
   a.promise=q.id;
  }
 }
 return a;
}
function passive(p,old,g){
 const z=calc('settle',{before:old.minute,after:g.minute,composure:p.traits.composure,...inputs('base',p.base,emotions),...inputs('now',p.mood,emotions)});
 p.mood=vector(emotions,k=>z[k]);
 p.needs=calc('needs',{hours:z.hours,days:Math.floor(g.minute/1440)-Math.floor(old.minute/1440),sociability:p.traits.sociability,impact:0,...inputs('old',p.needs,needs),...inputs('change',vector(needs,()=>0),needs)});
}
function inputs(prefix,source,keys){
 return Object.fromEntries(keys.map(k=>[prefix+k,source[k]]));
}
const cues={
 joy:'smiles and lets out a small laugh',hope:'leans forward and asks about the next step',interest:'asks a precise follow-up question',
 anger:'answers in clipped phrases',fear:'draws back and looks toward the exit',sadness:'looks down and speaks more quietly',
 shame:'breaks eye contact and hesitates',jealousy:'glances aside and asks who else was involved',
 gratitude:'offers a quiet word of thanks',surprise:'pauses in the middle of a sentence'
};
function respond(p,x,engaged,delta){
 if(!engaged)return p.name+' shakes their head. “Another time.”';
 if(x.kind==='promise')return p.name+' repeats the deadline aloud.';
 if(x.kind==='keep')return p.name+' nods and marks the matter settled.';
 if(x.kind==='break')return p.name+' falls silent, then asks what changed.';
 const key=emotions.slice().sort((a,b)=>delta[b]-delta[a]||p.mood[b]-p.mood[a])[0];
 return p.name+' '+(delta[key]>0?cues[key]:p.traits.assertiveness>=60?'answers directly and moves on':'gives a brief nod')+'.';
}
function resolve(s,old,g,a,id){
 const x=situation(a.scene),p=lookup(s,a.who),target=lookup(s,a.to);
 let t=connection(s,a.who,a.to);
 if(!t){t=tie(a.who,a.to);s.ties.push(t)}
 const before={...p.mood,...t,...p.needs};
 const w=calc('willing',{...p.traits,...p.mood,...p.needs,...t,gate:x.gate});
 const day=Math.floor(old.minute/1440),visits=t.day===day?t.count:0;
 const {impact}=calc('practice',{visits,intensity:x.scale,engage:w.engage,harm:+['insult','rumor','break'].includes(x.kind)});
 t.day=day;t.count=visits+1;
 const scale=(key,current,changes,keys,extra={})=>calc(key,{impact,...inputs('old',current,keys),...inputs('change',changes,keys),...extra});
 p.mood=scale('feel',p.mood,x.emotions,emotions,p.traits);
 p.needs=scale('needs',p.needs,x.needs,needs,{hours:0,days:0,sociability:p.traits.sociability});
 const score=scale('ties',t,x.bonds,bonds);
 Object.assign(t,vector(bonds,k=>score[k]));
 const faction=g.factions.find(f=>f.id===p.faction),prior=faction?.trust??0;
 const standing=calc('standing',{linked:+!!faction,player:+(a.to==='player'),impact,standing:x.standing,prior}).result-prior;
 if(faction)faction.trust+=standing;
 const next={...p.mood,...t,...p.needs};
 const delta={...vector([...emotions,...bonds,...needs],k=>next[k]-before[k]),standing};
 let note='';
 if(x.kind==='promise'){
  const due=g.minute+a.hours*60;
  s.promises.push({id,who:p.id,text:a.text,due,status:'Pending',result:''});note=' “'+a.text+'” · Due in '+a.hours+' h.';
 }
 if(a.promise){
  const q=s.promises.find(y=>y.id===a.promise);
  q.status=x.kind==='keep'?'Kept':'Broken';q.result=id;note=' “'+q.text+'”';
 }
 const cue=respond(p,x,!!w.engage,delta);
 const scene=x.label+' · '+x.mode;
 const offer=target?'I watch as '+target.name+' '+x.phrase+'.':'I '+x.phrase.replace(/^([a-z]+)s /,'$1 ')+'.';
 const line=offer+' '+cue+note+(standing?' '+faction.name+' standing '+(standing>0?'+':'')+standing+'.':'');
 const h={turn:g.turn,minute:g.minute,event:id,from:p.id,to:a.to,scene,cue,engaged:!!w.engage,openness:w.score,impact,delta};
 s.history.push(h);if(s.history.length>1000)s.history.shift();
 return {h,line,rapport:score.rapport};
}
function tick(s,old,g,a,id){
 const lines=[],missed=[],last=new Map();
 // Step only the person affected at each expiry, then recover everyone to the end of the turn.
 function until(p,minute){
  const before=last.get(p.id)??old.minute;
  if(Math.floor(minute/60)!==Math.floor(before/60))passive(p,{minute:before},{minute});
  last.set(p.id,minute);
 }
 for(const q of s.promises.filter(q=>q.status==='Pending'&&q.due<g.minute).sort((a,b)=>a.due-b.due)){
  const p=lookup(s,q.who),t=connection(s,p.id,'player');
  until(p,q.due+1);
  const z=calc('pledge',{now:g.minute,due:q.due,open:1,oldtrust:t.trust,oldresentment:t.resentment,oldsadness:p.mood.sadness,oldstress:p.needs.stress});
  if(!z.miss)continue;
  q.status='Missed';q.result=id;missed.push(q.id);
  t.trust=z.trust;t.resentment=z.resentment;p.mood.sadness=z.sadness;p.needs.stress=z.stress;
  if(missed.length<=5)lines.push('I missed the deadline for '+p.name+' · '+q.text+'.');
 }
 if(missed.length>5)lines.push((missed.length-5)+' more deadlines passed. See Social life → Promises.');
 for(const p of s.people)until(p,g.minute);
 const interaction=a.type==='social'?resolve(s,old,g,a,id):null;
 if(interaction)lines.unshift(interaction.line);
 s.through=g.turn;
 return {interaction,lines,missed};
}
function preview(b,d){
 const a=prepare(b,d),old=b.game,s=structuredClone(b.social),g=E.resolve(old,a).game;
 const value=tick(s,old,g,a,'preview');
 return {...value,a,after:lookup(s,a.who),tie:connection(s,a.who,a.to),minute:g.minute};
}
function advance(b,old,event){
 const s=b.social,g=b.game,a=event.engine.action;
 check(s&&s.through===old.turn&&g.turn===old.turn+1&&event.engine.turn===g.turn&&!event.social&&event.id===b.events.at(-1)?.id,'Social turn is stale or already settled.');
 if(a.type==='social'){
  const fresh=prepare({...b,game:old},a);
  check(g.minute-old.minute===fresh.minutes&&a.minutes===fresh.minutes&&a.to===fresh.to,'Review the social situation again.');
 }
 const {lines}=tick(s,old,g,a,event.id);
 event.social={turn:g.turn,checked:s.people.length};
 if(lines.length){
  const text=lines.join('\n');
  event.text=a.type==='social'?text+' '+event.text:event.text+'\n'+text;
  const msg=b.messages.at(-1);
  if(msg?.source===event.id)msg.text=event.text;
  b.memories.push({id:C.ident('MEM'),kind:'Relationships',status:'confirmed',source:event.id,at:event.at,text});
 }
}
function context(b){
 if(!b.social)return;
 const s=b.social;
 return {rule:'Narrate observable cues only. Do not infer player feelings, consent, knowledge of private motives or a reciprocal bond.',
  people:s.people.map(p=>({id:p.id,name:p.name,role:p.role,voice:p.voice,contact:p.contact,boundary:p.boundary,actor:p.actor})),
  commitments:s.promises.filter(q=>q.status==='Pending').map(q=>({who:q.who,text:q.text,due:q.due}))};
}
const tableNames=['NPC emotions','Social network','Promises','Social history'];
function tables(b){
 const s=b.social,personName=id=>id==='player'?'Player':lookup(s,id)?.name;
 return {
  [tableNames[0]]:[['ID','NPC','Role','Goal','Voice','Contact','Boundary','Location','From','Until',...traits,...emotions.map(k=>'Base '+k),...emotions,...needs],...s.people.map(p=>[p.id,p.name,p.role,p.goal,p.voice,p.contact,p.boundary,p.place,p.start,p.end,...traits.map(k=>p.traits[k]),...emotions.map(k=>p.base[k]),...emotions.map(k=>p.mood[k]),...needs.map(k=>p.needs[k])])],
  [tableNames[1]]:[['NPC','Toward','Label',...bonds,'Day','Interactions'],...s.ties.map(t=>[personName(t.from),personName(t.to),t.label,...bonds.map(k=>t[k]),t.day+1,t.count])],
  [tableNames[2]]:[['NPC','Commitment','Due minute','Status','Created','Resolved'],...s.promises.map(q=>[personName(q.who),q.text,q.due,q.status,q.id,q.result])],
  [tableNames[3]]:[['Turn','Event','NPC','Toward','Scene','Reaction','Openness','Impact %','Changes'],...s.history.map(h=>[h.turn,h.event,personName(h.from),personName(h.to),h.scene,h.cue,h.openness,h.impact,JSON.stringify(h.delta)])]
 };
}
const api={presets,presetName,sceneName,situations,scenes,approaches,situation,sheets,rules,calc,person,tie,add,connection,lookup,prepare,access,preview,advance,context,tables,tableNames,cap};
if(local)module.exports=api;else root.AtlasSocial=api;
})(globalThis);
