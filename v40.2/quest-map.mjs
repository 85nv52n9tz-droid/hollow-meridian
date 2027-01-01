import {futureMountTargets} from './future-mounts.mjs';
import {futureFieldTargets} from './future-field.mjs';
import {futureTwelveTargets} from './future-twelve-adapter.mjs';
import {futureTargets} from './future-runtime.mjs';
import {ventureTargets} from './field-ventures.mjs';
import {museumTargets} from './museum-archive.mjs';
import {storyTargets} from './story-episodes.mjs';
import {refugeTargets} from './expedition-refuge.mjs';
import {phaseTargets} from './world-phase.mjs';
import {surveyTargets} from './survey-trails.mjs';
import {fishingTargets} from './fishing.mjs';
import * as DW from './depth-world.mjs';
import {bondTargets} from './bonding.mjs';
import {buildTargets} from './progression-builds.mjs';
import {fieldTargets} from './field-abilities.mjs';
import {townMemoryTargets} from './living-towns.mjs';
import {deepTargets} from './deep-dungeons.mjs';
import {huntTargets} from './living-hunts.mjs';
import {campTargets} from './camping.mjs';
import {masteryQuestTargets} from './equipment-mastery.mjs';
import {coastQuestTargets} from './chapter567.mjs';
// A journal selection is a read-only map annotation, not a story or travel action.
import {Q_BY_ID} from './sidequests.mjs';
const offers=[
 ['cavern-case','A traveller’s lost case','saltRoad','caveTraveller',2],
 ['bridge-ledger','A bridge between neighbours','saltRoad','roadKeeper',2],
 ['high-road-survey','A light on the high road','saltRoad','saltScout',2],
 ['greenward-memory','A story worth keeping','briartown','briarArchivist',3],
 ['greenward-reeds','Living roots','briartown','briarGardener',3],
 ['greenward-common','Ground we share','briarhill','hillShepherd',3],
 ['glass-prism','The lost glass prism','highlandRoad','highCaveSeeker',4],
 ['high-post','A letter through the heights','highmarket','highPostmaster',4],
 ['high-lens','A pair of quiet lenses','highmarket','highLenswright',4]
];
const role=(world,map,id)=>world.MAPS[map]?.npcs.find(n=>n.id===id);
const chapterOpen=(s,c)=>s.story?.['chapter'+c]?.stage>=1&&(c===2?!!s.story.river?.completed:c===3?!!s.story.chapter2?.complete:!!s.story.chapter3?.complete);
export function appendAvailableQuests(s,world,j){
 if(j.invalid)return j;
 const seen=new Set(j.optional.map(x=>x.id)),visited=new Set([...(s.story?.visited||[]),s.map]),newEntries=[];
 for(const [id,title,map,actor,chapter] of offers){
  if(seen.has(id)||!chapterOpen(s,chapter)||!visited.has(map))continue;
  if(id==='high-lens'&&s.story.chapter4?.prism&&s.story.chapter4?.caveQuest!==3)continue;
  const n=role(world,map,actor);if(!n)continue;
  newEntries.push({id,title,status:'available',objective:'Meet '+n.name+' at '+world.MAPS[map].short,where:world.MAPS[map].short,step:0});
 }
 return {...j,optional:[...j.optional,...newEntries]};
}
export function questJournal(s,world){return appendAvailableQuests(s,world,world.sideJournal(s));}
const target=(map,id)=>({map,id});
const aliases={'Hollow Cavern III':'hollowCave3','Briarhill':'briarhill'};
function byWhere(world,where){return String(where||'').split(/\s*\/\s*/).map(name=>aliases[name]||Object.keys(world.MAPS).find(k=>world.MAPS[k].short.toLowerCase()===name.toLowerCase())).filter(Boolean).map(map=>target(map,null));}
function activeTargets(s,q){
 const c2=s.story.chapter2||{},c3=s.story.chapter3||{},c4=s.story.chapter4||{};
 switch(q.id){
 case 'cavern-case':return [q.where==='Salt Road'?target('saltRoad','caveTraveller'):target('hollowCave3','caveReliquary')];
 case 'bridge-ledger':{let b=c2.bridgeQuest||{};return b.stage===1?[!b.west&&target('saltRoad','westBridgeSurvey'),!b.east&&target('saltRoad','eastBridgeSurvey')].filter(Boolean):[b.stage===2?target('saltMill','millPorter'):target('saltRoad','roadKeeper')];}
 case 'high-road-survey':return [q.step===1?target('mountainPass','mountainPilgrim'):q.step===2?target('mountainPass','summitMarker'):target('saltRoad','saltScout')];
 case 'greenward-memory':return q.step===1?[!c3.archiveQuest?.reed&&target('greenway','ferrymanReed'),!c3.archiveQuest?.weaver&&target('briartown','briarWeaver')].filter(Boolean):[target('briartown','briarArchivist')];
 case 'greenward-reeds':return q.step===1?[!c3.reedQuest?.wet&&target('mossfen','fenSamples'),!c3.reedQuest?.dry&&target('mossfen','fenDryReeds')].filter(Boolean):[target('briartown','briarGardener')];
 case 'greenward-common':return [target('briarhill',['','hillSurveyor','hillBoundary','hillShepherd'][q.step])];
 case 'glass-prism':return [c4.prism?target('highmarket','highLenswright'):target('glassCave2','glassPrism')];
 case 'high-post':return [c4.mailQuest===1?target('highlandRoad','highCourier'):target('highmarket','highPostmaster')];
 case 'high-lens':return c4.lensQuest===1?[!c4.west&&target('observatory','westGlassPost'),!c4.east&&target('observatory','eastGlassPost')].filter(Boolean):[target('highmarket','highLenswright')];
 case 'mossback':return [([null,target('mossfen','mossTrack'),target('mossfen','mossRescue'),target('briarhill','mosskeeper'),target('briarhill','mossTrust')])[s.mount?.stage]].filter(Boolean);
 default:return [...futureTwelveTargets(s,q.id),...futureTargets(s,q.id),...futureMountTargets(s,q.id),...futureFieldTargets(s,q.id),...ventureTargets(s,q.id),...museumTargets(s,q.id),...deepTargets(s,q.id),...refugeTargets(s,q.id),...fieldTargets(s,q.id),...townMemoryTargets(s,q.id),...huntTargets(s,q.id),...campTargets(s,q.id),...masteryQuestTargets(s,q.id),...buildTargets(s,q.id),...bondTargets(s,q.id),...(DW.depthTargets?.(s,q.id)||[]),...phaseTargets(s,q.id),...coastQuestTargets(s,q.id),...surveyTargets(s,q.id),...fishingTargets(s,q.id),...storyTargets(s,q.id)];
 }
}
export function questMapTarget(s,world,questId,precomputedJournal=null){
 if(typeof questId!=='string')return null;
 // The engine owns current status and unlocks. Work on a copy because reading
 // legacy journal state may normalize old quest stores; map viewing is read-only.
 const j=precomputedJournal||questJournal(JSON.parse(JSON.stringify(s)),world);
 const q=[...j.optional,...(j.priority||[])].find(x=>x.id===questId);
 if(!q||!['available','active','declined'].includes(q.status))return null;
 const authored=Q_BY_ID[q.id],offer=offers.find(x=>x[0]===q.id);
 let refs=authored?[q.status==='active'?authored.steps[q.step]?.who:authored.offer.who].filter(Boolean):q.status==='available'&&offer?[target(offer[2],offer[3])]:activeTargets(s,q);
 if(!refs.length&&(q.id==='survey-three-bearings'||q.id.startsWith('mossback-scent-')))return null;
 if(q.id==='iona-chronicle-letter')refs=[target('archive','iona')];
 if(!refs.length)refs=byWhere(world,q.where);
 const targets=refs.filter(t=>world.MAPS[t.map]).map(t=>{let m=world.stateMap?.(s,t.map)||world.MAPS[t.map],n=m.npcs.find(n=>n.id===t.id),p=m.inspect.find(p=>p.id===t.id),door=m.portals.find(p=>p.id===t.id);return {map:t.map,name:m.short,feature:n?'person:'+t.id:p?'clue:'+t.id:door?'door:'+t.id:null,label:n?.name||p?.label||door?.label||m.short}});
 if(!targets.length)return null;
 return {id:q.id,title:q.title,objective:q.objective,where:q.where,targets};
}

