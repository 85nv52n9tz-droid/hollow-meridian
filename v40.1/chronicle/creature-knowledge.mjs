// Field notebook only. Knowledge is observed through accepted game actions and
// physical hunt evidence, never a source of currency, XP, loot, RNG or spoilers.
import {WILD_ENEMIES} from './wild-encounters.mjs';
import {HUNTS} from './living-hunts.mjs';
const SUPPORT=Object.freeze({
 'glass-wisp':{name:'Lantern Wisp',kind:'spirit'},
 'glass-mite':{name:'Armoured Mite',kind:'shell'},
 'road-raider':{name:'Road Duelist',kind:'duelist'},
 'mire-sprite':{name:'Reed Mender',kind:'mender'}
});
const REGIONS=['','','','Greenward','Aster Heights','Solace Coast','Twin Harbours','Low Tide Reach'];
const KINDS=['spirit','shell','duelist','mender','sluice','beam','roots','prism','tide','flare','echo'];
const STANCES=['normal','armour','exposed','surge'];
const ACTIONS={strike:'Attack',counter:'Counter',ward:'Ward',taranGuard:'Guard',magic:'Magic',special:'Special',team:'Team Strike','bond-lantern':'Joint technique'};
const hints={spirit:'Ward or Magic is effective against a magical core.',shell:'When armour closes, Counter, Guard, Ward or a charged move breaks it.',duelist:'Strike when open; Counter, Ward or Guard a telegraphed surge.',mender:'Target the mender before it restores another foe.',sluice:'Counter or Ward can break the armoured stance.',beam:'Counter, Ward or Guard the incoming beam.',roots:'Guard heavy root pressure and remove support creatures.',prism:'Ward or charged Magic exploits an exposed prism.',tide:'Counter, Ward or Guard the incoming surge.',flare:'Ward or Magic exploits an exposed flare; focus on healers first.',echo:'Guard the surge; charged moves can interrupt it.'};
const huntByEnemy=Object.fromEntries(Object.values(HUNTS).map(h=>[h.enemyId,h]));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const blank=()=>({version:1,entries:{}});
export const knowledgeUnlocked=s=>!!s.story?.chapter3?.stage||!!s.story?.chapter3?.complete||Object.keys(s.creatureKnowledge?.entries||{}).length>0;
function metadata(id){
 if(id.startsWith('wild:')){const e=WILD_ENEMIES[id.slice(5)];if(e)return {name:e.name,material:e.drop}}
 if(id.startsWith('hunt:')){const h=HUNTS[id.slice(5)];if(h)return {name:h.lead,material:h.loot?.[0]}}
 if(id.startsWith('support:'))return SUPPORT[id.slice(8)];
 return null;
}
function keyFor(f,context){
 if(!f||!f.enemyId)return null;
 if(f.id!=='foe0'||['Healer','Hexer','Bruiser','Duelist'].includes(f.role)){return SUPPORT[f.enemyId]?'support:'+f.enemyId:null}
 if(context.region==='wild'&&WILD_ENEMIES[f.enemyId])return 'wild:'+f.enemyId;
 if(context.region==='hunt'&&huntByEnemy[f.enemyId])return 'hunt:'+huntByEnemy[f.enemyId].id;
 return null;
}
const clanKind=f=>KINDS.includes(f.tactics?.kind)?f.tactics.kind:(f.role==='Healer'?'mender':f.role==='Hexer'||/wisp|sprite/.test(f.enemyId)?'spirit':f.role==='Bruiser'||/mite|stalker|keeper|warden/.test(f.enemyId)?'shell':'duelist');
export function observedCreature(s,f,context={}){const key=keyFor(f,context);return key?s.creatureKnowledge?.entries?.[key]||null:null;}
function entry(s,key,chapter,kind){const all=(s.creatureKnowledge??=blank()).entries;return all[key]??={chapter,kind,stances:[],weakness:false,material:false};}
function observe(s,f,context){const key=keyFor(f,context);if(!key)return null;const e=entry(s,key,context.chapter,clanKind(f));if(STANCES.includes(f.stance)&&!e.stances.includes(f.stance))e.stances.push(f.stance);return {key,e};}
// Called only after an authoritative accepted battle action. Capture the prior
// view before the action so defeated targets and their stance remain observable.
// No calls into combat, economy, movement or drop generation.
export function observeBattle(s,priorView,postView,context={}){
 if(!knowledgeUnlocked(s)||!Number.isInteger(context.chapter)||context.chapter<3||context.chapter>100||!priorView?.enemies?.length||!postView)return false;
 let changed=false;const before=JSON.stringify(s.creatureKnowledge||null),records=new Map();
 for(const f of priorView.enemies.filter(f=>f.alive!==false&&f.hp>0)){const a=observe(s,f,context);if(a)records.set(f.id,a)}
 for(const f of postView.enemies||[])if(f.hp>0)observe(s,f,context);
 if(!s.creatureKnowledge)return false;
 for(const e of postView.lastEvents||[])if(e.type==='player'){
  const a=records.get(e.target==='enemy'?'foe0':e.target);
  if(a&&Array.isArray(e.effects)&&e.effects.some(x=>x==='weakness'||x==='armour break'||x==='exposed plates')){a.e.weakness=true;if(Object.hasOwn(ACTIONS,e.action)){const acts=a.e.actions??=[];if(!acts.includes(e.action))acts.push(e.action);}}
 }
 // Material knowledge reflects an item explicitly recorded by the original
 // loot receipt/event. Do not reveal any rare item, chance, or unopened cave.
 if(postView.outcome==='victory'){
  const lead=records.get('foe0'),m=lead&&metadata(lead.key);
  if(lead&&m?.material&&typeof s.event==='string'&&s.event.includes(m.material))lead.e.material=true;
 }
 changed=before!==JSON.stringify(s.creatureKnowledge||null);return changed;
}
// Physical trace disclosures are derived from actual canonical hunt progress,
// not additional saved flags. We never create a trace from dialogue preview.
export function observeWorld(s,id){return !!(knowledgeUnlocked(s)&&Object.values(HUNTS).some(h=>h.chapter>=3&&s.hunts?.progress?.[h.id]>=2&&typeof id==='string'&&id.startsWith(h.id)))}
export function knowledgeValid(s){const x=s.creatureKnowledge;if(x===undefined)return true;if(!x||x.version!==1||!x.entries||Array.isArray(x.entries)||Object.keys(x).some(k=>!['version','entries'].includes(k)))return false;
 return Object.entries(x.entries).every(([k,e])=>!!metadata(k)&&e&&Object.keys(e).every(k=>['chapter','kind','stances','weakness','material','actions'].includes(k))&&Number.isInteger(e.chapter)&&e.chapter>=3&&e.chapter<=100&&KINDS.includes(e.kind)&&Array.isArray(e.stances)&&e.stances.every(v=>STANCES.includes(v))&&new Set(e.stances).size===e.stances.length&&typeof e.weakness==='boolean'&&typeof e.material==='boolean'&&(e.actions===undefined||Array.isArray(e.actions)&&e.weakness&&new Set(e.actions).size===e.actions.length&&e.actions.every(a=>Object.hasOwn(ACTIONS,a))));
}
export function knowledgePanel(s){
 if(!knowledgeUnlocked(s))return '';
 const entries=Object.entries(s.creatureKnowledge?.entries||{}).filter(([k])=>metadata(k)).sort((a,b)=>a[1].chapter-b[1].chapter||metadata(a[0]).name.localeCompare(metadata(b[0]).name));
 const trace=Object.values(HUNTS).filter(h=>h.chapter>=3&&s.hunts?.progress?.[h.id]>=2).map(h=>'<li><b>'+esc(h.title)+'</b> · '+esc(h.searchName)+'<br>'+esc(h.clue1)+' <span class="guideMuted">Follow the recorded objective in Journal → Optional.</span></li>').join('');
 const cards=entries.map(([id,e])=>{const m=metadata(id),seen=e.stances.filter(x=>x!=='normal'),title=esc(m.name);
  return '<article class="guideCard"><h4>'+title+'</h4><small>'+esc(REGIONS[e.chapter]||('Chapter '+e.chapter))+' · observed in battle</small><p>'+esc(e.weakness?'A successful hit exposed a weakness or penetrated armour. Watch for the same stance.':e.kind==='mender'?'Mender role observed; watch its healing replies.':'No attack weakness confirmed yet. Observe its current stance.')+'</p>'+(seen.length?'<p class="guideMuted">Observed: '+seen.map(v=>esc(v==='armour'?'armoured':v==='surge'?'surge warning':v)).join(' · ')+'</p>':'')+(e.weakness?'<p class="guideConfirmed">Confirmed weakness or armour break in combat.'+(e.actions?.length?' · '+e.actions.map(a=>esc(ACTIONS[a])).join(', '):'')+'</p>':'')+(e.material&&m.material?'<p>Material recovered: <b>'+esc(m.material)+'</b>. This can be useful at a workshop or for trade.</p>':'')+'</article>'
 }).join('');
 return '<section class="guideSection" aria-label="Creature notebook"><h3>Creature notebook</h3><p class="guideMuted">Observed creatures and field traces earned during your journey. Unseen species, hidden lairs and rare finds stay unknown.</p><div class="guideCards">'+(cards||'<p class="guideMuted">No species observed yet. Your next regional encounter will start the notebook.</p>')+'</div>'+(trace?'<h4>Field traces</h4><ul class="guideTrace">'+trace+'</ul>':'')+'</section>'
}
