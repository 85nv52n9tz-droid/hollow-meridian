import * as G from './engine.mjs';
import * as Art from './art.mjs';
const $=id=>document.getElementById(id),KEY='hollow-meridian-save-v1';
let game=G.fresh(),menu=null,zoom=true,viewport={x:0,y:0,w:13,h:11},lastDir=1,running=false,token=0;
try{const raw=JSON.parse(localStorage.getItem(KEY)||'null');if(G.validate(raw))game=raw;}catch{}
function save(){try{localStorage.setItem(KEY,JSON.stringify(game))}catch{}}
function newGame(){game=G.fresh();menu=null;zoom=true;token++;running=false;save();render();}
function card(title,body=''){return '<button class="close" id="panelClose" aria-label="Close panel">Close</button><div class="subtitle">THE CARTOGRAPHER</div><h2 id="panelTitle">'+title+'</h2>'+body;}
const ctx=$('dungeon').getContext('2d');ctx.imageSmoothingEnabled=false;
function draw(){
 const f=G.current(game),h=game.hero;
 viewport.w=zoom?13:17;viewport.h=zoom?11:13;viewport.x=Math.min(G.W-viewport.w,Math.max(0,h.x-Math.floor(viewport.w/2)));viewport.y=Math.min(G.H-viewport.h,Math.max(0,h.y-Math.floor(viewport.h/2)));
 let cw=viewport.w*16,ch=viewport.h*16;if($('dungeon').width!==cw||$('dungeon').height!==ch){$('dungeon').width=cw;$('dungeon').height=ch;ctx.imageSmoothingEnabled=false;}
 const seen=new Set(f.seen);
 for(let yy=0;yy<viewport.h;yy++)for(let xx=0;xx<viewport.w;xx++){
  let x=xx+viewport.x,y=yy+viewport.y,on=G.lit(game,x,y),known=seen.has(y*G.W+x)||game.status==='intro'&&Math.abs(x-h.x)+Math.abs(y-h.y)<5;
  Art.tile(ctx,xx*16,yy*16,f.map[y][x],x,y,game.floor,on,known);
  if(on&&f.map[y][x]==='#'&&(x*11+y*7)%17===0){ctx.fillStyle='#e3ae6c';ctx.fillRect(xx*16+7,yy*16+6,2,4);ctx.fillStyle='rgba(255,182,83,.12)';ctx.fillRect(xx*16+3,yy*16+2,10,9);}
 }
 for(const e of f.entities){if(e.done||e.type==='enemy'&&e.hp<=0||!G.lit(game,e.x,e.y))continue;if(e.x<viewport.x||e.x>=viewport.x+viewport.w||e.y<viewport.y||e.y>=viewport.y+viewport.h)continue;
  const x=(e.x-viewport.x)*16,y=(e.y-viewport.y)*16;let spr=e.type==='enemy'?e.kind:e.type==='loot'?'key':e.type==='npc'?e.id:e.type;
  Art.sprite(ctx,x,y,spr);if(e.type==='enemy'){ctx.fillStyle='#201320';ctx.fillRect(x+2,y+14,12,2);ctx.fillStyle='#d37c7e';ctx.fillRect(x+2,y+14,Math.max(1,Math.round(12*e.hp/e.maxHp)),2);}
 }
 const xx=(h.x-viewport.x)*16,yy=(h.y-viewport.y)*16;ctx.fillStyle='rgba(237,184,100,.12)';ctx.fillRect(xx,yy,16,16);Art.sprite(ctx,xx,yy,'hero',game.turn,game.story.choice,lastDir<0);
 if(game.status==='dead'){ctx.fillStyle='rgba(16,8,18,.65)';ctx.fillRect(0,0,cw,ch);}
 // Vignette carved around the visible view rather than hiding route tiles.
 let g=ctx.createRadialGradient(cw*.5,ch*.5,Math.min(cw,ch)*.28,cw*.5,ch*.5,Math.max(cw,ch)*.68);g.addColorStop(0,'rgba(10,8,18,0)');g.addColorStop(1,'rgba(10,8,18,.48)');ctx.fillStyle=g;ctx.fillRect(0,0,cw,ch);
}
function icons(){for(const c of document.querySelectorAll('[data-item-icon]')){const d=G.ITEMS[c.dataset.itemIcon];if(d)Art.itemArt(c.getContext('2d'),d.icon,d.color);}}
function showOverlay(){
 const story=G.storyScreen(game),p=$('panelBody'),ov=$('overlay');
 if(story){
  const isIntro=game.status==='intro',kind=game.status==='dialog'?game.dialog:game.status;
  p.innerHTML='<div class="subtitle">'+(isIntro?'HOLLOW MERIDIAN · THE NINTH BELL':story.who.toUpperCase())+'</div><h2 id="panelTitle">'+story.title+'</h2><canvas class="storyArt" id="storyArt" width="160" height="64" aria-label="Original pixel scene"></canvas><p class="storyText">'+story.body+'</p>'+(isIntro?'<p class="tip"><b>How to play:</b> Tap visible floor tiles or use the direction pad. Bump into creatures to attack. Search chests; equip better gear from the Inventory. Every move lets nearby enemies take their turn.</p>':'')+'<div class="panelOptions">'+story.options.map(([id,label])=>'<button data-choice="'+id+'">'+label+'</button>').join('')+'</div>';
  Art.storyArt($('storyArt').getContext('2d'),kind);ov.hidden=false;return;
 }
 if(!menu){ov.hidden=true;return;}
 ov.hidden=false;
 if(menu==='inventory'||menu==='equipment'){
  const h=game.hero,list=Object.entries(h.inventory).filter(([id])=>G.ITEMS[id]&& (menu==='inventory'||['weapon','armour','charm'].includes(G.ITEMS[id].type)));
  p.innerHTML=card(menu==='inventory'?'Inventory':'Equipment','<p class="tip">Attack <b>'+G.attackPower(game)+'</b> · Armour <b>'+G.armour(game)+'</b> · Sight <b>'+(4+G.ITEMS[h.equip.charm].power)+'</b><br>Equip freely; consumables spend a turn.</p>'+list.map(([id,n])=>{let d=G.ITEMS[id],eq=Object.values(h.equip).includes(id),btn=d.type==='consumable'?'<button data-use="'+id+'">Use</button>':['weapon','armour','charm'].includes(d.type)?(eq?'<span class="badge">Worn</span>':'<button data-equip="'+id+'">Equip</button>'):'';return '<div class="itemRow"><canvas width="16" height="16" data-item-icon="'+id+'"></canvas><div><b>'+d.name+(n>1?' ×'+n:'')+'</b><p>'+d.desc+'</p></div>'+btn+'</div>'}).join(''));icons();return;
 }
 if(menu==='journal'){let f=G.current(game),h=game.hero; p.innerHTML=card('Journal','<p class="journal"><b>'+f.chapter+'</b></p><p class="tip">'+G.objective(game)+'</p><ul class="journal"><li>Tonight’s ninth bell erased your sister’s name.</li>'+(game.story.met?'<li>Iona has revealed the Council’s secret. '+(game.story.choice==='vow'?'You swore the oath.':'You chose the healing ember.')+'</li>':'')+(G.count(game,'key')?'<li>The Echo key opens the eastern stair.</li>':'')+(G.count(game,'sigil')?'<li>The Tollkeeper has fallen. The bell can speak.</li>':'')+'</ul><div class="subtitle">RECENT TURNS</div><ol class="lore">'+game.log.map(a=>'<li>'+a+'</li>').join('')+'</ol><p class="lore">Chapter XP: '+h.xp+' / '+(h.level*16)+'</p>');return;}
 if(menu==='help'){p.innerHTML=card('How to play','<p class="journal">Every move is a turn. Enemies only act after you move, attack, wait or use an item. There’s no race against the clock.</p><ul class="journal"><li>Tap illuminated tiles to walk. Tap an adjacent enemy to strike, or move onto it using the direction pad.</li><li>Use <b>Burst</b> to strike a visible enemy up to 3 tiles away, for 3 Focus.</li><li>Move onto chests and supplies to loot them. Equip the stronger armour and weapon.</li><li>Use tinctures to heal before health reaches zero. Guard waits a turn and reduces incoming damage.</li><li>Follow the objective and speak to characters by moving into their tile. The Map button toggles a wider view.</li></ul><p class="lore">References: <a href="https://pixeldungeon.watabou.ru/" target="_blank" rel="noreferrer">Pixel Dungeon (original)</a> · <a href="https://www.square-enix-games.com/en_US/games/final-fantasy-vii" target="_blank" rel="noreferrer">Final Fantasy VII (Square Enix)</a>. Original art, world, story, mechanics and code.</p>');return;}
 if(menu==='reset'){p.innerHTML=card('Start over?','<p class="journal">Your existing chapter save on this device will be replaced with a fresh adventure.</p><div class="panelOptions"><button id="confirmReset">Confirm fresh start</button><button id="cancelReset">Keep current save</button></div>');return;}
 p.innerHTML=card('Pause','<p class="tip">Auto-saved on this device. Return to the dungeon when ready.</p><button class="bigButton" id="resumeBtn">Resume</button><button class="bigButton" id="newBtn">New chapter run</button><p class="lore" style="margin-top:10px">Build 0.1 · Two dungeon floors, a branching chapter and turn-based combat. More chapters are not yet built.</p>');
}
function render(){
 const h=game.hero,f=G.current(game);$('level').textContent='LV '+h.level;$('hpFill').style.width=(h.hp/h.maxHp*100)+'%';$('hpText').textContent='HP '+h.hp+' / '+h.maxHp;$('mpFill').style.width=(h.mp/h.maxMp*100)+'%';$('mpText').textContent='FP '+h.mp+' / '+h.maxMp;$('gold').textContent=h.gold;$('chapter').textContent='CHAPTER I · FLOOR '+(game.floor+1);$('floorName').textContent=f.name;$('objective').textContent=G.objective(game);$('turn').textContent='TURN '+game.turn;
 $('mapBtn').textContent=zoom?'MAP':'ZOOM';$('tonicCount').textContent='×'+G.count(game,'tonic');$('drinkBtn').disabled=G.count(game,'tonic')===0||game.status!=='play';$('skillBtn').disabled=h.mp<3||game.status!=='play';$('bagCount').textContent=Object.keys(h.inventory).length;
 $('log').innerHTML=game.log.slice(0,2).map(a=>'<p>'+a+'</p>').join('');draw();showOverlay();save();
}
function stop(){token++;running=false;}
function motion(dx,dy){if(game.status!=='play'||menu)return false;if(dx)lastDir=dx;return G.step(game,dx,dy);}
function tapTile(event){
 if(game.status!=='play'||menu)return;stop();const c=$('dungeon'),r=c.getBoundingClientRect(),ratio=c.width/c.height,actualW=Math.min(r.width,r.height*ratio),actualH=actualW/ratio,left=r.left+(r.width-actualW)/2,top=r.top+(r.height-actualH)/2;
 let x=Math.floor((event.clientX-left)/actualW*viewport.w)+viewport.x,y=Math.floor((event.clientY-top)/actualH*viewport.h)+viewport.y;
 if(x<viewport.x||x>=viewport.x+viewport.w||y<viewport.y||y>=viewport.y+viewport.h||x===game.hero.x&&y===game.hero.y)return;
 const f=G.current(game);if(G.dist(game.hero,{x,y})===1){motion(x-game.hero.x,y-game.hero.y);render();return;}
 if(!f.seen.includes(y*G.W+x)){G.msg(game,'That tile is unexplored. Follow the lantern.');render();return;}if(!G.walkable(f,x,y))return;
 const path=G.route(f,game.hero,{x,y},{seenOnly:true,blocker:(a,b)=>f.entities.some(e=>!e.done&&e.x===a&&e.y===b&&(e.type==='npc'||e.type==='enemy'&&e.hp>0))});
 if(!path){G.msg(game,'No known passage to that tile.');render();return;}
 const my=token;running=true;
 function run(){
  if(my!==token||game.status!=='play'||menu||!path.length){running=false;render();return;}let p=path.shift(),h=game.hero;
  // Pause walking in combat to allow deliberate decisions.
  if(G.living(G.current(game)).some(e=>G.dist(e,h)<=1)&&G.dist(h,p)>0){running=false;G.msg(game,'An enemy approaches. Choose your next move.');render();return;}
  if(G.dist(h,p)!==1||!motion(p.x-h.x,p.y-h.y)){running=false;render();return;}render();if(path.length)setTimeout(run,120);else running=false;
 }run();
}
$('dungeon').addEventListener('click',tapTile);
document.querySelectorAll('[data-dir]').forEach(b=>b.addEventListener('click',()=>{stop();const [x,y]=b.dataset.dir.split(',').map(Number);motion(x,y);render();}));
document.querySelectorAll('[data-act]').forEach(b=>b.addEventListener('click',()=>{stop();G.action(game,b.dataset.act);render();}));
$('drinkBtn').onclick=()=>{stop();G.action(game,'use','tonic');render();};
$('mapBtn').onclick=()=>{zoom=!zoom;draw();$('mapBtn').textContent=zoom?'MAP':'ZOOM';};
for(const [id,m] of [['inventoryBtn','inventory'],['equipBtn','equipment'],['journalBtn','journal'],['helpBtn','help'],['menuBtn','menu']])$(id).onclick=()=>{stop();menu=m;render();};
$('panelBody').addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;
 if(b.dataset.choice){if(b.dataset.choice==='restart')newGame();else{G.choose(game,b.dataset.choice);render();}return;}
 if(b.dataset.use){G.action(game,'use',b.dataset.use);if(game.status!=='play')menu=null;render();return;}
 if(b.dataset.equip){G.action(game,'equip',b.dataset.equip);render();return;}
 if(['panelClose','resumeBtn'].includes(b.id)){menu=null;render();return;}
 if(b.id==='newBtn'){menu='reset';render();return;}
 if(b.id==='cancelReset'){menu='menu';render();return;}
 if(b.id==='confirmReset')newGame();
});
document.addEventListener('keydown',e=>{let d={ArrowUp:[0,-1],w:[0,-1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0],ArrowDown:[0,1],s:[0,1]}[e.key];if(game.status==='play'&&!menu&&d){e.preventDefault();stop();motion(...d);render()}else if(e.key==='Escape'&&menu){menu=null;render()}else if(e.key===' '&&game.status==='play'&&!menu){e.preventDefault();stop();G.action(game,'guard');render();}});
G.reveal(game);Art.portrait($('portrait').getContext('2d'));render();
