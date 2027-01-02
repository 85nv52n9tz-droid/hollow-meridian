// Town venues are fitted into genuine off-street plots after registration,
// leaving all story/contact IDs, the original roads and other buildings intact.
import {COACH_HUBS} from './coach-travel.mjs';
const covers=(r,x,y)=>x>=r.x&&x<r.x+(r.w??1)&&y>=r.y&&y<r.y+(r.h??1);
const key=(x,y)=>x+','+y;
const steps=[[0,1],[-1,0],[1,0],[0,-1]];
const isRoad=(m,x,y)=>m.region==='riverlands'?((y>=9&&y<=15)||(x>=17&&x<=19&&y>=7&&y<=23)||(y>=15&&y<=18&&x>=11&&x<=24)):Array.isArray(m.roads)?m.roads.some(r=>covers(r,x,y)):(y>=9&&y<=16&&x>=1&&x<=34)||(x>=14&&x<=19)||(y===22&&x>=2&&x<=30)||(x>=24&&x<=27&&y>=8&&y<=10)||(x>=5&&x<=7&&y>=8&&y<=10);
const venueID=p=>p.id?.startsWith('tailor_')||p.id?.startsWith('livingPubEnter');
const at=(p,x,y)=>p.x===x&&p.y===y;
const geofree=(m,objects,x,y)=>x>=0&&y>=0&&x<m.w&&y<m.h&&!m.walls.some(r=>covers(r,x,y))&&!objects.some(r=>!r.passable&&covers(r,x,y));
const originPath=(m,objects,from,reserved,blocked=new Set())=>{
 const free=(x,y)=>geofree(m,objects,x,y)&&!reserved.has(key(x,y))&&!blocked.has(key(x,y));
 if(!free(from.x,from.y))return null;
 const q=[{...from,path:[{...from}]}],seen=new Set([key(from.x,from.y)]);
 for(let i=0;i<q.length;i++){
  let p=q[i];if(isRoad(m,p.x,p.y))return p.path;
  for(let [dx,dy] of steps){let x=p.x+dx,y=p.y+dy,k=key(x,y);if(seen.has(k)||!free(x,y))continue;seen.add(k);q.push({x,y,path:[...p.path,{x,y}]});}
 }
 return null;
};
// All ordinary traversable cells on each existing connected component must
// remain connected after adding a footprint. This disallows new chokepoints
// that strand side lanes, portals or old legal save positions.
function preservesConnectivity(m,objects,added,reserved){
 const blocked=(x,y)=>!geofree(m,objects,x,y)||reserved.has(key(x,y));
 const before=new Set(),after=new Set(),fill=(x,y,seen,test)=>{const q=[[x,y]];seen.add(key(x,y));for(let i=0;i<q.length;i++){let [a,b]=q[i];for(let [dx,dy] of steps){let nx=a+dx,ny=b+dy,k=key(nx,ny);if(seen.has(k)||test(nx,ny))continue;seen.add(k);q.push([nx,ny]);}}return q;};
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){
  if(blocked(x,y)||before.has(key(x,y)))continue;
  const group=fill(x,y,before,blocked).filter(([a,b])=>!covers(added,a,b));
  if(group.length<=1)continue;
  let [a,b]=group[0];after.clear();fill(a,b,after,(u,v)=>blocked(u,v)||covers(added,u,v));
  if(group.some(([u,v])=>!after.has(key(u,v))))return false;
 }
 return true;
}
function front(m,objects,house,doorX,reserved,extra=new Set()){
 const x=doorX,y=house.y+house.h,free=(a,b)=>geofree(m,objects,a,b)&&a>0&&b>0&&a<m.w-1&&b<m.h-1&&!reserved.has(key(a,b))&&!extra.has(key(a,b));
 if(!free(x,y))return null;
 const candidates=steps.filter(([dx,dy])=>free(x+dx,y+dy)).map(([dx,dy])=>({x:x+dx,y:y+dy}));
 // Keep the porch immediately ahead where possible, with a continuous footpath
 // from the doorstep to the street. A bottom-edge facade can return sideways.
 let best=null;
 for(const a of candidates){let route=originPath(m,objects,a,reserved,new Set([...extra,key(x,y)]));if(!route)continue;
  let score=route.length+(a.y>y?0:1);
  if(!best||score<best.score)best={x,y,return:a,path:[{x,y},...route],score};
 }
 return best;
}
function reservedPoints(maps,id,m,portal,back,ignore=[]){
 const other=m.portals.filter(p=>p!==portal&&!ignore.includes(p));
 const incoming=Object.values(maps).flatMap(a=>a.portals.filter(p=>p!==back&&p.to===id).map(p=>({x:p.tx,y:p.ty})));
 return [...other,...incoming,...m.inspect,...m.npcs,...m.npcs.flatMap(n=>(n.patrol||[]).map(([x,y])=>({x,y}))),...COACH_HUBS.filter(h=>h.id===id)];
}
function makePaths(m,paths){
 const seen=new Set((m.venuePaths||[]).map(p=>key(p.x,p.y)));const out=m.venuePaths||[];
 for(const p of paths)if(!isRoad(m,p.x,p.y)&&!seen.has(key(p.x,p.y))){seen.add(key(p.x,p.y));out.push({x:p.x,y:p.y,w:1,h:1});}
 m.venuePaths=out;
}
function layoutOne(maps,id,m,portal,{move=false,reuse=true,preferSouth=false}={}){
 const room=maps[portal.to],back=room?.portals.find(p=>p.to===id);
 const existing=m.objects.find(o=>o.kind==='house'&&o.doorX===portal.x&&o.y+o.h===portal.y);
 if(!existing||!back)return null;
 const reserved=reservedPoints(maps,id,m,portal,back),reservedSet=new Set(reserved.map(p=>key(p.x,p.y)));
 const originalFront=front(m,m.objects,existing,portal.x,reservedSet);
 if(!move&&originalFront){
   Object.assign(existing,{venueType:portal.id.startsWith('tailor_')?'shop':'inn',venueID:portal.id});
   makePaths(m,originalFront.path);
   const actualReturn=originPath(m,m.objects,{x:back.tx,y:back.ty},reservedSet,new Set([key(portal.x,portal.y)]));
   if(actualReturn)makePaths(m,actualReturn);
   return {kind:'retained',house:existing,front:originalFront};
 }
 const objects=m.objects.filter(o=>o!==existing);
 const others=m.portals.filter(p=>p!==portal);
 const usable=(h,x,y)=>!objects.some(r=>covers(r,x,y))&&!reservedSet.has(key(x,y))&&geofree(m,objects,x,y)&&!isRoad(m,x,y)&&!m.venuePaths?.some(r=>covers(r,x,y))&&x>0&&y>0&&x<m.w-1&&y<m.h-1;
 const name=existing.name,variant=portal.id.startsWith('tailor_')?'shop':'inn';
 const install=(house,entry,usingExisting)=>{
   const oldDoor={x:portal.x,y:portal.y};
   const rendered={...house,name,variant,doorX:entry.x,venueType:variant,venueID:portal.id};
   m.objects=usingExisting?objects.map(o=>o===house?rendered:o):[...objects,rendered];
   Object.assign(portal,{x:entry.x,y:entry.y});Object.assign(back,{tx:entry.return.x,ty:entry.return.y});
   makePaths(m,entry.path);
   return {kind:usingExisting?'reused':'relocated',house:rendered,front:entry,oldDoor};
 };
 // Reuse an idle building without removing its footprint or moving any of
 // its neighbors. Avoid houses already serving a door/contact or landmark.
 if(reuse){
   const available=objects.filter(o=>o.kind==='house'&&!o.portalId&&!others.some(p=>p.x>=o.x-1&&p.x<=o.x+o.w&&p.y>=o.y-1&&p.y<=o.y+o.h)&&!m.inspect.some(p=>covers(o,p.x,p.y))&&!m.npcs.some(p=>covers(o,p.x,p.y)));
   const options=available.map(h=>({h,entry:front(m,objects,h,h.doorX??h.x+Math.floor(h.w/2),reservedSet)})).filter(o=>o.entry);
   options.sort((a,b)=>a.entry.score-b.entry.score||b.h.w*b.h.h-a.h.w*a.h.h);
   if(options.length)return install(options[0].h,options[0].entry,true);
 }
 // A search of empty green tiles only. Prefer a full-sized house alongside a
 // road and near an established building block, rather than isolated street
 // furniture in the center of the walking lane.
 const permanentBlocked=new Set([...m.npcs.map(p=>key(p.x,p.y)),...others.map(p=>key(p.x,p.y))]);
 // These three surveyed sites are fixed, not regenerated from the nearest NPC
 // on each boot: a southern Brackenford tailor, the larger green plot beside
 // the pump house, and a western town-edge tavern in the inland market.
 const plot={
   tailor_floodVillage:[13,23,4,2],
   livingPubEnter1:[20,6,4,3],
   livingPubEnter8:[2,11,5,3]
 }[portal.id];
 if(plot){
   let [x,y,w,h]=plot,house={x,y,w,h,kind:'house',name,variant,doorX:x+Math.floor(w/2)},extra=new Set(),ok=true;
   for(let b=y;b<y+h;b++)for(let a=x;a<x+w;a++){if(!usable(null,a,b))ok=false;extra.add(key(a,b));}
   let entry=ok&&front(m,objects,house,house.doorX,reservedSet,extra);
   if(entry&&preservesConnectivity(m,objects,house,permanentBlocked))return install(house,entry,false);
 }
 const candidates=[];
 for(let [w,h] of [[5,3],[4,3],[4,2],[3,2]]){
  for(let y=1;y<m.h-h-1;y++)for(let x=1;x<m.w-w;x++){
   let free=true;for(let b=y;b<y+h&&free;b++)for(let a=x;a<x+w;a++)if(!usable(null,a,b)){free=false;break;}
   if(!free)continue;
   const house={x,y,w,h,kind:'house',name,variant,doorX:x+Math.floor(w/2)};
   const extra=new Set;for(let b=y;b<y+h;b++)for(let a=x;a<x+w;a++)extra.add(key(a,b));
   // Avoid a one-tile gap between new and existing buildings being mistaken
   // for a porch; a door must have a usable row of pavement directly in front.
   const entry=front(m,objects,house,house.doorX,reservedSet,extra);
   if(!entry)continue;
   if(entry.path.length>12)continue;
   let cx=x+w/2,cy=y+h/2,nearHouse=Math.min(12,...objects.filter(o=>o.kind==='house').map(o=>Math.abs(cx-(o.x+o.w/2))+Math.abs(cy-(o.y+o.h/2))));
   let edge=Math.min(cx,m.w-cx,cy,m.h-cy),size=(15-w*h)*.35;
   let score=entry.score*3+nearHouse*.6+edge*.55+size+(preferSouth?Math.max(0,m.h*.58-cy)*3:0);
   candidates.push({house,entry,score});
  }
 }
 candidates.sort((a,b)=>a.score-b.score||a.house.y-b.house.y||a.house.x-b.house.x);
 for(const c of candidates)if(preservesConnectivity(m,objects,c.house,permanentBlocked))return install(c.house,c.entry,false);
 if(originalFront){makePaths(m,originalFront.path);return {kind:'retained-fallback',house:existing,front:originalFront};}
 return null;
}
const done=new WeakSet();
export const venueLayoutReport=[];
export function fitTownVenues(maps){
 for(const [id,m] of Object.entries(maps)){
  if(m.theme!=='town'||done.has(m))continue;
  const relevant=m.portals.filter(venueID);
  if(!relevant.length)continue;
  // Retain existing, well-sited tailors; Brackenford was specifically flagged
  // and its new tailor must be off the street. All pub placeholders are moved
  // to an existing unused building or a genuinely green peripheral plot.
  for(const p of relevant.filter(p=>p.id.startsWith('tailor_'))){
   const report=layoutOne(maps,id,m,p,{move:id==='floodVillage',reuse:false,preferSouth:id==='floodVillage'});
   if(report)venueLayoutReport.push({id,portal:p.id,...report});
  }
  for(const p of relevant.filter(p=>p.id.startsWith('livingPubEnter'))){
   const report=layoutOne(maps,id,m,p,{move:true,reuse:true});
   if(report)venueLayoutReport.push({id,portal:p.id,...report});
  }
  done.add(m);
 }
}
