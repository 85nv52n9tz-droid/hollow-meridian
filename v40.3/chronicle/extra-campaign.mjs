import {metadata} from './extra-story-data.mjs';
import {buildStory,validExtra,remaining} from './extra-story.mjs';
import {CAMPAIGN_KEY,saveCampaign} from '../campaign-save.mjs';
export const EXTRA_SESSION='hollow-meridian-chronicle-extra-session-v1',EXTRA_RESULT='hollow-meridian-chronicle-extra-result-v1';
const read=(s,k)=>{try{return JSON.parse(s.getItem(k)||'null')}catch{return null}};
const meta=id=>metadata[id]||Object.values(metadata).find(v=>v.id===id);
export function eligible(s,id){const m=meta(id);return !!m&&s.story?.['chapter'+m.gate]?.complete===true;}
export function extraSession(s){const o=read(s,EXTRA_SESSION);return o&&meta(o.chronicle)&&typeof o.id==='string'&&typeof o.baseRaw==='string'?o:null;}
export function extraState(s,id){const m=meta(id);return m?s.companionChronicles?.[m.id]||null:null;}
export function extraProgressInfo(s,id){const q=extraState(s,id),m=meta(id);return q&&m?{completed:q.completed,resumeRemaining:q.privateProgress?remaining(buildStory(m.id),q.privateProgress):0,unfinished:!!q.privateProgress&&!q.privateProgress.finished}:null;}
export function validExtraCampaign(s){return Object.values(metadata).every(m=>{const q=extraState(s,m.id);return !q||eligible(s,m.id)&&q.version===1&&typeof q.completed==='boolean'&&Number.isInteger(q.playCount)&&q.playCount>=0&&q.completed===(q.playCount>0)&&validExtra(q.privateProgress,buildStory(m.id));});}
export function beginExtra(storage,s,raw,id){const m=meta(id);if(!m||!eligible(s,id)||s.battle||s.dialog||s.menu||s.victoryReceipt||JSON.stringify(s)!==raw||storage.getItem(CAMPAIGN_KEY)!==raw)return false;
 const old=extraSession(storage);if(old)return old.baseRaw===raw&&old.chronicle===m.id;
 const q=extraState(s,id);const p=q?.privateProgress||null,story=buildStory(m.id);const progress=p?.finished&&remaining(story,p)===0?null:p;
 const session={id:globalThis.crypto?.randomUUID?.()||Math.random().toString(36).slice(2),chronicle:m.id,baseRaw:raw,progress};try{storage.setItem(EXTRA_SESSION,JSON.stringify(session));return true}catch{return false}}
export function guestExtra(storage,session){const k='hm-extra-guest-'+session.id,story=buildStory(session.chronicle),active=()=>extraSession(storage)?.id===session.id;return {story,restore:()=>{const p=read(storage,k);return validExtra(p,story)&&p?p:session.progress;},save:p=>{if(!active()||!validExtra(p,story))return false;try{storage.setItem(k,JSON.stringify(p));return true}catch{return false}},result:p=>{if(!active()||!validExtra(p,story))return false;try{storage.setItem(EXTRA_RESULT,JSON.stringify({id:session.id,progress:p}));return true}catch{return false}},pending:()=>read(storage,EXTRA_RESULT)?.id===session.id};}
export function consumeExtra(storage,valid){const ses=extraSession(storage),r=read(storage,EXTRA_RESULT);if(!ses||!r||ses.id!==r.id)return null;const currentRaw=storage.getItem(CAMPAIGN_KEY),current=read(storage,CAMPAIGN_KEY),story=buildStory(ses.chronicle),cleanup=()=>{for(const k of [EXTRA_SESSION,EXTRA_RESULT,'hm-extra-guest-'+ses.id])storage.removeItem(k)};
 if(valid(current)&&extraState(current,ses.chronicle)?.lastSessionId===ses.id){cleanup();return {ok:true,state:current,raw:currentRaw}}
 if(!validExtra(r.progress,story)||!r.progress||currentRaw!==ses.baseRaw||!valid(current)||!eligible(current,ses.chronicle))return {ok:false,conflict:true,reason:'Chronicle save conflict; both records preserved'};
 current.companionChronicles??={};const q=current.companionChronicles[ses.chronicle]??={version:1,completed:false,playCount:0,keepsake:null};if(r.progress.finished&&!ses.progress?.finished){q.completed=true;q.playCount++;q.keepsake=story.keepsake;}q.privateProgress=r.progress;q.lastSessionId=ses.id;const raw=JSON.stringify(current);if(!valid(current))return {ok:false,conflict:true,reason:'Invalid Chronicle receipt; main game preserved'};const saved=saveCampaign(storage,ses.baseRaw,raw);if(!saved.ok)return saved;cleanup();return {ok:true,state:current,raw};}
