import {livingConversation,livingAction,livingSeating} from './living-social.mjs';

// Word-sensitive reading time: never advances off-screen, and each line
// remains available for as long as the player chooses when paused.
export const readingTime=text=>Math.max(3000,Math.min(10500,1300+String(text).trim().split(/\s+/).length*240));
export function createPubConversation(frame,{getState,onUpdate,onMusic,onStopMusic,isMusic,project}){
 const root=document.createElement('section');root.id='pubConversation';root.hidden=true;
 root.innerHTML='<div class="pubSpeech" role="status" aria-live="polite"><b></b><p></p><button type="button" data-pub="next" class="pubBubbleTap" aria-label="Next dialogue line" hidden></button></div><aside class="pubDock" aria-label="Tavern controls"><div class="pubStatus"></div><div class="pubControls"><button data-pub="pause">Pause</button><button data-pub="next">Next</button><button data-pub="drink">Drink</button><button data-pub="music">Music</button><button data-pub="leave">Leave</button></div></aside>';
 frame.append(root);
 const bubble=root.querySelector('.pubSpeech'),speaker=bubble.querySelector('b'),text=bubble.querySelector('p'),tap=bubble.querySelector('.pubBubbleTap'),pause=root.querySelector('[data-pub="pause"]'),next=root.querySelector('.pubControls [data-pub="next"]'),drink=root.querySelector('[data-pub="drink"]'),music=root.querySelector('[data-pub="music"]'),status=root.querySelector('.pubStatus');
 let active=false,paused=false,key='',remaining=0,last=0,episode=null,finished=false,noticeUntil=0,notice='';
 function clear(){active=false;paused=false;key='';last=0;episode=null;finished=false;noticeUntil=0;notice='';root.hidden=true}
 function line(){return livingConversation(getState());}
 function sync(){const s=getState();if(s.menu!=='livingPub'){if(active)clear();return}
  const row=line();if(!row){clear();return}
  if(!active){active=true;paused=false;episode=row.kind==='chat'?row.episode:null;finished=false;key='';last=0;root.hidden=false}
  if(row.kind==='chat'&&episode!==null&&row.episode!==episode){finished=true}
  if(row.kind!=='chat'&&episode!==null)finished=true;
  const display=finished?{...row,name:'Cael',text:'That was a good evening. Let’s stay a little longer.'}:row;
  const k=display.kind+':'+display.episode+':'+display.line+':'+display.name+':'+display.text+':'+finished;
  if(k!==key){key=k;remaining=readingTime(display.text);last=0;speaker.textContent=display.name;text.textContent=display.text;bubble.classList.remove('pubSpeechIn');void bubble.offsetWidth;bubble.classList.add('pubSpeechIn')}
  const chatting=row.kind==='chat'&&!finished;
  pause.hidden=!chatting;pause.textContent=paused?'Resume':'Pause';pause.setAttribute('aria-pressed',String(paused));
  next.hidden=!chatting&&!(finished&&row.kind==='chat');next.textContent=finished?'Another story':'Next';tap.hidden=!chatting;bubble.classList.toggle('pubTappable',chatting);
  drink.hidden=row.kind==='music';music.hidden=row.kind==='bar';music.textContent=isMusic()?'Stop music':'Music';
  status.textContent=noticeUntil>performance.now()?notice:chatting?paused?'Paused · tap bubble for next':'Tap bubble for next · automatic':finished?'Evening remembered':row.kind==='quiet'?'At the table':row.kind==='music'?'Music box':'At the bar';
  root.dataset.seated=String(row.kind==='chat'||row.kind==='quiet'||finished);
 }
 function advance(){const s=getState(),row=line();if(!active||!row||row.kind!=='chat')return;
  if(finished){episode=row.episode;finished=false;key='';paused=false;sync();return}
  const before=row.episode;if(livingAction(s,'chat')){const after=line();if(!after||after.kind!=='chat'||after.episode!==before)finished=true;onUpdate();sync()}
 }
 root.addEventListener('click',e=>{const b=e.target.closest('[data-pub]');if(!b||!active)return;e.stopPropagation();
  const action=b.dataset.pub,s=getState();if(action==='pause'){paused=!paused;last=0;sync()}
  else if(action==='next')advance();
  else if(action==='drink'){if(livingAction(s,'drink')){notice='A warm cup, shared in peace.';noticeUntil=performance.now()+3600;onUpdate();sync()}}
  else if(action==='music'){if(isMusic())onStopMusic();else onMusic();sync()}
  else if(action==='leave'){onStopMusic();s.menu=null;delete s.livingContact;clear();onUpdate()}
 });
 function tick(now,visible=true){
  if(!active)return;
  const row=line();if(!row){clear();return}
  if(document.hidden||!visible){last=0;return}
  const elapsed=last?Math.min(200,Math.max(0,now-last)):0;last=now;
  if(row.kind==='chat'&&!finished&&!paused){remaining-=elapsed;if(remaining<=0){advance();return}}
  if(noticeUntil&&now>=noticeUntil){noticeUntil=0;sync()}
  const a=finished?(livingConversation(getState())?.kind==='chat'||row.kind==='quiet'?{x:4,z:7.1}:row.anchor):row.anchor;
  const p=project(a);if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)){bubble.style.visibility='hidden';return}
  bubble.style.visibility='visible';const width=frame.clientWidth,height=frame.clientHeight,bw=bubble.offsetWidth,bh=bubble.offsetHeight;
  const seat=livingSeating(getState()),heads=seat?[seat.hero,...seat.companions].map(project).filter(Boolean):[p],high=Math.min(p.y,...heads.map(h=>h.y));
  const x=Math.max(bw/2+8,Math.min(width-bw/2-8,p.x)),top=Math.max(p.y-68,high-12),above=top-bh-3>=Math.min(90,height*.18),y=above?top:Math.min(height-bh-92,p.y+18);
  bubble.style.setProperty('--pub-stem',above?Math.max(0,p.y-y-12)+'px':'0px');
  bubble.classList.toggle('pubBelow',!above);bubble.style.left=x+'px';bubble.style.top=y+'px';bubble.style.setProperty('--pub-tail',Math.max(14,Math.min(bw-14,p.x-x+bw/2))+'px');
 }
 return {sync,tick,clear}
}
