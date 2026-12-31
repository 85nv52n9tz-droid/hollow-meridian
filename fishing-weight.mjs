// Optional V37 ledger: only actually weighed catches are represented.
// Ordinary species counts remain authoritative; legacy and bought raw fish
// are the difference between inventory count and known weighted units.
import {FISH_SPECIES} from './fishing-data.mjs';
const ids=['cael','iona','taran'],names={cael:'Cael Venn',iona:'Iona',taran:'Taran'};
const dict=o=>!!o&&typeof o==='object'&&!Array.isArray(o),own=(o,k)=>Object.hasOwn(o,k);
const int=(v,min=0,max=10000000)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const rawBag=(s,owner)=>owner==='cael'?s.inventory:s.members?.[owner]?.inventory;
const count=(s,owner,id)=>Number.isSafeInteger(rawBag(s,owner)?.[id])&&rawBag(s,owner)[id]>0?rawBag(s,owner)[id]:0;
const read=(s,owner,id)=>s.fishing?.weights?.bags?.[owner]?.[id]||{};
const keys=h=>Object.keys(h).map(Number);
export const fishKnownCount=(s,owner,id)=>Object.values(read(s,owner,id)).reduce((n,v)=>n+v,0);
export function fishWeightValid(s){
 const f=s.fishing,w=f?.weights,mounted=f?.cabinet?.mounts||{},totals={};
 if(w!==undefined){
  if(!dict(w)||w.version!==1||!dict(w.bags)||Object.keys(w).some(k=>!['version','bags'].includes(k)))return false;
  for(const [owner,bag] of Object.entries(w.bags)){
   if(!ids.includes(owner)||!dict(bag)||!Object.keys(bag).length||!rawBag(s,owner))return false;
   for(const [id,h] of Object.entries(bag)){
    const d=FISH_SPECIES[id],r=f.records?.[id];if(!d||!r||!dict(h)||!Object.keys(h).length)return false;
    let total=0;
    for(const [g,n] of Object.entries(h)){
     const grams=Number(g);if(String(grams)!==g||!int(grams,d.min,Math.min(d.max,r.best))||!int(n,1))return false;
     total+=n;if(!int(total,1)||total>count(s,owner,id))return false;
    }
    totals[id]=(totals[id]||0)+total;
   }
  }
 }
 for(const rows of Object.values(mounted))if(dict(rows))for(const [id,r] of Object.entries(rows))if(r?.weighedGrams!==undefined){
  const d=FISH_SPECIES[id],record=f.records?.[id];if(!w||!d||!record||!int(r.weighedGrams,d.min,Math.min(d.max,record.best))||r.recordGrams!==r.weighedGrams)return false;
  totals[id]=(totals[id]||0)+1;
 }
 return Object.entries(totals).every(([id,n])=>int(n,1)&&n<=f.records[id].count);
}
// Called only after successful catch/cabinet return/transfer adds the count.
export function addFishWeights(s,owner,id,parts){
 if(!FISH_SPECIES[id]||!s.fishing||!parts?.length)return;
 const w=s.fishing.weights??={version:1,bags:{}},h=((w.bags[owner]??={})[id]??={});
 for(const [grams,n] of parts)h[grams]=(h[grams]||0)+n;
}
// Called only after a removal has passed all authoritative checks, BEFORE
// the count decrement. Unknown legacy/bought units have no fabricated weight.
export function takeFishWeights(s,owner,id,quantity=1,mode='lightest'){
 if(!FISH_SPECIES[id]||!int(quantity,1))return [];
 const w=s.fishing?.weights,h=w?.bags?.[owner]?.[id];if(!h)return [];
 let left=quantity;
 if(mode!=='heaviest')left=Math.max(0,left-Math.max(0,count(s,owner,id)-fishKnownCount(s,owner,id)));
 const taken=[];
 for(const grams of keys(h).sort((a,b)=>mode==='heaviest'?b-a:a-b)){
  if(!left)break;const n=Math.min(left,h[grams]);if(!n)continue;
  taken.push([grams,n]);left-=n;h[grams]-=n;if(!h[grams])delete h[grams];
 }
 if(!Object.keys(h).length){delete w.bags[owner][id];if(!Object.keys(w.bags[owner]).length)delete w.bags[owner];}
 return taken;
}
// The market/cabinet pick the heaviest actual weighed unit across accessible
// party bags. If no weighed fish exists, use a legacy/bought unit at base value.
export function heaviestOwnedFish(s,id){
 if(!FISH_SPECIES[id])return null;
 const members=ids.filter(id=>s.party?.includes(names[id]));
 let best=null;
 for(const owner of members){
  if(!count(s,owner,id))continue;
  const h=read(s,owner,id),g=keys(h),grams=g.length?g.reduce((max,n)=>Math.max(max,n),0):null;
  if(!best||(grams??-1)>(best.grams??-1))best={owner,grams};
 }
 return best;
}
// Within each species: small specimens base price, increasingly greater
// premiums for bigger catches. Whole-crown economy and bounded bonus.
export function weightSaleBonus(id,grams){
 const d=FISH_SPECIES[id];if(!d||!int(grams,d.min,d.max)||d.max<=d.min)return 0;
 const cap=Math.max(1,Math.ceil(d.sell*.60)),fraction=(grams-d.min)/(d.max-d.min);
 // Full premium is reserved for the top quarter of the possible grams
 // range; smaller fish increase in whole crowns by species-relative bands.
 return Math.min(cap,Math.floor(fraction*cap/.75));
}
