import {applyNightBattle,nightBattleMax} from './night-encounters.mjs';
import {companionEpisode} from './future-interlude-lines.mjs';
import {futureActivitiesFor} from './future-activity-registry.mjs';
// PRIVATE actual runtime adapter for the already approved R7 optional activities.
// No changes to main chapter progress, permanent XP, loot RNG, or roster.
import {FUTURE_CHAPTERS,FUTURE_MAPS,futureItemName} from './future-data.mjs';
import {makeFormation} from './battle-formation.mjs';
import {resolveTurn,battleView,finishBattle,reviveAfterVictory,recoverParty,partyMembers,memberInventory,equip,PARTY_EQUIPMENT} from './party.mjs';
const rows=[],contacts=new Map(),dialogs={},defs=new Map();
const quiet=s=>!s.dialog&&!s.menu&&!s.battle&&!s.victoryReceipt;
const unlocked=(s,n)=>!!s.story?.['chapter'+(n-1)]?.complete;
const near=(s,p)=>!!p&&s.map===p.map&&Math.abs(p.x-s.hero.x)+Math.abs(p.y-s.hero.y)<=1;
const rec=s=>s.futureActivities??={schema:1,progress:{},memory:{},outcomes:{}};
const stage=(s,q)=>s.futureActivities?.progress?.[q.id]||0;
const complete=(s,n)=>!!s.story?.['chapter'+n]?.complete;
const available=(s,r)=>unlocked(s,r.n)&&!!s.story?.['chapter'+r.n];
const r7=futureActivitiesFor;
const D=(speaker,lines,options=null)=>({speaker,portrait:'cael',lines,...(options?{options}:{})});
const choice=(a,b)=>[{id:a,label:a==='accept'?'Accept':a},{id:b,label:b==='leave'?'Not now':b}];
const add=(c,type,q,points)=>{const r={n:c.chapter,c,type,q,points};rows.push(r);defs.set(q.id,r);for(const [i,p]of points.entries()){const key=q.id+'-stage-'+i;const a=contacts.get(p.id)||[];a.push({r,i,p,key});contacts.set(p.id,a);const episode=type==='pov'?companionEpisode(q,i,FUTURE_MAPS):null;dialogs[key]=D(episode?.speaker||'Cael',[q.title||p.label||type,episode?.line||describe(type,q,i)],i===0&&['arc','pov','delivery','rescue','mercy','boat','echo'].includes(type)?type==='delivery'?q.choices.map(x=>({id:x.id,label:x.id==='rough'?'Take the marked rough road':'Take the sheltered route'})).concat([{id:'leave',label:'Not now'}]):type==='arc'?q.choices.map(x=>({id:x,label:x})).concat([{id:'leave',label:'Not now'}]):choice('accept','leave'):type==='split'&&i<2?[{id:'cael',label:'Cael'},{id:'iona',label:'Iona'},{id:'taran',label:'Taran'},{id:'leave',label:'Not now'}]:null);}
 if(type==='pov')for(const [i] of points.entries())dialogs[q.id+'-stage-'+i].portrait=q.actor;
 return r;};
