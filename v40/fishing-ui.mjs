import {regionalBadgeHTML} from './fishing-cabinet-ui.mjs';
import {cabinetBadge,cabinetComplete} from './fishing-cabinet.mjs';
import {fishingRequestPanel,requestMilestonesHTML} from './fishing-requests.mjs';
import {FISH_SPECIES,RODS,BAITS,FISH_SPOTS,FISH_MARKETS,ACHIEVEMENTS,FISH_COOKED} from './fishing-data.mjs';
import {fishingView,fishingBand,fishingTick,anglerView,ANGLER_SKILLS,baitCost,fishSaleValue,fishSaleQuote,fishBuyValue,anglerOdds,baitConservation,rodDurability,rodReplacementCost,tackleCompatible,tackleStatus} from './fishing.mjs';
import {memberInventory,partyMembers} from './party.mjs';
import {drawFishSpecimen,fishingItemIcon} from './fishing-art.mjs';
import {drawRiverbank} from './fishing-riverbank.mjs';
import {anglerChartHTML,bindAnglerChart} from './fishing-angler-chart.mjs';
const safe=s=>String(s).replace(/[<>&"']/g,x=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[x]));
const btn=(op,text,id='',disabled=false,attr='')=>'<button type="button" class="fishBtn" data-fish="'+op+'" data-fish-id="'+safe(id)+'" '+attr+(disabled?' disabled':'')+'>'+text+'</button>';
const kg=n=>(n/1000).toFixed(2)+' kg';
const rarity=d=>d.rarity.toLowerCase();
const icon=id=>'<canvas class="fishSpecimen" width="256" height="176" data-fish-art="'+safe(id)+'" aria-hidden="true"></canvas>';
const gearIcon=id=>'<canvas class="tackleIcon" width="24" height="24" data-tackle-art="'+safe(id)+'" aria-hidden="true"></canvas>';
const caught=new WeakMap(),preferences=new WeakMap();
export function fishTitle(s){return (FISH_SPOTS[s.fishingContact]||FISH_MARKETS[s.fishingContact])?.name||'Angling';}
export function reelPosition(lane,stamina){const x=[128,195,316][lane],y=[137,105,62][lane];const progress=1-Math.max(0,Math.min(1,stamina));return {x:x+(76-x)*progress,y:y+(183-y)*progress,progress}}
function records(f,s){
 const entries=Object.entries(f.records),big=entries.slice().sort((a,b)=>b[1].best-a[1].best)[0],local=(FISH_SPOTS[s.fishingContact]||FISH_MARKETS[s.fishingContact])?.tier||1;
 const unlocked=Object.values(FISH_SPOTS).filter(p=>p.tier===1?s.story.river?.stage>=2:s.story['chapter'+p.tier]?.stage>=1),eligible=new Set([...entries.map(([id])=>id),...unlocked.flatMap(p=>p.pool)]);
 const cards=ids=>ids.map(id=>{const d=FISH_SPECIES[id],r=f.records[id];return '<article class="'+(r?'rarity-'+rarity(d):'unknown')+'">'+(r?icon(id):'<div class="fishUnknown">?</div>')+'<div><b>'+(r?safe(id):'Undiscovered fish')+'</b><small>'+safe(d.rarity)+(r?' · '+r.count+' caught<br>Best '+kg(r.best):'')+'</small></div></article>'}).join('');
 const groups=Object.entries(FISH_SPOTS).filter(([,p])=>unlocked.includes(p)).map(([spot,p])=>'<details class="fishLogGroup" '+(p.tier===local?'open':'')+'><summary>'+regionalBadgeHTML(spot,cabinetComplete(f,spot))+safe(p.name)+' · '+p.pool.filter(id=>f.records[id]).length+'/'+p.pool.length+(cabinetComplete(f,spot)?' · Badge earned':'')+'</summary><div class="fishSpecies">'+cards(p.pool)+'</div></details>').join('');
 const extra=entries.map(([id])=>id).filter(id=>!unlocked.some(p=>p.pool.includes(id)));
 return '<div class="fishRecord"><div class="fishRecordLabel">ANGLER’S LOG</div><div class="fishLogStats"><b>'+f.total+' <small>Catches</small></b><b>'+entries.length+' / '+eligible.size+' <small>Discovered waters</small></b></div><strong>'+ (big?'Personal best · '+safe(big[0])+' · '+kg(big[1].best):'No catches yet')+'</strong></div>'+groups+(extra.length?'<div class="fishSpecies">'+cards(extra)+'</div>':'')+'<h3>Milestones</h3><div class="fishAchievements">'+Object.entries(ACHIEVEMENTS).map(([id,d])=>'<span class="'+(f.achievements[id]?'earned':'')+'">'+(f.achievements[id]?'✓ ':'◇ ')+safe(d.title)+'</span>').join('')+'</div><p class="fishTip">Records and achievements stay even after you sell, eat or cook a catch.</p>'+requestMilestonesHTML(s)
}

function rodMeter(s,id,owned=true){const life=rodDurability(s,id),remaining=owned?life.remaining:life.max,percent=Math.round(remaining/life.max*100),status=remaining===0?'empty':remaining<=5?'low':'good';return '<div class="rodDurability" data-wear="'+status+'"><span><b>'+remaining+' / '+life.max+'</b> casts'+(remaining===0?' · worn out':'')+'</span><div role="meter" aria-label="Rod remaining casts" aria-valuemin="0" aria-valuemax="'+life.max+'" aria-valuenow="'+remaining+'"><i style="width:'+percent+'%"></i></div></div>'}
function market(s,f,section){
 const p=FISH_MARKETS[s.fishingContact],bag=memberInventory(s,'cael')||{},owned=id=>bag[id]||0,all=partyMembers(s),regional=([id,v])=>v.tier<=p.tier&&(p.tier<=7||v.tier>=p.tier-6||owned(id)||id==='Reed fishing rod');
 let cards='';
 if(section==='requests')cards=fishingRequestPanel(s);else if(section==='bait')cards=Object.entries(BAITS).filter(regional).map(([id,d])=>'<article class="tackleCard'+(d.specialty?' specialtyTackle':'')+'">'+gearIcon(id)+'<div class="tackleInfo"><b>'+safe(id)+'</b><small>'+safe(d.desc)+'</small><small class="tackleCompatibility">'+(tackleCompatible(f.rod,id)?'Compatible with equipped rod':'Needs '+safe(d.requiredRod||('tier '+d.tier+' rod')))+'</small><span class="tackleStock">'+owned(id)+' in bag</span><div class="baitOdds" aria-label="Common '+d.weights[0]+'%, uncommon '+d.weights[1]+'%, rare '+d.weights[2]+'%"><i style="width:'+d.weights[0]+'%"></i><i style="width:'+d.weights[1]+'%"></i><i style="width:'+d.weights[2]+'%"></i></div><small>Base bait odds: Common '+d.weights[0]+'% · Uncommon '+d.weights[1]+'% · Rare '+d.weights[2]+'%</small></div>'+btn('buy','Buy · '+baitCost(s,id)+' C',id,s.hero.gold<baitCost(s,id)||owned(id)>=99)+'</article>').join('');
 else if(section==='fish'){
 const local=Object.values(FISH_SPOTS).find(v=>v.tier===p.tier);
 cards='<h3>Fresh local fish</h3>'+(local?.pool.slice(0,2).map(id=>'<article class="tackleCard rarity-'+rarity(FISH_SPECIES[id])+'">'+icon(id)+'<div class="tackleInfo"><b>'+safe(id)+'</b><small>Food · +'+FISH_SPECIES[id].heal+' HP<br>Unweighed · not a recorded catch</small></div>'+btn('buyFish','Buy '+fishBuyValue(s,id)+' C',id,s.hero.gold<fishBuyValue(s,id)||owned(id)>=99)+'</article>').join('')||'')+'<h3>Your catch</h3>'+ (Object.entries(FISH_SPECIES).filter(([id])=>all.some(m=>m.inventory[id]>0)).map(([id,d])=>{const q=fishSaleQuote(s,id);return '<article class="tackleCard fishTrade rarity-'+rarity(d)+'">'+icon(id)+'<div class="tackleInfo"><b>'+safe(id)+'</b><small>'+d.rarity+' · '+all.reduce((n,m)=>n+(m.inventory[id]||0),0)+' owned · +'+d.heal+' HP</small><small class="fishWeightQuote">Next sale · '+(q?.grams!=null?kg(q.grams)+(q.bonus?' · +'+q.bonus+' C size bonus':' · standard size'):'Unweighed · standard price')+'</small></div><div class="tradeButtons">'+btn('sell','Sell '+(q?.value??fishSaleValue(s,id))+' C',id)+btn('smoke','Smoke 1 C',id,!owned(id)||s.hero.gold<1)+'</div></article>'}).join('')||'<p class="fishTip">No raw fish to sell. Cast at a nearby bank first.</p>')+'<p class="fishTip">Smoked fish restores health (13 HP for the basic recipe). Raw fish can be eaten or cooked at an allotment kitchen. Heaviest weighed fish sell first; older or purchased fish stay at standard price. Cooking, smoking and eating use the unweighed or lightest fish available in the chosen bag. Selling never erases your record.</p>';
 } else cards=Object.entries(RODS).filter(regional).map(([id,d])=>'<article class="tackleCard'+(d.specialty?' specialtyTackle':'')+'">'+gearIcon(id)+'<div class="tackleInfo"><b>'+safe(id)+'</b><small>'+safe(d.desc)+'</small><div class="rodHandling"><i style="width:'+Math.min(100,Math.round(d.handling/.5*100))+'%"></i></div><small>Line control · +'+Math.round(d.handling*100)+' handling</small>'+rodMeter(s,id,!!owned(id))+(owned(id)?'<span class="tackleStock">In your tackle bag'+(f.rod===id?' · equipped':'')+'</span>':'')+'</div>'+(owned(id)&&rodDurability(s,id).remaining===0?btn('replaceRod','Replace · '+rodReplacementCost(s,id)+' C',id,s.hero.gold<rodReplacementCost(s,id)):btn('buy',owned(id)?'Owned':!d.price?'Starter · Free':'Buy · '+d.price+' C',id,!!owned(id)||s.hero.gold<d.price))+'</article>').join('');
 return '<div class="tackleHero"><div><small>THE ANGLER’S SUPPLY</small><b>Tackle &amp; trade</b><span>Compare equipment, top up bait, or sell your catch.</span></div><strong>'+s.hero.gold+' <small>crowns</small></strong></div><nav class="fishShopTabs">'+[['rodShop','Rods'],['baitShop','Bait'],['fishShop','Fish & trade'],['requestShop','Requests']].map(([tab,label])=>'<button data-fish-tab="'+tab+'" aria-pressed="'+(section===({rodShop:'rod',baitShop:'bait',fishShop:'fish',requestShop:'requests'}[tab]))+'">'+label+'</button>').join('')+'</nav>'+cards
}
function receiptCard(r){
 const d=FISH_SPECIES[r.fish];return '<section class="catchReveal rarity-'+rarity(d)+'" role="dialog" aria-label="Fish landed" aria-modal="false"><div class="catchEyebrow">LANDED SUCCESSFULLY</div><div class="catchFrame">'+icon(r.fish)+'<span class="catchRarity">'+safe(d.rarity)+'</span></div><h3>'+safe(r.fish)+'</h3><div class="catchWeight">'+kg(r.grams)+'</div><p class="catchRecord">'+(r.first?'New species discovered!':r.best?'New personal best!':'Recorded in your collection')+'</p><div class="catchDetails"><span>Personal best <b>'+kg(r.record.best)+'</b></span><span>Total caught <b>'+r.record.count+'</b></span><span>Sell value <b>'+r.sale+' C</b></span></div>'+'<p class="fishXpGain">+'+r.xp+' Angler XP · Lv '+r.level+(r.levelUp?' · Level up!':'')+'</p>'+(r.earned.length?'<div class="catchAchievement">'+(r.earned.some(x=>x===cabinetBadge(r.contact)+' badge')?regionalBadgeHTML(r.contact,true):'')+'Milestone unlocked · '+r.earned.map(safe).join(' · ')+'</div>':'')+'<div class="catchActions">'+btn('dismiss','Keep fishing')+'<button class="fishBtn" data-fish-tab="records">View records</button><button class="fishBtn" data-fish-tab="skills">Skills</button></div><small>1 fish added to Cael’s bag.</small></section>'
}
export function fishingPanel(s,ui={}){
 const f=fishingView(s),t=f.session,active=!!t,tab=active?'cast':ui.fishTab==='records'?'records':ui.fishTab==='skills'?'skills':s.menu==='fishMarket'?'market':'cast',b=memberInventory(s,'cael')||{},pref=preferences.get(s)||{},r=caught.get(s),receipt=r&&r.contact===s.fishingContact&&r.serial===f.serial&&!t?r:null;
 const nav=active||receipt&&tab==='cast'?'':'<nav class="fishTabs"><button data-fish-tab="'+(s.menu==='fishMarket'?'market':'cast')+'" aria-pressed="'+(tab!=='records'&&tab!=='skills')+'">'+(s.menu==='fishMarket'?'Tackle shop':'Fishing')+'</button><button data-fish-tab="records" aria-pressed="'+(tab==='records')+'">Catch log</button><button data-fish-tab="skills" aria-pressed="'+(tab==='skills')+'">Skills · '+anglerView(s).points+'</button></nav>';
 let content=tab==='skills'?anglerChartHTML(s):tab==='records'?records(f,s):tab==='market'?market(s,f,ui.fishTab==='baitShop'?'bait':ui.fishTab==='fishShop'?'fish':ui.fishTab==='requestShop'?'requests':'rod'):'';
 if(tab==='cast'){
  if(t&&t.spot!==s.fishingContact)return '<p>Finish or cancel the previous cast at its original bank.</p>'+btn('cancel','Cancel previous cast');
  const water='<div class="fishingScene"><canvas id="fishWater" width="600" height="390" aria-label="Riverbank, moving rod, line and bobber"></canvas><span class="waterCaption">'+(active?'LIVE LINE':receipt?'FISH LANDED':'TAP WATER TO AIM')+'</span></div>';
  if(receipt){content=receipt.revealing?water+'<p class="fishPhase">Fish landed!</p><p class="fishTip">Recording your catch…</p>':receiptCard(receipt)}
  else if(!t){
   const life=rodDurability(s),pair=tackleStatus(s),odds=anglerOdds(s,s.fishingContact),night=s.worldPhase?.light==='night';
   content=water+'<div class="fishChoices fishingLanes" role="group" aria-label="Casting distance">'+['Shallows','Current','Deep'].map((l,i)=>btn('lane',l,''+i,false,'aria-pressed="'+(f.lane===i)+'"')).join('')+'</div>'+btn('cast',!life.remaining?'Rod worn out':!pair.ok?'Choose compatible bait':'<span id="fishCastText">Hold to cast</span><small id="fishCastHint">Release to throw · tap for quick cast</small>','',!b[f.rod]||!b[f.bait]||life.remaining===0||!pair.ok,'id="fishCast" aria-label="Hold then release to cast the line, or tap for a quick cast"')+'<div class="fishCastPower" role="meter" aria-label="Visual casting power" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="fishCastPower"></i></div>'+'<p class="fishLaneInfo">'+['Gentler water · easier alignment','Balanced current · moderate challenge','Deep water · narrower zone, stronger surges'][f.lane]+(pair.ok?'<br>Common '+odds[0]+'% · Uncommon '+odds[1]+'% · Rare '+odds[2]+'%':'<br>Choose compatible tackle to see catch odds')+(night?' · Moonlight +1% rare / +10% XP':'')+'</p><div class="tackleSummary"><span>'+gearIcon(f.rod)+'<b>'+safe(f.rod)+'</b></span><span>'+gearIcon(f.bait)+'<b>'+safe(f.bait)+' · '+(b[f.bait]||0)+'</b></span></div>'+rodMeter(s,f.rod)+(pair.reason?'<p class="fishTip tacklePair '+(pair.ok?'matched':'incompatible')+'" role="status">'+safe(pair.reason)+'</p>':'')+'<details class="tackleSettings" '+(pref.open?'open':'')+'><summary>Change rod, bait or assist</summary><h3>Rod</h3><div class="fishChoices">'+Object.keys(RODS).filter(id=>b[id]).map(id=>btn('rod',safe(id).replace(' fishing rod',' rod')+' · '+rodDurability(s,id).remaining+'/'+rodDurability(s,id).max,id,false,'aria-pressed="'+(f.rod===id)+'"')).join('')+'</div><h3>Bait</h3><div class="fishChoices">'+Object.keys(BAITS).filter(id=>b[id]||id===f.bait).map(id=>btn('bait',safe(id)+' · '+(b[id]||0)+(tackleCompatible(f.rod,id)?'':' · Incompatible'),id,!b[id]||!tackleCompatible(f.rod,id),'aria-pressed="'+(f.bait===id)+'"')).join('')+'</div>'+btn('assist',f.assist?'Assist on · wider safe band':'Assist off · standard','',false,'aria-pressed="'+f.assist+'"')+'</details>'+'<p class="fishTip">'+(life.remaining===0?'This rod has no casts left. Choose another rod or buy a replacement at a tackle market. The starter rod can always be replaced.':!b[f.bait]?'You are out of this bait. Select another or refill at a tackle stall.':'One rod use and one bait per cast'+(baitConservation(s)>0?' · '+Math.round(baitConservation(s)*100)+'% bait conservation':'')+'. Watch the float dip and hook the fish.')+'</p>';
  }else{
   const band=fishingBand(s);
   content=water+'<p id="fishPhase" class="fishPhase">'+({cast:'Watching the float…',bite:'BITE! Hook now!',reel:'Bring it to shore'}[t.phase])+'</p>';
   if(t.phase==='bite')content+=btn('hook','Hook the fish!<small>Set the hook now</small>','',false,'data-fish-nonce="'+t.id+'"');
   if(t.phase==='reel')content+='<div class="fishReelStats"><span>CAPTURE WINDOW <b id="fishWindow">'+(band.stage+1)+' / '+band.stages+'</b></span><span>TIME LEFT <b id="fishTime">'+Math.ceil(band.left)+'s</b></span><span>LANDED <b id="fishLanded">'+Math.round((1-t.stamina)*100)+'%</b></span></div><div class="fishMeterLabel"><span>RELEASE · LOWER</span><strong id="fishTensionHint">Safe zone</strong><span>HOLD · RAISE</span></div><div class="fishMeter" role="meter" aria-label="Reel marker" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><i class="fishBand" style="left:'+(band.low*100)+'%;width:'+((band.high-band.low)*100)+'%"></i><i id="fishGold" style="left:'+(band.goldLow*100)+'%;width:'+((band.goldHigh-band.goldLow)*100)+'%"></i><b id="fishNeedle" style="left:'+(t.tension*100)+'%"></b></div><div class="fishAlignLabel"><span>Secure the window</span><b id="fishAlignText">'+band.secure.toFixed(1)+' / '+band.hold.toFixed(1)+'s</b></div><div class="fishAlign"><i id="fishAlign" style="width:'+Math.min(100,band.secure/band.hold*100)+'%"></i></div><div class="fishPips" aria-hidden="true">'+Array.from({length:band.stages},(_,i)=>'<i class="'+(i<band.stage?'secured':i===band.stage?'current':'')+'"></i>').join('')+'</div><div class="fishStamina"><i id="fishStamina" style="width:'+((1-t.stamina)*100)+'%"></i><span id="fishProgress">Landing · '+Math.round((1-t.stamina)*100)+'%</span></div><button class="fishReel" id="fishReel" aria-label="Hold to raise the marker, release to lower">HOLD TO REEL<small>Release to lower</small></button><p class="fishTip">Hold the marker in each moving green window. Gold locks it faster. Finish before time runs out or the line breaks.</p>';

   content+=btn('cancel','Reel in without catch');
  }
 }
 return '<div class="fishShell">'+nav+content+(receipt&&tab==='cast'?'':'<p class="fishFeedback" role="status">'+safe(f.last)+'</p>')+'</div>'
}
export function createFishingUI(){
 let held=false,last=null,owner=null,lastCheckpoint=0,activeTouch=null,activePointer=null,activeKey=false,control=null,chargeStart=0,charge=0,castVisual={charge:0,power:.5};
 const reelActive=()=>owner?.menu==='fishing'&&owner?.fishing?.session?.phase==='reel';
 const castActive=()=>owner?.menu==='fishing'&&!owner?.fishing?.session&&!caught.get(owner)&&!!document.querySelector('#fishCast:not(:disabled)');
 const fishPanel=()=>owner&&['fishing','fishMarket'].includes(owner.menu)&&document.querySelector('#panelBody:has(.fishShell)');
 const editable=node=>{const el=node?.nodeType===1?node:node?.parentElement;return !!el?.closest('input,textarea,select,option,[contenteditable="true"]')};
 const gameTarget=node=>{const el=node?.nodeType===1?node:node?.parentElement;return !!fishPanel()&&!!el?.closest('#panelBody')&&!editable(el)};
 const clearSelection=()=>{if(!fishPanel())return;const q=globalThis.getSelection?.();if(q&&!q.isCollapsed&&!editable(q.anchorNode)&&!editable(q.focusNode)&&q.rangeCount)q.removeAllRanges()};
 const guard=e=>{if(gameTarget(e.target)){e.preventDefault();clearSelection()}};
 const hasOwner=()=>activeTouch!==null||activePointer!==null||activeKey;
 // One finger, pointer or keyboard owner; cancelled presses never spend a cast.
 const release=(commit=false)=>{
  const node=control,wasCast=!!chargeStart;
  if(wasCast){
   charge=Math.max(0,Math.min(1,(performance.now()-chargeStart)/900));
   castVisual.power=Math.max(.15,charge);castVisual.charge=0;
  }
  held=false;activeTouch=null;activePointer=null;activeKey=false;control=null;chargeStart=0;charge=0;
  node?.classList.remove('held');document.getElementById('fishReel')?.classList.remove('held');
  if(wasCast&&commit===true&&castActive()&&node?.isConnected&&!node.disabled)node.click();
 };
 const press=node=>{control=node;held=node.id==='fishReel';if(node.id==='fishCast')chargeStart=performance.now()||.01;node.classList.add('held')};
 const touchHas=(e,id)=>id!==null&&Array.from(e.changedTouches||[]).some(p=>p.identifier===id);
 const doc=globalThis.document;globalThis.addEventListener?.('blur',release);
 if(doc){
  doc.addEventListener('visibilitychange',()=>{if(doc.hidden)release()});
  for(const event of ['selectstart','contextmenu','dragstart','dblclick'])doc.addEventListener(event,guard,{capture:true,passive:false});
  doc.addEventListener('selectionchange',clearSelection);
  for(const event of ['touchstart','touchend'])doc.addEventListener(event,e=>{if(gameTarget(e.target)){clearSelection();requestAnimationFrame(clearSelection)}},{capture:true,passive:true});
  doc.addEventListener('touchmove',e=>{if(touchHas(e,activeTouch)){e.preventDefault();clearSelection()}},{capture:true,passive:false});
  for(const event of ['touchend','touchcancel'])doc.addEventListener(event,e=>{if(touchHas(e,activeTouch)){e.preventDefault();release(event==='touchend');clearSelection()}},{capture:true,passive:false});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])doc.addEventListener(event,e=>{if(activePointer!==null&&e.pointerId===activePointer)release(event==='pointerup')},{capture:true});
 }
 return {
 bind(panel,s){
  if(owner!==s)castVisual={charge:0,power:.5};
  release();owner=s;lastCheckpoint=performance.now();
  const reel=panel.querySelector('#fishReel'),cast=panel.querySelector('#fishCast');clearSelection();
  bindAnglerChart(panel,s);
  for(const node of [reel,cast].filter(Boolean)){
   const active=node===reel?reelActive:castActive,touchCapable=('ontouchstart' in globalThis)||(globalThis.navigator?.maxTouchPoints||0)>0;
   node.addEventListener('touchstart',e=>{if(!active())return;e.preventDefault();clearSelection();if(hasOwner()||!e.changedTouches.length)return;activeTouch=e.changedTouches[0].identifier;press(node)},{passive:false});
   node.addEventListener('pointerdown',e=>{if(!active()||(e.pointerType==='touch'&&touchCapable))return;e.preventDefault();clearSelection();if(e.button!==0||hasOwner())return;activePointer=e.pointerId;try{node.setPointerCapture(e.pointerId)}catch{}press(node)},{passive:false});
   node.addEventListener('keydown',e=>{if(active()&&(e.code==='Space'||e.code==='Enter')){e.preventDefault();if(!hasOwner()){activeKey=true;press(node)}}});
   node.addEventListener('keyup',e=>{if(activeKey&&(e.code==='Space'||e.code==='Enter')){e.preventDefault();release(true)}});
   node.addEventListener('blur',()=>{if(activeKey)release()});
  }
  const details=panel.querySelector('.tackleSettings');if(details)details.addEventListener('toggle',()=>preferences.set(s,{open:details.open}));
  panel.querySelectorAll('[data-fish-art]').forEach(c=>drawFishSpecimen(c.getContext('2d'),c.dataset.fishArt,0,0,c.width,c.height));
  panel.querySelectorAll('[data-tackle-art]').forEach(c=>fishingItemIcon(c,c.dataset.tackleArt));
  panel.querySelectorAll('[data-fish="dismiss"],[data-fish-tab="records"],[data-fish-tab="skills"]').forEach(b=>b.addEventListener('click',()=>caught.delete(s)));
  const canvas=panel.querySelector('#fishWater');if(canvas)canvas.addEventListener('pointerdown',e=>{if(s.fishing?.session||chargeStart||caught.get(s))return;const r=canvas.getBoundingClientRect(),scale=Math.min(r.width/600,r.height/390),x=(e.clientX-r.left-(r.width-600*scale)/2)/scale,y=(e.clientY-r.top-(r.height-390*scale)/2)/scale;const positions=[[327,256],[412,180],[491,105]],lane=positions.map(([a,b],i)=>({i,d:(x-a)**2+(y-b)**2})).sort((a,b)=>a.d-b.d)[0].i;panel.querySelector('[data-fish="lane"][data-fish-id="'+lane+'"]')?.click()});
 },
 frame(s,now,reduced=false,checkpoint=null){
  const dt=last===null?0:Math.min(.10,Math.max(0,(now-last)/1000));last=now;
  if(s.menu!=='fishing'||s!==owner||document.hidden){release();if(owner&&s.menu!=='fishing')caught.delete(owner);return false}
  const f=fishingView(s),t=f.session,canvas=document.getElementById('fishWater'),receipt=caught.get(s);
  if(receipt?.revealing&&(reduced||now>=receipt.showAfter)){receipt.revealing=false;return true}
  const $=id=>document.getElementById(id);
  charge=chargeStart?Math.max(0,Math.min(1,(now-chargeStart)/900)):0;castVisual.charge=charge;
  const changeText=(name,value)=>{const e=$(name);if(e&&e.textContent!==value)e.textContent=value};changeText('fishCastText',chargeStart?'Release to cast':'Hold to cast');
  changeText('fishCastHint',chargeStart?Math.round(charge*100)+'% · visual casting power':'Release to throw · tap for quick cast');
  const power=$('fishCastPower'),amount=Math.round(charge*100);if(power&&power.parentElement.getAttribute('aria-valuenow')!==String(amount)){power.style.width=amount+'%';power.parentElement.setAttribute('aria-valuenow',String(amount))}
  if(canvas)drawRiverbank(canvas,f,fishingBand(s),now,castVisual,held,receipt?.revealing?receipt:null,reduced);
  if(t&&dt>=.001){const prior=f.total,oldAngler=anglerView(s),oldRecord=f.records[t.fish]?{...f.records[t.fish]}:null,oldAchievements={...f.achievements},oldBadge=cabinetComplete(f,t.spot);const changed=fishingTick(s,dt,held,t.id);if(changed){release();
    if(f.total===prior+1&&!f.session){const record={...f.records[t.fish]},a=anglerView(s);caught.set(s,{revealing:!reduced,showAfter:now+750,xp:a.xp-oldAngler.xp,level:a.level,levelUp:a.level>oldAngler.level,sale:fishSaleValue(s,t.fish,t.grams),fish:t.fish,grams:t.grams,first:!oldRecord,best:!oldRecord||t.grams>oldRecord.best,record,serial:t.id,contact:t.spot,earned:Object.keys(f.achievements).filter(k=>!oldAchievements[k]).map(k=>ACHIEVEMENTS[k].title).concat(!oldBadge&&cabinetComplete(f,t.spot)?[cabinetBadge(t.spot)+' badge']:[])});if(checkpoint)checkpoint()}
    return true}
   if(now-lastCheckpoint>=1000&&checkpoint){lastCheckpoint=now;checkpoint()}
   const needle=$('fishNeedle'),stamina=$('fishStamina'),percent=Math.round((1-t.stamina)*100),band=fishingBand(s),green=document.querySelector('.fishBand'),gold=$('fishGold');
   if(needle){needle.style.left=t.tension*100+'%';needle.parentElement.setAttribute('aria-valuenow',String(Math.round(t.tension*100)))}
   if(stamina)stamina.style.width=percent+'%';if($('fishProgress'))$('fishProgress').textContent='Landing · '+percent+'%';if($('fishLanded'))$('fishLanded').textContent=percent+'%';
   if(green){green.style.left=band.low*100+'%';green.style.width=(band.high-band.low)*100+'%'}if(gold){gold.style.left=band.goldLow*100+'%';gold.style.width=(band.goldHigh-band.goldLow)*100+'%'}
   if($('fishWindow'))$('fishWindow').textContent=(band.stage+1)+' / '+band.stages;if($('fishTime')){$('fishTime').textContent=Math.ceil(band.left)+'s';$('fishTime').dataset.urgent=band.left<=5?'true':'false'}
   if($('fishAlign'))$('fishAlign').style.width=Math.min(100,band.secure/band.hold*100)+'%';if($('fishAlignText'))$('fishAlignText').textContent=band.secure.toFixed(1)+' / '+band.hold.toFixed(1)+'s';
   document.querySelectorAll('.fishPips i').forEach((el,i)=>{el.classList.toggle('secured',i<band.stage);el.classList.toggle('current',i===band.stage)});
   if($('fishTensionHint')){const hint=$('fishTensionHint');hint.textContent=band.shift<.90?'Zone moving':t.tension>band.high?'Release!':t.tension<band.low?'Hold to raise':t.tension>=band.goldLow&&t.tension<=band.goldHigh?'Perfect alignment':'In the safe zone';hint.dataset.danger=t.tension>band.high||t.tension<band.low?'true':'false'}

  }return false;
 }
 }
}
