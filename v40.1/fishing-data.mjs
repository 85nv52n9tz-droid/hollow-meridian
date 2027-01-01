import {FUTURE_FISH,FUTURE_RODS,FUTURE_BAITS,FUTURE_FISH_SPOTS,FUTURE_FISH_MARKETS,FUTURE_FISH_MEALS} from './future-economy.mjs';
// Original regional specimens; integer grams avoid float drift in records.
const species=(name,rarity,min,max,sell,heal,color,struggle)=>({name,rarity,min,max,sell,heal,color,struggle});
export const FISH_SPECIES=Object.freeze({
 'Reed dace':species('Reed dace','Common',180,690,1,4,'#adc6a1',.28),
 'Copper perch':species('Copper perch','Uncommon',420,1600,2,5,'#db9863',.49),
 'Bracken lanternfin':species('Bracken lanternfin','Rare',850,3400,4,7,'#c0ebaa',.72),
 'Salt silverling':species('Salt silverling','Common',210,760,1,4,'#a7c9d6',.29),
 'Millpool carp':species('Millpool carp','Uncommon',600,2100,2,5,'#c79d5d',.50),
 'Quartzback':species('Quartzback','Rare',1000,3900,4,7,'#d3b5ef',.74),
 'Briar minnow':species('Briar minnow','Common',160,790,1,4,'#b9cf74',.30),
 'Fern-speckled trout':species('Fern-speckled trout','Uncommon',720,2400,2,6,'#9dc17b',.52),
 'Moss crownfish':species('Moss crownfish','Rare',1200,4400,4,7,'#e1d4a0',.76),
 'Slate char':species('Slate char','Common',310,1250,1,4,'#a6b4c9',.32),
 'Highwater grayling':species('Highwater grayling','Uncommon',850,2900,2,6,'#ba9dc7',.55),
 'Glassscale pike':species('Glassscale pike','Rare',1400,5200,4,8,'#c9e9ed',.80),
 'Whitecliff sprat':species('Whitecliff sprat','Common',260,1250,1,4,'#bccdd4',.34),
 'Tidepool wrasse':species('Tidepool wrasse','Uncommon',850,3400,2,6,'#6fc8b9',.56),
 'Pearlflash ray':species('Pearlflash ray','Rare',1800,6600,4,8,'#e5c9a4',.83),
 'Estuary mullet':species('Estuary mullet','Common',400,1650,1,4,'#b1b3a0',.35),
 'Solace bream':species('Solace bream','Uncommon',940,3900,2,6,'#d2be8b',.58),
 'Aurora sturgeon':species('Aurora sturgeon','Legendary',2600,9800,6,8,'#9fedde',.92),
 'Dawnshore bass':species('Dawnshore bass','Common',490,1900,1,5,'#aac9cf',.36),
 'Beacon grouper':species('Beacon grouper','Uncommon',1300,4700,2,6,'#e2ac79',.62),
 'Sunspire leviathan':species('Sunspire leviathan','Legendary',3400,13500,6,8,'#f6d5a0',.96),...FUTURE_FISH
});
const specialtyPairs=Object.freeze([[4,'Glassthread rod','Prism-thread lure'],[11,'Mistglass rod','Mistglass lure'],[24,'Amberwake rod','Amberwake lure'],[40,'Silverstream rod','Silverstream lure'],[56,'Starreed rod','Starreed lure'],[72,'Moonweave rod','Moonweave lure'],[88,'Deepglass rod','Deepglass lure'],[100,'Bellwater rod','Bellwater lure']]);
const specialtyRods=Object.fromEntries(specialtyPairs.map(([tier,rod,bait])=>[rod,{tier,price:Math.min(42,12+Math.floor((tier-4)*.31)),handling:Math.min(.46,.34+tier*.0012),specialty:true,matchedBait:bait,desc:'Rare-hunting rod · 5 casts per rod. Match with '+bait+' for better rare odds and handling.'}]));
const specialtyBaits=Object.fromEntries(specialtyPairs.map(([tier,rod,bait])=>[bait,{tier,price:Math.min(8,3+Math.floor((tier-4)/20)),weights:[52,38,10],specialty:true,requiredRod:rod,desc:'Specialty lure for '+rod+'. Best in its intended regional waters; rare catches are never guaranteed.'}]));
export const RODS=Object.freeze({'Reed fishing rod':{price:0,tier:1,handling:.05,desc:'A forgiving light rod for starting the survey.'},'Balanced river rod':{price:18,tier:2,handling:.16,desc:'A stronger line and wider control band.'},'Tidecaster rod':{price:36,tier:4,handling:.27,desc:'Steadier tension under large fish surges.'},...FUTURE_RODS,...specialtyRods});
export const BAITS=Object.freeze({'Bank worms':{price:1,tier:1,weights:[85,13,2],desc:'Reliable common catch.'},'River grubs':{price:2,tier:2,weights:[63,31,6],desc:'More uncommon fish.'},'Glint lure':{price:4,tier:4,weights:[45,42,13],desc:'Best chance of a rare specimen, not guaranteed.'},...FUTURE_BAITS,...specialtyBaits});
const names=Object.keys(FISH_SPECIES), spot=(map,x,y,dx,dy,tier,name,idx,market)=>({map,x,y,dx,dy,tier,name,pool:names.slice(idx*3,idx*3+3),market});
export const FISH_SPOTS=Object.freeze({
 'fish-reed':spot('reedMarsh',17,5,0,1,1,'Reed Marsh bank',0,null),
 'fish-mill':spot('saltMill',31,17,0,1,2,'Salt Mill pond',1,[29,17]),
 'fish-briar':spot('briartown',2,22,0,1,3,'Briarwatch west pool',2,[3,22]),
 'fish-high':spot('highmarket',36,18,0,1,4,'Highmarket reservoir',3,[34,18]),
 'fish-cliff':spot('saltwind',39,22,0,1,5,'Whitecliff tidal pool',4,[37,22]),
 'fish-solace':spot('solace',40,22,0,1,6,'Solace estuary',5,[38,22]),
 'fish-dawn':spot('dawnwatch',40,21,0,1,7,'Dawnwatch bay',6,[38,21]),...FUTURE_FISH_SPOTS
});
export const FISH_MARKETS=Object.freeze({
 'fish-bess':{map:'floodVillage',x:5,y:14,tier:1,name:'Bess · Brackenford fish market',npc:true},
 ...Object.fromEntries(Object.entries(FISH_SPOTS).filter(([,d])=>d.market).map(([id,d])=>[id+'-market',{map:d.map,x:d.market[0],y:d.market[1],tier:d.tier,name:d.name+' · Tackle stall'}])),...FUTURE_FISH_MARKETS
});
export const FISH_COOKED=Object.freeze({'Smoked catch':{heal:13,desc:'A smoked fish, ready to eat.'},'Riverleaf fish stew':{heal:18,desc:'Fresh fish and a riverleaf simmered at the allotment kitchen.'},...FUTURE_FISH_MEALS});
export const FISH_FOOD=Object.freeze({...Object.fromEntries(Object.entries(FISH_SPECIES).map(([k,v])=>[k,v.heal])),...Object.fromEntries(Object.entries(FISH_COOKED).map(([k,v])=>[k,v.heal]))});
export const FISH_META=Object.freeze({
 ...Object.fromEntries(Object.entries(FISH_SPECIES).map(([k,v])=>[k,{category:'Food',rarity:v.rarity,heal:v.heal,icon:'fish',desc:'Fresh fish. Eat, cook or sell at a fish market. Your recorded weight stays in the collection.'}])),
 ...Object.fromEntries(Object.entries(FISH_COOKED).map(([k,v])=>[k,{category:'Food',rarity:'Common',heal:v.heal,icon:'fishStew',desc:v.desc}])),
 ...Object.fromEntries(Object.entries(RODS).map(([k,v])=>[k,{category:'Keys',rarity:v.specialty?'Rare':v.tier===1?'Common':'Uncommon',icon:'fishingRod',desc:v.desc}])),
 ...Object.fromEntries(Object.entries(BAITS).map(([k,v])=>[k,{category:'Materials',rarity:v.specialty||v.tier===4?'Rare':'Common',icon:'fishingBait',desc:v.desc}]))
});
export const ACHIEVEMENTS=Object.freeze({
 first:{title:'First catch',test:s=>s.total>=1},
 five:{title:'A good afternoon',test:s=>s.total>=5},
 fifteen:{title:'Patient angler',test:s=>s.total>=15},
 seven:{title:'Waters of Meridian',test:s=>Object.keys(s.records).length>=7},
 rare:{title:'A rare sight',test:s=>Object.keys(s.records).some(n=>['Rare','Legendary'].includes(FISH_SPECIES[n].rarity))},
 legend:{title:'Once in a lifetime',test:s=>Object.keys(s.records).some(n=>FISH_SPECIES[n].rarity==='Legendary')},
 big:{title:'Three kilogram club',test:s=>Object.values(s.records).some(r=>r.best>=3000)},
 all:{title:'The complete collection',test:s=>Object.keys(FISH_SPECIES).slice(0,21).every(k=>s.records[k])}
});
