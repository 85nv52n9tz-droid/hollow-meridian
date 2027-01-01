import {FUTURE_WILD,FUTURE_ZONES} from './future-wild-data.mjs';
import {installArmour,shellSalvage} from './monster-armour.mjs';
import {advanceVisible,spawnVisible,pendingValid} from './field-ecology.mjs';
import {makeFormation} from './battle-formation.mjs';
import {CHAPTER57_RARE_DROPS} from './chapter57-items.mjs';
import {isUniqueFind} from './weapon-levels.mjs';
import {grantLoot,lootLabel} from './loot-routing.mjs';
// Field encounters roll randomly on traversed danger tiles after a quiet period.
// There is a wide safety cap against extremely long unlucky droughts; standing still is safe.
// All rolls are persisted as a private per-save PRNG state. Scripted battles always win precedence.
import {resolveTurn,finishBattle,reviveAfterVictory,recoverParty,totalOwned} from './party.mjs';
import {awardXP} from './riverlands.mjs';
export const WILD_ENEMIES=Object.freeze({...FUTURE_WILD,
 'coast-stalker':{name:'Cliff Stalker',hp:89,power:10,charge:16,coins:9,xp:13,drop:'Iron scrap',chance:.12,theme:'highland-path',art:'summit-stalker',intent:'Its plates brace against the oncoming tide.',...CHAPTER57_RARE_DROPS['coast-stalker']},
 'coast-wisp':{name:'Tide Wisp',hp:84,power:9,charge:15,coins:9,xp:13,drop:'Quartz shard',chance:.12,theme:'glass-cave',art:'glass-wisp',intent:'Light gathers and scatters around its core.',...CHAPTER57_RARE_DROPS['coast-wisp']},
 'solace-stalker':{name:'Estuary Stalker',hp:100,power:11,charge:18,coins:10,xp:15,drop:'Iron scrap',chance:.12,theme:'highland-path',art:'summit-stalker',intent:'Its plates brace against the oncoming tide.',...CHAPTER57_RARE_DROPS['solace-stalker']},
 'solace-wisp':{name:'Dawn Wisp',hp:95,power:10,charge:17,coins:10,xp:15,drop:'Quartz shard',chance:.12,theme:'glass-cave',art:'glass-wisp',intent:'Light gathers and scatters around its core.',...CHAPTER57_RARE_DROPS['solace-wisp']},
 'dawn-stalker':{name:'Reef Stalker',hp:111,power:12,charge:20,coins:11,xp:17,drop:'Iron scrap',chance:.12,theme:'highland-path',art:'summit-stalker',intent:'Its plates brace against the oncoming tide.',...CHAPTER57_RARE_DROPS['dawn-stalker']},
 'dawn-wisp':{name:'Echo Wisp',hp:106,power:11,charge:19,coins:11,xp:17,drop:'Quartz shard',chance:.12,theme:'glass-cave',art:'glass-wisp',intent:'Light gathers and scatters around its core.',...CHAPTER57_RARE_DROPS['dawn-wisp']},
 'lantern-wisp':{name:'Lantern Wisp',hp:25,power:4,charge:7,coins:3,xp:3,drop:'River glass',chance:.09,rare:'Wispglass talisman',rareChance:.02,theme:'shade',intent:'The wisp gathers pale light.'},
 'rust-mite':{name:'Rust Mite',hp:29,power:5,charge:8,coins:4,xp:4,drop:'River glass',chance:.11,theme:'shade',intent:'The mite scrapes its armour.'},
 'marsh-stalker':{name:'Marsh Stalker',hp:36,power:6,charge:10,coins:5,xp:5,drop:'River tonic',chance:.08,rare:'Reedlight mantle',rareChance:.014,theme:'reed',intent:'The stalker rustles its reeds.'},
 'salt-wisp':{name:'Salt-road Wisp',hp:40,power:6,charge:10,coins:4,xp:5,drop:'Quartz shard',chance:.09,art:'lantern-wisp',theme:'shade',intent:'The wisp flares in the road mist.'},
 'salt-mite':{name:'Salt-road Mite',hp:45,power:7,charge:11,coins:5,xp:6,drop:'Iron scrap',chance:.12,rare:'Saltglass buckler',rareChance:.010,art:'rust-mite',theme:'shade',intent:'The mite braces its iron shell.'},
 'cavern-wisp':{name:'Cavern Wisp',hp:51,power:7,charge:12,coins:5,xp:7,drop:'Quartz shard',chance:.11,art:'lantern-wisp',theme:'watcher',intent:'The cavern glows around the wisp.'},
 'cavern-mite':{name:'Cavern Mite',hp:56,power:8,charge:13,coins:6,xp:8,drop:'Iron scrap',chance:.13,art:'rust-mite',theme:'watcher',intent:'The mite scrapes the stone.'},
 'ridge-wisp':{name:'Ridge Wisp',hp:53,power:8,charge:13,coins:6,xp:8,drop:'Quartz shard',chance:.10,art:'mire-sprite',theme:'shade',intent:'Wind gathers around the wisp.'},
 'ridge-mite':{name:'Ridge Mite',hp:58,power:9,charge:14,coins:6,xp:8,drop:'Iron scrap',chance:.12,art:'rust-mite',theme:'shade',intent:'The mite raises a jagged shell.'},
 'moss-stalker':{name:'Moss Stalker',hp:65,power:9,charge:14,coins:6,xp:9,drop:'River glass',chance:.10,rare:'Briarwind blade',rareChance:.008,theme:'verdant-path',intent:'It crouches beneath its mossy fronds.'},
 'briar-wisp':{name:'Briar Wisp',hp:59,power:8,charge:13,coins:6,xp:8,drop:'Silt crystal',chance:.09,theme:'verdant-path',intent:'The lantern pulses in the briars.'},
 'sluice-mite':{name:'Sluice Mite',hp:75,power:10,charge:15,coins:7,xp:10,drop:'Iron scrap',chance:.12,theme:'verdant-vault',intent:'The sluice mite braces its shell.'},
 'glass-wisp':{name:'Glass Wisp',hp:79,power:10,charge:16,coins:8,xp:11,drop:'Quartz shard',chance:.10,rare:'Moonprism staff',rareChance:.006,theme:'glass-cave',intent:'Its mirrored petals flare with unstable light.'},
 'glass-mite':{name:'Glass Mite',hp:84,power:11,charge:17,coins:8,xp:12,drop:'Quartz shard',chance:.12,theme:'glass-cave',intent:'The jagged shell rings as it prepares to strike.'},
 'summit-stalker':{name:'Summit Stalker',hp:83,power:10,charge:16,coins:8,xp:11,drop:'Iron scrap',chance:.10,rare:'Skyiron pole',rareChance:.008,theme:'highland-path',intent:'The mountain fronds bristle in the wind.'},
 'mire-sprite':{name:'Mire Sprite',hp:31,power:5,charge:9,coins:4,xp:4,drop:'Silt crystal',chance:.06,theme:'reed',intent:'The sprite raises a muddy wave.'}
});
const ZONES={...FUTURE_ZONES,coastRoad:{pool:['coast-stalker','coast-wisp'],retreat:[2, 35]},coastReach:{pool:['coast-stalker','coast-wisp'],retreat:[4, 29]},coastCave1:{pool:['coast-stalker','coast-wisp'],retreat:[3, 24]},coastCave2:{pool:['coast-stalker','coast-wisp'],retreat:[3, 24]},solaceRoad:{pool:['solace-stalker','solace-wisp'],retreat:[2, 35]},solaceReach:{pool:['solace-stalker','solace-wisp'],retreat:[4, 29]},solaceCave1:{pool:['solace-stalker','solace-wisp'],retreat:[3, 24]},solaceCave2:{pool:['solace-stalker','solace-wisp'],retreat:[3, 24]},dawnRoad:{pool:['dawn-stalker','dawn-wisp'],retreat:[2, 35]},dawnReach:{pool:['dawn-stalker','dawn-wisp'],retreat:[4, 29]},dawnCave1:{pool:['dawn-stalker','dawn-wisp'],retreat:[3, 24]},dawnCave2:{pool:['dawn-stalker','dawn-wisp'],retreat:[3, 24]},trail:{pool:['lantern-wisp','rust-mite'],retreat:[9,5]},reedMarsh:{pool:['marsh-stalker','mire-sprite'],retreat:[9,2]},saltRoad:{pool:['salt-wisp','salt-mite'],retreat:[2,44]},hollowCave1:{pool:['cavern-wisp','cavern-mite'],retreat:[3,20]},hollowCave2:{pool:['cavern-wisp','cavern-mite'],retreat:[3,22]},hollowCave3:{pool:['cavern-wisp','cavern-mite'],retreat:[3,23]},mountainPass:{pool:['ridge-wisp','ridge-mite'],retreat:[2,28]},
 greenway:{pool:['moss-stalker','briar-wisp'],retreat:[2,30]},mossfen:{pool:['moss-stalker','briar-wisp'],retreat:[2,29]},briarhill:{pool:['briar-wisp','moss-stalker'],retreat:[2,28]},
 aqueduct:{pool:['sluice-mite','briar-wisp'],retreat:[2,20]},highlandRoad:{pool:['summit-stalker','glass-wisp'],retreat:[2,32]},glassCave1:{pool:['glass-wisp','glass-mite'],retreat:[3,21]},glassCave2:{pool:['glass-mite','glass-wisp'],retreat:[3,23]}};