function describe(type,q,i){
 if(type==='arc'&&q.context)return i===0?q.context:i===2?q.after||'The promise is remembered.':'Check the local evidence and return. ';
 if(type==='pov'&&q.context&&i===1)return q.context;
 if(type==='delivery'&&q.context&&i===0)return q.context+' · Choose a route and carry the sealed parcel.';
 if(type==='rescue'&&q.context)return q.context+' · Keep the traveller safe with defensive turns.';
 if(type==='arc')return i===0?'A household asks for help. Choose how to continue their promise.':i===1?'Examine the actual household work site. The repair and its record can now be completed.':'The household acknowledges your earlier promise and records this new chapter of its story.';
 if(type==='pov')return i===0?'Let '+q.actor+' take the lead in a short personal journey. The party remains safely together.':i===1?'Your companion recognises evidence of their earlier journey.':i===2?'Record their own decision and return to the others.':'The companions reunite. Their memory is preserved.';
 if(type==='delivery')return i===0?'Carry a sealed parcel. No timer or mandatory risk; the route checkpoint verifies your chosen road.':i===3?'The recipient signs for the sealed parcel. Your chosen route is recorded.':'Check the parcel at the marked waypoint, then carry it to the recipient.';
 if(type==='exhibit')return 'A replica records the earned chapter-vault relic. The original remains yours.';
 if(type==='boat')return i===0?'The keeper grants permission to board here and return to the same harbour.':'The isolated landing is recorded in your journey. Return by the same waterway.';
 if(type==='rescue')return 'Defend the traveller for three turns or defeat the threat. Defensive actions keep the traveller safe. If the traveller is injured too severely, withdraw and retry.';
 if(type==='mercy')return 'Defend or counter while facing the opponent. Once alone and weakened, you can offer safe withdrawal instead of defeating them.';
 if(type==='split')return 'Operate both safe anchors with two different conscious companions, then record the reunion.';
 return 'An optional encounter. No main quest changes.';
}
for(const c of FUTURE_CHAPTERS){let x=r7(c);for(const q of x.localArcs||[])add(c,'arc',q,[q.offer,q.clue,q.return]);for(const q of x.interludes||[])add(c,'pov',q,[q.launch,...q.steps,q.reunion]);for(const q of x.deliveries||[])add(c,'delivery',q,[q.offer,q.choices[0].checkpoint,q.choices[1].checkpoint,q.drop]);for(const q of x.exhibits||[])add(c,'exhibit',q,[q.site]);for(const q of x.waterways||[])add(c,'boat',q,[q.permit,q.landing]);for(const q of x.rescues||[])add(c,'rescue',q,[q.site]);for(const q of x.mercy||[])add(c,'mercy',q,[q.site]);for(const q of x.splitDungeons||[])add(c,'split',q,[...q.contacts,q.contacts[0]]);for(const q of x.echoes||[])add(c,'echo',q,[q.site]);}
export const FUTURE_TWELVE_DIALOGS={...dialogs,'future-twelve-locked':D('Cael',['This activity needs another discovery first. Return when the journal is ready.']),'future-twelve-done':D('Cael',['This memory is already recorded; nothing is claimed twice.'])};
const begin=(s,id)=>{s.dialog={id,line:0};s.event='Conversation';return true};
function activeIndex(s,r,i){
 const {type,q}=r,p=stage(s,q);
 if(type==='echo')return i===0;
 if(type==='delivery')return p===0&&i===0||p===1&&i===(s.futureActivities.outcomes[q.id]==='rough'?2:1)||p===2&&i===3;
 return p===i;
}
function prerequisite(s,r){
 const {q,type,c}=r;
 if(!available(s,r))return false;
 if(type==='arc'&&q.chapterComplete&&!complete(s,r.n))return false;
 if(type==='arc'&&q.priorPart){const prev=rows.find(z=>z.type==='arc'&&z.q.chain===q.chain&&z.q.part===q.priorPart);return !!prev&&stage(s,prev.q)===prev.points.length;}
 if(type==='pov')return partyMembers(s).some(m=>m.id===q.actor&&m.hp>0);
 if(type==='split')return partyMembers(s).filter(m=>m.hp>0).length>=2&&complete(s,r.n)&&c.endVault.floors.every(f=>s.story['chapter'+r.n].vault?.[f.id]?.cleared);
 if(type==='echo')return !!FUTURE_CHAPTERS.find(q=>q.regionalEnemies.some(e=>e.id===r.q.priorEnemy)&&complete(s,q.chapter));
 if(type==='exhibit')return complete(s,r.n)&&c.endVault.floors.every(f=>s.story['chapter'+r.n].vault?.[f.id]?.cleared&&s.story['chapter'+r.n].records?.[f.flag]);
 return true;
}
const max=r=>r.type==='delivery'?3:r.points.length;
function finish(s,r,outcome=null){rec(s).progress[r.q.id]=max(r);rec(s).memory[r.q.id]=true;if(outcome)rec(s).outcomes[r.q.id]=outcome;const reward=r.q.reward;if(reward?.crowns)s.hero.gold+=reward.crowns;s.event='Optional activity complete · '+(r.q.title||r.type)+(reward?.crowns?' · '+reward.crowns+' crowns':'');}
export function futureTwelveInteraction(s,id){const a=contacts.get(id);if(!a)return null;if(!quiet(s))return false;const entries=a.filter(x=>near(s,x.p)&&available(s,x.r));if(!entries.length)return false;const e=entries.find(z=>activeIndex(s,z.r,z.i));if(!e)return begin(s,entries.some(z=>stage(s,z.r.q)===max(z.r))?'future-twelve-done':'future-twelve-locked');return begin(s,prerequisite(s,e.r)?e.key:'future-twelve-locked');}
const dialogEntries=new Map([...contacts.values()].flat().map(x=>[x.key,x]));
function battleStart(s,r){const e=r.type==='echo'?FUTURE_CHAPTERS.flatMap(c=>c.regionalEnemies).find(e=>e.id===r.q.priorEnemy):r.q.enemy;let hp=e.hp,power=e.power,charge=e.charge??power;if(!Number.isInteger(hp)||hp<1||!Number.isFinite(power)||power<=0)return false;s.battle={region:'futureActivities',activity:r.q.id,futureChapter:r.n,huntChapter:r.n,enemyId:e.id,name:e.name,hp,maxHp:hp,power,charge,guard:false,turn:0,log:r.type==='rescue'?'Protect the traveller for three turns.':'Guard or counter, then offer safe withdrawal when weakened.'};makeFormation(s,{power,charge},{deferNight:true});
 // These are explicitly one foe; no fabricated supports or loot.
 const f=s.battle.foes[0];Object.assign(f,{hp,maxHp:hp,role:'Lead',power:Math.ceil(power),charge:Math.ceil(charge)});s.battle.foes=[f];s.battle.enemyNext=f.id;applyNightBattle(s);
 if(r.type==='echo')s.battle.echo=true;
 if(r.type==='rescue')s.battle.protected={hp:r.q.protectedTarget.hp,maxHp:r.q.protectedTarget.hp,turns:0,goal:r.q.protectedTarget.escapeAfterTurns,name:r.q.protectedTarget.name};
 if(r.type==='mercy')s.battle.futureMercyReady=false;
 s.event=s.battle.log;return true;}
