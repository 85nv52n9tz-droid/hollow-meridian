// Decorative seasonal population. Authoritative NPC geometry stays unchanged.
import {createNPCLife} from './npc-life.mjs';
import {climateSeason,climateArtStep,clockHour,outdoorClimate} from './campaign-climate.mjs';
const palettes=['renn','sera','milo','bram','lark','oren','ada','nessa'],counts={spring:4,summer:8,autumn:2,winter:0};
// Only two confirmed ambient chatter children use weather schedules; all
// authored contacts otherwise remain visible and interactable at all times.
const ambient=new Set(['nim','millChild']);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),cover=(r,x,y)=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h;
function scheduleCount(s,w){const h=clockHour(s),daylight=h>=8&&h<18?1:h>=6&&h<8?.55:h>=18&&h<21?.45:.12;const a=climateArtStep(s),count=a.next?counts[a.season]+(counts[a.next]-counts[a.season])*a.blend:counts[a.season];return Math.round(count*daylight*(1-.70*Math.max(w?.rain||0,w?.snow||0)))}
export function createCampaignResidents(){let mapMemo=null,geoMemo=null,popMap=null,last=0,alpha=new Map();const update=createNPCLife();return (s,m,entities,t,{blocked,hero,focus,snap,weather})=>{
 if(!outdoorClimate(m)||m.theme!=='town')return;
 const reset=mapMemo!==s.map||geoMemo!==m,dt=reset?0:Math.min(.15,Math.max(0,t-last));last=t;
 if(reset){mapMemo=s.map;geoMemo=m;alpha.clear();const nodes=m.npcs||[],center=nodes.length?{x:nodes.reduce((a,n)=>a+n.x,0)/nodes.length,y:nodes.reduce((a,n)=>a+n.y,0)/nodes.length}:{x:m.w/2,y:m.h/2},choices=[];
 for(let y=2;y<m.h-2;y++)for(let x=2;x<m.w-2;x++){if(blocked(x,y)||[...nodes,...m.portals,...m.inspect].some(n=>dist(n,{x,y})<1.7))continue;if(m.roads?.length&&!m.roads.some(r=>cover(r,x,y)))continue;choices.push({x,y,d:dist(center,{x,y})})}
 choices.sort((a,b)=>a.d-b.d||a.x-b.x||a.y-b.y);const picked=[];for(const p of choices){if(picked.some(q=>dist(p,q)<2.4))continue;picked.push(p);if(picked.length===8)break;}
 popMap={...m,npcs:picked.map((p,i)=>({...p,id:'climate-resident-'+s.map+'-'+i,name:'Town resident',palette:palettes[i],patrol:[],backgroundResident:true}))};}
 const cnt=scheduleCount(s,weather),season=climateSeason(s),hour=clockHour(s),wet=Math.max(weather?.rain||0,weather?.snow||0);
 // Any approaching player, route or active dialogue forces an ambient actor
 // back to visibility; logical actor, collision and interaction remain intact.
 for(const n of entities){if(!ambient.has(n.id))continue;const near=Math.hypot(n.x-hero.x,n.z-hero.z)<8||focus===n.id||!!s.dialog;const show=near||(season!=='winter'&&hour>=7&&hour<20&&wet<.65),key=n.id,old=alpha.get(key)??Number(show),a=near?1:old+(Number(show)-old)*Math.min(1,dt*3);alpha.set(key,a);n.previewOpacity=a;if(a<.85)n.npcName='';}
 const optional=update(s.map,popMap,{x:hero.x,y:hero.z},t,{blocked:(_,x,y)=>blocked(x,y),snap:reset||snap});
 for(const [i,n] of optional.entries()){const key=n.id,wanted=Number(i<cnt&&Math.hypot(n.x-hero.x,n.z-hero.z)>1.25),old=alpha.get(key)??wanted,a=old+(wanted-old)*Math.min(1,dt*2);alpha.set(key,a);if(a>.025)entities.push({...n,npcName:'',previewResident:true,previewOpacity:a});}
};}
