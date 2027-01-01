// Paid Mosskeeper trail: known, story-unlocked settlements only.
// No quest, farm, combat or discovery mutations; fare is per one-way trip.
import {setMounted,mountOwned} from './mossback.mjs';
import {discoveredMaps} from './cartographer.mjs';
import {mossbackSprite} from './mossback-art.mjs';

export const COACH_HUBS=Object.freeze([
 {id:'town',name:'Lantern Quarter',x:17,y:15},
 {id:'floodVillage',name:'Brackenford',x:14,y:19,note:'Allotment nearby'},
 {id:'saltMill',name:'Salt Mill',x:18,y:14},
 {id:'briartown',name:'Briarwatch',x:20,y:18},
 {id:'highmarket',name:'Highmarket',x:20,y:13},
 {id:'briarhill',name:'Briar Hill',x:13,y:21,note:'Mosskeeper’s home'},
 {id:'saltwind',name:'Saltwind Quay',x:17,y:19},
 {id:'solace',name:'Solace',x:17,y:19},
 {id:'dawnwatch',name:'Dawnwatch',x:17,y:19}
].map(Object.freeze));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hub=id=>COACH_HUBS.find(h=>h.id===id);
function unlocked(s,id){
 if(!mountOwned(s)||!s.story?.river?.completed)return false;
 if(id==='town'||id==='floodVillage')return true;
 if(id==='saltMill')return !!(s.story.chapter2?.stage>=1);
 if(id==='briartown'||id==='briarhill')return !!(s.story.chapter2?.complete&&s.story.chapter3?.stage>=1);
 if(id==='highmarket')return !!(s.story.chapter3?.complete&&s.story.chapter4?.stage>=1);
 const n={saltwind:5,solace:6,dawnwatch:7}[id];if(n)return !!(s.story['chapter'+(n-1)]?.complete&&s.story['chapter'+n]?.stage>=1);
 return false;
}
export function coachFare(from,to){
 const rank={town:0,floodVillage:1,saltMill:2,briartown:3,briarhill:3,highmarket:4,saltwind:5,solace:6,dawnwatch:7};
 if(from===to||!Object.hasOwn(rank,from)||!Object.hasOwn(rank,to))return null;
 // The keeper’s farm is in the same fare region as Briarwatch.
 return 2+2*Math.abs(rank[from]-rank[to]);
}
function validArrival(world,h){
 const m=world.MAPS[h.id];
 return !!m&&!world.blocked(h.id,h.x,h.y)&&!world.npcAt(h.id,h.x,h.y)&&!m.portals.some(p=>p.x===h.x&&p.y===h.y)&&!m.inspect.some(p=>p.x===h.x&&p.y===h.y)&&!m.npcs.some(n=>n.patrol?.some(([x,y])=>x===h.x&&y===h.y));
}
export function coachOptions(s,world){
 const known=new Set(discoveredMaps(s,world.MAPS));
 if(!hub(s.map)||!unlocked(s,s.map)||!known.has(s.map))return [];
 return COACH_HUBS.filter(h=>h.id!==s.map&&known.has(h.id)&&unlocked(s,h.id)&&validArrival(world,h)).map(h=>({...h,fee:coachFare(s.map,h.id)}));
}
export function takeCoach(s,world,from,to,fee){
 // From and quoted fee bind the action to the currently rendered destination card.
 if(!s||s.menu!=='world'||s.dialog||s.battle||s.victoryReceipt||s.cinema||s.storyCinema||s.storyScene||s.map!==from||!Number.isSafeInteger(s.hero?.gold))return false;
 const d=coachOptions(s,world).find(h=>h.id===to&&h.fee===fee);
 if(!d||s.hero.gold<d.fee)return false;
 const origin=hub(from);
 if(mountOwned(s))setMounted(s,false,s.map);
 s.hero.gold-=d.fee;s.map=d.id;s.hero.x=d.x;s.hero.y=d.y;s.hero.dir='down';s.menu=null;
 s.event='Mossback trail from '+origin.name+' to '+d.name+' · '+d.fee+' crowns paid to Mosskeeper';
 return true;
}
export function coachPanel(s,world){
 if(!mountOwned(s))return '<div class="cartSectionHeading"><h3>Mosskeeper’s trail</h3><span>Fast travel</span></div><article class="cartDetail cartCoachNotice"><small>NOT YET UNLOCKED</small><h3>Earn Mossback</h3><p>Complete the optional priority quest to unlock the Mosskeeper’s fast travel network.</p></article>';
 if(!hub(s.map)||!unlocked(s,s.map))return '<div class="cartSectionHeading"><h3>Mosskeeper’s trail</h3><span>Fast travel</span></div><article class="cartDetail cartCoachNotice"><small>TRAVEL FROM A TOWN</small><h3>Find a town centre</h3><p>Depart from a discovered outdoor town or the Mosskeeper’s home at Briar Hill.</p></article>';
 const options=coachOptions(s,world);
 return '<div class="cartSectionHeading"><h3>Mosskeeper’s trail</h3><span>'+esc(hub(s.map).name)+'</span></div><article class="cartDetail cartCoachNotice"><small>YOUR PURSE</small><h3>'+esc(s.hero.gold)+' crowns</h3><p>One-way rides to visited towns. Does not finish quests, grow crops or heal your party.</p></article>'+
 (!options.length?'<p class="cartHint cartCompactHint">No other town is available. Explore the story roads first.</p>':options.map(o=>'<article class="cartDetail coachCard"><div><h3>'+esc(o.name)+'</h3>'+(o.note?'<p>'+esc(o.note)+'</p>':'')+'<p>'+o.fee+' crowns · one way</p></div><button data-coach-from="'+esc(s.map)+'" data-coach-to="'+esc(o.id)+'" data-coach-fee="'+o.fee+'"'+(s.hero.gold<o.fee?' disabled':'')+' aria-label="'+(s.hero.gold<o.fee?'Not enough crowns for ':'Pay '+o.fee+' crowns and travel to ')+esc(o.name)+'">'+(s.hero.gold<o.fee?'Unaffordable':'Pay & ride')+'</button></article>').join(''));
}

