// Combat only: this reads the authoritative active-awake game-minute clock.
 // Old save battles have no snapshot and retain their original damage budget.
export function fatiguePenaltyForAwakeMinutes(minutes){
 if(!Number.isFinite(minutes)||minutes<2880)return 0;
 const pct=minutes<4320?15+Math.floor((minutes-2880)*20/1440):35+Math.min(5,Math.floor((minutes-4320)*5/720));
 return Math.min(40,pct)/100;
}
export function snapshotFatigue(s,b=s.battle){
 if(!b||b.fatiguePenalty!==undefined)return;
 b.fatiguePenalty=fatiguePenaltyForAwakeMinutes(s.worldClimate?.awake??0);
}
export function fatigueBattleValid(b){return !b||b.fatiguePenalty===undefined||Number.isFinite(b.fatiguePenalty)&&b.fatiguePenalty>=0&&b.fatiguePenalty<=.4&&Math.abs(Math.round(b.fatiguePenalty*100)-b.fatiguePenalty*100)<1e-7}
export function fatiguedDamage(b,damage){
 if(!damage||!b?.fatiguePenalty)return damage;
 return Math.max(1,Math.round(damage*(1-b.fatiguePenalty)));
}
