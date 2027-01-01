import {teaserMaps} from './chronicle-maps.mjs';
export const STORE='hollow-meridian-iona-chronicle-private-v1';
export const copy=x=>JSON.parse(JSON.stringify(x));
export const newSample=()=>({chapter:9,level:9,xp:18,party:['Cael Venn','Iona','Taran'],map:'courierRoad',x:12,y:13,gold:86,clock:{day:5,hour:14},inventory:{'Honey bun':6,'River tonic':2,'Quartz shard':3},quest:{id:'private-sample-route',step:1},companionChronicles:{}});
export function fresh(){return {version:1,phase:'farewell',sample:newSample(),flash:null,suspended:null,receipt:null,letter:false,reunited:false,marker:false,returned:false,completed:false};}
export function depart(s){if(s.phase!=='farewell')return false;s.sample.party=s.sample.party.filter(x=>x!=='Iona');s.phase='departure';return true;}
export function leavingDone(s){if(s.phase!=='departure')return false;s.phase='road';return true;}
export function survey(s){if(s.phase!=='road'||s.marker)return false;s.marker=true;s.sample.quest.step=2;s.phase='courier';return true;}
export function delivered(s){if(s.phase!=='courier')return false;s.letter=true;s.phase='letter';return true;}
export function travel(s){if(s.phase!=='letter')return false;s.phase='town';s.sample.map='meridian';s.sample.x=17;s.sample.y=14;return true;}
export function reunite(s){if(!['town','reunion','deferred','returned'].includes(s.phase))return false;s.phase='invite';s.reunited=true;if(!s.sample.party.includes('Iona'))s.sample.party.splice(1,0,'Iona');s.sample.map='presentArchive';s.sample.x=7;s.sample.y=10;return true;}
export function defer(s){if(s.phase!=='invite')return false;s.phase='deferred';return true;}
export function startFlash(s,resume=false){if(s.phase!=='invite')return false;s.suspended=copy(s.sample);s.phase='flashback';s.flash=resume&&s.flash?s.flash:{map:'pastRoom',x:3,y:5,dir:'down',stage:0,flags:{},journal:[],discovered:['pastRoom'],activeMs:0,spoils:0,solo:null,done:false};return true;}
export function awakened(s){if(s.phase!=='flashback')return false;s.phase='awake';return true;}
export function pauseFlash(s){if(!['awake','past','meeting','flashback'].includes(s.phase)||!s.suspended)return false;s.sample=copy(s.suspended);s.phase='deferred';s.returned=true;return true;}
export function finishFlash(s){if(s.phase!=='meeting'||!s.suspended)return false;s.sample=copy(s.suspended);s.sample.companionChronicles??={};if(!s.sample.companionChronicles.iona){s.sample.companionChronicles.iona={completed:true,keepsake:'The unwritten ribbon'};s.receipt={keepsake:'The unwritten ribbon',first:true};}else s.receipt={keepsake:'The unwritten ribbon',first:false};s.completed=true;s.returned=true;if(s.flash)s.flash.done=true;s.phase='returned';return true;}
export const openMap=(id,more={})=>teaserMaps[id]||more[id]||null;
export function walkable(m,x,y,{occupants=m.npcs||[]}={}){
 if(!m||x<0||y<0||x>=m.w||y>=m.h||!Number.isInteger(x)||!Number.isInteger(y))return false;
 const covers=r=>x>=r.x&&y>=r.y&&x<r.x+r.w&&y<r.y+r.h;
 return !m.walls.some(covers)&&!m.objects.some(r=>!r.passable&&covers(r))&&!occupants.some(n=>n.x===x&&n.y===y);
}
export function routeTo(m,from,target,{adjacent=false,occupants=m.npcs||[]}={}){
 if(!m||!from||!target)return null;
 const key=(x,y)=>x+':'+y,directions=[[1,0],[-1,0],[0,1],[0,-1]];
 const start=key(from.x,from.y),queue=[{x:from.x,y:from.y}],seen=new Map([[start,null]]);
 const good=(x,y)=>adjacent?Math.abs(x-target.x)+Math.abs(y-target.y)<=1:x===target.x&&y===target.y;
 let end=null;
 for(let i=0;i<queue.length;i++){const q=queue[i];if(good(q.x,q.y)){end=q;break}
  for(const [dx,dy] of directions){const x=q.x+dx,y=q.y+dy,k=key(x,y);if(!seen.has(k)&&walkable(m,x,y,{occupants})){seen.set(k,q);queue.push({x,y})}}
 }
 if(!end)return null;
 const result=[];while(key(end.x,end.y)!==start){result.push(end);end=seen.get(key(end.x,end.y));if(!end)return null}return result.reverse();
}
export function validProgress(s,full=false){return s?.version===1&&['farewell','departure','road','courier','letter','town','reunion','invite','deferred','flashback','awake','past','meeting','returned'].includes(s.phase)&&Array.isArray(s.sample?.party)&&(!s.flash||Number.isInteger(s.flash.stage)&&s.flash.stage>=0&&s.flash.stage<=(full?500:0)&&typeof s.flash.map==='string')}
