import {fatiguedDamage} from './battle-fatigue.mjs';
import {FUTURE_FOOD,FUTURE_MATERIALS,FUTURE_CROPS} from './future-economy.mjs';
import {mercyEligible} from './field-mercy.mjs';
import {MUSEUM_GEAR} from './museum-gear.mjs';
import {positionView,reposition,declareAim,clearAim,positionAttack,positionIncoming,aimActor,RANK_LABEL} from './positioning.mjs';
import {FISH_FOOD} from './fishing-data.mjs';
import {takeFishWeights,addFishWeights} from './fishing-weight.mjs';
import {bondMove,bondPower,bondBattleAction} from './bonding.mjs';
import {buildModifiers,buildClearTemper} from './progression-builds.mjs';
import {depthDamage,depthCharge,depthIncoming,depthHint} from './tactical-depth.mjs';
import {campModifiers,campBattleEnded} from './camp-effects.mjs';
import {canFracture,fracture} from './monster-armour.mjs';
import {formationValid,formationView,livingFoes,nextFoe,enemyStance} from './battle-formation.mjs';
import {skillInfo,chargeGain} from './skills.mjs';
import {RARE_WEAPONS,meetsWeaponLevel,levelRequirement} from './weapon-levels.mjs';
// Personal inventories and authoritative alternating combat; state.version remains 2.
import {earnedLevel,growthStats,syncCompanionLevel,levelXPNeeded,grantMemberXP,progressionValid} from './party-levels.mjs'
import {SALT_GEAR} from "./salt-items.mjs";
const fieldKit={
 'Wayfarer cap':{slot:'head',defence:1,stat:'Defence +1',desc:'An oilskin cap lined with wool.',rarity:'Common'},
 'Brass buckler':{slot:'shield',guard:1,defence:1,stat:'Defence +1 · Guard +1',desc:'A light shield with a hammered brass boss.',rarity:'Uncommon'},
 'Towpath boots':{slot:'boots',attack:1,stat:'Attack +1',desc:'Studded soles give a firmer footing.',rarity:'Common'}
}
export function issueFieldKit(s){
 if(s.fieldKitIssued||s.battle)return
 for(const item of Object.keys(fieldKit))if(!totalOwned(s,item))s.inventory[item]=1
 s.fieldKitIssued=true
}
export const PARTY_EQUIPMENT={...fieldKit,...SALT_GEAR,...RARE_WEAPONS,...MUSEUM_GEAR,
 'Wispglass talisman':{slot:'accessory',ward:2,defence:1,stat:'Ward +2 · Defence +1',desc:'A cold-glowing shard trapped in a little brass setting. Strengthens the wearer’s ward.',rarity:'Rare'},
 'Foothill compass blade':{slot:'weapon',attack:16,rarity:'Uncommon',stat:'Attack 16',desc:'A modestly improved survey blade issued at Salt Mill.'},
 'Ridgewood pole':{slot:'weapon',attack:9,guard:3,role:'taran',rarity:'Uncommon',stat:'Attack 9 · Guard +3',desc:'A seasoned ferryman’s pole. Taran only; returned as thanks for recovering a lost case.'},
 'Traveler’s blade':{slot:'weapon',desc:'A familiar old sword, passed down from your father.',stat:'Attack 10',attack:10},
 'Surveyor’s coat':{slot:'armour',desc:'A weathered coat with hidden map pockets.',stat:'Guard',defence:0},
 'Archivist charm':{slot:'accessory',desc:'Iona’s lantern charm protects its wearer.',stat:'Defence +1',defence:1},
 'Ferry knife':{slot:'weapon',attack:13},'Reedguard coat':{slot:'armour',defence:2},'Reedwoven band':{slot:'accessory',ward:2,defence:1},'Riverwarden blade':{slot:'weapon',attack:15},
 'Lantern staff':{slot:'weapon',attack:7,ward:2,stat:'Attack 7 · Ward +2',desc:'A polished ash staff set with archive glass.',rarity:'Common'},
 'Archivist robes':{slot:'armour',defence:1,stat:'Defence +1',desc:'Layered robes for field research.',rarity:'Common'},
 'Boat pole':{slot:'weapon',attack:6,guard:2,stat:'Attack 6 · Guard +2',desc:'A sturdy ferryman’s pole.',rarity:'Common'},
 'Ferry jacket':{slot:'armour',defence:1,stat:'Defence +1',desc:'A heavy jacket stitched for river crossings.',rarity:'Common'}
};
const CHAR={
 cael:{name:'Cael Venn',role:'Cartographer',hp:32,weapon:'Traveler’s blade',armour:'Surveyor’s coat',attack:4},
 iona:{name:'Iona',role:'Archivist · Lantern Ward',hp:28,weapon:'Lantern staff',armour:'Archivist robes',attack:4},
 taran:{name:'Taran',role:'Ferryman · River Guard',hp:36,weapon:'Boat pole',armour:'Ferry jacket',attack:5}
};
const order=['cael','iona','taran'], idOf=id=>id==='Cael Venn'?'cael':typeof id==='string'?id.toLowerCase():null;
const slots=['weapon','armour','accessory','head','shield','boots'];const food={ 'Honey bun':8,'River tonic':14,'Hearth broth':12,...FISH_FOOD,...FUTURE_FOOD };
const transferable=new Set([...Object.keys(PARTY_EQUIPMENT),...Object.keys(food),...Object.keys(FUTURE_MATERIALS),...Object.values(FUTURE_CROPS).flatMap(c=>[c.name,c.seed]),'River glass','Silt crystal','Iron scrap','Quartz shard','Miner’s keepsake','Lantern turnip seed','Emberberry seed','Riverleaf seed','Lantern turnip','Emberberry','Riverleaf']);
const cl=(n,max=100)=>Math.max(0,Math.min(max,n));
const activeIds=s=>order.filter(id=>s.party?.includes(CHAR[id].name));
const nOwned=(bag,item)=>Number.isInteger(bag?.[item])&&bag[item]>0?bag[item]:0;
const add=(bag,item,n)=>{const q=nOwned(bag,item)+n;if(q>0)bag[item]=q;else delete bag[item];};
export function ensureParty(s){
 s.inventory??={};s.equipment??={};s.members??={};
 for(const id of activeIds(s).filter(i=>i!=='cael')){
  if(!s.members[id]){
   const d=CHAR[id],bag={[d.weapon]:1,[d.armour]:1};
   s.members[id]={hp:d.hp,maxHp:d.hp,inventory:bag,equipment:{weapon:d.weapon,armour:d.armour}};
  }
 }
 for(const id of Object.keys(s.members))syncCompanionLevel(s,id,s.members[id]);
 return s.members;
}
function member(s,id){
 id=idOf(id);if(!activeIds(s).includes(id))return null;
 ensureParty(s);
 return id==='cael'?{hp:s.hero.hp,maxHp:s.hero.maxHp,inventory:s.inventory,equipment:s.equipment}:s.members[id];
}
export function memberInventory(s,id='cael'){return member(s,id)?.inventory||null;}
export function memberEquipment(s,id='cael'){return member(s,id)?.equipment||null;}
export function memberStats(s,id='cael'){
 id=idOf(id);const m=member(s,id);if(!m)return null;
 const w=PARTY_EQUIPMENT[m.equipment.weapon],items=slots.map(k=>PARTY_EQUIPMENT[m.equipment[k]]).filter(Boolean);
 const attack=(w?.attack??CHAR[id].attack)+items.reduce((n,i)=>n+(i.slot==='weapon'?0:i.attack||0),0),defence=items.reduce((n,i)=>n+(i.defence||0),0),ward=(id==='iona'?6:3)+items.reduce((n,i)=>n+(i.ward||0),0),guard=(id==='taran'?7:3)+items.reduce((n,i)=>n+(i.guard||0),0);
 const growth=growthStats(s,id),meal=campModifiers(s),build=buildModifiers(s,id);return {attack:attack+growth.attack+meal.attack+(build.attack||0),defence:defence+growth.defence+meal.defence+(build.defence||0),ward:ward+growth.ward+(build.ward||0)+(meal.ward||0),guard:guard+growth.guard+(build.guard||0)+(meal.guard||0)};
}
export function partyMembers(s){ensureParty(s);return activeIds(s).map(id=>({...member(s,id),id,name:CHAR[id].name,role:CHAR[id].role,level:earnedLevel(s,id),xp:(id==='cael'?s.hero:s.members[id]).xp||0,xpNeeded:levelXPNeeded(earnedLevel(s,id)),stats:memberStats(s,id)}));}
// Every present member receives a quest/battle base; successful player actions
// earn small bounded battle participation bonuses, no damage-taken credit.
export function awardPartyXP(s,amount,battle=null){
 ensureParty(s);
 const base=Math.max(0,Math.floor(Number.isFinite(amount)?amount:0));
 const acts=battle?.combat?.participation||{};
 for(const id of activeIds(s)){
  const m=id==='cael'?s.hero:s.members[id];
  const bonus=battle?Math.min(Math.ceil(base/4),Math.max(0,Math.floor(acts[id]||0))):0;
  grantMemberXP(m,id,base+bonus);
 }
 return s.hero.level;
}
export function equip(s,item,id='cael'){const m=member(s,id),d=PARTY_EQUIPMENT[item];if(!m||!d||(d.role||d.wearer)&&(d.role||d.wearer)!==idOf(id)||!nOwned(m.inventory,item)||s.battle)return false;if(levelRequirement(item)>1&&m.equipment[d.slot]!==item&&!meetsWeaponLevel(s,item,idOf(id))){s.event='Level '+levelRequirement(item)+' required to equip '+item+'.';return false;}m.equipment[d.slot]=item;s.event=CHAR[idOf(id)].name+' equipped '+item;return true;}
export function unequip(s,slot,id='cael'){const m=member(s,id);if(!m||!slots.includes(slot)||!m.equipment[slot]||s.battle)return false;delete m.equipment[slot];s.event=CHAR[idOf(id)].name+' removed '+slot;return true;}
export function transferItem(s,item,from,to,quantity=1){
 const a=member(s,from),b=member(s,to);if(!a||!b||idOf(from)===idOf(to)||s.battle||!transferable.has(item)||!Number.isInteger(quantity)||quantity<1)return false;
 const reserved=Object.values(a.equipment).filter(x=>x===item).length;
 if(nOwned(a.inventory,item)-reserved<quantity)return false;
 const weights=takeFishWeights(s,idOf(from),item,quantity,'heaviest');add(a.inventory,item,-quantity);add(b.inventory,item,quantity);addFishWeights(s,idOf(to),item,weights);buildClearTemper(s,idOf(from),item);s.event=CHAR[idOf(from)].name+' gave '+item+' to '+CHAR[idOf(to)].name;return true;
}
export function totalOwned(s,item){return partyMembers(s).reduce((n,m)=>n+nOwned(m.inventory,item),0);}
function setHP(s,id,hp){const m=member(s,id);if(!m)return;if(id==='cael')s.hero.hp=cl(hp,m.maxHp);else m.hp=cl(hp,m.maxHp);}
export function restoreParty(s){for(const m of partyMembers(s))setHP(s,m.id,m.maxHp);}
export function recoverParty(s){for(const m of partyMembers(s)){if(!m.hp)setHP(s,m.id,Math.max(1,Math.ceil(m.maxHp/2)));}}
export function reviveAfterVictory(s){for(const m of partyMembers(s)){if(!m.hp)setHP(s,m.id,1);}}
export function foodOwner(s,item){return activeIds(s).find(id=>nOwned(memberInventory(s,id),item))||null;}
export function availableFood(s,id){if(id!=null){const m=member(s,id);return m?Object.keys(food).find(i=>nOwned(m.inventory,i))||null:null;}return Object.keys(food).find(i=>foodOwner(s,i))||null;}
function consumeFood(s,item='Honey bun',id='cael',target=id){
 id=idOf(id);target=idOf(target);const a=member(s,id),b=member(s,target);if(!a||!b||a.hp<=0||b.hp<=0||!food[item]||!nOwned(a.inventory,item))return false;
 takeFishWeights(s,id,item);add(a.inventory,item,-1);setHP(s,target,b.hp+food[item]);s.event=CHAR[id].name+' used '+item+' on '+CHAR[target].name;return true;
}
export function useFood(s,item='Honey bun',id='cael',target=id){if(s.battle)return false;return consumeFood(s,item,id,target);}
export function equipmentStats(s){const a=memberStats(s,'cael')||{attack:4,defence:0,ward:3,guard:3};return {...a,ward:memberStats(s,'iona')?.ward??a.ward};}
export function partyValid(s){
 if(!formationValid(s.battle))return false;
 if(s.battle?.positioning&&Object.keys(s.battle.positioning.ranks).sort().join()!==activeIds(s).slice().sort().join())return false;
 if(s.battle?.combat){let c=s.battle.combat;if(!activeIds(s).includes(c.activeActor)||!Number.isInteger(c.round)||c.round<1||!Number.isInteger(c.teamGauge)||c.teamGauge<0||c.teamGauge>100||!c.gauges||Object.values(c.gauges).some(v=>!Number.isInteger(v)||v<0||v>100)||!Array.isArray(c.lastEvents)||c.participation!==undefined&&(!c.participation||Object.keys(c.participation).some(id=>!activeIds(s).includes(id))||Object.values(c.participation).some(n=>!Number.isSafeInteger(n)||n<0)))return false;}
 if(!s.members)return true;
 for(const [id,m] of Object.entries(s.members)){
  if(!['iona','taran'].includes(id)||!m||!Number.isFinite(m.hp)||!Number.isFinite(m.maxHp)||m.hp<0||m.hp>m.maxHp||m.maxHp<=0||!m.inventory||!m.equipment)return false;
  if(!progressionValid(m))return false;
  if(m.levelHpBonus!==undefined&&(!Number.isInteger(m.levelHpBonus)||m.levelHpBonus<0||m.levelHpBonus>297))return false;
  if(Object.values(m.inventory).some(n=>!Number.isSafeInteger(n)||n<=0))return false;
  if(Object.entries(m.equipment).some(([slot,item])=>PARTY_EQUIPMENT[item]?.slot!==slot||!nOwned(m.inventory,item)))return false;
 }
 return true;
}
function combat(s){const b=s.battle;ensureParty(s);if(!b)return null;
 if(!b.combat){const ids=activeIds(s);b.combat={activeActor:ids.find(id=>member(s,id).hp>0)||null,round:1,teamGauge:0,gauges:Object.fromEntries(ids.map(id=>[id,0])),lastEvents:[]};}
 return b.combat;
}
// Tactical telegraph is derived from the saved encounter turn, so old saves need no migration.
function tactical(b){return !!b.foes||b.region==='wild'||b.region==='chapter2'||b.region==='chapter34'||b.region==='hunt'}
function stance(b){
 if(!tactical(b))return 'normal';
 if(b.charging)return 'surge';
 const turn=b.turn||0;
 if(/mite|keeper|sentinel|raider|stalker|warden/.test(b.enemyId||'')&&turn%4===1)return 'armour';
 if(/wisp|sprite|sentinel/.test(b.enemyId||'')&&turn%4===2)return 'exposed';
 return 'normal';
}
function suggestion(mode,id,gauge){
 if(mode==='surge')return gauge>=100?'magic':id==='cael'?'counter':id==='iona'?'ward':'taranGuard';
 if(mode==='armour')return id==='iona'?'ward':id==='taran'?'taranGuard':gauge>=100?'magic':'counter';
 if(mode==='exposed')return gauge>=100?'magic':id==='iona'?'ward':'strike';
 return null;
}
export function battleView(s){
 if(!s.battle)return s.lastBattle||null;const b=s.battle,c=combat(s),id=c.activeActor,m=member(s,id),valid=!!m&&m.hp>0;
 const members=partyMembers(s).map(({id,name,hp,maxHp})=>{const k=skillInfo(s,id),legacy=!b.foes,role=id==='cael'?'counter':id==='iona'?'ward':'taranGuard';return {id,name,hp,maxHp,gauge:c.gauges[id]||0,gaugeMax:100,alive:hp>0,specialName:k.specialName,specialUnlocked:k.specialUnlocked,healUnlocked:k.healUnlocked,specialCost:k.specialCost,healCost:k.healCost,chargeGain:legacy?{strike:40,[role]:50,food:40,team:40}:Object.fromEntries(Object.entries(k.chargeRates).map(([a,n])=>[a,n+campModifiers(s).charge])),skillRank:k.rank,healPower:k.healPower};});
 const active=skillInfo(s,id),formed=!!b.foes,bondMoves=bondMove(s,id);
 const enemies=formed?formationView(b):[{id:'foe0',enemyId:b.enemyId??'river-shade',name:b.name,role:'Lead',art:/reed/.test(b.enemyId||'')?'mire-sprite':/wisp|shade/.test(b.enemyId||b.name.toLowerCase())?'glass-wisp':'glass-keeper',hp:b.hp,maxHp:b.maxHp,alive:b.hp>0,stance:stance(b)}];
 const enemy=enemies.find(x=>x.alive)||enemies[0],next=formed?nextFoe(b):enemy,mode=enemy.stance,position=positionView(b,id,next);
 return {protectedTarget:b.protected?{...b.protected}:null,legacy:!formed,bondMoves,position,activeActor:id,phase:'player',round:c.round,turn:b.turn||0,teamGauge:c.teamGauge,teamMax:100,members,lastEvents:c.lastEvents||[],enemy:formed?enemy:{...enemy,hp:b.hp,maxHp:b.maxHp},enemies,nextEnemy:next?{...next,stance:formed?enemyStance(b,next):mode,tactics:formed?depthHint(b,next):undefined}:null,tactical:tactical(b),suggested:suggestion(mode,id,c.gauges[id]||0),can:{negotiate:valid&&mercyEligible(b),fracture:formed&&valid&&b.foes.some(f=>canFracture(b,f)),reposition:valid&&!!position?.options.length,...Object.fromEntries(bondMoves.map(m=>[m.action,valid&&m.ready])),strike:valid,counter:valid&&id==='cael'&&tactical(b),ward:valid&&id==='iona',taranGuard:valid&&id==='taran',magic:valid&&c.gauges[id]>=100,team:valid&&c.teamGauge>=100&&members.filter(x=>x.hp>0).length>=2,special:formed&&valid&&!!active?.specialReady,heal:formed&&valid&&!!active?.healReady&&members.some(x=>x.hp>0&&x.hp<x.maxHp),food:valid&&!!availableFood(s,id),flee:valid}};
}
function resolveFormationTurn(s,action,item,actor,target,enemy,expectedTurn){
 const b=s.battle,c=combat(s);if(!b||!c||(expectedTurn!=null&&expectedTurn!==(b.turn||0)))return false;
 const explicit=actor!=null;actor=explicit?idOf(actor):c.activeActor;
 if(!actor||actor!==c.activeActor||!member(s,actor)?.hp)return false;
 if(!explicit&&((action==='ward'&&actor!=='iona')||(action==='taranGuard'&&actor!=='taran')))action='strike';
 if(!explicit&&action==='food'&&!availableFood(s,actor))action='strike';
 const v=battleView(s),living=livingFoes(b),stats=memberStats(s,actor),skill=skillInfo(s,actor),foe=target==null||target==='enemy'?living[0]:living.find(f=>f.id===target);
 if(!v.can[action]||!living.length)return false;
 const events=[],name=CHAR[actor].name,meta=(x)=>({...x,turn:b.turn||0,round:c.round,gauge:c.gauges[actor],teamGauge:c.teamGauge});
 if(action==='flee'){c.lastEvents=[meta({type:'flee',actor,target:null,action,damage:0,heal:0,effects:[],outcome:'retreat'})];return 'flee';}
 const pair=bondMove(s,actor,action),aoe=action==='team'||action==='special'&&actor!=='cael',healing=action==='food'||action==='heal'||pair?.kind==='heal';
 if(!healing&&!aoe&&!foe&&action!=='reposition')return false;
 if(action==='fracture'&&!canFracture(b,foe))return false;
 let damage=0,guard=0,heal=0,hits=[],effects=[],defeated=[],moved=null,armourChange=null;
 if(action==='reposition'){moved=reposition(b,actor,target);if(!moved)return false;effects.push('Moved to '+RANK_LABEL[moved.to]);}
 const focus=foe||living[0],mode=enemyStance(b,focus);
 if(action==='fracture'){armourChange=fracture(b,focus);if(!armourChange)return false;effects.push(armourChange.broken?'Shell shattered · weak point exposed':armourChange.label+' cracked · '+armourChange.remaining+'/'+armourChange.max);hits.push({target:focus.id,damage:0,heal:0,defeated:false});if(armourChange.broken&&focus.charging){focus.charging=false;focus.interrupted=true;clearAim(b,focus);effects.push('interrupted');}}
 if(action==='strike')damage=positionAttack(b,actor,action,stats.attack);
 if(action==='counter'){damage=mode==='surge'||v.nextEnemy?.stance==='surge'?stats.attack+2:mode==='armour'?stats.attack:Math.ceil(stats.attack*.65);guard=mode==='surge'||v.nextEnemy?.stance==='surge'?stats.guard+5:stats.guard+1;effects.push('counter');}
 if(action==='ward'){damage=stats.ward;guard=5;effects.push('ward');}
 if(action==='taranGuard'){damage=stats.attack;guard=stats.guard;effects.push('guard');}
 if(action==='magic'){damage=stats.attack+6+(actor==='iona'?stats.ward:0);effects.push('resonance');}
 if(action==='special'){damage=stats.attack+skill.specialPower+(actor==='cael'?Math.ceil(stats.attack*.6):actor==='iona'?stats.ward:stats.guard);effects.push(skill.specialName);}
 if(action==='team'){damage=partyMembers(s).filter(x=>x.hp>0).reduce((n,m)=>n+m.stats.attack,0)+8;effects.push('team resonance');}
 if(pair){
  const power=bondPower(s,actor,{actorStats:stats,partnerStats:memberStats(s,pair.partner)},action);
  if(!power||(!healing&&!foe)||!bondBattleAction(s,b,actor,action,events))return false;
  damage=power.damage;guard=power.guard;effects.push(power.name);
  for(const h of power.healTargets){setHP(s,h.id,member(s,h.id).hp+h.amount);heal+=h.amount;hits.push({target:h.id,damage:0,heal:h.amount,defeated:false});}
 }
 if(action==='food'){
  const to=idOf(target??actor),recipient=member(s,to);item=item||availableFood(s,actor);
  if(!recipient||recipient.hp<=0||recipient.hp>=recipient.maxHp)return false;
  const before=recipient.hp;if(!consumeFood(s,item,actor,to))return false;
  heal=member(s,to).hp-before;hits.push({target:to,damage:0,heal,defeated:false});effects.push(item);
 }
 if(action==='heal'){
  const injured=partyMembers(s).filter(m=>m.hp>0&&m.hp<m.maxHp);
  if(!injured.length)return false;
  for(const m of injured){const n=Math.min(skill.healPower,m.maxHp-m.hp);setHP(s,m.id,m.hp+n);heal+=n;hits.push({target:m.id,damage:0,heal:n,defeated:false});}
  effects.push('Heal All');
 }
 // All-foe skills distribute a fixed damage budget instead of multiplying
 // attack by count; excess damage spills onto surviving targets.
 if(damage){
  const tuning=depthDamage(b,focus,action,damage,aoe);damage=tuning.damage;if(tuning.effect)effects.push(tuning.effect);
  if(mode==='normal'&&!tuning.effect&&['ward','taranGuard'].includes(action))damage=Math.max(1,Math.ceil(damage*.84));
  if(b.fatiguePenalty){damage=fatiguedDamage(b,damage);effects.push('Fatigue −'+Math.round(b.fatiguePenalty*100)+'% attack');}
  const pool=aoe?[...living]:[focus],budget=Math.max(0,Math.floor(damage));let left=budget;
  for(let i=0;i<pool.length;i++){
   const f=pool[i],n=Math.min(f.hp,Math.max(1,Math.ceil(left/(pool.length-i))));if(!n||left<=0)break;
   const hit=Math.min(n,left);f.hp-=hit;left-=hit;hits.push({target:f.id,damage:hit,heal:0,defeated:f.hp===0});
  }
  if(aoe&&left>0)for(const f of pool){if(!f.hp||left<=0)continue;const n=Math.min(left,f.hp);f.hp-=n;left-=n;const a=hits.find(x=>x.target===f.id);if(a){a.damage+=n;a.defeated=f.hp===0;}else hits.push({target:f.id,damage:n,heal:0,defeated:f.hp===0});}
  damage=hits.reduce((n,h)=>n+h.damage,0);defeated=hits.filter(h=>h.defeated).map(h=>h.target);if(b.foes[0].hp===0)clearAim(b,b.foes[0]);
  if(['magic','special','team','bond-lantern'].includes(action))for(const h of hits){const f=b.foes.find(x=>x.id===h.target);if(f?.charging){f.charging=false;clearAim(b,f);f.interrupted=true;if(!effects.includes('interrupted'))effects.push('interrupted');}}
 }
 if(action==='fracture'){}else if(['magic','special','heal'].includes(action))c.gauges[actor]=0;else {const gain=chargeGain(s,actor,action);c.gauges[actor]=cl((c.gauges[actor]||0)+gain+(gain>0?campModifiers(s).charge:0));}
 if(action==='team'||pair)c.teamGauge=0;else if(['strike','counter','ward','taranGuard','magic','special'].includes(action))c.teamGauge=cl(c.teamGauge+25);
 const acts=c.participation??={};
 for(const id of action==='reposition'?[]:action==='team'?activeIds(s).filter(id=>member(s,id).hp>0):[actor])acts[id]=(acts[id]||0)+1;
 b.hp=b.foes.reduce((n,f)=>n+f.hp,0);b.turn=(b.turn||0)+1;
 events.push({type:'player',actor,partner:pair?.partner,target:moved?actor:hits[0]?.target??null,position:moved||undefined,armour:armourChange||undefined,action,damage,heal,effects,hits,defeated,outcome:b.hp?'continue':'victory'});
 b.log=name+' '+(armourChange?(armourChange.broken?'shattered '+armourChange.label+'.':'cracked '+armourChange.label+'.'):moved?'moved to '+RANK_LABEL[moved.to]+'.':healing?'restored '+heal+' HP.':'dealt '+damage+' damage.');
 if(!b.hp){events.push({type:'victory',actor,target:null,action:'victory',damage:0,heal:0,effects:[],outcome:'victory'});c.lastEvents=events.map(meta);return 'victory';}
 // The lead and rotating support share ONE reply. Destroying the lead does
 // not award the encounter; the remaining formations still have their turns.
 const responding=nextFoe({...b,turn:b.turn-1}),targetId=actor;
 const f=responding||livingFoes(b)[0];
 if(f.role!=='Lead'&&f.role!=='Boss')b.supportRotation++;
 const enemyEvent={type:'enemy',actor:f.id,target:targetId,damage:0,heal:0,effects:[],outcome:'continue'};
 if(f.interrupted){delete f.interrupted;enemyEvent.action='stagger';enemyEvent.effects=['interrupted'];b.log+=' '+f.name+' loses its charge.';}
 else if(f.role==='Healer'&&(b.healsUsed||0)<2&&b.turn%3===0&&livingFoes(b).some(x=>x.hp<x.maxHp)){
  const ally=livingFoes(b).filter(x=>x.hp<x.maxHp).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0],n=Math.min(3,ally.maxHp-ally.hp);ally.hp+=n;b.hp+=n;b.healsUsed=(b.healsUsed||0)+1;enemyEvent.action='special';enemyEvent.target=ally.id;enemyEvent.heal=n;enemyEvent.hits=[{target:ally.id,damage:0,heal:n,defeated:false}];enemyEvent.effects=['mend'];b.log+=' '+f.name+' repaired '+ally.name+'.';
 }else if(depthCharge(b,f)){f.charging=true;enemyEvent.action='charge';enemyEvent.effects=['charging'];const aimed=declareAim(b,f,aimActor(s,b,actor,activeIds(s),activeIds(s).filter(id=>member(s,id).hp>0),nextFoe));if(aimed){enemyEvent.aim=aimed;enemyEvent.effects.push('Line aimed at '+RANK_LABEL[aimed]);}b.intent=aimed?'Line aimed at '+RANK_LABEL[aimed]+'. Move or defend.':'A heavy surge is coming. Ward or Guard will soften it.';b.log+=' '+f.name+' gathers its strength.';}
 else {const incoming=positionIncoming(b,f,targetId,depthIncoming(b,f,action,stats,guard)),hit=Math.min(member(s,targetId).hp,incoming.damage);setHP(s,targetId,member(s,targetId).hp-hit);enemyEvent.action=f.charging?'surge':'strike';enemyEvent.damage=hit;enemyEvent.hits=[{target:targetId,damage:hit,heal:0,defeated:member(s,targetId).hp===0}];enemyEvent.defeated=member(s,targetId).hp?[]:[targetId];enemyEvent.effects=member(s,targetId).hp?[]:['incapacitated'];if(incoming.effect)enemyEvent.effects.push(incoming.effect);if(f.charging&&b.positioning&&f.id==='foe0'){enemyEvent.aim=b.positioning.aim;clearAim(b,f);}f.charging=false;b.intent=enemy.intent||'';b.log+=' '+f.name+(hit?' hits '+name+' for '+hit+'.':' misses '+name+' outside the aimed rank.');}

 events.push(enemyEvent);
 b.charging=b.foes.some(f=>f.charging&&f.hp>0);
 const ids=activeIds(s),alive=ids.filter(x=>member(s,x).hp>0),priorRound=c.round;
 if(!alive.length){events.push({type:'defeat',actor:f.id,target:null,action:'defeat',damage:0,heal:0,effects:[],outcome:'defeat'});c.lastEvents=events.map(meta);return 'defeat';}
 for(let i=1;i<=ids.length;i++){let j=(ids.indexOf(actor)+i)%ids.length;if(alive.includes(ids[j])){c.activeActor=ids[j];if(j<=ids.indexOf(actor))c.round++;break;}}
 c.lastEvents=events.map(e=>({...meta(e),round:priorRound}));return 'continue';
}
export function resolveTurn(s,action,item,actor,target,enemy,expectedTurn=null){
 if(s.battle?.foes)return resolveFormationTurn(s,action,item,actor,target,enemy,expectedTurn);
 const b=s.battle,c=combat(s);if(!b||!c||(expectedTurn!=null&&expectedTurn!==(b.turn||0)))return false;
 const explicit=actor!=null;actor=explicit?idOf(actor):c.activeActor;
 if(!actor||actor!==c.activeActor||!member(s,actor)?.hp)return false;
 const v=battleView(s),cmd=action==='taranGuard'?'taranGuard':action;
 // Legacy callers did not supply an actor. Preserve their old role-command loop
 // by using the active member’s basic strike when another role is requested.
 if(!explicit&&((cmd==='ward'&&actor!=='iona')||(cmd==='taranGuard'&&actor!=='taran')))action='strike';
 if(!explicit&&cmd==='food'&&!availableFood(s,actor))action='strike';
 if(!v.can[action])return false;
 const name=CHAR[actor].name,stats=memberStats(s,actor),events=[];let damage=0,heal=0,guard=0,effects=[],eventTarget='enemy';
 if(action==='flee'){events.push({type:'flee',actor,target:null,action,damage:0,heal:0,effects:[],outcome:'retreat'});c.lastEvents=events.map(e=>({...e,turn:b.turn||0,round:c.round,gauge:c.gauges[actor],teamGauge:c.teamGauge}));return 'flee';}
 const mode=stance(b);
 if(action==='strike')damage=stats.attack;
 if(action==='counter'){damage=mode==='surge'?stats.attack+2:mode==='armour'?stats.attack:Math.ceil(stats.attack*.65);guard=mode==='surge'?stats.guard+5:stats.guard+1;effects=['counter'];}
 if(action==='ward'){damage=stats.ward;guard=5;effects=['ward'];}
 if(action==='taranGuard'){damage=stats.attack;guard=stats.guard;effects=['guard'];}
 if(action==='magic'){damage=stats.attack+6+(actor==='iona'?stats.ward:0);c.gauges[actor]=0;effects=['resonance'];}
 if(action==='team'){damage=partyMembers(s).filter(x=>x.hp>0).reduce((n,m)=>n+m.stats.attack,0)+8;c.teamGauge=0;effects=['team resonance'];}
 if(action==='food'){
  target=idOf(target??actor);item=item||availableFood(s,actor);if(!member(s,target)?.hp)return false;
  const before=member(s,target).hp;
  if(!consumeFood(s,item,actor,target))return false;heal=member(s,target).hp-before;eventTarget=target;effects=[item];
 }
 // Read the current stance before committing: defence can be offensive, not just a delayed attack.
 if(mode==='armour'&&damage){
  if(['ward','taranGuard','counter','magic','team'].includes(action)){damage=Math.ceil(damage*1.28);effects.push('armour break');}
  else {damage=Math.max(1,Math.floor(damage*.72));effects.push('blocked');}
 }
 if(tactical(b)&&mode==='normal'&&['ward','taranGuard'].includes(action))damage=Math.max(1,Math.ceil(damage*.78));
 if(mode==='exposed'&&damage&&['ward','magic','team'].includes(action)){damage=Math.ceil(damage*1.35);effects.push('weakness');}
 if(mode==='surge'&&action==='counter')effects.push('countered surge');
 if(mode==='surge'&&['magic','team'].includes(action))effects.push('interrupted');
 if(action!=='magic')c.gauges[actor]=cl((c.gauges[actor]||0)+(['ward','taranGuard','counter'].includes(action)?50:40));
 if(action!=='team')c.teamGauge=cl(c.teamGauge+25);
 // Only accepted player actions count, including Ward, Guard, and healing.
 const acts=c.participation??={};
 for(const id of action==='team'?activeIds(s).filter(id=>member(s,id).hp>0):[actor])acts[id]=(acts[id]||0)+1;
 if(damage&&b.fatiguePenalty){damage=fatiguedDamage(b,damage);effects.push('Fatigue −'+Math.round(b.fatiguePenalty*100)+'% attack');}
 damage=Math.min(b.hp,damage);b.hp-=damage;b.turn=(b.turn||0)+1;
 events.push({type:'player',actor,target:eventTarget,action,damage,heal,effects,outcome:b.hp===0?'victory':'continue'});
 b.log=name+' '+(action==='food'?'used '+item+' and restored '+heal+' HP.':action+' dealt '+damage+' damage.');
 if(!b.hp){events.push({type:'victory',actor,target:'enemy',action,damage:0,heal:0,effects:[],outcome:'victory'});c.lastEvents=events.map(e=>({...e,turn:b.turn,round:c.round,gauge:c.gauges[actor],teamGauge:c.teamGauge}));return 'victory';}
 // The enemy answers each living actor. Guarding is useful; charge is an enemy action, not a skipped turn.
 const charging=!!b.charging,targetId=actor;
 if(charging&&tactical(b)&&['magic','team'].includes(action)){
  b.charging=false;b.intent=enemy.intent||'';events.push({type:'enemy',actor:'enemy',target:targetId,action:'stagger',damage:0,heal:0,effects:['interrupted'],outcome:'continue'});b.log+=' '+enemy.name+' loses its charge.';
 }
 else if(enemy.charge&&!charging&&(tactical(b)?b.turn%4===2:b.turn%3===2)){b.charging=true;b.intent='A heavy surge is coming. Ward or Guard will soften it.';events.push({type:'enemy',actor:'enemy',target:targetId,action:'charge',damage:0,heal:0,effects:['charging'],outcome:'continue'});b.log+=' '+enemy.name+' gathers its strength.';}
 else{
  const hit=Math.min(member(s,targetId).hp,Math.max(1,(charging?enemy.charge:enemy.power)-stats.defence-guard));
  setHP(s,targetId,member(s,targetId).hp-hit);b.charging=false;b.intent=enemy.intent||'';
  events.push({type:'enemy',actor:'enemy',target:targetId,action:charging?'surge':'strike',damage:hit,heal:0,effects:member(s,targetId).hp?[]:['incapacitated'],outcome:'continue'});
  b.log+=' '+enemy.name+' hits '+name+' for '+hit+'.';
 }
 const ids=activeIds(s),living=ids.filter(i=>member(s,i).hp>0);
 if(!living.length){events.push({type:'defeat',actor:'enemy',target:null,action:'defeat',damage:0,heal:0,effects:[],outcome:'defeat'});c.lastEvents=events.map(e=>({...e,turn:b.turn,round:c.round,gauge:c.gauges[actor],teamGauge:c.teamGauge}));return 'defeat';}
 const previousRound=c.round,i=ids.indexOf(actor);let next;
 for(let offset=1;offset<=ids.length;offset++){let j=(i+offset)%ids.length;if(living.includes(ids[j])){next=ids[j];if(j<=i)c.round++;break;}}
 c.activeActor=next;c.lastEvents=events.map(e=>({...e,turn:b.turn,round:previousRound,gauge:c.gauges[actor],teamGauge:c.teamGauge}));return 'continue';
}
export function finishBattle(s,outcome){
 const v=battleView(s);s.lastBattle={...v,activeActor:null,phase:'ended',outcome,can:{}};if(s.battle)campBattleEnded(s,outcome);s.battle=null;
}
