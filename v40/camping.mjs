import {sleepClimate,climateView,canSleep,sleepWaitText,sleepWindow} from './campaign-climate.mjs';
import {syncClimatePhase} from './world-phase.mjs';
import {refugeCampReady} from './expedition-refuge.mjs';
import {CAMP_RECIPES,campMeal,campMealValid} from './camp-effects.mjs';
import {memberInventory,partyMembers} from './party.mjs';
export {CAMP_RECIPES,campMeal};
const spec=(map,chapter,x,y,name,forage,companion,title,lines,answer)=>({id:'camp-'+map,map,chapter,x,y,name,forage,companion,title,lines,answer});
export const CAMPS=Object.freeze([
 spec('greenway',3,13,15,'Ferry Meadow Camp','Riverleaf','taran','Three cups by the water',
 ['My first crossing was in a boat smaller than this clearing. I kept a cup tied to the stern so the river wouldn’t take it.',
 'Now I carry three. A ferryman ought to count the people with him, not just the passengers he started with.'], 'Then we make sure all three cups come back.'),
 spec('highlandRoad',4,36,29,'Mica Ridge Camp','Emberberry','iona','Room for a mistake',
 ['When I studied at the Archive, a blot of ink could cost a whole page. I learnt to hide every mistake before anyone saw it.',
 'Out here I can cross out a wrong turn and try a different path. I think I have missed that freedom.'], 'A map is only useful if we can change it. We will leave a little room for mistakes.'),
 spec('coastRoad',5,37,12,'Whitecliff Camp','Lantern turnip','taran','The knot that holds',
 ['Salt weakens a rope from the inside. A good knot matters, but someone still has to notice when the fibres fray.',
 'I used to be proud of hauling the heaviest loads alone. I would rather share the weight now.'], 'You have both carried me far enough. I will take the next watch.'),
 spec('solaceRoad',6,15,22,'Estuary Lantern Camp','Riverleaf','iona','A borrowed lantern',
 ['I borrowed this lantern as an apprentice and polished it every night. No one ever asked for it back.',
 'I used to think I was an archive keeper first and a person second. Perhaps a lantern is meant to be carried, not kept in a cabinet.'], 'It has kept more than one of our roads lit. That is a good use for it.'),
 spec('dawnRoad',7,51,8,'Reedlight Shore Camp','Emberberry','taran','An uncharted morning',
 ['I still check the tide before I sleep, even this far from my boat. The world can change while you have your eyes closed.',
 'Tomorrow I would like to wake up somewhere just because I chose to go there. Not because someone needed taking across.'], 'When we have a day to ourselves, we will draw that route together.'),
 spec('expeditionRefuge',7,10,15,'Expedition refuge camp',null,'iona','A place for our notes',['I spent so long keeping ledgers behind closed doors. These sheets are for anyone who comes through the yard.','It feels strange to think of a resting place as ours.'],'We can leave room for every traveller.')
]);
const lookup=Object.fromEntries(CAMPS.map(c=>[c.id,c])),activeNames={taran:'Taran',iona:'Iona'};
const ids=['','-kettle','-bedroll','-forage'];
const target=(c,suffix)=>suffix===''?{x:c.x,y:c.y}:suffix==='-kettle'?{x:c.x+1,y:c.y}:suffix==='-bedroll'?{x:c.x,y:c.y+1}:{x:c.x-2,y:c.y+2};
const close=(s,c,suffix)=>s.map===c.map&&Math.abs(s.hero.x-target(c,suffix).x)+Math.abs(s.hero.y-target(c,suffix).y)<=1;
const context=s=>!s.battle&&!s.dialog&&!s.victoryReceipt;
const available=(s,c)=>c.map==='expeditionRefuge'?refugeCampReady(s):s.story?.['chapter'+(c.chapter-1)]?.complete===true;
const fresh=()=>({version:1,unlocked:false,discovered:[],foraged:[],memories:[],meal:null});
const knownArray=a=>Array.isArray(a)&&a.length<=CAMPS.length&&a.every(k=>typeof k==='string'&&Object.hasOwn(lookup,k))&&new Set(a).size===a.length;
export function campValid(s){const c=s.camping;if(c===undefined)return true;return !!c&&c.version===1&&typeof c.unlocked==='boolean'&&knownArray(c.discovered)&&knownArray(c.foraged)&&knownArray(c.memories)&&c.foraged.every(k=>lookup[k]?.forage&&c.discovered.includes(k))&&c.memories.every(k=>c.discovered.includes(k))&&campMealValid(c.meal)&&(!c.unlocked?(!c.foraged.length&&!c.memories.length&&!c.meal):true);}
export const campView=s=>campValid(s)?s.camping||fresh():null;
export const campHere=s=>CAMPS.find(c=>available(s,c)&&ids.some(i=>close(s,c,i)))||null;
const lootCount=(b,i)=>Number.isSafeInteger(b?.[i])&&b[i]>0?b[i]:0;
const discover=(s,c)=>{const a=s.camping??=fresh();if(!a.discovered.includes(c.id))a.discovered.push(c.id);return a;};
export function installCamps(maps){
 for(const c of CAMPS){const m=maps[c.map];if(!m)continue;
 for(const [suffix,kind,label] of [['','campFire',c.name+' · Fire'],['-kettle','campKettle','Camp kettle'],['-bedroll','campBedroll','Bedroll · Companion stories'],['-forage','campForage','Wild '+c.forage]]){
  if(suffix==="-forage"&&!c.forage)continue;const id=c.id+suffix,p=target(c,suffix);if(m.inspect.some(i=>i.id===id))continue;
  m.objects.push({...p,w:1,h:1,kind,campId:c.id,variant:suffix==='-forage'?c.forage:null});
  m.inspect.push({...p,id,label});
 }
 if(!m.objects.some(o=>o.kind==='campGround'&&o.campDecoration===c.id))m.objects.push({x:c.x-1,y:c.y-1,w:3,h:3,kind:'campGround',passable:true,campDecoration:c.id,variant:c.chapter});
 }
}
export function campInteract(s,id){
 const c=CAMPS.find(c=>ids.some(i=>c.id+i===id));if(!c)return null;
 const suffix=id.slice(c.id.length);if(suffix==="-forage"&&!c.forage)return false;if(!context(s)||s.menu||!close(s,c,suffix)||!campValid(s))return false;
 if(!available(s,c)){s.event='An old camp. There is still work to do before we take this road.';return true;}
 const state=discover(s,c);
 if(suffix==='-forage'){
  if(!state.unlocked){s.event='Learn trail cooking at the nearby camp before gathering the wild produce.';return true;}
  if(state.foraged.includes(c.id)){s.event='This patch has already been gathered. Leave its roots to grow.';return true;}
  const bag=memberInventory(s,'cael');if(!bag||!Number.isSafeInteger(lootCount(bag,c.forage)+1))return false;
  bag[c.forage]=lootCount(bag,c.forage)+1;state.foraged.push(c.id);s.event='Gathered one '+c.forage+' into Cael’s bag. The roots are left untouched.';return true;
 }
 s.menu='camp';s.event=c.name;return true;
}
function pantry(s){return partyMembers(s).map(p=>({id:p.id,bag:memberInventory(s,p.id)}));}
export function campStock(s){const a=pantry(s),out={};for(const r of Object.values(CAMP_RECIPES))for(const id of Object.keys(r.needs))out[id]=a.reduce((n,m)=>n+lootCount(m.bag,id),0);return out;}
export function campRecipeStatus(s,id,c=campHere(s)){
 if(!Object.hasOwn(CAMP_RECIPES,id)||!c||!campView(s)?.unlocked)return {ok:false,reason:'Learn trail cooking first.'};
 const r=CAMP_RECIPES[id],stock=campStock(s);
 if(Object.entries(r.needs).some(([i,n])=>stock[i]<n))return {ok:false,reason:'Missing ingredients.'};
 if(r.battles&&(campMeal(s)||s.futureField?.meal))return {ok:false,reason:'An existing meal still has battles remaining.'};
 if(r.heal&&!partyMembers(s).some(m=>m.hp>0&&m.hp<m.maxHp))return {ok:false,reason:'No conscious companion needs healing.'};
 return {ok:true,reason:''};
}
// Validate all inputs before consuming any. Use real, shared bags in fixed order.
function consume(s,needs){const bags=pantry(s),debits=[];for(const [item,n] of Object.entries(needs)){let left=n;for(const {bag} of bags){const owned=lootCount(bag,item),take=Math.min(left,owned);if(take)debits.push({bag,item,take});left-=take;if(!left)break;}if(left)return false;}
 for(const {bag,item,take} of debits){const remaining=bag[item]-take;if(remaining)bag[item]=remaining;else delete bag[item];}return true;}
