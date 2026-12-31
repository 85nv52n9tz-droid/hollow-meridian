import {bondPanel} from './bond-ui.mjs';
import {buildSummary} from './build-ui.mjs';
import {masteryPanel} from './mastery-ui.mjs';
import {skillsForParty,skillChargeLabel,HEALING_SUPPLIES} from './skills.mjs';
import {partyMembers} from './party.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const names={cael:'Cael',iona:'Iona',taran:'Taran'};
const count=(bag,item)=>Number.isSafeInteger(bag?.[item])&&bag[item]>0?bag[item]:0;
export function installSkillsStyle(doc=document){if(doc.querySelector('link[data-party-skills]'))return;const l=doc.createElement('link');l.rel='stylesheet';l.href=new URL('skills.css',import.meta.url).href;l.dataset.partySkills='true';doc.head.append(l);}
export function partyTabs(tab='overview'){
 return '<nav class="partySkillTabs" aria-label="Party sections">'+[['overview','Overview'],['skills','Skills'],['disciplines','Disciplines']].map(([id,name])=>'<button type="button" data-party-tab="'+id+'" aria-pressed="'+(id===tab)+'">'+name+'</button>').join('')+'</nav>';
}
const readiness=(unlocked,inBattle,ready,unlock,formed)=>!unlocked?'Locked · Lv '+unlock:!inBattle?'Charges during battle':!formed?'Next encounter':ready?'Ready':'Charging';
const rankLabel=(rank)=>rank?'Rank '+rank:'Not unlocked';
const nextUpgrade=(level,text)=>level===null?'Max rank':'Next: Lv '+level+' · '+text;
const healDetails=(s,k,m)=>'<article class="skillCard healSkill"><div class="skillCardHead"><div><strong>'+esc(k.healName)+'</strong><small>'+rankLabel(k.healRank)+' · All living party members</small></div><span class="skillBadge '+(k.healReady?'ready':'')+'">'+readiness(k.healUnlocked,k.inBattle,k.healReady,k.healUnlock,k.formationReady)+'</span></div><p>Restores up to <b>'+k.healPower+' HP each</b>. No revival.</p><div class="skillCost">Cost: '+k.healCost+' personal charge · Uses whole turn</div><small class="skillNext">'+(k.healUnlocked?nextUpgrade(k.nextHealLevel,'Heal up to '+k.nextHealPower+' HP each'):'Unlocks at Iona Lv '+k.healUnlock)+'</small></article>';
export function skillsPanel(s,ui={}){
 const skills=skillsForParty(s),members=partyMembers(s);if(!skills.length)return '<p class="tip">Party skills appear after a character joins.</p>';
 let k=skills.find(a=>a.id===ui.skillMember)||skills[0];ui.skillMember=k.id;const m=members.find(a=>a.id===k.id);
 const nav='<nav class="skillMemberTabs" aria-label="Party member skills">'+skills.map(a=>'<button type="button" data-skill-member="'+esc(a.id)+'" aria-pressed="'+(a.id===k.id)+'">'+esc(names[a.id]||a.id)+'<small>Lv '+a.level+'</small></button>').join('')+'</nav>';
 const role=esc(skillChargeLabel(k.roleAction));const roleBonus=k.id==='cael'?Math.ceil(m.stats.attack*.6):k.id==='iona'?m.stats.ward:m.stats.guard,damageBudget=m.stats.attack+k.specialPower+roleBonus,roleBonusName=k.id==='cael'?'Cleave':k.id==='iona'?'Ward':'Guard';
 let body=nav+'<section class="partySkillSheet" aria-label="'+esc(m.name)+' skills"><div class="skillHero"><canvas width="48" height="48" data-portrait="'+k.id+'" aria-hidden="true"></canvas><div><b>'+esc(m.name)+'</b><small>'+esc(m.role)+' · Lv '+k.level+'</small></div></div>';
 body+='<div class="skillCharge"><div><b>Personal charge</b><strong>'+k.currentCharge+' / '+k.chargeMax+'</strong></div><progress aria-label="'+esc(m.name)+' personal charge" value="'+k.currentCharge+'" max="'+k.chargeMax+'"></progress><small>Attack +'+k.strikeGain+' · '+role+' +'+k.roleGain+' per accepted action</small><small>Magic and Special share this charge pool'+(k.healName?', including Heal All.':'.')+' Each charged move empties it. Only successful Attack / '+role+' charges the meter.</small><small>Charge resets each encounter.'+(!k.inBattle?' The meter starts at 0 when combat begins.':'')+'</small></div>';
 body+='<article class="skillCard"><div class="skillCardHead"><div><strong>'+esc(k.specialName)+'</strong><small>'+rankLabel(k.specialRank)+' · '+esc(k.specialTarget)+'</small></div><span class="skillBadge '+(k.specialReady?'ready':'')+'">'+readiness(k.specialUnlocked,k.inBattle,k.specialReady,k.specialUnlock,k.formationReady)+'</span></div><p><b>'+damageBudget+' base damage</b>'+ (k.specialTarget==='All foes'?' distributed across living foes.':' to one foe.')+' Attack '+m.stats.attack+' + skill '+k.baseSpecialPower+(k.masteryBonus?' + mastery '+k.masteryBonus:'')+(k.buildSpecialBonus?' + path '+k.buildSpecialBonus:'')+' + '+roleBonusName+' '+roleBonus+'. Before tactical effects.</p><div class="skillCost">Cost: '+k.specialCost+' personal charge · Uses whole turn</div><small class="skillNext">'+(k.specialUnlocked?nextUpgrade(k.nextSpecialLevel,'Skill bonus +'+k.nextSpecialPower):'Unlocks at Lv '+k.specialUnlock)+'</small></article>';
 if(k.healName)body+=healDetails(s,k,m);
 body+=masteryPanel(s,k.id)+buildSummary(s,k.id)+bondPanel(s,k.id);
 body+='<section class="skillSupplies" aria-label="Owned healing supplies"><h3>Healing supplies</h3><small>One item is consumed to heal one living target. Items do not charge skills.</small>'+Object.entries(HEALING_SUPPLIES).map(([item,heal])=>{const own=count(m.inventory,item),total=members.reduce((n,p)=>n+count(p.inventory,item),0);return '<div class="skillSupply"><span><b>'+esc(item)+'</b><small>Up to '+heal+' HP · Costs 1 item</small></span><span><b>'+own+'</b><small>'+total+' party total</small></span></div>'}).join('')+'</section></section>';
 return body;
}

export {disciplinePanel,disciplineClick} from './discipline-ui.mjs';
