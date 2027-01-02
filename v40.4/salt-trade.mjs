import {FUTURE_SHOPS,FUTURE_RECIPES,FUTURE_SELL,FUTURE_BUY,futureReached} from './future-economy.mjs';
import {futureReadyKit} from './future-economy-hooks.mjs';
import {refugeTradeReady,refugeTradeAccess} from './expedition-refuge.mjs';
import {buildClearTemper} from './progression-builds.mjs';
import {CHAPTER57_RECIPES,CHAPTER57_SELL,CHAPTER57_BUY,CHAPTER57_SHOPS} from './chapter57-items.mjs';
import {meetsWeaponLevel} from './weapon-levels.mjs';
import {CHAPTER34_RECIPES,CHAPTER34_SELL} from './chapter34-items.mjs';
import {SALT_GEAR} from './salt-items.mjs';
import {CROPS} from './allotment-prototype.mjs';
import {partyMembers,memberInventory,memberEquipment,PARTY_EQUIPMENT} from './party.mjs';
export const SALT_RECIPES={
 blade:{base:'Riverwarden blade',output:'Saltforged blade',cost:8,materials:{'Iron scrap':2,'Silt crystal':1}},
 staff:{base:'Lantern staff',output:'Quartz lantern staff',cost:6,materials:{'Quartz shard':1,'River glass':1}},
 boots:{base:'Towpath boots',output:'Ridgewalker boots',cost:5,materials:{'Iron scrap':1,'River glass':1}},
 ...CHAPTER34_RECIPES,...CHAPTER57_RECIPES,...FUTURE_RECIPES
};
export const SALT_BUY={'Iron scrap':4,'Quartz shard':6,'River glass':4,'Silt crystal':7,'River tonic':6,'Honey bun':3};
// Every current regular item has a deliberate resale price. The farm produce
// prices match the allotment market; seeds sell below their purchase prices.
export const SALT_SELL=Object.freeze({'Miner’s keepsake':7,'Iron scrap':1,'Quartz shard':2,'River glass':1,'Silt crystal':3,'River tonic':2,'Honey bun':1,'Hearth broth':2,
 'Wayfarer cap':2,'Brass buckler':3,'Towpath boots':2,'Traveler’s blade':3,'Surveyor’s coat':2,'Archivist charm':3,
 'Ferry knife':4,'Reedguard coat':4,'Reedwoven band':3,'Riverwarden blade':5,'Lantern staff':2,
 'Archivist robes':2,'Boat pole':2,'Ferry jacket':2,'Foothill compass blade':6,'Ridgewood pole':5,
 'Saltforged blade':8,'Quartz lantern staff':6,'Ridgewalker boots':5,'Wispglass talisman':4,
 ...CHAPTER34_SELL,...CHAPTER57_SELL,...FUTURE_SELL,'Reedlight mantle':7,'Saltglass buckler':10,'Briarwind blade':14,'Moonprism staff':16,'Skyiron pole':16,
 ...Object.fromEntries(Object.values(CROPS).flatMap(c=>[[c.name,c.sell],[c.seed,Math.max(1,Math.floor(c.cost/2))]]))
});
export const STORY_ITEMS=new Set(['Lost survey case','Charcoal map','Archive passage slip','Mira’s note','Wayfinder compass','Floodgate crank','Waterlogged letter','Sluice seal','Brackenford chart']);
const compatible=(d,m)=>d&&(!(d.role||d.wearer)||(d.role||d.wearer)===m.id);
// Keep only the last irreplaceable recipe input; ordinary duplicate items may be
// sold even when the other copy is equipped. Shared inventory and gear are read
// from the exact same party model used by forge/equip/transfer.
export function saleOffer(s,id,member,members=partyMembers(s)){
 const m=members.find(x=>x.id===member),quantity=owned(m?.inventory,id);
 const cost=Object.hasOwn(SALT_SELL,id)?SALT_SELL[id]:0;
 const offer=(available,reason='')=>({quantity,cost,available,reason,enabled:available>0&&cost>0});
 if(!quantity)return offer(0,'Not in this bag');
 if(STORY_ITEMS.has(id))return offer(0,'Story / quest item — kept for your journey');
 if(!cost)return offer(0,'Not traded at this workshop');
 let available=Math.max(0,free(m,id));
 if(!available)return offer(0,'Equipped — remove it before selling');
 for(const recipe of Object.values(SALT_RECIPES).filter(r=>(r.bases||[r.base]).includes(id))){
  const total=members.reduce((n,p)=>n+owned(p.inventory,id),0);
  const otherBase=(recipe.bases||[recipe.base]).some(base=>base!==id&&members.some(p=>owned(p.inventory,base)>0));
  const upgraded=members.some(p=>owned(p.inventory,recipe.output)>0);
  // Only keep the older/known recipe base, not a speculative higher tier in
  // the Salt Mill. Protect one input across the party when that workshop is available.
  if(!upgraded&&!otherBase&&(!recipe.tier||tradeLocation(s)?.tier>=recipe.tier))available=Math.min(available,Math.max(0,total-1));
  if(!available)return offer(0,'Last forge upgrade base — keep to upgrade');
 }
 const d=PARTY_EQUIPMENT[id];
 if(d&&['weapon','armour'].includes(d.slot)&&compatible(d,m)){
  const alternative=members.some(p=>Object.keys(p.inventory).some(other=>other!==id&&PARTY_EQUIPMENT[other]?.slot===d.slot&&compatible(PARTY_EQUIPMENT[other],m)&&(p.id===m.id?owned(p.inventory,other)>0:free(p,other)>0)));
  if(!alternative){
   // Never sell the last usable weapon/armour in this member’s bag unless an
   // eligible spare exists elsewhere; this applies only to the final copy.
   available=Math.min(available,Math.max(0,quantity-1));
   if(!available)return offer(0,'Last usable '+(d.slot==='weapon'?'weapon':'armour')+' — keep fighting gear');
  }
 }
 return offer(available);
}
const LOCATIONS={...FUTURE_SHOPS,
 millWorkshop:{tier:2,merchant:'merrit',bench:'smithBench',title:'Salt Mill workshop',label:'Merrit · Salt Mill'},
 briarworkshop:{tier:3,merchant:'briarSmith',bench:'briarBench',title:'Orren’s Workshop',label:'Orren · Briarwatch'},
 highworkshop:{tier:4,merchant:'highSmith',bench:'highBench',title:'Highmarket Forge',label:'Arlen · Highmarket'},...CHAPTER57_SHOPS,expeditionRefuge:{tier:6,merchant:"refuge-repairer-home",bench:"refugeBench",title:"Refuge repair bench",label:"Evin · Expedition refuge"}
};
export const tradeLocation=s=>(s.map!=="expeditionRefuge"||refugeTradeReady(s))&&Object.hasOwn(LOCATIONS,s.map)&&(!FUTURE_SHOPS[s.map]||futureReached(s,FUTURE_SHOPS[s.map].tier))?LOCATIONS[s.map]:null;
export const recipesFor=s=>Object.fromEntries(Object.entries(SALT_RECIPES).filter(([,r])=>!r.tier||r.tier<=(tradeLocation(s)?.tier||2)&&(!r.standalone||r.tier>=(tradeLocation(s)?.tier||2)-1)));
export const buyFor=s=>{const tier=tradeLocation(s)?.tier||2;return tier<3?SALT_BUY:{...SALT_BUY,'Hearth broth':5,'Towpath boots':6,'Brass buckler':9,...(tier>=4?{'Lantern staff':8}:{}),...(CHAPTER57_BUY[tier]||{}),...(FUTURE_BUY[tier]||{})}};
const validContext=s=>!!tradeLocation(s)&&(s.map!=="expeditionRefuge"||refugeTradeAccess(s))&&s.menu==='saltTrade'&&!s.battle&&!s.dialog&&!s.victoryReceipt;
export const owned=(bag,i)=>Number.isSafeInteger(bag?.[i])&&bag[i]>0?bag[i]:0;
export const free=(m,item)=>owned(m.inventory,item)-Object.values(m.equipment).filter(i=>i===item).length;
export const count=(members,item)=>members.reduce((n,m)=>n+Math.max(0,free(m,item)),0);
const add=(bag,item,n)=>{if(n<0&&owned(bag,item)<-n)throw Error('not enough items');const total=owned(bag,item)+n;if(total>0)bag[item]=total;else delete bag[item]};
const own=(o,k)=>Object.hasOwn(o,k);
export function craftInteract(s,id){
 const location=tradeLocation(s);if(!location||![location.merchant,location.bench].includes(id))return null;
 if((s.map==="expeditionRefuge"&&!refugeTradeAccess(s))||s.menu||s.dialog||s.battle||s.victoryReceipt)return false;
 futureReadyKit(s,id);s.menu='saltTrade';s.saltTradeTab=id===location.bench?'forge':'trade';s.event=location.title;return true;
}
export const craftBase=(r,m)=>{if(r.standalone)return null;const bases=r.bases||[r.base];return bases.find(id=>owned(m.inventory,id)>0&&m.equipment[SALT_GEAR[r.output].slot]===id)||bases.find(id=>owned(m.inventory,id)>0)||null;};
export function craftEligible(s,id,member){
 const recipes=recipesFor(s),r=own(recipes,id)?recipes[id]:null,members=partyMembers(s),m=members.find(x=>x.id===member);
 return !!r&&!!m&&compatible(SALT_GEAR[r.output],m)&&meetsWeaponLevel(s,r.output,m.id)&&(r.standalone||!!craftBase(r,m))&&s.hero.gold>=r.cost&&Object.entries(r.materials).every(([item,n])=>count(members,item)>=n);
}
export function saltTradeAction(s,op,{id,member,tab}={}){
 if(!validContext(s))return false;
 if(op==='tab'){if(!['forge','trade'].includes(tab))return false;s.saltTradeTab=tab;return true;}
 const members=partyMembers(s),m=members.find(x=>x.id===member);
 if(!m||!Number.isSafeInteger(s.hero.gold)||s.hero.gold<0)return false;
 const bag=memberInventory(s,m.id),equipment=memberEquipment(s,m.id);
 const buy=buyFor(s);
 if(op==='buy'&&own(buy,id)){
  const cost=buy[id];if(s.hero.gold<cost||(FUTURE_SHOPS[s.map]&&PARTY_EQUIPMENT[id]&&!compatible(PARTY_EQUIPMENT[id],m)))return false;
  s.hero.gold-=cost;add(bag,id,1);s.event='Bought '+id+' for '+cost+' crowns.';return true;
 }
 if(op==='sell'&&own(SALT_SELL,id)){
  const sale=saleOffer(s,id,m.id,members);if(!sale.enabled||!Number.isSafeInteger(s.hero.gold+sale.cost))return false;
  const value=sale.cost;add(bag,id,-1);buildClearTemper(s,m.id,id);s.hero.gold+=value;s.event='Sold '+id+' for '+value+' crowns.';return true;
 }
 if(op==='craft'&&craftEligible(s,id,member)){
  const r=recipesFor(s)[id],base=craftBase(r,m),slot=SALT_GEAR[r.output].slot,wasWorn=!r.standalone&&equipment[slot]===base;
  // Consume inputs atomically after full eligibility check; equipment is replaced in the same transaction.
  if(!r.standalone){add(bag,base,-1);buildClearTemper(s,m.id,base);}
  for(let [item,n] of Object.entries(r.materials)){
   for(const donor of members){const q=Math.min(n,Math.max(0,free(donor,item)));if(q){add(memberInventory(s,donor.id),item,-q);n-=q;}if(!n)break;}
  }
  s.hero.gold-=r.cost;add(bag,r.output,1);if(wasWorn)equipment[slot]=r.output;
  s.event='Forged '+r.output+' for '+m.name+'.';return true;
 }
 return false;
}
