// Role-based persistent technique progression. Separate from character XP,
// gear requirements and personal skill charge; no extra reward or economy.
import {PARTY_EQUIPMENT} from './party.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),validObject=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const ids=['cael','iona','taran'],names={cael:'Cael',iona:'Iona',taran:'Taran'};
export const MASTERY_MAX_MARKS=230;
export const MASTERY_THRESHOLDS=Object.freeze([0,4,9,16,24,40,65,95,130,175,230]);
export const MASTERY_QUEST='honed-technique';
const EARLY_MARKS=24,earlyThresholds=MASTERY_THRESHOLDS.slice(0,5);
const futureRegion=(s,b)=>Number(b?.huntChapter||b?.futureChapter||(/^ch(\d+)_/.exec(s.map)?.[1]||0))>=8;
const markLimit=(s,b)=>futureRegion(s,b)?MASTERY_MAX_MARKS:EARLY_MARKS;
const blank=()=>({version:1,introduced:false,training:0,roles:{}});
const ident=/^[A-Za-z][A-Za-z0-9_-]{0,63}$/;
const validKey=k=>typeof k==='string'&&k.length<=195&&k.split('|').length===3&&k.split('|').every(p=>ident.test(p));
const validRole=r=>validObject(r)&&Object.keys(r).every(k=>k==='earned')&&Array.isArray(r.earned)&&r.earned.length<=MASTERY_MAX_MARKS&&new Set(r.earned).size===r.earned.length&&r.earned.every(validKey);
const validEvidence=e=>validObject(e)&&e.version===1&&validKey(e.key)&&validObject(e.roles)&&Object.entries(e.roles).every(([id,weapon])=>ids.includes(id)&&typeof weapon==='string'&&own(PARTY_EQUIPMENT,weapon)&&PARTY_EQUIPMENT[weapon]?.slot==='weapon'&&(!(PARTY_EQUIPMENT[weapon].role||PARTY_EQUIPMENT[weapon].wearer)||(PARTY_EQUIPMENT[weapon].role||PARTY_EQUIPMENT[weapon].wearer)===id))&&(!own(e,'claimed')||e.claimed===true);
export function masteryValid(s){
 if(!s)return false;
 const m=s.mastery;
 if(m!==undefined){if(!validObject(m)||m.version!==1||typeof m.introduced!=='boolean'||!Number.isInteger(m.training)||m.training<0||m.training>3||m.training>0&&!m.introduced||!validObject(m.roles)||!Object.entries(m.roles).every(([id,r])=>ids.includes(id)&&validRole(r)))return false;}
 if(s.battle?.masteryEvidence!==undefined&&!validEvidence(s.battle.masteryEvidence))return false;
 return true;
}
function ensure(s){if(!masteryValid(s))return null;return s.mastery??=blank();}
const normalize=id=>id==='Cael Venn'?'cael':String(id||'').toLowerCase();
const present=(s,id)=>s?.party?.includes(id==='cael'?'Cael Venn':id==='iona'?'Iona':'Taran');
export function masteryInfo(s,id='cael'){
 id=normalize(id);if(!ids.includes(id))return null;
 const m=masteryValid(s)?s.mastery:undefined,marks=m?.roles?.[id]?.earned?.length||0,trained=m?.training===3&&present(s,id),thresholds=marks>EARLY_MARKS||s.story?.chapter8?.stage?MASTERY_THRESHOLDS:earlyThresholds,rank=trained?thresholds.reduce((n,v)=>n+Number(marks>=v),0):0;
 return Object.freeze({id,name:names[id],technique:'Honed Technique',introduced:!!m?.introduced,training:m?.training||0,trained:!!trained,marks,rank,bonus:rank,nextMarks:rank>=thresholds.length?null:trained?thresholds[rank]:0,maxMarks:thresholds.at(-1)});
}
export const masteryBonus=(s,id)=>masteryInfo(s,id)?.bonus||0;
function eligibleWeapon(s,id){
 if(!present(s,id))return null;
 const member=id==='cael'?s:s.members?.[id],weapon=member?.equipment?.weapon,meta=own(PARTY_EQUIPMENT,weapon)?PARTY_EQUIPMENT[weapon]:null;
 if(!meta||meta.slot!=='weapon'||!Number.isSafeInteger(member.inventory?.[weapon])||member.inventory[weapon]<1)return null;
 const wearer=meta.role||meta.wearer;if(wearer&&wearer!==id)return null;
 return weapon;
}
function encounterKey(s,b){
 // A fixed canonical encounter identity, not RNG/turn/HP/currency or a freely
 // generated per-fight counter. Same enemy family and map cannot farm marks.
 const map=s?.map,region=b?.region||'prologue',enemy=b?.enemyId||(region==='prologue'?'river-shade':null);
 return [region,map,enemy].every(p=>typeof p==='string'&&ident.test(p))?[region,map,enemy].join('|'):null;
}
function confirmedDamage(b,id,action,damage){
 const e=b?.combat?.lastEvents?.find(x=>x.type==='player'&&x.actor===id&&x.action===action);
 return !!e&&Number.isSafeInteger(damage)&&damage>0&&e.damage===damage&&e.turn===b.turn&&(!e.hits||e.hits.some(h=>h.damage>0));
}
// Called only after the engine accepted the turn and produced a native player
// event with actual damage. Guard, counter, food, team, magic and recoil cannot
// train a weapon. One qualifying role mark at most, only if that fight is won.
export function recordMasteryAction(s,b,id,action,damage){
 id=normalize(id);if(!masteryValid(s)||!b||!ids.includes(id)||!['strike','special'].includes(action)||!confirmedDamage(b,id,action,damage))return false;
 const weapon=eligibleWeapon(s,id),key=encounterKey(s,b);if(!weapon||!key)return false;
 const prior=s.mastery?.roles?.[id]?.earned||[];if(prior.length>=markLimit(s,b)||prior.includes(key))return false;
 if(b.masteryEvidence!==undefined&&!validEvidence(b.masteryEvidence))return false;
 const evidence=b.masteryEvidence??={version:1,key,roles:{}};
 if(evidence.claimed||evidence.key!==key||own(evidence.roles,id))return false;
 evidence.roles[id]=weapon;return true;
}
// Award only after actual victory. Idempotent for the battle object and after
// JSON reload; keys remain separate from the equipment in any inventory.
export function recordMastery(s,b){
 if(!masteryValid(s)||!b||b.hp!==0||!b.combat?.lastEvents?.some(e=>e.type==='victory')||!validEvidence(b.masteryEvidence))return [];
 const evidence=b.masteryEvidence;if(evidence.claimed||evidence.key!==encounterKey(s,b))return [];
 const m=ensure(s);if(!m)return [];evidence.claimed=true;const result=[];
 for(const id of ids){if(!own(evidence.roles,id)||!present(s,id))continue;
  const r=m.roles[id]??={earned:[]};if(r.earned.includes(evidence.key)||r.earned.length>=markLimit(s,b))continue;
  const before=masteryInfo(s,id);r.earned.push(evidence.key);const after=masteryInfo(s,id);result.push({id,name:names[id],marks:after.marks,rank:after.rank,rankUp:after.rank>before.rank});
 }return result;
}

