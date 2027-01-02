import {BONDS,bondProgress,bondUnlocked,bondMove,bondPreview} from './bonding.mjs';
import {memberStats} from './party.mjs';
const N={cael:'Cael',iona:'Iona',taran:'Taran'};
const esc=x=>String(x??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const names=b=>b.pair.map(id=>N[id]).join(' &amp; ');
const title=b=>esc(b.name);
const details=(b,s,actor)=>{const partner=b.pair.find(id=>id!==actor),p=bondPreview(b.id,{actorStats:memberStats(s,actor),partnerStats:memberStats(s,partner)});if(!p)return esc(b.description);
 let result=p.damage?'<b>'+p.damage+' base damage</b> to one foe':p.healCap?'<b>Up to '+p.healCap+' HP each</b> to the two conscious partners, no revival':'';
 if(p.guard)result+=' · +'+p.guard+' guard for the acting partner’s immediate enemy reply';
 if(p.interrupt)result+=' · interrupts the selected foe if charging';return result;};
const labels=['Not started','Shared practice accepted','Field lesson complete','Trust earned'];
export function bondPanel(s,actor){
 if(!Object.hasOwn(N,actor))return '';
 if(!s.story?.chapter4?.complete&&!s.bonds)return '';
 const rows=BONDS.filter(b=>b.pair.includes(actor)&&(bondProgress(s,b.id)>0||s.story?.['chapter'+(b.chapter-1)]?.complete&&s.camping?.unlocked&&s.camping.discovered?.includes('camp-'+b.camp.map))).map(b=>{const n=bondProgress(s,b.id),move=bondMove(s,actor,b.id),unlocked=n===3;const chapterReady=s.story?.['chapter'+(b.chapter-1)]?.complete;
 return '<div class="skillSupply" style="align-items:start"><span style="min-width:0"><b>'+(unlocked?title(b):'Shared practice')+'</b><small>'+names(b)+' · Trust '+n+'/3</small><small>'+(unlocked?details(b,s,actor):esc(b.title))+'</small><small>'+(unlocked?'100 team charge · Whole turn · Once per pair each battle':'Finish the optional camp lesson to unlock a joint technique.')+'</small></span><span style="min-width:58px;text-align:right"><b>'+(unlocked?'Unlocked':chapterReady?'Training':'Ch '+b.chapter)+'</b><small>'+esc(unlocked?(move?.ready?'Ready':move?.reason||'Both partners must be present.'):labels[n])+'</small></span></div>';}).join('');
 if(!rows)return '';
 return '<section class="skillSupplies" aria-label="Trust and joint techniques"><h3>Trust &amp; joint techniques</h3><small>Earn trust through optional shared camp lessons. Team Strike remains available. Both partners must be conscious.</small>'+rows+'</section>';
}
export function bondCampPanel(s,c){
 const b=BONDS.find(b=>b.camp.map===c?.map&&s.story?.['chapter'+(b.chapter-1)]?.complete);if(!b)return '';
 const n=bondProgress(s,b.id),btn=(op,label)=>'<button class="campButton" data-bond="'+op+'" data-bond-id="'+b.id+'">'+label+'</button>';
 return '<section class="campMemory"><div><b>Shared practice · '+names(b)+'</b><p>'+esc(b.title)+' · Trust '+n+'/3</p><p>'+(n===0?'Set aside a little time to learn from each other.':n===1?'Examine '+esc(b.field.label)+' on the next coastal route.':n===2?'Speak together once more to finish your lesson.':title(b)+' learned. Costs 100 team charge; one use per encounter.')+'</p></div>'+(n===0?btn('start','Talk about joint techniques'):n===2?btn('finish','Finish shared practice'):'')+'</section>';
}
