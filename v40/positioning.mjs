import {FUTURE_POSITION} from './future-wild-data.mjs';
// V25 optional ranks. Persist only within eligible real battle formations.
// No extra enemy actions; no XP/charge for repositioning; old fights unchanged.
export const RANKS=Object.freeze(['front','mid','cover']);
export const RANK_LABEL=Object.freeze({front:'Front',mid:'Mid',cover:'Cover'});
const roles=['cael','iona','taran'];
const eligibleBoss=new Set(['green-warden','glass-sentinel','glass-keeper','tide-sentinel','chalk-keeper','dawn-warden','vault-keeper','echo-warden','reef-keeper']);
const eligibleWild=new Set(['summit-stalker','coast-stalker','solace-stalker','dawn-stalker']);
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
export const positionEligible=b=>!!b&&((b.region==='chapter34'&&eligibleBoss.has(b.enemyId))||(b.region==='wild'&&(eligibleWild.has(b.enemyId)||FUTURE_POSITION[b.enemyId]))||(b.region==='deepDungeon'&&b.huntChapter>=3)||(b.region==='futureFieldHunt'&&b.huntChapter>=8));
export function installPositions(s,b){
 if(!b?.foes||b.positioning||!positionEligible(b))return false;
 // All start in Mid: ordinary play is unchanged until a player chooses cover
 // or a warned line surge. No forced initial penalty on old tactics.
 b.positioning={version:1,ranks:Object.fromEntries(roles.filter((id,i)=>s.party.includes(['Cael Venn','Iona','Taran'][i])).map(id=>[id,'mid'])),aim:null};
 return true;
}
export function positionValid(b){
 const p=b?.positioning;if(p===undefined)return true;
 return !!(p&&positionEligible(b)&&b.foes&&p.version===1&&Object.keys(p).every(k=>['version','ranks','aim'].includes(k))&&p.ranks&&Object.keys(p.ranks).length>=1&&Object.keys(p.ranks).length<=3&&Object.entries(p.ranks).every(([id,r])=>roles.includes(id)&&RANKS.includes(r))&&(p.aim===null||RANKS.includes(p.aim)&&b.foes[0]?.charging&&b.foes[0]?.hp>0));
}
export const rankOf=(b,id)=>b?.positioning?.ranks[id]||null;
export function positionView(b,actor,next=null){
 if(!b?.positioning)return null;const p=b.positioning,rank=rankOf(b,actor);
 const aimed=next?.id==='foe0'&&next.charging&&next.hp>0?p.aim:null;
 return {ranks:{...p.ranks},active:actor,rank,aim:p.aim,aimedBy:next?.id==='foe0'&&aimed?'foe0':null,threat:aimed,threatens:!!aimed&&rank===aimed,options:RANKS.filter(x=>rank&&Math.abs(RANKS.indexOf(x)-RANKS.indexOf(rank))===1),hint:aimed?(rank===aimed?'Line aimed at '+RANK_LABEL[aimed]+'. Move one rank or defend.':'Line aimed at '+RANK_LABEL[aimed]+'. Your rank is clear.'):'Front strengthens Attack by 1; Cover softens ordinary hits by 2 but weakens Attack by 2.'};
}
export function reposition(b,id,to){
 const from=rankOf(b,id);if(!from||!RANKS.includes(to)||Math.abs(RANKS.indexOf(to)-RANKS.indexOf(from))!==1)return null;
 b.positioning.ranks[id]=to;return {from,to};
}
export function declareAim(b,f,nextActor){
 if(b.positioning&&f.id==='foe0')b.positioning.aim=rankOf(b,nextActor)||'mid';
 return b.positioning&&f.id==='foe0'?b.positioning.aim:null;
}
export function clearAim(b,f){if(b.positioning&&f?.id==='foe0')b.positioning.aim=null;}
export function positionAttack(b,id,action,amount){
 if(!b.positioning||action!=='strike'||amount<=0)return amount;
 return Math.max(1,amount+(rankOf(b,id)==='front'?1:rankOf(b,id)==='cover'?-2:0));
}
export function positionIncoming(b,f,id,base){
 if(!b.positioning)return {damage:base,effect:null};
 if(f.id==='foe0'&&f.charging&&b.positioning.aim&&rankOf(b,id)!==b.positioning.aim)return {damage:0,effect:'line evaded'};
 if(!f.charging&&rankOf(b,id)==='cover'){const damage=Math.max(1,base-2);return {damage,effect:damage<base?'cover −'+(base-damage):null};}
 return {damage:base,effect:null};
}
// Predict the next actor who will face a lead reply (one shared reply slot).
// Aim stays saved once announced even if participants later die or move.
export function aimActor(s,b,actor,activeIds,aliveIds,nextFoe){
 const ids=activeIds.filter(id=>aliveIds.includes(id)),start=ids.indexOf(actor);
 if(start<0||!ids.length)return actor;let rotation=b.supportRotation||0;
 for(let step=0;step<ids.length*4;step++){
  const candidate=nextFoe({...b,turn:(b.turn||0)+step,supportRotation:rotation});
  const next=ids[(start+1+step)%ids.length];
  if(candidate?.id==='foe0')return next;
  if(candidate&&candidate.id!=='foe0')rotation++;
 }
 return ids[(start+1)%ids.length];
}