export function futureTwelveFinish(s,d,pick,id){const a=dialogEntries.get(id);if(!a)return id==='future-twelve-locked'||id==='future-twelve-done';const {r,p,i}=a,{q,type,n}=r;if(!near(s,p)||!prerequisite(s,r)||!activeIndex(s,r,i)||pick==='leave')return true;const v=rec(s);
 if(type==='split'){if(i<2){if(!partyMembers(s).some(m=>m.id===pick&&m.hp>0)||i===1&&v.outcomes[q.id]?.first===pick)return true;v.outcomes[q.id]={...(v.outcomes[q.id]||{}),[i?'second':'first']:pick};v.progress[q.id]=i+1;}else finish(s,r);return true;}
 if(type==='echo'){if(pick!=='accept')return true;const snapshot=structuredClone(s);for(const m of partyMembers(s)){const entry=Object.entries(r.c.gear).find(([id,g])=>g.wearer===m.id&&g.slot==='weapon'&&!g.oneTime),name=entry&&futureItemName(entry[0]);if(name&&PARTY_EQUIPMENT[name]){const bag=memberInventory(s,m.id);bag[name]=(bag[name]||0)+1;equip(s,name,m.id);}}if(battleStart(s,r))s.battle.echoSnapshot=snapshot;else{for(const k of Object.keys(s))delete s[k];Object.assign(s,snapshot);}return true;}
 if(type==='rescue'||type==='mercy'){if(pick==='accept')battleStart(s,r);return true;}
 if(type==='delivery'){if(i===0){if(!q.choices.some(x=>x.id===pick))return true;v.outcomes[q.id]=pick;v.progress[q.id]=1;}else if(i===3)finish(s,r,'delivered');else v.progress[q.id]=2;return true;}
 if(type==='arc'&&i===0){if(!q.choices.includes(pick))return true;v.outcomes[q.id]=pick;}
 if(type==='boat'&&i===0){if(pick!=='accept')return true;s.story['chapter'+n].records[q.id+'Permit']=true;}
 if(i===max(r)-1)finish(s,r);else{v.progress[q.id]=i+1;s.event='Activity updated · '+(q.title||type);}
 return true;}
