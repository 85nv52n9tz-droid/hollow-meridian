// Route only new earned loot, never an existing inventory or a chosen purchase.
// A future role item whose owner is not yet recruited stays safely in the
// leader's bag for transfer later. Existing gear and saves are unaffected.
import {PARTY_EQUIPMENT,partyMembers,memberInventory} from './party.mjs';
export function grantLoot(s,item,n=1){
 if(!Number.isSafeInteger(n)||n<1||typeof item!=='string'||!item)return null;
 const members=partyMembers(s),d=Object.hasOwn(PARTY_EQUIPMENT,item)?PARTY_EQUIPMENT[item]:null,restricted=d?.role||d?.wearer||null;
 const member=members.find(m=>m.id===restricted)||members.find(m=>m.id==='cael')||members[0];
 if(!member)return null;
 const bag=memberInventory(s,member.id),prior=Object.hasOwn(bag,item)&&Number.isSafeInteger(bag[item])&&bag[item]>=0?bag[item]:0;
 if(!Number.isSafeInteger(prior+n))return null;
 Object.defineProperty(bag,item,{value:prior+n,writable:true,enumerable:true,configurable:true});
 return {item,quantity:n,recipient:member.id,name:member.name.split(' ')[0],restricted};
}
export const lootLabel=r=>r?r.item+' → '+r.name+'’s bag':'';
