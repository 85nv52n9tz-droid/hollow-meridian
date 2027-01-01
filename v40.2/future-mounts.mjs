// PRIVATE development adapter for authored future animals. The original
// Mossback save/quest remains independent. Movement still uses canonical G.move.
import {FUTURE_CHAPTERS,FUTURE_MAPS} from './future-data.mjs';
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
const covers=(p,x,y)=>x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h;
const grade=s=>String(s||'').toLowerCase();
function terrainClass(s){
 const t=grade(s);if(/snow|rime|ice|frost|winter/.test(t))return 'snow';
 if(/wood|forest|orchard|cedar|juniper|grove|heath/.test(t))return 'woodland';
 if(/wetland|marsh|reed|tidal|shallowwater|delta|silt|willow|fen/.test(t))return 'wetland';
 if(/coast|harbo[u]?r|shore|pier|archipelago|estuary|bay|beach/.test(t))return 'coast';
 if(/ridge|rough|cliff|mount|slate|stone|gorge|rock|cave|terrace|basalt|stairs|foundry/.test(t))return 'rough';
 if(/plain|grass|steppe|meadow/.test(t))return 'grass';
 return 'road';
}
const slug=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const descriptors=new Map(),contacts=new Map();
export const FUTURE_MOUNT_DIALOGS={};
let installed=false;
export const FUTURE_ANIMALS={};
export const MOUNT_QUESTS={};
const ref=(q)=>q?.contact||q;
const nref=(n,r,label)=>({map:'ch'+n+'_'+r,label,id:null});
function animalShape(name,species,terrain){
 const t=grade(name+' '+species);if(/beetle|mole/.test(t))return 'beetle';
 if(/ram|goat|horn|yak/.test(t))return 'horn';
 if(/deer|doe|hart/.test(t))return 'deer';
 if(/hare|runner|stepper|step/.test(t))return 'runner';
 if(/otter|dog|grazer|mossback|skipper|water/.test(t))return terrain==='wetland'||terrain==='coast'?'reed':'pack';
 return 'pack';
}
function register(c,name,a,sourceSteps,{trail=false,mossOnly=false}={}){
 const n=c.chapter,id=trail?'ch'+n+'_mountTrailQuest':'ch'+n+'_mount_'+slug(name);
 const terrain=terrainClass(a.terrain||a.terrainTrait||a.description||c.layout||c.art?.landmarkStyle||c.region);
 if(!trail){const base=Number.isFinite(a.speed)?a.speed:terrain==='road'?1.36:1.28,boost=Number.isFinite(a.terrainSpeed)?a.terrainSpeed:terrain==='road'?1.46:1.53;
 FUTURE_ANIMALS[id]={id,name,chapter:n,species:a.species||name,terrain,speed:clamp(base,1.18,1.52),terrainSpeed:clamp(Math.max(base,boost),1.2,1.55),shape:animalShape(name,a.species,terrain),palette:(n*7)%11,description:a.description||a.terrainTrait||('A rider trained for the '+terrain+' paths of '+c.region+'.')};}
 const q={id,chapter:n,region:c.region,name,kind:trail?'trail':'animal',mossOnly,steps:sourceSteps.map(ref),animal:trail?null:id,terrain};
 MOUNT_QUESTS[id]=q;
}
for(const c of FUTURE_CHAPTERS){
 const n=c.chapter;
 for(const a of c.advanced?.mounts||[])register(c,a.name,a,a.steps);
 const a=c.activities?.mount||c.activities?.mounts||c.systems?.mount;
 if(!a)continue;
 if(n>=21&&n<=40&&a.name){register(c,a.name,a,[a.training,a.hoof,nref(n,'road','Walk the animal’s safe practice route'),a.training]);continue}
 if(n>=41&&n<=60){
  const localName=a.name||({44:'Stonehorn',52:'Reed-runner',57:'Longstride'}[n])||c.region+' trail';
  const offer=a.training||a.trustRoute?.offer||a.contact,track=a.hoof||a.trustRoute?.field,back=a.trustRoute?.return||offer;
  // The authored survey clue is used elsewhere; place a dedicated animal trace
  // directly nearby instead of stealing that physical interaction.
  const trace=track?{...track,id:null,label:localName+' hoof trail'}:nref(n,'side',localName+' hoof trail');
  register(c,localName,a,[offer,trace,nref(n,'road','Practice the marked local route'),back],{trail:!a.offerNewAnimal});
  continue;
 }
 if(n>=61&&n<=80&&a.useExistingMossback){register(c,c.region+' Mossback trail',a,[nref(n,'hub','Meet the local travel guide'),a.contact,nref(n,'road','Follow the safe mounted route'),nref(n,'hub','Report to the keeper')],{trail:true,mossOnly:true});continue}
 if(n>=81&&a.name&&a.steps?.length===3){register(c,a.name,a,[a.offer,...a.steps]);continue}
}
const openTile=(m,x,y)=>x>0&&x<m.w-1&&y>0&&y<m.h-1&&!m.walls.some(p=>covers(p,x,y))&&!m.objects.some(p=>!p.passable&&covers(p,x,y))&&!m.npcs.some(p=>p.x===x&&p.y===y)&&!m.portals.some(p=>p.x===x&&p.y===y);
const nearMark=(m,x,y)=>[...m.npcs,...m.inspect,...m.portals].some(p=>Math.abs(p.x-x)+Math.abs(p.y-y)<2);
const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
function position(m,desired){
 const entry=m.entry||m.reservedSpots?.[0]||{x:2,y:Math.floor(m.h/2)},starts=[entry,...m.portals.flatMap(p=>dirs.map(([x,y])=>({x:p.x+x,y:p.y+y})))].filter(p=>openTile(m,p.x,p.y));
 if(!starts.length)throw Error('No safe animal entry '+m.short);
 const queue=[starts[0]],seen=new Set([starts[0].x+','+starts[0].y]);for(let i=0;i<queue.length;i++){const p=queue[i];for(const [dx,dy] of dirs){const x=p.x+dx,y=p.y+dy,k=x+','+y;if(!seen.has(k)&&openTile(m,x,y)){seen.add(k);queue.push({x,y});}}}
 const target=Number.isInteger(desired.x)?desired:{x:Math.floor(m.w*.6),y:Math.floor(m.h*.55)};
 queue.sort((a,b)=>Math.abs(a.x-target.x)+Math.abs(a.y-target.y)-Math.abs(b.x-target.x)-Math.abs(b.y-target.y));
 const p=queue.find(p=>!nearMark(m,p.x,p.y)&&!m.objects.some(o=>covers(o,p.x,p.y))&&dirs.filter(([dx,dy])=>seen.has((p.x+dx)+','+(p.y+dy))).length>=2);
 if(!p)throw Error('No safe reachable animal contact '+m.short);return p;
}
function resolve(MAPS,q,source,i){
 const m=MAPS[source.map];if(!m)throw Error('Missing mount location '+source.map);
 if(source.id){const a=[...m.npcs,...m.inspect].find(p=>p.id===source.id);if(a)return {map:source.map,id:a.id,x:a.x,y:a.y,label:source.label||a.label||a.name,kind:m.npcs.some(n=>n.id===a.id)?'npc':'inspect'}}
 // Reuse the same generated keeper for offer/return, if the source is shared.
 
 const p=position(m,source),id=q.id+'_step'+i,label=source.label||q.name+' local route';
 m.inspect.push({id,...p,label});m.objects.push({...p,w:1,h:1,kind:i===1?'hoofprints':i===2?'waystone':'bench',passable:true,contactId:id});return {map:source.map,id,...p,label,kind:'inspect'};
}
const dialogueId=(q,i)=>q.id+'_dialogue_'+i;
export function installFutureMountMaps(MAPS){
 if(installed)return;installed=true;
 for(const q of Object.values(MOUNT_QUESTS)){
  if(q.steps.length!==4)throw Error('Expected four mount steps '+q.id);
  q.steps=q.steps.map((source,i)=>resolve(MAPS,q,source,i));
  if(q.steps.length!==4)throw Error('Incomplete mount quest '+q.id);
  q.practiceMap=q.steps[2].map;q.walkNeed=q.kind==='trail'?8:6;
  q.steps.forEach((p,i)=>{
   if(!contacts.has(p.id))contacts.set(p.id,[]);contacts.get(p.id).push({q,i});
   const id=dialogueId(q,i),animal=q.kind==='animal'?q.name:'your riding companion';
   const lines=i===0?[q.kind==='animal'?'A local keeper asks whether you would learn the habits of '+q.name+'.':'The local keeper offers a marked '+q.region+' riding trail.','First follow the visible tracks. The animal must be approached calmly, on routes that were already safe.']
    :i===1?[p.label+'. The marks lead along travelled ground, not through a cliff or water barrier.','Follow the marked practice route with '+animal+'. Keep the animal’s pace steady.']
    :i===2?['You reached '+p.label+' after following a safe stretch of the route.','Slow down beside the unsettled animal, then wait for it to approach on its own.']
    :[q.kind==='animal'?'The keeper has seen your patience. '+q.name+' is calm around you now.':'The keeper confirms your completed regional trail.','You may leave without changing your current mount. No gift, timer or coin is needed.'];
   const options=i===0?[{id:'accept',label:'Learn the trail'},{id:'leave',label:'Not now'}]:i===2?[{id:'calm',label:'Wait calmly'},{id:'leave',label:'Come back later'}]:i===3?[{id:'trust',label:q.kind==='animal'?'Earn its trust':'Record the trail'},{id:'leave',label:'Later'}]:null;
   FUTURE_MOUNT_DIALOGS[id]={speaker:i===0||i===3?'Animal keeper':'Cael',portrait:i===0||i===3?'oren':'cael',lines,...(options?{options}:{}),end:'futureMount'};descriptors.set(id,{q,i});
  });
 }
}
const empty=()=>({version:1,records:{},selected:null,mounted:false,resumeAfterBattle:false});
const view=s=>s.futureMounts||empty(),ensure=s=>s.futureMounts??=empty();
const record=(s,q)=>view(s).records[q.id]||{stage:0,walked:0,seen:[],receipt:false};
const gate=(s,q)=>!!s.story?.['chapter'+(q.chapter-1)]?.complete && !!s.story?.visited?.includes(q.steps[0].map);
const near=(s,p)=>s.map===p.map&&Math.abs(s.hero.x-p.x)+Math.abs(s.hero.y-p.y)<=1;
const owned=s=>Object.entries(s.futureMounts?.records||{}).filter(([id,r])=>own(FUTURE_ANIMALS,id)&&r.receipt).map(([id])=>id);
export const futureMountOwned=s=>owned(s).length>0;
export const selectedFuture=s=>own(FUTURE_ANIMALS,s.futureMounts?.selected)&&s.futureMounts.records[s.futureMounts.selected]?.receipt?FUTURE_ANIMALS[s.futureMounts.selected]:null;
export const mountedFuture=s=>!!selectedFuture(s)&&view(s).mounted===true;
const mossOwned=s=>s.mount?.stage===5,mossMounted=s=>mossOwned(s)&&s.mount.mounted===true;
const eligibleTrail=(s,q)=>q.kind==='animal'||(q.mossOnly?mossOwned(s):mossOwned(s)||futureMountOwned(s));
const ridingTrail=(s,q)=>q.mossOnly?mossMounted(s):mossMounted(s)||mountedFuture(s);
export function futureMountValid(s){
 const v=s.futureMounts;if(v===undefined)return true;if(!v||v.version!==1||!v.records||Array.isArray(v.records)||typeof v.mounted!=='boolean'||typeof v.resumeAfterBattle!=='boolean')return false;
 if(!Object.entries(v.records).every(([id,r])=>own(MOUNT_QUESTS,id)&&r&&int(r.stage,1,4)&&int(r.walked,0,MOUNT_QUESTS[id].walkNeed||8)&&Array.isArray(r.seen)&&r.seen.length===r.walked&&new Set(r.seen).size===r.seen.length&&r.seen.every(x=>typeof x==='string'&&/^\d+,\d+$/.test(x))&&typeof r.receipt==='boolean'&&r.receipt===(r.stage===4)))return false;
 const chosen=v.selected!==null&&own(FUTURE_ANIMALS,v.selected)&&record(s,MOUNT_QUESTS[v.selected]).receipt;
 return (v.selected===null||chosen)&&(!v.mounted||chosen)&&(!v.resumeAfterBattle||chosen)&&!(v.mounted&&mossMounted(s));
}
export function futureMountInteraction(s,id){
 const list=contacts.get(id);if(!list)return null;if(s.menu||s.dialog||s.battle||s.victoryReceipt)return false;
 const match=list.find(({q,i})=>record(s,q).stage===i&&near(s,q.steps[i])&&gate(s,q)&&eligibleTrail(s,q));
 if(!match){const available=list.find(({q})=>gate(s,q));if(available){s.event=!eligibleTrail(s,available.q)?'Earn a riding companion before this trail.':record(s,available.q).receipt?'The keeper remembers your completed trail.':'Follow the earlier animal trail steps first.';return true}return null;}
 const {q,i}=match,state=record(s,q);
 if(i===2&&state.walked<q.walkNeed){s.event='Walk '+(q.walkNeed-state.walked)+' more safe route tiles '+(q.kind==='trail'?'while riding':'alongside the animal')+'.';return true}
 s.dialog={id:dialogueId(q,i),line:0};s.event='Conversation';return true;
}
export function futureMountFinish(s,d,choice,id){
 const x=descriptors.get(id);if(!x)return false;const {q,i}=x,r=record(s,q);
 if(r.stage!==i||!near(s,q.steps[i])||!gate(s,q)||!eligibleTrail(s,q)||i===0&&choice!=='accept'||i===2&&(choice!=='calm'||r.walked<q.walkNeed)||i===3&&choice!=='trust')return true;
 const v=ensure(s);v.records[q.id]={stage:i+1,walked:r.walked,seen:[...r.seen],receipt:i===3};
 if(i===3&&q.kind==='animal'&&!mossOwned(s)&&!v.selected)v.selected=q.animal;
 s.event=i===3?(q.kind==='animal'?q.name+' earned · choose your ride in Party':'Regional animal trail recorded'):i===1?'Track found · follow the marked practice route':'Animal trust quest updated';return true
}
// Invoked only after canonical G.move committed a real cardinal step on the
// same map, before the battle roll. No UI calls, teleport count or offline grind.
export function futureMountAfterMove(s){const a=s.futureMounts;if(!a)return false;let changed=false;
 for(const [id,r] of Object.entries(a.records)){const q=MOUNT_QUESTS[id];if(r.stage===2&&r.walked<q.walkNeed&&s.map===q.practiceMap&&(q.kind==='animal'||ridingTrail(s,q))){const tile=s.hero.x+','+s.hero.y;if(!r.seen.includes(tile)){r.seen.push(tile);r.walked++;changed=true;}}}
 return changed;
}
export function futureMountJournal(s){return Object.values(MOUNT_QUESTS).filter(q=>record(s,q).stage>0).map(q=>{const r=record(s,q),p=q.steps[Math.min(3,r.stage)];return {id:q.id,title:q.kind==='animal'?'Earn '+q.name:q.name,category:'optional',status:r.receipt?'completed':'active',objective:r.receipt?'Trust recorded':r.stage===2?'Follow the actual route ('+r.walked+'/'+q.walkNeed+' distinct safe tiles), then visit '+p.label:'Visit '+p.label,where:p.label,step:r.stage,total:4,reward:q.kind==='animal'?q.name+' · optional mount':'One-time trail memory'}})}
export function futureMountTargets(s,id){const q=MOUNT_QUESTS[id],r=q&&record(s,q);return q&&r.stage>0&&!r.receipt?[q.steps[r.stage]]:[]}
export function unlockedFutureAnimals(s){return owned(s).map(id=>FUTURE_ANIMALS[id])}
export function selectFutureAnimal(s,id){
 if(s.menu!=='party'||s.dialog||s.battle||s.victoryReceipt)return false;const v=ensure(s);
 if(id==='mossback'){if(!mossOwned(s))return false;v.selected=null;}else{if(!owned(s).includes(id))return false;v.selected=id;}
 v.mounted=false;v.resumeAfterBattle=false;if(s.mount){s.mount.mounted=false;delete s.mount.resumeAfterBattle;}return true;
}
export function futureOutdoor(s,map=s.map){const id=typeof map==='string'?map:s.map,m=typeof map==='string'?FUTURE_MAPS[id]||null:map;if(m?.watercraftOnly||m?.indoor||m?.outdoor===false||m&&/cave|vault|interior/i.test(m.region||''))return false;
 // Future authoring uses role-specific IDs. Only actual outdoor road, town
 // and side maps; no forge, inn, vault, interior or watercraft map.
 if(/^ch\d+_(road|hub|side)$/.test(id))return m?.theme!=='archive'&&(!m||m.region!=='asterCave');return null;
}
export function futureCanMount(s,map,outside){return !!selectedFuture(s)&&outside&&!s.dialog&&!s.menu&&!s.battle&&!s.victoryReceipt&&!s.cinema&&!s.storyCinema&&!s.storyScene}
export function futureSetMounted(s,wanted,map,outside){const v=ensure(s);if(!selectedFuture(s)||wanted&&!futureCanMount(s,map,outside))return false;if(s.mount){s.mount.mounted=false;delete s.mount.resumeAfterBattle;}v.mounted=!!wanted;v.resumeAfterBattle=false;s.event=wanted?selectedFuture(s).name+' is carrying the party.':'Dismounted safely.';return true}
export function futureEnsureMountContext(s,map,outside){const a=s.futureMounts;if(!a)return false;if(!selectedFuture(s)||!outside){const changed=a.mounted||a.resumeAfterBattle;a.mounted=false;a.resumeAfterBattle=false;return changed}
 if(s.battle||s.victoryReceipt){if(!a.mounted)return false;a.mounted=false;a.resumeAfterBattle=true;return true}
 if(s.cinema||s.storyCinema||s.storyScene){if(!a.mounted&&!a.resumeAfterBattle)return false;a.mounted=false;a.resumeAfterBattle=false;return true}
 if(a.resumeAfterBattle){a.resumeAfterBattle=false;a.mounted=true;return true}return false;
}
const C_BY=Object.fromEntries(FUTURE_CHAPTERS.map(c=>[c.chapter,c]));
export function futureSpeed(s,m,outside){
 const d=selectedFuture(s);if(!d||!mountedFuture(s)||!outside||s.dialog||s.menu||s.battle||s.victoryReceipt)return 1;
 const n=Number(/^ch(\d+)_/.exec(s.map)?.[1]),c=C_BY[n],kind=terrainClass((c?.activities?.mount||c?.activities?.mounts||c?.systems?.mount)?.terrain||c?.layout||c?.art?.landmarkStyle||c?.region||m?.theme);
 const onRoad=typeof m==='object'&&(m.roads||[]).some(r=>covers(r,s.hero.x,s.hero.y));const compatible=d.terrain==='road'?onRoad||kind==='road':d.terrain===kind;
 return compatible?d.terrainSpeed:d.speed;
}
export function futureMountEntities(s){const out=[];for(const id of Object.keys(s.futureMounts?.records||{})){const q=MOUNT_QUESTS[id];if(!q||q.kind!=='animal'||record(s,q).receipt)continue;const r=record(s,q),i=r.stage===1?1:r.stage===2?2:r.stage===3?3:-1,p=q.steps[i];if(!p||p.map!==s.map)continue;out.push({id:p.id,x:p.x,z:p.y,pal:'mossback',animal:true,animalContactKind:p.kind,mountAnimal:q.animal,dir:'right',walk:false,label:q.name});}return out}
