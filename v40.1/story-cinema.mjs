import {endings} from './private-endings.mjs'
import {startFilm,hasFilm} from './story-film.mjs'
import {renderPolicy} from './settings.mjs';
import {View3D} from './view3d.mjs'
import {sceneShot,sceneDuration,DURATION} from './story-scenes.mjs'
export function renderFloodFrame(view,choice,ms,reduced=false,id='floodgate'){
 const shot=sceneShot(id,choice,ms),hero=shot.hero||{x:shot.camera.x,z:shot.camera.z,dir:'down'};
 view.draw({map:shot.map,hero,entities:shot.entities,time:ms/1000,snap:true,cinema:{camera:shot.camera,hideHero:!shot.hero,water:shot.water}})
 const c=view.canvas,ctx=view.ctx;if(shot.fade<1){ctx.fillStyle='rgba(12,21,34,'+(1-shot.fade)+')';ctx.fillRect(0,0,c.width,c.height)}
 return shot
}
export function createStoryCinema({onClose,settings,factory}){
 const root=document.createElement('section');root.id='storyCinema';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Hollow Meridian story scene')
 root.innerHTML='<div class="scene-head"><b>THE NINTH BELL · <span></span></b><button type="button">Skip</button></div><div class="scene-window"><canvas aria-label="Animated story scene"></canvas></div><div class="scene-caption"><b></b><p></p></div><div class="scene-progress"><i></i></div>';
 document.body.append(root);const canvas=root.querySelector('canvas'),view=new View3D(canvas,factory),title=root.querySelector('.scene-head span'),speaker=root.querySelector('.scene-caption b'),line=root.querySelector('.scene-caption p'),bar=root.querySelector('i'),skip=root.querySelector('button');
 let dispose=null
 let active=false,start=0,choice=null,id='floodgate',raf=0,last=-100,previous='',reduced=false;
 function close(){if(!active)return;active=false;dispose?.();dispose=null;cancelAnimationFrame(raf);root.hidden=true;onClose()}
 function play(c,scene='floodgate',replay=false){if(active||(!hasFilm(scene)&&!['floodgate','brackenford','saltmill','briarwatch','highmarket','saltwind','solace','dawnwatch'].includes(scene)))return false;choice=c;id=scene;reduced=!!settings().reducedEffects||matchMedia('(prefers-reduced-motion: reduce)').matches;root.hidden=false;active=true;previous='';last=-100;start=performance.now();const original=()=>{
  dispose=null
  if(Object.hasOwn(endings,id)||id==='redSeal'||id==='borrowed'){close();return}
  previous='';start=performance.now();last=-100;fit();skip.focus();raf=requestAnimationFrame(frame)
 }
 if(!canvas.parentElement||!hasFilm(id)){original();return true}
 const caption=u=>{
  const q=Object.hasOwn(endings,id)?{...endings[id],title:endings[id].kind==='memory'?endings[id].title:'Chapter '+endings[id].n}:id==='borrowed'?{title:'A borrowed lantern',speaker:'Iona · Estuary Lantern Camp',line:u<.5?'I borrowed this lantern as an apprentice and polished it every night.':'Perhaps a lantern is meant to be carried, not kept in a cabinet.'}:id==='redSeal'?{title:'The Red Seal',speaker:'Sera · Brackenford',line:'I remember writing the letter, but I don’t remember his face.'}:sceneShot(id,choice,u*sceneDuration(id))
  if(previous===q.line)return
  previous=q.line;title.textContent=q.title;speaker.textContent=q.speaker;line.textContent=q.line
 }
 try{dispose=startFilm({id,container:canvas.parentElement,canvas,skip,progress:bar,caption,finish:close,fallback:original})}
 catch{close()}
 return true}
 function fit(){const b=canvas.getBoundingClientRect();view.presentation=renderPolicy(settings());const factor=Math.max(.8,Math.min(1.5,devicePixelRatio||1));canvas.width=Math.max(320,Math.round(b.width*factor));canvas.height=Math.max(220,Math.round(b.height*factor));}
 function frame(now){if(!active)return;const elapsed=now-start;const duration=sceneDuration(id);if(elapsed>=duration){close();return}
 const fps=Math.min(60,settings().fps||30);if(elapsed-last>=1000/fps-1){last=elapsed;const q=reduced?(id==='floodgate'?(elapsed<3400?1600:elapsed<8000?7400:elapsed<10800?9600:11500):elapsed<4400?2000:7000):elapsed,shot=renderFloodFrame(view,choice,q,reduced,id);if(previous!==shot.line){title.textContent=shot.title;speaker.textContent=shot.speaker;line.textContent=shot.line;previous=shot.line}bar.style.width=(elapsed/duration*100)+'%'}
 raf=requestAnimationFrame(frame)}
 skip.onclick=close;window.addEventListener('resize',()=>{if(active)fit()});document.addEventListener('keydown',e=>{if(!active)return;e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();close()}},true);
 return {play,close,get active(){return active}}
}
