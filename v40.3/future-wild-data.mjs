// Data-driven regional enemies, original authored names, bounded loot and
// avoidable roaming. Only private future campaign imports this module.
import {FUTURE_CHAPTERS} from './future-data.mjs';
import {FUTURE_RARE,futureItemName} from './future-economy.mjs';
export const FUTURE_WILD={},FUTURE_ZONES={},FUTURE_ECOLOGY_POOLS={},FUTURE_ECOLOGY_BOUNDS={},FUTURE_ARMOURED={},FUTURE_POSITION={},FUTURE_ECOLOGY_ALIAS={};
const inside=(r,x,y)=>r.x<=x&&x<r.x+r.w&&r.y<=y&&y<r.y+r.h;
const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
const cap=(v,a,b)=>Math.max(a,Math.min(b,v));
function fallback(e){
 if(/crab|mite|beetle|shell|ram|boar|armou?r|plate|construct|guardian/i.test(e.name+' '+e.role+' '+e.profile))return 'rust-mite';
 if(/bird|wisp|moth|echo|lantern|spark|light/i.test(e.name))return 'lantern-wisp';
 if(/mire|spore|reed|marsh|water|frog|root|moss/i.test(e.name))return 'mire-sprite';
 return 'marsh-stalker';
}
function zone(c,map,ids){
 const m=c.maps[map];if(!m||ids.length<2||m.indoor||/_(?:hub|inn|forge|tavern)$/.test(map))return;
 const safe=(x,y)=>x>0&&y>0&&x<m.w-1&&y<m.h-1&&!m.walls.some(r=>inside(r,x,y))&&!m.objects.some(r=>!r.passable&&inside(r,x,y))&&!m.npcs.some(p=>p.x===x&&p.y===y)&&!m.portals.some(p=>p.x===x&&p.y===y);
 let near;for(const p of m.portals){near=dirs.map(([a,b])=>[p.x+a,p.y+b]).find(q=>safe(...q));if(near)break;}if(!near)return;
 FUTURE_ZONES[map]={pool:ids,retreat:near,chapter:c.chapter};FUTURE_ECOLOGY_POOLS[map]=ids;FUTURE_ECOLOGY_BOUNDS[map]=[m.w,m.h];
}
for(const c of FUTURE_CHAPTERS){
 const n=c.chapter,l=c.levelBand?.[0]||100,es=c.regionalEnemies||[];
 for(const e of es){
  const id=e.id;if(!id||!e.hp)continue;
  const drop=futureItemName(e.ordinaryDrop?.id||e.material||c.ordinaryMaterial?.id||Object.keys(c.materials||{})[0]||'Iron scrap');
  const rare=futureItemName(e.uniqueDrop?.id||e.rareIndependent?.item||e.rare||'');
  const rareChance=e.uniqueDrop?.chance??e.rareIndependent?.chance??e.rareChance??0;
  const type=fallback(e),hp=Math.round(e.hp*.76),power=Math.round(e.power*.78),charge=Math.round(e.charge*.8);
  FUTURE_WILD[id]={name:e.name,hp:cap(hp,35,700),power:cap(power,5,50),charge:cap(charge,8,80),coins:cap(e.coins??Math.round(7+l*.21),5,34),xp:cap(e.xp??Math.round(l*.7),5,90),drop,chance:cap(e.ordinaryDrop?.chance??e.commonChance??.11,.06,.17), ...(rare&&FUTURE_RARE[rare]&&rareChance>0?{rare,rareChance:cap(rareChance,.002,.026)}:{}),theme:'verdant-path',art:e.artFallback||type,intent:e.intent||e.mechanic||'The creature prepares a charged strike.',chapter:n,role:e.role||e.profile||'mixed'};
  FUTURE_ECOLOGY_ALIAS[id]=type;
  if(/armou?r|plate|shell|brace|carapace/i.test(e.role+' '+e.profile+' '+e.name+' '+e.intent)){FUTURE_ARMOURED[id]=[e.name+' plates',drop];}
  if(/aim|rank|position|charge|stalk|runner|wind|surge/i.test(e.role+' '+e.profile+' '+e.intent)||n>=12)FUTURE_POSITION[id]=true;
 }
 const regionals=es.filter(e=>FUTURE_WILD[e.id]),fallbackIds=regionals.slice(0,2).map(e=>e.id),sideIds=regionals.filter((e,i)=>i===1||i===2||i===3&&FUTURE_WILD[e.id].rare).map(e=>e.id).slice(0,3);
 if(c.wildZones?.length)for(const z of c.wildZones)zone(c,z.map,z.pool.filter(id=>FUTURE_WILD[id]));
 else{zone(c,'ch'+n+'_road',fallbackIds);zone(c,'ch'+n+'_side',sideIds.length>=2?sideIds:fallbackIds);zone(c,'ch'+n+'_inner',fallbackIds);zone(c,'ch'+n+'_cave',fallbackIds);}
 // Ensure every authored regional unique drop stays discoverable; never
 // move a reward from a later chapter to an earlier encounter.
 const pools=Object.entries(FUTURE_ZONES).filter(([,z])=>z.chapter===n);
 for(const e of regionals.filter(e=>FUTURE_WILD[e.id].rare)){if(!pools.some(([,z])=>z.pool.includes(e.id))&&pools.length){let [map,z]=pools.at(-1);z.pool.push(e.id);}}
}