// Teaching and optional practice quest uses three real reachable contacts,
// no fictitious material/currency grant and never gates story movement.
export const MASTERY_CONTACTS=Object.freeze({
 masteryTrainer:Object.freeze({map:'town',x:24,y:20}),
 masteryMentor:Object.freeze({map:'briarworkshop',x:10,y:4}),
 masteryPractice:Object.freeze({map:'briarworkshop',x:11,y:7})
});
const d=(speaker,portrait,lines,options)=>({speaker,portrait,lines,...(options?{options}:{})});
const opt=(id,label)=>({id,label});
export const MASTERY_DIALOGS=Object.freeze({
 masteryIntroduction:d('Trainer Hessa','lysa',['A sound weapon is only half of the craft. How you use it matters too.','Win real fights with an honest strike or your own special technique. Different foes in different places teach you more than repeating the same one.','When your journey reaches Briarwatch, find the practice mentor beside Orren’s workshop. A learned technique remains yours even when you replace your equipment.']),
 masteryIntroRepeat:d('Trainer Hessa','lysa',['Work with your own weapon and let real victories teach you. The mentor at Briarwatch will show you how to refine your technique.']),
 masteryOffer:d('Practice mentor','steward',['Hessa taught you that a weapon is a tool. The next lesson is balance, timing and reading an opening.','Try the practice frame beside the bench. Cael’s blade, Iona’s lantern and Taran’s pole each carry their own technique. This lesson costs nothing.'],[opt('practice','Learn the technique'),opt('later','Another time')]),
 masteryPracticeWait:d('Practice frame',null,['A balanced frame for weapon practice. Speak to the mentor first.']),
 masteryPracticeStep:d('Practice frame',null,['Cael checks the blade’s balance. Iona aligns the lantern lens. Taran measures the pole’s reach.','A steady stance, a measured strike, and one clear opening. The frame records neither strength nor speed; only control.','The practice is complete. Return to the mentor.']),
 masteryPracticeDone:d('Practice frame',null,['The worn practice marks remind you to let your own technique guide each weapon.']),
 masteryMentorWait:d('Practice mentor','steward',['Try the marked practice frame beside the bench before we finish the lesson.']),
 masteryGraduation:d('Practice mentor','steward',['You have learned Honed Technique. It strengthens each crew member’s own charged special, not their basic attacks.','The first refinement is yours. Further ranks come from distinct earned victories with your weapon; you never need to grind an old fight. Your technique remains even when equipment changes.'],[opt('confirm','Complete training'),opt('later','Leave for now')]),
 masteryGraduated:d('Practice mentor','steward',['A better weapon may change your rhythm, but it cannot take away the skill you earned. Check each party member’s Skills to see their Honed Technique progress.']),
 masteryLocked:d('Practice mentor','steward',['Come back once you have reached Briarwatch on your journey.'])
});
const arrived=s=>!!s.story?.chapter3?.stage;
const adjacent=(s,p)=>s.map===p.map&&Math.abs(s.hero.x-p.x)+Math.abs(s.hero.y-p.y)<=1;
const begin=(s,id)=>{s.dialog={id,line:0};s.event='Conversation';return true;};
export function masteryInteraction(s,id){
 if(!own(MASTERY_CONTACTS,id))return null;
 if(!masteryValid(s)||s.dialog||s.menu||s.battle||s.victoryReceipt||!adjacent(s,MASTERY_CONTACTS[id]))return false;
 const training=s.mastery?.training||0;
 if(id==='masteryTrainer')return begin(s,s.mastery?.introduced?'masteryIntroRepeat':'masteryIntroduction');
 if(!arrived(s))return begin(s,'masteryLocked');
 if(id==='masteryPractice')return begin(s,training===1?'masteryPracticeStep':training>=2?'masteryPracticeDone':'masteryPracticeWait');
 return begin(s,training===3?'masteryGraduated':training===2?'masteryGraduation':training===1?'masteryMentorWait':'masteryOffer');
}
export function masteryFinish(s,d,choice,id){
 if(!own(MASTERY_DIALOGS,id))return false;
 if(!masteryValid(s)||s.battle||s.victoryReceipt)return true;
 const at=key=>adjacent(s,MASTERY_CONTACTS[key]),stage=s.mastery?.training||0;
 if(id==='masteryIntroduction'&&at('masteryTrainer')){const m=ensure(s);m.introduced=true;s.event='Weapon mastery introduced. Skills records your progress.';return true;}
 if(!arrived(s))return true;
 if(id==='masteryOffer'&&choice==='practice'&&stage===0&&at('masteryMentor')){const m=ensure(s);m.introduced=true;m.training=1;s.event='Honed Technique · Inspect the practice frame.';return true;}
 if(id==='masteryPracticeStep'&&stage===1&&at('masteryPractice')){ensure(s).training=2;s.event='Honed Technique · Return to the mentor.';return true;}
 if(id==='masteryGraduation'&&choice==='confirm'&&stage===2&&at('masteryMentor')){ensure(s).training=3;s.event='Honed Technique learned. Each crew member now has a permanent special refinement.';return true;}
 return true;
}
export function masteryJournal(s){
 const stage=s.mastery?.training||0,visited=new Set([...(s.story?.visited||[]),s.map]);
 if(!stage&&(!arrived(s)||!visited.has('briarworkshop')))return [];
 return [{id:MASTERY_QUEST,title:'Honed Technique',region:'Briarwatch',status:stage===3?'completed':stage?'active':'available',objective:stage===3?'The crew learned a lasting weapon technique.':stage===2?'Return to the practice mentor.':stage===1?'Inspect the marked practice frame.':'Meet the practice mentor in Orren’s workshop.',where:'Orren’s Workshop',step:Math.min(stage,3),total:3,reward:'Permanent refinement to each crew member’s charged special.'}];
}
export function masteryQuestTargets(s,id){if(id!==MASTERY_QUEST)return [];const stage=s.mastery?.training||0;if(stage===3)return [];return [{map:'briarworkshop',id:stage===1?'masteryPractice':'masteryMentor'}];}