export function futureEpisodeLeader(s){if(s.battle||s.victoryReceipt)return null;for(const r of rows.filter(r=>r.type==='split')){const p=stage(s,r.q);if(p>0&&p<max(r)&&r.points.some(x=>x.map===s.map))return s.futureActivities.outcomes[r.q.id]?.[p===1?'first':'second'];}for(const r of rows.filter(r=>r.type==='pov')){const p=stage(s,r.q);if(p>0&&p<max(r)&&available(s,r)&&r.points.some(x=>x.map===s.map))return r.q.actor;}return null;}
export const futureSplitActive=s=>rows.some(r=>r.type==='split'&&stage(s,r.q)>0&&stage(s,r.q)<max(r)&&r.points.some(x=>x.map===s.map));
export function futureTwelveBattleAction(s,act,item,actor,target,turn){
 const b=s.battle,r=defs.get(b?.activity);if(!r||b.region!=='futureActivities'||!near(s,r.q.site)||!available(s,r)||(stage(s,r.q)!==0&&r.type!=='echo'))return false;
 let result;
 if(act==='negotiate'){const v=battleView(s);if(r.type!=='mercy'||!v.can.negotiate||actor!==v.activeActor||turn!==v.turn||target!=='foe0')return false;b.combat.lastEvents=[{type:'player',actor,target,action:'negotiate',damage:0,heal:0,effects:['Withdrawal agreed'],turn:v.turn}];result='mercy';}
 else result=resolveTurn(s,act,item,actor,target,r.type==='echo'?FUTURE_CHAPTERS.flatMap(c=>c.regionalEnemies).find(e=>e.id===r.q.priorEnemy):r.q.enemy,turn);
 if(!result)return false;
 if(r.type==='mercy'&&result==='continue'&&['counter','ward','taranGuard'].includes(act))b.futureMercyReady=true;
 if(r.type==='rescue'&&result==='continue'){
   b.protected.turns++;if(!['counter','ward','taranGuard','heal'].includes(act))b.protected.hp--;
   if(b.protected.hp<=0)result='rescueFailed';else if(b.protected.turns>=b.protected.goal)result='rescued';
 }
 if(result==='continue')return true;
 finishBattle(s,result==='rescueFailed'?'flee':result);
 if(r.type==='echo'){const old=b.echoSnapshot,last=s.lastBattle;if(!old)return false;for(const k of Object.keys(s))delete s[k];Object.assign(s,old);s.lastBattle=last;s.battle=null;if(result==='victory'&&stage(s,r.q)===0)finish(s,r,'echoWon');else s.event=result==='victory'?'Practice complete. No repeat reward.':'Practice ended; your real party and supplies are restored.';return true;}
 if(['victory','mercy','rescued'].includes(result)){reviveAfterVictory(s);finish(s,r,result);}
 else if(result==='defeat'){recoverParty(s);s.event='Retreated. The activity remains available.';}
 else s.event=result==='rescueFailed'?'The traveller could not reach shelter. Withdraw and retry.':'Retreated. No activity reward.';
 return true;
}
export function futureTwelveJournal(s){return rows.filter(r=>available(s,r)&&((s.story.visited||[]).includes(r.points[0].map)||stage(s,r.q))).map(r=>{const p=stage(s,r.q),done=p===max(r),q=r.q,next=r.type==='delivery'&&p===1?r.points[s.futureActivities.outcomes[q.id]==='rough'?2:1]:r.type==='delivery'&&p===2?r.points[3]:r.points[p];return {id:q.id,title:q.title||r.points[0].label||r.type,status:done?'completed':p?'active':'available',objective:done?'Memory recorded':next?.label||'Continue the activity',where:next?FUTURE_MAPS[next.map].short:'Completed',step:p,total:max(r),reward:'Optional memory'+(q.reward?.crowns?' · '+q.reward.crowns+' crowns':'')};});}
export function futureTwelveTargets(s,id){const r=defs.get(id);if(!r||!available(s,r)||stage(s,r.q)>=max(r))return [];const p=stage(s,r.q);return [r.type==='delivery'&&p===1?r.points[s.futureActivities.outcomes[id]==='rough'?2:1]:r.type==='delivery'&&p===2?r.points[3]:r.points[p]];}
export function futureTwelveValid(s){const v=s.futureActivities;if(v!==undefined&&(!v||v.schema!==1||!v.progress||!v.memory||!v.outcomes||Object.entries(v.progress).some(([id,p])=>!defs.has(id)||!Number.isInteger(p)||p<1||p>max(defs.get(id))||!available(s,defs.get(id))||!!v.memory[id]!== (p===max(defs.get(id))))||Object.keys(v.memory).some(id=>!defs.has(id)||v.progress[id]!==max(defs.get(id)))))return false;
 if(s.battle?.region==='futureActivities'){const b=s.battle,r=defs.get(b.activity);if(!r||!available(s,r)||!near(s,r.q.site)||(stage(s,r.q)!==0&&r.type!=='echo')||b.enemyId!==(r.type==='echo'?r.q.priorEnemy:r.q.enemy.id)||b.maxHp!==nightBattleMax(b,r.type==='echo'?FUTURE_CHAPTERS.flatMap(c=>c.regionalEnemies).find(e=>e.id===r.q.priorEnemy)?.hp:r.q.enemy.hp)||b.foes?.length!==1||r.type==='echo'&&(!b.echoSnapshot||b.echoSnapshot.battle||b.echoSnapshot.map!==s.map))return false;if(r.type==='rescue'&&(!b.protected||b.protected.hp<1||b.protected.hp>b.protected.maxHp||b.protected.turns<0||b.protected.turns>=b.protected.goal))return false;}
 return true;}

const boatCache=new WeakMap();export function futureTwelveMap(s,m){if(!m?.watercraftOnly)return m;if(!boatCache.has(m))boatCache.set(m,{...m,walls:m.walls.map(w=>({...w,kind:'wall'})),revision:(m.revision||'')+':skiff'});return boatCache.get(m);}
