// Field clarity UI: purely descriptive comparisons and observed tactical cues.
// No action, random roll, currency or inventory mutation is performed on live state.
import {PARTY_EQUIPMENT,memberInventory,memberEquipment,memberStats,equip} from './party.mjs';
import {levelRequirement,meetsWeaponLevel} from './weapon-levels.mjs';
import {craftEligible,recipesFor,saltTradeAction} from './salt-trade.mjs';
import {observedCreature} from './creature-knowledge.mjs';
import {depthDamage} from './tactical-depth.mjs';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const names={cael:'Cael',iona:'Iona',taran:'Taran'},stats={attack:'Attack',defence:'Defence',ward:'Ward',guard:'Guard'};
export function installFieldClarity(doc){if(!doc||doc.querySelector('link[data-field-clarity]'))return;const l=doc.createElement('link');l.rel='stylesheet';l.href=new URL('./field-clarity.css',import.meta.url).href;l.dataset.fieldClarity='';doc.head.append(l);}
export function equipmentComparison(s,item,id,recipe=null){
 const gear=PARTY_EQUIPMENT[item];if(!gear||s.battle)return null;
 // Snapshot rather than mutate the original even if a legacy save needs ensureParty.
 const copy=structuredClone(s),bag=memberInventory(copy,id),worn=memberEquipment(copy,id),before=memberStats(copy,id);if(!bag||!worn||!before)return null;
 const current=worn[gear.slot]||null,wearer=gear.role||gear.wearer,compatible=!wearer||wearer===id,levelOK=current===item||meetsWeaponLevel(copy,item,id),required=levelRequirement(item),ready=recipe?craftEligible(copy,recipe,id):null;
 const result={item,id,slot:gear.slot,wearer,required,compatible,levelOK,before,current,ready,after:null};
 if(!compatible||!levelOK)return result;
 // When an actual forge transaction is possible, use it on the clone: this
 // captures worn base replacement / temper removal without charging the player.
 if(recipe&&ready&&recipesFor(copy)[recipe]?.output===item&&copy.menu==='saltTrade')saltTradeAction(copy,'craft',{id:recipe,member:id});
 if(!memberInventory(copy,id)[item])memberInventory(copy,id)[item]=1;
 if(!equip(copy,item,id))return result;
 result.after=memberStats(copy,id);return result;
}
export function comparisonHTML(s,item,id,recipe=null){
 const r=equipmentComparison(s,item,id,recipe);if(!r)return '';
 const subject=esc(names[id]||id),title='If equipped · '+subject;
 if(!r.after)return '<div class="fcGearCompare fcBlocked"><b>'+title+'</b><span>'+(!r.compatible?'Only '+esc(names[r.wearer]||r.wearer)+' can equip this item.':!r.levelOK?'Requires level '+r.required+' before equipping.':'Cannot equip with this loadout.')+'</span></div>';
 return '<div class="fcGearCompare"><b>'+title+'</b><span>Current '+esc(r.slot)+': '+esc(r.current||'Empty')+'</span><table aria-label="'+title+' stat comparison"><thead><tr><th>Stat</th><th>Now</th><th>New</th><th>Δ</th></tr></thead><tbody>'+Object.entries(stats).map(([k,label])=>{const d=r.after[k]-r.before[k];return '<tr><th>'+label+'</th><td>'+r.before[k]+'</td><td>'+r.after[k]+'</td><td class="'+(d>0?'fcUp':d<0?'fcDown':'fcEven')+'">'+(d>0?'+'+d:d<0?'−'+Math.abs(d):'—')+'</td></tr>'}).join('')+'</tbody></table><small>'+(r.current===item?'Already equipped.':'Comparison only · other slots unchanged.')+'</small></div>';
}
const defense=['counter','ward','taranGuard'],charged=['magic','special','team','bond-lantern'];
const stanceLabel={normal:'Open',armour:'Armoured',exposed:'Exposed',surge:'Charging'};
export function actionCue(s,v,f,action){
 if(!v||!f||!v.can?.[action]||f.hp<=0)return '';
 const next=v.nextEnemy,actual=s.battle?.foes?.find(x=>x.id===f.id),same=next?.id===f.id,aoe=action==='team'||action==='special'&&v.activeActor!=='cael';
 if(action==='fracture')return f.armour?.targetable?'Crack plate · uses turn':'';
 if(action==='heal')return 'Restore living allies';
 if(action==='food'||action==='flee'||action==='negotiate'||action==='reposition')return '';
 const direct=['strike',...defense,...charged].includes(action);
 if(!direct)return '';
 const notes=[];
 if(next?.stance==='surge'){
  if(defense.includes(action))notes.push('Defend surge');
  else if(charged.includes(action)&&(same||aoe))notes.push('Can interrupt');
  else notes.push(same?'Surge risk':'Other foe surges');
 }else if(f.stance==='surge'&&charged.includes(action))notes.push('Can interrupt');
 // Observable stances support general guidance. Never reveal hidden intrinsic
 // weaknesses from the engine until a real accepted action has confirmed them.
 if(v.legacy&&f.stance==='armour')notes.push(['ward','taranGuard','counter','magic','team'].includes(action)?'Through armour':'Armour blunts');
 else if(v.legacy&&f.stance==='exposed'&&['ward','magic','team'].includes(action))notes.push('Opening');
 else if(!v.legacy&&actual&&!aoe){
  const known=observedCreature(s,f,{region:s.battle?.region}),observedOpening=f.stance==='armour'||f.stance==='exposed'||f.armour?.broken;
  const confirmed=known?.actions?.includes(action);
  if(observedOpening||confirmed){const effect=depthDamage(s.battle,actual,action,10).effect;
   if(effect==='blocked')notes.push('Armour blunts');
   if(effect==='armour break')notes.push('Through armour');
   if(effect==='weakness'||effect==='exposed plates')notes.push('Opening');
  }
 }
 if(aoe&&!notes.length)notes.push('Shared damage');
 return notes.slice(0,2).join(' · ');
}
export function selectedTargetNote(s,v,f){
 if(!f||!v)return '';
 const next=v.nextEnemy,selected=esc(f.name),reply=esc(next?.name||'Enemy'),known=observedCreature(s,f,{region:s.battle?.region});
 const bits=[];
 if(f.armour?.targetable)bits.push('Plate '+f.armour.remaining+'/'+f.armour.max+' · strike plate spends a turn, no HP damage.');
 else if(f.armour?.broken)bits.push('Plate shattered · increased single-target damage.');
 else if(f.stance==='armour')bits.push('Direct hits are blunted; role skills can break armour.');
 else if(f.stance==='exposed')bits.push('An opening is visible.');
 else if(f.role==='Healer')bits.push('Mender · removing it stops its healing replies.');
 else if(known?.weakness)bits.push('Recorded weakness in Creature notebook.');
 else bits.push('Watch its stance.');
 if(next?.stance==='surge')bits.push('Heavy surge on next reply. Defend or interrupt '+(next.id===f.id?'this foe.':'the charging foe.'));
 else if(f.stance==='surge'&&next?.id!==f.id)bits.push('Selected foe is charging; a different foe replies next.');
 return '<div class="fcTargetNote"><b>'+selected+' · '+esc(stanceLabel[f.stance]||'Open')+'</b><span>◆ Next reply: '+reply+'</span><p>'+esc(bits.join(' '))+'</p></div>';
}
