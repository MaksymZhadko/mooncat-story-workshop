/* ATLAS 7 browser core 3.0. No network, model, random adjudication or hidden state. */
(function(root){
'use strict';
const VERSION=3;
const auxiliary=['Divine','Spirit','Ambient','Demonic','Psychic','Bloodline','Arcane'];
const resources=['qi','mana',...auxiliary.map(s=>s.toLowerCase())];
const disciplines=['Martial','Spirit','Talisman','Array','Necromancy','Aura','Combat','Healing','Divine','Other'];
const triggerTypes=['Talent','Passive skill','Active skill','Activity skill','Trait','Bloodline','Title','Class evolution','Resistance','Enlightenment','Bond evolution','Quest','Technique discovery','Craft unlock','Realm breakthrough'];
const skillDefaults={Strike:[6,3,5],Ward:[5,3,4],Fury:[8,4,6],Remedy:[7,3,5]};
const Engine=typeof module!=='undefined'&&module.exports?require('./engine.js'):root.AtlasEngine;
const ID=/^(CMP|BRN|SCN|EVT|MSG|MEM|SAV|BLD)\d{6,}$/;
function fail(message){throw new Error(message);}
function finite(value,label,min=0,max=1e12){if(typeof value!=='number'||!Number.isFinite(value)||value<min||value>max)fail(label+' is invalid');return value;}
function text(value,label,max=20000){if(typeof value!=='string'||value.length>max)fail(label+' is invalid');return value;}
function ident(prefix){const bytes=new Uint32Array(2);root.crypto.getRandomValues(bytes);return prefix+Array.from(bytes,n=>String(n).padStart(10,'0')).join('');}
function blank(){return {schema:'atlas-studio',version:VERSION,revision:0,selected:null,campaigns:[]};}
function createCampaign(input){
 const title=text(input.title,'Title',120).trim();if(!title)fail('A story title is required');
 const age=input.age===null?null:finite(input.age,'Current age',0,1000000);
 return {id:ident('CMP'),title,genre:text(input.genre||'Fantasy','Genre',80),character:{name:text(input.name||'','Character name',100),age},world:text(input.world||'','World setup'),source:'Player-authored new setup. No recovered history.',activeBranch:null,boundaries:{mature:false,romance:false,oppression:false},branches:[]};
}
function createBranch(label,parent){
 const b={id:ident('BRN'),label:text(label||'Main timeline','Branch label',100),parent:parent?parent.id:null,revision:0,scene:ident('SCN'),pools:{qi:null,mana:null},messages:[],memories:[],events:[],usedBuilds:[],notes:'',created:new Date().toISOString()};
 if(parent){for(const k of ['pools','messages','memories','events','usedBuilds','notes'])b[k]=structuredClone(parent[k]);if(parent.author)b.author=structuredClone(parent.author);if(parent.wikiPins)b.wikiPins=structuredClone(parent.wikiPins);if(parent.social)b.social=structuredClone(parent.social);if(parent.sandboxes)b.sandboxes=structuredClone(parent.sandboxes);if(parent.vesselPreset)b.vesselPreset=structuredClone(parent.vesselPreset);if(parent.heroCard)b.heroCard=parent.heroCard;if(parent.codex)b.codex=structuredClone(parent.codex);if(parent.game)b.game=structuredClone(parent.game);b.sourceRevision=parent.revision;}
 return b;
}
const socialKeys={
 traits:['empathy','sociability','vigilance','composure','curiosity','assertiveness'],
 emotions:['joy','hope','interest','fear','anger','sadness','shame','jealousy','gratitude','surprise'],
 needs:['stress','energy','belonging'],
 bonds:['trust','respect','friendship','familiarity','resentment','rivalry','debt']
};
function validateSocial(b){
 const s=b.social,g=b.game,ids=new Set(),links=new Set(),pairs=new Set(),promises=new Set();
 if(!g||s?.version!==1||s.through!==g.turn)fail('Social clock does not match the timeline');
 for(const [key,max] of [['people',250],['ties',5000],['promises',2000],['history',1000]]){
  if(!Array.isArray(s[key])||s[key].length>max)fail('Social limit for '+key+' is '+max);
 }
 const integer=(n,max=100)=>{if(!Number.isSafeInteger(n)||n<0||n>max)fail('Invalid social value')};
 const fields=(x,keys)=>{for(const k of keys)integer(x?.[k])};
 for(const p of s.people){
  if(!p||typeof p.id!=='string'||!/^NPC[0-9]{6,70}$/.test(p.id)||ids.has(p.id)||!text(p.name,'NPC name',100).trim())fail('Invalid NPC or duplicate ID');
  ids.add(p.id);
  for(const k of ['role','goal','voice','place','boundary'])text(p[k],'NPC '+k,['goal','voice','boundary'].includes(k)?300:100);
  if(!['Open','Needs space','No contact'].includes(p.contact))fail('Invalid contact rule');
  integer(p.start,23);integer(p.end,23);
  if(p.actor!==''&&(links.has(p.actor)||p.actor===b.heroCard||!b.codex?.some(r=>r.kind==='actor'&&r.id===p.actor&&!r.source.startsWith('Player-reviewed story builder'))))fail('Select a unique NPC actor from this timeline');
  if(p.actor)links.add(p.actor);
  if(p.faction!==0&&!g.factions.some(f=>f.id===p.faction))fail('Select a faction from this timeline');
  fields(p.traits,socialKeys.traits);fields(p.base,socialKeys.emotions);fields(p.mood,socialKeys.emotions);fields(p.needs,socialKeys.needs);
 }
 const pair=(x)=>ids.has(x.from)&&(x.to==='player'||ids.has(x.to))&&x.from!==x.to;
 for(const x of s.ties){
  if(!x||!pair(x)||pairs.has(x.from+'/'+x.to)||!text(x.label,'Bond label',70).trim())fail('Invalid or duplicate relationship');
  pairs.add(x.from+'/'+x.to);integer(x.day,Math.floor(g.minute/1440));integer(x.count,1e9);fields(x,socialKeys.bonds);
 }
 for(const id of ids)if(!pairs.has(id+'/player'))fail('Missing NPC perspective');
 const events=new Map(b.events.map(e=>[e.id,e]));
 for(const x of s.promises){
  const first=events.get(x?.id),last=events.get(x?.result);
  if(!ids.has(x?.who)||promises.has(x.id)||first?.engine?.action?.type!=='social'||first.engine.action.who!==x.who||!text(x.text,'Promise',160).trim())fail('Invalid promise source');
  integer(x.due,1e12);
  if(!['Pending','Kept','Broken','Missed'].includes(x.status)||(x.status==='Pending'?(x.result!==''||x.due<g.minute):(!last?.engine||last.engine.turn<=first.engine.turn)))fail('Invalid promise settlement');
  promises.add(x.id);
 }
 let prior=-1;
 for(const h of s.history){
  if(!h||!pair(h)||!pairs.has(h.from+'/'+h.to)||h.turn<=prior||events.get(h.event)?.engine?.turn!==h.turn||typeof h.engaged!=='boolean')fail('Invalid social history');
  prior=h.turn;integer(h.turn,g.turn);integer(h.minute,g.minute);integer(h.openness);integer(h.impact,200);
  text(h.scene,'Social situation',80);text(h.cue,'Reaction',800);
  for(const k of [...socialKeys.emotions,...socialKeys.needs,...socialKeys.bonds,'standing'])integer(Math.abs(finite(h.delta?.[k],k,-100,100)));
 }
}
function validateState(s){
 if(!s||s.schema!=='atlas-studio'||s.version!==VERSION||!Array.isArray(s.campaigns)||s.campaigns.length>100)fail('Unsupported backup. Import an ATLAS Studio v3 backup; older saves need reconciliation.');
 finite(s.revision,'Storage revision',0,1e9);
 if(!Number.isInteger(s.revision))fail('Storage revision must be an integer');
 const campaignIds=new Set();
 for(const c of s.campaigns){
  if(!c||!/^CMP\d{6,}$/.test(c.id)||campaignIds.has(c.id))fail('Invalid or duplicate campaign ID');campaignIds.add(c.id);
  if(c.reference!==undefined)text(c.reference,'Book reference',100);
  text(c.title,'Story title',120);text(c.genre,'Genre',80);text(c.world,'World setup');text(c.source,'Source',2000);text(c.character?.name,'Character name',100);if(c.character.age!==null)finite(c.character.age,'Age',0,1e6);
  if(!c.boundaries||['mature','romance','oppression'].some(k=>typeof c.boundaries[k]!=='boolean'))fail('Invalid boundaries');
  if(!Array.isArray(c.branches)||!c.branches.length||c.branches.length>100)fail('Invalid branches');
  const ids=new Set();
  for(const b of c.branches){
   if(!/^BRN\d{6,}$/.test(b.id)||ids.has(b.id))fail('Invalid or duplicate branch ID');ids.add(b.id);text(b.label,'Branch label',100);text(b.notes,'User notes');finite(b.revision,'Branch revision',0,1e9);if(!Number.isInteger(b.revision))fail('Branch revision must be an integer');
   if(!/^SCN\d{6,}$/.test(b.scene))fail('Invalid scene ID');
   for(const k of resources){
    if(k!=='qi'&&k!=='mana'&&b.pools?.[k]===undefined)continue;
    if(b.pools?.[k]!==null)finite(b.pools?.[k],k+' pool');
   }
   if(!Array.isArray(b.usedBuilds)||b.usedBuilds.some(x=>typeof x!=='string'||!/^BLD\d{6,}$/.test(x))||new Set(b.usedBuilds).size!==b.usedBuilds.length)fail('Invalid build ledger');
   if(b.author!==undefined)(typeof module!=='undefined'&&module.exports?require('./desk.js'):root.AtlasDesk).validate(b.author);
   if(b.publication!==undefined)(typeof module!=='undefined'&&module.exports?require('./publish.js'):root.AtlasPublish).validate(b.publication);
   if(b.game!==undefined){
    Engine.validate(b.game);
    for(const skill of b.game.skills)if(skill.rule!==undefined)validateSkillRule(skill.rule);
   }
   if(b.sandboxes!==undefined){
    if(!Array.isArray(b.sandboxes)||b.sandboxes.length>250)fail('Invalid pool presets');
    const codes=new Set();
    for(const saved of b.sandboxes){
     if(!saved||typeof saved.code!=='string'||!/^[A-Za-z0-9_-]{1,32}$/.test(saved.code)||codes.has(saved.code))fail('Invalid pool preset');
     codes.add(saved.code);
     for(const k of resources){
      const pool=saved.pools?.[k];
      if(!text(pool?.unit,'Unit',160).trim())fail('Missing unit');
      for(const n of ['rate','opening','capacity','reserve','recovery','request']){
       if(pool[n]===''&&['rate','opening','capacity'].includes(n))continue;
       finite(pool[n],n,n==='rate'?1e-9:0,n==='rate'?1e9:1e12);
      }
      if(pool.unit==='EU'&&pool.rate!==1)fail('EU must stay at 1 to 1');
     }
    }
   }
   if(b.vesselPreset!==undefined)vesselLoad(b.vesselPreset);
   if(b.heroCard!==undefined&&(!Array.isArray(b.codex)||!b.codex.some(r=>r?.id===b.heroCard&&r.kind==='actor')))fail('Missing protagonist card');
   if(b.codex!==undefined){
    const ids=new Set();
    if(!Array.isArray(b.codex)||b.codex.length>500)fail('Limit the world codex to 500 entries per timeline');
    for(const r of b.codex){
     if(!r||typeof r.id!=='string'||!/^(ACT|FCT)\d{6,70}$/.test(r.id)||ids.has(r.id)||!['actor','beast','monster','dice','herb','ailment','device','realm','myth'].includes(r.kind))fail('Invalid world record');
     ids.add(r.id);
     if(!text(r.title,'Record name',100).trim()||!text(r.source,'Record origin',500).trim())fail('Missing world record title or source');
     text(r.at,'Record time',60);
     if(r.auto!==undefined&&typeof r.auto!=='boolean')fail('Invalid world template marker');
     if(r.live!==undefined){
      const l=r.live;
      if(!l||!b.game||!Number.isSafeInteger(l.turn)||l.turn<0||l.turn>b.game.turn||!Number.isSafeInteger(l.minute)||l.minute<0||l.minute>b.game.minute)fail('Invalid world clock');
      text(l.status,'World status',120);text(l.summary,'World summary',500);
      if(l.stats?.item!==undefined&&!b.game.items.some(x=>x.id===l.stats.item))fail('Invalid world inventory link');
      if(l.stats?.food!==undefined&&l.stats.food!==0&&!b.game.items.some(x=>x.id===l.stats.food))fail('Invalid ration link');
     }
     for(const fields of [r.inputs,r.value,...(r.live?[r.live.stats,r.live.factors]:[])]){
      if(!fields||typeof fields!=='object'||Array.isArray(fields)||Object.keys(fields).length>64)fail('Invalid world fields');
      for(const [key,v] of Object.entries(fields)){
       if(!/^[a-zA-Z][a-zA-Z0-9]{0,45}$/.test(key)||['constructor','prototype'].includes(key))fail('Invalid world field');
       if(r.live&&(fields===r.live.factors||fields===r.live.stats)&&typeof v!=='number'&&!(fields===r.live.stats&&key==='stage'))fail('Invalid live world value');
       if(typeof v==='number')finite(v,'World value',-1e18,1e18);else text(v,'World value',1200);
      }
     }
    }
   }
   const scoped=new Set(),priorMemories=new Set();
   for(const key of ['messages','memories','events']){
    if(!Array.isArray(b[key])||b[key].length>10000)fail('Invalid '+key);
    for(const r of b[key]){
     if(!r||typeof r!=='object'||!ID.test(r.id)||scoped.has(r.id))fail('Invalid or duplicate record ID');scoped.add(r.id);
     text(r.text,'Record text');text(r.source||'','Record source',10000);
     if(!['attempt','proposed','confirmed','unknown','disputed','note'].includes(r.status))fail('Invalid record status');
     if(key==='messages'&&!['player','gm','ooc'].includes(r.role))fail('Invalid message role');
     if(key==='events'&&r.cast!==undefined)validateCast(r);
     if(key==='events'&&r.world!==undefined){
      const w=r.world;
      if(!w||w.version!==1||w.turn!==r.engine?.turn||!Number.isSafeInteger(w.turn)||!Array.isArray(w.changes)||w.changes.length>500||!Number.isInteger(w.checked)||w.checked<w.changes.length||w.checked>500)fail('Invalid world receipt');
      for(const x of w.changes){
       if(!x||!/^(ACT|FCT)[0-9]{6,70}$/.test(x.id))fail('Invalid world change');
       text(x.title,'World title',100);text(x.kind,'World type',20);text(x.detail,'World change',800);
      }
     }
     if(key==='memories'){
      if(r.replaces!==undefined&&(!priorMemories.has(r.replaces)||r.status!=='confirmed'||!r.source?.trim()))fail('Invalid correction reference');
      priorMemories.add(r.id);
     }
     if(key==='memories'&&!['Long-term','Recent','Relationships','Goals'].includes(r.kind))fail('Invalid memory category');
    }
   }
   if(b.wikiPins!==undefined){
    if(!Array.isArray(b.wikiPins)||b.wikiPins.length>500)fail('Keep up to 500 Wiki scenarios per timeline');
    const pins=new Set();
    for(const x of b.wikiPins){
     if(!x||typeof x.id!=='string'||!/^[a-z]{3,20}-[0-9]{2}$/.test(x.id)||!Number.isInteger(x.setting)||x.setting<0||x.setting>9||pins.has(x.id+'/'+x.setting))fail('Invalid or duplicate Wiki scenario');
     pins.add(x.id+'/'+x.setting);text(x.note,'Wiki note',500);
     if(!x.values||typeof x.values!=='object'||Array.isArray(x.values)||Object.keys(x.values).length>32)fail('Invalid Wiki inputs');
     for(const [key,n] of Object.entries(x.values)){
      if(!/^[a-zA-Z]{1,36}$/.test(key)||['constructor','prototype'].includes(key))fail('Invalid Wiki field');
      finite(n,'Wiki parameter',-1e9,1e9);
     }
    }
   }
   if(b.social!==undefined)validateSocial(b);
  }
  if(!ids.has(c.activeBranch))fail('Active branch not found');
 }
 if(s.selected!==null&&!campaignIds.has(s.selected))fail('Selected campaign not found');
 return s;
}
function parseBackup(raw){
 if(typeof raw!=='string'||raw.length>12e6)fail('Backup is too large');
 const s=JSON.parse(raw,(key,value)=>{if(['__proto__','constructor','prototype'].includes(key))fail('Unsafe JSON key');return value;});
 return validateState(s);
}
// All load values are fictional scenario inputs. Check linked builds again on use and import.
function vesselLoad(d){
 if(!d||typeof d!=='object'||Object.keys(d).length!==14)fail('Invalid vessel profile');
 for(const k of ['lineage','vessel'])if(!text(d[k],k,100).trim())fail('Name the species and vessel');
 finite(d.frame,'Frame',.25,4);
 for(const k of ['affinity','adaptation','stress','integrity','link'])finite(d[k],k,0,1);
 finite(d.channels,'Channels',1,100);if(!Number.isInteger(d.channels))fail('Use whole channels');
 finite(d.perChannel,'EU per channel',.001,1e6);
 finite(d.capacity,'Rated capacity',.001,1e9);
 for(const k of ['occupied','reserve','request'])finite(d[k],k,0,1e9);
 const potential=d.channels*d.perChannel*d.frame;
 const attuned=potential*d.affinity*d.adaptation;
 const supported=attuned*(1-d.stress);
 const intact=d.capacity*d.integrity,matched=intact*d.link;
 const limit=Math.min(matched,supported),held=d.occupied+d.reserve;
 const free=Math.max(0,limit-held),total=held+d.request;
 const deficit=Math.max(0,total-limit),spare=Math.max(0,limit-total),ratio=limit?total/limit:0;
 const status=!limit?'Unavailable':deficit>1e-9?'Overload':ratio>=.9?'Near limit':'Ready';
 return {potential,attuned,supported,intact,matched,limit,held,free,total,deficit,spare,ratio,status};
}
function construction(x){
 const qi=finite(x.qi,'Qi allocation'),mana=finite(x.mana,'Mana allocation'),capacity=finite(x.capacity,'Vessel capacity',0.000001);
 const aux=finite(x.aux===undefined?0:x.aux,'Auxiliary allocation');
 if(aux&&!auxiliary.includes(x.auxSource))fail('Choose a valid auxiliary source');
 const mixed=[qi,mana,aux].filter(v=>v>0).length>1;
 const input=qi+mana+aux;if(input<=0)fail('Allocate energy from at least one source');if(input>capacity+1e-9)fail('Vessel capacity exceeded');
 for(const k of ['vessel','element','form','destination','method','mode'])if(!text(x[k],k,100).trim())fail(k+' is required');
 if(!['Cast','Aura'].includes(x.mode))fail('Unknown manifestation mode');
 if(x.vesselPreset!==undefined){
  const d=x.vesselPreset,r=vesselLoad(d);
  if(x.vessel!==d.vessel||Math.abs(input-d.request)>1e-9||Math.abs(capacity-r.free)>1e-9||r.deficit>1e-9||!r.free)fail('Species or vessel load changed. Review capacity.');
 }
 const stages=[];
 let amount=input,efficiency=1;
 for(const [k,name] of [['control','Control'],['formEfficiency','Form'],['elementEfficiency','Element'],['methodEfficiency','Method'],['mixEfficiency','Mix'],['destinationEfficiency','Delivery']]){
  const skipped=(k==='elementEfficiency'&&x.element==='None')||(k==='mixEfficiency'&&!mixed);
  const factor=finite(x[k],k,0,1),retain=skipped?1:factor;
  const before=amount;
  efficiency*=retain;amount=input*efficiency;
  stages.push({key:k,name,skipped,retain,amount,loss:before-amount});
 }
 const delivered=amount,turns=finite(x.turns,'Duration',0,1e6),rate=finite(x.upkeep,'Upkeep',0,1e9);
 const upkeep=x.mode==='Aura'?turns*rate:0;
 if(upkeep>delivered+1e-9)fail('Aura upkeep exceeds delivery by '+Number((upkeep-delivered).toFixed(4))+' EU');
 const effect=Math.max(0,delivered-upkeep);
 let allocated=0;
 if(x.effects!==undefined){
  if(!Array.isArray(x.effects)||x.effects.length>disciplines.length)fail('Invalid effect split');
  const used=new Set();
  for(const e of x.effects){
   if(!disciplines.includes(e.kind)||used.has(e.kind))fail('Invalid or duplicate effect');
   used.add(e.kind);allocated+=finite(e.eu,e.kind+' demand');
  }
 }
 if(allocated>effect+1e-9)fail('Effects exceed the available budget by '+Number((allocated-effect).toFixed(4))+' EU');
 return {input,delivered,loss:input-delivered,upkeep,effect,efficiency,mixed,stages,allocated,
  unassigned:Math.max(0,effect-allocated),maxTicks:x.mode==='Aura'&&rate?Math.floor((delivered+1e-9)/rate):null};
}
function budget(queue,pools,used=[]){
 if(!Array.isArray(queue)||queue.length===0||queue.length>100)fail('Add 1 to 100 constructions');
 const available={...pools},demand={qi:0,mana:0};let allocated=0;
 const seen=new Set(),vessels=new Map();let qi=0,mana=0,delivered=0,loss=0,upkeep=0,effect=0;
 for(const x of queue){
  if(!/^BLD\d{6,}$/.test(x.id)||seen.has(x.id)||used.includes(x.id))fail('Duplicate or already committed construction');seen.add(x.id);
  const r=construction(x);
  if(x.aux){const key=x.auxSource.toLowerCase();demand[key]=(demand[key]||0)+x.aux}
  allocated+=r.allocated;
  qi+=x.qi;mana+=x.mana;delivered+=r.delivered;loss+=r.loss;upkeep+=r.upkeep;effect+=r.effect;
  const old=vessels.get(x.vessel)||{load:0,capacity:x.capacity};if(old.capacity!==x.capacity)fail('Use one capacity for each vessel ID');old.load+=r.input;vessels.set(x.vessel,old);
 }
 for(const [name,v] of vessels)if(v.load>v.capacity+1e-9)fail('Shared vessel '+name+' is overloaded');
 demand.qi=qi;demand.mana=mana;
 for(const [k,n] of Object.entries(demand)){
  if(!n&&pools[k]===null)continue;
  if(pools[k]===undefined||pools[k]===null)fail(k+' balance is unknown. Record the available EU first');
  if(n>finite(pools[k],'Available '+k)+1e-9)fail('Shared '+k+' budget exceeded by '+Number((n-pools[k]).toFixed(4))+' EU');
  available[k]=Math.max(0,pools[k]-n);
 }
 return {qi,mana,demand,delivered,loss,upkeep,effect,allocated,remaining:available};
}
function commitBudget(branch,queue,expectedRevision){
 if(branch.revision!==expectedRevision)fail('Branch revision changed. Review before committing');

 const r=budget(queue,branch.pools,branch.usedBuilds);
 branch.pools=r.remaining;branch.usedBuilds.push(...queue.map(x=>x.id));branch.revision++;
 branch.events.push({id:ident('EVT'),text:`Energy spent · ${Object.entries(r.demand).filter(([,v])=>v).map(([k,v])=>v+' '+k).join(' + ')} EU. Proposed effect budget ${Number(r.effect.toFixed(4))} EU.`,source:queue.map(x=>x.id).join(', '),status:'confirmed',at:new Date().toISOString(),allocations:structuredClone(queue)});
 return r;
}
function adultEligibility(x){
 const reasons=[];
 if(!x.enabled)reasons.push('Non-graphic romance is not enabled');
 for(const who of ['self','partner']){
  const p=x[who]||{};
  if(typeof p.age!=='number'||!Number.isFinite(p.age)||p.age<21)reasons.push(who+': current age must be known and 21+');
  if(p.adultPresenting!==true)reasons.push(who+': adult presentation not established');
  if(p.consent!==true||p.capable!==true||p.canStop!==true||p.free!==true)reasons.push(who+': free, ongoing, capable and revocable consent required');
 }
 return {eligible:reasons.length===0,reasons};
}
function trigger(x){
 const evidence=finite(x.evidence,'Evidence'),threshold=finite(x.threshold,'Threshold',0.000001);
 const source=typeof x.source==='string'&&x.source.trim().length>0;
 return {progress:Math.min(1,evidence/threshold),candidate:evidence>=threshold&&x.prerequisites===true&&source,approved:evidence>=threshold&&x.prerequisites===true&&source&&x.approved===true};
}
function xp(x){return finite(x.base,'Base XP')*finite(x.difficulty,'Difficulty',0,100)*finite(x.contribution,'Contribution',0,1);}
function rules(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).length>128)fail('Invalid rules matrix');
 let count=0;
 for(const [name,rows] of Object.entries(raw)){
  text(name,'Sheet name',80);if(!Array.isArray(rows)||rows.length>10000)fail('Invalid sheet');
  for(const row of rows){if(!Array.isArray(row)||row.length>150)fail('Invalid row');for(const cell of row){if(++count>150000||!cell||typeof cell!=='object')fail('Invalid cell');if(!['string','number','boolean'].includes(typeof cell.v)&&cell.v!==null)fail('Invalid cell value');if(typeof cell.v==='number')finite(cell.v,'Cell value',-1e100,1e100);if(typeof cell.v==='string'&&cell.v.length>20000)fail('Cell is too long');text(cell.f||'','Formula',20000);}}
 }
 return raw;
}
function validateCast(event){
 const v=event.cast;
 if(!v||v.version!==1||!Number.isSafeInteger(v.skill)||v.skill<1||v.track!=='skill-'+v.skill||
  event.engine?.type!=='cast'||event.status!=='confirmed'||event.award?.track!==v.track||event.award.event!==event.id||
  event.award.amount!==v.xp||v.victory+v.xp!==event.engine.xp||!triggerTypes.includes(v.kind)||typeof v.candidate!=='boolean')fail('Invalid skill event');
 text(v.name,'Skill name',100);
 for(const k of ['minute','ready','cooldown','rank','threshold','count','xp','victory','stamina'])if(!Number.isSafeInteger(v[k])||v[k]<0)fail('Invalid turn value');
 for(const k of ['cost','delivered','upkeep','effect','total','mastery','novelty'])finite(v[k],k,0,3e12);
 if(v.cooldown<1||v.ready!==v.minute+v.cooldown||v.stamina!==8||v.novelty>1||v.mastery>1||v.xp>100000||v.victory>100)fail('Invalid cast calculation');
 if(!Array.isArray(v.trace)||v.trace.length>60||v.trace.some(t=>!t||typeof t.sheet!=='string'||typeof t.cell!=='string'||!['string','number'].includes(typeof t.value)))fail('Invalid calculation history');
 if(!Array.isArray(event.allocations)||event.allocations.length!==Number(v.cost>0)||!v.before||!v.after||!v.demand)fail('Invalid cast ledger');
 const spend=Object.keys(v.demand);
 if(spend.length!==Object.keys(v.before).length||spend.length!==Object.keys(v.after).length)fail('Missing balances');
 let cost=0;
 for(const k of spend){
  if(!resources.includes(k))fail('Unknown resource');
  const old=finite(v.before[k],k),next=finite(v.after[k],k),n=finite(v.demand[k],k);
  if(Math.abs(Math.max(0,old-n)-next)>1e-9||n>old+1e-9)fail('Invalid EU charge');
  cost+=n;
 }
 if(Math.abs(cost-v.cost)>1e-9*Math.max(cost,1))fail('Incorrect EU total');
 if(v.cost>0)construction(event.allocations[0]);
}
// Versioned per-skill overrides are optional on earlier Studio saves.
function skillRule(effect,resource,source){
 const [base,cooldown,xp]=skillDefaults[effect]||[];
 return validateSkillRule({version:1,resource,eu:base,perRank:1,cooldown,base:xp,difficulty:1,contribution:1,
  novelty:1,decay:.1,required:100,triggerKind:'Technique discovery',threshold:3,source});
}
function validateSkillRule(r){
 if(!r||r.version!==1||!['stamina','build',...resources].includes(r.resource)||!triggerTypes.includes(r.triggerKind))fail('Invalid skill rules');
 if(!text(r.source,'Skill approval',500).trim())fail('Supply a skill approval or source');
 for(const [k,min,max] of [['eu',.000001,1e9],['perRank',0,1e8],['cooldown',1,525600],['base',0,100000],['difficulty',0,100],['threshold',1,10000],['required',1,1e9],['contribution',0,1],['novelty',0,1],['decay',0,1]])finite(r[k],k,min,max);
 for(const k of ['cooldown','threshold','required'])if(!Number.isSafeInteger(r[k]))fail('Use whole numbers for '+k);
 if(r.base*r.difficulty*r.contribution*r.novelty>100000)fail('The first award exceeds 100,000 XP');
 if(r.resource==='build'){
  const x=r.build,review=r.review;
  if(!x||typeof x!=='object'||!Number.isFinite(x.aux)||!review||['world','actor','prereq','verified'].some(k=>review[k]!==true))fail('Confirm access and technique evidence');
  const v=construction(x);
  if(v.mixed&&review.mix!==true)fail('Confirm mixing permission');
  if(x.mode==='Aura'&&!(x.upkeep>0&&Number.isInteger(x.turns)&&x.turns>0))fail('Check aura upkeep and duration');
  if(x.mode==='Cast'&&(x.upkeep!==0||x.turns!==0))fail('Cast cannot have aura upkeep');
  if(v.effect<=0)fail('No effect budget remains after losses and upkeep');
  if(x.aux===0&&!['None',...auxiliary].includes(x.auxSource))fail('Invalid auxiliary source');
 }else if(r.build!==undefined||r.review!==undefined)fail('Only a linked skill may contain a build');
 return r;
}
const api={socialKeys,validateSocial,vesselLoad,triggerTypes,skillDefaults,skillRule,validateSkillRule,VERSION,ID,auxiliary,resources,disciplines,blank,ident,createCampaign,createBranch,validateState,parseBackup,construction,budget,commitBudget,adultEligibility,trigger,xp,rules};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AtlasCore=api;
})(typeof globalThis!=='undefined'?globalThis:this);
