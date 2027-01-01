import {cabinetValid,recordCabinetCompletion} from './fishing-cabinet.mjs';
import {requestsValid,requestsJournal,requestsTargets,requestAction,recordRequestCatch} from './fishing-requests.mjs';
import {FISH_SPECIES,RODS,BAITS,FISH_SPOTS,FISH_MARKETS,FISH_COOKED,ACHIEVEMENTS} from './fishing-data.mjs';
import {memberInventory,partyMembers} from './party.mjs';
import {fishWeightValid,addFishWeights,takeFishWeights,heaviestOwnedFish,weightSaleBonus} from './fishing-weight.mjs';
const int=(v,min=0,max=1e7)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const range=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
const own=(obj,key)=>typeof key==='string'&&Object.hasOwn(obj,key);
const near=(s,p)=>s.map===p.map&&Math.abs(s.hero.x-p.x)+Math.abs(s.hero.y-p.y)<=1;
const reached=(s,tier)=>tier===1?s.story.river?.stage>=2:s.story['chapter'+tier]?.stage>=1;
const fresh=()=>({version:1,stage:0,seed:0x9e3779b9,serial:0,total:0,records:{},achievements:{},rod:'Reed fishing rod',bait:'Bank worms',lane:1,assist:false,last:'Speak to Bess in Brackenford.',session:null});
const bag=s=>memberInventory(s,'cael')||s.inventory;
const count=(b,k)=>int(b?.[k],1)?b[k]:0;
const add=(b,k,n)=>{const q=count(b,k)+n;if(q>0)b[k]=q;else delete b[k]};
const notify=(s,f,msg)=>{f.last=msg;s.event=msg};
function rng(f){let x=f.seed>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;f.seed=x>>>0||1;return f.seed/4294967296}
function context(s){if(s.dialog||s.battle||s.victoryReceipt||!['fishing','fishMarket'].includes(s.menu))return null;const id=s.fishingContact;const p=s.menu==='fishing'?FISH_SPOTS[id]:FISH_MARKETS[id];return p&&near(s,p)&&reached(s,p.tier)?p:null}
// Angler progression is separate from combat XP. Legacy records supply
// deterministic historical XP without altering inventories or catches.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rarityIndex=d=> /legend|mythic|super.?rare|exotic/i.test(d.rarity)?3:/rare/i.test(d.rarity)?2:/uncommon/i.test(d.rarity)?1:0;
const baseXP=d=>[15,22,30,45][rarityIndex(d)];
const historyXP=f=>Object.entries(f.records||{}).reduce((sum,[id,r])=>sum+(FISH_SPECIES[id]?baseXP(FISH_SPECIES[id])*r.count:0),0);
export const ANGLER_SKILLS=Object.freeze([
 {id:'steady',name:'Steady hand',desc:'Wider green zone: +2.5 points early; +1.5 later',group:'Handling'},
 {id:'endurance',name:'Patient reel',desc:'Extra time and faster alignment; later ranks add less',group:'Handling'},
 {id:'lurecraft',name:'Lurecraft',desc:'Shift common odds toward rare catches; regional rarity remains capped',group:'Discovery'},
 {id:'baitcare',name:'Bait keeper',desc:'15% per early rank; later ranks add 5% (max 45%)',group:'Discovery'},
 {id:'marketcraft',name:'Tackle trader',desc:'One crown off bait per rank, regional discount cap, minimum 1 C',group:'Trading'},
 {id:'fishtrade',name:'Fish merchant',desc:'Better sale value: +1 C per rank, capped by species value',group:'Trading'}
]);
const emptyRanks=()=>Object.fromEntries(ANGLER_SKILLS.map(k=>[k.id,0]));
const readAngler=f=>f.angler||{xp:historyXP(f),ranks:emptyRanks()};
const ensureAngler=f=>f.angler??={xp:historyXP(f),ranks:emptyRanks()};
const threshold=level=>(level-1)*15+(level-1)*(level-2)*3;
const levelFor=xp=>{let level=1;while(level<100&&xp>=threshold(level+1))level++;return level};
export function anglerRankCap(s){return s.story?.chapter80?.stage>=1?5:s.story?.chapter50?.stage>=1?4:s.story?.chapter20?.stage>=1?3:2}
const skillRank=rank=>Math.min(2,rank);
const lateRank=rank=>Math.max(0,rank-2);
export const baitConservation=s=>{const r=readAngler(fishingView(s)).ranks.baitcare;return .15*skillRank(r)+.05*lateRank(r)};
export function anglerView(s){const a=readAngler(fishingView(s)),level=levelFor(a.xp);return {...a,level,rankCap:anglerRankCap(s),points:level-1-Object.values(a.ranks).reduce((n,v)=>n+v,0),next:level===100?0:threshold(level+1)-a.xp}}
function anglerValid(f){const a=f.angler;if(a===undefined)return true;return !!a&&int(a.xp,historyXP(f),Math.max(historyXP(f),f.total*100))&&!!a.ranks&&Object.keys(a.ranks).length===ANGLER_SKILLS.length&&ANGLER_SKILLS.every(k=>int(a.ranks[k.id],0,5))&&Object.values(a.ranks).reduce((n,v)=>n+v,0)<=levelFor(a.xp)-1}
// An owned rod is a unique tackle item; wear tracks casts remaining in its
// current physical copy. Missing wear is a backward-compatible new/full rod.
export function rodCapacity(id){const d=RODS[id];if(!d)return 0;if(d.specialty)return 5;return id==='Reed fishing rod'?15:d.tier===1?25:d.tier===2?45:d.tier<=7?65:Math.min(225,70+Math.floor((d.tier-8)*1.7))}
export function rodDurability(s,id=fishingView(s).rod){const max=rodCapacity(id);return {max,remaining:max?Math.min(max,s.fishing?.rodWear?.[id]??max):0}}
export function rodReplacementCost(s,id){const d=RODS[id];return !d?0:d.tier===1?Math.min(2,Math.max(0,s.hero.gold)):d.price}
// V32 stored up to 25 remaining starter uses. Accept those saves and clamp
// the readout to 15; next legitimate cast/replacement persists the new amount.
// Zero stays zero, and other rod capacities are unchanged.
function rodWearValid(f){const w=f.rodWear;return w===undefined||!!w&&typeof w==='object'&&!Array.isArray(w)&&Object.entries(w).every(([id,v])=>own(RODS,id)&&int(v,0,id==='Reed fishing rod'?25:rodCapacity(id)))}
function setRodWear(f,id,remaining){f.rodWear??={};f.rodWear[id]=remaining}
export function baitCost(s,id){return BAITS[id]?Math.max(1,BAITS[id].price-Math.min(readAngler(fishingView(s)).ranks.marketcraft,Math.max(2,Math.ceil(BAITS[id].price*.55)))):0}
export function fishSaleValue(s,id,grams=null){return FISH_SPECIES[id]?FISH_SPECIES[id].sell+Math.min(readAngler(fishingView(s)).ranks.fishtrade,Math.max(2,Math.floor(FISH_SPECIES[id].sell*.15)))+weightSaleBonus(id,grams):0}
export function fishSaleQuote(s,id){const next=heaviestOwnedFish(s,id);return next?{...next,value:fishSaleValue(s,id,next.grams),bonus:weightSaleBonus(id,next.grams)}:null;}
export function fishBuyValue(s,id){return FISH_SPECIES[id]?Math.max(FISH_SPECIES[id].sell+2,fishSaleValue(s,id)+1):0}
const isNight=s=>s.worldPhase?.light==='night';
// Basic bait remains usable on every rod. Higher-grade bait requires
// matching rod tier; specialty lures require the exact specialty rod.
export function tackleCompatible(rod,bait){const r=RODS[rod],b=BAITS[bait];return !!r&&!!b&&(!b.requiredRod?b.tier<=r.tier:b.requiredRod===rod)}
export function specialtyMatch(rod,bait,spot){const r=RODS[rod],p=FISH_SPOTS[spot];return !!r?.specialty&&r.matchedBait===bait&&!!p&&p.tier>=r.tier-1&&p.tier<=r.tier+11}
export function tackleStatus(s,spot=s.fishingContact,rod=fishingView(s).rod,bait=fishingView(s).bait){const b=BAITS[bait];if(!tackleCompatible(rod,bait))return {ok:false,matched:false,reason:b?.requiredRod?'This lure requires '+b.requiredRod+'.':'This bait needs a stronger rod (tier '+(b?.tier??'?')+'). Choose compatible bait or upgrade your rod.'};const matched=specialtyMatch(rod,bait,spot);return {ok:true,matched,reason:matched?'Matched rare-hunting tackle · better control and rare odds.':RODS[rod]?.specialty&&b?.specialty?'Matched lure, but outside its regional specialty waters. No rare bonus here.':''}}
const phaseOK=(s,id)=>{const requirement=FISH_SPECIES[id]?.phase;if(!requirement||requirement==='any')return true;const q=String(requirement).toLowerCase(),night=isNight(s),low=s.worldPhase?.tide==='low';if(q.includes('night')&&q.includes('low'))return q.includes('or')?night||low:night&&low;if(q.includes('night'))return night;if(q.includes('low')||q.includes('ebb'))return low;return true};
export function anglerOdds(s,spot,bait,lane,rod){const f=fishingView(s),p=FISH_SPOTS[spot],baitId=bait||f.bait,rodId=rod||f.rod,b=BAITS[baitId];if(!p||!b||!tackleCompatible(rodId,baitId))return [0,0,0];const matched=specialtyMatch(rodId,baitId,spot);const ranks=readAngler(f).ranks,w=[...b.weights],bad=p.tier>7?Math.max(0,p.tier-b.tier-4):0,limit=rarityIndex(FISH_SPECIES[p.pool[2]])===3?(matched?18:14):(matched?35:26);
 const bonus=(lane??f.lane)===2?2:(lane??f.lane)===0?-1:0;
 let rare=Math.max(0,Math.min(limit,w[2]+bonus+(matched?15:0)+skillRank(ranks.lurecraft)*2+lateRank(ranks.lurecraft)+(isNight(s)?1:0)-Math.floor(bad/7)));
 let uncommon=Math.min(w[1],100-rare);
 if(!phaseOK(s,p.pool[2]))rare=0;if(!phaseOK(s,p.pool[1]))uncommon=0;
 return [100-uncommon-rare,uncommon,rare];
}
const LANES=[{width:.02,drift:-.012,drag:.03,time:-1},{width:0,drift:0,drag:0,time:0},{width:-.035,drift:.022,drag:-.025,time:3}];
function challengeProfile(t){const d=FISH_SPECIES[t.fish],p=FISH_SPOTS[t.spot],c=t.challenge,r=rarityIndex(d),lane=LANES[c.lane],rank=c.ranks,late=Math.max(0,p.tier-7)/93,gap=Math.max(0,p.tier-RODS[t.rod].tier-4);
 return {stages:Math.min(6,2+r+(late>.64&&r>=2?1:0)),hold:[.8,.95,1.10,1.18][r]+late*.22,
 deadline:Math.min(59,[20,25,34,43][r]+skillRank(rank.endurance)*3+lateRank(rank.endurance)+lane.time+late*5+(c.assist?4:0)),
 width:clamp(.14+RODS[t.rod].handling+[0,-.018,-.032,-.048][r]+.025*skillRank(rank.steady)+.015*lateRank(rank.steady)+lane.width-late*.14-Math.min(.12,gap*.003)+(c.assist?.045:0)+(specialtyMatch(t.rod,t.bait,t.spot)?.025:0),.105,.55),
 drift:Math.max(.005,[.018,.042,.065,.083][r]+lane.drift+late*.032),speed:[.12,.20,.30,.39][r]+late*.16,drag:lane.drag}
}
function ensureChallenge(s,f,t){if(!t.challenge){const ranks={...readAngler(f).ranks};t.challenge={lane:f.lane,ranks,assist:f.assist,night:isNight(s),stage:0,secure:0,center:.44,previous:.44,destination:.44,shift:1,transition:1,stageElapsed:0,perfects:0};if(t.phase==='reel'){// Resume a legacy paid cast without charging bait or granting a catch.
 const profile=challengeProfile(t);const completed=clamp((1-t.stamina)*profile.stages,0,profile.stages-.001);t.challenge.stage=Math.floor(completed);t.challenge.secure=(completed%1)*profile.hold;t.elapsed=Math.min(t.elapsed,profile.deadline-1);}}
 return t.challenge}
