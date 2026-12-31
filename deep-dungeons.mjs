import {nightBattleMax} from './night-encounters.mjs';
// Chapter-end optional dungeon atlas. Four physically distinct authored maps
// per region, no clock, no mandatory story flags or repeat rewards.
import {DEEP_GEOMETRY} from './deep-dungeon-geometry.mjs';
import {makeFormation} from './battle-formation.mjs';
import {resolveTurn,finishBattle,reviveAfterVictory,recoverParty,totalOwned} from './party.mjs';
import {awardXP} from './riverlands.mjs';
import {grantLoot} from './loot-routing.mjs';
const R=(x,y,w,h,kind='wall',extra={})=>({x,y,w,h,kind,...extra});
const P=(id,x,y,to,tx,ty,label,extra={})=>({id,x,y,to,tx,ty,label,...extra});
const I=(id,x,y,label)=>({id,x,y,label});
const shell=(w,h)=>[R(0,0,w,1),R(0,h-1,w,1),R(0,1,1,h-2),R(w-1,1,1,h-2)];
// Each floor has its own geometry: title, dimensions, divider axis, position,
// crossing coordinate, direction, hazard, explicit interior rock/pool formations.
const L=(name,w,h,a,cut,gap,rev,hazard,obstacles)=>({name,w,h,a,cut,gap,rev,hazard,obstacles});
const D= (id,chapter,title,hub,hubName,entrance,back,palette,material,bonus,guard,boss,floors)=>({id,chapter,title,hub,hubName,entrance,back,palette,material,bonus,guard,boss,floors});
const A=[
D('reed-vault',1,'The Siltbound Undercroft','floodVillage','Brackenford',[18,23],[18,22],['#3b5148','#596954','#8b9781','#303f39'],'River glass','Silt crystal',
 ['Reedlock Keeper',43,6,10],['Undertow Custodian',58,7,12],[
 L('Sunken Sluice',20,16,'x',9,10,false,'water',[[4,3,2,3,'water'],[14,7,3,2,'water']]),
 L('Root Cellars',23,19,'y',10,15,false,'wall',[[5,5,3,2],[16,13,2,3,'water'],[10,3,2,3]]),
 L('The Two Weirs',25,18,'x',13,5,true,'water',[[4,8,3,7,'water'],[18,11,3,2],[8,3,2,2]]),
 L('Undertow Court',26,20,'y',10,6,true,'water',[[4,3,3,2,'water'],[17,12,4,2,'water'],[13,5,2,2]])]),
D('salt-vault',2,'Whitebell Quarry','saltMill','Salt Mill',[4,17],[4,16],['#5b5750','#746c60','#aea08d','#403d38'],'Iron scrap','Quartz shard',
 ['Salt Gatebreaker',70,8,13],['The Whitebell',88,9,15],[
 L('Broken Haulage',25,18,'y',8,5,true,'wall',[[9,3,3,2],[17,11,3,4],[5,12,2,3]]),
 L('Cinder Gallery',21,24,'x',10,17,false,'wall',[[3,8,3,4],[14,4,3,2],[14,19,2,2]]),
 L('Windlass Crossing',28,20,'y',12,21,false,'water',[[5,4,5,2],[16,3,2,4],[8,15,3,2,'water']]),
 L('Whitebell Chamber',27,23,'x',14,8,true,'wall',[[4,7,3,5],[20,12,3,4],[8,17,3,2]])]),
D('briar-vault',3,'The Living Rootways','briartown','Briarwatch',[13,27],[13,26],['#3f5444','#5c6951','#8d9775','#2d4238'],'Silt crystal','River glass',
 ['Rootbound Gatekeeper',89,9,15],['The Briar Colossus',115,11,17],[
 L('Moss Stair',24,20,'x',11,14,false,'water',[[4,4,4,3,'water'],[16,9,4,4,'water'],[6,11,2,3]]),
 L('Twisted Root Maze',29,21,'x',16,6,true,'wall',[[6,5,3,10],[11,14,2,3],[22,9,3,5]]),
 L('Veins of Sap',23,25,'y',13,8,false,'water',[[5,4,3,5,'water'],[16,16,2,5,'water'],[12,5,3,2]]),
 L('Heartroot Glade',30,23,'y',10,22,true,'water',[[6,4,5,2,'water'],[10,14,5,3],[24,15,2,4,'water']])]),
D('glass-vault',4,'The Prism Ossuary','highmarket','Highmarket',[24,25],[24,24],['#405265','#596d84','#9db4c4','#2e3b4d'],'Quartz shard','Iron scrap',
 ['Prism Gate Sentinel',108,10,17],['The Lens Sovereign',145,12,20],[
 L('Mirror Labyrinth',27,19,'x',12,8,true,'wall',[[4,4,3,5],[18,11,2,4],[21,3,3,2]]),
 L('Broken Refraction',23,26,'y',13,18,true,'water',[[4,5,3,4,'water'],[10,17,3,4],[16,5,3,2]]),
 L('Opposed Lenses',31,22,'x',15,15,false,'wall',[[5,4,3,8],[20,4,3,6],[25,15,3,2]]),
 L('Ossuary of Light',28,25,'y',12,7,false,'wall',[[4,4,3,4],[18,17,5,3],[14,7,3,2]])]),
D('chalk-vault',5,'The Drowned Chalkworks','saltwind','Saltwind Quay',[41,28],[41,27],['#655f56','#847c69','#b6ad91','#4d4840'],'Iron scrap','Quartz shard',
 ['Chalk Sluice Guardian',125,11,19],['The Drowned Surveyor',158,13,22],[
 L('Airshaft Descent',21,27,'y',14,5,false,'wall',[[11,4,3,5],[5,19,3,4],[16,18,2,3]]),
 L('Flooded Tramway',31,18,'x',17,9,false,'water',[[4,5,7,2,'water'],[22,4,4,3,'water'],[10,12,3,2]]),
 L('The Tidal Capstans',28,24,'y',10,20,true,'water',[[5,5,4,3,'water'],[13,15,2,5],[22,17,3,2,'water']]),
 L('Chalk Tidepool',33,23,'x',19,16,true,'water',[[5,4,5,5,'water'],[12,13,3,5,'water'],[25,4,3,5]])]),
D('copper-vault',6,'The Copperwake Engines','solace','Solace',[39,26],[39,25],['#4b5348','#6c7462','#9b9879','#343d36'],'Iron scrap','Quartz shard',
 ['Copper Relay Guardian',142,12,21],['The Coil Regent',177,14,24],[
 L('Verdigris Intake',26,23,'x',9,15,true,'water',[[4,5,2,5,'water'],[13,12,4,3],[21,4,2,5]]),
 L('Valve Foundry',30,22,'y',11,11,false,'wall',[[5,4,4,3],[18,4,2,6],[21,15,4,3]]),
 L('Opposed Dynamo',29,27,'x',18,6,false,'wall',[[5,5,5,3],[12,12,2,8],[22,9,3,6]]),
 L('Copperwake Core',34,24,'y',13,24,true,'water',[[5,6,6,3,'water'],[16,16,3,4],[26,5,2,5,'water']])]),
D('reef-vault',7,'The Ninth Reef Below','dawnwatch','Dawnwatch',[39,25],[39,24],['#494258','#665a77','#a495ba','#342d44'],'Silt crystal','Quartz shard',
 ['Echo Gatewarden',157,13,22],['The Ninth Reef Echo',198,15,25],[
 L('Pearlescent Shaft',27,26,'y',9,20,true,'water',[[4,4,3,3,'water'],[12,14,3,6],[20,18,3,4,'water']]),
 L('Reef Lanterns',34,21,'x',21,7,false,'wall',[[4,6,5,3],[13,11,3,5],[25,12,4,5]]),
 L('The Twin Echo Pools',32,27,'y',15,7,false,'water',[[4,4,5,6,'water'],[23,4,4,7,'water'],[18,20,3,3]]),
 L('Sleepless Bell Chamber',35,29,'x',16,19,true,'water',[[4,6,5,7],[9,21,3,4,'water'],[23,8,5,5,'water'],[26,20,3,3]])])
];
export const DUNGEONS=Object.freeze(Object.fromEntries(A.map(h=>[h.id,h])));
const F=(d,n)=>'deep-'+d.id+'-'+n;
const key=(d,n,k)=>F(d,n)+'-'+k;
const complete=(s,d)=>d.chapter===1?s.story?.river?.completed===true:s.story?.['chapter'+d.chapter]?.complete===true;
const prog=(s,d)=>s.deepDungeons?.progress?.[d.id]||{stage:0,runes:0,finds:0};
const write=(s,d)=>((s.deepDungeons??={version:1,progress:{}}).progress[d.id]??={stage:0,runes:0,finds:0});
const mask=(n)=>1<<(n-1);
const quiet=s=>!s.dialog&&!s.battle&&!s.menu&&!s.victoryReceipt;
const near=(s,map,p)=>s.map===map&&Math.abs(s.hero.x-p[0])+Math.abs(s.hero.y-p[1])<=1;
const here=(s,d,n)=>s.map===F(d,n);
const groups=new Map(),look=new WeakMap();
function span(f,far=false){
 const q=f.a==='x'?f.w:f.h;const left=Boolean(f.rev)===far;
 return left?[2,f.cut-2]:[f.cut+2,q-3];
}
function xy(f,c,t){return f.a==='x'?[c,t]:[t,c];}
function coords(f){
 const [a,b]=span(f),[u,v]=span(f,true),len=f.a==='x'?f.h:f.w;
 const from=Math.round((a+b)/2),to=Math.round((u+v)/2);
 return {spawn:xy(f,a,len-4),back:xy(f,a,len-3),next:xy(f,v,3),return:xy(f,v,4),trigger:xy(f,from,Math.max(3,Math.min(len-4,f.gap-2))),rune2:xy(f,b,len-5),cache:xy(f,to,len-4),shortcut:xy(f,u,3)};
}
function within(r,p){return p[0]>=r.x&&p[0]<r.x+r.w&&p[1]>=r.y&&p[1]<r.y+r.h}
// Regional silhouettes: winding river channels, angular quarry shafts, root
// elbows, prism zigzags, chalk coves, stepped machinery lanes and reef curves.
// These are actual collision tiles, not decorative copies of the same room.
const bends={1:[-2,-1,1,2],2:[2,2,-2,-2],3:[-3,2,-1,3],4:[2,-2,3,-3],5:[-3,-2,2,3],6:[3,1,-1,-3],7:[-2,3,2,-3]};
function transverse(f,p){return f.a==='x'?p[1]:p[0]}
function axial(f,p){return f.a==='x'?p[0]:p[1]}
function cutAt(d,n,f,t){
 const len=f.a==='x'?f.h:f.w,pts=Object.values(coords(f));
 if(t>=f.gap-2&&t<=f.gap+3||pts.some(p=>Math.abs(transverse(f,p)-t)<=1&&Math.abs(axial(f,p)-f.cut)<=4))return f.cut;
 const zone=Math.min(3,Math.floor(t*4/len)),b=bends[d.chapter][(zone+n-1)%4];
 const axisLen=f.a==='x'?f.w:f.h;return Math.max(5,Math.min(axisLen-6,f.cut+b));
}
function divider(d,n,f){
 const len=f.a==='x'?f.h:f.w,out=[],gate=f.a==='x'?R(f.cut,f.gap,1,2,f.hazard,{deepBarrier:true}):R(f.gap,f.cut,2,1,f.hazard,{deepBarrier:true});
 let last=cutAt(d,n,f,1),start=1;
 const run=(cut,a,b)=>{if(b<=a)return;out.push(f.a==='x'?R(cut,a,1,b-a,f.hazard):R(a,cut,b-a,1,f.hazard));};
 for(let t=2;t<len;t++){
  const current=t===len-1?null:cutAt(d,n,f,t);
  if(t===f.gap||t===f.gap+2||t===len-1||current!==last){
   if(start<f.gap||start>=f.gap+2)run(last,start,t);
   if(current!==null&&t!==f.gap&&t!==f.gap+2&&current!==last)out.push(f.a==='x'?R(Math.min(current,last),t,Math.abs(current-last)+1,1,f.hazard):R(t,Math.min(current,last),1,Math.abs(current-last)+1,f.hazard));
   start=t;last=current;
  }
 }
 return [...out,gate];
}
function clearPaths(f,c,walls,n){
 const ghosts=[c.trigger,c.cache,...(n===3?[]:[c.rune2])],portal=[c.back,n===4?c.shortcut:c.next],walk=(start,end,open,adj=false)=>{
  const blocked=(p)=>p[0]<1||p[0]>=f.w-1||p[1]<1||p[1]>=f.h-1||walls.some(r=>(!open||!r.deepBarrier)&&within(r,p))||ghosts.some(q=>q[0]===p[0]&&q[1]===p[1]&&!(adj&&q===end))||portal.some(q=>q[0]===p[0]&&q[1]===p[1]&&q!==end);
  const q=[start],seen=new Set([start.join(',')]);for(let i=0;i<q.length;i++){
   const p=q[i],dist=Math.abs(p[0]-end[0])+Math.abs(p[1]-end[1]);if(dist<=(adj?1:0))return true;
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=[p[0]+dx,p[1]+dy],k=a.join(',');if(!seen.has(k)&&!blocked(a)){seen.add(k);q.push(a);}}
  }return false;
 };
 const far=n===4?c.shortcut:c.next;
 return walk(c.spawn,c.back,false)&&walk(c.spawn,c.trigger,false,true)&&(n!==3||walk(c.spawn,c.rune2,false))&&!walk(c.spawn,far,false)&&walk(c.spawn,far,true)&&walk(c.spawn,c.cache,true,true)&&walk(c.spawn,c.return,true);
}
function extraGeometry(d,n,f,c,walls){
 const {w,h}=f,p=Object.values(c),out=[...walls];
 const nearReserved=r=>p.some(q=>q[0]>=r.x-1&&q[0]<=r.x+r.w&&q[1]>=r.y-1&&q[1]<=r.y+r.h);
 const candidates=[];
 // Irregular bevels, alcove branches and regional special architecture.
 for(const [cx,cy,sx,sy] of [[1,1,1,1],[w-2,1,-1,1],[1,h-2,1,-1],[w-2,h-2,-1,-1]]){
  const k=(d.chapter+n+cx+cy)%3+2;
  for(let i=0;i<k;i++)for(let j=0;j<k-i;j++)candidates.push(R(cx+sx*i,cy+sy*j,1,1,d.chapter===1||d.chapter===5||d.chapter===7?'water':'wall'));
 }
 const branch=(x,y,ww,hh,k='wall')=>{if(x>0&&y>0&&x+ww<w&&y+hh<h)candidates.push(R(x,y,ww,hh,k));};
 for(const [x,y,ww,hh,k] of f.obstacles){
  const typ=k==='water'?'water':'wall',style=(d.chapter+n)%4;
  if(style===0){branch(x-1,y+1,1,Math.max(1,hh-1),typ);branch(x+ww,y+hh-1,2,1,typ);}
  if(style===1){branch(x+1,y-1,Math.max(1,ww-1),1,typ);branch(x+ww-1,y+hh,1,2,typ);}
  if(style===2){branch(x-2,y,2,1,typ);branch(x+ww-1,y-2,1,2,typ);}
  if(style===3){branch(x,y+hh,Math.max(1,ww-1),1,typ);branch(x+ww,y,1,Math.max(1,hh-1),typ);}
 }
 // Off-path treasury alcove with a mouth facing the earlier crossing.
 const [x,y]=c.cache;branch(x-2,y-1,1,3);branch(x-1,y+2,3,1);
 // Explicit regional ribs create different side rooms; each retained only if
 // every authored contact, retreat and progression route stays physically safe.
 if(d.chapter===2||d.chapter===6){branch(3,Math.floor(h/2),Math.floor(w/4),1);branch(w-5,Math.floor(h/3),1,Math.max(3,Math.floor(h/4)));}
 if(d.chapter===3||d.chapter===4){branch(Math.floor(w/3),3,1,Math.floor(h/4));branch(Math.floor(w*2/3),h-5,Math.floor(w/5),1);}
 if([1,5,7].includes(d.chapter)){branch(3,Math.floor(h/3),3,2,'water');branch(w-6,Math.floor(h/2),2,3,'water');}
 for(const r of candidates){if(nearReserved(r)||out.some(o=>r.x>=o.x&&r.y>=o.y&&r.x+r.w<=o.x+o.w&&r.y+r.h<=o.y+o.h))continue;const next=[...out,r];if(clearPaths(f,c,next,n))out.push(r);}
 return out;
}

