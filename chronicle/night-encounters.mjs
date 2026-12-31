import {climateSeason,clockLight} from './campaign-climate.mjs';
// Battle weather is sampled once at encounter entry from the authoritative
// campaign clock. Pre-season battles with only a night flag preserve old stats.
export const battleLight=s=>s.worldClimate?clockLight(s):s.worldPhase?.light==='night'?'night':'day';
const boss=b=>['hunt','chapter34','deepDungeon','futureFieldHunt','futureChapter'].includes(b.region);
const seasonal=['spring','summer','autumn','winter'];
const seasonFactor=b=>(boss(b)?{spring:.98,summer:1,autumn:.96,winter:.94}:{spring:.96,summer:1,autumn:.93,winter:.88})[b?.seasonAtStart]??1;
const hpFactor=b=>seasonFactor(b)*(b?.phaseAtStart==='night'?(boss(b)?1.08:1.12):1);
const attackFactor=b=>seasonFactor(b)*(b?.phaseAtStart==='night'?(boss(b)?1.06:1.10):1);
export function nightBattleMax(b,base){return Math.round(base*hpFactor(b))}
export function nightBattleValid(b){return !b||(b.phaseAtStart===undefined||['day','night'].includes(b.phaseAtStart))&&(b.seasonAtStart===undefined||seasonal.includes(b.seasonAtStart)&&['day','night'].includes(b.phaseAtStart))}
export function applyNightBattle(s,b=s.battle){
 if(!b||b.phaseAtStart!==undefined||b.turn!==0||!b.foes?.length||b.hp!==b.maxHp||b.foes.some(f=>f.hp!==f.maxHp))return;
 b.phaseAtStart=battleLight(s);b.seasonAtStart=climateSeason(s);
 const max=nightBattleMax(b,b.maxHp),ratio=max/b.maxHp,raw=b.foes.map(f=>f.maxHp*ratio),sizes=raw.map(v=>Math.max(1,Math.floor(v)));
 let left=max-sizes.reduce((a,v)=>a+v,0);
 // Largest remainders preserve the exact shared HP budget in every season;
 // no foe is removed by winter scaling and authored roles stay intact.
 const order=b.foes.map((_,i)=>i).sort((i,j)=>(raw[j]-sizes[j])-(raw[i]-sizes[i])||i-j);
 for(let i=0;i<left;i++)sizes[order[i%order.length]]++;
 while(left<0){const i=[...order].reverse().find(i=>sizes[i]>1);if(i===undefined)break;sizes[i]--;left++}
 for(let i=0;i<b.foes.length;i++){const f=b.foes[i];f.hp=f.maxHp=sizes[i];f.power=Math.max(1,Math.round(f.power*attackFactor(b)));f.charge=Math.max(1,Math.round(f.charge*attackFactor(b)))}
 b.hp=b.maxHp=sizes.reduce((a,v)=>a+v,0);
}
// Call once when either the existing phase selector or future continuous clock
// crosses from daylight into night. Queued notice survives until one dismissal.
export const NIGHT_WARNING='Careful out there. Enemies are stronger after dark. You can flee from wild fights or rest until morning.';
export function queueNightWarning(s,from,to){if(from==='night'||to!=='night'||s.nightWarning!==undefined)return false;s.nightWarning='pending';return true}
export function nightWarningPending(s){return s.nightWarning==='pending'}
export function dismissNightWarning(s){if(!nightWarningPending(s))return false;s.nightWarning='dismissed';return true}
export function nightWarningValid(s){return [undefined,'pending','dismissed'].includes(s.nightWarning)&&[undefined,'pending','dismissed'].includes(s.winterWarning)}
export const WINTER_WARNING='Winter’s cold weakens enemies slightly; they remain stronger after dark.';
export function queueWinterWarning(s){if(s.winterWarning!==undefined||climateSeason(s)!=='winter')return false;s.winterWarning='pending';return true}
export function winterWarningPending(s){return s.winterWarning==='pending'}
export function dismissWinterWarning(s){if(!winterWarningPending(s))return false;s.winterWarning='dismissed';return true}