// The Wayfarer's Journal is a read-only projection over real, discovered
// places. A route is never granted by an objective or a map label: both
// collision and the exact canonical portal action must agree.
const copyState=s=>JSON.parse(JSON.stringify(s));
const unmodal=s=>{s.menu=null;s.dialog=null;s.battle=null;delete s.victoryReceipt;return s;};
const knownPlaces=(s,w)=>new Set([...(Array.isArray(s.story?.visited)?s.story.visited:[]),s.map].filter(id=>Object.hasOwn(w.MAPS,id)));
const liveStatus=q=>q&&['available','active','declined'].includes(q.status);
const qWaiting=q=>q.waiting===true||/later in your journey|continue the main story until|continue with .* in the party|when chapter .* opens/i.test((q.where||'')+' '+(q.objective||''));
const nextDir=(h,p)=>Math.abs(p.x-h.x)>Math.abs(p.y-h.y)?(p.x<h.x?'west':'east'):(p.y<h.y?'north':'south');
const unknown=()=>({kind:'unknown'});
// Real town-house entrances, not outdoor zone exits. Use authored geometry
// (portalId or matching house threshold) rather than guessing from map names.
function buildingEntrance(s,w,p){
 const m=w.stateMap(s,s.map),dest=w.MAPS[p.to];
 if(!m||!dest||!['town','trail'].includes(m.theme)||['town','trail'].includes(dest.theme))return false;
 return m.objects.some(o=>o.kind==='house'&&(o.portalId===p.id||(o.doorX===p.x&&o.y+o.h===p.y)));
}
const routeLabel=(s,w,portal)=>({feature:'door:'+portal.id,door:w.MAPS[portal.to].short,direction:nextDir(s.hero,portal),map:s.map,to:portal.to,building:buildingEntrance(s,w,portal)});
function tryDoor(s,w,p){
 const steps=w.reachable(s.map,s.hero,p,{state:s});if(!steps)return null;
 const moved=unmodal(copyState(s));Object.assign(moved.hero,{x:p.x,y:p.y});
 if(!w.interactPortal(moved,p.id)||moved.map!==p.to||moved.dialog||moved.battle)return null;
 return {state:moved,steps:steps.length};
}
function approach(s,w,t){
 if(!t.feature)return {kind:'local',label:t.name,feature:null,map:s.map};
 const [kind,id]=t.feature.split(':'),m=w.interactionMap?.(s)||w.stateMap(s);
 if(kind==='door'){
  const p=m.portals.find(a=>a.id===id);
  if(!p||!tryDoor(s,w,p))return null;
  if(buildingEntrance(s,w,p))return {kind:'local',label:w.MAPS[p.to].short,door:w.MAPS[p.to].short,building:true,feature:t.feature,map:s.map,to:p.to};
 }else{
  const f=(kind==='person'?m.npcs:m.inspect).find(a=>a.id===id);
  if(!f||!w.interactionRoute(s,id))return null;
 }
 return {kind:'local',label:t.label,feature:t.feature,map:s.map};
}
// Search only previously visited maps. Individual arrival points are kept so
// two entrances into a split map aren't mistaken for the same walkable room.
// The first edge is taken from an actually traversable, guard-approved path.
// Never move or grant anything to the live save.
function* safeRouteSteps(s,w,quests,known,maxNodes=128){
 const scoped=quests.filter(x=>x.targets.length&&!x.waiting);
 const routes=new Map(),remaining=new Set(scoped.map(x=>x.q.id));
 if(!remaining.size)return routes;
 const start=unmodal(copyState(s)),queue=[{state:start,first:null,hops:0}],seen=new Set([start.map+':'+start.hero.x+','+start.hero.y]);
 for(let i=0;i<queue.length&&remaining.size&&i<maxNodes;i++){
  const a=queue[i],st=a.state,m=w.stateMap(st);
  for(const row of scoped){
   if(!remaining.has(row.q.id))continue;
   const local=row.targets.filter(t=>t.map===st.map);
   const target=local.map(t=>approach(st,w,t)).find(Boolean);
   if(!target)continue;
   routes.set(row.q.id,a.first?{kind:'door',...a.first,remaining:a.hops,label:target.label,dest:w.MAPS[st.map].short}:target);remaining.delete(row.q.id);
  }
  if(!remaining.size)break;
  for(const p of m.portals){
   if(!known.has(p.to)||!w.MAPS[p.to])continue;
   const k=p.to+':'+p.tx+','+p.ty;if(seen.has(k))continue;
   const pass=tryDoor(st,w,p);if(!pass)continue;
   seen.add(pass.state.map+':'+pass.state.hero.x+','+pass.state.hero.y);
   seen.add(k);
   const first=a.first||{...routeLabel(st,w,p),steps:pass.steps};
   queue.push({state:pass.state,first,hops:a.hops+1});
   yield routes;
  }
  yield routes;
 }
 return routes;
}
function snapshotParts(s,w,ids){
 const snap=unmodal(copyState(s)),j=questJournal(snap,w),known=knownPlaces(snap,w),entries=[...j.optional,...(j.priority||[])].filter(q=>liveStatus(q)&&(!ids||ids.includes(q.id)));
 const current=w.stateMap(snap);
 const rows=entries.map(q=>{const waiting=qWaiting(q);const targets=waiting?[]:(questMapTarget(snap,w,q.id,j)?.targets||[]).flatMap(t=>{
  if(known.has(t.map))return [t];
  // An explicitly named building in the current town is already a known
  // destination (its visible threshold). Mark only that threshold; don't
  // reveal unvisited interior contacts, maps or secret passages.
  const name=w.MAPS[t.map]?.short;
  const p=name&&current.portals.find(p=>p.to===t.map&&buildingEntrance(snap,w,p));
  const description=String(q.where||'')+' '+String(q.objective||'');
  if(p&&description.toLowerCase().includes(name.toLowerCase()))return [{map:snap.map,name:current.short,feature:'door:'+p.id,label:name,building:true}];
  return [];
 });return {q,waiting,targets};});
 return {snap,j,known,rows};
}
function finishSnapshot(s,{j,known,rows},routes,ledger){
 const guidance=Object.fromEntries(rows.map(({q,waiting,targets})=>[q.id,{q,targets,route:waiting?{kind:'waiting'}:routes.get(q.id)||unknown()}]));
 const pin=typeof s.journalPin==='string'&&guidance[s.journalPin]||null;
 return {journal:j,guidance,pin,known:[...known],current:s.map,ledger};
}
export function wayfinderSnapshot(s,w,{ids=null,ledger=false}={}){
 const parts=snapshotParts(s,w,ids),rows=ledger?parts.rows.filter(r=>r.q.id===s.journalPin):parts.rows;
 const steps=safeRouteSteps(parts.snap,w,rows,parts.known);
 let result;const deadline=parts.known.size>80?performance.now()+220:Infinity;do{result=steps.next();}while(!result.done&&performance.now()<deadline);
 if(!result.done)steps.return();
 return finishSnapshot(s,parts,result.value,ledger);
}
// HUD work is cooperative and bounded, not a repeating map search in the
// render or movement loop. On future, very long campaigns, only a nearby
// confirmed journey is advertised rather than an unbounded world scan.
export async function wayfinderSnapshotAsync(s,w,{ids=null,cancel=()=>false}={}){
 const parts=snapshotParts(s,w,ids),steps=safeRouteSteps(parts.snap,w,parts.rows,parts.known);
 let result;
 do{
  if(cancel())return null;
  const until=performance.now()+7;
  do{result=steps.next();}while(!result.done&&performance.now()<until);
  if(!result.done)await new Promise(r=>setTimeout(r,0));
 }while(!result.done);
 if(cancel())return null;
 return finishSnapshot(s,parts,result.value,false);
}
export function routeStillReachable(s,w,r){
 if(!r?.feature)return true;
 const snap=unmodal(copyState(s)),[kind,id]=r.feature.split(':'),map=w.interactionMap?.(snap)||w.stateMap(snap);
 if(kind==='door'){
  const p=map.portals.find(a=>a.id===id);
  return !!(p&&tryDoor(snap,w,p));
 }
 return !!((kind==='person'?map.npcs:map.inspect).some(a=>a.id===id)&&w.interactionRoute(snap,id));
}
export function savedPin(s,w,j=null){
 if(typeof s.journalPin!=='string')return null;
 const journal=j&&[...j.optional,...(j.priority||[])].some(q=>q.id===s.journalPin)?j:questJournal(copyState(s),w);
 return [...journal.optional,...(journal.priority||[])].find(q=>q.id===s.journalPin&&liveStatus(q))||null;
}
export function setQuestPin(s,w,id){
 if(id===null){delete s.journalPin;return true;}
 const candidate={...s,journalPin:id};
 if(!savedPin(candidate,w))return false;
 s.journalPin=id;return true;
}
export function routeHint(route){
 if(!route)return 'Pin an optional quest in the Journal.';
 if(route.kind==='waiting')return 'Waiting · continue the adventure';
 if(route.building)return 'Here · Enter '+(route.door||route.label);
 if(route.kind==='local')return 'Here · '+route.label;
 if(route.kind==='door')return 'Next area · '+route.door+' ('+route.direction+')';
 return 'Explore · no nearby confirmed route';
}