function challengeValid(t){const c=t.challenge;if(c===undefined)return true;if(!c||!int(c.lane,0,2)||typeof c.assist!=='boolean'||typeof c.night!=='boolean'||!c.ranks||Object.keys(c.ranks).length!==ANGLER_SKILLS.length||!ANGLER_SKILLS.every(k=>int(c.ranks[k.id],0,5)))return false;const p=challengeProfile(t);return int(c.stage,0,p.stages-1)&&range(c.secure,0,p.hold)&&[c.center,c.previous,c.destination,c.shift].every(x=>range(x,0,1))&&range(c.transition,0,60)&&range(c.stageElapsed,0,60)&&int(c.perfects,0,c.stage)}
function seValid(f,t){const d=FISH_SPECIES[t?.fish],p=FISH_SPOTS[t?.spot];return !!d&&!!p&&p.pool.includes(t.fish)&&own(RODS,t.rod)&&own(BAITS,t.bait)&&int(t.id,1)&&t.id===f.serial&&int(t.grams,d.min,d.max)&&['cast','bite','reel'].includes(t.phase)&&range(t.elapsed,0,60)&&range(t.tension,0,1)&&range(t.stamina,0,1)&&range(t.danger,0,2)&&challengeValid(t)}
export function fishingValid(s){const f=s.fishing;if(f===undefined)return true;if(!f||f.version!==1||!int(f.stage,0,2)||!int(f.seed,1,0xffffffff)||!int(f.serial)||!int(f.total)||!own(RODS,f.rod)||!own(BAITS,f.bait)||!int(f.lane,0,2)||typeof f.assist!=='boolean'||typeof f.last!=='string'||f.last.length>300||!f.records||Array.isArray(f.records)||!f.achievements||Array.isArray(f.achievements))return false;
 let sum=0;for(const [k,r] of Object.entries(f.records)){const d=FISH_SPECIES[k];if(!d||!r||!int(r.count,1)||!int(r.best,d.min,d.max))return false;sum+=r.count}
 return f.total===sum&&f.total<=f.serial&&anglerValid(f)&&rodWearValid(f)&&Object.entries(f.achievements).every(([k,v])=>own(ACHIEVEMENTS,k)&&v===true&&ACHIEVEMENTS[k].test(f))&&(f.session===null||seValid(f,f.session))&&cabinetValid(s)&&requestsValid(s)&&fishWeightValid(s);
}
export const fishingView=s=>s.fishing||fresh();
export const FISH_DIALOGS={
 fishOffer:{speaker:'Bess',portrait:'sera',lines:['The river still has a few quiet places. I keep a record of every species that comes through my stall.','Take my spare reed rod and a few worms. Try fishing the north bank of Reed Marsh, then bring word of your first catch.'],options:[{id:'accept',label:'Borrow a rod and learn'},{id:'later',label:'Maybe later'}]},
 fishFollow:{speaker:'Bess',portrait:'sera',lines:['A first catch is something to remember. I wrote its weight in your collection book. Keep the record even if you sell or cook the fish.','Other waters have different fish. I have a little extra bait for your next journey.']}
};
export function installFishingMaps(MAPS){
 for(const [id,d] of Object.entries(FISH_SPOTS)){const m=MAPS[d.map];m.inspect.push({id,x:d.x,y:d.y,label:d.name+' · Fish'});m.objects.push({x:d.x,y:d.y,w:1,h:1,kind:'fishStake',passable:true,dx:d.dx,dy:d.dy});}
 for(const [id,d] of Object.entries(FISH_MARKETS)){const m=MAPS[d.map];if(d.npc)m.npcs.push({id,x:d.x,y:d.y,name:'Bess',palette:'sera',patrol:[]});else m.inspect.push({id,x:d.x,y:d.y,label:d.name});
 if(!d.npc)m.objects.push({x:d.x,y:d.y,w:1,h:1,kind:'fishMarket',passable:true});}
}
export function fishingInteraction(s,id){
 const p=FISH_SPOTS[id]||FISH_MARKETS[id];if(!p)return null;
 if(s.dialog||s.menu||s.battle||s.victoryReceipt||!near(s,p)||!fishingValid(s))return false;
 if(!reached(s,p.tier)){s.event='Come back as the chapter opens.';return true}
 const f=s.fishing;
 if(id==='fish-bess'&&!f?.stage){s.dialog={id:'fishOffer',line:0};return true}
 if(id==='fish-bess'&&f?.stage===1&&f.total>=1){s.dialog={id:'fishFollow',line:0};return true}
 if(!f?.stage){s.event='Learn angling from Bess in Brackenford first.';return true}
 s.fishingContact=id;s.menu=FISH_SPOTS[id]?'fishing':'fishMarket';return true
}
export function fishingFinish(s,d,choice,id){
 if(id!=='fishOffer'&&id!=='fishFollow')return false;
 if(!near(s,FISH_MARKETS['fish-bess'])||!reached(s,1))return true;
 const f=s.fishing||fresh();
 if(id==='fishOffer'&&choice==='accept'&&f.stage===0){f.stage=1;f.seed=((Math.floor(Math.random()*4294967294)+1)>>>0)||1;add(bag(s),'Reed fishing rod',1);add(bag(s),'Bank worms',4);s.fishing=f;notify(s,f,'Borrowed a reed rod and four worms. Visit Reed Marsh.')}
 if(id==='fishFollow'&&f.stage===1&&f.total>0){f.stage=2;add(bag(s),'Bank worms',2);notify(s,f,'Fishing lesson complete · two worms and your collection book.')}
 return true;
}
function lessonJournal(s){const f=s.fishing;if(!f?.stage)return reached(s,1)&&(s.map==='floodVillage'||s.story?.visited?.includes('floodVillage'))?[{id:'fishing-lesson',title:'A quiet bank',status:'available',objective:'Meet Bess at Brackenford to learn fishing.',where:'Brackenford',step:0,total:2,reward:'Angling gear and collection records'}]:[];return [{id:'fishing-lesson',title:'A quiet bank',status:f.stage===2?'completed':'active',objective:f.stage===2?'Your collection book records '+f.total+' catches.':f.total?'Return to Bess to share your catch.':'Catch a fish at the north Reed Marsh bank.',where:f.total?'Brackenford':'Reed Marsh',step:f.stage===2?2:f.total?2:1,total:2,reward:'Angling gear and collection records'}]}
function lessonTargets(s,id){if(id!=='fishing-lesson'||s.fishing?.stage===2)return [];if(!s.fishing?.stage)return reached(s,1)?[{map:'floodVillage',id:'fish-bess'}]:[];return [s.fishing.total?{map:'floodVillage',id:'fish-bess'}:{map:'reedMarsh',id:'fish-reed'}]}
export function fishingJournal(s){return [...lessonJournal(s),...requestsJournal(s)]}
export function fishingTargets(s,id){return [...lessonTargets(s,id),...requestsTargets(s,id)]}
export function cancelFishing(s){const f=s.fishing;if(f?.session){f.session=null;notify(s,f,'Line reeled in. No spent bait returned.')}delete s.fishingContact;}
function lose(s,f,msg){f.session=null;notify(s,f,msg);return true}
function land(s,f,t){
 const d=FISH_SPECIES[t.fish],r=f.records[t.fish]||{count:0,best:0},best=t.grams>r.best,a=ensureAngler(f),priorLevel=levelFor(a.xp);
 const xp=Math.ceil((baseXP(d)+Math.floor(FISH_SPOTS[t.spot].tier/6))*(t.challenge?.night?1.1:1));a.xp+=xp;
 r.count++;r.best=Math.max(r.best,t.grams);f.records[t.fish]=r;f.total++;add(bag(s),t.fish,1);addFishWeights(s,'cael',t.fish,[[t.grams,1]]);recordRequestCatch(s,t);f.session=null;
 const earned=[];for(const [k,a] of Object.entries(ACHIEVEMENTS))if(!f.achievements[k]&&a.test(f)){f.achievements[k]=true;earned.push(a.title)}
 earned.push(...recordCabinetCompletion(s,t.spot).map(b=>b+' badge'));
 notify(s,f,'Caught '+t.fish+' · '+(t.grams/1000).toFixed(2)+' kg'+(best?' · Personal best!':'')+' · +'+xp+' angler XP'+(levelFor(a.xp)>priorLevel?' · Angler level '+levelFor(a.xp)+'!':'')+(earned.length?' · '+earned.join(', '):'')+'.');
 return true;
}
export function fishingBand(s){const f=fishingView(s),t=f.session;if(!t)return {low:.4,high:.6,goldLow:.47,goldHigh:.53,stage:0,stages:2,secure:0,hold:.8,left:20,shift:1};const c=t.challenge||{lane:f.lane,ranks:readAngler(f).ranks,assist:f.assist,stage:0,center:.44,secure:0,shift:1};const p=challengeProfile({...t,challenge:c});return {low:c.center-p.width/2,high:c.center+p.width/2,goldLow:c.center-p.width*.13,goldHigh:c.center+p.width*.13,stage:c.stage,stages:p.stages,secure:c.secure,hold:p.hold,left:Math.max(0,p.deadline-(t.phase==='reel'?t.elapsed:0)),shift:c.shift,width:p.width}}
export function fishingAction(s,op,{id,nonce}={}){
 const p=context(s);if(!p||!s.fishing?.stage||!fishingValid(s))return false;const f=s.fishing,b=bag(s),market=s.menu==='fishMarket';
 if(op==='cancel')return f.session?lose(s,f,'Line reeled in. No spent bait returned.'):false;
 if(op==='hook'){const t=f.session;if(!t||market||t.spot!==s.fishingContact||t.phase!=='bite'||Number(nonce)!==t.id)return false;ensureChallenge(s,f,t);t.phase='reel';t.elapsed=0;t.danger=0;t.tension=.43;notify(s,f,'Fish hooked! Hold to raise the marker; release to lower it. Secure each moving green window.');return true}
 if(f.session)return false;
 if(op==='requestAccept'||op==='requestTurnIn')return requestAction(s,op,id);
 if(op==='skill'){const a=ensureAngler(f);if(!ANGLER_SKILLS.some(k=>k.id===id)||a.ranks[id]>=anglerRankCap(s)||anglerView(s).points<1)return false;a.ranks[id]++;notify(s,f,'Learned '+ANGLER_SKILLS.find(k=>k.id===id).name+' · Rank '+a.ranks[id]);return true}
 if(op==='assist'){f.assist=!f.assist;return true}
 if(op==='lane'&&int(Number(id),0,2)){f.lane=Number(id);return true}
 if(op==='rod'&&own(RODS,id)&&count(b,id)){f.rod=id;return true}
 if(op==='bait'&&own(BAITS,id)&&count(b,id)&&tackleCompatible(f.rod,id)){f.bait=id;return true}
 if(op==='cast'&&!market){
  const life=rodDurability(s);if(!count(b,f.rod)||!count(b,f.bait)||!int(f.serial,0,9999999)||life.remaining<1||!tackleCompatible(f.rod,f.bait))return false;
  ensureAngler(f);const conservation=baitConservation(s),preserved=conservation>0&&rng(f)<conservation;
  if(!preserved)add(b,f.bait,-1);
  const weights=anglerOdds(s,s.fishingContact,f.bait,f.lane);
  const r=rng(f)*100,i=r<weights[0]?0:r<weights[0]+weights[1]?1:2,fish=p.pool[i],d=FISH_SPECIES[fish];
  const grams=Math.round(d.min+(d.max-d.min)*rng(f)**1.4);
  setRodWear(f,f.rod,life.remaining-1);f.serial++;f.session={id:f.serial,spot:s.fishingContact,fish,grams,rod:f.rod,bait:f.bait,phase:'cast',elapsed:0,tension:.38,stamina:1,danger:0};ensureChallenge(s,f,f.session);notify(s,f,'Cast into the '+['shallows','current','deep water'][f.lane]+'. Watch the bobber.'+(preserved?' · Bait keeper saved your bait.':'')+(life.remaining===1?' · Last cast! Replace this worn rod after you finish.':life.remaining<=5?' · Rod nearly worn: '+(life.remaining-1)+' casts left.':''));return true;
 }
 if(!market||!int(s.hero.gold,0,Number.MAX_SAFE_INTEGER))return false;
 if(op==='replaceRod'&&own(RODS,id)){const d=RODS[id],life=rodDurability(s,id),price=rodReplacementCost(s,id);if(d.tier>p.tier||!count(b,id)||life.remaining!==0||s.hero.gold<price)return false;s.hero.gold-=price;setRodWear(f,id,life.max);notify(s,f,'Replaced '+id+' · '+life.max+' fresh casts · '+price+' crowns.');return true}
 if(op==='buy'&&(own(RODS,id)||own(BAITS,id))){const d=RODS[id]||BAITS[id],price=own(BAITS,id)?baitCost(s,id):d.price;if(d.tier>p.tier||(!price&&!own(RODS,id))||s.hero.gold<price||own(RODS,id)&&count(b,id)||count(b,id)>=99)return false;s.hero.gold-=price;add(b,id,1);if(own(RODS,id))setRodWear(f,id,rodCapacity(id));notify(s,f,'Bought '+id+' · '+price+' crowns.');return true}
 if(op==='buyFish'&&own(FISH_SPECIES,id)){const local=Object.values(FISH_SPOTS).find(v=>v.tier===p.tier),d=FISH_SPECIES[id],price=fishBuyValue(s,id);if(!local?.pool.slice(0,2).includes(id)||s.hero.gold<price||count(b,id)>=99)return false;s.hero.gold-=price;add(b,id,1);notify(s,f,'Bought '+id+' · '+price+' crowns. Purchased fish do not count as catches.');return true}
 if(op==='sell'&&own(FISH_SPECIES,id)){const quote=fishSaleQuote(s,id);if(!quote||!Number.isSafeInteger(s.hero.gold+quote.value))return false;const b=memberInventory(s,quote.owner);if(!count(b,id))return false;takeFishWeights(s,quote.owner,id,1,'heaviest');add(b,id,-1);s.hero.gold+=quote.value;notify(s,f,'Sold '+id+(quote.grams!==null?' · '+(quote.grams/1000).toFixed(2)+' kg':' · unweighed')+' · '+quote.value+' crowns'+(quote.bonus?' (+'+quote.bonus+' size bonus)':'')+'. Your record is kept.');return true}
 if(op==='smoke'&&own(FISH_SPECIES,id)&&s.hero.gold>=1&&count(b,id)){takeFishWeights(s,'cael',id);add(b,id,-1);s.hero.gold--;const dish=own(FISH_COOKED,id+' smoked')?id+' smoked':'Smoked catch';add(b,dish,1);notify(s,f,'Smoked the catch · +'+FISH_COOKED[dish].heal+' HP when eaten.');return true}
 return false;
}
// At a real allotment kitchen, the caller validates its existing location and
// menu first. Existing farm-day, crop and rest behavior is untouched.
export function fishStew(s,id){if(s.menu!=='allotment'||s.dialog||s.battle||s.victoryReceipt||!own(FISH_SPECIES,id))return false;const b=bag(s);if(!count(b,id)||!count(b,'Riverleaf'))return false;takeFishWeights(s,'cael',id);add(b,id,-1);add(b,'Riverleaf',-1);const dish=own(FISH_COOKED,id+' stew')?id+' stew':'Riverleaf fish stew';add(b,dish,1);s.event='Cooked '+dish+' · restores '+FISH_COOKED[dish].heal+' HP.';return true}
export function fishingTick(s,dt,held,nonce){
 const p=context(s),f=s.fishing,t=f?.session;if(!p||s.menu!=='fishing'||!t||s.fishingContact!==t.spot||Number(nonce)!==t.id||!range(dt,.001,.10)||typeof held!=='boolean')return false;
 const d=FISH_SPECIES[t.fish],c=ensureChallenge(s,f,t),profile=challengeProfile(t);t.elapsed+=dt;
 if(t.phase==='cast'){if(t.elapsed>=.82+d.struggle*.28){t.phase='bite';t.elapsed=0;notify(s,f,'The bobber dipped! Tap Hook.');return true}return false}
 if(t.phase==='bite'){if(t.elapsed>(c.assist?3.8:2.4))return lose(s,f,'The fish slipped off. Try another cast.');return false}
 c.stageElapsed+=dt;c.transition+=dt;
 const ease=clamp(c.transition/(.58+profile.speed*.18),0,1),smooth=ease*ease*(3-2*ease),anchor=c.previous+(c.destination-c.previous)*smooth;
 c.shift=ease;c.center=clamp(anchor+Math.sin(c.stageElapsed*(1.9+profile.speed*5)+c.stage*.8)*profile.drift+Math.sin(c.stageElapsed*3.1+c.stage)*profile.drift*.27,profile.width/2+.035,1-profile.width/2-.035);
 const pull=(held?.34+profile.drag:-.27+profile.drag*.45)+Math.sin(c.stageElapsed*3.3+c.stage*1.1)*profile.drift*.48;
 t.tension=clamp(t.tension+pull*dt,.015,.985);
 const band=fishingBand(s),inside=t.tension>=band.low&&t.tension<=band.high,gold=t.tension>=band.goldLow&&t.tension<=band.goldHigh;
 if(inside&&ease>=.90)c.secure=Math.min(profile.hold,c.secure+dt*(gold?1.16:1)*(1+.07*skillRank(c.ranks.endurance)+.03*lateRank(c.ranks.endurance)));
 else if(ease>=.90)c.secure=Math.max(0,c.secure-dt*1.8);
 t.stamina=1-clamp((c.stage+c.secure/profile.hold)/profile.stages,0,1);
 t.danger=(t.tension<.027||t.tension>.973)?t.danger+dt:Math.max(0,t.danger-dt*3);
 if(c.secure>=profile.hold-1e-9){
  if(c.stage+1>=profile.stages){if(gold)c.perfects++;return land(s,f,t)}
  if(gold)c.perfects++;
  c.stage++;c.secure=0;const sequence=[.44,.68,.30,.74,.34,.65],offset=Math.sin(t.id*91.73+c.stage*37.5)*(.025+(c.lane===2?.04:0));
  c.previous=c.center;c.destination=clamp(sequence[c.stage]+offset,.24,.76);c.transition=0;c.shift=0;c.stageElapsed=0;t.danger=0;t.stamina=1-c.stage/profile.stages;
  // Keep the active reel node mounted so native touch ownership survives.
 }
 if(t.danger>(c.assist?1.8:1.4))return lose(s,f,t.tension>.97?'The line snapped. Ease off before the tension rises.':'The fish escaped through slack line. Hold to raise the marker.');
 if(t.elapsed>=profile.deadline)return lose(s,f,'The fish escaped before all capture windows were secured.');
 return false;
}
