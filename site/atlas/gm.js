'use strict';
(function(root){
const moods='Calm|Polite|Joy|Laughter|Relief|Fondness|Thinking|Doubt|Suspicion|Contempt|Smug|Threat|Surprise|Fear|Terror|Worry|Blush|Shame|Sadness|Grief|Anguish|Fatigue|Pain|Resolve|Irritation|Anger|Fury'.split('|');
const wear='House|Training|Sect robe|Travel|Court silk|Clinic|Forge|Merchant|Festival|Rain cloak|Mourning|Winter fur|Scout|Council|Scholar|Temple|Riding|Ceremony|Guard|Battle|Recovery|Embassy|Night watch|Duel'.split('|');
const cues=['listening','public courtesy','good news','a joke lands','rescued','trusted company','examining clues','inconsistency','concealed evidence','breach of honor','a trap closes','issued warning','unexpected entrance','credible danger','overwhelming danger','uncertain safety','unwanted attention','public exposure','parting','bereavement','irreparable loss','spent stamina','fresh wound','decision made','repeated interruption','betrayal','violent provocation'];
const rules=[
['Book','Save title, premise, world laws, cast, opening and ending gates on the shelf first. Validate the current revision before preparing OOC fields.'],
['Identity','Lock role, name, age and gender on first move. Never swap the controlled character. Maintain a separate NPC record per ID and timeline.'],
['POV','Day · HH:MM · location. First person sensory detail. Give each speaker a separate line. One sound at its source. Never decide my reply.'],
['Evidence','Track who witnessed what, the source, motive, credibility, and who can gain from a lie. Testimony can conflict. No shared omniscience.'],
['Emotion','Update the visible expression of the speaker only. Prefer observed reaction over dialogue tone. A deliberate mask outranks hidden feeling. Hold the previous expression on ambiguity.'],
['Costume','Keep hair and garments across all expressions and cuts. Change only after a completed dressing action or a narrated transition with time, reason and access. Requests, plans, negation, mentions and location alone do nothing. Track damage separately.'],
['Art','Use the speaker, locked appearance, persistent clothing and visible expression. If the exact outfit is missing, use a matching study or text. Never swap clothes to obtain a face.'],
['Resolution','Check resources, distance, skill, opposition, injury and prior evidence. State risk before a contested action. Charge time and cost once. Failures leave consequences.'],
['Continuity','Save once per unique event. Record time, place, funds, HP, Qi, wounds, debts, witness flags, relationships, clothes, masks and unfinished threats. Resume from last confirmed event.'],
['End','Check irreversible death before success. Resolve only earned outcomes. Freeze a finished branch. Replay creates a separate record.']];
function step(old,e){
 const s={mood:0,look:-1,reason:'',...old};
 if(Number.isInteger(e.visible)&&moods[e.visible])s.mood=e.visible;
 if(Number.isInteger(e.look)&&wear[e.look]&&e.available===true&&e.reason?.trim()&&
 (e.action==='dressed'||(e.action==='transition'&&Number.isFinite(e.minutes)&&e.minutes>0))){
 s.look=e.look;s.reason=e.reason.trim();
 }
 return s;
}
const script=rules.map(r=>r.join(' — ')).join('\n');
function sheets(){
return {'GM Direction':[['Phase','Instruction'],...rules],
'GM Faces':[['Plate','Expression','Possible cue','Clothes'],...moods.map((m,i)=>[i+1,m,cues[i],'Keep current'])],
'GM Costume':[['Garment','Example opportunity','Required'],...wear.map((g,i)=>[g,['return home','sparring','initiation','departure','audience','rounds','hot work','market duty','lantern rite','storm','funeral','cold front','reconnaissance','vote','examination','prayer','mounted patrol','investiture','shift starts','mobilization','bandaging','delegation','night shift','formal challenge'][i],'Available + completed change or justified time jump'])],
'GM Checks':[['Check','Skill','Support','Penalty','Target','Roll d100','Chance %','Pass margin'],...['Ferry witness','Expose forgery','Break a ward','Sect bargain','Hide injury','Trail a courier','Stabilize Qi','Hold a gate'].map((x,i)=>{let n=i+2;return [x,50+i*3,10+i,5+i*2,45+i*4,50,'=MAX(5,MIN(95,50+B'+n+'+C'+n+'-D'+n+'-E'+n+'))','=G'+n+'-F'+n]})]};
}
root.MoonGM={moods,wear,rules,script,step,sheets};
})(typeof window==='undefined'?module.exports:window);
