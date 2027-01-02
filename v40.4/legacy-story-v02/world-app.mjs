import * as G from './world.mjs';import * as A from './world-art.mjs';
const $=id=>document.getElementById(id),KEY='hollow-meridian-story-v02';let state=G.fresh();
try{let raw=JSON.parse(localStorage.getItem(KEY)||'null');if(G.valid(raw)){state=raw;state.menu=null;}}catch{}
const c=$('world'),ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;const CW=c.width,CH=c.height,T=G.T;
let background=null,loaded=null,heroVis={x:state.hero.x*T,y:state.hero.y*T},companion={...heroVis},camera={x:0,y:0},cameraReady=false,lastMap=null,walkUntil=0,lastStamp=performance.now(),routeToken=0,isRunning=false,dirHeld=null,holdTimer=0,frameNo=0;
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch{}}
function stop(){routeToken++;isRunning=false;clearInterval(holdTimer);holdTimer=0;dirHeld=null;}
function reset(){stop();state=G.fresh();loaded=null;cameraReady=false;state.menu=null;save();renderUI();}
function prepare(){
 const m=G.mapOf(state);background=document.createElement('canvas');background.width=m.w*T;background.height=m.h*T;let b=background.getContext('2d');b.imageSmoothingEnabled=false;
 A.terrain(b,m,0);for(let r of m.walls)A.object(b,r,m,0),r.kind==='wall'||r.kind==='hedge'||r.kind==='water'?A['drawWall']?.(b,r,m):null;
 // walls are drawn by object rendering wrapper below
 for(let r of m.walls){if(r.kind==='wall'){A.pix(b,'#ad8a6e',r.x*T,r.y*T,r.w*T,r.h*T);for(let y=r.y*T;y<(r.y+r.h)*T;y+=6){A.pix(b,'#745c51',r.x*T,y,r.w*T,1);for(let x=r.x*T+((y/6)%2)*6;x<(r.x+r.w)*T;x+=12)A.pix(b,'#8e7260',x,y+1,1,5);}A.pix(b,'#e3c299',r.x*T,r.y*T,r.w*T,2);A.pix(b,'#664b45',r.x*T,(r.y+r.h)*T-2,r.w*T,2);}
 else if(r.kind==='hedge'){for(let x=r.x*T;x<(r.x+r.w)*T;x+=12)for(let y=r.y*T;y<(r.y+r.h)*T;y+=12){A.pix(b,'#365f4c',x,y,12,12);A.pix(b,'#5e8659',x+1,y+1,10,9);A.pix(b,'#91aa6d',x+2,y+1,7,2);}}}
 for(const r of m.objects){A.object(b,r,m,0);}
 loaded=state.map;heroVis={x:state.hero.x*T,y:state.hero.y*T};companion={...heroVis};cameraReady=false;
}
function updateCam(){
 const m=G.mapOf(state),maxX=Math.max(0,m.w*T-CW),maxY=Math.max(0,m.h*T-CH),tx=m.w*T<CW?(m.w*T-CW)/2:Math.min(maxX,Math.max(0,heroVis.x+T/2-CW/2)),ty=m.h*T<CH?(m.h*T-CH)/2:Math.min(maxY,Math.max(0,heroVis.y+T/2-CH/2));
 if(!cameraReady){camera={x:tx,y:ty};cameraReady=true;}else{camera.x+=(tx-camera.x)*.18;camera.y+=(ty-camera.y)*.18;}
}
function frame(now){
 if(loaded!==state.map||!background)prepare();
 const h=state.hero,m=G.mapOf(state),t=now*.001,delta=Math.min(40,now-lastStamp);lastStamp=now;
 const targetX=h.x*T,targetY=h.y*T;
 heroVis.x+=(targetX-heroVis.x)*Math.min(1,delta/54);heroVis.y+=(targetY-heroVis.y)*Math.min(1,delta/54);let walking=now<walkUntil||Math.abs(targetX-heroVis.x)+Math.abs(targetY-heroVis.y)>.6;
 let gap=Math.hypot(heroVis.x-companion.x,heroVis.y-companion.y);if(gap>20){companion.x+=(heroVis.x-companion.x)*.10;companion.y+=(heroVis.y-companion.y)*.10;}
 updateCam();ctx.fillStyle='#172530';ctx.fillRect(0,0,CW,CH);ctx.save();ctx.translate(-Math.round(camera.x),-Math.round(camera.y));ctx.drawImage(background,0,0);
 for(let p of m.portals){if(p.x*T>=camera.x-24&&p.x*T<camera.x+CW+24&&p.y*T>=camera.y-24&&p.y*T<camera.y+CH+24)A.portal(ctx,p,t,m);}
 // A few light ripples animate only on the river, without re-generating tiles.
 if(state.map==='trail'){for(let i=0;i<60;i++){let x=(i*47+Math.floor(t*5))%(m.w*T),y=6*T+((i*17)%60);if(x<8*T||x>11*T){A.pix(ctx,'rgba(195,228,214,.45)',x,y,4+i%3,1);}}}
 const entities=m.npcs.map((n,i)=>({...n,xx:n.x*T+(n.patrol.length?Math.sin(t*.8+i)*4:0),yy:n.y*T,pal:n.palette,dir:'down',walk:!!n.patrol.length}));
 if(state.party?.includes('Iona')&&state.map!=='archive'&&state.map!=='room'&&state.map!=='inn')entities.push({id:'companion',xx:companion.x-12,yy:companion.y-2,pal:'iona',dir:h.dir,walk:gap>19,name:'Iona'});
 if(state.dialog?.id==='wake')A.sleeping(ctx,3*T,3*T);else entities.push({id:'hero',xx:heroVis.x,yy:heroVis.y,pal:'cael',dir:h.dir,walk:walking});
 entities.sort((a,b)=>a.yy-b.yy);for(let n of entities){A.human(ctx,n.xx,n.yy,n.pal,n.dir,t*8,n.walk);if(n.id!=='hero'&&n.id!=='companion'&&(Math.abs(h.x-n.x)+Math.abs(h.y-n.y)<=4)){ctx.font='bold 8px monospace';ctx.textAlign='center';ctx.fillStyle='#17222cdd';let wid=ctx.measureText(n.name).width+6;ctx.fillRect(n.xx+12-wid/2,n.yy-15,wid,10);ctx.fillStyle='#f7dfb2';ctx.fillText(n.name,n.xx+12,n.yy-7);}}
 if(state.map==='room'){ctx.fillStyle='rgba(255,221,145,.055)';ctx.fillRect(0,0,m.w*T,100);}
 ctx.restore();requestAnimationFrame(frame);
}
function panel(title,body){return '<button class="close" id="closePanel">Close</button><div class="subtitle">HOLLOW MERIDIAN</div><h2 id="panelTitle">'+title+'</h2>'+body;}
function showMenu(){let m=state.menu,o=$('overlay'),p=$('panelBody'),h=state.hero;if(!m){o.hidden=true;return;}o.hidden=false;
 if(m==='party'){p.innerHTML=panel('Party','<div class="menuRow"><canvas width="48" height="48" data-portrait="cael"></canvas><div><b>Cael Venn</b><p>Cartographer · Level 1<br>HP '+h.hp+' / '+h.maxHp+' · Attack 10</p></div><span>Leader</span></div>'+(state.party?.includes('Iona')?'<div class="menuRow"><canvas width="48" height="48" data-portrait="iona"></canvas><div><b>Iona</b><p>Archivist · Lantern Ward<br>Travelling companion</p></div><span>Joined</span></div>':'<p class="tip">No companions have joined yet. Meet Iona in the Archive.</p>')+'<div class="tip">Crowns: '+h.gold+'</div>');for(let cc of p.querySelectorAll('[data-portrait]'))A.portrait(cc.getContext('2d'),cc.dataset.portrait);return;}
 if(m==='equipment'){p.innerHTML=panel('Equipment',Object.entries(state.inventory).filter(([id])=>G.EQUIPMENT[id]).map(([id,n])=>{let e=G.EQUIPMENT[id];return '<div class="menuRow"><span>'+({weapon:'⚔',armour:'▣',accessory:'◇'}[e.slot])+'</span><div><b>'+id+'</b><p>'+e.desc+'</p><span>'+e.stat+'</span></div>'+((state.equipment[e.slot]===id)?'<span>Worn</span>':'<button data-gear="'+id+'">Equip</button>')+'</div>'}).join('')+'<p class="tip">This first opening supplies starter gear. Equipment upgrades and shops will grow in later chapters.</p>');return;}
 if(m==='bag'){p.innerHTML=panel('Satchel',Object.entries(state.inventory).map(([id,n])=>'<div class="menuRow"><span>◇</span><div><b>'+id+'</b><p>'+ (G.EQUIPMENT[id]?.desc||({ 'Charcoal map':'A map dated tomorrow.','Archive passage slip':'Permits travel beyond the River Gate.','Mira’s note':'A route written in your sister’s hand.','Honey bun':'Restores eight HP.','River glass':'Recovered from a River Shade.','Wayfinder compass':'Points toward forgotten places.'}[id]||'A recovered item.'))+'</p></div>'+(id==='Honey bun'?'<button id="useFood">Eat</button>':'<span>×'+n+'</span>')+'</div>').join('')+'<p class="tip">Crowns: '+h.gold+'</p>');return;}
 if(m==='journal'){let q=G.getObjective(state);p.innerHTML=panel('Journal','<p class="tip"><b>'+q.title+'</b><br>'+q.text+'</p><ol class="journalList"><li>The ninth bell rang. Mira’s name has disappeared from the city’s memory.</li>'+(state.story.step>=2?'<li>Nessa directed you to the City Archive.</li>':'')+(state.story.step>=3?'<li>Iona found Mira’s message in the ledger. She has joined you.</li>':'')+(state.story.step>=4?'<li>The bell slate points to North Causeway.</li>':'')+(state.encounterDone?'<li>You encountered a Shade by the river. Cael and Iona fought together.</li>':'')+(state.story.arrived?'<li>Taran has given you the Wayfinder compass. The next chapter will take you to the Riverlands.</li>':'')+'</ol><p class="lore">Visited: '+state.story.visited.map(id=>G.MAPS[id].short).join(' · ')+'</p>');return;}
 if(m==='world'){p.innerHTML=panel('World map','<p class="tip">Travel is unlocked by the story. This opening includes Meridian and North Causeway; the other regions are deliberately not playable yet.</p><div class="world-grid"><div><b>Meridian</b><small>Lantern Quarter · explored</small></div><div class="'+(state.story.step<4?'locked':'')+'"><b>North Causeway</b><small>'+(state.story.step<4?'Locked · seek the bell slate':'Unlocked · road east')+'</small></div><div class="locked"><b>Riverlands</b><small>Locked · Chapter II</small></div><div class="locked"><b>The Aster Reach</b><small>Locked · Chapter III</small></div><div class="locked"><b>Solace Coast</b><small>Locked · later chapter</small></div><div class="locked"><b>The nameless city</b><small>Locked · ???</small></div></div>');return;}
 if(m==='help'){p.innerHTML=panel('How to play','<ul class="journalList"><li>Hold the direction pad or tap a floor tile to walk there.</li><li>Tap a person or walk into their tile to talk. Tap a building door to enter; tap shop roofs to walk to its door.</li><li>Talk and Examine interacts with nearby people, doors and clues. Follow the journal objective.</li><li>Turn-based encounters begin only in dangerous places outside town. Strike with Cael, use Iona’s Ward, heal with food, or retreat.</li><li>Your game autosaves on this device; start a fresh story from the pause menu.</li></ul>');return;}
 if(m==='reset'){p.innerHTML=panel('Restart the prologue?','<p class="tip">Your story-opening save will be replaced. The earlier dungeon prototype remains archived separately.</p><button class="bigButton" id="confirmReset">Start fresh</button><button class="bigButton" id="closePanel">Cancel</button>');return;}
 p.innerHTML=panel('Pause','<button class="bigButton" id="closePanel">Resume</button><button class="bigButton" id="newRun">New story</button><a class="bigButton" style="display:block;color:#e8d5b1;text-align:center" href="../legacy-dungeon/">Previous dungeon prototype</a><p class="lore">Original art, story, gameplay and code. Chapter 0.2 is an exploratory vertical slice, not a finished full RPG.</p>');
}
function shadeArt(){const cc=$('enemyArt').getContext('2d');cc.clearRect(0,0,92,64);A.pix(cc,'rgba(99,150,145,.20)',5,45,80,10);A.pix(cc,'#243f4a',25,16,42,35);A.pix(cc,'#345b65',29,12,34,35);A.pix(cc,'#73a7aa',31,12,30,22);A.pix(cc,'#b5d4c5',35,10,22,14);A.pix(cc,'#193844',35,20,8,5);A.pix(cc,'#193844',49,20,8,5);A.pix(cc,'#e0bf7e',38,21,3,2);A.pix(cc,'#e0bf7e',52,21,3,2);A.pix(cc,'#7fada1',33,32,7,20);A.pix(cc,'#7fada1',49,32,7,24);A.pix(cc,'#6d9695',21,28,8,17);A.pix(cc,'#6d9695',63,27,8,18);A.pix(cc,'#345b65',23,40,5,10);A.pix(cc,'#345b65',64,40,5,9);}
function renderUI(){
 const p=G.getObjective(state),h=state.hero,m=G.mapOf(state),d=G.dialogue(state);
 $('location').textContent=m.name;$('sceneBadge').textContent=m.short;$('partyBadge').textContent=state.party?.length>1?'Party · '+state.party.length:'';$('questTitle').textContent=p.title;$('questText').textContent=p.text;$('event').textContent=state.event;
 $('dialog').hidden=!d;
 if(d){$('speaker').textContent=d.speaker;$('line').textContent=d.text;$('face').hidden=!d.portrait;if(d.portrait)A.portrait($('face').getContext('2d'),d.portrait);$('choices').innerHTML=d.last&&d.options?d.options.map(o=>'<button data-choice="'+o.id+'">'+o.label+'</button>').join(''):'';$('advance').hidden=!!(d.last&&d.options);$('advance').textContent=state.dialog.id==='wake'&&d.last?'Get out of bed ▸':d.last?'Continue ▸':'Next ▸';}
 $('battle').hidden=!state.battle;if(state.battle){shadeArt();$('enemyHP').style.width=state.battle.hp/state.battle.maxHp*100+'%';$('enemyValue').textContent=state.battle.hp+' / '+state.battle.maxHp;$('battleHP').textContent=h.hp+' / '+h.maxHp;$('heroHP').style.width=h.hp/h.maxHp*100+'%';$('battleLog').textContent=state.battle.log;document.querySelector('[data-battle="food"]').disabled=!state.inventory['Honey bun'];}
 const locked=!!(d||state.battle||state.menu);document.querySelectorAll('[data-dir],#interact,#focus,#journalBtn,#worldMap,footer button,#menuBtn').forEach(el=>el.disabled=locked);
 showMenu();save();
}
function sceneTransition(){let f=$('fade');f.classList.add('on');setTimeout(()=>f.classList.remove('on'),150);}
function walk(dx,dy){if(state.dialog||state.battle||state.menu)return false;let oldMap=state.map,oldx=state.hero.x,oldy=state.hero.y;let ok=G.move(state,dx,dy);if(state.map!==oldMap){sceneTransition();stop();}else if(state.hero.x!==oldx||state.hero.y!==oldy)walkUntil=performance.now()+180;
 if(state.dialog||state.battle)stop();renderUI();return ok;
}
function tapTarget(e){
 if(state.dialog||state.battle||state.menu)return;stop();let r=c.getBoundingClientRect(),scale=Math.min(r.width/CW,r.height/CH),left=r.left+(r.width-CW*scale)/2,top=r.top+(r.height-CH*scale)/2;let x=Math.floor(((e.clientX-left)/scale+camera.x)/T),y=Math.floor(((e.clientY-top)/scale+camera.y)/T),m=G.mapOf(state),h=state.hero;
 if(x<0||y<0||x>=m.w||y>=m.h)return;
 let target=[...m.npcs,...m.inspect].find(n=>n.x===x&&n.y===y),portal=m.portals.find(p=>p.x===x&&p.y===y);if(!portal){let building=m.objects.find(o=>o.kind==='house'&&x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h);if(building)portal=m.portals.find(p=>p.x===building.doorX);}
 let path=null;if(target){let adj=[[0,-1],[-1,0],[1,0],[0,1]].map(([dx,dy])=>G.reachable(state.map,h,{x:target.x+dx,y:target.y+dy})).filter(Boolean).sort((a,b)=>a.length-b.length);path=adj[0];}
 else if(portal)path=G.reachable(state.map,h,portal);else path=G.reachable(state.map,h,{x,y});
 if(!path){state.event='That spot is not reachable. Try a path or a doorway.';renderUI();return;}
 if(!path.length){if(target)G.interact(state,target.id);else if(portal)G.interactNearest(state);renderUI();return;}
 const my=routeToken,scene=state.map;isRunning=true;
 function next(){if(my!==routeToken||state.map!==scene||state.dialog||state.battle||state.menu){isRunning=false;return;}if(!path.length){isRunning=false;if(target&&G.dist(state.hero,target)<=1)G.interact(state,target.id);renderUI();return;}
 let p=path.shift(),dx=p.x-state.hero.x,dy=p.y-state.hero.y;if(!walk(dx,dy)){isRunning=false;return;}setTimeout(next,122);}next();
}
c.addEventListener('click',tapTarget);
document.querySelectorAll('[data-dir]').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();if(state.dialog||state.battle||state.menu)return;stop();let d=b.dataset.dir.split(',').map(Number);dirHeld=d;b.setPointerCapture?.(e.pointerId);walk(...d);if(dirHeld)holdTimer=setInterval(()=>{if(dirHeld)walk(...dirHeld)},125);});b.addEventListener('pointerup',()=>stop());b.addEventListener('pointercancel',()=>stop());b.addEventListener('lostpointercapture',()=>stop());b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();stop();walk(...b.dataset.dir.split(',').map(Number));}});});
$('advance').onclick=()=>{G.advance(state);renderUI();};$('choices').onclick=e=>{let b=e.target.closest('[data-choice]');if(b){G.advance(state,b.dataset.choice);renderUI();}};
$('interact').onclick=()=>{stop();G.interactNearest(state);renderUI();};$('focus').onclick=()=>{cameraReady=false;};
for(let [id,m] of [['menuBtn','menu'],['worldMap','world'],['journalBtn','journal'],['partyBtn','party'],['equipBtn','equipment'],['bagBtn','bag'],['helpBtn','help']])$(id).onclick=()=>{stop();state.menu=m;renderUI();};
$('panelBody').addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;if(b.id==='closePanel')state.menu=null;else if(b.id==='newRun')state.menu='reset';else if(b.id==='confirmReset'){reset();return;}else if(b.id==='useFood')G.useFood(state);else if(b.dataset.gear)G.equip(state,b.dataset.gear);renderUI();});
$('battle').addEventListener('click',e=>{let b=e.target.closest('[data-battle]');if(b){G.battleAction(state,b.dataset.battle);renderUI();}});
document.addEventListener('keydown',e=>{let d={ArrowUp:[0,-1],w:[0,-1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0],ArrowDown:[0,1],s:[0,1]}[e.key];if(d&&!state.dialog&&!state.battle&&!state.menu){e.preventDefault();stop();walk(...d);}else if(e.key==='Escape'&&state.menu){state.menu=null;renderUI()}else if(e.key==='Enter'&&state.dialog){if(G.advance(state))renderUI();}});
renderUI();requestAnimationFrame(frame);
