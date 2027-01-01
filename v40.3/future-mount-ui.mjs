import {unlockedFutureAnimals,selectedFuture} from './future-mounts.mjs';
const safe=s=>String(s).replace(/[<>&"']/g,x=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[x]));
const pct=x=>Math.round((x-1)*100)+'%';
export function mountSelector(s){
 const list=unlockedFutureAnimals(s),moss=s.mount?.stage===5,selected=selectedFuture(s);if(!moss&&!list.length)return '';
 const rows=[...(moss?[{id:'mossback',name:'Mossback',description:'Woodland riding companion and original scent trails.',speed:1.45,terrainSpeed:1.45,terrain:'ordinary walkable outdoor terrain'}]:[]),...list];
 return '<section class="mountSelector"><h3>Riding companions</h3><p>Choose an earned animal. Travel bonuses apply only to already walkable outdoor terrain. No locked route or water crossing is bypassed.</p>'+rows.map(a=>'<button class="mountRow" data-mount-select="'+safe(a.id)+'" aria-pressed="'+((selected?.id||'mossback')===a.id)+'"><canvas width="48" height="48" data-mount-art="'+safe(a.id)+'"></canvas><span><b>'+safe(a.name)+'</b><small>'+safe(a.terrain)+' · +'+pct(a.speed)+' travel / +'+pct(a.terrainSpeed)+' preferred terrain</small><small>'+safe(a.description)+'</small></span></button>').join('')+'</section>'
}
