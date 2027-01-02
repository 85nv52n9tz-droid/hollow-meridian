import {FUTURE_BY_CHAPTER,FUTURE_FARM_SITES,FUTURE_SHOPS,FUTURE_WATER_FEATURES,FUTURE_GEAR,FUTURE_LEVELS,futureItemName,futureReached} from './future-economy.mjs';
import {partyMembers,memberEquipment,totalOwned,PARTY_EQUIPMENT} from './party.mjs';
import {grantLoot} from './loot-routing.mjs';
const inside=(r,x,y)=>r.x<=x&&x<r.x+r.w&&r.y<=y&&y<r.y+r.h;
export function installFutureEconomyMaps(MAPS){
 for(const [id,pond] of Object.entries(FUTURE_WATER_FEATURES)){const m=MAPS[id];if(m&&!m.walls.some(w=>w.futureFishingPond))m.walls.push({...pond});}
 for(const [id,p] of Object.entries(FUTURE_FARM_SITES)){
  const m=MAPS[id];if(!m)continue;const existing=m.objects.find(o=>o.kind==='garden'&&inside(o,p.x,p.y));
  if(!existing)continue;
  // Extend the real field shape only on unoccupied passable cells. Preserve
  // all pre-authored contact coordinates, portals and travel paths.
  const reserved=[...(m.npcs||[]),...(m.inspect||[]),...(m.portals||[]),...(m.reservedSpots||[])].filter(q=>q.id!==p.id);
  let placed=false;
  for(const [dx,dy] of [[0,0],[-1,0],[0,-1],[-2,-1],[-2,0],[0,-2]]){
   const x=p.x+dx,y=p.y+dy,w=4,h=3;if(x<2||y<2||x+w>=m.w-1||y+h>=m.h-1)continue;
   const clash=(m.walls||[]).concat(m.objects.filter(o=>o!==existing),reserved.map(q=>({x:q.x,y:q.y,w:1,h:1}))).some(r=>x<r.x+r.w&&x+w>r.x&&y<r.y+r.h&&y+h>r.y);
   if(clash)continue;Object.assign(existing,{x,y,w,h,passable:true});p.bedX=x;p.bedY=y;placed=true;break;
  }
  if(!placed){ // Retain original physical site with compact field visual, never move a quest marker.
   existing.passable=true;
  }
 }
}
export function futureReadyKit(s,id){
 const loc=FUTURE_SHOPS[s.map],c=FUTURE_BY_CHAPTER[loc?.tier],n=c?.chapter;
 if(!c||![loc.merchant,loc.bench].includes(id)||!futureReached(s,n)||s.battle||s.dialog||s.victoryReceipt)return [];
 const m=c.maps[s.map],contact=[...(m?.npcs||[]),...(m?.inspect||[])].find(p=>p.id===id);
 if(!contact||Math.abs(s.hero.x-contact.x)+Math.abs(s.hero.y-contact.y)>1)return [];
 const v=s.story['chapter'+n];v.readyKit??={};const granted=[];
 for(const offer of c.economy?.guarantee||[]){
  const target=partyMembers(s).find(p=>p.id===offer.role),name=futureItemName(offer.id),held=target&&PARTY_EQUIPMENT[memberEquipment(s,target.id)?.weapon]||{};
  if(!target||target.level<(FUTURE_LEVELS[name]||1)||v.readyKit[offer.receipt]||totalOwned(s,name)>0||!Object.entries(offer.eligibleIfBelow||{}).some(([k,x])=>(held[k]||0)<x)||!FUTURE_GEAR[name])continue;
  v.readyKit[offer.receipt]=true;grantLoot(s,name,1);granted.push(name);
 }
 if(granted.length)s.event='Workshop readiness kit: '+granted.join(', ')+'. Inspect your party gear.';
 return granted;
}
