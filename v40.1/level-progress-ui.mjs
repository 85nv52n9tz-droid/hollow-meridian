const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
export function xpBarHTML(m){
 const need=Math.max(0,m.xpNeeded||0),amount=Math.max(0,m.xp||0),remaining=Math.max(0,need-amount);
 return '<div class="memberXp"><progress aria-label="'+esc(m.name)+' level progress" value="'+(need?Math.min(amount,need):1)+'" max="'+(need||1)+'"></progress><small>'+(need?'XP '+amount+' / '+need+' · '+remaining+' to next level':'Maximum level')+'</small></div>';
}
export const gainText=gains=>[['maxHp','Max HP'],['attack','Attack'],['defence','Defence'],['ward','Ward'],['guard','Guard']].filter(([id])=>gains?.[id]>0).map(([id,label])=>label+' +'+gains[id]).join(' · ')||'Level advanced';
