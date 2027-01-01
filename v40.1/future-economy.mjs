// Private future campaign registry. Uses authored chapter manifests; no production
// import and no live save modifications. All inventory ids remain stable names.
import {FUTURE_CHAPTERS as raw} from './future-data.mjs';
export const FUTURE_CHAPTERS=raw;
export const FUTURE_BY_CHAPTER=Object.fromEntries(raw.map(c=>[c.chapter,c]));
export const FUTURE_NAMES={},FUTURE_GEAR={},FUTURE_RARE={},FUTURE_LEVELS={},FUTURE_MATERIALS={},FUTURE_SELL={},FUTURE_BUY={},FUTURE_SHOPS={},FUTURE_RECIPES={},FUTURE_FARM_SITES={},FUTURE_INNS={},FUTURE_CROPS={},FUTURE_FOOD={},FUTURE_MEALS={},FUTURE_FISH={},FUTURE_RODS={},FUTURE_BAITS={},FUTURE_FISH_SPOTS={},FUTURE_FISH_MARKETS={},FUTURE_WATER_FEATURES={};
const authoredFish={
 8:['Tollmere reedfin','Counterweight dace','Cistern glasscarp'],
 9:['Kilnstream minnow','Copperflame roach','Bellfin char'],
 10:['Canal threadfin','Dyewater carp','Azure veil ray'],
};
const tones=['#b0c794','#d79a65','#a3b9d5','#c3b1e4','#81bac0','#cdad73','#c0dbac'];
const cap=(n,a,b)=>Math.min(b,Math.max(a,n));
const inside=(r,x,y)=>r.x<=x&&x<r.x+r.w&&r.y<=y&&y<r.y+r.h;
const contact=(m,id)=>[...(m?.inspect||[]),...(m?.npcs||[])].find(o=>o.id===id);
const reserved=(m,x,y)=>[...(m.npcs||[]),...(m.inspect||[]),...(m.portals||[])].some(p=>Math.abs(p.x-x)+Math.abs(p.y-y)<2)||(m.reservedSpots||[]).some(p=>Math.abs(p.x-x)+Math.abs(p.y-y)<2);
function free(m,x,y){return x>1&&y>1&&x<m.w-2&&y<m.h-2&&!(m.walls||[]).some(o=>inside(o,x,y))&&!(m.objects||[]).some(o=>inside(o,x,y)&&!o.passable)&&!reserved(m,x,y)}
function chooseBank(c){
 const authored=c.activities?.fishing||c.systems?.fishing||{};const prefer=authored.bank||authored.site||c.futureNine?.fishing?.[0]?.bank;
 const keys=[prefer?.map,`ch${c.chapter}_road`,`ch${c.chapter}_side`,`ch${c.chapter}_hub`].filter(Boolean);
 for(const map of [...new Set(keys)]){
  const m=c.maps[map];if(!m)continue;
  const dirs=[[1,0],[-1,0],[0,1],[0,-1]], candidates=[];
  for(let y=2;y<m.h-2;y++)for(let x=2;x<m.w-2;x++)if(free(m,x,y))for(const [dx,dy] of dirs){
   if(!(m.walls||[]).some(w=>w.kind==='water'&&inside(w,x+dx,y+dy)))continue;
   const market=dirs.map(([i,j])=>[x+i*2,y+j*2]).find(([a,b])=>free(m,a,b)&&Math.abs(a-x)+Math.abs(b-y)>=2);
   if(market)candidates.push({map,x,y,dx,dy,market,score:prefer?.map===map?Math.abs(prefer.x-x)+Math.abs(prefer.y-y):Math.abs(x-m.w/2)+Math.abs(y-m.h/2)});
  }
  candidates.sort((a,b)=>a.score-b.score);if(candidates[0])return candidates[0];
 }
 // For explicitly authored inland fisheries, add a small physical pond on
 // an unoccupied open patch; ensure all existing contacts remain reachable.
 if(prefer){const map=prefer.map||`ch${c.chapter}_side`,m=c.maps[map];if(m){
  const ds=[[1,0],[-1,0],[0,1],[0,-1]];
  const walk=(x,y,pond)=>x>0&&y>0&&x<m.w-1&&y<m.h-1&&!(m.walls||[]).some(w=>inside(w,x,y))&&!inside(pond,x,y)&&!(m.objects||[]).some(o=>!o.passable&&inside(o,x,y))&&!(m.npcs||[]).some(p=>p.x===x&&p.y===y);
  const reachable=(pond,bank,market)=>{let first=m.portals?.find(p=>walk(p.x,p.y,pond)),start=first?[first.x,first.y]:bank;const seen=new Set([start.join(',')]),q=[start];for(let i=0;i<q.length;i++){let [x,y]=q[i];for(let [dx,dy] of ds){let a=x+dx,b=y+dy,k=a+','+b;if(walk(a,b,pond)&&!seen.has(k)){seen.add(k);q.push([a,b])}}}return [bank,market,...(m.portals||[]).map(p=>[p.x,p.y])].every(([x,y])=>seen.has(x+','+y)||ds.some(([a,b])=>seen.has((x+a)+','+(y+b))))&&[...(m.inspect||[]),...(m.npcs||[])].every(p=>ds.some(([a,b])=>seen.has((p.x+a)+','+(p.y+b)))||seen.has(p.x+','+p.y));};
  const candidates=[];for(let y=3;y<m.h-4;y++)for(let x=3;x<m.w-4;x++){if(![0,1].every(a=>[0,1].every(b=>free(m,x+a,y+b))))continue;const bank=[x-1,y],market=[x-1,y+2],pond={x,y,w:2,h:2,kind:'water',futureFishingPond:true};if(free(m,...bank)&&free(m,...market))candidates.push({pond,bank,market,score:Math.abs(x-(prefer.x||m.w/2))+Math.abs(y-(prefer.y||m.h/2))});}candidates.sort((a,b)=>a.score-b.score);
  for(const {pond,bank,market} of candidates.slice(0,40))if(reachable(pond,bank,market)){FUTURE_WATER_FEATURES[map]=pond;return {map,x:bank[0],y:bank[1],dx:1,dy:0,market};}
 }}
 return null;
}
function registerGear(g,id){if(!g?.name)return;let name=g.name;if(Object.hasOwn(FUTURE_GEAR,name))name+=' · Chapter '+String(id).match(/ch(\d+)/)?.[1];FUTURE_NAMES[id]=name;
 const meta={...g,...g.stats,desc:g.desc||'An original local equipment sidegrade.',stat:g.stat||Object.entries(g.stats||{}).map(([k,v])=>k+' '+v).join(' · ')};
 FUTURE_GEAR[name]=meta;FUTURE_LEVELS[name]=cap(g.level||1,1,100);if(g.oneTime&&['Rare','Epic','Legendary'].includes(g.rarity))FUTURE_RARE[name]=meta;
 FUTURE_SELL[name]=cap(Math.floor((g.level||1)*.55)+(['Rare','Epic','Legendary'].includes(g.rarity)?7:3),2,65);
}
for(const c of raw){
 const n=c.chapter;
 for(const [id,g] of Object.entries(c.gear||{}))registerGear(g,id);
 for(const g of c.futureTwelve?.sidegrades||[])registerGear(g,g.id);
 for(const [id,m] of Object.entries(c.materials||{})){let name=m.name||id;FUTURE_NAMES[id]=name;FUTURE_MATERIALS[name]={category:'Materials',rarity:m.rare?'Rare':'Common',icon:'glass',desc:'Regional crafting material from '+c.region+'.'};FUTURE_SELL[name]=cap(m.sell||2,1,20);}
}
export const futureItemName=id=>FUTURE_NAMES[id]||id;
for(const c of raw){
 const n=c.chapter,eco=c.economy||{},tier=n,e=eco.shop,m=c.maps[e?.map],lv=c.levelBand?.[0]||Math.min(100,n*2);if(e&&m){
  FUTURE_SHOPS[e.map]={tier,merchant:e.contact,bench:eco.craft.contact,title:m.short,label:m.short};
  FUTURE_BUY[tier]=Object.fromEntries(e.goods.map(g=>[futureItemName(g.id),g.price]));const tonic=(c.maps['ch'+n+'_hub']?.short||c.region)+' restorative';const tonicPrice=cap(7+Math.floor(lv*.34),8,45);FUTURE_FOOD[tonic]=cap(15+Math.floor(lv*1.85),20,205);FUTURE_MATERIALS[tonic]={category:'Food',rarity:'Common',icon:'broth',heal:FUTURE_FOOD[tonic],desc:'Regional restorative · heals '+FUTURE_FOOD[tonic]+' HP.'};FUTURE_BUY[tier][tonic]=tonicPrice;FUTURE_SELL[tonic]=Math.max(1,Math.floor(tonicPrice*.4));for(const [item,price] of Object.entries(FUTURE_BUY[tier]))if(Object.hasOwn(FUTURE_SELL,item))FUTURE_SELL[item]=Math.min(FUTURE_SELL[item],Math.max(1,Math.floor(price*.55)));
  for(const r of eco.craft.recipes){let output=futureItemName(r.output);if(FUTURE_GEAR[output])FUTURE_RECIPES[r.id]={standalone:true,bases:[],output,tier,cost:r.cost,materials:Object.fromEntries(Object.entries(r.materials).map(([id,q])=>[futureItemName(id),q]))};}
 }
 const f=eco.farm,fm=c.maps[f?.map];if(f&&fm){let p=contact(fm,f.inspect);if(p)FUTURE_FARM_SITES[f.map]={id:f.inspect,x:p.x,y:p.y,bedX:p.x,bedY:p.y,short:fm.short}}
 const rest=eco.rest,im=c.maps[rest?.map];if(rest&&im){const p=contact(im,rest.contact);if(p)FUTURE_INNS[rest.contact]={map:rest.map,x:p.x,y:p.y,menu:'innrest',cost:rest.cost||2};for(const a of im.npcs||[])if(a.id===`ch${n}_innkeeper`)FUTURE_INNS[a.id]={map:rest.map,x:a.x,y:a.y,menu:'innrest',cost:rest.cost||2}}
 // Authored crop names preferred; no automatic new world requirement.
 const cropName=(c.activities?.farming?.crops?.[0]?.name||c.activities?.farming?.seed||c.systems?.farm?.crop||c.systems?.farm?.seed||c.activities?.crops?.[0]?.name||({8:'Cistern cress',10:'Dyers’ mint'})[n]);
 if(cropName){const key='c'+n+'crop',days=2+n%3,cost=cap(3+Math.floor(n/5),3,15),sell=cost+days*2+1,colour=tones[n%tones.length];FUTURE_CROPS[key]={name:cropName,seed:cropName+' seed',days,cost,sell,colour,unlockChapter:n,desc:'A crop grown from the '+c.region+' region.'};const meal=c.activities?.cooking?.recipe?.name||c.activities?.farming?.cooking?.output||c.systems?.cooking?.recipe||c.systems?.fishing?.cooking||c.activities?.meal?.name||cropName+' broth';FUTURE_FOOD[meal]=cap(16+Math.floor(lv*.84),18,100);FUTURE_MEALS[meal]={name:meal,needs:{[key]:1,leaf:1},heal:FUTURE_FOOD[meal],unlockChapter:n};FUTURE_SELL[meal]=Math.max(3,Math.floor(sell*.45));}
 const bank=chooseBank(c);if(bank){const fishing=c.activities?.fishing||c.systems?.fishing||{};const listed=fishing.species||c.activities?.fish;const names=Array.isArray(listed)&&listed.length>=3?listed.slice(0,3).map(x=>typeof x==='string'?x:x.name):typeof listed==='string'?[c.maps[bank.map].short+' dace',c.maps[bank.map].short+' sunperch',listed]:authoredFish[n];if(names?.length===3){
  const id='fish-ch'+n,scale=1+Math.floor((n-7)/5),rarities=['Common','Uncommon',n%4===0?'Legendary':'Rare'];
  for(let i=0;i<3;i++){const spec=(fishing.specimens||[]).find(x=>x.name===names[i])||(Array.isArray(listed)?listed.find(x=>x?.name===names[i]):null)||{},weight=spec.weightKg||spec.weightRange,lo=Array.isArray(weight)?Math.round(weight[0]*1000):Math.round((400+i*650)*scale),hi=Array.isArray(weight)?Math.round(weight[1]*1000):Math.round((1700+i*2300)*scale);FUTURE_FISH[names[i]]={name:names[i],rarity:spec.rarity||rarities[i],min:Math.max(1,lo),max:Math.max(lo+1,hi),sell:cap(Math.max(spec.sale||0,2+Math.floor(n/8)+i*(2+Math.floor(n/15))),2,35),heal:cap(5+Math.floor(lv*.40)+i*2,5,50),color:tones[(n+i)%tones.length],struggle:Math.min(.98,.36+i*.25+n*.002),phase:spec.phase||'any'};}
  FUTURE_FISH_SPOTS[id]={...bank,tier:n,name:c.maps[bank.map].short+' bank',pool:names};FUTURE_FISH_MARKETS[id+'-market']={map:bank.map,x:bank.market[0],y:bank.market[1],tier:n,name:c.maps[bank.map].short+' · Fishing stall'};
 }}
 if(n===8||n%4===0||c.activities?.fishing?.rod||c.systems?.fishing?.rod){const fa=c.activities?.fishing||c.systems?.fishing||{},prefix=c.region,rod=typeof fa.rod==='object'?fa.rod.name:futureItemName(fa.rod||prefix+' angler’s rod · '+n),bait=typeof fa.bait==='object'?fa.bait.name:futureItemName(fa.bait||prefix+' bait · '+n);FUTURE_RODS[rod]={price:cap(34+n*2,35,220),tier:n,handling:Math.min(.39,.26+n*.002),desc:'Improved control for regional water conditions.'};FUTURE_BAITS[bait]={price:cap(3+Math.floor(n/12),3,9),tier:n,weights:[Math.max(32,48-Math.floor(n/8)),36,16+Math.floor(n/8)],desc:'A region-tested lure; unusual catches remain uncertain.'};}
}
export const futureReached=(s,n)=>n===1?!!s.story?.river?.stage:!!s.story?.['chapter'+n]?.stage;
export const futureFarmInn=s=>Object.values(FUTURE_INNS).some(p=>p.map===s.map);
export function futureRegionData(c){return {chapter:c.chapter,policy:'Bounded original regional gear, catches, crops and crafting; no mandatory activity.'};}
export const FUTURE_FISH_MEALS=Object.fromEntries(Object.entries(FUTURE_FISH).flatMap(([id,f])=>[[id+' smoked',{heal:Math.min(90,Math.round(f.heal*1.6)+6),desc:'A local smoked fish.'}],[id+' stew',{heal:Math.min(125,Math.round(f.heal*2)+12),desc:'A local fish stew cooked with riverleaf.'}]]));
