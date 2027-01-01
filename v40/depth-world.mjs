// V24 optional world depth. Independent permanent state, one-time rewards,
// physical state projections, and real player-chosen alternative routes.
import {grantLoot} from './loot-routing.mjs';
import {awardXP} from './riverlands.mjs';
const R=(x,y,w,h,kind,more={})=>({x,y,w,h,kind,...more});
const I=(id,x,y,label,more={})=>({id,x,y,label,...more});
const N=(id,x,y,palette,name)=>({id,x,y,palette,name,patrol:[]});
const P=(id,x,y,to,tx,ty,label,more={})=>({id,x,y,to,tx,ty,label,...more});
const c=(id,map,x,y,label,kind='slate',extra={})=>({id,map,x,y,label,kind,...extra});
const npc=(id,map,x,y,name,palette)=>c(id,map,x,y,name,'npc',{palette});
const opts=(...a)=>a.map(([id,label])=>({id,label}));
const D=(speaker,portrait,lines,end=null,options=null)=>({speaker,portrait,lines,...(end?{end}:{}),...(options?{options}:{})});
const shell=(w,h)=>[R(0,0,w,1,'wall'),R(0,h-1,w,1,'wall'),R(0,1,1,h-2,'wall'),R(w-1,1,1,h-2,'wall')];
const openChapter=(s,n)=>n===1?!!s.story?.river?.completed:n===2?!!s.story?.river?.completed&&s.story?.chapter2?.stage>=1:!!s.story?.['chapter'+(n-1)]?.complete&&s.story?.['chapter'+n]?.stage>=1;
const depth= s=>s.depthWorld??={schema:1,quests:{},puzzles:{},clues:{}};
const qr=(s,id)=>s.depthWorld?.quests?.[id]||null;
const pr=(s,id)=>s.depthWorld?.puzzles?.[id]||{known:false,step:0,open:false,done:false};
const getPuzzle=(s,id)=>depth(s).puzzles[id]??={known:false,step:0,open:false,done:false};
const claimed=(s,id)=>s.depthWorld?.clues?.[id]===true;
const near=(s,d)=>s.map===d.map&&Math.abs(s.hero.x-d.x)+Math.abs(s.hero.y-d.y)<=1;
const quiet=s=>!s.battle&&!s.dialog&&!s.menu&&!s.victoryReceipt;
const begin=(s,id)=>{s.dialog={id,line:0};s.event='Conversation';return true;};
// Five actual multi-solution quests, including three curated road events.
// A branch is a different sequence of contacts/physical actions, not only
// cosmetic final dialogue. Equal modest reward avoids a "best" moral answer.
const quests=[
 {id:'depth-dry-store',chapter:1,title:'A dry place for winter',where:'Brackenford',offer:npc('depth-dry-keeper','floodVillage',26,14,'Hester the storekeeper','nessa'),
  offerText:['The flood has gone down, but the community store still holds damp boards. The ferry families need somewhere dry for their supplies.','We can repair this store in place, or ask the cottage keeper to take the stock elsewhere. Neither is a perfect answer.'],
  routes:{
   repair:{label:'Repair the old store',steps:[
    {site:c('depth-dry-shelf','floodVillage',27,16,'Waterlogged shelf','barrel'),text:'The lower boards have swollen. We can lift the dry shelf onto the stone base and leave space beneath.'},
    {site:c('depth-dry-latch','floodVillage',25,17,'Rusted store latch','slate'),text:'The latch moves when the shelf is seated. I fit the spare catch from the rack. The store will close properly again.'}
   ],end:'The old store is dry again. The families can keep their own supplies under a repaired roof.',after:'Hester is using the restored shelf, and a working lantern marks the store.'},
   relocate:{label:'Agree a safer storage place',steps:[
    {site:npc('depth-dry-cottage','ferryCottage',7,6,'Anwen the cottage keeper','sera'),text:'The dry corner of the ferry cottage has room for two more boxes. I can leave the key with the storekeeper.'},
    {site:npc('depth-dry-supplier','riverShop',3,5,'Merrit the supply runner','oren'),text:'I can carry the reserve boxes to Anwen when the ferry arrives. No need to pay for new timbers.'}
   ],end:'The stock is moved to a dry cottage. The old store stays open as a shared repair space.',after:'Hester has moved the stock to the cottage, leaving the old shelf space clear.'}
  },reward:{coins:4,xp:4,loot:'River glass'},follow:npc('depth-dry-follow','ferryCottage',14,9,'Hester the storekeeper','nessa')},
 {id:'depth-lens-loan',chapter:4,title:'The borrowed lens',where:'Highmarket',offer:npc('depth-lens-keeper','highmarket',26,17,'Sable the lens messenger','ada'),
  offerText:['An apprentice borrowed a lens from the observatory, and it cracked on the high road. If the keeper sees the broken glass without an explanation, the apprentice will lose their work.','We could restore the casing and bring a truthful report, or arrange a loan so the apprentice can finish their observations.'],
  routes:{
   repair:{label:'Recover and repair the casing',steps:[
    {site:c('depth-lens-fragment','highlandRoad',31,24,'Cracked lens casing','ore'),text:'The glass is broken but the retaining ring is intact. I record where it fell and recover the casing.'},
    {site:npc('depth-lens-smith','highworkshop',4,9,'Perrin the apprentice smith','milo'),text:'This casing can be reused. I can fit a spare lens, if the keeper knows exactly why the first one broke.'}
   ],end:'The restored casing and honest survey report are accepted. The apprentice can continue.',after:'Sable has put the repaired casing on the reference table.'},
   loan:{label:'Negotiate a temporary loan',steps:[
    {site:npc('depth-lens-reader','observatory',21,18,'Nella the reader','as4rose'),text:'The old observing lens is unused today. I will sign a temporary loan if the messenger makes a proper record.'},
    {site:c('depth-lens-record','highmarket',25,20,'Loan record','chartDesk'),text:'I write the lender, borrower and return date. No one will be blamed for a missing lens.'}
   ],end:'A signed loan keeps the apprentice’s observations going. The broken lens is recorded, not concealed.',after:'Sable keeps the signed loan record beside the apprentice’s work.'}
  },reward:{coins:7,xp:8,loot:'Quartz shard'},follow:npc('depth-lens-follow','highmarket',27,18,'Sable the lens messenger','ada')},
 {id:'depth-road-wheel',chapter:5,title:'A wheel on the chalk road',where:'Whitecliff Road',offer:npc('depth-wheel-traveller','coastRoad',27,18,'Neri the cart carrier','coastrust'),
  offerText:['The cart sank into a rut as the chalk softened. I can walk, but the boxes belong to families waiting at Saltwind.','Will you help me free the cart, or arrange for the quay porter to collect the boxes?'],
  routes:{
   repair:{label:'Free the cart on the road',steps:[
    {site:c('depth-wheel-axle','coastRoad',29,18,'Stuck cart axle','barrel'),text:'The wheel is still sound, but the chalk has packed around it. We clear the rut and mark a dry line.'},
    {site:c('depth-wheel-wedge','coastRoad',30,22,'Spare wooden chock','barrel'),text:'The carrier’s wooden chock gives the cart a stable resting place. With the path clear, Neri can roll it out.'}
   ],end:'The cart has reached firm ground. Neri can carry the boxes to Saltwind.',after:'The repaired cart is parked safely beside the cleared road.'},
   escort:{label:'Arrange a safe collection',steps:[
    {site:npc('depth-wheel-porter','saltwind',30,21,'Hale the quay porter','coastgold'),text:'I have an empty cart going back along the white road. I can collect the boxes without moving the broken wheel.'},
    {site:c('depth-wheel-axle','coastRoad',29,18,'Stuck cart axle','barrel'),text:'We secure the boxes beside the road and mark them for the quay porter. The carrier can travel on foot.'}
   ],end:'The porter will collect the cargo; Neri can walk into the quay without risking the cart.',after:'The damaged cart is gone from the road; the boxes are stacked under a collection marker.'}
  },reward:{coins:7,xp:9,loot:'Iron scrap'},follow:npc('depth-wheel-follow','saltwind',32,20,'Neri the cart carrier','coastrust')},
 {id:'depth-road-ledgers',chapter:6,title:'Two tallies, one cart',where:'Estuary Road',offer:npc('depth-ledgers-carrier','solaceRoad',27,18,'Tavin the tally carrier','coastblue'),
  offerText:['Two families have stamped the same cargo list. I cannot deliver the cart until someone agrees who should receive it.','We can compare the torn copies along the road, or ask both witnesses to sign one shared list.'],
  routes:{
   investigate:{label:'Compare the two records',steps:[
    {site:c('depth-ledgers-west','solaceRoad',31,18,'First cargo tally','chartDesk'),text:'The first tally lists six baskets, all entered at the western dawn.'},
    {site:c('depth-ledgers-east','solaceRoad',34,20,'Second cargo tally','chartDesk'),text:'The quantities match, and the same carrier signed both. We record that the cart is shared, not doubled.'}
   ],end:'Both tallies agree about the baskets. Tavin can deliver them to the shared collection point.',after:'A single corrected tally stands at the roadside.'},
   persuade:{label:'Bring the witnesses together',steps:[
    {site:npc('depth-ledgers-witness1','solace',30,20,'Soren the market witness','coastgold'),text:'I recognise the signature. Let the carrier deliver to the shared point, so nobody loses their goods.'},
    {site:npc('depth-ledgers-witness2','solaceRoad',43,18,'Bera the quay witness','coastrust'),text:'That is fair. Here is my confirmation for Tavin. The cart will not be claimed twice.'}
   ],end:'The two witnesses have signed the shared list. The cart can go to Solace.',after:'The carrier left a signed shared list beside the road.'}
  },reward:{coins:8,xp:10,loot:'River glass'},follow:npc('depth-ledgers-follow','solace',31,21,'Tavin the tally carrier','coastblue')},
 {id:'depth-road-lamp',chapter:7,title:'A lamp for the late ferry',where:'Reedlight Coast',offer:npc('depth-lamp-keeper','dawnRoad',27,18,'Eris the lantern keeper','coastgold'),
  offerText:['The light at the bend has failed. Some travellers are waiting for the late ferry, and they cannot tell which track reaches the quay.','We can restore the lamp, or arrange a guide to walk them to Dawnwatch.'],
  routes:{
   repair:{label:'Restore the old lamp',steps:[
    {site:c('depth-lamp-post','dawnRoad',30,18,'Unlit lantern post','slate'),text:'The bracket is intact. The lantern itself has fallen into the dry ditch.'},
    {site:c('depth-lamp-glass','dawnRoad',35,20,'Recovered lamp casing','barrel'),text:'The casing is cracked but holds a usable lamp. We return it to the post and light the sheltered flame.'}
   ],end:'The lamp is burning again. Travellers can find the quay without guessing.',after:'The repaired lantern glows at the bend.'},
   guide:{label:'Arrange a walking guide',steps:[
    {site:npc('depth-lamp-walker','dawnRoad',33,19,'Rhea the waiting traveller','sera'),text:'We can walk if someone knows the dry path. I will gather the late arrivals here.'},
    {site:npc('depth-lamp-guide','dawnwatch',32,20,'Olin the quay guide','coastblue'),text:'I know the safe path. Tell them I shall wait at the bend, then walk them to the quay together.'}
   ],end:'Olin will guide the waiting travellers. The broken lamp remains marked for the repair crew.',after:'A route marker stands beside the waiting place; the travellers are no longer alone.'}
  },reward:{coins:9,xp:11,loot:'Quartz shard'},follow:npc('depth-lamp-follow','dawnwatch',33,21,'Eris the lantern keeper','coastgold')}
];
export const DEPTH_QUESTS=Object.freeze(Object.fromEntries(quests.map(q=>[q.id,q])));
const clues=[
 {id:'depth-mystery-green',chapter:3,site:c('depth-mystery-green','greenway',35,16,'Copper survey mark','depthMark',{depthStyle:'mystery'}),name:'I · The split ring',text:'A small copper ring is cut into the survey stone. One half points to the river, the other to the road. Under it are the words: “Keep a second record.”'},
 {id:'depth-mystery-glass',chapter:4,site:c('depth-mystery-glass','observatory',22,19,'Copper survey mark','depthMark',{depthStyle:'mystery'}),name:'II · Two reflections',text:'The same split ring appears on a lens case. The inscription reads: “The second record belongs to the witness.” Somebody used the same mark above the river.'},
 {id:'depth-mystery-chalk',chapter:5,site:c('depth-mystery-chalk','coastReach',41,18,'Copper survey mark','depthMark',{depthStyle:'mystery'}),name:'III · The spare bearing',text:'A split ring has been etched into a spare mooring plate. “Do not put every name on one chart.” This was a travelling surveyor’s private reminder.'},
 {id:'depth-mystery-copper',chapter:6,site:c('depth-mystery-copper','solaceReach',42,18,'Copper survey mark','depthMark',{depthStyle:'mystery'}),name:'IV · The two dawns',text:'The ring is scratched across two old cargo marks. One arrow has been deliberately left blank: “One truth may have two witnesses.”'},
 {id:'depth-mystery-reef',chapter:7,site:c('depth-mystery-reef','dawnReach',43,18,'Copper survey mark','depthMark',{depthStyle:'mystery'}),name:'V · The open circle',text:'The ring is open on its inland side. “When you reach the last seal, seek the people who kept the second record.” There is no destination written here, only the mark.'}
];
export const DEPTH_CLUES=Object.freeze(Object.fromEntries(clues.map(v=>[v.id,v])));
const puzzles=[
 {id:'depth-bridge',chapter:2,type:'bridge',name:'A bridge’s spare span',short:'Quarry Span',parent:'saltRoad',parentName:'Salt Road',discover:c('depth-bridge-discover','saltRoad',52,22,'Old maintenance span','slate'),entry:[54,23],back:[53,23],map:'depthBridgeAnnex',w:20,h:14,floor:1,
  intro:'The surveyed crossings can be repaired with the mill porter’s package, as before. Or we can collect old decking from this maintenance span ourselves. The original bridge keeper will still be the one to approve the work.',
  walls:[R(9,1,3,6,'water'),R(9,7,3,2,'water',{depthBarrier:'depth-bridge'}),R(9,9,3,4,'water')],bridge:R(9,7,3,2,'wood',{axis:'east-west'}),objects:[R(4,4,2,2,'barrel'),R(7,10,1,1,'lamp'),R(15,3,2,2,'rock')],
  sites:[c('depth-bridge-planks','depthBridgeAnnex',4,10,'Spare decking boards','barrel'),c('depth-bridge-fit','depthBridgeAnnex',8,7,'Damaged maintenance span','slate'),c('depth-bridge-cache','depthBridgeAnnex',15,7,'Fittings ledger','chartDesk')],far:[17,11]},
 {id:'depth-fen',chapter:3,type:'water',name:'Water below the reeds',short:'Fen Culvert',parent:'mossfen',parentName:'Mossfen',discover:c('depth-fen-discover','mossfen',32,18,'Hidden culvert stone','rock'),entry:[34,20],back:[33,20],map:'depthFenCulvert',w:22,h:16,floor:2,
  intro:'A narrow maintenance culvert leads under the old marsh. The upper water gate is trapped by pressure. The main aqueduct remains open; this is only a forgotten side passage.',
  walls:[R(10,1,3,7,'water'),R(10,8,3,2,'water',{depthBarrier:'depth-fen'}),R(10,10,3,5,'water')],bridge:R(10,8,3,2,'wood',{axis:'east-west'}),objects:[R(4,3,2,3,'crystals'),R(7,5,1,1,'lamp'),R(16,12,2,2,'stalagmite')],
  sites:[c('depth-fen-gauge','depthFenCulvert',4,9,'Pressure gauge','slate'),c('depth-fen-drain','depthFenCulvert',7,11,'Low-water lever','globe'),c('depth-fen-gate','depthFenCulvert',8,8,'Upper gate lever','globe'),c('depth-fen-cache','depthFenCulvert',17,6,'Culvert record','chartDesk')],far:[19,13]},
 {id:'depth-scree',chapter:4,type:'mountain',name:'Across the quiet scree',short:'Scree Shelter',parent:'highlandRoad',parentName:'Highland Road',discover:c('depth-scree-discover','highlandRoad',30,23,'Old windbreak marker','slate'),entry:[32,25],back:[31,25],map:'depthHighScree',w:24,h:17,floor:3,
  intro:'The side track climbs to a windbreak that once sheltered surveyors. A slipped anchor blocks the small ledge. The main high road is safe and does not need this passage.',
  walls:[R(11,1,3,7,'wall'),R(11,8,3,2,'wall',{depthBarrier:'depth-scree'}),R(11,10,3,6,'wall')],bridge:R(11,8,3,2,'wood',{axis:'east-west'}),objects:[R(3,3,2,2,'rock'),R(8,5,1,1,'crystal'),R(18,11,2,2,'stalagmite')],
  sites:[c('depth-scree-anchor','depthHighScree',4,11,'Loose windbreak anchor','rock'),c('depth-scree-west','depthHighScree',5,5,'West survey anchor','slate'),c('depth-scree-east','depthHighScree',8,12,'East survey anchor','slate'),c('depth-scree-cache','depthHighScree',18,7,'Sheltered survey record','chartDesk')],far:[21,14]},
 {id:'depth-foundry',chapter:5,type:'plates',name:'The foundry’s cold passage',short:'Cold Foundry',parent:'coastRoad',parentName:'Whitecliff Road',discover:c('depth-foundry-discover','coastRoad',34,18,'Abandoned foundry plaque','slate'),entry:[33,20],back:[32,20],map:'depthQuayFoundry',w:23,h:15,floor:1,
  intro:'A little foundry under the chalk road was abandoned with its heat gate locked. The old floor plates can open a cold passage. No one needs to enter it to reach Saltwind.',
  walls:[R(11,1,1,6,'wall'),R(11,7,1,2,'wall',{depthBarrier:'depth-foundry'}),R(11,9,1,5,'wall')],bridge:null,objects:[R(4,4,2,2,'forgeAnvil'),R(8,12,1,1,'lamp'),R(16,3,2,2,'barrel')],
  sites:[c('depth-foundry-clue','depthQuayFoundry',3,11,'Floor plate diagram','slate'),c('depth-foundry-cache','depthQuayFoundry',17,7,'Cold passage ledger','chartDesk')],
  plates:[{x:4,y:10,label:'Amber plate',color:'amber'},{x:8,y:4,label:'Blue plate',color:'blue'},{x:7,y:11,label:'Copper plate',color:'copper'}],far:[20,12]}
];
export const DEPTH_PUZZLES=Object.freeze(Object.fromEntries(puzzles.map(p=>[p.id,p])));
const siteIndex=new Map();
const register=(site,record)=>{if(siteIndex.has(site.id))return;siteIndex.set(site.id,{site,...record});};
for(const q of quests){register(q.offer,{kind:'offer',q});register(q.follow,{kind:'follow',q});for(const [route,def] of Object.entries(q.routes))def.steps.forEach((step,i)=>register(step.site,{kind:'questStep',q,route,i}));}
// Shared step contacts can exist in both branches. Lookup route/step from active state.
for(const q of quests)for(const [route,d] of Object.entries(q.routes))for(const [i,step] of d.steps.entries()){const prev=siteIndex.get(step.site.id);if(prev&&prev.kind==='questStep')prev.alternatives=(prev.alternatives||[]).concat({route,i,step});}
for(const v of clues)register(v.site,{kind:'clue',v});
for(const p of puzzles){register(p.discover,{kind:'discover',p});p.sites.forEach((site,i)=>register(site,{kind:'puzzle',p,i}));}
const installSet=new WeakSet(),projCache=new WeakMap();
function addSite(m,d,extra={}){
 d.where=m.short;
 if(d.kind==='npc'){m.npcs.push({...N(d.id,d.x,d.y,d.palette,d.label),depthContact:d.id,...extra});return;}
 m.objects.push(R(d.x,d.y,1,1,d.kind,{depthContact:d.id,passable:d.kind==='depthMark',depthStyle:d.depthStyle,...extra}));
 m.inspect.push(I(d.id,d.x,d.y,d.label,{depthContact:d.id,...extra}));
}
const pEntry=p=>p.id+'-entry',pReturn=p=>p.id+'-return',pFar=p=>p.id+'-shortcut';
export function installDepthMaps(MAPS){
 if(installSet.has(MAPS))return MAPS;installSet.add(MAPS);
 for(const p of puzzles){
  const parent=MAPS[p.parent];addSite(parent,p.discover);
  parent.portals.push(P(pEntry(p),...p.entry,p.map,2,p.h-3,'Enter '+p.short,{depthGate:p.id,depthGateKind:'known'}));
  const m=MAPS[p.map]={name:p.parentName+' · '+p.short,short:p.short,w:p.w,h:p.h,theme:'archive',region:'asterCave',indoor:true,floor:p.floor,depthChapter:p.chapter,depthPuzzle:p.id,
   tone:p.type==='bridge'?[.98,.94,.82]:p.type==='water'?[.78,1.04,1.08]:p.type==='mountain'?[.89,.98,1.12]:[1.08,.88,.80],walls:[...shell(p.w,p.h),...p.walls],objects:[...p.objects,R(2,p.h-2,1,1,'rug',{passable:true})],inspect:[],npcs:[],bridges:[],
   portals:[P(pReturn(p),2,p.h-2,p.parent,...p.back,'Return to '+p.parentName),P(pFar(p),...p.far,p.parent,...p.back,'Return passage',{depthGate:p.id,depthGateKind:'done'})]};
  for(const site of p.sites)addSite(m,site);
  if(p.plates)for(const [i,plate] of p.plates.entries())m.objects.push(R(plate.x,plate.y,1,1,'depthPlate',{passable:true,depthPlate:p.id,plateIndex:i,plateColor:plate.color}));
 }
 for(const q of quests){
  addSite(MAPS[q.offer.map],q.offer);
  if(q.follow.map!==q.offer.map||q.follow.x!==q.offer.x||q.follow.y!==q.offer.y)addSite(MAPS[q.follow.map],q.follow,{depthFollow:q.id});
  const seen=new Set;for(const route of Object.values(q.routes))for(const st of route.steps)if(!seen.has(st.site.id)){seen.add(st.site.id);addSite(MAPS[st.site.map],st.site,{depthQuest:q.id});}
 }
 for(const v of clues)addSite(MAPS[v.site.map],v.site,{depthClue:v.id});
 return MAPS;
}
export function depthPortalVisible(s,p){if(!p.depthGate)return true;const z=pr(s,p.depthGate);return p.depthGateKind==='known'?z.known:p.depthGateKind==='done'?z.done:false;}
export function depthPortalGuard(s,p){return p.depthGate&&!depthPortalVisible(s,p)?false:null;}
const questDone=(s,id)=>qr(s,id)?.done===true;
function activeSite(s,entry){
 if(!entry)return true;
 if(entry.kind==='offer')return !questDone(s,entry.q.id);
 if(entry.kind==='follow')return questDone(s,entry.q.id);
 if(entry.kind==='questStep'){const q=qr(s,entry.q.id);return !!q&&!q.done&&(entry.alternatives||[]).some(a=>a.route===q.route&&a.i===q.step);}
 if(entry.kind==='clue')return openChapter(s,entry.v.chapter);
 return true;
}
function afterObject(s,o){
 const route=id=>qr(s,id)?.route;
 if(o.depthContact==='depth-dry-shelf'&&questDone(s,'depth-dry-store'))return {...o,kind:route('depth-dry-store')==='repair'?'shelf':'flowers',passable:route('depth-dry-store')!=='repair',depthContact:undefined};
 if(o.depthContact==='depth-dry-latch'&&questDone(s,'depth-dry-store'))return {...o,kind:route('depth-dry-store')==='repair'?'lamp':'sign',depthContact:undefined};
 if(o.depthContact==='depth-lens-record'&&questDone(s,'depth-lens-loan'))return {...o,kind:route('depth-lens-loan')==='repair'?'table':'chartDesk',depthContact:undefined};
 if(o.depthContact==='depth-wheel-axle'&&questDone(s,'depth-road-wheel'))return {...o,kind:route('depth-road-wheel')==='repair'?'bench':'barrel',depthContact:undefined};
 if(o.depthContact==='depth-ledgers-west'&&questDone(s,'depth-road-ledgers'))return {...o,kind:route('depth-road-ledgers')==='investigate'?'chartDesk':'table',depthContact:undefined};
 if(o.depthContact==='depth-lamp-post'&&questDone(s,'depth-road-lamp'))return {...o,kind:route('depth-road-lamp')==='repair'?'lamp':'sign',depthContact:undefined};
 if(o.depthPlate){const z=pr(s,o.depthPlate);return {...o,lit:z.open||o.plateIndex<z.step};}
 if(o.depthContact==='depth-bridge-planks'&&pr(s,'depth-bridge').step>=1)return {...o,kind:'rug',passable:true,depthContact:undefined};
 return o;
}
export function depthMap(s,m){
 if(!m)return m;
 const relevant=m.npcs.some(o=>o.depthContact)||m.inspect.some(o=>o.depthContact)||m.portals.some(o=>o.depthGate)||m.depthPuzzle;
 if(!relevant)return m;
 const keys=new Set([...m.npcs,...m.inspect].map(o=>o.depthContact).filter(Boolean));
 const signature=[...keys].map(id=>{const e=siteIndex.get(id);return id+':'+(e?.q?JSON.stringify(qr(s,e.q.id)):e?.v?Number(openChapter(s,e.v.chapter))+':'+Number(claimed(s,e.v.id)):e?.p?JSON.stringify(pr(s,e.p.id))+'-'+(e.p.type==='bridge'?s.story?.chapter2?.bridgeQuest?.stage||0:0):'');}).join('|')+'|'+m.portals.filter(p=>depthPortalVisible(s,p)).map(p=>p.id).join(',')+'|'+(m.depthPuzzle?JSON.stringify(pr(s,m.depthPuzzle)):'');
 let cache=projCache.get(m);if(!cache)projCache.set(m,cache=new Map());if(cache.has(signature))return cache.get(signature);
 const puzzle=DEPTH_PUZZLES[m.depthPuzzle],z=puzzle?pr(s,puzzle.id):null;
 const npcs=m.npcs.filter(o=>!o.depthContact||activeSite(s,siteIndex.get(o.depthContact)));
 const inspect=m.inspect.filter(o=>!o.depthContact||activeSite(s,siteIndex.get(o.depthContact))).map(o=>{const e=siteIndex.get(o.depthContact);return e?.v&&claimed(s,e.v.id)?{...o,label:'Recorded copper survey mark'}:o;});
 const objects=m.objects.map(o=>afterObject(s,o));
 const walls=z?.open?m.walls.filter(o=>o.depthBarrier!==puzzle.id):m.walls;
 const bridges=z?.open&&puzzle.bridge?[...(m.bridges||[]),puzzle.bridge]:m.bridges;
 const portals=m.portals.filter(p=>depthPortalVisible(s,p));
 const out={...m,npcs,inspect,objects,walls,bridges,portals,revision:(m.revision||'')+':depth:'+signature};cache.set(signature,out);return out;
}
export const DEPTH_DIALOGS={};
const key=(id,suffix)=>id+'-dialog-'+suffix;
const put=(id,suffix,who,portrait,lines,end=null,options=null)=>DEPTH_DIALOGS[key(id,suffix)]=D(who,portrait,lines,end,options);
for(const q of quests){
 const who=q.offer.label,pal=q.offer.palette;
 put(q.id,'locked',who,pal,['I can wait. The village’s pressing work comes first.']);
 put(q.id,'offer',who,pal,q.offerText,'depth:quest-accept:'+q.id,opts(...Object.entries(q.routes).map(([id,r])=>[id,r.label]),['leave','Not now']));
 if(q.id==='depth-dry-store')for(const [k,line] of [['offerHomes','The supply plan already prioritises displaced families. We will keep that promise, whichever storage solution you choose.'],['offerShared','The agreed communal pickup point will remain in use, whichever storage solution you choose.']])put(q.id,k,who,pal,[line,...q.offerText],'depth:quest-accept:'+q.id,opts(...Object.entries(q.routes).map(([id,r])=>[id,r.label]),['leave','Not now']));
 put(q.id,'wait',who,pal,['The plan is yours to carry through. The journal records the next practical step.']);
 for(const [route,r] of Object.entries(q.routes)){
  r.steps.forEach((st,i)=>put(q.id,route+'-'+i,st.site.kind==='npc'?st.site.label:'Cael',st.site.kind==='npc'?st.site.palette:'cael',[st.text],'depth:quest-step:'+q.id+':'+route+':'+i));
  put(q.id,route+'-report',who,pal,[r.end,'Thank you. Take this small supply for the road.'],'depth:quest-report:'+q.id+':'+route);
  put(q.id,route+'-follow',who,pal,[r.after,'The work is done. Come back whenever you pass this way.']);
 }
}
for(const v of clues){
 put(v.id,'clue','Cael','cael',[v.text,'I copy the mark beside the other survey notes.'],'depth:clue:'+v.id);
 put(v.id,'read','Cael','cael',[v.text,'We have already recorded this mark.']);
}
put('depth-mystery','complete','Iona','iona',['Five marks, one deliberate promise. The surveyors were preserving separate testimonies rather than a single official account.','The open ring points inland, but there is no destination. We should keep the marks until we learn who kept the second records. They may help us later.'],'depth:mystery-read:all');
for(const p of puzzles){
 put(p.id,'locked','Cael','cael',[p.type==='bridge'?'The bridge keeper needs both crossing surveys before anyone can choose the fittings. We can follow the usual route through the mill when the surveys are complete.':'We should finish the pressing local arrival work first. The side passage is not on our main route.']);
 put(p.id,'discover','Cael','cael',[p.intro],'depth:puzzle-discover:'+p.id,opts(['enter','Reveal the side passage'],['leave','Not now']));
 put(p.id,'known','Cael','cael',['The side passage is marked. We can return whenever we like.']);
 put(p.id,'done','Cael','cael',['This passage is recorded, and we have already taken its small supplies.']);
 put(p.id,'cacheEarly','Cael','cael',['The passage is not yet safe. There is no reason to risk it.']);
 if(p.type==='bridge'){
  put(p.id,'planks','Cael','cael',['The dry boards are stored beside the winch. We choose only the spare decking that fits the short span.'],'depth:puzzle-step:'+p.id+':planks');
  put(p.id,'fit','Taran','taran',['We seat the spare boards across the two stone ledges. The span is now visibly open to foot traffic.'],'depth:puzzle-step:'+p.id+':fit');
  put(p.id,'fitEarly','Cael','cael',['Bare water runs between the ledges. We need the spare boards from the rack first.']);
  put(p.id,'cache','Cael','cael',['The far ledger lists the original repair fittings. I copy it for the bridge keeper, who can now approve the work without the porter’s package.'],'depth:puzzle-step:'+p.id+':cache');
 }else if(p.type==='water'){
  put(p.id,'gauge','Iona','iona',['The lower channel is full and the gate is held by pressure. Read the two levers: low water first, upper gate second.'],'depth:puzzle-step:'+p.id+':gauge');
  put(p.id,'drain','Taran','taran',['The lower channel drains. The pressure gauge settles and the upper gate becomes safe to move.'],'depth:puzzle-step:'+p.id+':drain');
  put(p.id,'drainEarly','Cael','cael',['We should read the gauge before moving any lever.']);
  put(p.id,'gate','Cael','cael',['The gate slides aside, exposing the old stone crossing. The lower channel stays clear.'],'depth:puzzle-step:'+p.id+':gate');
  put(p.id,'gateWrong','Cael','cael',['The upper gate will not move against the pressure. Nothing has opened. Read the gauge and lower the channel first.']);
  put(p.id,'cache','Cael','cael',['The little record describes how the reed beds once kept the water clean. A spare glass fragment sits in the dry recess.'],'depth:puzzle-step:'+p.id+':cache');
 }else if(p.type==='mountain'){
  put(p.id,'anchor','Taran','taran',['The loose anchor can be steadied with a companion’s help. Or we can survey the two old anchor marks and choose the safe route.'],'depth:puzzle-step:'+p.id+':anchor',opts(['brace','Taran · steady the anchor'],['survey','Survey both anchors'],['leave','Leave it']));
  put(p.id,'anchorSurvey','Cael','cael',['We can survey the two old anchor marks before securing the windbreak. The main high road remains safe.'],'depth:puzzle-step:'+p.id+':anchor',opts(['survey','Survey both anchors'],['leave','Leave it']));
  put(p.id,'west','Cael','cael',['The west anchor is still seated. I use the old survey notch to record its bearing.'],'depth:puzzle-step:'+p.id+':west');
  put(p.id,'east','Cael','cael',['The east anchor lies slightly higher. Together the two bearings show a safe, sheltered path.'],'depth:puzzle-step:'+p.id+':east');
  put(p.id,'markEarly','Cael','cael',['This anchor is part of the old windbreak. Examine the loose anchor first and choose how to secure the passage.']);
  put(p.id,'cache','Cael','cael',['The shelter’s old survey sheet is dry. I recover a modest quartz fragment from the abandoned box.'],'depth:puzzle-step:'+p.id+':cache');
 }else{
  put(p.id,'clue','Iona','iona',['Three old pressure plates redirect the cold passage. The diagram reads amber, blue, copper. Step onto each in that order; the wrong plate resets the sequence.'],'depth:puzzle-step:'+p.id+':clue');
  put(p.id,'cache','Cael','cael',['The heat gate is still open, and the ledger in the cold passage is safe to read. There is one small bundle of spare iron.'],'depth:puzzle-step:'+p.id+':cache');
 }
}
const allClues=s=>clues.every(v=>claimed(s,v.id));
const currentChoices=(s,q)=>qr(s,q.id);
function questStep(s,e){
 const r=qr(s,e.q.id);if(!r||r.done)return null;
 return (e.alternatives||[]).find(a=>a.route===r.route&&a.i===r.step)||null;
}
function puzzleDialog(s,p,i){
 const z=pr(s,p.id),site=p.sites[i],suffix=site.id.split('-').at(-1);
 if(!z.known)return false;
 if(suffix==='cache')return begin(s,key(p.id,z.done?'done':z.open?'cache':'cacheEarly'));
 if(p.type==='bridge'){
  if(suffix==='planks')return begin(s,key(p.id,z.step>=1?'known':'planks'));
  if(suffix==='fit')return begin(s,key(p.id,z.open?'known':z.step>=1?'fit':'fitEarly'));
 }
 if(p.type==='water'){
  if(suffix==='gauge')return begin(s,key(p.id,z.step>=1?'known':'gauge'));
  if(suffix==='drain')return begin(s,key(p.id,z.step>=2?'known':z.step===1?'drain':'drainEarly'));
  if(suffix==='gate')return begin(s,key(p.id,z.open?'known':z.step===2?'gate':'gateWrong'));
 }
 if(p.type==='mountain'){
  if(suffix==='anchor')return begin(s,key(p.id,z.open?'known':s.party?.includes('Taran')?'anchor':'anchorSurvey'));
  if(suffix==='west'||suffix==='east')return begin(s,key(p.id,z.open||z.marks?.[suffix]?'known':z.route==='survey'?suffix:'markEarly'));
 }
 if(p.type==='plates'&&suffix==='clue')return begin(s,key(p.id,'clue'));
 return false;
}
export function depthInteraction(s,id){
 const e=siteIndex.get(id);if(!e)return null;if(!quiet(s)||!near(s,e.site))return false;
 if(e.kind==='offer'){
  const q=e.q,r=qr(s,q.id);if(r?.done)return false;
  if(!openChapter(s,q.chapter))return begin(s,key(q.id,'locked'));
  const existing=q.id==='depth-dry-store'?(s.sideQuests?.flags?.supplyPriorityHomes?'offerHomes':s.sideQuests?.flags?.supplyPriorityShared?'offerShared':'offer'):'offer';return begin(s,key(q.id,!r?existing:r.step>=q.routes[r.route].steps.length?r.route+'-report':'wait'));
 }
 if(e.kind==='follow'){const r=qr(s,e.q.id);return !!r?.done&&begin(s,key(e.q.id,r.route+'-follow'));}
 if(e.kind==='questStep'){const st=questStep(s,e);return !!st&&begin(s,key(e.q.id,st.route+'-'+st.i));}
 if(e.kind==='clue'){
  if(!openChapter(s,e.v.chapter))return false;
  return begin(s,allClues(s)&&!s.depthWorld?.mysteryRead?key('depth-mystery','complete'):key(e.v.id,claimed(s,e.v.id)?'read':'clue'));
 }
 if(e.kind==='discover'){
  const p=e.p,z=pr(s,p.id),allowed=p.type==='bridge'?s.story?.chapter2?.bridgeQuest?.stage===2:openChapter(s,p.chapter);
  return begin(s,key(p.id,z.known?'known':allowed?'discover':'locked'));
 }
 if(e.kind==='puzzle')return puzzleDialog(s,e.p,e.i);
 return false;
}
export function depthFinish(s,d,choice,id){
 if(!Object.hasOwn(DEPTH_DIALOGS,id))return false;
 const end=d?.end;if(!end?.startsWith('depth:'))return true;
 const [,kind,hid,a,b]=end.split(':');
 if(kind==='quest-accept'){
  const q=DEPTH_QUESTS[hid];if(q&&!qr(s,hid)&&openChapter(s,q.chapter)&&near(s,q.offer)&&Object.hasOwn(q.routes,choice)){depth(s).quests[hid]={route:choice,step:0,done:false};s.event='Optional plan accepted · '+q.title;}
 }
 if(kind==='quest-step'){
  const q=DEPTH_QUESTS[hid],r=qr(s,hid),st=q?.routes[a]?.steps[Number(b)];
  if(r&&!r.done&&r.route===a&&r.step===Number(b)&&st&&near(s,st.site)){r.step++;s.event='Plan advanced · '+q.title;}
 }
 if(kind==='quest-report'){
  const q=DEPTH_QUESTS[hid],r=qr(s,hid);if(q&&r&&!r.done&&r.route===a&&r.step===q.routes[a].steps.length&&near(s,q.offer)){
   r.done=true;s.hero.gold+=q.reward.coins;awardXP(s,q.reward.xp);grantLoot(s,q.reward.loot,1);s.event='Optional outcome · '+q.reward.coins+' crowns · '+q.reward.loot;
  }
 }
 if(kind==='clue'){
  const v=DEPTH_CLUES[hid];if(v&&openChapter(s,v.chapter)&&near(s,v.site)&&!claimed(s,hid)){depth(s).clues[hid]=true;s.event='Survey mystery · '+Object.keys(s.depthWorld.clues).length+'/5 marks';if(allClues(s))s.event='All five marks recorded · examine any again to compare the fragments.';}
 }
 if(kind==='mystery-read'&&allClues(s)&&clues.some(v=>near(s,v.site))&&!s.depthWorld.mysteryRead){s.depthWorld.mysteryRead=true;s.event='Mystery linked · The second record';}
 if(kind==='puzzle-discover'){
  const p=DEPTH_PUZZLES[hid],allowed=p&&(p.type==='bridge'?s.story?.chapter2?.bridgeQuest?.stage===2:openChapter(s,p.chapter));if(allowed&&near(s,p.discover)&&choice==='enter'&&!pr(s,hid).known){getPuzzle(s,hid).known=true;s.event='Side passage revealed · '+p.short;}
 }
 if(kind==='puzzle-step'){
  const p=DEPTH_PUZZLES[hid],z=p&&pr(s,hid),site=p?.sites.find(o=>o.id.endsWith('-'+a));if(!p||!z.known||!site||!near(s,site))return true;
  let r=getPuzzle(s,hid);
  if(a==='cache'&&r.open&&!r.done){
   r.done=true;
   if(p.type==='bridge'){const bq=s.story?.chapter2?.bridgeQuest;if(bq?.stage===2){bq.stage=3;r.alternate=true;s.event='Bridge fittings ready · report to the original bridge keeper.';}else s.event='Maintenance span recorded · original repair report unchanged.';}
   else {const loot=p.type==='water'?'River glass':p.type==='mountain'?'Quartz shard':'Iron scrap';grantLoot(s,loot,1);awardXP(s,3);s.event='Side passage complete · '+loot+' · 3 XP';}
  }else if(p.type==='bridge'){
   if(a==='planks'&&r.step===0){r.step=1;s.event='Spare decking recovered';}
   if(a==='fit'&&r.step===1&&!r.open){r.step=2;r.open=true;s.event='Maintenance bridge opened';}
  }else if(p.type==='water'){
   if(a==='gauge'&&r.step===0){r.step=1;s.event='Pressure diagram recorded';}
   if(a==='drain'&&r.step===1){r.step=2;s.event='Lower water drained';}
   if(a==='gate'&&r.step===2&&!r.open){r.step=3;r.open=true;s.event='Culvert crossing opened';}
  }else if(p.type==='mountain'){
   if(a==='anchor'&&!r.open){
    if(choice==='brace'&&s.party?.includes('Taran')){r.route='brace';r.step=2;r.open=true;s.event='Taran secured the windbreak';}
    if(choice==='survey'&&!r.route){r.route='survey';r.marks={};s.event='Survey both anchor marks';}
   }
   if((a==='west'||a==='east')&&r.route==='survey'&&!r.open&&!r.marks?.[a]){(r.marks??={})[a]=true;r.step=Object.keys(r.marks).length;if(r.step===2){r.open=true;s.event='Surveyed route: windbreak crossing opened';}else s.event='Anchor bearing recorded';}
  }else if(p.type==='plates'&&a==='clue'&&!r.read){r.read=true;s.event='Plate order recorded · amber, blue, copper';}
 }
 return true;
}
export function depthAfterMove(s,m=null){
 const p=puzzles.find(p=>p.type==='plates'&&p.map===s.map);if(!p||!quiet(s))return false;
 const z=pr(s,p.id);if(!z.known||!z.read||z.open)return false;
 const i=p.plates.findIndex(o=>o.x===s.hero.x&&o.y===s.hero.y);if(i<0)return false;
 const r=getPuzzle(s,p.id);if(i===r.step){r.step++;if(r.step===3){r.open=true;s.event='All three plates pressed · the heat gate opens';}else s.event='Plate '+r.step+'/3 accepted';}
 else{r.step=i===0?1:0;s.event='The plates reset · follow amber, blue, copper';}
 return true;
}
export const depthMove=(s,dx,dy)=>depthAfterMove(s);
function isRecord(x){return !!x&&typeof x==='object'&&!Array.isArray(x);}
export function depthValid(s){
 const x=s.depthWorld;if(x===undefined)return !puzzles.some(p=>p.map===s.map);
 if(!isRecord(x)||x.schema!==1||!isRecord(x.quests)||!isRecord(x.puzzles)||!isRecord(x.clues)||Object.keys(x).some(k=>!['schema','quests','puzzles','clues','mysteryRead'].includes(k)))return false;
 if(x.mysteryRead!==undefined&&(x.mysteryRead!==true||!allClues(s)))return false;
 for(const [id,r] of Object.entries(x.quests)){const q=DEPTH_QUESTS[id],route=q?.routes[r?.route];if(!q||!route||!isRecord(r)||!Number.isInteger(r.step)||r.step<0||r.step>route.steps.length||typeof r.done!=='boolean'||r.done&&r.step!==route.steps.length)return false;}
 for(const [id,r] of Object.entries(x.puzzles)){
  const p=DEPTH_PUZZLES[id];if(!p||!isRecord(r)||r.known!==true||!Number.isInteger(r.step)||r.step<0||r.step>3||typeof r.open!=='boolean'||typeof r.done!=='boolean'||r.done&&!r.open)return false;
  const max=p.type==='bridge'||p.type==='mountain'?2:3;if(r.step>max||r.open&&r.step!==max)return false;
  if(r.route!==undefined&&(p.type!=='mountain'||!['brace','survey'].includes(r.route)))return false;
  if(r.marks!==undefined&&(!isRecord(r.marks)||Object.entries(r.marks).some(([k,v])=>!['west','east'].includes(k)||v!==true)))return false;
  if(r.read!==undefined&&(p.type!=='plates'||r.read!==true))return false;
  if(r.alternate!==undefined&&(p.type!=='bridge'||r.alternate!==true||!r.done))return false;
 }
 for(const [id,v] of Object.entries(x.clues))if(!Object.hasOwn(DEPTH_CLUES,id)||v!==true)return false;
 const p=puzzles.find(p=>p.map===s.map);return !p||pr(s,p.id).known;
}
const qText=(q,r)=>r.done?q.routes[r.route].after:r.step===q.routes[r.route].steps.length?'Return to '+q.offer.label+' and report the outcome.':'Visit '+q.routes[r.route].steps[r.step].site.label+'.';
function puzzleObjective(p,z){
 if(z.done)return p.type==='bridge'?'The maintenance span is repaired. The original bridge report remains with the keeper.':'The side passage is safe and its record recovered.';
 if(z.open)return 'Cross the newly opened path and examine the far record.';
 if(p.type==='bridge')return z.step===0?'Recover the spare decking boards.':'Fit the decking to the damaged maintenance span.';
 if(p.type==='water')return ['Read the pressure gauge.','Move the lower water lever.','Open the upper gate.'][z.step];
 if(p.type==='mountain')return z.route==='survey'?'Record the unmarked west and east survey anchors.':'Examine the loose windbreak anchor and choose a safe solution.';
 return z.read?'Step on the amber, blue and copper plates in order ('+z.step+'/3).':'Read the floor plate diagram.';
}
const puzzleTargets=(p,z)=>{
 if(z.done)return [];
 if(z.open)return [{map:p.map,id:p.sites.at(-1).id}];
 if(p.type==='bridge'||p.type==='water')return [{map:p.map,id:p.sites[z.step].id}];
 if(p.type==='mountain')return z.route==='survey'?p.sites.slice(1,3).filter(s=>!z.marks?.[s.id.split('-').at(-1)]).map(s=>({map:p.map,id:s.id})):[{map:p.map,id:p.sites[0].id}];
 return z.read?[{map:p.map,id:null}]:[{map:p.map,id:p.sites[0].id}];
};
export function depthJournal(s){
 const out=[];
 for(const q of quests){const r=qr(s,q.id);if(!r)continue;out.push({id:q.id,title:q.title,status:r.done?'completed':'active',objective:qText(q,r),where:r.done||r.step===q.routes[r.route].steps.length?q.where:(q.routes[r.route].steps[r.step].site.where||q.routes[r.route].steps[r.step].site.map),step:r.step+Number(r.done),total:q.routes[r.route].steps.length+1,reward:q.reward.coins+' crowns · '+q.reward.xp+' XP · '+q.reward.loot});}
 for(const p of puzzles){const z=pr(s,p.id);if(!z.known)continue;out.push({id:p.id,title:p.name,status:z.done?'completed':'active',objective:puzzleObjective(p,z),where:(s.story.visited||[]).includes(p.map)?p.short:p.parentName,step:z.done?4:z.open?3:z.step+1,total:4,reward:p.type==='bridge'?'Original bridge repair outcome':'Small material · 3 XP'});}
 const n=clues.filter(v=>claimed(s,v.id)).length;if(n){out.push({id:'depth-mystery',title:'The second record',status:s.depthWorld?.mysteryRead?'completed':'active',objective:s.depthWorld?.mysteryRead?'Five marks linked. The open circle points inland, but the keepers of the second record remain unknown.':n===5?'Examine any recorded copper mark again to compare the five fragments.':'Record matching copper marks as you explore. '+n+'/5 discovered.',where:'Across Greenward and the coast',step:n,total:5,reward:'A linked survey mystery · later story clue'});}
 return out;
}
export function depthTargets(s,id){
 const q=DEPTH_QUESTS[id],r=q&&qr(s,id);
 if(q&&r&&!r.done){const st=q.routes[r.route].steps[r.step];return [{map:st?.site.map||q.offer.map,id:st?.site.id||q.offer.id}];}
 const p=DEPTH_PUZZLES[id];if(p){const z=pr(s,id);if(!z.known||z.done)return [];return (s.story.visited||[]).includes(p.map)?puzzleTargets(p,z):[{map:p.parent,id:pEntry(p)}];}
 if(id==='depth-mystery'&&!s.depthWorld?.mysteryRead){
  const visited=new Set([...(s.story.visited||[]),s.map]);return clues.filter(v=>openChapter(s,v.chapter)&&visited.has(v.site.map)&&(allClues(s)||!claimed(s,v.id))).map(v=>({map:v.site.map,id:v.site.id}));
 }
 return [];
}
