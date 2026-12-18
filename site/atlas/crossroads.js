/* Studio 3.3 • Pure story rules and Studio v3 conversion. */
(function(root){
'use strict';
const C=typeof module!=='undefined'?require('./core.js'):root.AtlasCore;
const E=typeof module!=='undefined'?require('./engine.js'):root.AtlasEngine;
const ok=(value,msg)=>{if(!value)throw Error(msg)};
function number(x,min,max){
 ok(Number.isSafeInteger(x)&&x>=min&&x<=max,'Use an integer between '+min+' and '+max);
 return x;
}
function sign(n){return (n>=0?'+':'')+n}
function die(){
 const v=new Uint32Array(1);
 do{root.crypto.getRandomValues(v)}while(v[0]>=4294967280);
 return v[0]%20+1;
}
function check(s,index,roll,spend=false,adjust=0,dc=null){
 const act=s.opening.checks[number(index,0,2)];
 const mod=number(s.hero.abilities[act.ability],-10,20);
 const bonus=number(adjust,-10,10)+(spend?2:0);
 const total=number(roll,1,20)+mod+bonus;
 const target=number(dc??act.dc,1,40);
 const pass=total>=target;
 const chance=Math.min(100,Math.max(0,5*(21+mod+bonus-target)));
 return {total,dc:target,mod,bonus,pass,chance,outcome:pass?act.success:act.complication,
   calculation:'d20 '+roll+' '+act.ability+' '+sign(mod)+(bonus?' '+sign(bonus):'')+' = '+total+' / DC '+target};
}
function blank(s){
 return {name:s.hero.name,age:s.hero.age,log:[]};
}
function validRun(s,r){
 ok(typeof r.name==='string'&&r.name.trim()&&r.name.length<=80,'Enter a name, up to 80 characters');
 number(r.age,21,1000000);
 ok(Array.isArray(r.log)&&r.log.length<=3,'Unexpected playthrough length');
 r.log.forEach((step,n)=>{
  number(step.index,0,n?1:2);
  if(!n){number(step.roll,1,20);ok(typeof step.spend==='boolean','Choose whether to spend the material')}
 });
 return r;
}
function resolve(s,r,index,roll,spend=false){
 validRun(s,r);
 ok(r.log.length<3,'This demo has ended');
 const step=r.log.length?{index}:{index,roll:roll??die(),spend};
 return validRun(s,{...r,log:[...r.log,step]});
}
function scenes(s,r){
 const n=r.log.length;
 if(!n)return {location:s.world.location,narration:s.opening.narration,choices:s.opening.checks};
 if(n===1)return s.crossroads;
 if(n===2)return s.finale;
 return {location:s.finale.location,narration:s.gm.sequel,choices:[]};
}
function journal(s,r){
 validRun(s,r);
 return r.log.map((step,n)=>{
  const pick=step.index;
  if(!n){
   const test=check(s,pick,step.roll,step.spend);
   return {action:s.opening.checks[pick].action,detail:test.calculation+' · '+(test.pass?'Success':'Complication'),spend:step.spend,
    text:test.outcome+(test.pass?'':' '+s.gm.clock[0]),xp:10,minutes:test.pass?10:20,complication:!test.pass};
  }
  const choice=(n===1?s.crossroads:s.finale).choices[pick];
  return {action:choice.action,detail:n===1?'Support · '+s.companions[pick].name:'Ending '+(pick+1),
    text:choice.result,xp:n===1?15:25,minutes:n===1?20:30};
 });
}
function storyCheck(s){
 ok(/^[A-Z][A-Z0-9]{1,11}$/.test(s.code),'Use a 2–12 character story code');
 for(const [a,n] of [[s.opening.checks,3],[s.crossroads.choices,2],[s.finale.choices,2],[s.companions,2],[s.factions,2],[s.gm.clues,3],[s.gm.clock,2]]){
  ok(Array.isArray(a)&&a.length===n,'Wrong number of choices, witnesses or clues');
 }
 function inspect(o){
  if(typeof o==='string')ok(o.trim()&&o.length<=3500,'Fill every text field, up to 3,500 characters');
  if(o&&typeof o==='object')for(const [k,v] of Object.entries(o)){
   ok(!['__proto__','constructor','prototype'].includes(k),'Invalid field');inspect(v);
  }
 }
 inspect(s);
 ok(s.inspiration.sources.every(z=>/^https:\/\//.test(z.url)),'References need HTTPS links');
 for(let i=0;i<3;i++)check(s,i,10);
 for(const step of [[0,1,true],[2,20,false]]){
  const one=resolve(s,blank(s),...step);
  campaign(s,resolve(s,resolve(s,one,0),1));
 }
 E.resolve(campaign(s,blank(s)).branches[0].game,{type:'encounter',...s.gm.encounter});
 return s;
}
function game(s){
 const h=s.hero,neon=s.code==='NEON';
 const item=(id,name,kind,power,price,weight,qty=1,equipped=false)=>({id,name,kind,power,price,weight,qty,equipped});
 return E.validate({
  version:1,origin:'ATLAS Crossroads '+s.code+' • fictional demo rules, day 1',place:s.world.location,
  days:30,months:12,minute:s.world.minute,hp:h.hp,maxHp:h.hp,stamina:h.stamina,gold:h.gold,xp:0,turn:0,next:11,
  items:[item(3,h.weapon,'Weapon',3,14,2,1,true),item(4,h.armor,'Armor',2,12,3,1,true),
   item(5,neon?'Repair patch':'Field dressing','Healing',8,6,1,2),item(6,neon?'Reboot chip':'Clearing charm','Cleanse',0,8,1),
   item(7,s.material.name,'Material',0,9,1),item(8,neon?'Transit pass':'Travel ration','Resource',0,3,1,2)],
  skills:[h.active,h.passive].map((v,i)=>({...v,id:9+i,mode:i?'Passive':'Active',rank:1,ready:0,
   rule:C.skillRule(v.effect,h.qi||h.mana?(h.qi>=h.mana?'qi':'mana'):'stamina','Crossroads '+s.code+' · starter technique')})),
  effects:[],foe:null,claims:[],factions:s.factions.map((name,i)=>({name,id:i+1,trust:0,stock:i?60:50,treasury:i?600:400,income:i?8:4}))
 });
}
function campaign(s,r){
 const log=journal(s,r),h=s.hero,src='Crossroads '+s.code+' · original demo';
 const c=C.createCampaign({title:s.title,name:r.name.trim(),age:r.age,genre:s.genre,world:[s.pitch,s.world.region+' · '+s.world.primer,'Factions · '+s.factions.join(' / '),'Themes · '+s.content].join('\n')});
 const b=C.createBranch('Crossroads · '+s.code);
 c.reference=s.title;
 c.source=src+'. Independent story. No prior campaign is assumed.';
 c.activeBranch=b.id;c.branches.push(b);
 b.game=game(s);b.pools={qi:h.qi,mana:h.mana};
 const at=new Date().toISOString();
 function memory(kind,text,source=src,status='confirmed'){b.memories.push({id:C.ident('MEM'),kind,status,source,text,at})}
 function message(text,source=src,role='gm'){b.messages.push({id:C.ident('MSG'),role,text,source,status:role==='gm'?'confirmed':'attempt',at})}
 message(s.opening.narration);
 memory('Long-term',h.archetype+' · '+h.ancestry.name+' · '+s.world.location+' in '+s.world.region+'.');
 for(const p of s.companions)memory('Relationships',p.name+' · '+p.role+'. Stated aim — '+p.goal);
 memory('Goals',s.pitch,src,'proposed');
 for(const [i,x] of log.entries()){
  const id=C.ident('EVT');
  const text=[x.detail,x.spend?'Spent 1 × '+s.material.name+'.':'',x.text,'+'+x.xp+' XP · '+x.minutes+' min'].filter(Boolean).join(' ');
  message(x.action+(x.spend?' · '+s.material.use:''),id,'player');
  b.game.minute+=x.minutes;b.game.turn++;b.game.xp+=x.xp;b.game.claims.push((s.code+'-scene-'+(i+1)).toLowerCase());
  if(x.spend)b.game.items.find(it=>it.id===7).qty--;
  if(i===0)b.game.place=s.crossroads.location;
  if(i===1)b.game.place=s.finale.location;
  message(text,id);
  memory(i===1?'Relationships':'Long-term',x.action+' — '+x.text,id);
  b.events.push({id,source:src,text,at,status:'confirmed',engine:{type:'demo',date:E.date(b.game)}});
  if(i<2)message(i===0?s.crossroads.narration:s.finale.narration,id);
  b.revision++;
 }
 const next=scenes(s,r);
 b.notes=[src+' • '+s.tone,'Ability modifiers · '+Object.entries(h.abilities).map(([k,v])=>k+' '+sign(v)).join(' · '),
  'Money · '+h.currency+' (Studio gold field). Fictional calendar · 12 months of 30 days.',
  'Material · '+s.material.name+' '+s.material.code+(r.log[0]?.spend?' · used':''),
  'Field guide · '+s.plant.name+' '+s.plant.code+' · '+s.plant.role,
  'Rules matrix · '+s.rules.sheet,
  log.length<3?'Next decision at '+next.location+'. Choose freely. For scripted results play in the Test Lab. In Story room a GM reviews free text.':'Demo complete. Optional next lead · '+s.gm.sequel,
  ...next.choices.map(x=>'• '+x.action+(x.dc?' ('+x.ability+' DC '+x.dc+')':'')),
  !log.length?'Optional · Spend the material for +2 on the first check. '+s.material.use:''
 ].filter(Boolean).join('\n');
 C.validateState({...C.blank(),campaigns:[c]});
 return c;
}
function backup(stories,runs={}){
 return C.validateState({...C.blank(),campaigns:stories.map(s=>campaign(s,runs[s.code]??blank(s)))});
}
function order(items,code,delta){
 const copy=items.slice(),i=copy.indexOf(code),j=i+delta;
 if(i>=0&&j>=0&&j<copy.length)[copy[i],copy[j]]=[copy[j],copy[i]];
 return copy;
}
function matrix(stories,roll=10,spend=false,adj=0,dc=null){
 return stories.flatMap(s=>s.opening.checks.map((a,i)=>({code:s.code,title:s.title,worksheet:s.rules.sheet,
  approach:a.action,ability:a.ability,roll,spend,...check(s,i,roll,spend,adj,dc)})));
}
const api={game,blank,validRun,resolve,scenes,journal,storyCheck,campaign,backup,order,check,matrix,sign};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Crossroads=api;
})(globalThis);