// Install only new native contacts; re-running is safe and doesn't duplicate.
// The exact coordinates are independent of campaign route or shop contacts.
export function installMasteryMaps(maps){
 const occupied=(m,x,y)=>[...(m.walls||[]),...(m.objects||[]).filter(o=>!o.passable)].some(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h)||[...(m.npcs||[]),...(m.inspect||[]),...(m.portals||[])].some(r=>r.x===x&&r.y===y);
 const addNPC=(id,p,palette,name)=>{const m=maps[p.map];if(!m)throw Error('Missing mastery map '+p.map);if(m.npcs.some(n=>n.id===id))return;if(occupied(m,p.x,p.y))throw Error('Mastery contact overlaps occupied tile '+id);m.npcs.push({id,x:p.x,y:p.y,palette,name,patrol:[]});};
 addNPC('masteryTrainer',MASTERY_CONTACTS.masteryTrainer,'lysa','Trainer Hessa');
 addNPC('masteryMentor',MASTERY_CONTACTS.masteryMentor,'steward','Practice mentor');
 const p=MASTERY_CONTACTS.masteryPractice,m=maps[p.map];
 if(!m.inspect.some(n=>n.id==='masteryPractice')){
  // Uses the same native rendered hand-tool workbench as the workshop but
  // remains a distinct feature, physically reachable and not the forge menu.
  const r={x:p.x-2,y:p.y,w:3,h:1,kind:'workbench',name:'Marked practice frame'};
  for(let x=r.x;x<r.x+r.w;x++)if(occupied(m,x,r.y))throw Error('Mastery practice frame overlaps occupied tile');
  m.objects.push(r);m.inspect.push({id:'masteryPractice',x:p.x,y:p.y,label:'Marked practice frame'});
 }
 return maps;
}
