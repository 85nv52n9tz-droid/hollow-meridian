import {routeHint,savedPin,wayfinderSnapshotAsync,routeStillReachable} from './quest-map.mjs';
import {FISH_SPOTS,FISH_MARKETS} from './fishing-data.mjs';
import {endingLabels} from './private-endings.mjs'
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const display={available:'Available',active:'In progress',declined:'Declined · reconsider anytime',completed:'Completed'};
export function questTabs(active){
 const tabs=[['main','Story','Main story'],['optional','Optional','Optional quests'],['priority','Priority','Priority quests'],['ledger','Ledger','Region ledger'],['memories','Memories','Memories']];
 return '<nav class="sqTabs journalTabs" aria-label="Journal categories">'+tabs.map(([id,label,full])=>'<button data-questtab="'+id+'" aria-label="'+full+'" aria-pressed="'+(active===id)+'">'+label+'</button>').join('')+'</nav>';
}
export const OPTIONAL_FILTERS=['available','active','completed'];
const matchesStatus=(q,status)=>status==='available'?['available','declined'].includes(q.status):q.status===status;
export function optionalFilterTabs(j,active){
 const names={available:'Available',active:'In progress',completed:'Completed'};
 return '<nav class="sqFilters" aria-label="Optional quest status">'+OPTIONAL_FILTERS.map(k=>'<button data-questfilter="'+k+'" aria-pressed="'+(active===k)+'">'+names[k]+' <span>'+j.optional.filter(q=>matchesStatus(q,k)).length+'</span></button>').join('')+'</nav>';
}
export function filteredOptionalJournal(j,filter,page=0){
 const status=OPTIONAL_FILTERS.includes(filter)?filter:'active';
 const visible=j.optional.filter(q=>matchesStatus(q,status));
 const names={available:'No available optional quests discovered. Speak to people as you explore.',active:'No optional quests in progress.',completed:'No optional quests completed yet.'};
 const size=20,pages=Math.max(1,Math.ceil(visible.length/size)),index=Math.max(0,Math.min(pages-1,Number(page)||0)); const nav=pages>1?'<nav class="sqFilters" aria-label="Optional quest pages"><button data-questpage="'+(index-1)+'" '+(index===0?'disabled':'')+'>Previous</button><span>Page '+(index+1)+' / '+pages+'</span><button data-questpage="'+(index+1)+'" '+(index===pages-1?'disabled':'')+'>Next</button></nav>':'';return optionalFilterTabs(j,status)+nav+optionalJournal({...j,optional:visible.slice(index*size,(index+1)*size)},false,names[status])+nav;
}
export function storyQuestCard(info,q,prologueStep=0){
 const stage=info.index===0?Math.min(6,prologueStep):info.stage;
 const total=info.total??(info.index===1?8:info.index===3?7:6);
 const completed=info.completed||info.index===0&&stage===6;
 const [chapter,...title]=info.title.split(' · ');
 return '<article class="storyQuestCard" aria-label="Current story objective"><div class="storyQuestMeta"><span>'+esc(chapter)+'</span><span>'+esc(completed?'Complete · '+total+' / '+total:'Stage '+stage+' / '+total)+'</span></div><h3>'+esc(title.join(' · ')||info.title)+'</h3><div class="storyQuestRule"></div><small>'+esc(completed?'Where to go next':'NEXT OBJECTIVE')+'</small><h4>'+esc(q.title)+'</h4><p>'+esc(q.text)+'</p>'+(q.where?'<div class="storyQuestPlace">Location · '+esc(q.where)+'</div>':'')+'</article>';
}
export function memoriesJournal(available,filter='all',page=0){
 const labels={...endingLabels,borrowed:'A borrowed lantern · Iona',redSeal:'The Red Seal · Sera',floodgate:'The floodgate',brackenford:'Chapter I ending',saltmill:'Chapter II ending',briarwatch:'Chapter III ending',highmarket:'Chapter IV ending',saltwind:'Chapter V ending',solace:'Chapter VI ending',dawnwatch:'Chapter VII ending'};
 const oldOrder={floodgate:1,brackenford:1,redSeal:1,saltmill:2,briarwatch:3,highmarket:4,saltwind:5,borrowed:6,solace:6,dawnwatch:7};
 const companion=k=>k.startsWith('memory')||k==='redSeal'||k==='borrowed',chapter=k=>oldOrder[k]||Number(k.match(/\d+/)?.[0])||0;
 const known=available.filter(k=>Object.hasOwn(labels,k)).sort((a,b)=>chapter(b)-chapter(a));
 const groups={all:known,chapters:known.filter(k=>!companion(k)),companions:known.filter(companion)};
 const active=Object.hasOwn(groups,filter)?filter:'all',entries=groups[active],size=12,pages=Math.max(1,Math.ceil(entries.length/size)),idx=Math.max(0,Math.min(pages-1,Number(page)||0));
 const filters='<nav class="sqFilters" aria-label="Memory library"><button data-memoryfilter="all" aria-pressed="'+(active==='all')+'">All '+known.length+'</button><button data-memoryfilter="chapters" aria-pressed="'+(active==='chapters')+'">Story '+groups.chapters.length+'</button><button data-memoryfilter="companions" aria-pressed="'+(active==='companions')+'">Crew '+groups.companions.length+'</button></nav>';
 const nav=pages>1?'<nav class="sqFilters" aria-label="Memory pages"><button data-memorypage="'+(idx-1)+'" '+(idx===0?'disabled':'')+'>Previous</button><span>Page '+(idx+1)+' / '+pages+'</span><button data-memorypage="'+(idx+1)+'" '+(idx===pages-1?'disabled':'')+'>Next</button></nav>':'';
 return '<div class="journalSectionHeading"><h3>Story memories</h3><span>Replay unlocked scenes</span></div>'+filters+nav+(entries.length?entries.slice(idx*size,(idx+1)*size).map(k=>'<button class="bigButton memoryReplay" data-scenes="'+esc(k)+'"><span>'+esc(labels[k])+'</span><small>Replay</small></button>').join(''):'<p class="tip">No scenes in this collection yet.</p>')+nav;
}
export function optionalJournal(j,priority=false,emptyText='No side quests discovered yet. Meet the people in town.'){
 if(j.invalid)return '<p class="tip">Optional quest data cannot be read. Your main story and saved progress remain available.</p>';
 return '<p class="sqIntro">'+(priority?'Priority quests unlock major optional features. They never block the main story.':'These stories are optional. You can return to them at any time.')+'</p>'+(!j.optional.length?'<p class="tip">'+esc(emptyText)+'</p>':j.optional.map(q=>'<article class="sqCard"><div class="sqStatus '+q.status+'">'+esc(display[q.status]||q.status)+'</div><h3>'+esc(q.title)+'</h3><p>'+esc(q.objective)+'</p><small>'+esc(q.where)+(q.status==='active'?' · Step '+Math.min(q.total,Math.max(1,q.step))+' of '+q.total:'')+'</small>'+(q.status!=='completed'?'<button class="bigButton sqMapButton" data-questmap="'+esc(q.id)+'">Show on map</button>':'')+(q.waiting?'<p class="sqWait">Waiting for the world event or item. Continue exploring.</p>':'')+(q.status==='completed'?'<p class="sqReward">'+esc(q.reward)+'</p>':'')+'</article>').join(''));
}
export function questPanel(prompts){
 return '<p class="sqIntro">Optional conversation · the main story can continue without this task.</p>'+(!prompts.length?'<p class="tip">This contact has no eligible optional objective right now.</p>':prompts.map(({contact,name,p})=>'<article class="sqCard sqConversation"><div class="sqStatus">'+esc(name)+' · '+esc(p.mode==='offer'?'Optional offer':p.mode==='completed'?'Remembered':p.mode==='waiting'?'Waiting':'Optional objective')+'</div><h3>'+esc(p.title)+'</h3><p class="sqObjective">'+esc(p.objective)+'</p><p class="sqSpeech">'+esc(p.body)+'</p><div class="sqActions">'+p.options.map(o=>'<button data-sidecontact="'+esc(contact)+'" data-sidequest="'+esc(p.questId)+'" data-sidechoice="'+esc(o.id)+'">'+esc(o.label)+'</button>').join('')+'</div></article>').join(''));
}