// Offline editable compiler. Runtime only reads the frozen verified output.
export function compileDungeonGeometry(){
 const result={};for(const d of A){result[d.id]={};for(let n=1;n<=4;n++){const f=d.floors[n-1],c=coords(f),len=f.a==='x'?f.h:f.w;f.straight=false;
 const diagram=[...shell(f.w,f.h),...divider(d,n,f)],reserved=Object.values(c),rocks=f.obstacles.map(x=>R(...x)).filter(r=>!reserved.some(p=>within(r,p)));
 let walls=[...diagram,...rocks];if(!clearPaths(f,c,walls,n)){walls=[...diagram];for(const r of rocks){const next=[...walls,r];if(clearPaths(f,c,next,n))walls=next;}}
 if(!clearPaths(f,c,walls,n)){const divide=(i,h,meta={})=>f.a==='x'?R(f.cut,i,1,h,f.hazard,meta):R(i,f.cut,h,1,f.hazard,meta);walls=[...shell(f.w,f.h),divide(1,f.gap-1),divide(f.gap,2,{deepBarrier:true}),divide(f.gap+2,len-f.gap-3)];f.straight=true;for(const r of rocks){const next=[...walls,r];if(clearPaths(f,c,next,n))walls=next;}}
 walls=extraGeometry(d,n,f,c,walls);result[d.id][n]={straight:!!f.straight,walls};
 }}return result;
}
function build(d,n){
 const f=d.floors[n-1],c=coords(f),len=f.a==='x'?f.h:f.w;
 const compiled=DEEP_GEOMETRY[d.id][n];f.straight=compiled.straight;const walls=compiled.walls.map(r=>({...r})),reserved=Object.values(c);const objects=[],inspect=[],portals=[];
 // Chalkworks only: relocate the second control to the clear floor by the lamp.
 // Keep the authored frozen divider, original decor, portal/cache locations and
 // persistent mechanism IDs unchanged. Existing rune state follows the same ID.
 if(d.id==='chalk-vault'&&n===3)c.rune2=[20,18];
 const prop=(p,kind,id,label,passable=false,extra={})=>{objects.push(R(...p,1,1,kind,{passable,...extra}));inspect.push(I(id,...p,label));};
 const trigger=n===1?'Survey seal':n===2?d.guard[0]:n===3?'First '+(d.chapter===5?'capstan':d.chapter===6?'dynamo':'resonance plate'):d.boss[0];
 prop(c.trigger,n===2||n===4?'crystals':n===3?'depthPlate':'slate',key(d,n,'trigger'),trigger,n===3,n===3?{expeditionPlate:1,plateColor:'amber'}:{});
 if(n===3)prop(c.rune2,'depthPlate',key(d,n,'rune2'),'Second '+(d.chapter===5?'capstan':d.chapter===6?'dynamo':'resonance plate'),true,{expeditionPlate:2,plateColor:'blue'});
 prop(c.cache,'ledgerDesk',key(d,n,'cache'),n===4?'Sealed expedition treasury':'Forgotten supply cache');
 // Different map-specific palette, region native rocks/crystals, lamps and
 // scattered ore. Preserve only noncolliding optional props.
 const regional=['barrel','ore','crystals','glassObelisk','barrel','forgeAnvil','crystals'][d.chapter-1];const decor=[[f.w-3,f.h-3,'lamp'],[3,3,'ore'],[Math.floor(f.w/2),3,'crystals'],[Math.floor(f.w/2),f.h-4,'stalagmite'],[3,f.h-5,'lamp'],[Math.floor(f.w*.72),Math.floor(f.h*.28),regional],[Math.floor(f.w*.25),Math.floor(f.h*.67),regional],[Math.floor(f.w*.72),Math.floor(f.h*.67),'lamp']];
 for(const [x,y,k] of decor)if(!walls.some(r=>within(r,[x,y]))&&!reserved.some(p=>Math.abs(p[0]-x)+Math.abs(p[1]-y)<2))objects.push(R(x,y,1,1,k));
 const prior=n===1?null:coords(d.floors[n-2]),next=n===4?null:coords(d.floors[n]);
 portals.push(P(key(d,n,'back'),...c.back,n===1?d.hub:F(d,n-1),...(n===1?d.back:prior.return),n===1?'Leave for '+d.hubName:'Ascend to '+d.floors[n-2].name));
 if(n<4)portals.push(P(key(d,n,'next'),...c.next,F(d,n+1),...next.spawn,'Descend · '+d.floors[n].name,{deepDungeon:d.id,need:n}));
 else portals.push(P(key(d,n,'shortcut'),...c.shortcut,d.hub,...d.back,'Opened expedition shortcut · '+d.hubName,{deepDungeon:d.id,need:4}));
 const terrain=f.hazard==='water'?{tone:[.86,1.03,1.04]}:{tone:[1.04,.95,.88]};
 const m={name:d.title+' · '+f.name,short:f.name,w:f.w,h:f.h,theme:'archive',region:'asterCave',floor:(d.chapter+n)%3+1,groundPalette:d.palette,...terrain,deepDungeon:d.id,deepFloor:n,depthChapter:d.chapter,indoor:true,walls,objects,inspect,npcs:[],portals};
 groups.set(F(d,n),{d,n,f,c});return m;
}
export function installDeepDungeons(MAPS){
 for(const d of A){const m=MAPS[d.hub],first=coords(d.floors[0]);if(!m.portals.some(p=>p.id===key(d,0,'entrance')))m.portals.push(P(key(d,0,'entrance'),...d.entrance,F(d,1),...first.spawn,'Deep expedition · '+d.title,{deepDungeon:d.id,need:0}));
  for(let n=1;n<=4;n++)MAPS[F(d,n)]=build(d,n);
 }
}
export function deepPortalVisible(s,p){const d=DUNGEONS[p.deepDungeon];return !p.deepDungeon||!!d&&complete(s,d)&&prog(s,d).stage>=p.need;}
export function deepPortalGuard(s,p){return p.deepDungeon&&!deepPortalVisible(s,p)?false:null;}
export function deepMap(s,m){const g=groups.get(s.map);if(!g)return m;const {d,n}=g,p=prog(s,d);if(p.stage<n&&!p.finds&&!p.runes)return m;
 const state=[p.stage>=n,Boolean(p.finds&mask(n)),n===3?p.runes:0].join(':');let cache=look.get(m);if(!cache)look.set(m,cache=new Map());if(!cache.has(state)){const open=p.stage>=n,seen=!!(p.finds&mask(n));cache.set(state,{...m,walls:open?m.walls.filter(r=>!r.deepBarrier):m.walls,objects:m.objects.map(o=>o.expeditionPlate?{...o,lit:open||p.runes>=o.expeditionPlate}:o.kind==='ledgerDesk'&&seen?{...o,kind:'barrel'}:o),inspect:m.inspect.map(i=>i.id===key(d,n,'cache')&&seen?{...i,label:'Empty expedition cache'}:i.id===key(d,n,'trigger')&&open?{...i,label:'Quiet expedition seal'}:i),roads:open&&g.f.hazard==='water'?[g.f.a==='x'?R(g.f.cut,g.f.gap,1,2):R(g.f.gap,g.f.cut,2,1)]:m.roads,revision:(m.revision||'')+':deep:'+state});}return cache.get(state);
}
const DIALOG=(lines,end=null,options=null)=>({speaker:'Cael',portrait:'cael',lines,...(end?{end}:{}),...(options?{options}:{})});
const choices=[{id:'challenge',label:'Challenge the guardian'},{id:'leave',label:'Withdraw for now'}];
export const DEEP_DIALOGS={};
for(const d of A)for(let n=1;n<=4;n++){
 const f=d.floors[n-1],base=F(d,n);
 DEEP_DIALOGS[base+'-open']=DIALOG([n===1?'The regional expedition note matches these markings. The survey seal releases the blocked passage.':'The two mechanisms resonate. The divider releases and the old way opens.'],base+':open');
 DEEP_DIALOGS[base+'-rune1']=DIALOG([d.id==='chalk-vault'&&n===3?'The first capstan is set. Locate the second capstan beside the lamp on this side of the divider.':'The first mechanism is set. Locate the second control on this side of the divider.'],base+':rune1');
 DEEP_DIALOGS[base+'-rune1-set']=DIALOG([d.id==='chalk-vault'&&n===3?'The first capstan is already set. Locate the second capstan beside the lamp on this side of the divider.':'The first mechanism is already set. Locate the second control on this side of the divider.']);
 DEEP_DIALOGS[base+'-order']=DIALOG(['The second mechanism has no power yet. Set the first one before returning.']);
 DEEP_DIALOGS[base+'-battle']=DIALOG([n===2?d.guard[0]+' blocks the passage. Guard against its warned surge; you can return to town any time.':d.boss[0]+' guards the expedition treasury. Prepare your equipment and use the party’s abilities. The main road is never locked by this challenge.'],base+':battle',choices);
 DEEP_DIALOGS[base+'-cache']=DIALOG([n===4?'The sealed expedition treasury contains a regional craft stockpile and a cache of crowns. The shortcut beyond is open.':'There are usable remnants in the old supply cache. Recover them once; leave the rest intact.'],base+':cache');
 DEEP_DIALOGS[base+'-quiet']=DIALOG(['The way is already open. Nothing here resets the expedition.']);
 DEEP_DIALOGS[base+'-empty']=DIALOG(['The cache has already been recovered.']);
 DEEP_DIALOGS[base+'-locked']=DIALOG(['The barrier is still sealed. Open the passage before claiming this cache.']);
}
const dialog=(s,id)=>{s.dialog={id,line:0};s.event='Deep expedition';return true;};
export function deepInteraction(s,id){
 const g=groups.get(s.map);if(!g||![key(g.d,g.n,'trigger'),key(g.d,g.n,'rune2'),key(g.d,g.n,'cache')].includes(id))return null;
 const {d,n,c}=g,p=prog(s,d),base=F(d,n);if(!quiet(s)||!complete(s,d)||p.stage<n-1)return false;
 if(id===key(d,n,'cache'))return near(s,F(d,n),c.cache)?dialog(s,base+(p.stage<n?'-locked':p.finds&mask(n)?'-empty':'-cache')):false;
 if(id===key(d,n,'rune2'))return n===3&&near(s,F(d,n),c.rune2)?dialog(s,base+(p.stage>=3?'-quiet':p.runes===1?'-open':'-order')):false;
 if(!near(s,F(d,n),c.trigger))return false;
 return dialog(s,base+(p.stage>=n?'-quiet':n===1?'-open':n===3?p.runes?'-rune1-set':'-rune1':'-battle'));
}
const SIDEGRADES={2:'Ridgewalker boots',4:'Reedweave boots',5:'Copperthread cap',6:'Wool-lined boots',7:'Rivetweave coat'};
const reward=(d,n,s)=>{if(n<4)return {coins:1,items:[[n===2?d.bonus:d.material,n===3?2:1]]};const gear=SIDEGRADES[d.chapter],available=gear&&totalOwned(s,gear)===0;return {coins:7+Math.floor(d.chapter/2),items:available?[[d.material,2],[d.bonus,1],[gear,1]]:[[d.material,3],[d.bonus,2]]};};
function start(s,d,n){
 const g=groups.get(s.map);if(!quiet(s)||!g||g.d!==d||g.n!==n||prog(s,d).stage!==n-1||!near(s,F(d,n),g.c.trigger))return false;
 const [name,hp,power,charge]=n===2?d.guard:d.boss;
 s.battle={region:'deepDungeon',deepId:d.id,deepFloor:n,huntChapter:d.chapter,enemyId:'deep-'+d.id+(n===2?'-keeper':'-warden'),name,hp,maxHp:hp,turn:0,guard:false,charging:false,intent:'The guardian watches the route.',log:'The guardian gathers its strength.'};
 makeFormation(s,{power,charge});s.battle.foes[0].role='Boss';s.event='Deep expedition encounter · '+name;return true;
}
export function deepFinish(s,dia,choice,id){
 if(!Object.hasOwn(DEEP_DIALOGS,id))return false;const end=dia.end;if(!end)return true;const [map,kind]=end.split(':'),g=groups.get(map);
 if(!g||!here(s,g.d,g.n)||!complete(s,g.d))return true;const {d,n,c}=g,p=prog(s,d);
 if(kind==='rune1'&&n===3&&p.stage===2&&p.runes===0&&near(s,map,c.trigger)){write(s,d).runes=1;s.event='First mechanism set.';}
 if(kind==='open'&&p.stage===n-1&&(n===1&&near(s,map,c.trigger)||n===3&&p.runes===1&&near(s,map,c.rune2))){let r=write(s,d);r.stage=n;if(n===3)r.runes=2;s.event='The passage is open.';}
 if(kind==='battle'&&[2,4].includes(n)&&choice==='challenge')start(s,d,n);
 if(kind==='cache'&&p.stage>=n&&!(p.finds&mask(n))&&near(s,map,c.cache)){const r=reward(d,n,s);write(s,d).finds|=mask(n);s.hero.gold+=r.coins;for(const [item,q] of r.items)grantLoot(s,item,q);s.event='Recovered '+r.coins+' crowns · '+r.items.map(([i,q])=>q+' '+i).join(' · ');}
 return true;
}
export function deepBattleAction(s,act,item,actor,target,turn){
 const b=s.battle,g=groups.get(s.map);if(!g||b?.region!=='deepDungeon'||!deepValid(s))return false;
 const {d,n}=g,[name,hp,power,charge]=n===2?d.guard:d.boss;
 const result=resolveTurn(s,act,item,actor,target,{name,power,charge,intent:'The guardian prepares a surge.'},turn);if(!result)return false;if(result==='continue')return true;
 finishBattle(s,result);
 if(result==='victory'){reviveAfterVictory(s);write(s,d).stage=n;const xp=n===2?3+d.chapter:5+d.chapter*3;awardXP(s,xp,b);s.hero.gold+=2+Math.floor(d.chapter/2);s.event='Guardian defeated · passage opened.';}
 else if(result==='defeat'){recoverParty(s);s.event='The party withdrew. Return when ready.';}
 else s.event='The guardian remains. Retreat or retry when ready.';
 return true;
}
export function deepValid(s){
 const store=s.deepDungeons;if(store!==undefined&&(!store||store.version!==1||!store.progress||Array.isArray(store.progress)||Object.entries(store.progress).some(([id,p])=>!DUNGEONS[id]||!complete(s,DUNGEONS[id])||!p||!Number.isInteger(p.stage)||p.stage<0||p.stage>4||!Number.isInteger(p.runes)||p.runes<0||p.runes>2||p.runes===1&&p.stage!==2||p.runes===2&&p.stage<3||p.stage>=3&&p.runes!==2||!Number.isInteger(p.finds)||p.finds<0||p.finds>=(1<<p.stage))))return false;
 const g=groups.get(s.map);if(g){const {d,n,f,c}=g,p=prog(s,d);if(!complete(s,d)||p.stage<n-1)return false;const point=[s.hero.x,s.hero.y],q=axial(f,point),cut=f.straight?f.cut:cutAt(d,n,f,transverse(f,point));if(p.stage<n&&(f.rev?q<cut:q>cut))return false;}
 const b=s.battle;if(b?.region==='deepDungeon'){if(!g||![2,4].includes(g.n)||prog(s,g.d).stage!==g.n-1||b.deepId!==g.d.id||b.deepFloor!==g.n||b.enemyId!=='deep-'+g.d.id+(g.n===2?'-keeper':'-warden')||b.maxHp!==nightBattleMax(b,g.n===2?g.d.guard[1]:g.d.boss[1])||b.hp<=0||b.hp>b.maxHp)return false;}
 return true;
}
export function deepJournal(s){return A.filter(d=>complete(s,d)).map(d=>{const p=prog(s,d),cleared=p.stage===4,claimed=Boolean(p.finds&8),n=Math.min(4,p.stage+1);return {id:'deep-'+d.id,title:d.title,status:cleared&&claimed?'completed':p.stage||groups.get(s.map)?.d===d?'active':'available',objective:cleared?(claimed?'Expedition treasury recovered; exit shortcut remains open.':'Collect the final expedition treasury.'):'Return to '+d.hubName+' and explore '+d.floors[n-1].name+'. '+(n===3?'Set both physical mechanisms.':n===2||n===4?'Challenge the guardian when ready.':'Read the survey seal.'),where:p.stage||groups.get(s.map)?.d===d?d.floors[n-1].name:d.hubName,step:p.stage,total:4,reward:'Four one-time caches · craft materials, crowns, limited XP'+(SIDEGRADES[d.chapter]?' · '+SIDEGRADES[d.chapter]+' (if not already owned)':'')};});}
export function deepTargets(s,qid){const d=A.find(d=>'deep-'+d.id===qid);if(!d||!complete(s,d))return [];const p=prog(s,d),n=Math.min(4,p.stage+1),g=groups.get(s.map);if(g?.d===d){if(p.stage>=g.n){const ref=!(p.finds&mask(g.n))?'cache':g.n===4?'shortcut':'next';return [{map:s.map,id:key(d,g.n,ref)}];}return [{map:s.map,id:key(d,g.n,g.n===3&&p.runes===1?'rune2':'trigger')}];}return [{map:d.hub,id:key(d,0,'entrance')},{map:F(d,n),id:key(d,n,p.stage===4?'cache':n===3&&p.runes===1?'rune2':'trigger')}];}
export const deepFloorData=(id,n)=>groups.get(F(DUNGEONS[id],n));
