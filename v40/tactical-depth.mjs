import {shellBroken,armourView} from './monster-armour.mjs';
// Readable enemy behavior, deterministic and independent of loot RNG.
// Profiles affect how a foe takes or delivers damage, never HP or reward amounts.
const bosses=Object.freeze({
 watcher:['Silt armour','Armour yields to Counter or Ward.','sluice'],
 'cave-keeper':['Crystalline shell','Break its shell before the charge.','shell'],
 'survey-sentinel':['Survey beam','Counter, Ward or Guard the beam.','beam'],
 'green-warden':['Root pressure','Guard the heavy roots; remove support.','roots'],
 'glass-sentinel':['Prism refraction','Ward or magic exploits its exposed prism.','prism'],
 'glass-keeper':['Crystal core','Break armour, then exploit the core.','shell'],
 'tide-sentinel':['Tide surge','Counter or Guard the tide; Ward also protects.','tide'],
 'chalk-keeper':['Chalk plates','Counter or Guard fractures its chalk plates.','shell'],
 'dawn-warden':['Dawn flare','Ward or magic exposes the flare; defeat its healer.','flare'],
 'vault-keeper':['Vault lock','Guard or Counter the lock and exploit armour.','shell'],
 'echo-warden':['Echo pressure','Guard the echo; magic interrupts a surge.','echo'],
 'reef-keeper':['Reef shell','Break armour, then attack the exposed heart.','shell']
});
const charged=['magic','special','team','bond-lantern'];
const physical=['counter','taranGuard'];
export function foeProfile(b,f){
 const id=f.enemyId||'',boss=bosses[id];
 if(boss)return {label:boss[0],hint:boss[1],kind:boss[2],boss:true,phase:f.hp*2<=f.maxHp?2:1};
 if(f.role==='Healer')return {label:'Restoring ally',hint:'Defeat the mender before it restores injured foes.',kind:'mender',phase:1};
 if(f.role==='Hexer'||/wisp|sprite|reed/.test(id))return {label:'Magical core',hint:'Ward or Magic is effective against its core.',kind:'spirit',phase:1};
 if(f.role==='Bruiser'||/mite|keeper|stalker|warden/.test(id))return {label:'Hardened shell',hint:'Counter or Guard breaks the armour.',kind:'shell',phase:1};
 return {label:'Open stance',hint:'Strike when open; Counter or Guard a surge.',kind:'duelist',phase:1};
}
export function depthStance(b,f){
 if(!f)return 'normal';if(f.charging)return 'surge';if(shellBroken(b,f))return 'exposed';
 const p=foeProfile(b,f),t=b.turn||0;
 if(p.kind==='shell'||p.kind==='sluice')return t%3===0?'armour':t%3===1&&p.boss?'exposed':'normal';
 if(p.kind==='prism'||p.kind==='flare'||p.kind==='spirit')return t%3===1?'armour':t%3===2?'exposed':'normal';
 if(p.kind==='roots'||p.kind==='tide'||p.kind==='echo')return t%4===1?'armour':t%4===3&&p.phase===2?'exposed':'normal';
 return 'normal';
}
export function depthDamage(b,f,action,amount,aoe=false){
 if(!f||!amount||aoe)return {damage:amount,effect:null};
 const p=foeProfile(b,f),stance=depthStance(b,f);
 let factor=1,effect=null;
 if(shellBroken(b,f))return {damage:Math.max(1,Math.round(amount*1.12)),effect:'exposed plates'};
 if(stance==='armour'){
  const breaks=physical.includes(action)||action==='ward'||charged.includes(action);
  factor=breaks?1.31:.58;
  if(p.kind==='prism'||p.kind==='flare'){if(action==='ward'||charged.includes(action))factor=1.46;else if(!breaks)factor=.54;}
  effect=breaks?'armour break':'blocked';
 }else if(stance==='exposed'&&(action==='ward'||charged.includes(action))){factor=1.40;effect='weakness';}
 else if(p.kind==='spirit'&&action==='ward'){factor=1.24;effect='weakness';}
 else if(p.kind==='shell'&&physical.includes(action)){factor=1.16;effect='weakness';}
 return {damage:Math.max(1,Math.round(amount*factor)),effect};
}
export function depthCharge(b,f){
 const p=foeProfile(b,f),t=b.turn||0;
 if(f.charge<=f.power||f.charging)return false;
 if(p.boss){
  if(p.kind==='beam')return t%3===2||p.phase===2&&t%4===0;
  if(p.kind==='prism'||p.kind==='flare')return t%4===2||p.phase===2&&t%4===0;
  if(p.kind==='shell'||p.kind==='sluice')return t%4===2;
  return t%4===2||p.phase===2&&t%4===0;
 }
 return t%4===2;
}
export function depthIncoming(b,f,action,stats,guard){
 const p=foeProfile(b,f);
 const defended=action==='counter'||action==='ward'||action==='taranGuard';
 const surge=f.charging;
 const extra=surge?(p.boss?(p.phase===2?5:3)+(p.kind==='tide'?1:0):2):p.kind==='roots'&&p.phase===2?1:p.kind==='echo'&&p.phase===2&&b.foes?.some(x=>x.id!==f.id&&x.hp>0)?2:0;
 const protection=surge&&defended?3+(p.kind==='beam'&&action==='counter'?2:p.kind==='roots'&&action==='taranGuard'?2:p.kind==='flare'&&action==='ward'?2:0):0;
 // Ignore a telegraphed boss surge and it hurts; protection converts it into
 // a manageable turn. One shared enemy reply remains the maximum.
 return Math.max(1,(surge?f.charge:f.power)+extra-stats.defence-guard-protection-(shellBroken(b,f)?2:0));
}
export function depthHint(b,f){const a=armourView(b,f);if(a?.targetable)return {...foeProfile(b,f),stance:depthStance(b,f),label:a.label,hint:f.charging?'Surge next reply: Counter, Ward or Guard; charged magic interrupts.':'Strike plate twice (two turns); '+a.material+' only upon victory.'};if(a?.broken)return {...foeProfile(b,f),stance:depthStance(b,f),label:'Shattered '+a.label,hint:f.charging?'Surge next reply: Counter, Ward or Guard; charged magic interrupts.':'Exposed: +12% single-target damage and weaker enemy hits.'};const p=foeProfile(b,f),phaseHints={beam:'Phase II: Counter is especially effective against the beam.',prism:'Phase II: the prism surges more often; Ward breaks its armour.',flare:'Phase II: Ward is especially effective against the flare.',roots:'Phase II: heavy roots hit harder; Taran protects against the surge.',tide:'Phase II: the tide surge hits harder; interrupt or defend.',echo:'Phase II: surviving allies amplify its echo; remove support.',shell:'Phase II: the shell remains vulnerable to break skills.',sluice:'Phase II: keep breaking the silt armour.'};return {...p,stance:depthStance(b,f),hint:f.charging?'Surge next reply: Counter, Ward or Guard; charged magic interrupts.':p.phase===2?phaseHints[p.kind]||p.hint:p.hint}}