export const WILD_DISTANCE=Object.freeze({min:48,max:180});
// Probability per eligible step, not a preselected encounter distance. Caves have
// slightly more activity than the open roads, while all zones get quiet stretches.
const probability=map=>FUTURE_ZONES[map]?(/_(inner|cave)$/.test(map)?.022:.014):/Cave/.test(map)?.035:.025;
const PACING=2;
export const wildValid=s=>pendingValid(s)&&(!s.battle||s.battle.region!=='wild'||(!!WILD_ENEMIES[s.battle.enemyId]&&ZONES[s.map]?.pool.includes(s.battle.enemyId)&&!!s.wild))&&(!s.wild||(
 Number.isInteger(s.wild.seed)&&s.wild.seed>0&&s.wild.seed<=0xffffffff&&
 (s.wild.rareFound===undefined||s.wild.rareFound&&typeof s.wild.rareFound==='object'&&!Array.isArray(s.wild.rareFound)&&Object.entries(s.wild.rareFound).every(([id,v])=>isUniqueFind(id)&&v===true))&&
 s.wild.zones&&typeof s.wild.zones==='object'&&!Array.isArray(s.wild.zones)&&Object.entries(s.wild.zones).every(([k,v])=>ZONES[k]&&v&&
 Number.isInteger(v.remaining)&&v.remaining>=0&&v.remaining<=WILD_DISTANCE.max&&
 (v.pacing===undefined||v.pacing===PACING)&&
 (v.last===null||ZONES[k].pool.includes(v.last)))
));
function rng(w){
 let x=w.seed>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;w.seed=x>>>0||1;return w.seed/4294967296;
}
function quiet(counter){counter.remaining=WILD_DISTANCE.max;counter.pacing=PACING;}
function counterFor(w,map){
 const v=w.zones[map]??=( {remaining:WILD_DISTANCE.max,last:null,pacing:PACING} );
 // Pre-V8 saves retain the last enemy identity and RNG, but their old short
 // countdown is replaced by the new quiet window at the next eligible step.
 if(v.pacing!==PACING)quiet(v);
 return v;
}
function state(s){return s.wild??=( {seed:(Math.floor(Math.random()*4294967295)+1)>>>0||1,zones:{}} );}
function danger(s,map){
 const h=s.hero,r=s.story.river;
 // No random encounters until the mandatory enemy for that zone is defeated.
 if(s.map==='trail'&&!(s.encounterDone&&s.story.step>=6&&h.y>=9))return false;
 if(s.map==='reedMarsh'&&!(r?.reedDefeated&&r.crank&&h.y>=9))return false;
 if(!ZONES[s.map])return false;
 const future=FUTURE_ZONES[s.map];if(future&&!(s.story['chapter'+future.chapter]?.stage>=1))return false;
 const ix=/^coast/.test(s.map)?5:/^solace/.test(s.map)?6:/^dawn/.test(s.map)?7:0;if(ix&&!(s.story['chapter'+ix]?.stage>=1))return false;
 if(!['trail','reedMarsh'].includes(s.map)&&!(s.story.chapter2?.stage>=1))return false;
 if(['greenway','mossfen','briarhill','aqueduct'].includes(s.map)&&!(s.story.chapter3?.stage>=1))return false;
 if(['highlandRoad','glassCave1','glassCave2'].includes(s.map)&&!(s.story.chapter4?.stage>=1))return false;
 // Keep approaches to exits and NPCs safe.
 return ![...map.npcs,...map.portals,...map.inspect].some(p=>Math.abs(p.x-h.x)+Math.abs(p.y-h.y)<=2);
}
export function wildAfterMove(s,map){
 if(s.dialog||s.menu||s.battle||s.victoryReceipt)return false;
 const eligible=danger(s,map);
 if(advanceVisible(s,map,id=>startWild(s,id),eligible))return !!s.battle;
 if(!eligible)return false;
 const w=state(s),zone=ZONES[s.map],counter=counterFor(w,s.map);
 counter.remaining=Math.max(0,counter.remaining-1);
 if(counter.remaining>WILD_DISTANCE.max-(FUTURE_ZONES[s.map]?72:WILD_DISTANCE.min))return false;
 if(counter.remaining>0&&rng(w)>=probability(s.map))return false;
 // Do not spawn the exact same enemy in consecutive encounters in this zone.
 const pool=zone.pool.filter(id=>id!==counter.last),id=pool[Math.floor(rng(w)*pool.length)],d=WILD_ENEMIES[id];
 counter.last=id;quiet(counter);
 if(spawnVisible(s,map,id))return false;
 return startWild(s,id);
}
function startWild(s,id){const d=WILD_ENEMIES[id];
 s.battle={region:'wild',...(d.chapter?{huntChapter:d.chapter}:{}),enemyId:id,name:d.name,hp:d.hp,maxHp:d.hp,guard:false,turn:0,charging:false,intent:d.intent,log:'A '+d.name+' appears on the path.'};
 makeFormation(s,d);installArmour(s.battle);s.event='A wild '+d.name+' appears!';return true;
}
export function wildBattleAction(s,action,item,actor,target,turn){
 const b=s.battle,d=WILD_ENEMIES[b?.enemyId];
 if(b?.region!=='wild'||!d)return false;
 let result=resolveTurn(s,action,item,actor,target,d,turn);if(!result)return false;
 if(result==='continue')return true;finishBattle(s,result);
 if(result==='victory'){
  reviveAfterVictory(s);s.hero.gold+=d.coins;awardXP(s,d.xp,b);
  const w=state(s),loot=[];
  const commonRoll=rng(w)<d.chance;if(commonRoll||shellSalvage(b,d))loot.push(d.drop);
  if(d.rare){
   // Persist the collection flag separately from ownership; selling or
   // transferring a unique find never opens its drop table again.
   const found=w.rareFound??={};
   if(totalOwned(s,d.rare)>0&&isUniqueFind(d.rare))found[d.rare]=true;
   const roll=rng(w);
   if(roll<d.rareChance&&(!isUniqueFind(d.rare)||!found[d.rare]))loot.push(d.rare);
  }
  const awarded=[];
  for(const item of loot){const entry=grantLoot(s,item);if(entry){awarded.push(entry);if(isUniqueFind(item))(w.rareFound??={})[item]=true;}}
  s.event='Victory! '+d.coins+' crowns · '+d.xp+' XP'+(awarded.length?' · '+awarded.map(lootLabel).join(', '):'')+'.';
  return true;
 }
 if(result==='defeat'){
  recoverParty(s);[s.hero.x,s.hero.y]=ZONES[s.map].retreat;
  s.hero.hp=Math.max(s.hero.hp,Math.min(20,s.hero.maxHp));
 }
 // A successful retreat stays at the encounter tile without healing or loot.
 // Keep injured / incapacitated members as they were: no free rest via Flee.
 const w=state(s);quiet(counterFor(w,s.map));
 s.event=result==='defeat'?'The party retreated to a safe path. Rest and try again.':'Escaped safely. Continue from here; the path is quiet for now.';return true;
}
