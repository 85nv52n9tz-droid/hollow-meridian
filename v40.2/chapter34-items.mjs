// Original incremental regional equipment. No exclusive gear is a story gate.
export const CHAPTER34_GEAR=Object.freeze({
 'Greenward blade':{wearer:'cael',slot:'weapon',attack:19,stat:'Attack 19',rarity:'Rare',desc:'Leaf-green steel with a ridged bronze spine, made to hold its edge on Briarwatch’s wet paths.'},
 'Reedweave boots':{slot:'boots',attack:1,defence:2,stat:'Attack +1 · Defence +2',rarity:'Uncommon',desc:'Reed-braided leather and layered soles grip slippery forest stone.'},
 'Prism lantern staff':{wearer:'iona',slot:'weapon',attack:11,ward:5,stat:'Attack 11 · Ward +5',rarity:'Rare',desc:'Three tiny prism facets focus Iona’s lantern glow into a steady, protective beam.'},
 'Aster guard plate':{wearer:'taran',slot:'shield',guard:3,defence:2,stat:'Defence +2 · Guard +3',rarity:'Rare',desc:'A mountain-forged plate with a curved brass rim to deflect heavy blows.'}
});
export const CHAPTER34_SELL={'Greenward blade':9,'Reedweave boots':6,'Prism lantern staff':8,'Aster guard plate':7};
export const CHAPTER34_RECIPES={
 greenward:{base:'Foothill compass blade',bases:['Foothill compass blade','Saltforged blade'],output:'Greenward blade',cost:11,materials:{'Iron scrap':2,'Silt crystal':1},tier:3},
 reedweave:{base:'Ridgewalker boots',bases:['Ridgewalker boots','Towpath boots'],output:'Reedweave boots',cost:7,materials:{'Iron scrap':1,'River glass':1},tier:3},
 prism:{base:'Quartz lantern staff',bases:['Quartz lantern staff','Lantern staff'],output:'Prism lantern staff',cost:13,materials:{'Quartz shard':2,'River glass':1},tier:4},
 aster:{base:'Brass buckler',output:'Aster guard plate',cost:10,materials:{'Iron scrap':2,'Quartz shard':1},tier:4}
};
// Transparent 24px hand-pixelled icons. Distinct silhouettes and materials.
const palette={K:'#110e1d',D:'#204143',G:'#49936b',L:'#9cddb0',B:'#79512e',A:'#c09355',Y:'#ffe299',P:'#584a84',V:'#a48ad8',W:'#f4ecff',S:'#47566e',T:'#9da8b6'};
const drawings={
 'Greenward blade':['...............KK..','..............KLLK.','.............KLGK..','............KLGK...','...........KLGK....','..........KGDK.....','.........KGDK......','........KGDK.......','..KK...KGDK........','.KAYK.KGDK.........','..KAYKGDK..........','...KAYKK...........','....KBK............','...KBKAK...........','..KBK.KAK..........','.KAK...KK..........','..KK...............'],
 'Reedweave boots':['..KKKKKKK..........','..KLGGGDK..........','..KLGDGDK..........','..KLGDGDK..........','..KGGGGDK..........','..KBABABK..........','..KBABABK..........','..KABABKKKKKK......','..KBBBBABBBAAK.....','..KBBABBAABAAK.....','..KDDDDDGGGGDK.....','..KKKKKKKKKKKK.....','.........KKKKKK....','.........KLGGGK....','.........KBDDDK....','.........KBABKKKKK.','.........KBBBBBAAK.','.........KKKKKKKKK.'],
 'Prism lantern staff':['..........KKKK.....','.........KAWYAK....','........KAWVYAK....','.......KAWPVWYAK...','.......KAWVWWYAK...','........KAYYAK.....','.........KAAK......','..........KBK......','.........KAK.......','........KBK........','.......KAK.........','......KBK..........','.....KAK...........','....KBK............','...KAK.............','..KBK..............','..KK...............'],
 'Aster guard plate':['.....KKKKKKKKK.....','...KKAYYYYYYAAKK...','..KAYTSSSSSTYAAK...','.KAYTSKKKKSTYAAAK..','.KYTKSLLGSKTYAAAK..','.KYTKSYAYSKTYAAAK..','.KYTKSYAYSKTYAAAK..','..KYTKSLLKTYAAK....','..KAYTKKKTYAAAK....','...KAYTTTYAAAK.....','....KAYTTYAAK......','.....KAYYAAK.......','......KAYAK........','.......KAK.........','........K..........']
};
export function chapter34Icon(canvas,id){
 const rows=drawings[id];if(!rows)return false;
 const c=canvas.getContext('2d'),ox=2,oy=Math.max(1,Math.floor((24-rows.length)/2));
 rows.forEach((row,y)=>[...row].forEach((p,x)=>{if(palette[p]){c.fillStyle=palette[p];c.fillRect(ox+x,oy+y,1,1)}}));return true;
}