export const journeyDuration=reduced=>reduced?500:3500;
// Pixel-art landscape layers scroll at different speeds; all graphics remain original.
export function paintJourneyLandscape(ctx,progress){
 const w=320,h=120;ctx.clearRect(0,0,w,h);
 const rect=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(a),Math.ceil(b));};
 rect(0,0,w,55,'#9ab7b0');rect(0,35,w,20,'#ccd0a9');
 for(let i=-1;i<8;i++){const x=i*64-(progress*55%64),t=54-(i%3+3)%3*6;
 ctx.fillStyle='#587e7b';ctx.beginPath();ctx.moveTo(x-18,57);ctx.lineTo(x+13,t-19);ctx.lineTo(x+32,t-4);ctx.lineTo(x+48,t-13);ctx.lineTo(x+75,57);ctx.closePath();ctx.fill();}
 rect(0,54,w,24,'#6e895c');rect(0,70,w,50,'#4b744f');
 for(let i=-1;i<13;i++){const x=i*39-(progress*130%39),y=65+(i%3+3)%3*2;
 rect(x+12,y-12,5,15,'#694d39');rect(x+4,y-24,19,12,'#335e4b');rect(x+1,y-18,25,7,'#3d6e49');rect(x+9,y-28,12,7,'#527d50');}
 rect(0,82,w,27,'#b09a6e');rect(0,82,w,2,'#e0c692');rect(0,107,w,2,'#6d593e');
 for(let i=-1;i<17;i++){const x=i*24-(progress*260%24);rect(x,95+(i%2+2)%2*7,8,2,'#887352');rect(x+9,112,5,3,'#365c41');rect(x+11,110,2,3,'#7b9b58');}
}
 // A short rendered journey, using the original directional mount art.
export function playCoachJourney(from,to,{reduced=false,done=()=>{}}={}){
 const overlay=document.createElement('section');overlay.className='coachJourney';overlay.setAttribute('role','status');overlay.setAttribute('aria-live','polite');
 const title=document.createElement('h2');title.textContent='Riding to '+(hub(to)?.name||'town');
 const label=document.createElement('p');label.textContent=(hub(from)?.name||'Town')+' · Mosskeeper’s trail · '+(hub(to)?.name||'Town');
 const stage=document.createElement('div');stage.className='coachJourneyStage';
 const landscape=document.createElement('canvas');landscape.className='coachLandscape';landscape.width=320;landscape.height=120;landscape.setAttribute('aria-hidden','true');stage.append(landscape);
 const canvas=document.createElement('canvas');canvas.className='coachRider';canvas.width=48;canvas.height=48;canvas.setAttribute('aria-hidden','true');stage.append(canvas);
 overlay.append(title,stage,label);document.body.append(overlay);
 const start=performance.now(),duration=journeyDuration(reduced),ctx=canvas.getContext('2d'),land=landscape.getContext('2d');
 function frame(t){const progress=Math.min(1,(t-start)/duration);paintJourneyLandscape(land,reduced?0:progress);mossbackSprite(ctx,'right',reduced?0:Math.floor(progress*32),!reduced);canvas.style.left=(reduced?50:12+progress*76)+'%';if(progress<1){requestAnimationFrame(frame);return;}overlay.remove();done();}
 requestAnimationFrame(frame);
}
