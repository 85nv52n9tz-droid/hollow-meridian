import {COACH_HUBS} from './coach-travel.mjs';
// Town tailoring is cosmetic, with shared permanent wardrobe and no cost.
const originals=new Map();
const names=['Elowen','Mara','Tess','Orla','Sable','Neris','Fenn','Merrin','Darin','Vela','Liora','Sel','Aster','Finch','Nell','Rowan'];
const townIDs=['town','floodVillage','saltMill','briartown','highmarket','saltwind','solace','dawnwatch','ch8_hub','ch9_hub','ch10_hub','ch11_hub','ch12_hub','ch13_hub','ch14_hub','ch15_hub'];
const covers=(r,x,y)=>x>=r.x&&y>=r.y&&x<r.x+r.w&&y<r.y+r.h;
const rect=(x,y,w,h,kind,extra={})=>({x,y,w,h,kind,...extra});
const open=(m,x,y)=>x>0&&y>0&&x<m.w-1&&y<m.h-1&&!m.walls.some(r=>covers(r,x,y))&&!m.objects.some(r=>!r.passable&&covers(r,x,y))&&!m.portals.some(p=>p.x===x&&p.y===y)&&!m.npcs.some(p=>p.x===x&&p.y===y);
export function installTailors(maps){for(let i=0;i<townIDs.length;i++){const id=townIDs[i],m=maps[id],target='tailor_'+id;if(!m||maps[target])continue;
 const arrival=COACH_HUBS.find(h=>h.id===id),placeOpen=(x,y)=>open(m,x,y)&&!m.inspect.some(p=>p.x===x&&p.y===y)&&(!arrival||Math.abs(arrival.x-x)+Math.abs(arrival.y-y)>1);
 let house=m.objects.find(o=>o.kind==='house'&&placeOpen(o.doorX??o.x+Math.floor(o.w/2),o.y+o.h)&&placeOpen(o.doorX??o.x+Math.floor(o.w/2),o.y+o.h+1)); let added=false;
 if(!house){outer:for(let y=2;y<m.h-6;y++)for(let x=2;x<m.w-6;x++){let free=true;for(let dy=0;dy<=4;dy++)for(let dx=0;dx<5;dx++)if(!placeOpen(x+dx,y+dy))free=false;if(free){house=rect(x,y,5,3,'house',{doorX:x+2,variant:'shop'});added=true;break outer;}}}
 if(!house){continue;}
 const x=house.doorX??house.x+Math.floor(house.w/2),y=house.y+house.h,shop=names[i]+'’s Tailor';
 originals.set(id,{house,added});
 m.objects=added?[...m.objects,{...house,name:shop,variant:'shop'}]:m.objects.map(o=>o===house?{...o,name:shop}:o);
 m.portals=[...m.portals,{id:target,x,y,to:target,tx:6,ty:8,label:shop}];
 maps[target]={name:shop,short:shop,w:13,h:10,theme:'room',campaignChapter:m.campaignChapter||Math.max(1,i),walls:[rect(0,0,13,1,'wall'),rect(0,0,1,10,'wall'),rect(12,0,1,10,'wall'),rect(0,9,6,1,'wall'),rect(7,9,6,1,'wall')],objects:[rect(2,1,3,2,'shelf'),rect(7,2,4,1,'counter'),rect(10,5,1,2,'wardrobe'),rect(2,5,2,1,'desk'),rect(5,5,3,2,'rug',{passable:true}),rect(3,7,1,1,'stool'),rect(9,7,1,1,'plant')],npcs:[{id:target+'_keeper',name:names[i],pal:i%2?'ada':'milo',x:8,y:3}],portals:[{id:target+'_exit',x:6,y:9,to:id,tx:x,ty:y+1,label:'Return to town'}],inspect:[]};}}
// Keep the previous placement during the initial social-registration pass, so
// existing tavern entrances and quest-contact coordinates do not drift.
// Afterwards relocate only the five shops that need a better peripheral plot.
const placements={
 town:{new:{x:31,y:19,w:4,h:2},doorX:33,return:[33,22]},
 floodVillage:{new:{x:29,y:15,w:4,h:2},doorX:30,return:[31,17]},
 highmarket:{reuse:[26,21],doorX:29,return:[30,27]},
 ch9_hub:{reuse:[32,25],doorX:36,return:[36,32]},
 ch10_hub:{reuse:[3,23],doorX:7,return:[7,30]}
};
const done=new WeakSet();
export function relocateTailors(maps){
 for(const [id,spec] of Object.entries(placements)){
  const m=maps[id],target='tailor_'+id,room=maps[target],previous=originals.get(id);
  if(!m||!room||!previous||done.has(m))continue;
  const portal=m.portals.find(p=>p.id===target),back=room.portals.find(p=>p.id===target+'_exit');
  const oldHouse=m.objects.find(o=>o.kind==='house'&&o.name===room.name);
  if(!oldHouse||!portal||!back)continue;
  const objects=previous.added?m.objects.filter(o=>o!==oldHouse):m.objects.map(o=>o===oldHouse?previous.house:o);
  const house=spec.new?{...spec.new,kind:'house',variant:'shop',doorX:spec.doorX,name:room.name}:objects.find(o=>o.kind==='house'&&o.x===spec.reuse[0]&&o.y===spec.reuse[1]);
  if(!house)continue;
  const x=spec.doorX,y=house.y+house.h,[tx,ty]=spec.return;
  const others=m.portals.filter(p=>p!==portal),arrivals=Object.values(maps).flatMap(a=>a.portals.filter(p=>p.to===id&&p!==back).map(p=>({x:p.tx,y:p.ty})));
  const reserved=[...others,...arrivals,...m.inspect,...m.npcs,...m.npcs.flatMap(n=>(n.patrol||[]).map(([x,y])=>({x,y}))),...COACH_HUBS.filter(h=>h.id===id)];
  const free=(px,py,exclude=null)=>px>0&&py>0&&px<m.w-1&&py<m.h-1&&!m.walls.some(r=>covers(r,px,py))&&!objects.some(r=>r!==exclude&&covers(r,px,py))&&!reserved.some(r=>r.x===px&&r.y===py);
  if(!free(x,y)||!free(tx,ty))continue;
  if(spec.new){
   let ok=true;for(let j=house.y;j<house.y+house.h;j++)for(let i=house.x;i<house.x+house.w;i++)if(!free(i,j))ok=false;
   if(!ok)continue;
  }else if(others.some(p=>p.x>=house.x&&p.x<house.x+house.w&&p.y>=house.y&&p.y<=house.y+house.h))continue;
  m.objects=spec.new?[...objects,house]:objects.map(o=>o===house?{...o,name:room.name,doorX:spec.doorX,variant:'shop'}:o);
  Object.assign(portal,{x,y});Object.assign(back,{tx,ty});done.add(m);
 }
}
export function tailorInteraction(s,id){if(!id.startsWith('tailor_')||!id.endsWith('_keeper'))return null;s.menu='tailor';s.event='Open your shared wardrobe';return true}
