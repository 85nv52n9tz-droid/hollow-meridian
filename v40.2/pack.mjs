import {appearanceURL} from './wardrobe.mjs';
import {installFieldClarity,comparisonHTML} from './field-clarity.mjs';
import {FISH_META} from './fishing-data.mjs';
import {buildGearLabel} from './build-ui.mjs';
import {GEM_STONES,buildInfo} from './progression-builds.mjs';
import {masteryGearLabel} from './mastery-ui.mjs';
import {levelRequirement,meetsWeaponLevel,isUniqueFind} from './weapon-levels.mjs';
import {sign} from './insignia.mjs'
import {SALT_MATERIALS} from './salt-items.mjs'
import * as G from './world.mjs'
const {EQUIPMENT}=G
const original={
 'Lost survey case':['Keys','Story','map','','A traveller’s lost case from Hollow Cavern.'],
 'Iron scrap':['Materials','Common','glass','','A useful metal fragment.'],
 'Quartz shard':['Materials','Uncommon','glass','','A clear crafting mineral.'],
 'Traveler’s blade':['Gear','Common','sword'],
 'Surveyor’s coat':['Gear','Common','coat'],
 'Archivist charm':['Gear','Rare','charm'],
 'Honey bun':['Food','Common','bun','Restores up to 8 HP.','Milo’s gift from the bakery.'],
 'River glass':['Materials','Uncommon','glass','','Recovered from the River Shade.'],
 'Charcoal map':['Keys','Story','map','','A map in Cael’s handwriting, dated tomorrow.'],
 'Archive passage slip':['Keys','Story','slip','','Permission to pass the gate.'],
 'Mira’s note':['Keys','Story','note','','A trace of Mira’s missing name.'],
 'Wayfinder compass':['Keys','Story','compass','','Received from Taran at the causeway.']
}
const drawings={
 seed:'....G../...GGG./..GWWG./..GBBG./...GG..',
 turnip:'...C.C./....CC./..WWGG./.GWWGGG/.GGBBGG/..GGGG./...B...',
 berry:'...CCC./..CC.../.RR.RR./RRRWRRR/RBRRRBR/.RRBRR./..BBB..',
 leaf:'.....CC/...CCCC/..CWCCC/.CWCBC./CCCCC../.CCB.../B......',
 broth:'..W.W../.GGGGG./GWWWWWG/BCCCCCB/.BGGGB./..BBB..',
 tonic:'...GGG.../...BBB.../...SWS.../..SWWSS../.SWCCCSS./.SCCCCCS./.SGGGGGS./.SCCBCCS./..SSSSS..',
 crank:'.....GG../....G..G./....BGG../.....B.../...SSB.../..S....../.SGGG..../..BBB....',
 band:'..GGGG.../.GCCCSG../GCB..BCG./GC....CG./GB....BG./.GCCCCG../..GGGG...',
 knife:'.......SW/......SWS/.....SWS./....SSS../.G.SSS.../..GGG..../..BG...../.B......./G........',
 warden:'.......WC/......WCS/.....WCS./..G.WCS../..GWCS.G./...GRGG../..BGG..../.BG....../G........',

 sword:'........SS/.......SWS/......SWS./.....SWS../.G..SWS.../..GSWS..../...GG...../..B..G..../.B....G.../G.........',
 coat:'..SG..GS../.BBCGGCB../BBBBGCBBC/BWBCGCBWC/BCBCGCBCB/GGBBGCBGG/..BBBBB../.BBC.CBB./.GC...CG.',
 charm:'G.......G/.G.....G./..G...G../...GGG.../..GCCC G../.GCBWBCG./.GCBBCBG./..GCCCG../...GGG.../....G....',
 bun:'...GGG.../.GGWWGGG./GGWWGGWGG/GGGBGGGBG/BGGGGGGGB/.BBBBBBB.',
 glass:'....WCC../...WCSCB./..WCCSCB./.WCCSCB../.WCSCCB../.CCSCB.../.CSCB..../.BCB.....',
 map:'GGG.GGG../GWWGWWWG./GWCWGWCGG/GWCCGWCRG/GWRGCCWWG/GWWGWWGGG/GGG.GG...',
 slip:'GGGGGGG/GWWWWWG/GBBBBWG/GWWWWWG/GBBBWWG/GWWRRRG/GWWWRWG/GGGGGGG',
 note:'GGGGGGGG/GWWWWWWG/GGWWWWGG/GWG RRGWG/GWWRRWWG/GWWWWWWG/GGGGGGGG',
 compass:'...GGG.../..G...G../.GGGGGGG./GCCCBRCCG/GCCBRRCCG/GCCBWCCCG/GCCWWCCCG/GCWWBCCCG/.GGGGGGG.'
}
// Pixel clusters are shaded individually, with a one-pixel keyline and light-facing bevel.
function paint(canvas,icon){
 const rows=(drawings[icon]||drawings.compass).replaceAll(' ','').split('/'),c=canvas.getContext('2d')
 const colors={G:['#aa5624','#efaa42','#ffec99'],W:['#ae8257','#f3d799','#fffbea'],S:['#587793','#b2daed','#ffffff'],B:['#50293a','#a45636','#e89347'],C:['#16475c','#229599','#8ff5da'],R:['#802838','#e74643','#ff9e69']}
 const at=(x,y)=>colors[rows[y]?.[x]],oy=2+10-rows.length,ox=12-Math.max(...rows.map(r=>r.length))
 for(let pass=0;pass<2;pass++)rows.forEach((r,y)=>[...r].forEach((ch,x)=>{
   const a=colors[ch],u=x*2+ox,v=y*2+oy
   if(!a)return
   if(!pass){c.fillStyle='#100e20';c.fillRect(u-1,v-1,4,5);return}
   c.fillStyle=a[1];c.fillRect(u,v,2,2)
   c.fillStyle=a[0];c.fillRect(u+1,v+1,1,1)
   if(!at(x,y-1)||rows[y-1][x]!==ch){c.fillStyle=a[2];c.fillRect(u,v,2,1)}
   if(!at(x-1,y)){c.fillStyle=a[2];c.fillRect(u,v,1,2)}
 }))
}
function info(id){
 if(GEM_STONES[id])return ['Keys','Uncommon','glass',GEM_STONES[id].desc,'Shared relic stone · fit or remove at Reefsmith’s Hall. Not for sale.'];
 const item=FISH_META[id]||SALT_MATERIALS[id]||G.RIVER_ITEM_META[id]||G.ITEMS?.[id]||G.ITEM_META?.[id]||G.FOOD?.[id]||{},eq=EQUIPMENT[id]
 const kind=String(item.category||item.type||'').toLowerCase()
 const type=eq?'Gear':item.heal||/food|consum/.test(kind)?'Food':/material/.test(kind)?'Materials':'Keys'
 const icon=({weapon:'sword',armour:'coat',accessory:'charm'})[eq?.slot]||({Food:'bun',Materials:'glass',Keys:'note'})[type]
 const base=original[id]||[type,eq?'Uncommon':'Story',icon]
 const tier=String(eq?.rarity||item.rarity||base[1]).toLowerCase()
 return [base[0],tier[0].toUpperCase()+tier.slice(1),({'Ferry knife':'knife','River tonic':'tonic','Floodgate crank':'crank','Reedwoven band':'band','Riverwarden blade':'warden'})[id]||item.icon||base[2],eq?.stat||item.stat||(item.heal?'Restores '+item.heal+' HP':base[3]),eq?.desc||item.desc||item.description||base[4]]
}
import {portrait,itemArt} from './art-bridge.mjs'
const titles={attack:'ATK',defence:'DEF',guard:'GRD',ward:'WRD'}
const short=m=>m.name.split(' ')[0]
function changes(member,eq,id,state){return comparisonHTML(state,id,member.id);}
function field(id,selected,count,equipped,label){
 if(!id)return '<span class="socket empty" aria-label="'+(label||'Empty')+'"></span>'
 const rarity=info(id)[1]
 return '<button class="socket '+rarity+'" aria-label="'+id+'" aria-pressed="'+selected+'" data-item="'+id+'"><canvas data-art="'+id+'"></canvas>'+
 (count>1?'<small>×'+count+'</small>':'')+(equipped?'<i title="Equipped">E</i>':'')+'</button>'
}
export function inventory(s,ui,root){
 if(typeof document!=='undefined')installFieldClarity(document);
 const members=G.partyMembers(s),m=members.find(p=>p.id===ui.member)||members[0]
 ui.member=m.id
 const bag=m.inventory,eq=m.equipment,stats=m.stats
 const rank=['Story','Legendary','Epic','Rare','Uncommon','Common']
 const ids=Object.keys(bag).filter(id=>bag[id]>0)
 const visible=ids.filter(id=>ui.tab==='All'||info(id)[0]===ui.tab).sort((a,b)=>(ui.sort?0:rank.indexOf(info(a)[1])-rank.indexOf(info(b)[1]))||a.localeCompare(b))
 const pageSize=30,pages=Math.max(1,Math.ceil(visible.length/pageSize));ui.bagPage=Math.max(0,Math.min(pages-1,Number(ui.bagPage)||0));if(!ui.missing&&!visible.includes(ui.id))ui.id=visible[ui.bagPage*pageSize];if(ui.id&&visible.includes(ui.id)&&!ui.bagPaging)ui.bagPage=Math.floor(visible.indexOf(ui.id)/pageSize);if(ui.bagPaging){ui.id=visible[ui.bagPage*pageSize];ui.bagPaging=false;}const visiblePage=visible.slice(ui.bagPage*pageSize,(ui.bagPage+1)*pageSize)
 const id=ui.id,gear=EQUIPMENT[id],worn=Object.values(eq)
 let body='<div class="kit"><header><h2 id="panelTitle">'+(s.menu==='bag'?'Satchel':'Equipment')+'</h2><span class="gold"><i></i>'+s.hero.gold+'</span><button id="closePanel" aria-label="Close">×</button></header>'
 body+='<nav class="roster">'+members.map(n=>'<button data-member="'+n.id+'" aria-pressed="'+(n===m)+'">'+short(n)+'</button>').join('')+'</nav>'
 const column=keys=>'<div class="rack">'+keys.map(k=>{
 const label=k[0].toUpperCase()+k.slice(1)
 const socket=eq[k]?field(eq[k],eq[k]===id,1,false,k):'<button class="socket vacant" data-empty="'+k+'" aria-label="Empty '+k+'">'+sign(k)+'</button>'
 return '<div>'+socket+'<small>'+label+'</small></div>'
 }).join('')+'</div>'
 body+='<div class="loadout">'+column(['head','weapon','boots'])+
 '<div class="effigy"><strong>'+m.name+(m.level?' · Lv '+m.level:'')+'</strong><img src="'+(m.id==='cael'&&appearanceURL('battle')||'artpack/battlers/'+m.id+'-idle.png')+'" alt="Character illustration of '+m.name+'"><b>HP '+m.hp+' / '+m.maxHp+'</b>'+ 
 '<div class="life"><i style="width:'+100*m.hp/m.maxHp+'%"></i></div></div>'+column(['armour','shield','accessory'])+'</div>'
 const relic=buildInfo(s,m.id);if(relic?.gemIssued)body+='<div class="abilities"><span>RELIC <b>'+(relic.socket||'Empty')+'</b></span><span>One socket · Reefsmith’s Hall</span></div>';
 body+='<div class="abilities">'+Object.keys(titles).map(k=>'<span>'+titles[k]+' <b>'+stats[k]+'</b></span>').join('')+'</div>'
 body+='<div class="bagLine"><b>Bag · '+ids.length+'</b><button data-sort="yes" aria-label="Change sort order">'+(ui.sort?'Name':'Rarity')+'</button></div>'
 body+='<nav class="categories">'+['All','Gear','Food','Materials','Keys'].map(t=>'<button data-tab="'+t+'" aria-pressed="'+(t===ui.tab)+'">'+t+'</button>').join('')+'</nav>'
 if(pages>1)body+='<nav class="categories" aria-label="Bag pages"><button data-bagpage="'+(ui.bagPage-1)+'" '+(ui.bagPage===0?'disabled':'')+'>Previous</button><b>Page '+(ui.bagPage+1)+' / '+pages+'</b><button data-bagpage="'+(ui.bagPage+1)+'" '+(ui.bagPage===pages-1?'disabled':'')+'>Next</button></nav>';
 body+='<div class="sockets">'+visiblePage.map(n=>field(n,id===n,bag[n],worn.includes(n))).join('')+field().repeat(Math.max(10,Math.ceil(visiblePage.length/5)*5)-visiblePage.length)+'</div>'
 if(id){
 const [type,tier,,stat,desc]=info(id)
 body+='<section class="inspect '+tier+'"><div class="identity"><canvas data-art="'+id+'"></canvas><div><strong>'+id+'</strong><small>'+tier+' · '+(gear?.slot||type)+' · ×'+bag[id]+'</small></div></div>'
 if(ui.send){
 body+='<p>Give one to</p><div class="ops">'+members.filter(n=>n!==m).map(n=>'<button data-to="'+n.id+'">'+short(n)+'</button>').join('')+'<button data-cancel="true">Back</button></div>'
 }else{
 if(stat)body+='<b class="trait">'+stat+'</b>'
 if(isUniqueFind(id))body+='<p class="trait">Unique discovery · one per adventure. If sold, it cannot drop again.</p>'
 if(gear&&(gear.slot==='weapon'||levelRequirement(id)>1))body+='<p class="trait">Requires Lv '+levelRequirement(id)+(meetsWeaponLevel(s,id,m.id)?' · eligible':worn.includes(id)?' · already equipped':' · character level too low')+'</p>'
 if(gear?.slot==='weapon'&&(!(gear.role||gear.wearer)||(gear.role||gear.wearer)===m.id))body+=masteryGearLabel(s,m.id)+buildGearLabel(s,m.id);
 if(gear)body+=changes(m,gear,id,s)
 body+='<p>'+(desc||'')+'</p><div class="ops">'
 if(gear&&(!(gear.role||gear.wearer)||(gear.role||gear.wearer)===m.id))body+=worn.includes(id)?'<button data-remove="'+gear.slot+'">Unequip</button>':'<button data-gear="'+id+'"'+(levelRequirement(id)>1&&!meetsWeaponLevel(s,id,m.id)?' disabled':'')+'>Equip</button>'
 if(type==='Food')body+='<button id="useFood" data-food="'+id+'">Use · '+short(m)+'</button>'
 if(type!=='Keys'&&!worn.includes(id)&&members.length>1)body+='<button data-send="true">Transfer</button>'
 body+='</div>'
 }
 body+='</section>'
 }else body+='<p class="noitems">'+(ui.missing?'Choose another slot or item.':'No items in this category.')+'</p>'
 if(ui.note)body+='<div role="status" class="feedback">'+ui.note+'</div>'
 const scroll=root.querySelector('.sockets')?.scrollTop||0
 root.innerHTML=body+'</div>'
 root.querySelector('.sockets').scrollTop=scroll

 for(const canvas of root.querySelectorAll('[data-art]')){
 const name=canvas.dataset.art
 if(GEM_STONES[name]){const c=canvas.getContext('2d');c.clearRect(0,0,24,24);const pal=GEM_STONES[name].color;const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};rect(8,2,8,2,'#171523');rect(5,4,14,15,'#171523');rect(8,19,8,3,'#171523');rect(9,4,6,2,pal);rect(7,6,10,11,pal);rect(9,17,6,3,pal);rect(9,6,3,5,'#f5e9d4');rect(14,13,3,4,'#3e4c5c');}else itemArt(canvas,name,c=>paint(c,info(name)[2]))
 }
}
export function select(s,ui,b){
 const d=b.dataset
 const confirm=(ok,text)=>{ui.note=ok?text:'Unavailable for '+ui.member;ui.send=false}
 ui.note=''
 if(d.to)confirm(G.transferItem(s,ui.id,ui.member,d.to,1),'Transferred to '+G.partyMembers(s).find(n=>n.id===d.to).name)
 else if(d.send)ui.send=true
 else{
 ui.send=false
 if(d.empty){
 ui.tab='Gear';ui.id=Object.keys(G.memberInventory(s,ui.member)).find(k=>EQUIPMENT[k]?.slot===d.empty)
 ui.note=ui.id?'':'No '+d.empty+' in this bag.'
 ui.missing=!ui.id
 }else ui.missing=false
 if(d.member){ui.member=d.member;ui.id=null;ui.bagPage=0}
 if(d.tab){ui.tab=d.tab;ui.id=null;ui.bagPage=0}
 if(d.sort){ui.sort=!ui.sort;ui.bagPage=0;ui.id=null}
 if(d.bagpage!==undefined){ui.bagPage=Math.max(0,Number(d.bagpage)||0);ui.bagPaging=true;}
 if(d.item){ui.id=d.item;if(b.closest('.loadout'))ui.tab='Gear'}
 if(d.gear)confirm(G.equip(s,d.gear,ui.member),'Equipped '+d.gear)
 if(d.remove)confirm(G.unequip(s,d.remove,ui.member),'Unequipped')
 if(d.food)confirm(G.useFood(s,d.food,ui.member),'Used '+d.food)
 }
}
