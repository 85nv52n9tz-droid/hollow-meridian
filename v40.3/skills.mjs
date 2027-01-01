// Individual skill progression derives from the existing personal character level.
// No added save field, XP currency, permanent charge or character-stat reset.
import {buildSkillModifiers} from './progression-builds.mjs';
import {masteryInfo} from './equipment-mastery.mjs';
import {earnedLevel} from './party-levels.mjs';
const row=(specialName,specialTarget,specialBase,strike,roleAction,roleGain)=>Object.freeze({specialName,specialTarget,specialBase,strike,roleAction,roleGain,specialUnlock:2,specialCost:100});
export const SKILL_RULES=Object.freeze({
 cael:row('Dawn Cleave','One foe',8,35,'counter',50),
 iona:Object.freeze({...row('Lantern Rain','All foes',5,32,'ward',46),healName:'Heal All',healUnlock:3,healCost:100,healBase:12}),
 taran:row('Fault Line','All foes',6,34,'taranGuard',48)
});
export const SKILL_RANK_MAX=17,SKILL_RANK_STEP=3;
const idOf=id=>id==='Cael Venn'?'cael':String(id||'').toLowerCase();
const ORIGINAL_RANKS=10,LATE_RANK_STEP=10;
const rankAt=(level,unlock)=>level<unlock?0:level<unlock+(ORIGINAL_RANKS-1)*SKILL_RANK_STEP?1+Math.floor((level-unlock)/SKILL_RANK_STEP):Math.min(SKILL_RANK_MAX,ORIGINAL_RANKS+Math.floor((level-unlock-(ORIGINAL_RANKS-1)*SKILL_RANK_STEP)/LATE_RANK_STEP));
const nextAt=(rank,unlock)=>rank>=SKILL_RANK_MAX?null:rank<ORIGINAL_RANKS?unlock+rank*SKILL_RANK_STEP:unlock+(ORIGINAL_RANKS-1)*SKILL_RANK_STEP+(rank-ORIGINAL_RANKS+1)*LATE_RANK_STEP;
const healBonus=rank=>2*Math.max(0,Math.min(rank,ORIGINAL_RANKS)-1)+8*Math.max(0,rank-ORIGINAL_RANKS);
const clampCharge=x=>Number.isFinite(x)?Math.max(0,Math.min(100,Math.floor(x))):0;
export function skillInfo(s,id='cael'){
 const who=idOf(id),d=SKILL_RULES[who];if(!d)return null;
 const level=earnedLevel(s,who),rank=rankAt(level,d.specialUnlock),healRank=d.healUnlock?rankAt(level,d.healUnlock):0,charge=clampCharge(s?.battle?.combat?.gauges?.[who]??0),inBattle=!!s?.battle;
 const mastery=masteryInfo(s,who),build=buildSkillModifiers(s,who),baseSpecialPower=d.specialBase+Math.max(0,rank-1),specialPower=baseSpecialPower+mastery.bonus+build.special,healPower=d.healBase?d.healBase+healBonus(healRank)+build.heal:0;
 return Object.freeze({id:who,level,rank,specialRank:rank,healRank,specialName:d.specialName,specialTarget:d.specialTarget,specialUnlocked:rank>0,healUnlocked:healRank>0,healName:d.healName||null,specialUnlock:d.specialUnlock,healUnlock:d.healUnlock||null,specialCost:d.specialCost,healCost:d.healCost||0,specialPower,baseSpecialPower,masteryRank:mastery.rank,masteryBonus:mastery.bonus,buildSpecialBonus:build.special,buildHealBonus:build.heal,healPower,
  currentCharge:charge,chargeMax:100,inBattle,formationReady:!!s?.battle?.foes,specialReady:inBattle&&!!s.battle.foes&&rank>0&&charge>=d.specialCost,healReady:inBattle&&!!s.battle.foes&&healRank>0&&charge>=d.healCost,
  strikeGain:d.strike,roleAction:d.roleAction,roleGain:d.roleGain,chargeRates:Object.freeze({strike:d.strike,[d.roleAction]:d.roleGain}),
  nextSpecialLevel:nextAt(rank,d.specialUnlock),nextHealLevel:d.healUnlock?nextAt(healRank,d.healUnlock):null,
  nextSpecialPower:rank>=SKILL_RANK_MAX?null:d.specialBase+rank,nextHealPower:!d.healUnlock||healRank>=SKILL_RANK_MAX?null:d.healBase+healBonus(healRank+1)+build.heal
 });
}
// Only accepted genuine participation can call this; the battle engine owns action
// validation, charge mutation and turn nonce. Consumables and charged actions
// earn no personal charge, avoiding free regenerative loops.
export function chargeGain(s,id,action){const d=SKILL_RULES[idOf(id)];return !d?0:action==='strike'?d.strike:action===d.roleAction?d.roleGain:0;}
export function skillsForParty(s){return (s?.party||[]).map(name=>skillInfo(s,idOf(name))).filter(Boolean);}
export const HEALING_SUPPLIES=Object.freeze({'Honey bun':8,'River tonic':14,'Hearth broth':12});
export const skillChargeLabel=id=>({counter:'Counter',ward:'Ward',taranGuard:'Guard'}[id]||id);
