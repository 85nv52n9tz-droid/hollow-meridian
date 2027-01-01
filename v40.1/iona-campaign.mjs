import {ionaRemaining} from './chronicle/iona-optionals.mjs';
import {validProgress} from './chronicle/chronicle-session.mjs';
import progressSchema from './iona-progress-schema.mjs';
// Chapter IX release candidate. Native campaign integration; no demo save or simulated future runtime.
import {saveCampaign,CAMPAIGN_KEY} from './campaign-save.mjs';
import {RELEASE_THROUGH} from './future-data.mjs';
import {outdoorClimate} from './campaign-climate.mjs';
export const ID='iona-unwritten-vow',SESSION='hollow-meridian-chronicle-session-v1',RESULT='hollow-meridian-chronicle-result-v1';
const clone=x=>JSON.parse(JSON.stringify(x)),key='companionChronicles',read=(storage,k)=>{try{return storage.getItem(k)}catch{return null}};
const defaultQ=()=>({version:1,phase:'locked',farewell:false,courierDelivered:false,reunionSeen:false,unlocked:false,completed:false,playCount:0,keepsake:null,privateProgress:null});
export const status=s=>s?.[key]?.[ID]||defaultQ();
export const progressInfo=s=>{const q=status(s);return {completed:q.completed,resumeRemaining:q.privateProgress?ionaRemaining(q.privateProgress.flash):0,unfinished:!!q.privateProgress&&!q.privateProgress.flash?.done}};
const qOf=s=>{s[key]??={};return s[key][ID]??=defaultQ()};
const safe=s=>!!s&&!s.dialog&&!s.menu&&!s.battle&&!s.victoryReceipt;
const dialogue=(s,id)=>{s.dialog={id,line:0};return true};
const gate=s=>RELEASE_THROUGH>=9&&s?.story?.chapter8?.complete===true;
const ixStage=s=>s.story?.chapter9?.stage||0;
export const unlocked=s=>gate(s)&&status(s).unlocked&&status(s).courierDelivered&&status(s).reunionSeen;
export function launchAllowed(s,entry){return safe(s)&&unlocked(s)&&['house','shelf'].includes(entry)&&(entry!=='house'||s.map==='archive')}
export function chronicleValid(s){
 const q=s?.[key]?.[ID];if(!q)return true;
 return q.version===1&&gate(s)&&['farewell-dialog','farewell-motion','away','courier-motion','courier-dialog','letter','available','completed'].includes(q.phase)&&typeof q.farewell==='boolean'&&typeof q.courierDelivered==='boolean'&&typeof q.reunionSeen==='boolean'&&typeof q.unlocked==='boolean'&&typeof q.completed==='boolean'&&Number.isInteger(q.playCount)&&q.playCount>=0&&(!q.unlocked||q.farewell&&q.courierDelivered&&q.reunionSeen)&&(!q.completed||q.unlocked&&q.playCount>0)&&(!q.courierDelivered||q.farewell)&&validProgress(q.privateProgress??null,progressSchema);
}
const D=(speaker,portrait,lines,options=null)=>({speaker,portrait,lines,...(options?{options}:{}),end:'ionaChronicle'});
export const dialogs={
 ionaChronFarewell:D('Iona','iona',['Cael. Taran. Would you walk with me a little farther?','There is something I left unfinished before I met you. I thought I could put it behind me. After everything we have seen, I know I cannot.','I need to visit the archive. Not on Council business. This is personal.','Keep going north. You know the road now, and Taran will see you across safely. I will send word when I’m ready.']),
 ionaChronFarewellCael:D('Cael Venn','cael',['We will keep a lantern lit for you. You never have to face this alone.']),
 ionaChronCourier:D('Courier','oren',['Cael Venn? I carry a sealed letter from the City Archive.','The Moonfeather can cross the northern passes in half a day. Iona requested that I find you wherever the road had taken you.','She asks that you return to the archive when the road permits. There is no urgency, but she would rather tell you herself.']),
 ionaChronLetter:D('Iona’s letter','iona',['Cael, I am home. There is a part of my life I have never spoken of. I think I can now. When you have a moment, visit the room where we first met. — Iona']),
 ionaChronReunion:D('Iona','iona',['You found me. Thank you for coming back.','Do you remember the ledger I showed you when we first met? Before your name crossed my desk, I had made a promise I could not keep.','There was a northern road, a lantern and one name I could not write down. It took me years to understand why.','I can tell you a little, and we can leave together. Or you can see the memory with me. I am returning to the road either way.'],[{id:'read',label:'Experience Iona’s Chronicle'},{id:'later',label:'Tell me a little · rejoin now'}]),
 ionaChronRejoin:D('Iona','iona',['I used to think the archive was only shelves and ink. It became the place where I learned that a person is more than what is written about them.','That is enough for now. Let us go back to Taran. I can share the rest whenever you wish.']),
 ionaChronAgain:D('Iona','iona',['You returned. The archive is exactly as I remember it.','If you would like to see what happened, my story is still here for you.'],[{id:'read',label:'Read Iona’s Chronicle'},{id:'later',label:'Not now'}]),
};
export function installReflection(story){dialogs.ionaChronReflect=D('Iona','iona',story.reflection);dialogs.ionaChronReflectCael=D('Cael Venn','cael',story.reflectionCael);dialogs.ionaChronReflectIona=D('Iona','iona',story.reflectionIona);}
const absentArchive=new WeakMap();
export function chronicleMap(s,m){
 const q=status(s);if(!m||s.map!=='archive'||!q.farewell||q.courierDelivered)return m;
 let cached=absentArchive.get(m);if(!cached){cached={...m,npcs:m.npcs.filter(n=>n.id!=='iona'),revision:(m.revision||'')+':iona-away'};absentArchive.set(m,cached);}return cached;
}
export function archiveInteraction(s,id){
 const q=status(s);if(!gate(s)||s.map!=='archive'||id!=='iona'||!safe(s)||!q.courierDelivered)return null;
 return dialogue(s,q.reunionSeen?'ionaChronAgain':'ionaChronReunion');
}
export function finish(s,id,choice){
 if(!id.startsWith('ionaChron'))return null;
 if(!gate(s))return false;
 const q=qOf(s);s.dialog=null;
 switch(id){
  case 'ionaChronFarewell':return dialogue(s,'ionaChronFarewellCael');
  case 'ionaChronFarewellCael':q.phase='farewell-motion';return true;
  case 'ionaChronCourier':return dialogue(s,'ionaChronLetter');
  case 'ionaChronLetter':q.phase='letter';q.courierDelivered=true;delete q.courierTile;s.event='Iona’s letter · Return to the City Archive';return true;
  case 'ionaChronReunion':if(!s.party.includes('Iona'))s.party.splice(Math.min(1,s.party.length),0,'Iona');q.reunionSeen=true;q.unlocked=true;q.phase='available';
   if(choice==='read'){q.launchRequested='house';return true;}return dialogue(s,'ionaChronRejoin');
  case 'ionaChronAgain':if(choice==='read')q.launchRequested='house';return true;
  case 'ionaChronRejoin':return true;
  case 'ionaChronReflect':return dialogue(s,'ionaChronReflectCael');
  case 'ionaChronReflectCael':return dialogue(s,'ionaChronReflectIona');
  case 'ionaChronReflectIona':q.reflectionPending=false;return true;
  default:return false;
 }
}
// Plan a short legal walk using real current map collision, NPC and portal positions.
// The hero is never moved; courier contact appears only at a safe adjacent tile.
export function motionPath(s,G,kind){
 const m=G.mapOf(s),h=s.hero,dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y),dirs=[[0,-1],[-1,0],[1,0],[0,1]],open=(x,y)=>!G.blocked(s.map,x,y,s)&&!G.npcAt(s.map,x,y,s)&&!m.portals.some(p=>p.x===x&&p.y===y)&&!(x===h.x&&y===h.y);
 const paths=[];for(const [dx,dy] of dirs){const x=h.x+dx,y=h.y+dy;if(!open(x,y))continue;const queue=[[{x,y}]],seen=new Set([x+','+y]);
  for(let i=0;i<queue.length;i++){const path=queue[i],last=path.at(-1);if(path.length>=4&&dist(last,h)>=3)paths.push(path);if(path.length>=6)continue;
   for(const [a,b] of dirs){let u=last.x+a,v=last.y+b,k=u+','+v;if(seen.has(k)||!open(u,v))continue;seen.add(k);queue.push([...path,{x:u,y:v}]);}}
 }
 paths.sort((a,b)=>b.length-a.length||dist(b.at(-1),h)-dist(a.at(-1),h));const path=paths[0];return path?(kind==='courier'?path.slice().reverse():path):null;
}
export function portalGuard(s,p){
 if(!gate(s)||s.map!=='ch8_hub'||p.to!=='ch9_road'||status(s).farewell)return null;
 // Trigger only when the actual native onward exit is attempted, not on chapter completion.
 if(!safe(s))return false;
 const q=qOf(s);q.phase='farewell-dialog';q.departurePortal=p.id;
 return dialogue(s,'ionaChronFarewell');
}
export function schedule(s,G,{quietFrame=false}={}){
 if(!gate(s)||!quietFrame||!safe(s))return null;
 const existing=status(s),q=existing.phase==='locked'?null:existing;
 if(q?.reflectionPending)return {dialog:dialogue(s,'ionaChronReflect')};
 if(q?.launchRequested)return {launch:q.launchRequested};
 if(!outdoorClimate(G.mapOf(s)))return null;
 if(q?.phase==='farewell-motion'){const path=motionPath(s,G,'farewell');if(path)return {motion:'farewell',path};}
 if(q?.phase==='away'&&ixStage(s)>=2){const path=motionPath(s,G,'courier');if(path){q.phase='courier-motion';return {motion:'courier',path};}}
 if(q?.phase==='courier-motion'){const path=motionPath(s,G,'courier');if(path)return {motion:'courier',path};}
 return null;
}
export function completeMotion(s,kind,path){
 const q=qOf(s);if(!gate(s))return false;
 if(kind==='farewell'&&q.phase==='farewell-motion'){s.party=s.party.filter(x=>x!=='Iona');q.phase='away';q.farewell=true;s.event='Iona has left for the City Archive';return true;}
 if(kind==='courier'&&q.phase==='courier-motion'){q.phase='courier-dialog';q.courierTile={map:s.map,...path.at(-1)};return dialogue(s,'ionaChronCourier');}
 return false;
}
export const courierTile=s=>status(s).courierTile?.map===s.map?status(s).courierTile:null;
export function currentSession(storage){try{const v=JSON.parse(read(storage,SESSION));return v?.chronicle===ID&&typeof v.id==='string'&&typeof v.baseRaw==='string'?v:null}catch{return null}}
const put=(storage,k,v)=>{try{storage.setItem(k,JSON.stringify(v));return true}catch{return false}};
export function beginSession(storage,s,expectedRaw,entry){
 if(!launchAllowed(s,entry)||JSON.stringify(s)!==expectedRaw||read(storage,CAMPAIGN_KEY)!==expectedRaw)return {ok:false,reason:'Campaign not saved or Chronicle locked'};
 const prior=currentSession(storage);if(prior){if(prior.baseRaw===expectedRaw)return {ok:true,session:prior};return {ok:false,reason:'A different memory session is pending'};}
 const session={id:globalThis.crypto?.randomUUID?.()||Math.random().toString(36).slice(2),chronicle:ID,baseRaw:expectedRaw,progress:clone(status(s).privateProgress),entry,created:Date.now()};
 if(!put(storage,SESSION,session))return {ok:false,reason:'Could not save the Chronicle session'};
 return {ok:true,session};
}
export function consumeResult(storage,valid){
 const session=currentSession(storage);let result;try{result=JSON.parse(read(storage,RESULT))}catch{return {ok:false,reason:'Unreadable result'}}
 if(!session||!result||result.id!==session.id||typeof result.completed!=='boolean')return null;
 const cleanup=()=>{try{storage.removeItem(RESULT);storage.removeItem(SESSION);storage.removeItem('hollow-meridian-chronicle-guest-'+session.id)}catch{}};
 const currentRaw=read(storage,CAMPAIGN_KEY);let current;try{current=JSON.parse(currentRaw)}catch{}
 // A committed CAS result is idempotent even if an interruption delayed key cleanup.
 if(valid(current)&&status(current).lastSessionId===session.id){cleanup();return {ok:true,state:current,raw:currentRaw};}
 if(!validProgress(result.progress??null,progressSchema)||result.completed&&result.progress?.phase!=='returned'||!result.completed&&result.progress?.phase==='returned')return {ok:false,reason:'Invalid memory receipt; main save preserved',conflict:true};
 let s;try{s=JSON.parse(session.baseRaw)}catch{return {ok:false,reason:'Unreadable original campaign'}}
 if(!valid(s)||!launchAllowed(s,session.entry)||currentRaw!==session.baseRaw)return {ok:false,reason:'Campaign changed; memory result preserved',conflict:true};
 const q=qOf(s);delete q.launchRequested;q.lastSessionId=session.id;
 if(result.completed){const firstInRun=!session.progress?.flash?.mainSeen;q.completed=true;q.phase='completed';if(firstInRun){q.playCount++;q.reflectionPending=true;}q.keepsake='The unwritten ribbon';q.privateProgress=ionaRemaining(result.progress?.flash)>0?clone(result.progress):null;}
 else{q.privateProgress=result.progress?clone(result.progress):null;q.phase=q.completed?'completed':'available';}
 const raw=JSON.stringify(s);if(!valid(s))return {ok:false,reason:'Invalid Chronicle receipt'};
 const committed=saveCampaign(storage,session.baseRaw,raw);if(!committed.ok)return committed;
 cleanup();
 return {ok:true,state:s,raw};
}

export function journal(s){const q=status(s);return q.courierDelivered?[{id:'iona-chronicle-letter',title:'A letter from Iona',status:q.reunionSeen?'completed':'active',objective:q.reunionSeen?'Iona has returned. Her Chronicle remains available.':'Return to the City Archive in Lantern Quarter and speak to Iona.',where:'City Archive',step:q.reunionSeen?2:1,total:2,reward:'Companion Chronicle'}]:[];}
