import {nightBattleMax} from './night-encounters.mjs';
import {makeFormation} from './battle-formation.mjs';
// Chapter III/IV authored encounters; narrative actions own all progression and gear rewards.
import {resolveTurn,finishBattle,reviveAfterVictory,recoverParty} from './party.mjs';
import {awardXP} from './riverlands.mjs';
import {grantLoot,lootLabel} from './loot-routing.mjs';
export const CHAPTER34_ENEMIES=Object.freeze({
 'tide-sentinel':{name:'Tide Sentinel',map:'coastBeacon',chapter:'chapter5',flag:'boss',hp:165,power:12,charge:20,coins:22,xp:38,theme:'glass-cave',art:'glass-sentinel',intent:'The guardian gathers strength; read its opening.',reward:'Quartz shard'},
 'chalk-keeper':{name:'Chalk Keeper',map:'coastCave2',chapter:'chapter5',flag:'caveBoss',hp:150,power:11,charge:19,coins:18,xp:32,theme:'glass-cave',art:'glass-keeper',intent:'Mineral plates surround its shifting core.',reward:'Silt crystal'},
 'dawn-warden':{name:'Dawn Warden',map:'solaceBeacon',chapter:'chapter6',flag:'boss',hp:185,power:13,charge:21,coins:25,xp:43,theme:'star-glass',art:'green-warden',intent:'The guardian gathers strength; read its opening.',reward:'Quartz shard'},
 'vault-keeper':{name:'Vault Keeper',map:'solaceCave2',chapter:'chapter6',flag:'caveBoss',hp:170,power:12,charge:20,coins:21,xp:37,theme:'glass-cave',art:'glass-keeper',intent:'Mineral plates surround its shifting core.',reward:'Silt crystal'},
 'echo-warden':{name:'Echo Warden',map:'dawnBeacon',chapter:'chapter7',flag:'boss',hp:205,power:14,charge:22,coins:28,xp:48,theme:'verdant-vault',art:'glass-keeper',intent:'The guardian gathers strength; read its opening.',reward:'Quartz shard'},
 'reef-keeper':{name:'Reef Keeper',map:'dawnCave2',chapter:'chapter7',flag:'caveBoss',hp:190,power:13,charge:21,coins:24,xp:42,theme:'glass-cave',art:'glass-keeper',intent:'Mineral plates surround its shifting core.',reward:'Silt crystal'},
 'green-warden':{name:'Green Warden',map:'aqueductVault',chapter:'chapter3',flag:'warden',hp:120,power:10,charge:17,coins:15,xp:26,theme:'verdant-vault',art:'green-warden',intent:'The old bark plates shift. Watch for openings.',reward:'River glass'},
 'glass-sentinel':{name:'Glass Sentinel',map:'starChamber',chapter:'chapter4',flag:'sentinel',hp:147,power:12,charge:20,coins:20,xp:34,theme:'star-glass',art:'glass-sentinel',intent:'Its prism flickers between shield and exposed core.',reward:'Quartz shard'},
 'glass-keeper':{name:'Glass Keeper',map:'glassCave2',chapter:'chapter4',flag:'keeper',hp:132,power:11,charge:18,coins:16,xp:30,theme:'glass-cave',art:'glass-keeper',intent:'The crystalline armour locks tight around a glowing heart.',reward:'Silt crystal'}
});
export const CHAPTER34_RETREATS={
 coastBeacon:[15,23],coastCave2:[3,24],solaceBeacon:[15,23],solaceCave2:[3,24],dawnBeacon:[15,23],dawnCave2:[3,24],aqueductVault:[2,20],starChamber:[15,21],glassCave2:[3,23]
};
export function startChapter34Battle(s,id){
 const d=CHAPTER34_ENEMIES[id],r=d&&s.story?.[d.chapter];
 if(!r||s.map!==d.map||r[d.flag]||s.battle||s.victoryReceipt)return false;
 s.battle={region:'chapter34',enemyId:id,name:d.name,hp:d.hp,maxHp:d.hp,guard:false,turn:0,charging:false,intent:d.intent,log:d.intent};
 makeFormation(s,d);s.event='Encounter! '+d.name;return true;
}
export function chapter34BattleValid(s){
 const b=s.battle;
 if(!b||b.region!=='chapter34')return true;
 const d=CHAPTER34_ENEMIES[b.enemyId];return !!(d&&s.map===d.map&&s.story?.[d.chapter]&&!s.story[d.chapter][d.flag]&&b.maxHp===nightBattleMax(b,d.hp)&&Number.isFinite(b.hp)&&b.hp>0&&b.hp<=b.maxHp);
}
export function chapter34BattleAction(s,action,item,actor,target,turn){
 const b=s.battle,d=CHAPTER34_ENEMIES[b?.enemyId];
 if(!d||b.region!=='chapter34'||s.map!==d.map||!s.story?.[d.chapter]||s.story[d.chapter][d.flag])return false;
 const result=resolveTurn(s,action,item,actor,target,d,turn);
 if(!result)return false;if(result==='continue')return true;
 finishBattle(s,result);
 if(result==='victory'){
  reviveAfterVictory(s);const r=s.story[d.chapter];r[d.flag]=true;if(b.enemyId==='glass-sentinel'||(d.flag==='boss'&&['chapter5','chapter6','chapter7'].includes(d.chapter)))r.stage=Math.max(r.stage,4);s.hero.gold+=d.coins;awardXP(s,d.xp,b);
  const loot=grantLoot(s,d.reward,1);
  s.event='Victory · '+d.coins+' crowns · '+d.xp+' XP'+(loot?' · '+lootLabel(loot):'')+'.';return true;
 }
 if(result==='defeat'){
  recoverParty(s);s.hero.hp=Math.max(s.hero.hp,Math.min(20,s.hero.maxHp));
  [s.hero.x,s.hero.y]=CHAPTER34_RETREATS[d.map];
  s.event='The party withdrew to the entrance. Heal, prepare, then retry.';
 }else s.event='Escaped safely. Retry when you are ready or walk on.';
 return true;
}
