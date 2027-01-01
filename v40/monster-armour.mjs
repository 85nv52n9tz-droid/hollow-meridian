import {FUTURE_ARMOURED} from './future-wild-data.mjs';
// Optional weak-part targeting, only on newly created selected wild formations.
// No HP increase, RNG changes, boss gates, or retroactive changes to old fights.
const TYPES=Object.freeze({
 'sluice-mite':['Sluice shell','Iron scrap'],
 'glass-mite':['Prism carapace','Quartz shard'],
 'summit-stalker':['Rock plates','Iron scrap'],
 'coast-stalker':['Tidal plates','Iron scrap'],
 'solace-stalker':['Estuary plates','Iron scrap'],
 'dawn-stalker':['Reef plates','Iron scrap']
});
const cap=2;
export const armourProfile=b=>b?.region==='wild'?TYPES[b.enemyId]||FUTURE_ARMOURED[b.enemyId]||null:b?.region==='futureFieldHunt'&&b.fieldArmour===true?['Regional armour','Iron scrap']:null;
export function installArmour(b){
 const p=armourProfile(b),f=b?.foes?.[0];if(!p||!f||f.hp!==f.maxHp||b.turn!==0||b.armour!==undefined)return false;
 b.armour={version:1,foe:f.id,integrity:cap};return true;
}
export function armourValid(b){
 const a=b?.armour;if(a===undefined)return true;
 return !!a&&armourProfile(b)!==null&&b.foes?.[0]?.id===a.foe&&a.foe==='foe0'&&a.version===1&&Number.isInteger(a.integrity)&&a.integrity>=0&&a.integrity<=cap;
}
export function armourView(b,f){const a=b?.armour,p=armourProfile(b);return a&&p&&f?.id===a.foe?{label:p[0],remaining:a.integrity,max:cap,broken:a.integrity===0,material:p[1],targetable:f.hp>0&&a.integrity>0}:null;}
export const shellBroken=(b,f)=>armourView(b,f)?.broken===true;
export const canFracture=(b,f)=>armourView(b,f)?.targetable===true;
export function fracture(b,f){
 if(!canFracture(b,f))return null;
 const a=b.armour;--a.integrity;
 return {target:f.id,remaining:a.integrity,max:cap,broken:a.integrity===0,label:armourProfile(b)[0]};
}
// An intact shell retains all V25 tuning. Breaking removes its armour stance,
// modestly opens physical damage and reduces its outgoing damage; charge
// and guard rules continue as usual. Common salvage replaces a duplicate roll.
export function shellSalvage(b,d){return armourValid(b)&&b?.armour?.integrity===0&&armourProfile(b)?.[1]===d.drop?d.drop:null;}
