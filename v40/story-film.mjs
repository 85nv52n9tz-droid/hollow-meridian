// Only trusted, shipped IDs become media URLs. Nothing is fetched at import.
import {filmIds} from './private-endings.mjs'
const films=new Set(["borrowed","brackenford","briarwatch","dawnwatch","end10","end8","end9","highmarket","memory9","redSeal","saltmill","saltwind","solace"])
export const hasFilm=id=>films.has(id)
export function sealAvailable(s){
 return !!(s.story?.river?.letterReturned||s.story?.sceneSeen?.redSeal)
}
export function claimSeal(s,returnedBefore=true){
 const legacy=s.dialog?.id==='seraThanks'&&s.dialog.line===0&&s.story?.river?.letterFound
 const justReturned=!returnedBefore&&s.story?.river?.letterReturned
 if((!legacy&&!justReturned)||s.story.sceneSeen?.redSeal||s.battle||s.victoryReceipt)return false
 s.story.sceneSeen={...s.story.sceneSeen,redSeal:true}
 return true
}
export function startFilm({id,container,canvas,skip,progress,caption,finish,fallback}){
 const video=document.createElement('video'),resume=document.createElement('button')
 let disposed=false,watch=0,prev=-1,needsReload=false
 const clean=()=>{
  if(disposed)return
  disposed=true;clearTimeout(watch)
  video.onended=video.onerror=video.onpause=video.onplaying=video.ontimeupdate=null
  document.removeEventListener('visibilitychange',hidden)
  window.removeEventListener('pagehide',hidden)
  video.pause();video.removeAttribute('src');video.load();video.remove();resume.remove()
  canvas.hidden=false;container.classList.remove('film-active')
 }
 const fail=()=>{if(!disposed){needsReload=true;clearTimeout(watch);resume.textContent='Retry film';resume.hidden=false}}
 const ended=()=>{if(!disposed)finish()}
 const hidden=()=>{if(!disposed&&document.hidden){clearTimeout(watch);video.pause()}else if(!disposed&&!video.ended){prompt()}}
 function deadline(){clearTimeout(watch);watch=setTimeout(fail,9000)}
 function prompt(){if(!disposed&&!video.ended){clearTimeout(watch);resume.textContent=needsReload?'Retry film':'Play film';resume.hidden=false}}
 function play(){
  if(disposed)return
  resume.hidden=true;deadline()
  try{if(needsReload){needsReload=false;prev=-1;video.load()}video.play()?.catch(prompt)}catch{prompt()}
 }
 video.setAttribute('playsinline','');video.setAttribute('webkit-playsinline','')
 video.setAttribute('muted','');video.defaultMuted=true;video.muted=true
 video.playsInline=true;video.disablePictureInPicture=true;video.preload='auto'
 video.setAttribute('aria-label',id==='redSeal'?'Sera seals a letter by lamplight and holds it to her heart.':id==='borrowed'?'Iona polishes her borrowed lantern, lifts it and walks into the night.':id.startsWith('memory')?'Animated companion memory':'Animated chapter ending')
 resume.className='film-resume';resume.type='button';resume.textContent='Play film';resume.onclick=play;resume.hidden=true
 canvas.hidden=true;container.classList.add('film-active')
 container.append(video,resume)
 progress.style.width='0%';caption(0)
 video.onerror=fail;video.onended=ended;video.onpause=prompt
 video.onplaying=()=>{needsReload=false;resume.hidden=true;deadline()}
 video.ontimeupdate=()=>{
  if(disposed||video.currentTime<=prev)return
  prev=video.currentTime;deadline()
  const u=Number.isFinite(video.duration)&&video.duration>0?prev/video.duration:0
  progress.style.width=Math.min(100,u*100)+'%';caption(u)
 }
 document.addEventListener('visibilitychange',hidden)
 window.addEventListener('pagehide',hidden)
 skip.focus({preventScroll:true})
 video.src=new URL('./films/'+id+'.mp4',import.meta.url).href
 play()
 return clean
}

export const borrowedAvailable=s=>!!(s.story?.sceneSeen?.borrowed||s.camping?.memories?.includes('camp-solaceRoad'))
export function claimBorrowed(s){
 if(s.dialog?.id!=='camp-solaceRoad-memory'||s.dialog.line!==0||s.battle||s.victoryReceipt||borrowedAvailable(s))return false
 s.story.sceneSeen={...s.story.sceneSeen,borrowed:true}
 return true
}
