import {FUTURE_CIVILIANS} from './future-civilians-data.mjs';
// Pure local speech. No quest, reward, knowledge unlock, save field or branching flag.
const byId=new Map(),dialogIds=new Set;
export const FUTURE_CIVILIAN_DIALOGS={};
for(const [map,rows] of Object.entries(FUTURE_CIVILIANS)){
 const chapter=Number(/^ch(\d+)_/.exec(map)[1]);
 for(const n of rows){byId.set(n.id,{...n,map,chapter});for(const [phase,lines] of [['before',n.before],['after',n.after]]){const id=n.id+'_'+phase;dialogIds.add(id);FUTURE_CIVILIAN_DIALOGS[id]={speaker:n.name,portrait:n.palette,lines,end:'localCivilian'};}}
}
export function installFutureCivilians(MAPS){
 for(const [map,rows] of Object.entries(FUTURE_CIVILIANS)){const m=MAPS[map];if(!m)throw Error('Missing local town '+map);for(const n of rows){if(m.npcs.some(q=>q.id===n.id))continue;const {id,name,x,y,palette,patrol,futureCivilian,role}=n;m.npcs.push({id,name,x,y,palette,patrol,futureCivilian,role});}}
}
export function futureCivilianInteraction(s,id){
 const n=byId.get(id);if(!n)return null;
 if(s.map!==n.map||s.dialog||s.menu||s.battle||s.victoryReceipt||!s.story?.['chapter'+n.chapter]||Math.abs(s.hero.x-n.x)+Math.abs(s.hero.y-n.y)>1)return false;
 s.dialog={id:id+(s.story['chapter'+n.chapter].complete?'_after':'_before'),line:0};s.event='Conversation · '+n.name;return true;
}
export function futureCivilianFinish(s,id){
 if(!dialogIds.has(id))return false;
 s.dialog=null;s.event='Conversation complete';return true;
}
