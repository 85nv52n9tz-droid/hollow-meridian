import {futurePortalVisible} from './future-runtime.mjs';
import {venturePortalVisible} from './field-ventures.mjs';
import {refugePortalVisible} from './expedition-refuge.mjs';
import {depthPortalVisible} from './depth-world.mjs';
import {fieldPortalVisible} from './field-abilities.mjs';
import {huntPortalVisible} from './living-hunts.mjs';
import {coastPortalVisible} from './chapter567.mjs';
import {wayfinderSnapshot,routeHint} from './quest-map.mjs';
import {coachPanel} from './coach-travel.mjs';
import {chapter4PortalVisible} from './chapter4.mjs';
// Original cartographer: read-only projection of canonical world maps and visited history.
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const portalVisible=(s,p)=>futurePortalVisible(s,p)&&venturePortalVisible(s,p)&&(!p.requiresCaveComplete||!!(s.story.chapter2?.caveBoss&&s.story.chapter2?.caveReward))&&chapter4PortalVisible(s,p)&&coastPortalVisible(s,p)&&fieldPortalVisible(s,p)&&huntPortalVisible(s,p)&&depthPortalVisible(s,p)&&refugePortalVisible(s,p);
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const number=n=>Number.isFinite(n)?Math.round(n*100)/100:0;
const colors={ink:'#101c32',paper:'#182a44',border:'#b99a66',path:'#839b8c',water:'#294b64',walls:'#596474',hedge:'#3e645c',house:'#a57c58',roof:'#d4ae77',fixture:'#7f8b8d',gold:'#efcf91',text:'#f5e6c8',player:'#7af0e0'};
export function discoveredMaps(s,maps){
 let ids=[];
 if(Array.isArray(s.story?.visited))ids=s.story.visited;
 else {
  // Only reconstruct locations proven by an old canonical story milestone.
  const a=s.story||{},r=a.river||{};
  if(a.step>=1)ids.push('room');
  if(a.step>=2)ids.push('inn');
  if(a.step>=3)ids.push('town','archive');
  if(a.step>=5||s.encounterDone)ids.push('trail');
  if(r.arrived)ids.push('floodVillage');
  if(r.crank||r.letterFound||r.reedDefeated)ids.push('reedMarsh');
  if(r.stage>=4)ids.push('pumpHouse');
  if(r.stage>=5||r.gaugeRead)ids.push('sluiceWorks');
  if(r.coreVisited||r.watcherDefeated||r.stage>=7)ids.push('sluiceCore');
 }
 return [...new Set([...ids,s.map].filter(k=>own(maps,k)))];
}
export function ensureDiscovery(s,maps){if(!s.story)return [];const ids=discoveredMaps(s,maps);s.story.visited=ids;return ids;}
export function regionGraph(s,maps,questTargets=[]){
 const visited=discoveredMaps(s,maps),chapter=m=>maps[m]?.campaignChapter||maps[m]?.depthChapter||0,current=chapter(s.map),visible=visited.filter(m=>current>=8?Math.abs(chapter(m)-current)<=1:chapter(m)<9),ids=[...new Set([...visible,...questTargets.filter(x=>own(maps,x))])],set=new Set(ids),seen=new Set(),edges=[];
 for(const from of ids)for(let p of maps[from].portals||[])if(portalVisible({...s,map:from},p)&&set.has(p.to)&&p.to!==from){const key=[from,p.to].sort().join('::');if(!seen.has(key)){seen.add(key);edges.push({from,to:p.to});}}
 return {nodes:ids.map(id=>({id,name:maps[id].short,current:id===s.map,quest:questTargets.includes(id),known:visited.includes(id)})),edges};
}
const layouts={brackenMuseum:[4.35,0],expeditionRefuge:[22.5,2],huntSaltHollowAlcove:[8.6,3],huntGlassFaultAlcove:[17.5,3],fieldFerryStore:[4.5,2],huntReedDen:[5.5,0],fieldSaltShelter:[8.5,0],huntSaltHollow:[8.6,2],huntMossBurrow:[14.5,2],huntGlassFault:[17.5,2],fieldGlassAnnex:[19.5,2],fieldCoastLocker:[23.5,2],huntChalkGrotto:[23.6,0],huntCopperSink:[25.5,0],huntReefPocket:[31.5,0],fieldDawnAlcove:[32.5,2],coastRoad:[21, 1],coastInn:[22, 0],coastForge:[22, 2],coastReach:[23, 1],coastBeacon:[24, 1],coastCave1:[21, 0],coastCave2:[21, 2],saltwind:[22,1],solaceRoad:[25, 1],solaceInn:[26, 0],solaceForge:[26, 2],solaceReach:[27, 1],solaceBeacon:[28, 1],solaceCave1:[25, 0],solaceCave2:[25, 2],solace:[26,1],dawnRoad:[29, 1],dawnInn:[30, 0],dawnForge:[30, 2],dawnReach:[31, 1],dawnBeacon:[32, 1],dawnCave1:[29, 0],dawnCave2:[29, 2],dawnwatch:[30,1],greenway:[12,1],briartown:[13,1],briarlodge:[13,0],briarworkshop:[13,2],briarhill:[14,0],mossfen:[14,1],aqueduct:[15,1],aqueductVault:[16,1],highlandRoad:[17,1],highmarket:[18,1],highlodge:[18,0],highworkshop:[18,2],glassCave1:[19,0],glassCave2:[20,0],observatory:[19,1],starChamber:[20,1],room:[0,1],inn:[1,1],town:[2,1],bakery:[2,0],archive:[2,2],trail:[3,1],floodVillage:[4,1],riverShop:[4,0],ferryCottage:[4,2],reedMarsh:[5,0],pumpHouse:[5,1],sluiceWorks:[6,1],sluiceCore:[7,1],saltRoad:[8,1],hollowCave1:[8,2],hollowCave2:[9,2],hollowCave3:[10,2],saltMill:[9,1],millInn:[10,0],millWorkshop:[10,1],mountainPass:[11,1]};
const labelWords=s=>{const words=String(s).split(/\s+/),lines=[];for(const w of words){if(!lines.length||lines.at(-1).length+w.length+1>15)lines.push(w);else lines[lines.length-1]+=' '+w;}return lines.slice(0,3);};
function svgFrame(w,h,name,body){return '<svg class="cartSvg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" role="group" aria-label="'+esc(name)+'"><defs><pattern id="cartGrid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#9bb7b7" stroke-opacity=".10" stroke-width=".6"/></pattern><pattern id="cartCobble" width="7" height="5" patternUnits="userSpaceOnUse"><rect width="7" height="5" fill="#7b7d70"/><path d="M0 0H7M0 2.5H7M3.5 0V2.5M1.5 2.5V5" stroke="#adb4a1" stroke-opacity=".55" stroke-width=".55"/><path d="M0 4.5H7" stroke="#4d625f" stroke-opacity=".4" stroke-width=".5"/></pattern><pattern id="cartInk" width="11" height="13" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r=".55" fill="#dec597" opacity=".15"/><circle cx="7" cy="8" r=".5" fill="#b6c9bd" opacity=".13"/><path d="M1 12L3 11M8 2L9 1" stroke="#cbbd91" stroke-opacity=".12" stroke-width=".5"/></pattern><linearGradient id="cartPaper" x2="1" y2="1"><stop stop-color="#1e3553"/><stop offset="1" stop-color="#101c33"/></linearGradient></defs><rect x="1" y="1" width="'+(w-2)+'" height="'+(h-2)+'" rx="9" fill="url(#cartPaper)" stroke="#b99a66"/><rect x="5" y="5" width="'+(w-10)+'" height="'+(h-10)+'" rx="6" fill="url(#cartGrid)" stroke="#b99a66" stroke-opacity=".4"/><rect x="5" y="5" width="'+(w-10)+'" height="'+(h-10)+'" rx="6" fill="url(#cartInk)"/>'+body+'</svg>';}
const text=(x,y,t,size=11,extra='')=>'<text x="'+number(x)+'" y="'+number(y)+'" '+(extra.includes('fill="')?'':'fill="'+colors.text+'" ')+'font-family="Georgia,serif" font-size="'+size+'" '+extra+'>'+esc(t)+'</text>';
const group=(id,name,body,selected,extra='')=>'<g data-mapfeature="'+esc(id)+'" role="button" tabindex="0" aria-label="'+esc(name)+'" class="mapTarget'+(selected?' selected':'')+'" '+extra+'><title>'+esc(name)+'</title>'+body+'</g>';
function rect(x,y,w,h,fill,stroke='#142536',extra=''){return '<rect x="'+number(x)+'" y="'+number(y)+'" width="'+number(w)+'" height="'+number(h)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width=".8" '+extra+'/>';}
const circle=(x,y,r,fill,stroke,extra='')=>'<circle cx="'+number(x)+'" cy="'+number(y)+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.3" '+extra+'/>';
export function localFeatures(s,maps){
 const m=maps[s.map],known=new Set(discoveredMaps(s,maps)),features=[];
 m.objects.forEach((r,i)=>{if(r.kind==='house'||['fountain','bellTower','garden'].includes(r.kind)){
  const entrance=r.kind==='house'?m.portals.find(p=>r.doorX===p.x&&r.y+r.h===p.y):null;
  const title=r.kind==='house'?(entrance?(known.has(entrance.to)?r.name||maps[entrance.to].short:'Unexplored building'):'Local building'):(r.name||({fountain:'Fountain',bellTower:'Bell tower',garden:'Garden'})[r.kind]);
  features.push({id:'landmark:'+i,title,kind:'landmark',r});}});
 for(const p of m.portals.filter(p=>portalVisible(s,p))){const house=m.objects.find(r=>r.kind==='house'&&r.doorX===p.x&&r.y+r.h===p.y);
  features.push({id:'door:'+p.id,title:p.requiresCaveComplete?p.label:known.has(p.to)?maps[p.to].short:'Unexplored doorway',kind:'door',p,destination:known.has(p.to)?maps[p.to].short:null});
 }
 for(const p of m.npcs)features.push({id:'person:'+p.id,title:p.name,kind:'person',p});
 for(const p of m.inspect)features.push({id:'clue:'+p.id,title:p.id==='ferrySign'?'Ferry marker':p.id==='marshSign'?'Marsh sign':p.label,kind:'clue',p});
 return features;
}
const objectColors={house:'#a57c58',fountain:'#64879b',garden:'#648474',flowers:'#789281',trees:'#476c61',bed:'#b1a0a0',rug:'#8e6c79',desk:'#91764f',counter:'#91764f',table:'#91764f',slate:'#a0a4a2',sign:'#a2a57a',globe:'#7da3af',stall:'#a46654',bellTower:'#c5a679'};
// Road classification follows the canonical world-art terrain renderer. Where
// an explicit road catalogue exists, use it rather than any schematic shortcut.
export function actualRoad(m,x,y){
 if(Array.isArray(m.roads))return m.roads.some(r=>x>=r.x&&y>=r.y&&x<r.x+r.w&&y<r.y+r.h);
 if(m.theme==='town')return m.region==='riverlands'?((y>=9&&y<=15)||(x>=17&&x<=19&&y>=7&&y<=23)||(y>=15&&y<=18&&x>=11&&x<=24)):Array.isArray(m.roads)?m.roads.some(r=>x>=r.x&&y>=r.y&&x<r.x+r.w&&y<r.y+r.h):(y>=9&&y<=16&&x>=1&&x<=34)||(x>=14&&x<=19)||(y===22&&x>=2&&x<=30)||(x>=24&&x<=27&&y>=8&&y<=10)||(x>=5&&x<=7&&y>=8&&y<=10);
 if(m.theme==='trail')return (x>=8&&x<=10)||(y===11&&x>=8&&x<=13)||(m.region==='riverlands'&&y>=10&&y<=15&&x>=9&&x<24);
 return false;
}
export function localSVG(s,maps,blocked,reachable,selection=''){
 const m=maps[s.map],f=localFeatures(s,maps),selected=f.find(x=>x.id===selection),U=Math.min(294/m.w,230/m.h),ox=(320-U*m.w)/2,oy=31,W=320,H=Math.ceil(oy+U*m.h+43),px=x=>ox+U*x,py=y=>oy+U*y;
 let body=text(15,22,'LOCAL SURVEY',11,'letter-spacing="2"')+text(305,22,'N ↑',13,'text-anchor="end" font-weight="bold"');
 // Exact traversable runs, not invented shortcut roads.
 body+=rect(ox,oy,U*m.w,U*m.h,'#223947','#b99a66');
 for(let y=0;y<m.h;y++){let start=-1,last='';for(let x=0;x<=m.w;x++){
 const allowed=x<m.w&&!blocked(s.map,x,y),surface=allowed?(actualRoad(m,x,y)?'road':m.theme==='town'||m.theme==='trail'?'land':'interior'):'';
 if(surface!==last){if(last&&start>=0)body+=rect(px(start),py(y),(x-start)*U,U,last==='road'?'url(#cartCobble)':last==='interior'?'#706f69':'#425f59','none');start=surface?x:-1;last=surface;}
 }}
 // Quiet ink hatching on walkable grass: every line stays inside a real walkable tile.
 for(let y=1;y<m.h-1;y++)for(let x=1;x<m.w-1;x++)if(!blocked(s.map,x,y)&&!actualRoad(m,x,y)&&(m.theme==='town'||m.theme==='trail')&&(x*17+y*7)%7===0){
 body+='<path d="M'+number(px(x+.16))+' '+number(py(y+.7))+'l'+number(U*.30)+' '+number(-U*.35)+'m'+number(U*.06)+' '+number(U*.34)+'l'+number(U*.30)+' '+number(-U*.35)+'" stroke="#b9b48f" stroke-opacity=".40" stroke-width=".8" fill="none"/>';
 }
 for(const r of m.walls){body+=rect(px(r.x),py(r.y),r.w*U,r.h*U,r.kind==='water'?colors.water:r.kind==='hedge'?colors.hedge:colors.walls,'#172d3d');
  if(r.kind==='water'){for(let y=r.y+.5;y<r.y+r.h;y+=.9)body+='<path d="M'+number(px(r.x+.12))+' '+number(py(y))+'h'+number(Math.max(0,(r.w-.24)*U))+'" stroke="#a4c1c5" stroke-opacity=".25" stroke-dasharray="4 4" fill="none"/>';}}
 for(const [i,r] of m.objects.entries()){
  let X=px(r.x),Y=py(r.y),w=r.w*U,h=r.h*U,fill=objectColors[r.kind]||colors.fixture;
  let art=rect(X,Y,w,h,fill,'#20323b','rx="'+Math.min(3,U*.15)+'" role="presentation"');
  if(r.kind==='house'){
   const tone=r.variant==='archive'?'#a7a18a':r.variant==='bakery'?'#af775e':'#aa8a66',shade=r.variant==='archive'?'#6f7b7a':r.variant==='bakery'?'#784f4d':'#796d5e',roofX=X+w*.5,roofY=Y+h*.5;
   art+=rect(X+1,Y+1,Math.max(0,w-2),Math.max(0,h-2),tone,'#e0bd88');
   art+='<path d="M'+number(X+1)+' '+number(Y+1)+'H'+number(X+w-1)+'L'+number(X+w-1)+' '+number(roofY)+'H'+number(X+1)+'Z" fill="'+shade+'" stroke="#4b5557" stroke-width=".5"/>';
   art+='<path d="M'+number(X+1)+' '+number(Y+1)+'L'+number(X+w*.19)+' '+number(roofY)+'L'+number(X+1)+' '+number(Y+h-1)+'M'+number(X+w-1)+' '+number(Y+1)+'L'+number(X+w*.81)+' '+number(roofY)+'L'+number(X+w-1)+' '+number(Y+h-1)+'M'+number(X+w*.19)+' '+number(roofY)+'H'+number(X+w*.81)+'" fill="none" stroke="#e5c28d" stroke-width="1.15"/>';
   for(let step=5;step<w-4;step+=6)art+='<path d="M'+number(X+step)+' '+number(Y+3)+'V'+number(Y+h-3)+'" stroke="#e2c7a2" stroke-opacity=".23" stroke-width=".75"/>';
   art+=rect(X+w*.70,Y+h*.16,Math.max(2,U*.28),Math.max(2,U*.32),'#5e625a','#e0bd88');
   let title=f.find(q=>q.id==='landmark:'+i)?.title||'Building';const lines=labelWords(title);
   if(w>=48&&h>=22&&title!=='Unexplored building'&&title!=='Local building'){
    const valid=lines.slice(0,2).filter(t=>t.length*4.8<=w-4);
    if(valid.length){const boxW=Math.min(w-4,Math.max(...valid.map(v=>v.length))*4.8+6),boxH=valid.length*10+4;
      art+=rect(roofX-boxW/2,roofY-boxH/2,boxW,boxH,'#23394b','#ad966c','rx="2"');
      valid.forEach((v,k)=>art+=text(roofX,roofY-boxH/2+9+k*10,v,8.5,'text-anchor="middle" font-weight="bold"'));
    }
   }
  } else if(r.kind==='fountain'){art+=circle(X+w/2,Y+h/2,Math.min(w,h)*.29,'#416b85','#a9c7c1');}
  else if(r.kind==='trees'){for(let tx=r.x+.5;tx<r.x+r.w;tx+=1)for(let ty=r.y+.5;ty<r.y+r.h;ty+=1)art+=circle(px(tx),py(ty),U*.26,'#31534e','#a0b794');}
  else if(r.kind==='garden'){for(let k=1;k<r.w;k++)art+='<path d="M'+number(px(r.x+k))+' '+number(Y+2)+'V'+number(Y+h-2)+'" stroke="#baaf7e" stroke-width="1" opacity=".7"/>';}
  else if(r.kind==='bellTower'){art+=rect(X+w*.26,Y+h*.12,w*.48,h*.76,'#8a7558','#e1c48a');art+=circle(X+w/2,Y+h*.48,Math.min(w,h)*.14,'#debf7c','#6b604d');}
  else if(r.kind==='stall'){art+='<path d="M'+number(X+w*.2)+' '+number(Y)+'V'+number(Y+h)+'M'+number(X+w*.5)+' '+number(Y)+'V'+number(Y+h)+'M'+number(X+w*.8)+' '+number(Y)+'V'+number(Y+h)+'" stroke="#e4bd93" opacity=".65"/>';}

  const feature=f.find(q=>q.id==='landmark:'+i);
  body+=feature?group(feature.id,feature.title,art,selection===feature.id):art;
 }
 if(selected?.kind==='door'&&reachable){
  const route=reachable(s.map,s.hero,selected.p);if(route?.length){const pts=[s.hero,...route].map(q=>number(px(q.x+.5))+','+number(py(q.y+.5))).join(' ');body+='<polyline points="'+pts+'" fill="none" stroke="#102039" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".88" pointer-events="none"/><polyline class="cartRouteLine" points="'+pts+'" fill="none" stroke="#ffe08e" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="5 3" pointer-events="none"/>';}}
 // Symbols identify actual fixed nearby contacts; label/info appears only on inspect.
 for(const q of f.filter(x=>x.p).sort((a,b)=>Number(a.id===selection)-Number(b.id===selection))){let x=px(q.p.x+.5),y=py(q.p.y+.5),marker='';
 if(q.kind==='door')marker=rect(x-5,y-5,10,10,'#d7b47b','#10263b','rx="2"')+rect(x-2,y-2,4,5,'#172a42','#d7b47b');
 else if(q.kind==='person')marker=circle(x,y,5,'#a4c6b2','#162940');
 else marker='<path d="M'+number(x)+' '+number(y-5)+'L'+number(x+5)+' '+number(y)+' '+number(x)+' '+number(y+5)+' '+number(x-5)+' '+number(y)+'Z" fill="#e5c78a" stroke="#172b41"/>';
 marker+=circle(x,y,Math.max(8,Math.min(14,U*.75)),'none','none','pointer-events="all"');
 if(q.id===selection)marker+=circle(x,y,10,'none','#102039','class="cartRingBase" pointer-events="none"')+circle(x,y,10,'none','#ffe08e','class="cartTargetRing" pointer-events="none"');
 body+=group(q.id,q.title,marker,selection===q.id);
 }
 let x=px(s.hero.x+.5),y=py(s.hero.y+.5);body+=circle(x,y,9,'#142a39',colors.player)+circle(x,y,4,colors.player,'#153746')+text(x+11,y-8,'YOU',8,'font-weight="bold" fill="#84efe0"');
 body+=text(14,H-25,'●  YOU',10,'fill="#84efe0"')+text(75,H-25,'□  Door',10)+text(142,H-25,'●  Person',10)+text(220,H-25,'◇  Landmark',10)+text(14,H-10,'Paved routes & green ground = walkable · north-up',9);
 return svgFrame(W,H,'Local map of '+m.short,body);
}
export function regionSVG(s,maps,selection='',questTargets=[]){
 const graph=regionGraph(s,maps,questTargets),raw=graph.nodes.map((n,i)=>({...n,pos:layouts[n.id]||[8+i,1]})),rows=[...new Set(raw.map(n=>n.pos[0]))].sort((a,b)=>a-b),nodes=raw.map(n=>({...n,x:[55,160,265][n.pos[1]],y:55+rows.indexOf(n.pos[0])*83})),lookup=Object.fromEntries(nodes.map(n=>[n.id,n])),height=Math.max(135,88+(rows.length-1)*83);
 let body=text(14,22,'DISCOVERED ROUTES',11,'letter-spacing="1.5"')+text(306,22,'NOT TO SCALE',9,'text-anchor="end"');
 // Cartographic contour rings indicate already visited outdoor hubs, not unexplored land.
 for(const n of nodes){let m=maps[n.id];if(m.theme==='town'||m.theme==='trail'){
  const x=n.x,y=n.y;
  body+='<path d="M'+(x-37)+' '+(y-15)+'Q'+(x-45)+' '+(y+9)+' '+(x-28)+' '+(y+19)+'Q'+x+' '+(y+29)+' '+(x+30)+' '+(y+17)+'Q'+(x+47)+' '+(y-4)+' '+(x+32)+' '+(y-18)+'Q'+x+' '+(y-28)+' '+(x-37)+' '+(y-15)+'Z" stroke="#75958f" stroke-opacity=".35" fill="#254858" fill-opacity=".35"/>';
  if(m.walls.some(w=>w.kind==='water'))body+='<path d="M'+(x-43)+' '+(y+5)+'Q'+(x-19)+' '+(y-14)+' '+x+' '+(y+4)+'T'+(x+43)+' '+(y+3)+'" fill="none" stroke="#7195a6" stroke-opacity=".6" stroke-width="4"/>';
 }}
 for(const e of graph.edges){let a=lookup[e.from],b=lookup[e.to];body+='<path d="M'+a.x+' '+a.y+'L'+b.x+' '+b.y+'" stroke="#13283d" stroke-width="5" fill="none"/><path d="M'+a.x+' '+a.y+'L'+b.x+' '+b.y+'" stroke="#e0c48b" stroke-opacity=".88" stroke-width="2.2" stroke-dasharray="4 2" fill="none"/>';}
 for(const n of nodes){
  const x=n.x,y=n.y,m=maps[n.id],ink=n.current?colors.player:'#e8c88d';
  let art=circle(x,y,15,n.current?'#274858':'#20344f',n.current?colors.player:'#d3b778');
  if(m.theme==='trail')art+='<path d="M'+(x-8)+' '+(y+8)+'L'+(x-1)+' '+(y-9)+'L'+(x+7)+' '+(y+8)+'Z" fill="'+ink+'"/><path d="M'+(x-2)+' '+(y+8)+'L'+(x+5)+' '+(y-6)+'L'+(x+11)+' '+(y+8)+'Z" fill="#9ebca6"/>';
  else if((m.region==='underworks'||m.region==='asterCave'))art+='<path d="M'+(x-8)+' '+(y+8)+'V'+(y-1)+'Q'+x+' '+(y-13)+' '+(x+8)+' '+(y-1)+'V'+(y+8)+'Z" fill="'+ink+'"/><rect x="'+(x-3)+'" y="'+(y-1)+'" width="6" height="9" fill="#21364b"/>';
  else art+='<path d="M'+(x-10)+' '+(y-1)+'L'+x+' '+(y-10)+'L'+(x+10)+' '+(y-1)+'Z" fill="'+ink+'"/><rect x="'+(x-7)+'" y="'+(y-1)+'" width="14" height="9" fill="'+ink+'"/><rect x="'+(x-2)+'" y="'+(y+2)+'" width="4" height="6" fill="#21364b"/>';

  art+='<rect x="'+(n.x-46)+'" y="'+(n.y-20)+'" width="92" height="70" fill="none" pointer-events="all"/>';
  const lines=labelWords(n.name),labelW=Math.min(100,Math.max(42,Math.max(...lines.map(t=>t.length))*6.1+8));
  art+=rect(n.x-labelW/2,n.y+16,labelW,lines.length*13+3,'#152741','#314760','rx="3"');
  for(const [i,t] of lines.entries())art+=text(n.x,n.y+27+i*13,t,11,'text-anchor="middle"');
  if(n.quest)art+=circle(n.x,n.y,21,'none','#ffd26e','stroke-width="3" stroke-dasharray="3 2"')+text(n.x,n.y+14,'✦',12,'text-anchor="middle" fill="#ffe2a1"');
  if(n.current)art+=text(n.x,n.y-21,'YOU',9,'text-anchor="middle" fill="#81e5d8" font-weight="bold"');
  body+=group('region:'+n.id,n.name,art,selection==='region:'+n.id);
 }
 return svgFrame(320,height+22,'Discovered regional route chart',body);
}
export function mapPanel(s,world,ui={}){
 const tab=['region','coach'].includes(ui.mapTab)?ui.mapTab:'local',m=world.stateMap?.(s,s.map)||world.MAPS[s.map],maps={...world.MAPS,[s.map]:m},known=discoveredMaps(s,world.MAPS),f=localFeatures(s,maps),q=world.getObjective(s),pinId=s.journalPin||ui.trackedQuest,guide=pinId?wayfinderSnapshot(s,world,{ids:[pinId]}).guidance[pinId]:null,route=guide?.route,sel=ui.mapSelection||(tab==='local'&&route?.feature?route.feature:''),questTargets=route?.kind==='door'?[route.to]:route?.kind==='local'?[s.map]:[],graph=regionGraph(s,world.MAPS,questTargets);
 let body='<nav class="cartTabs journalTabs" aria-label="Map views"><button data-maptab="local" aria-label="Local map" aria-pressed="'+(tab==='local')+'">Local</button><button data-maptab="region" aria-label="Region chart" aria-pressed="'+(tab==='region')+'">Region</button><button data-maptab="coach" aria-pressed="'+(tab==='coach')+'">Fast travel</button></nav>';
 if(tab==='coach')return body+coachPanel(s,world);
 if(guide)body+='<aside class="cartDetail questGuide cartPin" aria-label="Tracked quest · '+esc(guide.q.title)+'"><div class="cartPinInfo"><small>PINNED ROUTE</small><h3>'+esc(guide.q.title)+'</h3><p>'+esc(routeHint(route))+'</p></div><div class="cartPinActions">'+(route?.feature?'<button data-questlocal="'+esc(route.feature)+'" aria-controls="wayfinderMapFocus" aria-label="Locate '+esc(route.kind==='door'?route.door:route.label)+' on local map">Locate</button>':'')+'<button data-questunpin="1" aria-label="Unpin quest">×</button></div><p class="cartPinObjective">'+esc(guide.q.objective)+'</p></aside>';
 const selectedLocal=tab==='local'?f.find(x=>x.id===sel):null,trackedHere=selectedLocal&&route?.feature===sel;
 body+=tab==='local'?'<section id="wayfinderMapFocus" class="cartMapFocus" aria-label="Local map"><div class="cartSectionHeading"><h3>'+esc(m.short)+'</h3><span>Local survey</span></div>'+(trackedHere?'<p class="cartRouteStatus" role="status"><b>✓ Highlighted · '+esc(route.kind==='door'?route.door:route.label)+'</b><span>'+(selectedLocal.kind==='door'?'Follow the dotted gold route.':'Find the gold-ringed contact or clue.')+' Walk there yourself.</span></p>':'<p class="cartHint cartCompactHint">Tap a visible doorway, person or clue to inspect it.</p>')+localSVG(s,maps,(a,x,y)=>world.blocked(a,x,y,s),(a,b,c)=>world.reachable(a,b,c,{state:s}),sel)+'</section>':'<section class="cartMapFocus" aria-label="Region chart"><div class="cartSectionHeading"><h3>Discovered routes</h3><span>'+known.length+' visited</span></div><p class="cartHint cartCompactHint">Only known places and routes are shown. Tap a place for details.</p>'+regionSVG(s,world.MAPS,sel,questTargets)+'</section>';
 let title=tab==='local'?m.short:'Your explored region',detail=tab==='local'?'Your party is marked in teal. Gold doors show real entrances.':'Discovered locations: '+known.length+'. Connecting lines are actual map connections; the chart is schematic, not to scale.';
 if(tab==='local'){let a=f.find(x=>x.id===sel);if(a){title=route?.building&&route.feature===sel?(route.door||route.label):a.title;detail=a.kind==='door'?(route?.building&&route.feature===sel?'Enter '+(route.door||route.label)+' through this building entrance.':a.destination?'Walk to the entrance for '+a.destination+'.':'This doorway leads to an unexplored area.')+' The dotted route is an approach guide, not permission to enter.':a.kind==='person'?'Find this person in the scene and talk to them.':a.kind==='clue'?'Walk to this landmark to examine it.':'This landmark is shown in its real location.';}}
 else {let a=graph.nodes.find(x=>'region:'+x.id===sel);if(a){title=a.name;let links=graph.edges.flatMap(e=>e.from===a.id?[e.to]:e.to===a.id?[e.from]:[]).map(id=>world.MAPS[id].short);detail=(a.current?'You are here. ':(a.known?'Visited. ':'Quest location · not yet visited. '))+(links.length?'Known connections: '+links.join(' · ')+'.':'No connected places discovered yet.');}}
 return body+'<div class="cartDetail cartSelection" aria-live="polite"><small>SELECTED LOCATION</small><h3>'+esc(title)+'</h3><p>'+esc(detail)+'</p></div><div class="cartObjective cartMainObjective"><small>MAIN STORY</small><b>'+esc(q.title)+'</b><p>'+esc(q.text)+'</p></div><p class="cartHint cartCompactHint">A map guide never unlocks travel or moves your party.</p>';
}
