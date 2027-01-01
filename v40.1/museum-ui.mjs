import {museumRecords,galleryProgress,storageCount} from './museum-archive.mjs';
import {PARTY_EQUIPMENT,partyMembers} from './party.mjs';
import {meetsWeaponLevel} from './weapon-levels.mjs';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const BTN=(op,item,id,label,disabled=false)=>'<button class="bigButton museumButton" data-locker-action="'+esc(op)+'" data-locker-item="'+esc(item)+'" data-locker-member="'+esc(id)+'"'+(disabled?' disabled':'')+'>'+esc(label)+'</button>';
const title={river:'Brackenford memorial',explore:'Explorer’s folio',rare:'Unique discoveries'};
export function museumGalleryPanel(s,ui={}){
 const records=museumRecords(s),section=['river','explore','rare'].includes(ui.museumSection)?ui.museumSection:['river','explore','rare'].includes(s.museumDisplay)?s.museumDisplay:'river';
 let body='<section class="museumArea"><p class="museumLead">Curator Lene’s collection · '+records.length+' recorded discoveries</p><p class="tip">Copies and notes from discoveries already earned. Your equipment, unique finds and supplies are never donated or consumed.</p><nav class="museumTabs">'+Object.keys(title).map(k=>'<button data-museum-section="'+k+'" aria-pressed="'+(section===k)+'">'+({river:'River',explore:'Explore',rare:'Relics'})[k]+'</button>').join('')+'</nav><h3>'+title[section]+'</h3>';
 if(section==='river'&&s.museum?.quest===1)body+='<p>Archive project · '+Math.min(3,galleryProgress(s))+' / 3 river records</p>';
 const visible=records.filter(r=>r.section===section);
 body+=visible.length?visible.map((r,i)=>'<article class="museumRecord"><span class="museumSeal" aria-hidden="true">'+({river:'◇',explore:'✧',rare:'◈'})[r.section]+'</span><div><b>'+esc(r.title)+'</b><small>'+esc(r.desc)+'</small></div></article>').join(''):'<p class="tip">This case is empty. Records appear as you make discoveries on your own journey.</p>';
 return body+'</section>';
}
const compatible=(item,id)=>{let g=PARTY_EQUIPMENT[item];return g&&(!(g.role||g.wearer)||(g.role||g.wearer)===id);};
export function lockerPanel(s,ui={}){
 const members=partyMembers(s),m=members.find(x=>x.id===ui.lockerMember)||members[0];if(!m)return '<p>Recruit your party first.</p>';
 ui.lockerMember=m.id;const tab=['storage','presets'].includes(ui.lockerTab)?ui.lockerTab:'storage',stored=s.museum?.storage||{},sets=s.museum?.presets?.[m.id]||{};
 let body='<section class="museumArea"><p class="museumLead">Expedition refuge · Gear locker</p><p class="tip">Stored gear belongs to your party. Nothing is sold or duplicated here. Weapons you are wearing and your last usable weapon cannot be stored.</p><nav class="museumTabs">'+members.map(p=>'<button data-locker-tab-member="'+p.id+'" aria-pressed="'+(p.id===m.id)+'">'+esc(p.name.split(' ')[0])+'</button>').join('')+'</nav><nav class="museumTabs"><button data-locker-tab="storage" aria-pressed="'+(tab==='storage')+'">Storage · '+storageCount(s)+'/50</button><button data-locker-tab="presets" aria-pressed="'+(tab==='presets')+'">Loadouts</button></nav>';
 if(tab==='storage'){
  body+='<h3>Store unused gear</h3>';const items=Object.entries(m.inventory).filter(([k,n])=>compatible(k,m.id)&&n>Object.values(m.equipment).filter(v=>v===k).length);
  body+=items.length?items.map(([k,n])=>'<article class="museumRecord"><div><b>'+esc(k)+' ×'+n+'</b><small>'+esc(PARTY_EQUIPMENT[k].stat||'Equipment')+'</small></div>'+BTN('deposit',k,m.id,'Store one',storageCount(s)>=50)+'</article>').join(''):'<p class="tip">No unused eligible gear in this bag.</p>';
  body+='<h3>Shared locker</h3>';
  body+=Object.keys(stored).length?Object.entries(stored).map(([k,n])=>'<article class="museumRecord"><div><b>'+esc(k)+' ×'+n+'</b><small>'+esc(PARTY_EQUIPMENT[k].stat||'Equipment')+'</small></div>'+BTN('withdraw',k,m.id,compatible(k,m.id)?'Retrieve':'Wrong role',!compatible(k,m.id))+'</article>').join(''):'<p class="tip">The locker is empty.</p>';
 }else{
  body+='<p>Save two personal gear arrangements. Applying a loadout requires the actual items in this companion’s bag and the correct level; stored or sold items cannot be equipped.</p>';
  for(const k of ['a','b']){
   const p=sets[k],ready=p&&Object.entries(p).every(([slot,item])=>compatible(item,m.id)&&m.inventory[item]>0&&meetsWeaponLevel(s,item,m.id));
   body+='<article class="museumRecord museumPreset"><div><b>Loadout '+k.toUpperCase()+'</b><small>'+ (p?Object.entries(p).map(([slot,item])=>esc(slot)+' · '+esc(item)).join('<br>'):'Empty')+'</small><small>'+ (p?ready?'Ready to equip':'Some gear is missing or level locked':'Save your current worn equipment')+'</small></div><div class="museumOps">'+BTN('savePreset',k,m.id,p?'Overwrite':'Save current',!m.equipment.weapon)+BTN('applyPreset',k,m.id,'Equip loadout',!ready)+(p?BTN('erasePreset',k,m.id,'Clear'):'')+'</div></article>';
  }
 }
 body+=ui.lockerNote?'<p role="status" class="tip">'+esc(ui.lockerNote)+'</p>':'';
 return body+'</section>';
}
export function installMuseumStyle(doc=document){if(doc.getElementById('museumStyle'))return;const s=doc.createElement('style');s.id='museumStyle';s.textContent='.museumArea{color:#e3e3d8;min-width:0}.museumLead{font-weight:700;color:#efd49c}.museumTabs{display:flex;gap:5px;margin:8px 0}.museumTabs button{flex:1;min-width:0;min-height:44px;white-space:normal;font-size:12px;padding:6px 2px}.museumTabs button[aria-pressed=true]{border-color:#e2b86c;background:#4a4c47}.museumArea h3{font-size:16px;color:#f1d19b;margin:12px 0 7px}.museumRecord{display:flex;align-items:center;gap:7px;border:1px solid #6d776f;background:linear-gradient(140deg,#233a4a,#172a3e);border-radius:7px;padding:8px;margin:5px 0;min-width:0}.museumRecord>div:first-of-type{flex:1;min-width:0}.museumRecord b,.museumRecord small{display:block;overflow-wrap:anywhere}.museumRecord small{font-size:12px;line-height:1.35;color:#bbccd0;margin-top:3px}.museumSeal{border:1px solid #bda367;border-radius:50%;display:grid;place-items:center;font-size:22px;flex:0 0 38px;height:38px;color:#f1d18e;background:radial-gradient(circle,#366080,#15283f)}.museumRecord .museumButton{width:auto;min-width:80px;min-height:44px;font-size:12px;padding:6px;white-space:normal}.museumPreset{display:block}.museumOps{display:flex;gap:4px;flex-wrap:wrap;margin-top:8px}.museumOps .museumButton{flex:1;min-width:0}.museumArea p{font-size:13px;line-height:1.4}';doc.head.append(s);}
