import {installFieldClarity,comparisonHTML} from './field-clarity.mjs';
import {handsOnPlan,sameHandsOn,handsOnPanel} from './hands-on-crafting.mjs';
import {levelRequirement,meetsWeaponLevel,isUniqueFind} from './weapon-levels.mjs';
import {SALT_GEAR,SALT_MATERIALS} from './salt-items.mjs';
import {partyMembers,PARTY_EQUIPMENT} from './party.mjs';
import {RIVER_ITEM_META} from './riverlands.mjs';
import {FARM_META} from './rpg-farm.mjs';
import {itemArt} from './art-bridge.mjs';
import {recipesFor,buyFor,tradeLocation,craftBase,owned,count,craftEligible,saleOffer} from './salt-trade.mjs';
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(op,id,label,disabled=false)=>'<button type="button" data-salt-op="'+op+'" data-salt-id="'+esc(id)+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
const tab=(key,label,active)=>'<button data-salt-tab="'+key+'" aria-pressed="'+(key===active)+'">'+label+'</button>';
const icon=item=>'<canvas width="24" height="24" data-salt-art="'+esc(item)+'" aria-hidden="true"></canvas>';
const supplies={'Honey bun':{heal:8,desc:'A small sweet bun for healing.'},'River glass':{desc:'A river mineral used to reinforce gear and focus lantern staffs.'},'Iron scrap':{desc:'Metal fragments for blade and armour upgrades.'},'Silt crystal':{desc:'A river crystal used to reforge blades.'},'Quartz shard':{desc:'A clear mineral for staff and guard plate upgrades.'}};
export function shopItemInfo(id,s){
 const gear=PARTY_EQUIPMENT[id],material=supplies[id]||SALT_MATERIALS[id]||RIVER_ITEM_META[id]||FARM_META[id]||{};
 if(gear){
  const stats=gear.stat||Object.entries({attack:'Attack',defence:'Defence',ward:'Ward',guard:'Guard'}).filter(([k])=>Number.isFinite(gear[k])).map(([k,name])=>name+' '+(k==='attack'&&gear.slot==='weapon'?'':'+')+gear[k]).join(' · ');
  const wearer=gear.role||gear.wearer;
  return {type:gear.slot[0].toUpperCase()+gear.slot.slice(1),stat:stats+((gear.slot==='weapon'||levelRequirement(id)>1)?' · Requires Lv '+levelRequirement(id):'')+' · '+(wearer?wearer[0].toUpperCase()+wearer.slice(1)+' only':'Any party member'),desc:gear.desc||material.desc||'Equipment for the '+gear.slot+' slot.'};
 }
 if(material.heal)return {type:'Consumable',stat:'Restores up to '+material.heal+' HP to one member',desc:material.desc||'Use from the bag or in battle.'};
 const uses=Object.values(recipesFor(s)).filter(r=>Object.hasOwn(r.materials,id)).map(r=>r.output);
 return {type:'Crafting material',stat:uses.length?'Used for '+uses.join(', '):'Keep for equipment upgrades',desc:material.desc||'A material used in crafting.'};
}
export function saltTradePanel(s,ui){
 if(typeof document!=='undefined')installFieldClarity(document);
 const members=partyMembers(s),m=members.find(n=>n.id===ui.saltMember)||members[0];ui.saltMember=m.id;
 const active=s.saltTradeTab==='forge'?'forge':'trade';
 if(sameHandsOn(s,ui.handsOn)&&ui.handsOn.member===m.id)return '<section class="saltShell">'+handsOnPanel(s,ui.handsOn)+'</section>';
 ui.handsOn=null;
 let body='<section class="saltShell"><div class="saltLedger"><strong>'+s.hero.gold+' crowns</strong><span>'+esc(tradeLocation(s)?.label||'Workshop')+'</span></div><div class="saltTabs">'+tab('forge','Forge',active)+tab('trade','Trade',active)+'</div><nav class="saltTabs">'+members.map(n=>'<button data-salt-member="'+n.id+'" aria-pressed="'+(m===n)+'">'+n.name.split(' ')[0]+'</button>').join('')+'</nav>';
 if(active==='forge'){
 body+='<p class="saltNote">Choose a party member to upgrade their gear. Materials can come from any party bag. Equipped gear is safely replaced.</p>';
 for(const [id,r] of Object.entries(recipesFor(s))){
  const base=craftBase(r,m),haveBase=!!base||!!r.standalone;
  body+='<article class="saltCard">'+icon(r.output)+'<div><strong>'+r.output+'</strong><small>'+SALT_GEAR[r.output].stat+(SALT_GEAR[r.output].wearer?' · '+({cael:'Cael',iona:'Iona',taran:'Taran'}[SALT_GEAR[r.output].wearer]||SALT_GEAR[r.output].wearer)+' only':' · Any party member')+'</small>'+comparisonHTML(s,r.output,m.id,id)+'<ul>'+ ((SALT_GEAR[r.output].slot==='weapon'||levelRequirement(r.output)>1)?'<li class="'+(meetsWeaponLevel(s,r.output,m.id)?'have':'need')+'">Requires Lv '+levelRequirement(r.output)+'</li>':'')+'<li class="'+(haveBase?'have':'need')+'">'+esc(r.standalone?'No base item required':base||(r.bases||[r.base]).join(' or '))+' '+(haveBase?'✓':'required')+'</li>'+Object.entries(r.materials).map(([k,n])=>'<li class="'+(count(members,k)>=n?'have':'need')+'">'+k+' '+count(members,k)+' / '+n+'</li>').join('')+'<li class="'+(s.hero.gold>=r.cost?'have':'need')+'">'+r.cost+' crowns</li></ul>'+button('craft',id,(r.standalone?'Forge · ':'Upgrade · ')+r.cost+' crowns',!craftEligible(s,id,m.id))+(handsOnPlan(s,id)?button('handsOn',id,'Restore by hand · same cost',!craftEligible(s,id,m.id)):'')+'</div></article>';
 }
 }else{
 body+='<p class="saltNote">Tap a party member above to trade from their bag. You can sell ordinary loot, materials, food and spare gear. Equipped items, story keys and essential gear remain protected.</p><h3>Sell from '+m.name.split(' ')[0]+'’s bag</h3>';
 const sell=Object.keys(m.inventory).filter(id=>owned(m.inventory,id)>0).map(id=>({id,...saleOffer(s,id,m.id,members)})).sort((a,b)=>Number(b.enabled)-Number(a.enabled)||a.id.localeCompare(b.id));
 if(!sell.length)body+='<p class="saltNote">This bag is empty.</p>';
 for(const row of sell){const {id,quantity,cost,available,reason,enabled}=row;
 body+='<article class="saltRow'+(!enabled?' saltProtected':'')+'">'+icon(id)+'<div><strong>'+esc(id)+'</strong><small>Owned: '+quantity+(enabled?' · '+available+' available':'')+'</small>'+(isUniqueFind(id)?'<small class="shopStat">Unique find · selling is permanent</small>':'')+(!enabled?'<small class="saltReason">'+esc(reason)+'</small>':'')+'</div>'+button('sell',id,enabled?'Sell · '+cost+' C':'Protected',!enabled)+'</article>';
 }
 body+='<h3>Buy supplies</h3><p class="saltNote">Purchases go to '+m.name.split(' ')[0]+'’s bag.</p>';
 for(const [id,cost] of Object.entries(buyFor(s))){const meta=shopItemInfo(id,s);body+='<article class="saltRow saltPurchase">'+icon(id)+'<div><strong>'+esc(id)+'</strong><small>'+esc(meta.type)+' · Bag: '+owned(m.inventory,id)+'</small><small class="shopStat">'+esc(meta.stat)+'</small><small class="shopDesc">'+esc(meta.desc)+'</small>'+comparisonHTML(s,id,m.id)+'</div>'+button('buy',id,cost+' crowns',s.hero.gold<cost)+'</article>';}
 }
 return body+'<p class="saltNote" role="status">'+esc(ui.saltNote||'')+'</p></section>';
}
export function drawSaltTradeIcons(root){for(const canvas of root.querySelectorAll('[data-salt-art]'))itemArt(canvas,canvas.dataset.saltArt,()=>{});}
