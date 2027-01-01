import {climateTime,clockLight} from './campaign-climate.mjs';
import {CHAPTER57_INN_NAMES} from './chapter57-items.mjs';
import {partyMembers} from './party.mjs';
import {View3D,projectWorld} from './view3d.mjs';
import {MAPS,blocked} from './world.mjs';
import {renderPolicy} from './settings.mjs';
const locations={room:'Lantern Inn',ferryCottage:'Ferry Cottages',millInn:'Mill Lodge',briarlodge:'Briar Lodge',highlodge:'Prism Lodge',...CHAPTER57_INN_NAMES};
export function restSnapshot(s){
 return {map:s.map,clock:climateTime(s),gold:s.hero.gold,hero:{x:s.hero.x,z:s.hero.y,dir:s.hero.dir},party:partyMembers(s).map(m=>({id:m.id,name:m.name,hp:m.hp,maxHp:m.maxHp})),farm:s.farm?{day:s.farm.day,plots:s.farm.plots.map(p=>({id:p.id,growth:p.growth}))}:null};
}
export function paidRestReceipt(before,s,cost){
 if(!before||!MAPS[before.map]?.objects.some(o=>o.kind==='bed')||s.map!==before.map||s.hero.gold!==before.gold-cost||!Number.isSafeInteger(cost)||cost<=0)return null;
 const party=partyMembers(s).map(m=>({id:m.id,name:m.name,hp:m.hp,maxHp:m.maxHp,before:before.party.find(p=>p.id===m.id)?.hp??m.hp}));
 if(party.some(m=>m.hp!==m.maxHp))return null;
 const days=before.farm&&s.farm?s.farm.day-before.farm.day:0;
 return {map:s.map,title:locations[s.map]||MAPS[s.map].short,fromTime:before.clock,wakeTime:climateTime(s),wakeLight:clockLight(s),hero:before.hero,cost,gold:s.hero.gold,party,healed:party.reduce((sum,m)=>sum+Math.max(0,m.hp-m.before),0),day:days>0?s.farm.day:null,grown:days>0?s.farm.plots.filter(p=>p.growth>(before.farm.plots.find(q=>q.id===p.id)?.growth??0)).length:0};
}
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
export const REST_DURATION=4900;
function bedActors(receipt,standing=false){
 const map=MAPS[receipt.map],beds=map.objects.filter(r=>r.kind==='bed'),used=new Set();
 return beds.slice(0,receipt.party.length).map((r,i)=>{
  const m=receipt.party[i],x=r.x+r.w/2-.5,z=r.y+.15;
  if(!standing)return {kind:'party',id:m.id,pal:m.id,x,z,h:.58,dir:'down',sleep:true,walk:false};
  // For the wake-up shot, place each actor on a distinct, legal floor
  // position beside its own bed; no gameplay coordinates are changed.
  const candidates=[[r.x+r.w,r.y+1],[r.x-1,r.y+1],[r.x,r.y+r.h],[r.x+1,r.y+r.h],[r.x+r.w,r.y+2]];
  const p=candidates.find(([a,b])=>!blocked(receipt.map,a,b)&&!used.has(a+':'+b)&&!map.npcs.some(n=>n.x===a&&n.y===b));
  if(!p)return {kind:'party',id:m.id,pal:m.id,x,z,h:.58,dir:'down',sleep:true,walk:false};
  used.add(p.join(':'));return {kind:'party',id:m.id,pal:m.id,x:p[0],z:p[1],dir:'down',walk:false}
 });
}
export function restFrame(view,receipt,ms){
 const map=MAPS[receipt.map],beds=map.objects.filter(r=>r.kind==='bed'),first=beds[0],last=beds[Math.min(receipt.party.length,beds.length)-1]||first;
 const k=smooth(ms/900),morning=smooth((ms-2900)/1050),night=smooth((ms-400)/900)*(receipt.wakeLight==='night'?1:1-morning),standing=ms>=3180;
 const centerX=(first.x+last.x+last.w)/2,centerZ=first.y+2.45;
 const camera={x:centerX-.5+(1-k)*.7,z:centerZ-.5+(1-k)*.55};
 const actors=bedActors(receipt,standing),hero={x:camera.x,z:camera.z,dir:'down'}
 view.draw({map:receipt.map,hero,entities:actors,time:ms/1000,snap:true,cinema:{camera,hideHero:true,scaleFactor:beds.length>1?.77:.91}});
 const ctx=view.ctx,W=view.canvas.width,H=view.canvas.height;
 // Night falls over the actual room. The window light and morning glow
 // are screened onto the scene rather than changing any map geometry.
 if(night>.001){ctx.fillStyle='rgba(14,31,68,'+(.62*night)+')';ctx.fillRect(0,0,W,H)}
 if(morning>.001&&receipt.wakeLight!=='night'){const glow=ctx.createRadialGradient(W*.35,H*.21,0,W*.35,H*.21,H*.75);glow.addColorStop(0,'rgba(255,216,132,'+(.23*morning)+')');glow.addColorStop(1,'rgba(255,216,132,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H)}
 // Tiny sleep indicator travels upward from the actual pillow. Different
 // characters have separate timing; the indicators disappear at dawn.
 if(!standing&&night>.12)for(const [i,a] of actors.entries()){
  const p=view.screen(projectWorld(a.x+.5,a.z+.53,a.h+.64)),t=((ms*.0008+i*.32)%1);
  ctx.save();ctx.globalAlpha=night*Math.sin(Math.PI*t)*.86;ctx.font='bold '+Math.max(10,Math.round(view.scale*.37))+'px sans-serif';ctx.fillStyle='#d1dff8';ctx.fillText('z',p.x+4+t*9,p.y-10-16*t);ctx.restore();
 }
 const fade=(1-smooth(ms/440))*.93+.82*(1-Math.abs(clamp((ms-2900)/560)*2-1))*(ms>=2900&&ms<=3460?1:0);
 if(fade>.001){ctx.fillStyle='rgba(10,17,31,'+Math.min(.96,fade)+')';ctx.fillRect(0,0,W,H)}
 return {actors,standing,night,morning,caption:ms<950?'Settling in for eight hours…':ms<2900?'Resting by the quiet hearth…':'You wake rested · '+(receipt.wakeTime||'8 hours later')}
}
export function recoveryText(receipt){
 return receipt.healed?receipt.healed+' HP restored across the party.':'The party was already at full health.';
}
export function createRestCinema({onClose,settings,factory}){
 const root=document.createElement('section');root.id='restCinema';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Rest for the night')
 root.innerHTML='<header><div><small>HOLLOW MERIDIAN · REST</small><b></b></div><button type="button">Skip</button></header><div class="rest-window"><canvas aria-label="Sleeping party animation"></canvas></div><div class="rest-caption" aria-live="polite"><b></b><p></p><div class="rest-receipt" hidden></div></div><div class="rest-progress"><i></i></div>';
 document.body.append(root);
 const canvas=root.querySelector('canvas'),title=root.querySelector('header b'),button=root.querySelector('button'),heading=root.querySelector('.rest-caption b'),line=root.querySelector('.rest-caption p'),summary=root.querySelector('.rest-receipt'),bar=root.querySelector('i');const view=new View3D(canvas,factory);
 let active=false,complete=false,receipt=null,started=0,raf=0,last=-100,old='',reduced=false;
 function fit(){const b=canvas.getBoundingClientRect();const f=Math.max(.75,Math.min(1.5,devicePixelRatio||1));canvas.width=Math.max(320,Math.round(b.width*f));canvas.height=Math.max(215,Math.round(b.height*f));view.presentation=renderPolicy(settings());}
 function finish(){if(!active||complete)return;complete=true;cancelAnimationFrame(raf);restFrame(view,receipt,REST_DURATION-1);heading.textContent='Rest complete · '+(receipt.wakeTime||'8 hours later');line.textContent=(receipt.fromTime?'Slept '+receipt.fromTime+' → '+receipt.wakeTime+'. ':'')+recoveryText(receipt);
  summary.replaceChildren();const list=document.createElement('div');list.className='rest-health';for(const m of receipt.party){const row=document.createElement('div'),name=document.createElement('span'),value=document.createElement('strong');name.textContent=m.name;value.textContent=m.before+' → '+m.hp+' / '+m.maxHp+' HP'+(m.before===0?' · Revived':'');row.append(name,value);list.append(row)}
  const cost=document.createElement('p');cost.textContent=receipt.cost+' crowns paid · '+receipt.gold+' remaining';summary.append(list,cost);
  if(receipt.day!==null){const farm=document.createElement('p');farm.textContent='Allotment day '+receipt.day+' · '+receipt.grown+' watered plot'+(receipt.grown===1?'':'s')+' grew';summary.append(farm)}
  summary.hidden=false;bar.style.width='100%';button.textContent='Continue';button.focus();
 }
 function close(){if(!active)return;if(!complete){finish();return;}active=false;cancelAnimationFrame(raf);root.hidden=true;onClose()}
 function play(value){if(active||!value)return false;receipt=value;active=true;complete=false;old='';last=-100;reduced=!!settings().reducedEffects||matchMedia('(prefers-reduced-motion: reduce)').matches;root.hidden=false;summary.hidden=true;button.textContent='Skip';title.textContent=receipt.title;heading.textContent='Resting';line.textContent='Settle in for eight hours.';bar.style.width='0%';fit();button.focus();started=performance.now();raf=requestAnimationFrame(frame);return true}
 function frame(now){if(!active||complete)return;const ms=now-started,duration=reduced?850:REST_DURATION;if(ms>=duration){finish();return}
  if(ms-last>=1000/Math.min(60,settings().fps||30)-1){last=ms;const shot=restFrame(view,receipt,reduced?1900:ms);if(shot.caption!==old){line.textContent=shot.caption;old=shot.caption}bar.style.width=(100*ms/duration)+'%'}raf=requestAnimationFrame(frame)}
 button.onclick=close;window.addEventListener('resize',()=>{if(active){fit();if(complete)restFrame(view,receipt,REST_DURATION-1)}});document.addEventListener('keydown',e=>{if(!active)return;if(e.key==='Tab')return;e.stopImmediatePropagation();if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();close()}},true);
 return {play,finish,close,get active(){return active}}
}
