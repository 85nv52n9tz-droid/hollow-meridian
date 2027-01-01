import {partyMembers} from './party.mjs';
// Read-only receipts. XP rolls over when a level is crossed (riverlands.awardXP).
// Include all party bags while retaining the old [item, quantity] row format;
// old pending victory receipts remain readable without the optional owner list.
export function partyProgress(s){
 const copy=JSON.parse(JSON.stringify(s));
 return Object.fromEntries(partyMembers(copy).map(m=>[m.id,{id:m.id,name:m.name,level:m.level,xp:m.xp,maxHp:m.maxHp,stats:{...m.stats}}]));
}
export function levelChanges(before,after){
 const out=[];
 for(const [id,a] of Object.entries(after)){
  const b=before?.[id];if(!b)continue;
  // XP rollover: recover the total earned across each consumed threshold.
  let xp=a.xp-b.xp;for(let i=b.level;i<a.level;i++)xp+=10*i;
  const gains={maxHp:a.maxHp-b.maxHp};
  for(const key of ['attack','defence','ward','guard'])gains[key]=(a.stats[key]||0)-(b.stats[key]||0);
  if(xp>0||a.level>b.level)out.push({id,name:a.name,xp:Math.max(0,xp),from:b.level,to:a.level,gains});
 }
 return out;
}
export function ledger(s){
 const {gold,xp=0,level}=s.hero;
 const items={...s.inventory};
 const bags={cael:items,...Object.fromEntries(Object.entries(s.members||{}).map(([id,m])=>[id,{...m.inventory}]))};
 return {gold,xp,level,items,bags,party:partyProgress(s)};
}
export function receipt(before,s,name){
 const after=ledger(s);
 let xp=after.xp-before.xp;
 for(let i=before.level;i<after.level;i++)xp+=10*i;
 const loot=[],lootRecipients=[];
 const prev=before.bags||{cael:before.items||{}};
 for(const [member,bag] of Object.entries(after.bags)){
  for(const [id,n] of Object.entries(bag)){
   const delta=n-(prev[member]?.[id]||0);
   if(delta>0){loot.push([id,delta]);lootRecipients.push(member);}
  }
 }
 return {name,loot,lootRecipients,coins:after.gold-before.gold,xp,from:before.level,to:after.level,members:levelChanges(before.party,after.party)};
}
export function lootRecipientLabel(receipt,index,members){
 const owner=receipt.lootRecipients?.[index]||'cael';
 return (members.find(m=>m.id===owner)?.name?.split(' ')[0]||owner)+'’s bag';
}
