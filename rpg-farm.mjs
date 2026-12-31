import {sleepClimate,canSleep,sleepWindow,sleepWaitText} from './campaign-climate.mjs';
import {syncClimatePhase} from './world-phase.mjs';
import {FUTURE_INNS,FUTURE_MEALS,futureReached,futureFarmInn} from './future-economy.mjs';
import {refugeRestReady} from './expedition-refuge.mjs';
import {fishStew} from './fishing.mjs';
import {FISH_SPECIES,FISH_COOKED} from './fishing-data.mjs';
// Optional Brackenford activity. Uses the RPG's party inventory and crown ledger.
import {CHAPTER57_INN_REGIONS,CHAPTER57_INN_MAPS} from './chapter57-items.mjs';
import {bedState,FARM_SITES} from './farm-visuals.mjs';
import {CROPS as PROTO_CROPS,ORDER,RECIPE} from './allotment-prototype.mjs';
import {memberInventory,restoreParty,partyMembers} from './party.mjs';
export const CROPS=Object.freeze(Object.fromEntries(Object.entries(PROTO_CROPS).map(([k,c])=>[k,{...c}])));
export const REST_COST=2, EXPAND_COST=16;
export const FARM_META=Object.fromEntries(Object.entries(CROPS).flatMap(([k,c])=>[[c.seed,{category:'Materials',rarity:'Common',icon:'seed',desc:'Plant in a Brackenford allotment. Buy for '+c.cost+' crowns.'}],[c.name,{category:'Materials',rarity:'Common',icon:k,desc:c.desc,stat:'Sell for '+c.sell+' crowns or use in a recipe.'}]]));
FARM_META['Hearth broth']={category:'Food',rarity:'Common',icon:'broth',heal:RECIPE.heal,stat:'Restores '+RECIPE.heal+' HP',desc:'A comforting meal cooked from fresh allotment produce.'};
for(const [id,m] of Object.entries(FUTURE_MEALS))FARM_META[id]={category:'Food',rarity:'Common',icon:'broth',heal:m.heal,stat:'Restores '+m.heal+' HP',desc:'Regional home-cooked meal.'};
export const FARM_ITEMS=Object.keys(FARM_META);
export function freshFarm(){return {version:1,day:1,plots:Array.from({length:6},(_,i)=>({id:i+1,unlocked:i<4,tilled:false,crop:null,growth:0,watered:false})),expanded:false,orderDone:false,harvests:0,last:'Buy a seed to start your allotment.'};}
const n=(x)=>Number.isSafeInteger(x)&&x>=0;
export function farmValid(s){const f=s.farm;if(f===undefined)return true;return f&&f.version===1&&n(f.day)&&f.day>0&&typeof f.expanded==='boolean'&&typeof f.orderDone==='boolean'&&n(f.harvests)&&typeof f.last==='string'&&f.last.length<400&&Array.isArray(f.plots)&&f.plots.length===6&&f.plots.every((p,i)=>p&&p.id===i+1&&p.unlocked===(i<4||f.expanded)&&typeof p.tilled==='boolean'&&typeof p.watered==='boolean'&&n(p.growth)&&(p.crop===null?(!p.growth&&!p.watered):Object.hasOwn(CROPS,p.crop)&&p.tilled&&p.growth<=CROPS[p.crop].days));}
export const farmView=s=>farmValid(s)?s.farm||freshFarm():null;
const regions={...FUTURE_INNS,...Object.fromEntries(Object.entries(FARM_SITES).map(([map,a])=>[a.id,{map,x:a.x,y:a.y,menu:'allotment'}])),brackenRest:{map:'ferryCottage',x:3,y:3,menu:'innrest'},lanternRest:{map:'room',x:3,y:3,menu:'innrest'},briarRest:{map:'briarlodge',x:3,y:3,menu:'innrest'},briarInnkeeper:{map:'briarlodge',x:9,y:4,menu:'innrest'},highRest:{map:'highlodge',x:3,y:3,menu:'innrest'},highInnkeeper:{map:'highlodge',x:9,y:4,menu:'innrest'},...CHAPTER57_INN_REGIONS,refugeRest:{map:"expeditionRefuge",x:6,y:11,menu:"innrest"}};
const adjacent=(s,p)=>s.map===p.map&&Math.abs(s.hero.x-p.x)+Math.abs(s.hero.y-p.y)<=1;
const ready=s=>s.story?.river?.stage>=2;
export function farmInteract(s,id){
 const a=regions[id];if(!a)return null;
 if((s.map==="expeditionRefuge"&&!refugeRestReady(s))||s.battle||s.dialog||s.menu||s.victoryReceipt||!adjacent(s,a)||!farmValid(s))return false;
 if(a.menu==='allotment'&&!ready(s)){s.event='Elen manages these allotments. Speak with her first if you want to grow anything.';return true;}
 s.menu=a.menu;return true;
}
function menuHere(s,m){return (s.map!=="expeditionRefuge"||refugeRestReady(s))&&s.menu===m&&Object.values(regions).some(a=>a.menu===m&&adjacent(s,a));}
const owned=(bag,item)=>Number.isSafeInteger(bag?.[item])&&bag[item]>0?bag[item]:0;
const add=(bag,item,q)=>{let v=owned(bag,item)+q;if(v===0)delete bag[item];else bag[item]=v;};
const ripe=p=>p.crop&&p.growth>=CROPS[p.crop].days;
const canSpend=(s,c)=>n(s.hero.gold)&&s.hero.gold>=c;
const resetPlot=p=>Object.assign(p,{crop:null,growth:0,watered:false});
const notify=(s,f,msg)=>{f.last=msg;s.event=msg;};
function growth(f){let count=0;for(let p of f.plots){if(p.crop&&p.watered&&!ripe(p)){p.growth++;count++;}p.watered=false;}f.day++;return count;}
export function advanceFarmNight(s){if(s.farm&&farmValid(s)){const k=growth(s.farm);notify(s,s.farm,'Day '+s.farm.day+'; '+k+' watered plots grew.');return k;}return 0;}
export const innRestCost=s=>Object.values(FUTURE_INNS).find(a=>a.map===s.map)?.cost||REST_COST;
export const farmInn=s=>futureFarmInn(s)||['ferryCottage','briarlodge','highlodge','expeditionRefuge',...CHAPTER57_INN_MAPS].includes(s.map);
export function farmAction(s,op,{id,crop}={}){
 if(!farmValid(s)||s.battle||s.dialog||s.victoryReceipt||!s.hero||!n(s.hero.gold))return false;
 if(op==='rest'){
  const cost=innRestCost(s);if(!menuHere(s,'innrest')||!canSpend(s,cost))return false;
  if(s.map==='room'&&s.story.step<1)return false;
  if(!canSleep(s)){s.event=sleepWaitText(s);return false;}
  const window=sleepWindow(s);if(!sleepClimate(s))return false;s.hero.gold-=cost;restoreParty(s);syncClimatePhase(s);
  if(s.farm&&farmInn(s)){const k=advanceFarmNight(s);notify(s,s.farm,'Slept 8 hours, '+window.from+' → '+window.to+'. Rested for '+cost+' crowns. Day '+s.farm.day+'; '+k+' watered plots grew.');}
  else s.event='Slept 8 hours, '+window.from+' → '+window.to+'. Rested for '+cost+' crowns. The party recovered.';
  s.menu=null;return true;
 }
 if(!menuHere(s,'allotment')||!ready(s))return false;
 if(op==='fishCook')return fishStew(s,id);
 if(op==='cookRegional'){const recipe=FUTURE_MEALS[id],b=memberInventory(s,'cael');if(!recipe||!futureReached(s,recipe.unlockChapter)||!Object.entries(recipe.needs).every(([k,q])=>owned(b,CROPS[k].name)>=q))return false;for(const [k,q] of Object.entries(recipe.needs))add(b,CROPS[k].name,-q);add(b,recipe.name,1);s.event='Cooked '+recipe.name+' · '+recipe.heal+' HP';return true;}
 const f=s.farm||freshFarm(),bag=memberInventory(s,'cael'),c=Object.hasOwn(CROPS,crop)?CROPS[crop]:null,p=f.plots.find(p=>p.id===Number(id)&&p.unlocked);if(!bag)return false;
 const enough=(needs)=>Object.entries(needs).every(([k,v])=>owned(bag,CROPS[k].name)>=v);
 const take=(needs)=>Object.entries(needs).forEach(([k,v])=>add(bag,CROPS[k].name,-v));
 let msg;
 if(op==='till'&&p&&!p.crop&&!p.tilled){p.tilled=true;msg='Plot '+p.id+' tilled.';}
 else if(op==='plant'&&p?.tilled&&!p.crop&&c&&owned(bag,c.seed)){add(bag,c.seed,-1);Object.assign(p,{crop,growth:0,watered:false});msg='Planted '+c.name+'.';}
 else if(op==='water'&&p?.crop&&!ripe(p)&&!p.watered){p.watered=true;msg='Watered '+CROPS[p.crop].name+'. Rest overnight at a linked inn to grow the crop.';}
 else if(op==='harvest'&&p&&ripe(p)){const name=CROPS[p.crop].name;add(bag,name,1);f.harvests++;resetPlot(p);msg=name+' harvested into Cael’s bag.';}
 else if(op==='buy'&&c&&(!c.unlockChapter||futureReached(s,c.unlockChapter))&&canSpend(s,c.cost)){s.hero.gold-=c.cost;add(bag,c.seed,1);msg='Bought '+c.seed+' for '+c.cost+' crowns.';}
 else if(op==='sell'&&c&&owned(bag,c.name)&&Number.isSafeInteger(s.hero.gold+c.sell)){add(bag,c.name,-1);s.hero.gold+=c.sell;msg='Sold '+c.name+' for '+c.sell+' crowns.';}
 else if(op==='order'&&!f.orderDone&&enough(ORDER.needs)&&Number.isSafeInteger(s.hero.gold+ORDER.reward)){take(ORDER.needs);s.hero.gold+=ORDER.reward;f.orderDone=true;msg='Delivered the community supper supplies. Earned '+ORDER.reward+' crowns.';}
 else if(op==='cook'&&enough(RECIPE.needs)){take(RECIPE.needs);add(bag,RECIPE.name,1);msg='Cooked Hearth broth (+12 HP) into Cael’s bag.';}
 else if(op==='expand'&&!f.expanded&&canSpend(s,EXPAND_COST)){s.hero.gold-=EXPAND_COST;f.expanded=true;f.plots.forEach(p=>p.unlocked=true);msg='Two more plots cleared for '+EXPAND_COST+' crowns.';}
 else return false;
 s.farm=f;notify(s,f,msg);return true;
}
// Use trusted constant names and numeric save fields only to render the contextual UI.
const button=(op,label,id='',crop='',disabled=false)=>'<button class="farmAction" data-farm="'+op+'" data-plot="'+id+'" data-crop="'+crop+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
export function farmPanel(s,view={}){const f=farmView(s),bag=memberInventory(s,'cael')||{},have=x=>owned(bag,x);if(!f)return '<p>Allotment data is unavailable.</p>';
 const tab=['plots','market','kitchen'].includes(view.farmTab)?view.farmTab:'plots',selected=f.plots.find(p=>p.id===Number(view.farmPlot))||f.plots[0];
 const label=p=>!p.unlocked?'Uncleared':p.crop?(ripe(p)?'Ready':p.watered?'Watered · '+p.growth+'/'+CROPS[p.crop].days:'Dry · '+p.growth+'/'+CROPS[p.crop].days):p.tilled?'Tilled':'Untended';
 const soil=p=>'<span class="farmSoil '+(p.crop?'crop-'+p.crop+' stage-'+bedState(p):bedState(p))+(p.watered?' soil-wet':'')+'" aria-hidden="true"><i></i><i></i><i></i><em class="farmSpark"></em></span>';
 const nav='<nav class="farmTabs" aria-label="Allotment sections">'+[['plots','Plots'],['market','Seed stall'],['kitchen','Kitchen']].map(([id,name])=>'<button data-farm-tab="'+id+'" aria-pressed="'+(tab===id)+'">'+name+'</button>').join('')+'</nav>';
 let content='';
 if(tab==='plots'){
 const cells=f.plots.map(p=>'<button class="farmPlot" data-farm-select="'+p.id+'" aria-pressed="'+(selected.id===p.id)+'" aria-label="Plot '+p.id+', '+label(p)+'"><strong>Plot '+p.id+'</strong>'+soil(p)+'<span>'+(p.crop?CROPS[p.crop].name:label(p))+'</span>'+(p.crop?'<small>'+label(p)+'</small>':'')+'</button>').join('');
 let detail='<h3 class="farmSub">Plot '+selected.id+' · '+label(selected)+'</h3>';
 if(!selected.unlocked)detail+=button('expand','Clear 2 plots · '+EXPAND_COST+' crowns','','',s.hero.gold<EXPAND_COST);
 else if(selected.crop){detail+='<p class="farmCaption">'+CROPS[selected.crop].name+' · '+selected.growth+' / '+CROPS[selected.crop].days+' watered nights.</p>';detail+=ripe(selected)?button('harvest','Harvest',selected.id):button('water',selected.watered?'Watered':'Water',selected.id,'',selected.watered);}
 else if(!selected.tilled)detail+=button('till','Till soil',selected.id);
 else {const available=Object.entries(CROPS).filter(([k,c])=>have(c.seed));detail+=available.length?'<div class="farmSeedChoices">'+available.map(([k,c])=>button('plant',c.name+' · '+have(c.seed),selected.id,k)).join('')+'</div>':'<button class="farmAction" data-farm-tab="market">Buy seeds at the Seed stall</button>';}
 content='<div class="farmPlots">'+cells+'</div><div class="farmDetail">'+detail+'</div><p class="farmCaption">Rest at a linked inn to grow watered crops. Water again after each night until the crop is ready. Dry or ripe crops wait safely.</p>';
 }
 if(tab==='market')content=Object.entries(CROPS).filter(([,c])=>!c.unlockChapter||futureReached(s,c.unlockChapter)||have(c.name)||have(c.seed)).map(([k,c])=>'<div class="farmShopRow"><div><b>'+c.name+'</b><small>'+c.days+' watered day'+(c.days===1?'':'s')+' · Seeds '+have(c.seed)+' · Produce '+have(c.name)+'</small></div><div>'+button('buy','Seed · '+c.cost+' C','',k,s.hero.gold<c.cost)+button('sell','Sell · '+c.sell+' C','',k,!have(c.name))+'</div></div>').join('')+'<p class="farmCaption">Every sale and purchase changes your actual party crown balance.</p>';
 const needs=n=>Object.entries(n).every(([k,q])=>have(CROPS[k].name)>=q);
 if(tab==='kitchen')content='<div class="farmDetail"><h3 class="farmSub">Hearth broth</h3><p class="farmCaption">1 turnip + 1 riverleaf · restores up to 12 HP. Cook directly into Cael’s bag, then transfer or use.</p>'+button('cook','Cook Hearth broth','','',!needs(RECIPE.needs))+'</div><div class="farmDetail"><h3 class="farmSub">Elen’s community supper</h3><p class="farmCaption">An optional delivery: two turnips + one riverleaf. A modest reward of 13 crowns.</p>'+button('order',f.orderDone?'Community supper delivered':'Deliver supper supplies','','',f.orderDone||!needs(ORDER.needs))+'</div>'+Object.keys(FISH_SPECIES).filter(id=>have(id)).map(id=>'<div class="farmDetail"><h3 class="farmSub">'+(FISH_COOKED[id+' stew']?id+' stew':'Riverleaf fish stew')+'</h3><p class="farmCaption">1 '+id+' + 1 Riverleaf · restores '+(FISH_COOKED[id+' stew']?.heal||18)+' HP.</p>'+button('fishCook','Cook fish stew',id,'',!have('Riverleaf'))+'</div>').join('');
 if(tab==='kitchen')content+=Object.entries(FUTURE_MEALS).filter(([,r])=>futureReached(s,r.unlockChapter)).map(([id,r])=>'<div class="farmDetail"><h3 class="farmSub">'+r.name+'</h3><p class="farmCaption">'+Object.entries(r.needs).map(([k,q])=>q+' '+CROPS[k].name).join(' + ')+' · restores '+r.heal+' HP.</p>'+button('cookRegional','Cook '+r.name,id,'',!needs(r.needs))+'</div>').join('');
 const last=f.last.replace(/[<>&]/g,x=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[x]));
 return '<div class="farmShell"><p class="farmLedger"><b>Day '+f.day+'</b><span>'+s.hero.gold+' crowns · Cael’s bag</span></p><p class="farmCaption">One shared allotment available at linked regional hubs. Optional; never required for the story.</p>'+nav+'<div class="farmContent">'+content+'</div><p class="farmFeedback" role="status">'+last+'</p></div>';
}
export function innPanel(s){const f=s.farm,cost=innRestCost(s),window=sleepWindow(s),allowed=canSleep(s);return '<p class="farmLedger"><b>Rest · '+cost+' crowns</b><span>'+s.hero.gold+' crowns available</span></p><p class="tip">Restores all recruited party members to full health and clears fatigue. Sleep for exactly 8 hours.'+(allowed?' '+window.from+' → '+window.to+' (Day '+window.wakeDay+').':' '+sleepWaitText(s))+''+(f&&farmInn(s)?' Advances your shared allotment by one day; only watered crops grow.':'')+'</p>'+partyMembers(s).map(m=>'<p class="farmHealth"><b>'+m.name+'</b> '+m.hp+' / '+m.maxHp+' HP</p>').join('')+button('rest','Sleep · 8 hours','','',s.hero.gold<cost||!allowed);}