export function campAction(s,op,id){
 const c=campHere(s);if(s.menu!=='camp'||!context(s)||!campValid(s)||!c||!ids.slice(0,3).some(i=>close(s,c,i)))return false;
 const a=s.camping;if(!a?.discovered.includes(c.id))return false;
 if(op==='sleep'){if(!canSleep(s)){s.event=sleepWaitText(s);return false;}if(climateView(s).awake<360){s.event='The crew is well rested; keep exploring for a while.';return false;}const window=sleepWindow(s);if(!sleepClimate(s))return false;syncClimatePhase(s);s.event='Slept 8 hours · '+window.from+' → '+window.to+'. Fatigue cleared; no health or crop growth from camp sleep.';s.menu=null;return true;}
 if(op==='learn'&&!a.unlocked){a.unlocked=true;s.event='Trailcraft learned. Cook at any discovered camp; meals need ingredients.';return true;}
 if(!a.unlocked)return false;
 if(op==='cook'&&campRecipeStatus(s,id,c).ok){
  const r=CAMP_RECIPES[id];if(!consume(s,r.needs))return false;
  if(r.heal){let total=0;for(const m of partyMembers(s))if(m.hp>0&&m.hp<m.maxHp){const heal=Math.min(r.heal,m.maxHp-m.hp);if(m.id==='cael')s.hero.hp+=heal;else s.members[m.id].hp+=heal;total+=heal;}s.event=r.name+' restored '+total+' HP across the party.';}
  else{a.meal={id,remaining:r.battles};s.event=r.name+' prepared for '+r.battles+' encounter'+(r.battles===1?'':'s')+'.';}
  return true;
 }
 if(op==='story'&&!a.memories.includes(c.id)&&s.party?.includes(activeNames[c.companion])){s.menu=null;s.dialog={id:c.id+'-memory',line:0};s.event=c.title;return true;}
 return false;
}
export const CAMP_DIALOGS=Object.fromEntries(CAMPS.flatMap(c=>[
 [c.id+'-memory',{speaker:activeNames[c.companion],portrait:c.companion,lines:c.lines,end:'camp-memory-followup',campId:c.id}],
 [c.id+'-memory-answer',{speaker:'Cael',portrait:'cael',lines:[c.answer],end:'camp-memory-complete',campId:c.id}]
]));
export function campFinishDialogue(s,d,choice,id){
 if(!['camp-memory-followup','camp-memory-complete'].includes(d?.end))return false;
 const c=lookup[d.campId],a=s.camping;if(!c||!a?.unlocked||!a.discovered.includes(c.id)||!available(s,c)||!ids.slice(0,3).some(i=>close(s,c,i))||!s.party?.includes(activeNames[c.companion]))return true;
 if(d.end==='camp-memory-followup'){s.dialog={id:c.id+'-memory-answer',line:0};s.event=c.title;return true;}
 if(!a.memories.includes(c.id)){a.memories.push(c.id);s.event='Camp memory recorded · '+c.title;}return true;
}
export function campJournal(s){const a=campView(s);if(!a?.discovered.length)return [];
 return [{id:'camp-trailcraft',title:'A place at the fire',status:a.unlocked?'completed':'active',objective:a.unlocked?'Trailcraft learned. Camps are optional; use real ingredients for temporary meals.':'At a campsite, choose Learn trailcraft to cook on the road.',where:CAMPS.find(c=>c.id===a.discovered[0])?.name||'Camp',step:a.unlocked?1:0,total:1,reward:'Camp cooking and companion memories'}];}
export function campTargets(s,qid){if(qid!=='camp-trailcraft')return [];const a=campView(s),c=CAMPS.find(c=>c.id===a?.discovered[0]);return c?[{map:c.map,id:c.id}]:[];}
