import {buildContact,buildInfo,buildModifiers,relicDescription,GEM_STONES,TEMPER_COST,BUILD_RANKS} from './progression-builds.mjs';
import {partyMembers} from './party.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(action,arg,id,label,disabled=false)=>'<button type="button" data-build-action="'+esc(action)+'" data-build-arg="'+esc(arg)+'" data-build-member="'+esc(id)+'"'+(disabled?' disabled':'')+'>'+esc(label)+'</button>';
const temperText=(s,id)=>{const i=buildInfo(s,id);return i.temp?i.temp.weapon+' · '+(i.temp.choice==='keen'?'Keen +'+i.refinement+' attack':'Steadied +'+i.refinement+' '+(id==='cael'?'defence':id==='iona'?'ward':'guard'))+(i.tempActive?' · active':' · inactive'):'No temper';};
const visible=(s,i)=>({
 path:i.buildTaught||!!s.story?.chapter3?.complete,
 temper:i.temperTaught||!!s.story?.chapter4?.complete,
 socket:i.gemIssued||!!s.story?.chapter6?.complete
});
export function buildSummary(s,id){
 const i=buildInfo(s,id);if(!i)return '';
 const v=visible(s,i);if(!v.path&&!v.temper&&!v.socket)return '';
 const m=buildModifiers(s,id),mods=Object.entries(m).filter(([,n])=>n).map(([k,n])=>'+'+n+' '+k).join(' · ');
 let body='<article class="skillCard"><div class="skillCardHead"><div><strong>'+(v.path?'Character path':'Equipment refinements')+'</strong>';
 if(v.path)body+='<small>'+ (i.path?esc(i.choices[i.path].name)+' · Rank '+i.rank:i.buildTaught?'Choose a path':'Optional training available')+'</small>';
 body+='</div></div>';
 if(v.path)body+='<p>'+ (i.path?esc(i.choices[i.path].desc)+(i.nextLevel?' Next rank at Lv '+i.nextLevel+'.':' Maximum rank.'):i.buildTaught?'Choose in Party → Disciplines, or visit Mentor Vessa to change direction.':'Speak with the mentor at Highmarket Forge; first rank requires Lv 5. Explore the Disciplines map in Party.')+'</p>';
 if(v.temper)body+='<small>Weapon temper · '+esc(temperText(s,id))+'</small>';
 if(v.socket)body+='<small>Relic · '+(i.socket?esc(i.socket)+' · '+esc(relicDescription(s,id,i.socket)):i.gemIssued?'Empty socket':'Speak with the lapidary')+'</small>';
 return body+(mods?'<small>Combined refinement: '+esc(mods)+'</small>':'')+'</article>';
}
export function buildGearLabel(s,id){
 const i=buildInfo(s,id);if(!i)return '';
 const v=visible(s,i);if(!v.temper&&!v.socket)return '';
 return '<p class="trait">'+(v.temper?'Weapon temper · '+esc(temperText(s,id)):'')+(v.socket?(v.temper?'<br>':'')+'<small>Relic socket · '+(i.socket?esc(i.socket)+' · '+esc(relicDescription(s,id,i.socket)):i.gemIssued?'Empty':'Speak with the lapidary')+'</small>':'')+'</p>';
}
export function buildWorkshopPanel(s,ui={}){
 const p=buildContact(s);
 const members=partyMembers(s),kind=p?.kind;
 const title={build:'Character paths',temper:'Weapon tempering',socket:'Relic sockets'}[kind]||'Equipment workshop';
 const shell='<section class="journalShell workshopShell"><div class="journalHeader"><div class="journalTitle"><div class="subtitle">EQUIPMENT WORKSHOP</div><h2 id="panelTitle">'+title+'</h2></div><nav class="journalSettings" aria-label="Workshop tools"><button class="close" id="closePanel" aria-label="Close workshop">×</button></nav></div><div class="journalBody workshopBody">';
 if(!p)return shell+'<p class="workshopContact">Return to the workshop contact.</p></div></section>';
 let body=shell+'<section class="partySkillSheet buildWorkshop"><div class="workshopContact"><small>WORKSHOP CONTACT</small><strong>'+esc(p.name)+'</strong></div>';
 if(kind==='temper')body+='<small>Actual cost: '+TEMPER_COST.gold+' gold + '+TEMPER_COST.count+' '+TEMPER_COST.material+' · Owned '+s.hero.gold+' gold, '+(s.inventory[TEMPER_COST.material]||0)+' scrap. Choose a balanced finish for the equipped weapon. Replacing a temper costs the same; the previous finish is lost.</small>';
 if(kind==='socket')body+='<small>One socket per traveller. Remove a stone before fitting another. Removed stones return to the shared satchel.</small>';
 for(const m of members){const i=buildInfo(s,m.id);
 body+='<article class="skillCard"><div class="skillCardHead"><div><strong>'+esc(m.name)+'</strong><small>Lv '+m.level+'</small></div></div>';
 if(kind==='build'){body+='<small>'+(i.eligible?'Rank '+BUILD_RANKS.filter(x=>m.level>=x).length+' · Free retraining (refunds refinements)':'Available from Lv 5')+'</small>';
 for(const [k,q] of Object.entries(i.choices)){body+='<p><b>'+esc(q.name)+'</b> · '+esc(q.desc)+'</p><div class="ops">'+btn('path',k,m.id,i.path===k?'Selected':'Choose '+q.name,!i.eligible||i.path===k)+'</div>';}
 }else if(kind==='temper'){
 body+='<p>'+esc(m.equipment.weapon||'No weapon')+'</p><small>'+esc(temperText(s,m.id))+'</small>';
 const unaffordable=!m.equipment.weapon||s.hero.gold<TEMPER_COST.gold||!(s.inventory[TEMPER_COST.material]>=TEMPER_COST.count);
 for(const [k,label] of [['keen','Keen · Attack +'+i.refinement],['steadied','Steadied · '+(m.id==='cael'?'Defence':m.id==='iona'?'Ward':'Guard')+' +'+i.refinement]])body+='<div class="ops">'+btn('temper',k,m.id,label,unaffordable||i.tempActive&&i.temp.choice===k)+'</div>';
 }else{body+='<p>Socket · '+esc(i.socket||'Empty')+'</p>';if(i.socket)body+='<div class="ops">'+btn('removeGem','',m.id,'Remove '+i.socket)+'</div>';
 else for(const [k,g] of Object.entries(GEM_STONES))body+='<div class="ops">'+btn('socket',k,m.id,k+' · '+relicDescription(s,m.id,k)+' · '+(s.inventory[k]||0)+' available',!s.inventory[k])+'</div>';
 }
 body+='</article>';
 }
 return body+'</section></div></section>';
}
