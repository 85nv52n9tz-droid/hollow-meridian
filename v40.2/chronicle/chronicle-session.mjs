import {validateIonaOptionals} from './iona-optionals.mjs';
/* Production bridge: never reads or writes the campaign save. */
export const SESSION_KEY='hollow-meridian-chronicle-session-v1';
export const RESULT_KEY='hollow-meridian-chronicle-result-v1';
const nonce=/^[A-Za-z0-9_-]{8,128}$/;
const read=(storage,key)=>{try{return JSON.parse(storage.getItem(key)||'null')}catch{return null}};
export function validProgress(p,story){
 if(p===null)return true;
 const f=p?.flash;
 if(!f||!['flashback','awake','past','meeting','returned'].includes(p.phase)||!Number.isInteger(f.stage)||f.stage<0||f.stage>story.tasks.length)return false;
 if(p.phase==='returned'&&(!f.done||f.stage!==story.tasks.length))return false;
 if(p.phase==='meeting'&&f.stage!==story.tasks.length)return false;
 if(['flashback','awake'].includes(p.phase)&&f.stage!==0)return false;
 if(p.phase==='past'&&f.done)return false;
 if(typeof f.map!=='string'||!['pastRoom','firstMeeting',...Object.keys(story.maps)].includes(f.map)||!Number.isInteger(f.x)||!Number.isInteger(f.y)||!['up','down','left','right'].includes(f.dir))return false;
 if(!Array.isArray(f.journal)||f.journal.length!==f.stage||!Array.isArray(f.discovered)||!f.flags||typeof f.flags!=='object'||!Number.isFinite(f.activeMs)||f.activeMs<0)return false;
 if(!validateIonaOptionals(f)||f.mainSeen&&f.stage!==story.tasks.length)return false;
 if(f.journal.some((j,i)=>j?.id!==story.tasks[i]?.id||j.done!==true))return false;
 return true;
}
export function readSession(storage,story){
 const s=read(storage,SESSION_KEY);
 return s&&typeof s.id==='string'&&nonce.test(s.id)&&s.chronicle==='iona-unwritten-vow'&&typeof s.baseRaw==='string'&&s.baseRaw.length>0&&['house','shelf'].includes(s.entry)&&Number.isFinite(s.created)&&validProgress(s.progress,story)?s:null;
}
export function bridge(storage,story,session){
 const key='hollow-meridian-chronicle-guest-'+session.id;
 const stillActive=()=>{let s=readSession(storage,story);return s?.id===session.id&&s.baseRaw===session.baseRaw};
 return {
  restore(){const guest=read(storage,key);return guest?.id===session.id&&validProgress(guest.progress,story)?guest.progress:session.progress},
  save(progress){if(!stillActive()||!validProgress(progress,story))return false;try{storage.setItem(key,JSON.stringify({id:session.id,progress}));return true}catch{return false}},
  result(completed,progress){if(!stillActive()||!validProgress(progress,story)||completed&&progress?.phase!=='returned')return false;try{storage.setItem(RESULT_KEY,JSON.stringify({id:session.id,completed,progress}));return true}catch{return false}},
  pending(){const o=read(storage,RESULT_KEY);return o?.id===session.id&&typeof o.completed==='boolean'&&validProgress(o.progress,story)&&(!o.completed||o.progress?.phase==='returned')}
 };
}
