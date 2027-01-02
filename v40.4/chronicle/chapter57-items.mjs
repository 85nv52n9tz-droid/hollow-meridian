// Chapter V–VII regional gear, deliberately alternate paths (buy or craft)
// and independent optional one-time finds. Nothing here gates story progress.
// Item names refer to materials and craft traditions, not hidden plot events.
const gear=(wearer,slot,stats,rarity,desc)=>Object.freeze({wearer,slot,...stats,rarity,stat:Object.entries(stats).map(([k,v])=>({attack:'Attack',defence:'Defence',ward:'Ward',guard:'Guard'}[k])+' '+(k==='attack'&&slot==='weapon'?'':'+')+v).join(' · '),desc});
export const CHAPTER57_GEAR=Object.freeze({
 // V: a reliable, cheap bridge from the earlier workshops. Existing kit remains useful.
 'Tideward blade':gear('cael','weapon',{attack:20},'Uncommon','A tempered edge set into a copper-ribbed grip, made for long journeys.'),
 'Amber lantern staff':gear('iona','weapon',{attack:12,ward:5},'Uncommon','Amber glass in a reinforced wooden frame holds a steady lantern light.'),
 'Oakbound pole':gear('taran','weapon',{attack:11,guard:3},'Uncommon','Seasoned oak and iron bindings balance this sturdy ferryman’s pole.'),
 'Copperthread cap':gear('cael','head',{defence:2},'Uncommon','Copper-thread seams and a flexible padded lining keep rain and wind out.'),
 // VI: modest upgrades, not replacements for every earlier item.
 'Satinsteel blade':gear('cael','weapon',{attack:22},'Uncommon','Worked satinsteel, finished with a narrow, carefully honed edge.'),
 'Twinharbour staff':gear('iona','weapon',{attack:13,ward:6},'Uncommon','A milky opal lens set in a silver-grey lattice focuses lantern light.'),
 'Steelroot pole':gear('taran','weapon',{attack:12,guard:4},'Uncommon','An ash shaft with a light steel spine, useful on uneven paths.'),
 'Wool-lined boots':gear('iona','boots',{defence:2,ward:1},'Uncommon','Soft wool beneath articulated leather panels protects delicate footing.'),
 // VII: standard gear approaches or equals some older epics, without a large power spike.
 'Dawnsteel blade':gear('cael','weapon',{attack:24},'Uncommon','Pale steel with a braced bronze guard and a clean, repaired edge.'),
 'Pearl lantern staff':gear('iona','weapon',{attack:14,ward:7},'Uncommon','A pearlescent lens in a layered brass lattice, tuned for steady lantern work.'),
 'Reefward pole':gear('taran','weapon',{attack:13,guard:4},'Uncommon','Dense highwood with a sprung metal collar and shaped grip.'),
 'Rivetweave coat':gear('taran','armour',{defence:3,guard:1},'Uncommon','A field coat reinforced with carefully stitched, overlapping metal scales.')
});
export const CHAPTER57_RARE=Object.freeze({
 'Emberglass pendant':gear('iona','accessory',{ward:3,defence:1},'Rare','A softly luminous emberglass pendant held in an old hammered setting.'),
 'Sunrim circlet':gear('cael','head',{defence:2,attack:1},'Epic','An unusual bronze rim with a polished inset, worn over a travel cap.'),
 'Silverleaf blade':gear('cael','weapon',{attack:24},'Epic','Silver-green metal worked into a fine and remarkably resilient blade.'),
 'Cloudsilk boots':gear('iona','boots',{defence:2,ward:2},'Rare','Soft pale fibres braided over leather, marked by a delicate glass buckle.'),
 'Frostline cuirass':gear('taran','armour',{defence:4,guard:1},'Epic','A carefully interlocked coat of silver-blue metal with padded joints.'),
 'Dayglass charm':gear('iona','accessory',{ward:3,defence:2},'Rare','A rare clear lens in a hinged brass frame, threaded onto a worn cord.')
});
export const CHAPTER57_LEVELS=Object.freeze({
 'Tideward blade':6,'Amber lantern staff':6,'Oakbound pole':6,'Copperthread cap':6,
 'Satinsteel blade':9,'Twinharbour staff':8,'Steelroot pole':9,'Wool-lined boots':9,
 'Dawnsteel blade':12,'Pearl lantern staff':12,'Reefward pole':9,'Rivetweave coat':12,
 'Emberglass pendant':7,'Sunrim circlet':9,'Silverleaf blade':11,'Cloudsilk boots':10,'Frostline cuirass':14,'Dayglass charm':13
});
const recipe=(tier,bases,output,cost,materials)=>Object.freeze({tier,base:bases[0],bases:Object.freeze(bases),output,cost,materials:Object.freeze(materials)});
export const CHAPTER57_RECIPES=Object.freeze({
 copperbound:recipe(5,['Greenward blade','Saltforged blade','Foothill compass blade','Riverwarden blade','Ferry knife','Traveler’s blade'],'Tideward blade',9,{'Iron scrap':1,'Silt crystal':1}),
 amber:recipe(5,['Prism lantern staff','Quartz lantern staff','Lantern staff'],'Amber lantern staff',9,{'Quartz shard':1,'River glass':1}),
 oakbound:recipe(5,['Ridgewood pole','Boat pole'],'Oakbound pole',8,{'Iron scrap':1,'River glass':1}),
 copperthread:recipe(5,['Wayfarer cap'],'Copperthread cap',7,{'Iron scrap':1}),
 satinsteel:recipe(6,['Tideward blade','Greenward blade','Saltforged blade','Foothill compass blade','Riverwarden blade','Ferry knife','Traveler’s blade'],'Satinsteel blade',11,{'Iron scrap':2,'Silt crystal':1}),
 opal:recipe(6,['Amber lantern staff','Prism lantern staff','Quartz lantern staff','Lantern staff'],'Twinharbour staff',11,{'Quartz shard':1,'River glass':1}),
 steelroot:recipe(6,['Oakbound pole','Ridgewood pole','Boat pole'],'Steelroot pole',10,{'Iron scrap':1,'River glass':1}),
 woollined:recipe(6,['Reedweave boots','Ridgewalker boots','Towpath boots'],'Wool-lined boots',8,{'River glass':1}),
 dawnsteel:recipe(7,['Satinsteel blade','Tideward blade','Greenward blade','Saltforged blade','Foothill compass blade','Riverwarden blade','Ferry knife','Traveler’s blade'],'Dawnsteel blade',13,{'Iron scrap':2,'Silt crystal':1}),
 pearl:recipe(7,['Twinharbour staff','Amber lantern staff','Prism lantern staff','Quartz lantern staff','Lantern staff'],'Pearl lantern staff',13,{'Quartz shard':2,'River glass':1}),
 highwood:recipe(7,['Steelroot pole','Oakbound pole','Ridgewood pole','Boat pole'],'Reefward pole',12,{'Iron scrap':2,'River glass':1}),
 rivetweave:recipe(7,['Ferry jacket','Reedguard coat','Surveyor’s coat'],'Rivetweave coat',9,{'Iron scrap':2})
});
export const CHAPTER57_BUY=Object.freeze({
 5:Object.freeze({'Tideward blade':17,'Amber lantern staff':17,'Oakbound pole':15,'Copperthread cap':10}),
 6:Object.freeze({'Satinsteel blade':19,'Twinharbour staff':19,'Steelroot pole':18,'Wool-lined boots':12}),
 7:Object.freeze({'Dawnsteel blade':23,'Pearl lantern staff':23,'Reefward pole':21,'Rivetweave coat':14})
});
export const CHAPTER57_SELL=Object.freeze({
 'Tideward blade':8,'Amber lantern staff':8,'Oakbound pole':7,'Copperthread cap':4,
 'Satinsteel blade':9,'Twinharbour staff':9,'Steelroot pole':8,'Wool-lined boots':5,
 'Dawnsteel blade':10,'Pearl lantern staff':10,'Reefward pole':9,'Rivetweave coat':6,
 'Emberglass pendant':12,'Sunrim circlet':13,'Silverleaf blade':17,'Cloudsilk boots':14,'Frostline cuirass':18,'Dayglass charm':16
});
// One registered drop per eligible enemy entry. Enemy bindings are filled by the world author.
export const CHAPTER57_RARE_DROPS=Object.freeze({
 'coast-stalker':Object.freeze({rare:'Sunrim circlet',rareChance:.008}),
 'coast-wisp':Object.freeze({rare:'Emberglass pendant',rareChance:.012}),
 'solace-stalker':Object.freeze({rare:'Silverleaf blade',rareChance:.008}),
 'solace-wisp':Object.freeze({rare:'Cloudsilk boots',rareChance:.010}),
 'dawn-stalker':Object.freeze({rare:'Frostline cuirass',rareChance:.006}),
 'dawn-wisp':Object.freeze({rare:'Dayglass charm',rareChance:.010})
});
export const CHAPTER57_SHOPS=Object.freeze({
 coastForge:Object.freeze({tier:5,merchant:'c5-smith',bench:'c5-bench',title:'Quay Foundry',label:'Mael · Saltwind Quay'}),
 solaceForge:Object.freeze({tier:6,merchant:'c6-smith',bench:'c6-bench',title:'Copper & Canvas',label:'Rell · Solace'}),
 dawnForge:Object.freeze({tier:7,merchant:'c7-smith',bench:'c7-bench',title:'Reefsmith’s Hall',label:'Brann · Dawnwatch'})
});
export const CHAPTER57_INN_REGIONS=Object.freeze(Object.fromEntries([['coastInn',5],['solaceInn',6],['dawnInn',7]].flatMap(([map,tier])=>[[`c${tier}-rest`,{map,x:3,y:3,menu:'innrest'}],[`c${tier}-innkeeper`,{map,x:9,y:4,menu:'innrest'}]])));
export const CHAPTER57_INN_NAMES=Object.freeze({coastInn:'The Brinehouse',solaceInn:'The Second Hearth',dawnInn:'The Lantern Rest'});
export const CHAPTER57_INN_MAPS=Object.freeze(Object.keys(CHAPTER57_INN_NAMES));

