// Hollow Meridian: opt-in side quests. Standalone; no main-story or renderer imports.
import {livingContact} from "./living-social.mjs";
// Integrate through createSideQuestEngine({maps,awardXP,finishLegacySera}).
export const SIDE_SCHEMA=1;
const contact=(map,id)=>({map,id});
const branch=(id,label,flag)=>({id,label,flag});
const beat=(who,title,body,options=null)=>({who,title,body,options});
const TOWN={storyAtLeast:2};
const RIVER={storyAtLeast:6,riverArrived:true};
export const QUESTS=[
{id:'empty-perch',title:'The Empty Perch',region:'Lantern Quarter',unlock:TOWN,
 offer:{who:contact('town','lark'),body:'There are eight birds on the fountain and an empty perch. I used to know what lived there. Will you look with me?'},
 steps:[
 beat(contact('town','fountain'),'Examine the empty perch','Eight brass birds ring the fountain. The last perch has a worn base rather than a clean break. Someone has stood here often.'),
 beat(contact('town','oren'),'Ask Oren about the birds','Oren: My old delivery list says Nine Perches. The Council reset the clocks, but the old signbooks do not change overnight. Lark deserves to know.'),
 beat(contact('town','lark'),'Tell Lark what you learned','Lark: I knew there was a ninth. It feels good to hear somebody else say it. Shall we tell the neighbours, or remember it together?',[
 branch('share','Tell the neighbours','larkShared'),branch('private','Keep the memory together','larkPrivate')])
 ],reward:{memo:'A remembered ninth perch; Lark’s trust.',items:[],gold:0,xp:0},
 completedText:{larkShared:'Lark has begun telling the neighbours about the ninth bird.',larkPrivate:'Lark keeps the ninth perch as a private memory you share.'}},
{id:'place-at-table',title:'A Place at the Table',region:'Lantern Quarter',unlock:TOWN,
 offer:{who:contact('bakery','milo'),body:'The western road is flooded. Some ferry workers have nowhere to eat when they arrive. Ask Nessa whether she can set a place aside; I can provide the bread.'},
 steps:[
 beat(contact('inn','nessa'),'Arrange a corner of the Lantern Inn','Nessa: I can reserve our small table for people delayed by the river. Tell Milo I will put the kettle on.'),
 beat(contact('bakery','milo'),'Confirm the arrangement with Milo','Milo: Then the bread is on me. Here is a bun for your trouble; keep it for the journey.',[
 branch('confirm','Confirm the shared meal','lanternMealPromise')])
 ],reward:{memo:'1 Honey bun and a community promise.',items:[{id:'Honey bun',qty:1}],gold:0,xp:0},
 completedText:{lanternMealPromise:'Milo and Nessa keep a corner table for river travellers.'}},
{id:'name-in-reeds',title:'A Name in the Reeds',region:'Brackenford',unlock:RIVER,legacy:'sera-letter',
 offer:{who:contact('floodVillage','sera'),body:'An old porter dropped my father’s satchel near the wreck. There was a letter inside it. I remember writing it, but not his face. Could you bring it back?'},
 // Discovering the real satchel is owned by the existing world interaction and grants a real letter.
 steps:[
 {...beat(contact('reedMarsh','satchel'),'Inspect the red-tied satchel','Search the eastern bank beside the marsh bridge.'),fact:'letterFound',external:true},
 {...beat(contact('floodVillage','sera'),'Return Sera’s letter','Sera: That red seal… I tied it myself. His name was Halden. Only the name, but it is a start. Take this reedwoven band.',[branch('return','Return the letter','seraRemembered')]),fact:'letterInInventory'}
 ],reward:{memo:'Reedwoven band, 4 crowns, 3 XP (existing one-time Sera reward).',legacy:true},
 completedText:{seraRemembered:'Sera wrote Halden’s name on her door.'}},
{id:'names-beneath-stones',title:'Names Beneath the Stones',region:'Brackenford',unlock:{...RIVER,complete:['name-in-reeds']},
 offer:{who:contact('floodVillage','nim'),body:'Sera wrote her father’s name down! Elen says there was a village beneath our well. Maybe the pump plans remember the older names. Will you find out?'},
 steps:[
 beat(contact('pumpHouse','pumpPlans'),'Inspect the old pump schematic','The worn plan marks Brackenford in a script older than Meridian. Beside the scratched-out station are initials that look like a family mark.'),
 beat(contact('pumpHouse','bram'),'Ask Bram what the initials mean','Bram: Those marks were made by the families maintaining the pumps. If we record what we can, we can keep the knowledge alive. Some families may prefer privacy.'),
 beat(contact('floodVillage','nim'),'Return to Nim with the discovery','Nim: We found a little piece of a place that nobody remembers! How should I keep the names?',[
 branch('notice','Record the names publicly, with permission','riverRecordPublic'),branch('family','Keep a private family record','riverRecordPrivate')])
 ],reward:{memo:'2 XP and a remembered local history.',items:[],gold:0,xp:2},
 completedText:{riverRecordPublic:'Nim plans a record on the flood notice, only with families’ permission.',riverRecordPrivate:'Nim will ask the families to keep their own copies.'}},
{id:'promise-across-river',title:'A Promise Across the River',region:'Brackenford',unlock:{...RIVER,complete:['names-beneath-stones']},
 offer:{who:contact('floodVillage','rennStreet'),body:'The flood has interrupted every order. Help Elen decide who needs supplies first; I will reserve what the village can provide.'},
 steps:[
 beat(contact('floodVillage','elen'),'Ask Elen for the priority households','Elen: Before we do anything else, let us write down which households need food, warm bedding and help moving. A plan is useful even while the pumps are down.'),
 beat(contact('riverShop','renn'),'Agree a supply reservation with Renn','Renn: I can reserve a small order of grain and blankets. We cannot actually move it while the river route is unsafe. The village must come first.'),
 {...beat(contact('floodVillage','elen'),'Confirm the supply plan when the village is safe','Elen: The route is open. Now we can coordinate deliveries with the ferry workers.',[
 branch('priority','Prioritise the displaced families','supplyPriorityHomes'),branch('shared','Prioritise the communal pickup point','supplyPriorityShared')]),fact:'riverCompleted'}
 ],reward:{memo:'3 crowns for organising the order; an agreed supply plan (future community hook).',items:[],gold:3,xp:0},
 completedText:{supplyPriorityHomes:'Elen and Renn agree to prioritise displaced families.',supplyPriorityShared:'Elen and Renn agree to establish a communal pickup point.'}}
];
export const Q_BY_ID=Object.fromEntries(QUESTS.map(q=>[q.id,q]));
// Optional journal flags are narrative only; never used by world.getObjective, battle gates or portal guards.
let FLAG_VALUES=new Set(QUESTS.flatMap(q=>q.steps.flatMap(b=>b.options||[]).map(x=>x.flag)));
export function registerLivingQuests(qs){for(const q of qs){if(Q_BY_ID[q.id])continue;QUESTS.push(q);Q_BY_ID[q.id]=q;for(const b of q.steps)for(const o of b.options||[])FLAG_VALUES.add(o.flag);}}
const clone=s=>JSON.parse(JSON.stringify(s));
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const validRecord=x=>x&&typeof x==='object'&&!Array.isArray(x);
const blank=()=>({schema:SIDE_SCHEMA,records:{},receipts:{},flags:{}});
const river=s=>s?.story?.river||{};
const say=(q,b)=>({questId:q.id,title:q.title,objective:b.title,speaker:b.who.id,body:b.body});
function eventFlags(q,option){return option?.flag&&FLAG_VALUES.has(option.flag)?option.flag:null;}
function entryState(s,q){return s.sideQuests?.records[q.id]||{status:'unstarted',step:0};}
function requirements(s,req){
 if(!req)return true;
 if(req.chapterAtLeast!=null){let n=1;for(let i=1;i<15;i++)if(i===1?s.story?.river?.completed:s.story?.['chapter'+i]?.complete)n=i+1;if(n<req.chapterAtLeast)return false;}
 if(req.afterQuest){const a=s.sideQuests?.receipts?.[req.afterQuest];if(!a||!Number.isInteger(a.day)||(s.worldClimate?.day??1)<a.day+(req.daysAfter||0))return false;}
 if(req.storyAtLeast!=null&&!(s.story?.step>=req.storyAtLeast))return false;
 if(req.riverArrived&&!river(s).arrived)return false;
 if(req.complete&&!req.complete.every(id=>s.sideQuests?.records[id]?.status==='completed'))return false;
 return true;
}
function fact(s,id){
 if(!id)return true;
 if(id==='letterFound')return river(s).letterFound===true;
 if(id==='letterInInventory')return river(s).letterFound===true&&Number.isSafeInteger(s.inventory?.['Waterlogged letter'])&&s.inventory['Waterlogged letter']>0;
 if(id==='riverCompleted')return river(s).completed===true&&river(s).stage===8;
 return false;
}
export function validSideState(s){
 if(s.sideQuests==null)return true;
 const z=s.sideQuests;
 if(!validRecord(z)||z.schema!==SIDE_SCHEMA||!validRecord(z.records)||!validRecord(z.receipts)||!validRecord(z.flags))return false;
 for(const q of QUESTS){
  const r=z.records[q.id],receipt=z.receipts[q.id];
  if(!r){if(receipt)return false;continue;}
  if(!validRecord(r)||!['active','declined','completed'].includes(r.status)||!Number.isInteger(r.step)||r.step<0||r.step>q.steps.length)return false;
  if(r.status==='completed'){
   if(r.step!==q.steps.length||!receipt||!['side','legacy'].includes(receipt.source)||receipt.questId!==q.id)return false;
   if(q.legacy&&!river(s).letterReturned)return false;
   if(receipt.source==='legacy'&&!q.legacy)return false;
   if(r.choice!=null&&!q.steps.at(-1).options?.some(x=>x.id===r.choice))return false;
  }else if(receipt||r.step>=q.steps.length||(r.status==='declined'&&r.step!==0))return false;
 }
 for(const f of Object.keys(z.flags))if(FLAG_VALUES.has(f)&&z.flags[f]!==true)return false;
 return true;
}
export function syncSideState(s){
 // Preserve unknown fields and old state. Invalid/unknown schema is a blocker, never silently reset.
 if(!validSideState(s))return null;
 if(!s.sideQuests)s.sideQuests=blank();
 const z=s.sideQuests,q=Q_BY_ID['name-in-reeds'],r=river(s);
 // Canonical legacy evidence ONLY. An item alone or merely seeing the letter never pays.
 if(r.letterReturned===true&&z.records[q.id]?.status!=='completed'){
  z.records[q.id]={status:'completed',step:q.steps.length,choice:'return'};
  z.receipts[q.id]={questId:q.id,source:'legacy'};z.flags.seraRemembered=true;
 }else if(r.seraAsked===true&&!z.records[q.id]){
  z.records[q.id]={status:'active',step:r.letterFound?1:0};
 }
 const e=z.records[q.id];
 if(e?.status==='active'&&e.step===0&&r.letterFound===true)e.step=1;
 return z;
}
function complete(q,draft,option,services){
 const z=draft.sideQuests,rec=z.records[q.id],r=q.reward;
 if(rec.status!=='active'||z.receipts[q.id])return false;
 if(q.legacy){
  // Use the real already-guarded Riverlands handler; never issue its loot a second time.
  if(!fact(draft,'letterInInventory')||river(draft).letterReturned||typeof services.finishLegacySera!=='function')return false;
  if(!services.finishLegacySera(draft)||river(draft).letterReturned!==true)return false;
 }else{
  if(!Number.isSafeInteger(draft.hero?.gold)||draft.hero.gold<0||!validRecord(draft.inventory))return false;
  for(const item of r.items){
   let prior=own(draft.inventory,item.id)?draft.inventory[item.id]:0;
   if(!Number.isSafeInteger(prior)||prior<0||prior+item.qty>99)return false;
  }
  if(!Number.isSafeInteger(draft.hero.gold+r.gold))return false;
  if(r.xp>0&&typeof services.awardXP!=='function')return false;
  draft.hero.gold+=r.gold;
  for(const item of r.items)draft.inventory[item.id]=(draft.inventory[item.id]||0)+item.qty;
  if(r.xp>0)services.awardXP(draft,r.xp);
 }
 rec.status='completed';rec.step=q.steps.length;rec.choice=option.id;
 z.receipts[q.id]={questId:q.id,source:'side',day:draft.worldClimate?.day??1};const f=eventFlags(q,option);if(f)z.flags[f]=true;
 return true;
}
function contactMatches(who,map,id){return who?.map===map&&who.id===id;}
function inWorld(s,id,maps){
 if(s?.dialog||s?.battle||s?.menu||s?.victoryReceipt||!s.hero||!maps[s.map])return false;
 const p=livingContact(s,maps[s.map],id);
 return !!p&&Math.abs(s.hero.x-p.x)+Math.abs(s.hero.y-p.y)<=1;
}
function optionsFor(q,b,e,available){
 if(!available)return [{id:'close',label:'Not yet'}];
 if(!b)return [{id:'accept',label:e.status==='declined'?'Accept now':'Accept'},{id:'decline',label:'Not now'}];
 if(b.external)return [{id:'close',label:'Continue in the world'}];
 return [...(b.options?.map(({id,label})=>({id,label}))||[{id:'continue',label:'Continue'}]),{id:'close',label:'Leave for now'}];
}
function promptFor(s,q,id,maps){
 if(!requirements(s,q.unlock)||!inWorld(s,id,maps))return null;
 const e=entryState(s,q);
 if(e.status==='completed'){
  if(contactMatches(q.offer.who,s.map,id)){
   const flag=q.steps.at(-1).options?.find(x=>x.id===e.choice)?.flag;
   return {questId:q.id,title:q.title,objective:'Completed',speaker:id,body:q.completedText?.[flag]||'The promise is remembered.',mode:'completed',options:[{id:'close',label:'Close'}]};
  }
  return null;
 }
 if(e.status==='unstarted'||e.status==='declined'){
  if(!contactMatches(q.offer.who,s.map,id))return null;
  return {...say(q,{who:q.offer.who,title:'Optional side quest',body:q.offer.body}),mode:'offer',options:optionsFor(q,null,e,true)};
 }
 const b=q.steps[e.step];if(!contactMatches(b.who,s.map,id)){
  if(contactMatches(q.offer.who,s.map,id))return {questId:q.id,title:q.title,objective:b.title,speaker:id,body:'Your next optional objective: '+b.title+'.',mode:'reminder',options:[{id:'close',label:'Close'}]};
  return null;
 }
 const available=fact(s,b.fact);
 let body=b.body;
 if(q.id==='promise-across-river'&&e.step===2&&available){
  body+=' '+(river(s).sealChoice==='bridge'?'The low cottages’ families are at the school.':'The cottages are safe, but the old bridge needs care.');
  if(s.sideQuests.flags.lanternMealPromise)body+=' Milo and Nessa’s meal promise in Meridian gives the ferry workers another place to rest.';
 }
 if(!available&&b.fact==='riverCompleted')body='The reservation is in place. Wait until the river route is safe and Elen has reopened it; this side quest can be left for later.';
 if(!available&&b.fact==='letterInInventory')body='The real letter has not been recovered. Look for the red-tied satchel in Reed Marsh.';
 return {...say(q,{...b,body}),mode:b.external?'external':available?'step':'waiting',options:optionsFor(q,b,e,available)};
}
export function createSideQuestEngine(services){
 const {maps}=services||{};if(!maps)throw Error('Side quests require the canonical map catalogue.');
 // Validate authored IDs against the actual game map catalogue at integration time.
 for(const q of QUESTS)for(const w of [q.offer.who,...q.steps.map(x=>x.who)]){
  const m=maps[w.map];if(!m||![...m.npcs,...m.inspect].some(a=>a.id===w.id))throw Error('Missing canonical contact '+w.map+'/'+w.id);
 }
 function prompts(s,id){if(!syncSideState(s))return [];return QUESTS.map(q=>promptFor(s,q,id,maps)).filter(Boolean);}
 function journal(s){
  if(!syncSideState(s))return {invalid:true,optional:[]};
  return {optional:QUESTS.filter(q=>requirements(s,q.unlock)||['active','completed','declined'].includes(entryState(s,q).status)).map(q=>{
   const r=entryState(s,q);const b=q.steps[r.step];
   return {id:q.id,title:q.title,region:q.region,kind:'optional',status:r.status==='unstarted'?'available':r.status,step:r.step,total:q.steps.length,
    objective:r.status==='completed'?'Completed':r.status==='active'?b.title:'Meet '+actorName(maps,q.offer.who),where:r.status==='active'?maps[b.who.map].short:maps[q.offer.who.map].short,reward:q.reward.memo,
    waiting:r.status==='active'&&!!b.fact&&!fact(s,b.fact)};
  }),mainGate:false};
 }
 function choose(s,id,questId,choice){
  // Only a currently reachable contact can advance a real prerequisite. UI cannot directly grant rewards.
  const p=prompts(s,id).find(x=>x.questId===questId),q=Q_BY_ID[questId];
  if(!p||!q||!p.options.some(x=>x.id===choice))return {ok:false,reason:'invalid-or-unreachable'};
  if(choice==='close')return {ok:true,changed:false,kind:'closed'};
  const draft=clone(s),z=draft.sideQuests,e=entryState(draft,q);
  if(p.mode==='offer'){
   if(choice==='decline'){z.records[q.id]={status:'declined',step:0};}
   else if(choice==='accept'){
    z.records[q.id]={status:'active',step:0};
    if(q.legacy){
     // Arrival is canonical evidence; do not invent entry into Riverlands.
     if(!draft.story.river?.arrived)return {ok:false,reason:'legacy-not-arrived'};
     draft.story.river.seraAsked=true;syncSideState(draft);
    }
   }else return {ok:false,reason:'invalid-choice'};
  }else if(p.mode==='step'){
   const b=q.steps[e.step];if(!fact(draft,b.fact))return {ok:false,reason:'prerequisite'};
   if(e.step===q.steps.length-1){
    const option=b.options?.find(x=>x.id===choice);
    if(!option)return {ok:false,reason:'invalid-final-choice'};
    try{if(!complete(q,draft,option,services))return {ok:false,reason:'reward-not-committed'};}catch{return {ok:false,reason:'reward-adapter-error'};}
   }else{
    if(b.options||choice!=='continue'||b.external)return {ok:false,reason:'invalid-step'};
    e.step++;
   }
  }else return {ok:false,reason:'not-actionable'};
  if(!validSideState(draft))return {ok:false,reason:'invalid-result'};
  // Write the same versioned, serializable snapshot as the game's ordinary state. No external currency.
  Object.assign(s,draft);
  const next=entryState(s,q);
  return {ok:true,changed:true,kind:next.status==='completed'?'completed':next.status==='declined'?'declined':p.mode==='offer'?'accepted':'advanced',questId:q.id,reward:next.status==='completed'?q.reward.memo:null};
 }
 // Use this in world.interact BEFORE default Sera branches, after main dialogue is completed.
 // If false: normal interaction remains available. If true: open an optional offer/return prompt from prompts(s,'sera').
 function ownsSeraConversation(s){
  if(s.map!=='floodVillage'||!requirements(s,RIVER)||!syncSideState(s))return false;
  return entryState(s,Q_BY_ID['name-in-reeds']).status!=='completed';
 }
 return {prompts,journal,choose,ownsSeraConversation,sync:syncSideState};
}
function actorName(maps,w){const m=maps[w.map];return [...m.npcs,...m.inspect].find(x=>x.id===w.id)?.name||w.id;}

