import {nightBattleMax} from './night-encounters.mjs';
// PRIVATE development only. Data-driven authoritative adapter to canonical
// exploration, party combat, XP, inventory and quest interfaces.
import {FUTURE_CHAPTERS,FUTURE_BY_NUMBER,FUTURE_MAPS,futureItemName,RELEASE_THROUGH} from './future-data.mjs';
import {makeFormation} from './battle-formation.mjs';
import {resolveTurn,finishBattle,reviveAfterVictory,recoverParty,totalOwned,restoreParty} from './party.mjs';
import {awardXP} from './riverlands.mjs';
import {grantLoot} from './loot-routing.mjs';
export {FUTURE_CHAPTERS,FUTURE_MAPS};
const by=FUTURE_BY_NUMBER,empty=()=>({stage:0,complete:false,boss:false,records:{},choice:null,quests:{},claimed:{},rareFound:{},vault:{}});
const integer=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
const view=(s,n)=>s.story['chapter'+n]||empty(),write=(s,n)=>s.story['chapter'+n]??=empty();
export const futureComplete=(s,n)=>n===1?!!s.story.river?.completed:!!s.story['chapter'+n]?.complete;
export const futureUnlocked=(s,n)=>!!by[n]&&futureComplete(s,n-1);
const mapNumber=m=>FUTURE_MAPS[m]?.campaignChapter;
const chapterAt=s=>by[mapNumber(s.map)];
const chapterLatest=s=>FUTURE_CHAPTERS.filter(c=>futureUnlocked(s,c.chapter)).find(c=>!futureComplete(s,c.chapter))||FUTURE_CHAPTERS.filter(c=>futureComplete(s,c.chapter)).at(-1);
const flags=(s,n,f)=>f==='complete'||f==='ch'+n+'_complete'?futureComplete(s,n):!!(view(s,n).records[f]||view(s,n).claimed[f]);
const contact=(s,t)=>s.map===t.map&&(()=>{const m=FUTURE_MAPS[t.map],a=[...m.npcs,...m.inspect,...m.portals].find(q=>q.id===t.id);return a&&Math.abs(s.hero.x-a.x)+Math.abs(s.hero.y-a.y)<=1})();
const quiet=s=>!s.dialog&&!s.menu&&!s.battle&&!s.victoryReceipt;
function gain(s,q={},battle=null){if(q.xp)awardXP(s,q.xp,battle);if(q.crowns)s.hero.gold+=q.crowns;for(const [id,count] of Object.entries(q.items||{}))grantLoot(s,futureItemName(id),count);}
export function installFutureMaps(MAPS){
 for(const [id,m] of Object.entries(FUTURE_MAPS)){if(MAPS[id])throw Error('Future map collision '+id);MAPS[id]=m;}
 const c=FUTURE_CHAPTERS[0],b=c?.prevBoundary;
 if(b&&MAPS[b.from])MAPS[b.from].portals.push({id:b.portal,x:b.departure.x,y:b.departure.y,to:b.to,tx:b.x,ty:b.y,label:'Inland departure',requiresChapterComplete:c.chapter-1});
 // Connect a later independently authored pack even if the previous staging
 // revision intentionally lacked an outbound edge.
 const inside=(r,x,y)=>r.x<=x&&x<r.x+r.w&&r.y<=y&&y<r.y+r.h;
 const free=(m,x,y)=>x>=0&&y>=0&&x<m.w&&y<m.h&&!m.walls.some(r=>inside(r,x,y))&&!m.objects.some(r=>!r.passable&&inside(r,x,y))&&!m.npcs.some(p=>p.x===x&&p.y===y)&&!m.portals.some(p=>p.x===x&&p.y===y);
 const choose=(m,p,dx)=>[[p.x+dx,p.y],[p.x,p.y-1],[p.x,p.y+1],[p.x-dx,p.y]].find(([x,y])=>free(m,x,y));
 for(const c of FUTURE_CHAPTERS){const next=by[c.chapter+1];if(!next)continue;const m=MAPS['ch'+c.chapter+'_hub'],road=MAPS['ch'+next.chapter+'_road'],ret=road.portals.find(p=>p.to==='ch'+c.chapter+'_hub');if(!ret)throw Error('No reciprocal next pack '+c.chapter);let out=m.portals.find(p=>p.to==='ch'+next.chapter+'_road');
  if(!out){out={id:'ch'+c.chapter+'_nextDeparture',x:ret.tx+1,y:ret.ty,to:'ch'+next.chapter+'_road',tx:ret.x+1,ty:ret.y,label:'Onward route',requiresChapterComplete:c.chapter};m.portals.push(out);}
  // Cross-author boundary receiving tiles must be adjacent and on the safe
  // interior side of the reciprocal doorway rather than guessed old widths.
  if(c.chapter===20||c.chapter===40||c.chapter===60||c.chapter===80||!free(m,ret.tx,ret.ty)||!free(road,out.tx,out.ty)){
   const a=choose(m,out,-1),b=choose(road,ret,1);if(!a||!b)throw Error('Unsafe cross-pack boundary '+c.chapter);[ret.tx,ret.ty]=a;[out.tx,out.ty]=b;
  }
 }

}
export function futurePortalVisible(s,p){
 if(p.requiresChapterComplete&&!futureComplete(s,p.requiresChapterComplete))return false;
 if(p.hiddenUntilChapterComplete&&!futureComplete(s,p.hiddenUntilChapterComplete))return false;
 const n=mapNumber(s.map)||mapNumber(p.to);
 if((p.requiresMainStage||p.requiresStage)&&view(s,n).stage<(p.requiresMainStage||p.requiresStage))return false;
 if(p.requiresFlag&&!flags(s,n,p.requiresFlag))return false;
 if(p.requiresFeatureFlag&&!flags(s,n,p.requiresFeatureFlag))return false;
 if(p.hiddenUntilFeature&&!flags(s,n,p.hiddenUntilFeature))return false;
 if(mapNumber(p.to)&&!futureUnlocked(s,mapNumber(p.to)))return false;
 return true;
}
export function futurePortalGuard(s,p){return futurePortalVisible(s,p)?null:false}
const mappedCache=new WeakMap();
export function futureMap(s,m){const n=mapNumber(s.map);if(!n)return m;const f=m.objects.filter(o=>!o.featureGate||!flags(s,n,o.featureGate)),w=m.walls.filter(o=>!o.featureGate||!flags(s,n,o.featureGate));if(f.length===m.objects.length&&w.length===m.walls.length)return m;const key=[...m.objects,...m.walls].filter(o=>o.featureGate&&flags(s,n,o.featureGate)).map(o=>o.featureGate).sort().join('|');let cache=mappedCache.get(m);if(!cache)mappedCache.set(m,cache=new Map());if(!cache.has(key))cache.set(key,{...m,objects:f,walls:w,revision:(m.revision||'')+':future:'+key});return cache.get(key)}
export function futureAfterVisit(s){const c=chapterAt(s);if(c&&futureUnlocked(s,c.chapter)){write(s,c.chapter);return true}return false}
export function futureInfo(s){const c=chapterLatest(s);if(!c)return null;const v=view(s,c.chapter);return {index:c.chapter,title:'CHAPTER '+c.chapter+' · '+c.title.toUpperCase(),region:c.region,stage:v.stage,completed:v.complete,total:c.stageTotal}}
export function futureObjective(s){const c=chapterLatest(s);if(!c)return null;const v=view(s,c.chapter),q=c.main[v.stage];if(v.complete)return {title:c.mainStoryConcluded?'Main story complete':'Chapter '+c.chapter+' complete',text:c.mainStoryConcluded?'The world remains open. Revisit settlements, optional expeditions and discoveries.':(c.chapter===RELEASE_THROUGH?'You have reached the end of this released journey. Revisit settlements and optional expeditions; more will open in a later update.':'The region remains open for exploration.'),where:c.region};if(!s.story.visited.includes(q.contact.map)&&v.stage===0&&s.map!==q.contact.map)return {title:c.title,text:'Follow the onward route toward '+FUTURE_MAPS[q.contact.map].short+'.',where:c.chapter===8?'Dawnwatch':FUTURE_MAPS['ch'+(c.chapter-1)+'_hub']?.short};return {title:q.title,text:(q.kind==='battle'?'Challenge ':q.kind==='talk'?'Speak to ':'Examine ')+q.contact.label+'.',where:FUTURE_MAPS[q.contact.map].short}}
export const FUTURE_DIALOGS={};
const descriptors=new Map;
function D(id,lines,meta,options=null){FUTURE_DIALOGS[id]={speaker:meta.speaker||'Cael',portrait:meta.portrait||'cael',lines,end:'future',...(options?{options}:{})};descriptors.set(id,meta);}
const challenge=[{id:'challenge',label:'Challenge the guardian'},{id:'leave',label:'Withdraw for now'}];
const fmt=x=>String(x).replaceAll('_',' ').replace(/^./,c=>c.toUpperCase());
for(const c of FUTURE_CHAPTERS){
 const n=c.chapter;
 for(const q of c.main){D(q.id,q.dialogue,{n,type:'main',q,speaker:q.kind==='talk'?q.contact.label:'Cael',portrait:q.kind==='talk'?'oren':'cael'},q.kind==='battle'?challenge:q.options||null);}
 for(const o of c.optional){D(o.id+'_offer',o.offer.dialogue,{n,type:'offer',o,speaker:o.offer.contact.label,portrait:'oren'},o.offer.options);for(const [i,q] of o.stages.entries())D(o.id+'_step'+i,q.dialogue,{n,type:'optional',o,q,i,speaker:q.kind==='talk'?q.contact.label:'Cael',portrait:q.kind==='talk'?'oren':'cael'},q.options||null);}
 if(c.endVault?.permit)D(c.endVault.id+'_permit',['The main route is complete. Take a permit for the optional expedition; its hazards do not block your journey.'],{n,type:'vaultPermit',permit:c.endVault.permit},[{id:'accept',label:'Accept the expedition permit'},{id:'leave',label:'Not now'}]);
 if(c.endVault)for(const [i,f] of c.endVault.floors.entries()){
  if(f.cache)D(f.id+'_cache',['Recover the permitted supplies from the opened cache once.'],{n,type:'vaultCache',f,i});
  D(f.id+'_clue',[f.hint+'. '+(f.sequence?'Use this order: '+f.sequence.map(fmt).join(' → ')+'.':'The guardian blocks the next floor.')],{n,type:'vaultClue',f,i});
  if(f.sequence)for(let j=0;j<f.sequence.length;j++)D(f.id+'_seq'+j,['Choose the next mechanism step. Read the nearby clue again if necessary.'],{n,type:'vaultStep',f,i,j},f.sequence.map(a=>({id:a,label:fmt(a)})).concat({id:'leave',label:'Leave the mechanism'}));
  if(f.enemy)D(f.id+'_battle',[f.hint+'. Prepare for its warning signals.'],{n,type:'vaultFight',f,i},challenge);
 }
}
function open(s,id){s.dialog={id,line:0};s.event='Conversation';return true}
function vaultState(v,f){return v.vault[f.id]||{clue:false,step:0,cleared:false}}
function vaultWrite(v,f){return v.vault[f.id]??={clue:false,step:0,cleared:false}}
function findContact(s,id){const c=chapterAt(s);if(!c||!futureUnlocked(s,c.chapter))return null;const v=view(s,c.chapter),q=c.main[v.stage];
 if(q?.contact.id===id&&contact(s,q.contact))return q.id;
 for(const o of c.optional){const step=v.quests[o.id]||0;if(step>0&&step<=o.stages.length&&o.stages[step-1].contact.id===id&&contact(s,o.stages[step-1].contact))return o.id+'_step'+(step-1);}
 for(const o of c.optional){const step=v.quests[o.id]||0;if(step===0&&v.stage>=(o.availability?.requiresMainStage||0)&&o.offer.contact.id===id&&contact(s,o.offer.contact))return o.id+'_offer';}
 for(const o of c.optional){if(v.quests[o.id]===-1&&v.stage>=(o.availability?.requiresMainStage||0)&&o.offer.contact.id===id&&contact(s,o.offer.contact))return o.id+'_offer';}
 if(c.endVault?.permit&&v.complete&&id===c.endVault.permit.id&&contact(s,c.endVault.permit)&&!flags(s,c.chapter,id))return c.endVault.id+'_permit';
 if(c.endVault&&v.complete)for(const f of c.endVault.floors){if(s.map!==f.map)continue;const a=vaultState(v,f);if(f.cache&&id===f.cache.id&&a.cleared&&!v.claimed[f.receipt]&&contact(s,f.cache))return f.id+'_cache';if(id===f.clue.id&&contact(s,f.clue))return f.id+'_clue';if(id===f.mechanism.id&&contact(s,f.mechanism)&&a.clue&&!a.cleared)return f.id+(f.sequence&&a.step<f.sequence.length?'_seq'+a.step:'_battle');}
 return null;
}
export function futureInteraction(s,id){if(!quiet(s)||!chapterAt(s))return null;const k=findContact(s,id);if(k)return open(s,k);return null}
function finishMain(s,c,q,choice,b=null){const v=write(s,c.chapter);if(v.stage!==q.stage||!contact(s,q.contact))return false;
 if(q.sets)v.records[q.sets]=true;if(q.onVictory?.flag)v.records[q.onVictory.flag]=true;if(q.onVictory?.boss)v.boss=true;
 if(q.kind==='choice'){if(!q.options.some(o=>o.id===choice))return false;v.choice=choice;v.records[q.onComplete?.flag||q.id+'Resolved']=true}
 v.stage=q.toStage;if(q.endsChapter)v.complete=true;
 const reward={xp:q.xp||0,crowns:q.crowns||0};if(q.guaranteedReward&&!totalOwned(s,futureItemName(q.guaranteedReward)))reward.items={[q.guaranteedReward]:1};gain(s,reward,b);
 s.event=q.endsChapter?'Chapter '+c.chapter+' complete · '+c.title:q.title;return true;
}
function beginBattle(s,n,q,kind,f=null){const c=by[n],enemy=f?.enemy||c.regionalEnemies.find(e=>e.id===q.enemy);if(!enemy)return false;
 s.battle={region:'futureChapter',futureChapter:n,futureKind:kind,futureRef:f?.id||q.id,enemyId:enemy.id,huntChapter:n,name:enemy.name,hp:enemy.hp,maxHp:enemy.hp,turn:0,guard:false,charging:false,intent:enemy.intent||'The guardian prepares a surge.',log:'Encounter · '+enemy.name};
 makeFormation(s,enemy);const lead=s.battle.foes[0];lead.art=enemy.artFallback==='lantern-wisp'?'glass-wisp':enemy.artFallback==='rust-mite'?'glass-mite':'mire-sprite';if(q?.onVictory?.boss||f?.kind==='boss')lead.role='Boss';s.event='Encounter · '+enemy.name;return true;
}
function clearVault(s,n,f,b=null){const v=write(s,n),a=vaultWrite(v,f);if(a.cleared)return false;a.cleared=true;v.records[f.flag]=true;if(!f.cache)gain(s,f.reward,b);const c=by[n];if(!f.cache&&f===c.endVault.floors.at(-1))v.claimed[(c.endVault.finalRelic?.id||c.endVault.id+'Relic')]=true;s.event='Expedition floor cleared · '+f.name;return true;}
export function futureFinish(s,dia,choice,id){const m=descriptors.get(id);if(!m)return false;const {n,type,q,o,i,f,j}=m,c=by[n],v=write(s,n);if(!futureUnlocked(s,n))return true;
 if(type==='main'&&v.stage===q.stage&&contact(s,q.contact)){if(q.kind==='battle'){if(choice==='challenge')beginBattle(s,n,q,'main');}else finishMain(s,c,q,choice);}
 else if(type==='offer'&&contact(s,o.offer.contact)&&[0,-1].includes(v.quests[o.id]||0)){v.quests[o.id]=choice==='accept'?1:-1;s.event=choice==='accept'?'Optional quest accepted · '+o.title:'You can return later.';}
 else if(type==='optional'&&v.quests[o.id]===i+1&&contact(s,q.contact)){v.quests[o.id]=i+2;if(q.completes){gain(s,o.reward);v.claimed[o.id]=true;s.event='Optional quest complete · '+o.title;}}
 else if(type==='vaultPermit'&&v.complete&&choice==='accept'&&contact(s,m.permit)){v.records[m.permit.id]=true;s.event='Expedition permit accepted.';}
 else if(type==='vaultCache'&&v.complete&&f.cache&&contact(s,f.cache)&&vaultState(v,f).cleared&&!v.claimed[f.receipt]){v.claimed[f.receipt]=true;gain(s,f.reward);if(f===c.endVault.floors.at(-1))v.claimed[(c.endVault.finalRelic?.id||c.endVault.id+'Relic')]=true;s.event='Expedition cache recovered.';}
 else if(type==='vaultClue'&&v.complete&&contact(s,f.clue)){vaultWrite(v,f).clue=true;}
 else if(type==='vaultStep'&&v.complete&&contact(s,f.mechanism)){const a=vaultWrite(v,f);if(a.clue&&!a.cleared&&a.step===j&&choice!=='leave'){a.step=choice===f.sequence[j]?j+1:0;if(a.step===f.sequence.length){if(f.enemy)s.event='Mechanism ready · challenge the guardian';else clearVault(s,n,f);}else s.event=choice===f.sequence[j]?'Mechanism set · continue':'The sequence resets. Read the clue.';}}
 else if(type==='vaultFight'&&v.complete&&contact(s,f.mechanism)&&choice==='challenge'){const a=vaultState(v,f);if(a.clue&&!a.cleared&&(!f.sequence||a.step===f.sequence.length))beginBattle(s,n,null,'vault',f);}
 return true;
}
function battleSpec(s){const b=s.battle,c=by[b?.futureChapter];if(!c||b.region!=='futureChapter'||mapNumber(s.map)!==c.chapter)return null;
 const v=view(s,c.chapter);if(b.futureKind==='main'){const q=c.main[v.stage],enemy=c.regionalEnemies.find(e=>e.id===q?.enemy);return q?.kind==='battle'&&q.id===b.futureRef&&contact(s,q.contact)&&enemy?.id===b.enemyId?{c,q,enemy}:null;}
 if(b.futureKind==='vault'){const f=c.endVault?.floors.find(f=>f.id===b.futureRef),a=f&&vaultState(v,f);return f&&v.complete&&a.clue&&!a.cleared&&(!f.sequence||a.step===f.sequence.length)&&contact(s,f.mechanism)&&f.enemy?.id===b.enemyId?{c,f,enemy:f.enemy}:null;}return null;
}
export function futureBattleAction(s,act,item,actor,target,turn){const b=s.battle,sp=battleSpec(s);if(!sp)return false;const out=resolveTurn(s,act,item,actor,target,sp.enemy,turn);if(!out)return false;if(out==='continue')return true;finishBattle(s,out);
 if(out==='victory'){reviveAfterVictory(s);if(sp.q)finishMain(s,sp.c,sp.q,null,b);else clearVault(s,sp.c.chapter,sp.f,b);}
 else if(out==='defeat'){recoverParty(s);s.event='Retreated · progress and rewards are safe.';}
 else s.event='Retreated · the guardian remains.';return true;
}
export function futureRecovery(s,origin){const n=mapNumber(origin);if(!n)return false;const inn=by[n]?.economy?.rest?.map||'ch'+n+'_inn';if(!FUTURE_MAPS[inn])return false;const fee=Math.min(3,s.hero.gold);s.hero.gold-=fee;s.map=inn;const m=FUTURE_MAPS[inn],back=m.portals[0];s.hero.x=Math.min(m.w-2,back.x+1);s.hero.y=back.y;s.hero.dir='down';restoreParty(s);s.menu=null;s.recovery={count:(s.recovery?.count||0)+1,fee,map:inn,from:origin};s.event='Recovered at '+FUTURE_MAPS[inn].short+' · '+fee+' crowns. Progress is safe.';return true;}
export function futureValid(s){
 // Never overwrite a save originating from a more advanced private build.
 if(Object.keys(s.story||{}).some(k=>/^chapter(\d+)$/.test(k)&&Number(k.slice(7))>RELEASE_THROUGH))return false;
 for(const c of FUTURE_CHAPTERS){const n=c.chapter,v=s.story['chapter'+n];if(v===undefined)continue;if(!futureUnlocked(s,n)||!v||!integer(v.stage,0,c.stageTotal)||v.complete!==(v.stage===c.stageTotal)||typeof v.boss!=='boolean'||!v.records||!v.quests||!v.claimed||!v.rareFound||!v.vault)return false;if(v.choice!=null&&!c.main.find(q=>q.kind==='choice')?.options.some(o=>o.id===v.choice))return false;for(const q of c.main){const f=q.sets||q.onVictory?.flag;if(f&&(v.stage>q.stage)!==!!v.records[f])return false;}
  for(const [id,step] of Object.entries(v.quests)){const o=c.optional.find(o=>o.id===id);if(!o||!integer(step,-1,o.stages.length+1)||!!v.claimed[id]!== (step===o.stages.length+1))return false;}
  for(const [id,a] of Object.entries(v.vault)){const f=c.endVault?.floors.find(f=>f.id===id);if(!f||!v.complete||!a||typeof a.clue!=='boolean'||typeof a.cleared!=='boolean'||!integer(a.step,0,f.sequence?.length||0)||a.cleared!==!!v.records[f.flag]||(!a.clue&&(a.cleared||a.step))||f.requiresPrior&&!v.records[f.requiresPrior])return false;}
 }
 const c=chapterAt(s);if(c){if(!futureUnlocked(s,c.chapter))return false;const f=c.endVault?.floors.find(f=>f.map===s.map);if(f&&(!futureComplete(s,c.chapter)||c.endVault?.permit&&!flags(s,c.chapter,c.endVault.permit.id)||f.requiresPrior&&!flags(s,c.chapter,f.requiresPrior)))return false;}
 if(s.battle?.region==='futureChapter'){const sp=battleSpec(s);if(!sp||![sp.enemy.hp,sp.enemy.legacyHp].map(h=>nightBattleMax(s.battle,h)).includes(s.battle.maxHp)||!integer(s.battle.hp,1,s.battle.maxHp))return false;}
 return true;
}
export function futureJournal(s){const rows=[];for(const c of FUTURE_CHAPTERS){const n=c.chapter;if(!futureUnlocked(s,n))continue;const v=view(s,n);for(const o of c.optional){const step=v.quests[o.id]||0;if(!step&&(!s.story.visited.includes(o.offer.contact.map)||v.stage<(o.availability?.requiresMainStage||0)))continue;const done=step>o.stages.length,k=step>0&&o.stages[step-1];rows.push({id:o.id,title:o.title,status:done?'completed':step===-1?'declined':step?'active':'available',objective:done?'Completed':k?k.objective:'Meet '+o.offer.contact.label,where:FUTURE_MAPS[(k?.contact||o.offer.contact).map].short,step:Math.max(0,step-1),total:o.stages.length,reward:o.reward.crowns+' crowns · regional material'});}
 if(c.endVault&&v.complete){const floor=c.endVault.floors.find(f=>!vaultState(v,f).cleared||f.cache&&!v.claimed[f.receipt]);rows.push({id:c.endVault.id,title:c.endVault.title,status:!floor?'completed':Object.keys(v.vault).length?'active':'available',objective:!floor?'Expedition complete':floor.hint,where:floor?.name||c.region,step:c.endVault.floors.filter(f=>vaultState(v,f).cleared).length,total:c.endVault.floors.length,reward:'One-time expedition caches'});}
 }return rows}
export function futureTargets(s,qid){for(const c of FUTURE_CHAPTERS){if(!futureUnlocked(s,c.chapter))continue;const v=view(s,c.chapter),o=c.optional.find(o=>o.id===qid);if(o){const step=v.quests[o.id]||0;return step>o.stages.length?[]:[step>0?o.stages[step-1].contact:o.offer.contact];}if(c.endVault?.id===qid&&v.complete){const f=c.endVault.floors.find(f=>!vaultState(v,f).cleared||f.cache&&!v.claimed[f.receipt]);return !f?[]:c.endVault.permit&&!flags(s,c.chapter,c.endVault.permit.id)?[c.endVault.permit]:s.map===f.map?[vaultState(v,f).cleared&&f.cache?f.cache:vaultState(v,f).clue?f.mechanism:f.clue]:[c.endVault.entry,{map:f.map,id:f.clue.id}];}}return []}
