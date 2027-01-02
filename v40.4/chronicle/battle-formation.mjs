import {snapshotFatigue,fatigueBattleValid} from './battle-fatigue.mjs';
import {applyNightBattle,nightBattleValid} from './night-encounters.mjs';
import {armourValid,armourView} from './monster-armour.mjs';
import {installPositions,positionValid} from './positioning.mjs';
import {depthStance,depthHint} from './tactical-depth.mjs';
// Authoritative encounter formations. Max HP/loot budget remains the original
// encounter; split across foes rather than multiplying incoming damage/rewards.
const support=[
 {kind:'glass-wisp',name:'Lantern Wisp',role:'Hexer',art:'glass-wisp',factor:.62},
 {kind:'glass-mite',name:'Armoured Mite',role:'Bruiser',art:'glass-mite',factor:.76},
 {kind:'road-raider',name:'Road Duelist',role:'Duelist',art:'road-raider',factor:.68},
 {kind:'mire-sprite',name:'Reed Mender',role:'Healer',art:'mire-sprite',factor:.49}
];
const mapChapter={trail:1,reedMarsh:1,sluiceCore:1,saltRoad:2,hollowCave1:2,hollowCave2:2,hollowCave3:2,mountainPass:2,greenway:3,mossfen:3,briarhill:3,aqueduct:3,aqueductVault:3,highlandRoad:4,glassCave1:4,glassCave2:4,starChamber:4};
function chapterFor(s){return s.battle?.huntChapter||({huntReedDen:1,huntSaltHollow:2,huntMossBurrow:3,huntGlassFault:4,huntChalkGrotto:5,huntCopperSink:6,huntReefPocket:7})[s.map]||mapChapter[s.map]||(/^coast/.test(s.map)?5:/^solace/.test(s.map)?6:/^dawn/.test(s.map)?7:1)}
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0;};
const isBoss=b=>b.region==='chapter34'||b.region==='chapter2'&&/keeper|sentinel/.test(b.enemyId||'')||b.region==='riverlands'&&b.enemyId==='watcher';
function soloArt(b){return /reed|husk/.test(b.enemyId||'')?'mire-sprite':/mite/.test(b.enemyId||'')?'glass-mite':/shade|wisp/.test((b.enemyId||'')+' '+b.name.toLowerCase())?'glass-wisp':'glass-keeper'}
export function makeFormation(s,enemy,{deferNight=false}={}){
 const b=s.battle;if(!b||b.foes||!Number.isInteger(b.hp)||!Number.isInteger(b.maxHp)||b.hp!==b.maxHp||b.maxHp<1)return;
 const chapter=chapterFor(s),h=hash([s.map,s.hero.x,s.hero.y,s.wild?.seed??0,b.enemyId??b.name].join('|'));
 let count=chapter<=1?1:chapter===2?2+h%2:4+h%2;count=Math.min(count,Math.max(1,Math.floor(b.maxHp/2)));
 const boss=isBoss(b),leadHP=count===1?b.maxHp:Math.max(1,Math.min(b.maxHp-(count-1),Math.round(b.maxHp*(boss?.66:chapter===2?.62:.52))));
 const rem=b.maxHp-leadHP,base=count>1?Math.floor(rem/(count-1)):0,extra=count>1?rem%(count-1):0;
 // Formation composition is deterministic without using any rare-roll RNG.
 // Always preserve original lead's identity and exact original reward provenance.
 const lead={id:'foe0',enemyId:b.enemyId??'river-shade',name:b.name,role:boss?'Boss':'Lead',hp:leadHP,maxHp:leadHP,art:count===1?soloArt(b):'glass-keeper',power:Math.ceil(enemy.power),charge:Math.ceil(enemy.charge??enemy.power),charging:!!b.charging};
 const foes=[lead];
 for(let i=1;i<count;i++){
  const a=support[(i-1+h%4)%4],maxHp=base+Number(i<=extra);
  foes.push({id:'foe'+i,enemyId:a.kind,name:a.name,role:a.role,art:a.art,hp:maxHp,maxHp,power:Math.max(1,Math.round(enemy.power*a.factor)),charge:Math.max(1,Math.round((enemy.charge??enemy.power)*a.factor)),charging:false});
 }
 b.foes=foes;b.formationVersion=1;b.supportRotation=0;b.enemyNext=foes.length>1?foes[1].id:'foe0';installPositions(s,b);snapshotFatigue(s,b);if(!deferNight)applyNightBattle(s,b);
}
export function formationValid(b){
 if(!armourValid(b)||!nightBattleValid(b)||!fatigueBattleValid(b))return false;
 if(!b||b.foes===undefined)return b?.positioning===undefined;
 if(!positionValid(b))return false;
 if(b.formationVersion!==1||!Array.isArray(b.foes)||b.foes.length<1||b.foes.length>5||!Number.isInteger(b.supportRotation)||b.supportRotation<0||b.healsUsed!==undefined&&(!Number.isInteger(b.healsUsed)||b.healsUsed<0||b.healsUsed>2))return false;
 return b.foes.every((f,i)=>f&&f.id==='foe'+i&&typeof f.name==='string'&&typeof f.enemyId==='string'&&['Boss','Lead','Hexer','Bruiser','Duelist','Healer'].includes(f.role)&&['glass-keeper','glass-wisp','glass-mite','road-raider','mire-sprite'].includes(f.art)&&Number.isInteger(f.hp)&&Number.isInteger(f.maxHp)&&f.maxHp>0&&f.hp>=0&&f.hp<=f.maxHp&&Number.isInteger(f.power)&&f.power>0&&Number.isInteger(f.charge)&&f.charge>0&&typeof f.charging==='boolean'&&(f.interrupted===undefined||typeof f.interrupted==='boolean'))&&b.foes.reduce((n,f)=>n+f.hp,0)===b.hp&&b.foes.reduce((n,f)=>n+f.maxHp,0)===b.maxHp;
}
export const livingFoes=b=>b.foes?.filter(f=>f.hp>0)||[];
export function nextFoe(b){
 const living=livingFoes(b);if(!living.length)return null;
 // One enemy reply to each accepted player turn. Alternate lead and one
 // support; all surviving supports rotate through the same shared slot.
 const lead=living.find(f=>f.id==='foe0'),rest=living.filter(f=>f.id!=='foe0');
 if(!rest.length)return lead;
 if(lead&&(b.turn||0)%2===1)return lead;
 return rest[(b.supportRotation||0)%rest.length];
}
export function enemyStance(b,f){return depthStance(b,f)}
export function formationView(b){return b.foes.map(f=>({...f,alive:f.hp>0,stance:enemyStance(b,f),tactics:depthHint(b,f),armour:armourView(b,f)}))}

