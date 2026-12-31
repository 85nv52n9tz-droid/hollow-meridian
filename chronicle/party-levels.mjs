// Individual progression, preserving the prior per-class HP and stat curves.
// Old saves have no companion level/XP; migration initializes at Cael’s
// previously shared level and progress exactly once, never subtracting HP.
export const growthActive=s=>!!s?.hero;
export const earnedLevel=(s,id='cael')=>Math.min(100,Math.max(1,Number.isInteger((id==='cael'?s.hero:s.members?.[id])?.level)?(id==='cael'?s.hero:s.members[id]).level:(s.hero?.level||1)));
export const levelXPNeeded=level=>level<100?level*10:0;
export const companionHPBonus=(level,id)=>Math.max(0,level-1)*(id==='iona'?2:id==='taran'?3:0);
const zero=()=>({attack:0,defence:0,ward:0,guard:0});
export function growthStats(s,id){
 const n=earnedLevel(s,id)-1,role=Math.floor(n/3);
 return {...zero(),...(id==='cael'?{attack:role}:id==='iona'?{ward:role}:id==='taran'?{guard:role,defence:Math.floor(n/5)}:{})};
}
export function syncCompanionLevel(s,id,m){
 if(!m||!['iona','taran'].includes(id))return;
 if(!Number.isInteger(m.level)){
  m.level=earnedLevel(s);m.xp=m.level>=100?0:Math.max(0,Math.min(m.level*10-1,Math.floor(s.hero.xp||0)));
 }
 if(!Number.isInteger(m.xp)||m.xp<0)m.xp=0;
 if(m.level===100)m.xp=0;
 const bonus=companionHPBonus(m.level,id);
 const granted=Number.isInteger(m.levelHpBonus)&&m.levelHpBonus>=0?m.levelHpBonus:0;
 const delta=Math.max(0,bonus-granted);
 if(delta){m.maxHp+=delta;if(m.hp>0)m.hp=Math.min(m.maxHp,m.hp+delta)}
 m.levelHpBonus=Math.max(granted,bonus);
}
export function grantMemberXP(m,id,amount){
 // No XP accumulation beyond the cap. A knockout is not healed by levelling.
 if(!m||!Number.isSafeInteger(amount)||amount<=0)return 0;
 if(m.level>=100){m.xp=0;return 0}
 if(!Number.isSafeInteger(m.xp)||m.xp<0)m.xp=0;
 const before=m.level;
 m.xp+=amount;
 while(m.level<100&&m.xp>=levelXPNeeded(m.level)){
  m.xp-=levelXPNeeded(m.level);m.level++;
  const delta=id==='cael'?4:id==='iona'?2:3;
  m.maxHp+=delta;if(m.hp>0)m.hp=Math.min(m.maxHp,m.hp+delta);
  if(id!=='cael')m.levelHpBonus=(m.levelHpBonus||0)+delta;
 }
 if(m.level===100)m.xp=0;
 return m.level-before;
}
export const progressionValid=m=>m.level===undefined&&m.xp===undefined||Number.isInteger(m.level)&&m.level>=1&&m.level<=100&&Number.isSafeInteger(m.xp)&&m.xp>=0&&m.xp<(m.level<100?m.level*10:1);
