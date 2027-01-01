import {takeFishWeights} from './fishing-weight.mjs';
// Optional requests made by fishing contacts, independent of angler skills and
// mounted trophies. Only actual landings contribute to active requests.
// No mutation when displaying the journal or inspecting a legacy save.
import {FISH_SPOTS,FISH_MARKETS,FISH_SPECIES,BAITS} from './fishing-data.mjs';
import {memberInventory,partyMembers} from './party.mjs';
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const integer=(v,min=0,max=10000000)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const reached=(s,n)=>n===1?s.story?.river?.stage>=2:s.story?.['chapter'+n]?.stage>=1;
const visited=(s,map)=>s.map===map||(s.story?.visited||[]).includes(map);
const near=(s,p)=>s.map===p.map&&Math.abs(s.hero.x-p.x)+Math.abs(s.hero.y-p.y)<=1;
const requestDefault=()=>({version:1,entries:{},facts:{night:0,golden:0}});
const view=f=>f?.requests||requestDefault();
const escape=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const label=(n)=> (n/1000).toFixed(2)+' kg';
const hooks=[
 {title:'A quiet supper',story:'Several neighbours have been helping repair the riverbank. Bess wants to put a fresh fish beside the bread for their supper.',goal:'sample',count:1},
 {title:'Notes for the next angler',story:'Bess is teaching a neighbour who has never fished before. A few real entries from Reed Marsh will help them learn what lives there.',goal:'record',count:3},
 {title:'The miller’s meal',story:'The workers keep the mill running from dawn to dusk. The stall is collecting a fresh local fish for their shared meal.',goal:'sample',count:1},
 {title:'The pool’s little catalogue',story:'The stallkeeper wants to make a small catalogue showing children which fish live in the west pool. Help with two fresh entries.',goal:'record',count:2},
 {title:'A line worthy of the reservoir',story:'A tackle maker is comparing how heavy a typical local fish can be. Record a fresh weight for the notebook.',goal:'weight'},
 {title:'Supper by the tide',story:'The harbour crew has a long evening ahead. The stallkeeper wants one local fish to prepare before the tide turns.',goal:'sample',count:1},
 {title:'The estuary’s memory',story:'Locals are assembling an illustrated guide to the estuary. Return with new catches to add to it.',goal:'record',count:2},
 {title:'A fish for the dawn table',story:'The watch has come home after a cold night on the shore. Bring a fresh local fish for the communal breakfast.',goal:'sample',count:1}
];
const futureTemplates=[
 {suffix:'waterside notebook',story:'The stallkeeper keeps a handwritten survey of the local waters. Catch two new fish for the notebook.',goal:'record',count:2},
 {suffix:'crew’s supper',story:'The stallkeeper is preparing a shared meal for local travellers. A fresh common fish would be welcome.',goal:'sample',count:1},
 {suffix:'measuring the catch',story:'The stallkeeper is comparing the weight of local fish. Land a new specimen large enough for the measuring board.',goal:'weight'}
];
function make(id,spotId,hook,prior=null){
 const spot=FISH_SPOTS[spotId],marketId=spotId==='fish-reed'?'fish-bess':spotId+'-market',market=FISH_MARKETS[marketId];
 if(!spot||!market||!spot.pool?.length)return null;
 const fish=spot.pool[0],d=FISH_SPECIES[fish];
 const threshold=hook.goal==='weight'?Math.round((d.min+(d.max-d.min)*.28)/10)*10:0;
 const bait=Object.entries(BAITS).filter(([,b])=>!b.specialty&&b.tier<=spot.tier).sort((a,b)=>b[1].tier-a[1].tier)[0]?.[0]||'Bank worms';
 return {id,spotId,marketId,spot,market,prior,fish,threshold,bait,qty:hook.goal==='sample'?2:1,
   title:hook.title,story:hook.story,goal:hook.goal,count:hook.count||1};
}
const catalogue=[];
for(const [i,spot] of ['fish-reed','fish-reed','fish-mill','fish-briar','fish-high','fish-cliff','fish-solace','fish-dawn'].entries()){
 const id=i===0?'fishing-request-bess-supper':i===1?'fishing-request-bess-notes':'fishing-request-'+spot.slice(5);
 const row=make(id,spot,hooks[i],i===1?'fishing-request-bess-supper':null);if(row)catalogue.push(row);
}
// Approximate one future request per four chapters, selected only at an authored
// fishing spot. The catalogue derives from the shipped table, never a private
// title map. A sliced release cannot reveal requests from unavailable chapters.
let block=-1,cycle=0;
const sorted=Object.entries(FISH_SPOTS).filter(([,p])=>p.tier>7).sort((a,b)=>a[1].tier-b[1].tier||a[0].localeCompare(b[0]));
for(const [spotId,spot] of sorted){
 const group=Math.floor((spot.tier-8)/4);if(group===block)continue;
 const hook=futureTemplates[cycle%futureTemplates.length],row=make('fishing-request-'+spotId.slice(5),spotId,{...hook,title:spot.name+' · '+hook.suffix});
 if(row){catalogue.push(row);block=group;cycle++}
}
export const FISHING_REQUESTS=Object.freeze(Object.fromEntries(catalogue.map(q=>[q.id,Object.freeze(q)])));
const state=(s,q)=>view(s.fishing).entries[q.id];
function open(s,q){
 if(s.fishing?.stage!==2||!reached(s,q.spot.tier)||!visited(s,q.market.map))return false;
 if(q.prior){const prior=view(s.fishing).entries[q.prior];return prior?.status==='completed'&&(s.fishing.total>=5||reached(s,2));}
 return true;
}
function hasFish(s,id){
 return partyMembers(s).some(m=>integer(m.inventory?.[id],1));
}
function completeGoal(s,q,r){
 if(!r)return false;
 if(q.goal==='sample')return r.count>=q.count&&r.seen.includes(q.fish)&&hasFish(s,q.fish);
 if(q.goal==='weight')return r.best>=q.threshold;
 return r.count>=q.count;
}
export function requestsValid(s){
 const f=s.fishing,r=f?.requests;if(r===undefined)return true;
 if(f.stage!==2||!r||r.version!==1||!r.entries||typeof r.entries!=='object'||Array.isArray(r.entries)||!r.facts||
    !integer(r.facts.night,0,f.total)||!integer(r.facts.golden,0,f.total*100))return false;
 for(const [id,e] of Object.entries(r.entries)){
  const q=FISHING_REQUESTS[id];if(!q||!reached(s,q.spot.tier)||!e||!['active','completed'].includes(e.status)||
   !integer(e.count,0,f.total)||!integer(e.best,0,Math.max(...q.spot.pool.map(k=>FISH_SPECIES[k].max)))||
   !Array.isArray(e.seen)||new Set(e.seen).size!==e.seen.length||e.seen.some(k=>!q.spot.pool.includes(k)||!f.records[k])||
   (e.count===0&&(e.best!==0||e.seen.length!==0))||(e.count>0&&(!e.best||!e.seen.length||e.seen.length>e.count)))return false;
  if(q.prior&&r.entries[q.prior]?.status!=='completed')return false;
  if(e.status==='completed'&&(q.goal==='sample'?e.count<q.count||!e.seen.includes(q.fish):q.goal==='weight'?e.best<q.threshold:e.count<q.count))return false;
 }
 return true;
}
function recordBook(s){return s.fishing.requests??=requestDefault();}
function acceptedNotice(s,q,e){return q.goal==='sample'?'Catch a new '+q.fish+' at '+q.spot.name+' and save one for the stall.':q.goal==='weight'?'Land a new fish weighing at least '+label(q.threshold)+' at '+q.spot.name+'.':'Catch '+Math.max(0,q.count-e.count)+' more local '+(q.count-e.count===1?'fish':'fish')+' at '+q.spot.name+'.';}
function objective(s,q,e){
 if(!e)return 'Visit '+q.market.name+' to hear the local request.';
 if(e.status==='completed')return 'The stallkeeper recorded your help in their local log.';
 if(completeGoal(s,q,e))return 'Return to '+q.market.name+' to finish the request.';
 if(q.goal==='sample'&&e.seen.includes(q.fish))return 'Bring one '+q.fish+' to '+q.market.name+'. If you sold it, catch another at '+q.spot.name+'.';
 return acceptedNotice(s,q,e);
}
const reward=q=>q.qty+' × '+q.bait+' and the town’s thanks';
function notify(s,msg){s.fishing.last=msg;s.event=msg;}
export function requestAction(s,op,id){
 const f=s.fishing,q=FISHING_REQUESTS[id];if(!q||!f||!requestsValid(s)||s.menu!=='fishMarket'||s.fishingContact!==q.marketId||f.session||s.dialog||s.battle||s.victoryReceipt||!near(s,q.market))return false;
 const e=state(s,q);
 if(op==='requestAccept'){
  if(e||!open(s,q))return false;
  recordBook(s).entries[q.id]={status:'active',count:0,best:0,seen:[]};
  notify(s,'Request accepted · '+q.title+'.');return true;
 }
 if(op==='requestTurnIn'){
  if(e?.status!=='active'||!completeGoal(s,q,e))return false;
  const b=memberInventory(s,'cael')||s.inventory,stock=b[q.bait]||0;
  if(!b||!integer(stock,0,10000000-q.qty))return false;
  if(q.goal==='sample'){
   const m=partyMembers(s).find(m=>integer(m.inventory?.[q.fish],1));if(!m)return false;
   const bag=memberInventory(s,m.id);if(!bag||!integer(bag[q.fish],1))return false;
   takeFishWeights(s,m.id,q.fish);if(--bag[q.fish]===0)delete bag[q.fish];
  }
  b[q.bait]=stock+q.qty;e.status='completed';notify(s,'Request complete · '+q.title+' · '+reward(q)+'.');return true;
 }
 return false;
}
// Called only once from the successful landing branch, after f.records/total update.
// Legacy records already establish species counts and best weights; only new
// raw facts whose actual session fields are supplied here are credited.
export function recordRequestCatch(s,t){
 const f=s.fishing;if(!f||f.stage!==2||!t||!FISH_SPOTS[t.spot]?.pool.includes(t.fish))return [];
 const r=recordBook(s);
 for(const [id,e] of Object.entries(r.entries)){
  const q=FISHING_REQUESTS[id];
  if(e.status!=='active'||q.spotId!==t.spot)continue;
  e.count++;e.best=Math.max(e.best,t.grams);if(!e.seen.includes(t.fish))e.seen.push(t.fish);
 }
 if(t.challenge?.night===true)r.facts.night++;
 if(integer(t.challenge?.perfects,0,100))r.facts.golden+=t.challenge.perfects;
 return [];
}
export function requestsJournal(s){
 return catalogue.filter(q=>state(s,q)||open(s,q)).map(q=>{
  const e=state(s,q),ready=completeGoal(s,q,e),status=e?.status||'available';
  return {id:q.id,title:q.title,status,objective:objective(s,q,e),where:!e||ready||e.status==='completed'?q.market.name:q.spot.name,step:status==='completed'?2:ready?2:e?1:0,total:2,reward:reward(q)};
 });
}
export function requestsTargets(s,id){
 const q=FISHING_REQUESTS[id],e=q&&state(s,q);if(!q||e?.status==='completed'||!e&&!open(s,q))return [];
 return !e||completeGoal(s,q,e)?[{map:q.market.map,id:q.marketId}]:[{map:q.spot.map,id:q.spotId}];
}
function progress(q,e){if(!e)return '';return q.goal==='sample'?(e.seen.includes(q.fish)?'✓ New '+q.fish+' landed':'0 / 1 new '+q.fish):q.goal==='weight'?(e.best?label(e.best):'No new weight')+' / '+label(q.threshold):Math.min(e.count,q.count)+' / '+q.count+' new catches';}
const button=(op,id,text,disabled=false)=>'<button type="button" class="fishBtn" data-fish="'+op+'" data-fish-id="'+escape(id)+'" '+(disabled?'disabled':'')+'>'+escape(text)+'</button>';
export function fishingRequestPanel(s){
 const rows=catalogue.filter(q=>q.marketId===s.fishingContact&&(state(s,q)||open(s,q)));
 return '<h3>Local requests</h3><p class="fishTip">Optional favours from the fishing community. New ones appear as you travel and fish. Only fish landed after acceptance count toward new catch goals.</p>'+
 (rows.length?rows.map(q=>{
  const e=state(s,q),completed=e?.status==='completed',ready=completeGoal(s,q,e);
  return '<article class="tackleCard" style="display:block"><div class="tackleInfo"><small>'+(!e?'AVAILABLE':completed?'COMPLETED':ready?'READY TO HAND IN':'IN PROGRESS')+'</small><b>'+escape(q.title)+'</b><p>'+escape(q.story)+'</p><small>'+escape(objective(s,q,e))+'</small>'+
    (e&&!completed?'<span class="tackleStock">'+escape(progress(q,e))+'</span>':'')+'<small>Reward: '+escape(reward(q))+'</small></div>'+
    (!e?button('requestAccept',q.id,'Accept request'):completed?'<span class="tackleStock">✓ Remembered</span>':button('requestTurnIn',q.id,ready?'Hand in request':'Keep fishing',!ready))+'</article>';
 }).join(''):'<p class="fishTip">No new requests here yet. Try another fishing town or return after progressing.</p>');
}
// Derived from recorded facts, so old legitimate catches are recognised but no
// historical night/precision credit is fabricated. These are honours only.
export function requestMilestones(s){
 const f=s.fishing||{},r=view(f),entries=Object.entries(f.records||{}),rare=entries.filter(([id])=>['Rare','Legendary'].includes(FISH_SPECIES[id]?.rarity)).reduce((n,[,x])=>n+x.count,0),best=entries.reduce((n,[,x])=>Math.max(n,x.best),0),done=Object.values(r.entries).filter(e=>e.status==='completed').length;
 const items=[
  ['A well-used reel',f.total||0,25,'Total catches'],['River regular',f.total||0,50,'Total catches'],['A hundred stories',f.total||0,100,'Total catches'],['Lifelong angler',f.total||0,250,'Total catches'],
  ['Curator’s eye',rare,5,'Rare or legendary catches'],['Treasure of the waters',rare,15,'Rare or legendary catches'],['Rarity researcher',rare,40,'Rare or legendary catches'],
  ['Five kilogram club',best,5000,'Largest fish'],['Ten kilogram club',best,10000,'Largest fish'],
  ['A friend of the stalls',done,3,'Local requests finished'],['Trusted across the rivers',done,7,'Local requests finished'],['The travelling angler',done,15,'Local requests finished'],
  ['Moonlit patience',r.facts.night,5,'New night catches'],['Under a silver sky',r.facts.night,15,'New night catches']
 ];
 if(r.facts.golden>0)items.push(['A golden touch',r.facts.golden,10,'New golden windows'],['Master of the reel',r.facts.golden,50,'New golden windows']);
 const max=Math.max(...Object.values(FISH_SPECIES).map(x=>x.max));
 for(const k of [25000,50000,100000])if(max>=k)items.push([k/1000+' kilogram club',best,k,'Largest fish']);
 return items.map(([title,value,target,detail])=>({title,value,target,detail,earned:value>=target}));
}
export function requestMilestonesHTML(s){
 return '<h3>Long-term honours</h3><div class="fishAchievements">'+requestMilestones(s).map(m=>'<span class="'+(m.earned?'earned':'')+'">'+(m.earned?'✓ ':'◇ ')+escape(m.title)+'<small style="display:block">'+escape(m.detail)+' · '+(m.detail==='Largest fish'?label(Math.min(m.value,m.target))+' / '+label(m.target):Math.min(m.value,m.target)+' / '+m.target)+'</small></span>').join('')+'</div>';
}
