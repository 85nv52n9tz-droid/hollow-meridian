import {masteryInfo} from './equipment-mastery.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
export function masteryPanel(s,id='cael'){
 const k=masteryInfo(s,id);if(!k||!k.introduced)return '';
 const status=k.trained?'Rank '+k.rank:k.training===2?'Return to mentor':k.training===1?'Practice frame':'Training locked';
 const discovered=(s.story?.visited||[]).includes('briarworkshop')||s.map==='briarworkshop';
 if(!k.trained&&!discovered&&!k.training)return '<article class="skillCard masterySkill" aria-label="Weapon mastery"><div class="skillCardHead"><strong>Weapon mastery</strong></div><small>Practice from distinct victories is remembered. A mentor will teach you more later.</small></article>';
 const instruction=k.trained?'Learned for life. Upgrading, selling or switching weapons never removes it.':k.training===2?'Return to the practice mentor to complete training.':k.training===1?'Inspect the marked practice frame at the workshop.':k.introduced?(discovered?'The practice mentor at Orren’s workshop can teach it.':'A practice mentor later in the journey can teach it.'):'Speak with a weapon trainer in the Lantern Quarter.';
 const limit=k.nextMarks===null?k.maxMarks:k.trained?k.nextMarks:k.maxMarks,next=k.trained?k.nextMarks===null?'Maximum technique rank':'Next rank at '+k.nextMarks+' distinct victories · +'+(k.rank+1)+' special bonus':'Practice already earned is retained until training.';
 return '<article class="skillCard masterySkill" aria-label="Weapon mastery"><div class="skillCardHead"><div><strong>Honed Technique</strong><small>Weapon mastery · '+esc(k.name)+'</small></div><span class="skillBadge '+(k.trained?'ready':'')+'">'+status+'</span></div><p>'+(k.trained?'<b>+'+k.bonus+' to the charged special</b> · Same 100-charge cost.':'<b>Permanent special refinement</b> · No new skill currency.')+'</p><div class="masteryMark"><span>Proficiency</span><b>'+k.marks+' / '+limit+'</b></div><progress aria-label="'+esc(k.name)+' weapon proficiency" max="'+Math.max(1,limit)+'" value="'+Math.min(k.marks,limit)+'"></progress><small>'+next+'</small><small>'+instruction+'</small><small>One mark per distinct earned victory when this member lands Attack or Special with an equipped weapon. Repeats, guarding, items and retreat earn none.</small></article>';
}
export function masteryGearLabel(s,id='cael'){
 const k=masteryInfo(s,id);if(!k||!k.introduced)return '';
 return '<p class="trait masteryGear">Weapon mastery · '+(k.trained?'Honed Technique R'+k.rank+' · +'+k.bonus+' charged special':k.introduced?'Training not yet completed':'Training available later')+'<br><small>'+k.marks+' distinct victories · Belongs to '+esc(k.name)+', not the item.</small></p>';
}