// Original compact pixel illustrations, with discrete shaded shapes and transparent edges.
const style={5:['#9e733d','#e1ad6a','#ffe5a7','#6e4935'],6:['#698b9c','#a5c7ce','#e0f1ec','#354b68'],7:['#8792a9','#c5c6d6','#f8ebbf','#6a5543'],rare:['#757caa','#a9c8d5','#f5eaca','#3f5269'],epic:['#75558d','#bd90d0','#f6d7ec','#4b3869']};
const tierOf=id=>CHAPTER57_RARE[id]?.rarity==='Epic'?'epic':CHAPTER57_RARE[id]?'rare':Object.keys(CHAPTER57_BUY).find(k=>Object.hasOwn(CHAPTER57_BUY[k],id))||5;
export function chapter57Icon(canvas,id){
 const d=CHAPTER57_GEAR[id]||CHAPTER57_RARE[id];if(!d)return false;
 const c=canvas.getContext('2d'),[shade,base,hi,deep]=style[tierOf(id)],ink='#181522',trim='#d4a96b';
 const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 if(d.slot==='weapon'){
  if(d.wearer==='cael'){
   for(let j=0;j<14;j++){r(6+j,16-j,5,5,ink);r(7+j,17-j,3,3,base);r(8+j,17-j,1,2,hi)}
   r(20,2,2,3,ink);r(19,4,2,2,hi);r(5,15,9,4,ink);r(6,16,7,2,trim);r(4,18,5,5,ink);r(5,19,3,3,deep);r(2,20,4,3,trim);
  }else{
   for(let j=0;j<15;j++){r(3+j,20-j,4,4,ink);r(4+j,21-j,2,2,deep);if(j%4===1)r(4+j,21-j,2,1,trim)}
   if(d.wearer==='iona'){
    r(13,1,8,10,ink);r(12,4,10,5,ink);r(14,2,6,8,shade);r(13,5,8,3,base);r(15,3,4,6,hi);r(13,9,8,2,trim);r(16,2,2,2,'#fff8db');
   }else{
    r(15,2,7,7,ink);r(16,3,5,5,shade);r(17,3,2,4,base);r(15,7,6,2,trim);r(3,20,3,3,trim);
   }
  }
 }else if(d.slot==='head'){
  r(6,5,12,15,ink);r(4,8,16,10,ink);r(6,9,12,7,deep);r(7,5,10,6,base);r(8,6,6,2,hi);r(4,15,16,4,shade);r(6,16,12,2,trim);if(CHAPTER57_RARE[id]){r(10,12,4,5,ink);r(11,13,2,3,hi)}
 }else if(d.slot==='accessory'){
  for(let j=0;j<7;j++){r(6+j,2+j,2,2,deep);r(17-j,2+j,2,2,deep)}r(8,8,8,13,ink);r(6,12,12,5,ink);r(9,9,6,11,trim);r(10,11,4,7,base);r(11,12,2,5,hi);r(12,11,1,3,'#fff8db');
 }else if(d.slot==='boots'){
  r(3,3,9,16,ink);r(4,4,7,10,base);r(5,6,2,7,hi);r(3,14,15,6,ink);r(5,15,11,3,deep);r(4,19,13,2,shade);r(8,6,2,7,trim);r(13,5,8,10,ink);r(14,6,6,7,shade);r(15,7,2,5,base);r(13,13,9,4,deep);r(13,16,9,1,base);
 }else if(d.slot==='armour'){
  r(6,3,12,19,ink);r(3,5,18,10,ink);r(5,6,14,12,shade);r(8,4,8,4,base);r(6,8,12,10,deep);for(let j=0;j<4;j++){r(7,9+j*2,10,1,base);r(8,9+j*2,7,1,hi)}r(5,18,14,3,base);r(10,6,4,3,trim);r(3,8,3,5,shade);r(18,8,3,5,shade);
 }
 return true;
}
