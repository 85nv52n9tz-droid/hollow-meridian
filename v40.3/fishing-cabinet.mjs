// Display cabinets are an additive view/receipt ledger for the existing
// fishing economy. This module never generates catches, XP, gold or bait.
import {FISH_SPECIES,FISH_SPOTS,FISH_MARKETS} from './fishing-data.mjs';
import {memberInventory,partyMembers} from './party.mjs';
import {heaviestOwnedFish,takeFishWeights,addFishWeights} from './fishing-weight.mjs';
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const dict=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const count=(b,id)=>Number.isSafeInteger(b?.[id])&&b[id]>0?b[id]:0;
const reached=(s,tier)=>tier===1?s.story?.river?.stage>=2:s.story?.['chapter'+tier]?.stage>=1;
const near=(s,p)=>s.map===p.map&&Math.abs(s.hero.x-p.x)+Math.abs(s.hero.y-p.y)<=1;
const collection=f=>f.cabinet||{version:1,mounts:{},completed:{}};
const ensure=f=>f.cabinet||=( {version:1,mounts:{},completed:{}} );
export const CABINET_SITES={};
const siteId=spot=>'trophy-cabinet-'+spot;
export function cabinetBadge(spot){const d=FISH_SPOTS[spot];return d?d.name.replace(/ (bank|pond|pool|reservoir|bay|estuary)$/i,'')+' Angler':''}
export function cabinetComplete(f,spot){return !!f?.cabinet?.completed?.[spot]}
export function cabinetValid(s){
 const f=s.fishing,c=f?.cabinet;if(c===undefined)return true;
 if(!dict(c)||c.version!==1||!dict(c.mounts)||!dict(c.completed))return false;
 const mounted=new Set();
 for(const [spot,rows] of Object.entries(c.mounts)){
  const d=FISH_SPOTS[spot];if(!d||!dict(rows)||!Object.keys(rows).length||!reached(s,d.tier))return false;
  for(const [fish,r] of Object.entries(rows)){
   const spec=FISH_SPECIES[fish],record=f.records[fish];if(!d.pool.includes(fish)||!spec||!record||!dict(r)||r.units!==1||!['cael','iona','taran'].includes(r.owner)||!Number.isSafeInteger(r.recordGrams)||r.recordGrams<spec.min||r.recordGrams>record.best||mounted.has(fish))return false;mounted.add(fish);
  }
 }
 return Object.entries(c.completed).every(([spot,v])=>v===true&&own(FISH_SPOTS,spot)&&reached(s,FISH_SPOTS[spot].tier)&&FISH_SPOTS[spot].pool.every(fish=>!!f.records[fish]));
}
export function recordCabinetCompletion(s,only=null){
 const f=s.fishing;if(!f?.stage||!f.records)return [];
 const earned=[];
 for(const [spot,p] of Object.entries(FISH_SPOTS)){
  if((only&&spot!==only)||!reached(s,p.tier)||cabinetComplete(f,spot)||!p.pool.every(id=>!!f.records[id]))continue;
  ensure(f).completed[spot]=true;earned.push(cabinetBadge(spot));
 }
 return earned;
}
const covers=(r,x,y)=>x>=r.x&&y>=r.y&&x<r.x+r.w&&y<r.y+r.h;
function clear(m,x,y){
 if(x<=0||y<=0||x>=m.w-1||y>=m.h-1)return false;
 if(m.walls.some(r=>covers(r,x,y))||m.objects.some(r=>covers(r,x,y)))return false;
 if(m.portals.some(r=>r.x===x&&r.y===y)||m.inspect.some(r=>r.x===x&&r.y===y))return false;
 return !m.npcs.some(n=>(n.x===x&&n.y===y)||n.patrol?.some(q=>Array.isArray(q)?q[0]===x&&q[1]===y:q.x===x&&q.y===y));
}
function placement(m,market){
 // A small, freestanding plaque belongs beside scenery, not across a route.
 // Leave a full clear ring, plus extra separation from tall buildings and doors.
 const dist=(r,x,y)=>Math.max(Math.max(r.x-x,0,x-(r.x+(r.w||1)-1)),Math.max(r.y-y,0,y-(r.y+(r.h||1)-1)));
 const options=[];
 for(let y=2;y<m.h-2;y++)for(let x=2;x<m.w-2;x++){
  if(![-1,0,1].every(dx=>[-1,0,1].every(dy=>clear(m,x+dx,y+dy))))continue;
  if(m.objects.some(r=>r.kind==='house'&&dist(r,x,y)<3))continue;
  if(m.portals.some(r=>dist(r,x,y)<3)||m.inspect.some(r=>dist(r,x,y)<2))continue;
  const landscape=m.objects.filter(r=>['trees','garden','flowers','hedge','rock'].includes(r.kind));
  const scenic=landscape.length?Math.min(...landscape.map(r=>dist(r,x,y))):5;
  const distance=Math.abs(x-market.x)+Math.abs(y-market.y);
  const crowd=m.npcs.reduce((n,npc)=>n+Math.max(0,5-dist(npc,x,y))*2,0);
  options.push({x,y,w:1,score:distance*.65+Math.abs(scenic-2)*2+crowd});
 }
 options.sort((a,b)=>a.score-b.score||a.y-b.y||a.x-b.x);
 return options[0]||null;
}
export function installCabinets(maps){
 const specs=Object.entries(FISH_SPOTS);
 for(const [spot,d] of specs){
  // Only fishing towns that already contain their corresponding authorised
  // market, never every wild fishing bank or an unreleased chapter.
  const market=Object.values(FISH_MARKETS).find(q=>q.tier===d.tier),m=market&&maps[market.map];if(!m)continue;
  const id=siteId(spot);if(CABINET_SITES[id])continue;
  const p=placement(m,market);if(!p)throw Error('No open trophy cabinet location for '+market.map);
  const site={id,spot,map:market.map,x:p.x,y:p.y,w:p.w,tier:d.tier,name:m.short+' · Trophy cabinet',water:d.name,pool:d.pool};CABINET_SITES[id]=site;
  m.inspect.push({id,x:p.x,y:p.y,label:'Angler’s trophy cabinet'});
  m.objects.push({x:p.x,y:p.y,w:p.w,h:1,kind:'fishCabinet',passable:false,cabinetId:id,spot,mounted:[],complete:false});
 }
}
export function cabinetInteraction(s,id){
 const p=CABINET_SITES[id];if(!p)return null;
 if(s.menu||s.dialog||s.battle||s.victoryReceipt||!near(s,p)||!cabinetValid(s))return false;
 if(!reached(s,p.tier)||!s.fishing?.stage){s.event='Learn angling from Bess in Brackenford to use the trophy cabinet.';return true}
 if(s.fishing.session){s.event='Finish or cancel your fishing cast first.';return true}
 s.menu='fishCabinet';s.fishCabinetContact=id;
 const badges=recordCabinetCompletion(s,p.spot);s.event=badges.length?'Collection completed · '+badges.join(', ')+' badge.':'Opened the trophy cabinet.';return true;
}
export function cabinetClose(s){delete s.fishCabinetContact}
export function cabinetView(s){
 const site=CABINET_SITES[s.fishCabinetContact],f=s.fishing;if(!site||!f)return null;
 const c=collection(f),mounts=c.mounts[site.spot]||{},all=partyMembers(s);
 return {site,complete:!!c.completed[site.spot],badge:cabinetBadge(site.spot),rows:site.pool.map(id=>({id,rarity:FISH_SPECIES[id].rarity,record:f.records[id]||null,mount:mounts[id]||null,candidate:heaviestOwnedFish(s,id),bag:all.reduce((n,p)=>n+count(p.inventory,id),0),elsewhere:Object.entries(c.mounts).some(([spot,items])=>spot!==site.spot&&!!items[id])}))}
}
export function cabinetAction(s,op,id){
 const p=CABINET_SITES[s.fishCabinetContact],f=s.fishing;
 if(!p||!f?.stage||s.menu!=='fishCabinet'||s.dialog||s.battle||s.victoryReceipt||f.session||!near(s,p)||!reached(s,p.tier)||!p.pool.includes(id)||!cabinetValid(s)||!f.records[id])return false;
 const c=collection(f),entry=c.mounts[p.spot]?.[id];
 if(op==='mount'){
  if(entry||Object.values(c.mounts).some(rows=>!!rows[id]))return false;
  const choice=heaviestOwnedFish(s,id);if(!choice)return false;
  const bag=memberInventory(s,choice.owner);if(!bag||!count(bag,id))return false;
  takeFishWeights(s,choice.owner,id,1,'heaviest');const n=count(bag,id)-1;if(n)bag[id]=n;else delete bag[id];
  (ensure(f).mounts[p.spot]||={})[id]={units:1,owner:choice.owner,recordGrams:choice.grams??f.records[id].best,...(choice.grams!==null?{weighedGrams:choice.grams}:{})};
  s.event='Mounted '+id+' · one fish stored in this cabinet.';return true;
 }
 if(op==='unmount'){
  if(!entry)return false;
  const owner=memberInventory(s,entry.owner)?entry.owner:'cael',bag=memberInventory(s,owner);if(!bag||!Number.isSafeInteger(count(bag,id)+1)||count(bag,id)>=9999999)return false;
  // Return one and retire the exact receipt. No repeat redemption.
  bag[id]=count(bag,id)+1;if(entry.weighedGrams!==undefined)addFishWeights(s,owner,id,[[entry.weighedGrams,1]]);delete c.mounts[p.spot][id];if(!Object.keys(c.mounts[p.spot]).length)delete c.mounts[p.spot];
  s.event='Unmounted '+id+' · one fish returned to your party.';return true;
 }
 return false;
}
const cache=new WeakMap();
export function cabinetMap(s,base){
 const prop=base.objects.find(r=>r.kind==='fishCabinet');if(!prop)return base;
 const f=s.fishing,c=f?collection(f):null,rows=c?.mounts[prop.spot]||{},mounted=Object.keys(rows).map(id=>({id,grams:rows[id].recordGrams,rarity:FISH_SPECIES[id].rarity})),complete=!!c?.completed[prop.spot];
 // Stable geometry identity lets the view rebuild only when a plaque changes.
 const key=mounted.map(r=>r.id+':'+r.grams).join('|')+'|'+complete;if(!mounted.length&&!complete)return base;
 let versions=cache.get(base);if(!versions){versions=new Map();cache.set(base,versions)}
 if(!versions.has(key)){
  if(versions.size>=18)versions.delete(versions.keys().next().value);
  versions.set(key,{...base,revision:(base.revision||'')+':cabinet:'+key,objects:base.objects.map(r=>r===prop?{...r,mounted,complete}:r),inspect:base.inspect.map(i=>i.id===prop.cabinetId?{...i,label:'Angler’s trophy cabinet · '+mounted.length+' mounted'}:i)});
 }
 return versions.get(key);
}
