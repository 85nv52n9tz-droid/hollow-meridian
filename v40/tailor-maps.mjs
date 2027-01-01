import {COACH_HUBS} from './coach-travel.mjs';
// Town tailoring is cosmetic, with shared permanent wardrobe and no cost.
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
 m.objects=added?[...m.objects,{...house,name:shop,variant:'shop'}]:m.objects.map(o=>o===house?{...o,name:shop}:o);
 m.portals=[...m.portals,{id:target,x,y,to:target,tx:6,ty:8,label:shop}];
 maps[target]={name:shop,short:shop,w:13,h:10,theme:'room',campaignChapter:m.campaignChapter||Math.max(1,i),walls:[rect(0,0,13,1,'wall'),rect(0,0,1,10,'wall'),rect(12,0,1,10,'wall'),rect(0,9,6,1,'wall'),rect(7,9,6,1,'wall')],objects:[rect(2,1,3,2,'shelf'),rect(7,2,4,1,'counter'),rect(10,5,1,2,'wardrobe'),rect(2,5,2,1,'desk'),rect(5,5,3,2,'rug',{passable:true}),rect(3,7,1,1,'stool'),rect(9,7,1,1,'plant')],npcs:[{id:target+'_keeper',name:names[i],pal:i%2?'ada':'milo',x:8,y:3}],portals:[{id:target+'_exit',x:6,y:9,to:id,tx:x,ty:y+1,label:'Return to town'}],inspect:[]};}}
export function tailorInteraction(s,id){if(!id.startsWith('tailor_')||!id.endsWith('_keeper'))return null;s.menu='tailor';s.event='Open your shared wardrobe';return true}
