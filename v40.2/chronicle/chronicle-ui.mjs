import {ionaOptionals,ionaRemaining} from './iona-optionals.mjs';
import {View3D,projectWorld} from './view3d.mjs';
import * as A from './world-art.mjs';
import {portrait} from './art-bridge.mjs';
import {teaserMaps,P,N,I} from './chronicle-maps.mjs';
import {silverwingSprite} from './silverwing.mjs';
import * as C from './chronicle-core.mjs';
import {makeIona,startSoloBattle,soloTurn,soloInfo,healIona,supply} from './chronicle-solo.mjs';
import {equip,memberStats,PARTY_EQUIPMENT} from './party.mjs';
const $=id=>document.getElementById(id);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const directions={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const factory=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
class ChronicleView extends View3D{
 spriteTexture(pal,dir,phase,walk,sleep=false,mounted=false,animal=false,npcLook=null){
  if(pal==='silverwing'){const i=Math.floor(phase*(walk?1:.30))%4,key=pal+':'+dir+':'+(walk?'walk':'idle')+':'+i;let c=this.sprites.get(key);if(!c){c=factory(48,48);silverwingSprite(c,dir,i,walk);this.sprites.set(key,c)}return c;}
  return super.spriteTexture(pal,dir,phase,walk,sleep,mounted,animal,npcLook);
 }
}
export function boot(story,guest,entry){
 const full=true,chapterTitles=['The Oldest Instruction','North Without a Pass','The Road Still Stands','The North Lantern Refuge','Floodward Path','The Two Lanterns','The Unwritten Vow','Names Have Witnesses'],allMaps={presentArchive:teaserMaps.presentArchive,pastRoom:teaserMaps.pastRoom,firstMeeting:teaserMaps.firstMeeting,...story.maps},c=$('world'),fx=$('memoryFx'),fctx=fx.getContext('2d'),view=new ChronicleView(c,factory);
 view.presentation={renderFactor:1,ambientEffects:true};view.follow=.28;
 let state=C.fresh(),mapId='farewell',hero={x:12,y:11,dir:'up'},vis={x:12,y:11},palette='cael',path=[],arrival=null,stepAt=0,walking=false,snap=true;
 let optionalId=null,dialog=null,animation=null,inputLocked=false,lastDraw=0,privateBattle=null,puzzleState=null,toastTimer=null,closed=false,clockStart=performance.now(),sceneTime=performance.now();
 const snapshot=()=>state.flash?{flash:C.copy(state.flash),phase:state.phase}:null;
 const save=()=>{if(closed)return;try{if(state.flash&&['awake','past','meeting'].includes(state.phase)){state.flash.map=mapId;state.flash.x=hero.x;state.flash.y=hero.y;state.flash.dir=hero.dir;}guest.save(snapshot())}catch{}};
 function exitToCampaign(completed=false){save();if(!guest.result(completed,snapshot())){showToast('Unable to return safely. Please try again.');return;}closed=true;location.replace('../');}
 window.addEventListener('pagehide',()=>{if(!privateBattle&&!puzzleState)save()});
 const map=()=>allMaps[mapId],task=()=>full&&state.flash?(optionalId?ionaOptionals.find(q=>q.id===optionalId)?.steps[state.flash.optional?.[optionalId]||0]:story.tasks[state.flash.stage])||null:null;
 function showToast(msg){$('toast').textContent=msg;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2800)}
 function say(speaker,pal,lines,finish=()=>{},choices=null){
  path=[];arrival=null;dialog={speaker,pal,lines:Array.isArray(lines)?lines:[lines],i:0,finish,choices};$('dialog').hidden=false;$('speaker').textContent=speaker;$('dialogEra').textContent=['past','awake','meeting'].includes(state.phase)?'EARLIER YEARS':'PRESENT DAY';
  try{portrait($('portrait'),pal||'iona')}catch{}updateDialog();updateControls();
 }
 function updateDialog(){if(!dialog)return;const {lines,i,choices}=dialog;$('line').textContent=lines[i];$('line').scrollTop=0;$('page').textContent=(i+1)+' / '+lines.length;const last=i===lines.length-1;$('next').hidden=!!(last&&choices);$('next').innerHTML=(last?'Done':'Continue')+' <span>›</span>';$('options').replaceChildren();if(last&&choices)for(const ch of choices){const b=document.createElement('button');b.textContent=ch.label;b.onclick=()=>{const d=dialog;closeDialog();ch.run?.();};$('options').append(b)}}
 function closeDialog(){dialog=null;$('dialog').hidden=true;$('options').replaceChildren();updateControls();}
 $('next').onclick=()=>{if(!dialog)return;if(dialog.i<dialog.lines.length-1){dialog.i++;updateDialog()}else{const d=dialog;closeDialog();d.finish?.()}};
 function setScene(id,x,y,pal=palette,dir='down'){
  if(!allMaps[id])return false;mapId=id;palette=pal;hero={x,y,dir};vis={x,y};path=[];arrival=null;stepAt=0;snap=true;sceneTime=performance.now();updateControls();return true;
 }
 function resize(){const r=c.parentElement.getBoundingClientRect();const w=Math.max(300,Math.round(r.width)),h=Math.max(220,Math.round(r.height));if(c.width!==w||c.height!==h){c.width=fx.width=w;c.height=fx.height=h;snap=true;}}
 new ResizeObserver(resize).observe($('scene'));resize();
 function travelTarget(id){
  if(mapId===id)return null;const seen=new Set([mapId]),queue=[{id:mapId,first:null}];
  for(let k=0;k<queue.length;k++){const a=queue[k],m=allMaps[a.id];for(const p of m?.portals||[]){if(seen.has(p.to)||!allMaps[p.to])continue;const first=a.first||p;if(p.to===id)return first;seen.add(p.to);queue.push({id:p.to,first})}}return null;
 }
 const goal=()=>{
  if(state.phase==='farewell')return {id:'iona',x:11,y:10,label:'Talk to Iona',adjacent:true};
  if(state.phase==='road')return {id:'roadMarker',x:15,y:11,label:'Inspect the survey marker',adjacent:true};
  if(state.phase==='town')return {...map().portals.find(p=>p.id==='archiveDoor'),label:'Enter the City Archive',portal:true};
  if((state.phase==='reunion'||state.phase==='deferred'||state.phase==='returned')&&mapId==='presentArchive')return {id:'iona',x:8,y:5,label:state.phase==='returned'?'Talk to Iona':'Talk to Iona',adjacent:true};
  if(state.phase==='awake'&&full)return {id:'wakeDesk',x:9,y:4,label:'Read the apprenticeship notebook',adjacent:true};
  if(['returned','deferred'].includes(state.phase)&&mapId!=='presentArchive')return null;
  if(state.phase==='past'){const t=task();if(!t)return null;if(t.map!==mapId){const p=travelTarget(t.map);if(p)return {...p,label:p.label,portal:true}}
   return {...t,label:t.label||t.title,adjacent:true};
  }return null;
 };
 function nearest(g){return !g||Math.abs(hero.x-g.x)+Math.abs(hero.y-g.y)<=(g.adjacent?1:0)}
 function moveTo(g,onArrive=()=>{}){
  if(!g||inputLocked||dialog||animation||privateBattle||puzzleState)return;
  if(nearest(g)){onArrive();return;}
  const m=map(),occupants=(m.npcs||[]).filter(n=>!(n.x===hero.x&&n.y===hero.y));
  const route=C.routeTo(m,hero,g,{adjacent:!!g.adjacent,occupants});
  if(!route){showToast('Find a clear approach to '+g.label+'.');return;}
  path=route;arrival=onArrive;stepAt=0;updateControls();
 }
 function step(dx,dy){
  if(inputLocked||dialog||animation||privateBattle||puzzleState)return;
  path=[];arrival=null;const x=hero.x+dx,y=hero.y+dy;
  if(C.walkable(map(),x,y)){hero.dir=dx===1?'right':dx===-1?'left':dy===1?'down':'up';hero.x=x;hero.y=y;stepAt=performance.now();
   const p=map().portals.find(a=>a.x===hero.x&&a.y===hero.y);if(p)usePortal(p);updateControls();if(full)save();}
 }
 function usePortal(p){
  if(!p||!allMaps[p.to]||p.to==='presentArchive')return;
  if(state.phase==='town'&&p.to==='presentArchive'){state.phase='reunion';setScene(p.to,p.tx,p.ty,'cael');return;}
  if(['reunion','deferred','returned'].includes(state.phase)&&p.to==='meridian'){state.phase='town';setScene(p.to,p.tx,p.ty,'cael');return;}
  if(full&&['awake','past','meeting'].includes(state.phase)){
   if(state.phase==='awake'){showToast('Read Iona’s notebook before leaving.');return;}
   setScene(p.to,p.tx,p.ty,'iona');if(!state.flash.discovered.includes(p.to))state.flash.discovered.push(p.to);save();return;
  }
  showToast('That path is outside Iona’s memory.');
 }
 function action(){
  if(dialog||inputLocked||animation||privateBattle||puzzleState)return;
  const g=goal();if(g&&!nearest(g)){moveTo(g,action);return;}
  if(g?.portal){usePortal(g);return;}
  switch(state.phase){case 'awake':beginPast();break;case 'past':if(!task()&&state.flash.mainSeen)ending();else playTask();break;}

 }
 function updateControls(){
  const room=map()?.short||map()?.name||'';$('place').textContent=room;
  const past=['awake','past','meeting'].includes(state.phase)||animation?.kind==='flash'&&animation.switched;
  $('era').textContent=past?'MEMORY · Years before the Ninth Bell':'Iona · The Unwritten Vow';
  $('chapterLabel').textContent=past?(full&&task()?optionalId?'OPTIONAL MEMORY':'CHRONICLE '+task().chapter+' · '+chapterTitles[task().chapter-1].toUpperCase():'IONA · COMPANION CHRONICLE'):state.phase==='farewell'||state.phase==='departure'?'AFTER THE CHAPTER VIII ENDING':'OPTIONAL COMPANION STORY';
  const g=goal(),t=task(),phase=state.phase;
  const objective={farewell:'Iona has something to say.',departure:'Iona leaves the road.',road:'Continue a little farther north.',courier:'A messenger approaches.',letter:'A letter from Iona',town:'Return to the City Archive.',reunion:'Find Iona in her old rooms.',invite:'Iona: The Unwritten Vow',deferred:'Iona has rejoined the party.',flashback:'A memory returns…',awake:full?'A morning in the archive.':'Iona wakes in the past.',meeting:'A familiar face.',returned:'The present awaits.'};
  $('objective').textContent=past&&phase==='past'?(t?.title||'Return to the archive'):objective[phase]||'Life before the Ninth Bell';
  const desc={farewell:'She stops beside the northern road after the chapter closes.',departure:'Watch her leave. Taran remains with Cael.',road:'Inspect the survey marker. The story messenger will arrive after this sample Chapter IX objective.',courier:'A silver-wing courier brings a personal letter.',letter:'Optional story opened. Fast travel is available back to Meridian.',town:'East of the market fountain, enter the City Archive.',reunion:'Her old rooms are where Cael first met her.',invite:'An included story expansion. No actual payment.',deferred:'Visit her rooms again whenever you like. No story penalty.',flashback:'The archive fades into the memory.',awake:full?'Read the apprentice’s notebook, then head north.':'Spoiler-free cutoff. Her full questline is kept private.',returned:'Iona is back with Cael and Taran. The Chronicle remains replayable.'};
  $('detail').textContent=phase==='past'?(t?.hint||'Follow the northern trail.'):desc[phase]||'The memory unfolds.';
  $('partyLabel').textContent=past?'Iona · Solo memory':state.sample.party.map(x=>x==='Cael Venn'?'Cael':x).join(' · ');
  const busy=inputLocked||!!animation||!!dialog||!$('invite').hidden||!!privateBattle||!!puzzleState;
  $('route').hidden=busy||!g||nearest(g);
  $('route').onclick=()=>moveTo(g,action);
  $('action').disabled=busy||(!g&&!['letter','awake'].includes(phase)&&!state.flash?.mainSeen);
  $('action').innerHTML=(phase==='letter'?'Fast travel to Meridian':phase==='awake'&&!full?'Preview complete':g?.label||(state.flash?.mainSeen?'Return to present':'Continue'))+' <span>›</span>';
  $('leave').hidden=!full||!['past','awake'].includes(phase)||busy;
  $('whiteEdge').style.opacity=past?'1':'0';
  $('sceneHint').textContent=past?'MEMORY · IONA':phase==='courier'?'A LETTER ARRIVES':'';
  document.querySelectorAll('[data-dir]').forEach(b=>b.disabled=busy);
  $('footer').hidden=!!animation;$('replay').textContent=past?'Memory journal':'Chronicles';
  $('note').textContent='Memory progress is separate from the main campaign.';
 }
 $('action').onclick=action;$('leave').onclick=()=>say('Iona','iona',['We can leave the memory here. It will wait until you return.'],()=>{},[{label:'Return to present · save memory',run:()=>{if(state.flash?.mainSeen){state.flash.done=true;state.phase='returned';exitToCampaign(true)}else exitToCampaign(false)}},{label:'Stay in the memory',run:()=>{}}]);
 document.querySelectorAll('[data-dir]').forEach(b=>{let timer=null;const d=directions[b.dataset.dir];b.onpointerdown=e=>{e.preventDefault();step(...d);timer=setInterval(()=>step(...d),170);try{b.setPointerCapture(e.pointerId)}catch{}};const off=()=>clearInterval(timer);b.onpointerup=off;b.onpointercancel=off;b.onlostpointercapture=off;b.onclick=e=>{if(e.detail===0)step(...d)}});
 window.addEventListener('keydown',e=>{const d=({ArrowUp:directions.up,ArrowDown:directions.down,ArrowLeft:directions.left,ArrowRight:directions.right,w:directions.up,s:directions.down,a:directions.left,d:directions.right})[e.key];if(d){e.preventDefault();step(...d)}else if(e.key==='Enter'&&!e.repeat){if(dialog)$('next').click();else action();}});
 c.addEventListener('pointerup',e=>{if(inputLocked||dialog||animation||privateBattle||puzzleState||!view.camera)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*c.width/r.width,y=(e.clientY-r.top)*c.height/r.height,g=goal();let hit=view.pick(x,y);
  if(g&&hit&&hit.id===g.id){moveTo(g,action);return}
  if(hit?.kind==='portal'){const p=map().portals.find(t=>t.id===hit.id);if(p){moveTo(p,()=>usePortal(p));return}}
  const p=view.groundAt(x,y);if(!p)return;const target={x:Math.floor(p.x),y:Math.floor(p.z??p.y),label:'this place'};
  if(g&&Math.hypot(target.x-g.x,target.y-g.y)<1.65){moveTo(g,action);return}
  if(C.walkable(map(),target.x,target.y))moveTo(target);
 });
 $('later').onclick=()=>exitToCampaign(false);
 let bookTimer=null,bookCloseTimer=null;
 function playBookDream(){
  $('invite').hidden=true;inputLocked=true;const el=$('bookOpen');el.hidden=false;el.className='overlay book-overlay';void el.offsetHeight;el.classList.add('opening');updateControls();
  clearTimeout(bookTimer);clearTimeout(bookCloseTimer);
  const read=$('readMemory');read.disabled=true;bookTimer=setTimeout(()=>{read.disabled=false;read.focus({preventScroll:true});},1100);
  read.onclick=()=>{read.disabled=true;el.classList.add('closing');bookCloseTimer=setTimeout(()=>{el.hidden=true;el.className='overlay book-overlay';inputLocked=false;beginFlash();save();},325);};
  $('bookBack').onclick=()=>exitToCampaign(false);
 }
 $('accept').onclick=playBookDream;
 function beginFlash(forceNew=false){
  const resume=false;
  if(!C.startFlash(state,resume)){state.phase='invite';C.startFlash(state,resume);}
  if(resume){state.phase='past';setScene(state.flash.map,state.flash.x,state.flash.y,'iona',state.flash.dir);save();showToast('Resuming Iona’s memory.');return;}
  setScene('presentArchive',8,4,'cael','down');animation={kind:'flash',start:performance.now(),duration:5700,switched:false,stood:false,target:null};inputLocked=true;$('skip').hidden=false;$('cinemaCaption').textContent='The memory returns…';updateControls();
 }
 function wakeNow(){
  animation=null;inputLocked=false;resetFx();$('skip').hidden=true;C.awakened(state);state.phase='awake';setScene('pastRoom',3,5,'iona','down');$('whiteEdge').style.opacity=1;
  if(!full){$('cinemaCaption').textContent='Years before the Ninth Bell…';showToast('The Unwritten Vow · Spoiler-free preview ends here.');}
  else {say('Iona','iona',['Morning. I am late for the apprentice register again.','I must find Keeper Ren before he starts sealing the day’s ledgers.'],()=>{save();updateControls()})}
  save();updateControls();
 }
 function resetFx(){c.style.transform='';c.style.transformOrigin='50% 50%';$('memoryLight').style.opacity='0';$('cinemaCaption').textContent='';fctx.clearRect(0,0,fx.width,fx.height);}
 function finishAnimation(instant=false){
  if(!animation)return;const kind=animation.kind;animation=null;inputLocked=false;resetFx();$('skip').hidden=true;
  if(kind==='flash'){wakeNow()}
  else if(kind==='meeting'){canonTalk()}
  else if(kind==='return'){state.flash.mainSeen=true;state.phase='past';state.flash.done=false;if(ionaRemaining(state.flash)>0){ending();return;}state.flash.done=true;state.phase='returned';exitToCampaign(true);return;}
  updateControls();save();
 }
 $('skip').onclick=()=>finishAnimation(true);
 function beginPast(){if(!full)return;state.phase='past';state.flash.stage=0;state.flash.solo??=makeIona();say('Iona','iona',['There is an appointment in the ledger. Keeper Ren, north of the room. I should go.'],()=>{save();updateControls();});}
 function ending(){const n=ionaRemaining(state.flash);say('Iona','iona',[n?`${n} optional quest lines remain. You can stay to finish the memory, or come back later. Your progress is saved.`:'Every optional quest is complete. The present awaits.'],()=>{},[{label:'Return to present',run:()=>{state.flash.done=true;state.phase='returned';exitToCampaign(true)}},{label:'Stay in the memory',run:()=>{state.phase='past';save();updateControls();}}]);}
 const progressTask=(extra={})=>{
  const t=task();if(!t)return;if(optionalId){state.flash.optional??={};const q=ionaOptionals.find(q=>q.id===optionalId),n=(state.flash.optional[optionalId]||0)+1;state.flash.optional[optionalId]=n;if(n>=q.steps.length){optionalId=null;showToast('Optional quest complete · '+q.title);}save();updateControls();return;}state.flash.journal.push({id:t.id,title:t.title,done:true});state.flash.flags[t.id]=true;Object.assign(state.flash.flags,extra);
  if(t.supply){healIona(state.flash.solo);supply(state.flash.solo,t.supply);}if(t.gear){const bag=state.flash.solo.members.iona.inventory;bag[t.gear]=(bag[t.gear]||0)+1;showToast(t.gear+' added to Iona’s memory bag.');}
  state.flash.stage++;const next=task();save();if(next&&next.chapter!==t.chapter)showToast('CHRONICLE '+next.chapter+' · '+chapterTitles[next.chapter-1]);if(state.flash.stage>=story.tasks.length){canonMeeting();return;}showToast('Objective complete · '+t.title);updateControls();
 };
 function canonMeeting(){
  state.phase='meeting';setScene('pastArchive',8,4,'iona','down');
  animation={kind:'meeting',start:performance.now(),duration:4200,switched:false,cameoPath:null};inputLocked=true;$('cinemaCaption').textContent='Years later…';$('skip').hidden=false;updateControls();save();
 }
 function canonTalk(){
  setScene('firstMeeting',8,4,'iona','down');say('Iona','iona',story.canonMeeting,()=>{animation={kind:'return',start:performance.now(),duration:4200,switched:false};inputLocked=true;$('cinemaCaption').textContent='Back to the present…';$('skip').hidden=false;updateControls();});
 }
 function playTask(){
  const t=task();if(!t||t.map!==mapId)return;
  if(t.type==='battle'){say(t.speaker||'Iona','iona',t.lines,()=>showBattle(t));return}
  if(t.type==='puzzle'){say(t.speaker||'Iona',t.pal||'iona',t.lines,()=>showPuzzle(t));return}
  const result=t.record||{};
  if(t.type==='choice'){say(t.speaker||'Iona',t.pal||'iona',t.lines,()=>{},t.options.map(o=>({label:o.label,run:()=>say('Iona','iona',o.response,()=>progressTask({[t.id+'Choice']:o.id}))})));return;}
  say(t.speaker||'Iona',t.pal||'iona',t.lines,()=>progressTask(result));
 }
 function showPuzzle(t){
  puzzleState={t,entered:[],mistakes:0};const el=$('puzzle');el.hidden=false;const box=document.createElement('div');box.className='puzzle-card';const h=document.createElement('h2');h.textContent=t.puzzle.title;const p=document.createElement('p');p.textContent=t.puzzle.clue;const read=document.createElement('p');read.textContent='Sequence: —';const grid=document.createElement('div');grid.className='puzzle-grid';const reset=document.createElement('button');reset.textContent='Clear sequence';reset.onclick=()=>{puzzleState.entered=[];read.textContent='Sequence: —';grid.querySelectorAll('button').forEach(b=>b.classList.remove('lit'))};
  for(const token of t.puzzle.tokens){const b=document.createElement('button');b.textContent=token.label;b.onclick=()=>{if(!puzzleState||puzzleState.entered.length>=t.puzzle.answer.length)return;const n=puzzleState.entered.push(token.id);b.classList.add('lit');read.textContent='Sequence: '+puzzleState.entered.map(id=>t.puzzle.tokens.find(a=>a.id===id)?.label||id).join(' · ');
   if(n===t.puzzle.answer.length){if(puzzleState.entered.every((x,i)=>x===t.puzzle.answer[i])){puzzleState=null;el.hidden=true;progressTask();say('Iona','iona',t.puzzle.success||['There. The pieces fit.'],()=>updateControls());}else{puzzleState.mistakes++;read.textContent+=' — not quite; reconsider the order and clear.';}}};grid.append(b)}
  box.append(h,p,grid,read,reset);el.replaceChildren(box);updateControls();
 }
 function showBattle(t){
  if(!state.flash.solo)state.flash.solo=makeIona();const s=state.flash.solo,v=startSoloBattle(s,t.enemy);if(!v){showToast('Unable to begin encounter. Try again.');return;}
  privateBattle={t,s,v,lock:false,heroHP:v.members[0].hp,foeHP:v.enemy.hp,log:v.enemy.name+' blocks the way.'};renderBattle();
 }
 function renderBattle(){
  const b=privateBattle;if(!b)return;const el=$('battle');el.hidden=false;const t=b.t,v=b.v,m=v.members[0],e=v.enemy;
  el.innerHTML='<div class="puzzle-card"><h2>'+t.enemy.name+'</h2><div class="battle-field"><img class="battler foe" src="./artpack/battlers/'+(t.enemy.art||'lantern-wisp')+'-idle.png"><img class="battler iona" src="./artpack/battlers/iona-idle.png"></div><div class="battle-stats"><div>'+e.name+' · '+b.foeHP+'/'+e.maxHp+'<div class="bar foeBar"><i style="width:'+100*b.foeHP/e.maxHp+'%"></i></div></div><div>Iona · '+b.heroHP+'/'+m.maxHp+'<div class="bar"><i style="width:'+100*b.heroHP/m.maxHp+'%"></i></div>Charge '+m.gauge+'%</div></div><div class="battle-log"></div><div class="battle-actions"></div></div>';
  el.querySelector('.battle-log').textContent=b.log;for(const [id,label] of [['strike','Staff attack'],['ward','Ward'],['magic','Resonance'],['special','Lantern Rain'],['food','Use tonic'],['heal','Restore'],['flee','Retreat']])if(v.can[id]||['strike','ward','magic'].includes(id)){const button=document.createElement('button');button.textContent=label;button.disabled=b.lock||!v.can[id];button.onclick=()=>battleAction(id);el.querySelector('.battle-actions').append(button)}
  updateControls();
 }
 function syncBattleBars(){
 const b=privateBattle;if(!b)return;const rows=$('battle').querySelectorAll('.battle-stats>div'),m=b.v.members[0],e=b.v.enemy;
 if(rows[0]){rows[0].firstChild.textContent=e.name+' · '+b.foeHP+'/'+e.maxHp;rows[0].querySelector('i').style.width=100*b.foeHP/e.maxHp+'%';}
 if(rows[1]){rows[1].firstChild.textContent='Iona · '+b.heroHP+'/'+m.maxHp;rows[1].querySelector('i').style.width=100*b.heroHP/m.maxHp+'%';}
 }
 async function battleAction(id){
  const b=privateBattle;if(!b||b.lock)return;b.lock=true;const out=soloTurn(b.s,id,b.t.enemy,b.v.turn);if(!out){b.lock=false;renderBattle();return}
  const el=$('battle'),log=x=>{b.log=x;const a=el.querySelector('.battle-log');if(a)a.textContent=x;},wait=ms=>new Promise(r=>setTimeout(r,ms));
  el.querySelectorAll('button').forEach(x=>x.disabled=true);
  for(const e of out.events){if(!privateBattle)return;if(e.type==='player'){log('Iona · '+id);const img=el.querySelector('.iona');img.src='./artpack/battlers/iona-action.png';img.classList.add('lunge');await wait(650);b.foeHP=Math.max(0,b.foeHP-e.damage);if(e.heal)b.heroHP=Math.min(b.v.members[0].maxHp,b.heroHP+e.heal);syncBattleBars();await wait(850);img.classList.remove('lunge');img.src='./artpack/battlers/iona-idle.png';}
   if(e.type==='enemy'){log(b.t.enemy.name+' · '+e.action);await wait(300);const img=el.querySelector('.foe');img.src='./artpack/battlers/'+(b.t.enemy.art||'lantern-wisp')+'-action.png';img.classList.add('lunge');await wait(650);b.heroHP=Math.max(0,b.heroHP-e.damage);syncBattleBars();await wait(850);img.classList.remove('lunge');}
  }
  b.v=out.after;b.heroHP=out.after.members[0].hp;b.foeHP=out.after.enemy.hp;b.lock=false;
  if(out.result==='victory'){privateBattle=null;el.hidden=true;healIona(b.s);progressTask();say('Iona','iona',b.t.victory||['The path is clear.'],()=>updateControls());return}
  if(out.result==='defeat'||out.result==='flee'){privateBattle=null;el.hidden=true;showToast('Iona withdrew safely. Try again when ready.');updateControls();return;}
  b.log='Turn complete. Read the enemy stance and choose a skill.';renderBattle();
 }
 function entities(now){
  let list=(map()?.npcs||[]).map(n=>({id:n.id,name:n.name,x:n.x,z:n.y,pal:n.palette,dir:'down',walk:false}));
  const elapsed=animation?now-animation.start:0,phase=state.phase;
  const add=(id,x,z,pal,dir='down',more={})=>list.push({id,name:id==='iona'?'Iona':id==='taran'?'Taran':id==='cael'?'Cael':id==='courier'?'Moonfeather courier':undefined,x,z,pal,dir,...more});
  if(mapId==='farewell'){add('taran',13.5,12.4,'taran','up',{id:'companion'});if(phase==='farewell')add('iona',11,10,'iona','down');if(animation?.kind==='departure'){const q=clamp(elapsed/animation.duration);add('iona',lerp(11,9,smooth(q*4)),lerp(10, .1,q),'iona','up',{walk:true,previewOpacity:1-smooth((q-.88)*8)});}}
  if(mapId==='courierRoad'){add('taran',13.4,hero.y+1,'taran','left',{id:'companion'});if(animation?.kind==='courier'){let t=smooth(elapsed/animation.duration);add('courier',lerp(3,10.0,t),13.3,'silverwing','right',{mounted:true,walk:t<.99});}else if(['courier','letter'].includes(phase))add('courier',10,13.3,'silverwing','right',{mounted:true});}
  if(mapId==='presentArchive')add('iona',8,5,'iona','up');
  if(mapId==='pastRoom'&&animation?.kind==='flash'&&!animation.stood)add('sleepIona',2.6,2.62,'iona','down',{sleep:true,h:.58});
  if(phase==='meeting'&&mapId==='firstMeeting'){
   const a=animation?.kind==='meeting'?animation:null,path=a?.cameoPath||[{x:8,y:5}];let k=a?clamp((elapsed-1320)/2650)*(path.length-1):path.length-1;
   const v=path[Math.floor(k)],n=path[Math.min(path.length-1,Math.ceil(k))];add('cael',lerp(v.x,n.x,k-Math.floor(k)),lerp(v.y,n.y,k-Math.floor(k)),'cael',n.x>v.x?'right':n.x<v.x?'left':n.y>v.y?'down':'up',{walk:!!a&&k<path.length-1});
  }
  return list;
 }
 function frame(now){
  requestAnimationFrame(frame);if(closed||now-lastDraw<32)return;const dt=lastDraw?Math.min(now-lastDraw,80):32;lastDraw=now;
  if(path.length&&(!stepAt||now-stepAt>=140)&&!animation&&!dialog&&!privateBattle&&!puzzleState){const n=path.shift();hero.dir=n.x>hero.x?'right':n.x<hero.x?'left':n.y>hero.y?'down':'up';hero.x=n.x;hero.y=n.y;stepAt=now;if(!path.length&&!privateBattle&&!puzzleState)save();if(!path.length&&arrival){let a=arrival;arrival=null;setTimeout(a,130);}updateControls();}
  vis.x+=Math.min(1,dt/85)*(hero.x-vis.x);vis.y+=Math.min(1,dt/85)*(hero.y-vis.y);walking=!!path.length||Math.hypot(vis.x-hero.x,vis.y-hero.y)>.05;
  let cinema=null,sceneAnim=animation,q=sceneAnim?clamp((now-sceneAnim.start)/sceneAnim.duration):0;
  if(sceneAnim?.kind==='flash'){
   let t=(now-sceneAnim.start)/1000;
   if(t>=2.64&&!sceneAnim.switched){sceneAnim.switched=true;setScene('pastRoom',3,4,'iona','down');$('era').textContent='MEMORY · Years before the Ninth Bell';$('cinemaCaption').textContent='Years before…';}
   if(t>=4.45&&!sceneAnim.stood){sceneAnim.stood=true;hero={x:3,y:5,dir:'down'};vis={x:3,y:5};}
   if(sceneAnim.switched&&!sceneAnim.stood)cinema={hideHero:true,camera:{x:3,z:3.8},scaleFactor:1};
   else if(!sceneAnim.switched)cinema={camera:{x:8,z:6.2},scaleFactor:1};
  }
  if(sceneAnim?.kind==='meeting'&&q>.31&&!sceneAnim.switched){
   sceneAnim.switched=true;setScene('firstMeeting',8,4,'iona','down');sceneAnim.cameoPath=[{x:7,y:11},...(C.routeTo(map(),{x:7,y:11},{x:8,y:4},{adjacent:true})||[])];
  }
  if(sceneAnim?.kind==='meeting')cinema={camera:{x:8.5,z:7.6},scaleFactor:1};
  
  try{view.draw({map:mapId,mapGeometry:map(),hero:{x:vis.x,z:vis.y,pal:palette,dir:hero.dir,stride:now/90},entities:entities(now),time:now/1000,walking,snap,cinema});snap=false;}catch(err){console.error('Chronicle view:',err);closed=true;return;}
  if(full&&state.flash&&['past','awake'].includes(state.phase)&&!privateBattle)state.flash.activeMs+=dt;
  if(sceneAnim){paintAnimation(sceneAnim,q,now);if(q>=1)finishAnimation();}
 }
 function paintAnimation(a,q,now){
  const t=(now-a.start)/1000,W=c.width,H=c.height;
  if(a.kind==='flash'){
   if(!a.switched){if(!a.target){const p=view.screen(projectWorld(8.5,5.53,1.13));a.target={x:p.x/W*100,y:p.y/H*100};}c.style.transformOrigin=a.target.x+'% '+a.target.y+'%';
    c.style.transform='scale('+lerp(1,2.7,smooth(t/2.25))+')';$('memoryLight').style.setProperty('--mx',a.target.x+'%');$('memoryLight').style.setProperty('--my',a.target.y+'%');$('memoryLight').style.opacity=smooth((t-1.05)/1.45);
   }else{c.style.transformOrigin='46% 42%';c.style.transform='scale('+lerp(2.37,1,smooth((t-2.8)/2.18))+')';$('memoryLight').style.opacity=1-smooth((t-2.86)/1.63);$('whiteEdge').style.opacity=smooth((t-3.4)/1.5);}
   fctx.clearRect(0,0,W,H);const strength=Math.sin(Math.PI*clamp(t/4.9));for(let i=0;i<34;i++){let r=i*2.399+t*.33,cx=(a.target?.x??50)/100*W,cy=(a.target?.y??42)/100*H,dist=(9+i*3.7)*(1+t*.33),x=cx+Math.cos(r)*dist,y=cy+Math.sin(r)*dist*.67-t*3;let alpha=clamp(strength*(.25+(i%4)*.12));fctx.fillStyle='rgba(255,253,237,'+alpha+')';let sz=1+i%3;fctx.fillRect(x,y,sz,sz);if(i%5===0){fctx.fillStyle='rgba(226,243,255,'+(alpha*.4)+')';fctx.fillRect(x-2,y+1,sz+5,1);}}
  }else if(a.kind==='departure')$('cinemaCaption').textContent=q<.64?'Iona leaves the road to settle an old vow.':'Continue with Taran.';
  else if(a.kind==='courier')$('cinemaCaption').textContent=q<.72?'A silver-wing messenger rides up…':'The rider has something for Cael.';
  else if(a.kind==='meeting'){$('memoryLight').style.opacity=q<.31?smooth(q/.31):1-smooth((q-.31)/.25);$('whiteEdge').style.opacity=1;$('cinemaCaption').textContent=q<.7?'Years later · City Archive':'The first meeting.';}
  else if(a.kind==='return'){$('memoryLight').style.opacity=smooth(q*2);$('whiteEdge').style.opacity=1-q;}
 }
 function openJournal(){
  if(animation||privateBattle||puzzleState||dialog||!$('invite').hidden)return;
  const el=$('journal');if(!el)return;
  el.hidden=false;inputLocked=true;const body=$('journalBody');body.replaceChildren();
  const h=document.createElement('h2');h.textContent=['past','awake','meeting'].includes(state.phase)?'Iona’s memory journal':'Companion Chronicles';body.append(h);
  const p=document.createElement('p');
  if(['past','awake','meeting'].includes(state.phase)){
   p.textContent='Chapter '+(story.tasks[state.flash.stage]?.chapter||8)+' · '+state.flash.stage+'/'+story.tasks.length+' objectives completed · '+ionaRemaining(state.flash)+' optional quest lines remain';body.append(p);for(const q of ionaOptionals){const n=state.flash.optional?.[q.id]||0,b=document.createElement('button');b.disabled=n>=q.steps.length||state.flash.stage<q.unlock;b.textContent=n>=q.steps.length?'✓ '+q.title:state.flash.stage<q.unlock?'Locked until later':q.title+' · '+n+'/'+q.steps.length;b.onclick=()=>{optionalId=q.id;close();};body.append(b);}const main=document.createElement('button');main.textContent='Track main story';main.onclick=()=>{optionalId=null;close();};body.append(main);
   const list=document.createElement('div');list.className='journalList';for(const t of state.flash.journal.slice(-8)){const q=document.createElement('p');q.textContent='✓ '+t.title;list.append(q);}body.append(list);
   if(state.flash.solo){const m=soloInfo(state.flash.solo),bag=document.createElement('div');bag.className='journalList';const head=document.createElement('p');head.textContent='Iona · Level '+m.level+' · HP '+m.hp+'/'+m.maxHp+' · Separate memory equipment';bag.append(head);
   for(const [item,n] of Object.entries(m.inventory)){const b=document.createElement('button');b.textContent=item+' ×'+n+(Object.values(m.equipment).includes(item)?' · Equipped':PARTY_EQUIPMENT[item]?' · Equip':'');b.disabled=!PARTY_EQUIPMENT[item]||Object.values(m.equipment).includes(item);b.onclick=()=>{if(equip(state.flash.solo,item,'iona')){save();el.hidden=true;inputLocked=false;openJournal()}else showToast('Iona cannot equip that yet.');};bag.append(b);}body.append(bag);}
   const pause=document.createElement('button');pause.textContent='Save memory and return to present';pause.onclick=()=>{close();$('leave').click();};body.append(pause);
  }

  const back=document.createElement('button');back.textContent='Close';back.onclick=()=>close();body.append(back);function close(){el.hidden=true;inputLocked=false;updateControls()}updateControls();
 }
 $('replay').onclick=openJournal;
 const progress=guest.restore();
 state.phase='invite';state.letter=true;state.reunited=true;
 setScene('presentArchive',8,4,'cael','down');
 if(progress?.flash&&(!progress.flash.done||progress.flash.mainSeen&&ionaRemaining(progress.flash)>0)){
  state.flash=C.copy(progress.flash);state.phase=progress.phase;
  if(state.flash.mainSeen){state.phase='past';state.flash.done=false;setScene(state.flash.map,state.flash.x,state.flash.y,'iona',state.flash.dir);}
  else if(state.phase==='meeting'||state.flash.stage>=story.tasks.length)canonMeeting();
  else if(state.phase==='flashback'){state.phase='invite';beginFlash(true);}
  else{state.flash.solo??=makeIona();setScene(state.flash.map,state.flash.x,state.flash.y,'iona',state.flash.dir);}
 }else if(entry==='shelf'){beginFlash(true);save();}else playBookDream();
 updateControls();
 requestAnimationFrame(frame);
 return;
}