const groupTitles={local:'Here',door:'Elsewhere',unknown:'Explore',waiting:'Waiting'};
const groupContext={local:'Current area',door:'Known route',unknown:'Route not known',waiting:'No action yet',completed:'Completed stories'};
const guidanceKind=(snapshot,q)=>{const r=snapshot.guidance[q.id]?.route;return r?.building&&r.remaining===1?'local':r?.kind||'unknown';};
function pinCard(snapshot){
 const a=snapshot.pin;
 return a?'<aside class="wayPin journalPin" aria-label="Pinned optional quest"><div class="journalPinInfo"><small>PINNED QUEST</small><h3>'+esc(a.q.title)+'</h3><p>'+esc(routeHint(a.route))+'</p></div><div class="journalPinActions"><button data-questmap="'+esc(a.q.id)+'" aria-label="Show pinned quest route">Map</button><button data-questunpin="1" aria-label="Unpin quest">×</button></div></aside>':'<aside class="wayPin emptyPin journalPin"><span class="pinEmptyMark" aria-hidden="true">◇</span><p>No quest pinned <span>· Pin a quest to keep it nearby.</span></p></aside>';
}
export {pinCard as wayfinderPinCard};
const cardActions=(q,pinned)=>'<div class="wayActions"><button data-questpin="'+esc(q.id)+'" aria-label="'+(pinned?'Quest pinned':'Pin quest')+'" '+(pinned?'disabled':'')+'>'+(pinned?'Pinned ✓':'Pin')+'</button><button data-questmap="'+esc(q.id)+'" aria-label="Show route">Map</button></div>';
function wayCard(q,snapshot){
 let r=snapshot.guidance[q.id]?.route,pinned=snapshot.pin?.q.id===q.id;
 const status=q.status==='active'?'Active':q.status==='completed'?'Done':q.status==='declined'?'Reconsider':'Available';
 const step=q.status==='active'&&q.total?'Step '+Math.min(q.total,Math.max(1,q.step))+' / '+q.total:'';
 return '<article class="sqCard wayCard'+(pinned?' pinned':'')+'"><div class="journalQuestHead"><h3>'+esc(q.title)+'</h3><span class="sqStatus '+esc(q.status)+'">'+esc(status)+'</span></div><p>'+esc(q.objective)+'</p><small>'+esc(q.where)+(step?' · '+step:'')+'</small>'+(q.status==='completed'?'<p class="sqReward">'+esc(q.reward)+'</p>':'<div class="journalQuestFoot"><p class="wayRouteText">'+esc(routeHint(r))+'</p>'+cardActions(q,pinned)+'</div>')+'</article>';
}
export function wayfinderOptional(snapshot,filter='all',page=0,priority=false,area=null){
 const j=snapshot.journal;
 if(j.invalid)return optionalJournal(j,priority);
 const q0=priority?j.priority||[]:area?[...j.optional,...(j.priority||[])]:j.optional;
 const visible=q0.filter(q=>(filter==='all'?q.status!=='completed':matchesStatus(q,filter))&&(!area||snapshot.guidance[q.id]?.targets.some(t=>t.map===area)));
 const sections=filter==='completed'?[['completed',visible]]:Object.keys(groupTitles).map(k=>[k,visible.filter(q=>guidanceKind(snapshot,q)===k)]);
 const size=20,pages=Math.max(1,Math.ceil(visible.length/size)),index=Math.max(0,Math.min(pages-1,Number(page)||0)),subset=new Set(sections.flatMap(([,r])=>r).slice(index*size,(index+1)*size).map(q=>q.id));
 const nav=pages>1?'<nav class="sqFilters" aria-label="Quest pages"><button data-questpage="'+(index-1)+'" '+(index===0?'disabled':'')+'>Previous</button><span>Page '+(index+1)+' / '+pages+'</span><button data-questpage="'+(index+1)+'" '+(index===pages-1?'disabled':'')+'>Next</button></nav>':'';
 const filters='<nav class="sqFilters wayFilters" aria-label="Optional quest status">'+[['all','All'],['active','Active'],['available','Open'],['completed','Done']].map(([k,name])=>'<button data-questfilter="'+k+'" aria-pressed="'+(filter===k)+'">'+name+' <span>'+q0.filter(q=>k==='all'?q.status!=='completed':matchesStatus(q,k)).length+'</span></button>').join('')+'</nav>';
 return pinCard(snapshot)+'<div class="journalSectionHeading"><h3>'+(priority?'Priority quests':'Optional quests')+'</h3><span>'+(priority?'Important unlocks':'By location')+'</span></div>'+filters+(area?'<p class="tip">Filtered by area <button data-questarea="all">Show all tasks</button></p>':'')+nav+sections.map(([key,rows])=>'<section class="wayGroup" data-way-group="'+key+'"><h3><b>'+esc(groupTitles[key]||'Completed')+'</b><small>'+esc(groupContext[key]||'')+'</small><span>'+rows.length+'</span></h3>'+(rows.some(q=>subset.has(q.id))?rows.filter(q=>subset.has(q.id)).map(q=>wayCard(q,snapshot)).join(''):(rows.length?'<p class="wayEmpty">See another page.</p>':''))+'</section>').join('')+nav;
}
export function wayfinderLedger(s,w,snapshot,activityOnly=false,page=0){
 const known=new Set(snapshot.known),targetsByMap=new Map();
 for(const a of Object.values(snapshot.guidance))for(const id of new Set(a.targets.map(t=>t.map))){const list=targetsByMap.get(id)||[];list.push(a);targetsByMap.set(id,list);}
 const fishMaps=new Set(s.fishing?.stage>=2?Object.values(FISH_SPOTS).map(p=>p.map):[]),marketMaps=new Set(s.fishing?.stage>=2?Object.values(FISH_MARKETS).map(p=>p.map):[]);
 // Only compute detailed map geometry for visible ledger rows, never all
 // historically visited locations in a late-game campaign.
 const rows=snapshot.known.map(id=>({id,name:w.MAPS[id].short,tasks:targetsByMap.get(id)||[],fishing:fishMaps.has(id),market:marketMaps.has(id)})).filter(r=>!activityOnly||r.tasks.length||r.fishing||r.market).sort((a,b)=>Number(b.id===s.map)-Number(a.id===s.map));
 const inspectState=JSON.parse(JSON.stringify(s));
 const size=24,pages=Math.max(1,Math.ceil(rows.length/size)),index=Math.max(0,Math.min(pages-1,Number(page)||0)),nav=pages>1?'<nav class="sqFilters"><button data-ledgerpage="'+(index-1)+'" '+(index===0?'disabled':'')+'>Previous</button><span>Page '+(index+1)+' / '+pages+'</span><button data-ledgerpage="'+(index+1)+'" '+(index===pages-1?'disabled':'')+'>Next</button></nav>':'';
 return pinCard(snapshot)+'<div class="journalSectionHeading"><h3>Visited places</h3><span>Known activity only</span></div><nav class="sqFilters"><button data-ledgerfilter="all" aria-pressed="'+!activityOnly+'">All visited</button><button data-ledgerfilter="activity" aria-pressed="'+activityOnly+'">With activity</button></nav>'+nav+rows.slice(index*size,(index+1)*size).map(r=>({...r,doors:w.stateMap(inspectState,r.id).portals.filter(p=>known.has(p.to)).length})).map(r=>'<article class="wayLedger"><div><h3>'+esc(r.name)+(r.id===s.map?' <small class="wayHere">HERE</small>':'')+'</h3><p>'+r.tasks.length+' known quest'+(r.tasks.length===1?'':'s')+' · '+r.doors+' known '+(r.doors===1?'door':'doors')+(r.fishing?' · Fishing spot':'')+(r.market?' · Tackle shop':'')+'</p></div>'+(r.tasks.length?'<button data-questarea="'+esc(r.id)+'">Tasks</button>':'')+'</article>').join('')+nav;
}
// Optional and dismissible HUD; no new forced objectives or movement.
export function createWayfinderHUD(frame,{open,unpin,openMain}){
 const doc=frame.ownerDocument,stack=doc.createElement('div');stack.id='wayfinderStack';
 const main=doc.createElement('aside');main.id='mainStoryTracker';main.setAttribute('aria-label','Main story objective');main.innerHTML='<button type="button" data-main-route aria-label="Open main story journal"><small></small><strong></strong><span></span><span class="mainDestination" hidden></span></button>';const mainButton=main.querySelector('[data-main-route]');mainButton.onclick=()=>openMain?.();stack.append(main);frame.append(stack);
 const box=doc.createElement('aside');box.id='wayfinderHUD';box.hidden=true;box.setAttribute('aria-label','Pinned optional quest');box.innerHTML='<button data-pin-route><strong></strong><span></span></button><button data-pin-dismiss aria-label="Unpin quest">×</button>';
 box.querySelector('[data-pin-route]').onclick=open;box.querySelector('[data-pin-dismiss]').onclick=unpin;frame.append(box);
 let cacheKey='',last=0,positionKey='',route=null,token=0,inFlight=false;
 const write=(q,r)=>{box.querySelector('strong').textContent=q.title;box.querySelector('span').textContent=r?routeHint(r):'Checking nearby route…';};
 const refresh=(s,w,q)=>{
  const mine=++token;inFlight=true;route=null;write(q,route);
  // Snapshot synchronously to freeze map/quest state; do the bounded search
  // on later turns. Obsolete work is canceled at every yield.
  const snapshot=JSON.parse(JSON.stringify(s));
  setTimeout(()=>wayfinderSnapshotAsync(snapshot,w,{ids:[q.id],cancel:()=>mine!==token}).then(a=>{
   if(mine!==token)return;inFlight=false;route=a?.guidance[q.id]?.route||{kind:'unknown'};write(q,route);
  }).catch(()=>{if(mine!==token)return;inFlight=false;route={kind:'unknown'};write(q,route);}),0);
 };
 return {update(s,w,j,blocked=false){
  const obj=w.getObjective(s),chapter=w.chapterInfo(s),mainFields=mainButton.children;
  mainButton.disabled=blocked;mainFields[0].textContent=String(chapter.title||'Main story');mainFields[1].textContent=obj.title||'Main story';mainFields[2].textContent=obj.text||'Continue the story.';const where=String(obj.where||'');mainFields[3].hidden=!where||((obj.title||'')+' '+(obj.text||'')).toLowerCase().includes(where.toLowerCase());mainFields[3].textContent=where?'Location · '+where:'';
  const q=savedPin(s,w,j);box.hidden=blocked||!q;if(!q){token++;cacheKey='';inFlight=false;return;}if(box.hidden)return;
  const key=[s.journalPin,s.map,q.objective,q.where,q.status,(s.story.visited||[]).length].join('|'),pos=s.hero.x+','+s.hero.y;
  const now=performance.now();
  if(key!==cacheKey){cacheKey=key;positionKey=pos;last=now;refresh(s,w,q);return;}
  // Only validate the current short local approach as the player walks.
  // The full graph search reruns on an area or objective change, never as
  // a timer; a genuinely blocked approach invalidates the old route.
  if(pos!==positionKey&&!inFlight&&now-last>750){positionKey=pos;last=now;if(route?.feature&&!routeStillReachable(s,w,route)){refresh(s,w,q);return;}}
  write(q,route);
 },reset(){token++;cacheKey='';positionKey='';last=0;route=null;inFlight=false;box.hidden=true;}};
}
