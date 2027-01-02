import {FUTURE_LEVELS,FUTURE_RARE} from './future-economy.mjs';
import {MUSEUM_LEVELS} from './museum-gear.mjs';
import {CHAPTER57_RARE,CHAPTER57_LEVELS,chapter57Icon} from './chapter57-items.mjs';
import {earnedLevel} from './party-levels.mjs';
// Ordinary starting weapons remain level one; regional upgrades introduce a
// gentle minimum, and optional chase loot can be held for a future level.
export const WEAPON_LEVELS=Object.freeze({
 ...CHAPTER57_LEVELS,...MUSEUM_LEVELS,...FUTURE_LEVELS,
 'Traveler’s blade':1,'Ferry knife':1,'Lantern staff':1,'Boat pole':1,
 'Riverwarden blade':2,'Foothill compass blade':3,'Ridgewood pole':4,
 'Saltforged blade':4,'Quartz lantern staff':3,'Greenward blade':6,'Prism lantern staff':8,
 'Wispglass talisman':2,'Reedlight mantle':3,'Saltglass buckler':5,'Briarwind blade':7,'Moonprism staff':9,'Skyiron pole':10
});
export const RARE_WEAPONS=Object.freeze({
 ...CHAPTER57_RARE,...FUTURE_RARE,
 'Reedlight mantle':{wearer:'iona',slot:'armour',defence:2,ward:1,rarity:'Rare',stat:'Defence +2 · Ward +1',desc:'A once-lost river priestess’s mantle woven with pale luminous thread.'},
 'Saltglass buckler':{wearer:'taran',slot:'shield',defence:2,guard:2,rarity:'Epic',stat:'Defence +2 · Guard +2',desc:'Salt-stained glass set into bronze, unusually light and strong.'},
 'Briarwind blade':{wearer:'cael',slot:'weapon',attack:22,rarity:'Epic',stat:'Attack 22',desc:'A blade of green-gold steel that still carries the scent of woodland rain.'},
 'Moonprism staff':{wearer:'iona',slot:'weapon',attack:14,ward:7,rarity:'Epic',stat:'Attack 14 · Ward +7',desc:'A rare moonlit prism held in a finely worked silver frame.'},
 'Skyiron pole':{wearer:'taran',slot:'weapon',attack:15,guard:4,rarity:'Epic',stat:'Attack 15 · Guard +4',desc:'A light, sky-blue mountain iron pole that rings when struck.'}
});
export const isUniqueFind=id=>id==='Wispglass talisman'||Object.hasOwn(RARE_WEAPONS,id);
export const levelRequirement=id=>WEAPON_LEVELS[id]??1;
export const meetsWeaponLevel=(s,item,id)=>earnedLevel(s,id==='Cael Venn'?'cael':String(id).toLowerCase())>=levelRequirement(item);
export function rareWeaponIcon(canvas,id){
 if(CHAPTER57_RARE[id])return chapter57Icon(canvas,id);
 if(!Object.hasOwn(RARE_WEAPONS,id))return false;
 const c=canvas.getContext('2d'),r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)},ink='#161725',gold='#e6c67b',hi='#f4e8ba';
 if(id==='Reedlight mantle'){r(7,2,10,5,ink);r(5,6,14,15,ink);r(6,7,12,13,'#537a76');r(7,9,3,10,'#9ccca7');r(14,9,3,10,'#9ccca7');r(10,6,4,5,gold);r(6,19,12,2,'#b6d8b1');}
 else if(id==='Saltglass buckler'){r(5,3,14,17,ink);r(7,4,10,17,gold);r(8,5,8,14,'#5fa6b4');r(10,6,5,11,'#b7e3de');r(10,10,4,4,'#d9c68d');r(11,11,2,2,hi);}
 else if(id==='Briarwind blade'){
  for(let i=0;i<14;i++){r(7+i,16-i,5,5,ink);r(8+i,17-i,3,3,'#4aa17a');r(9+i,17-i,1,2,'#b9ed99')}
  r(5,17,8,3,ink);r(6,18,6,1,gold);r(3,20,4,3,ink);r(4,20,2,2,'#88664f');r(1,21,4,2,gold);
 }else if(id==='Moonprism staff'){
  for(let i=0;i<15;i++){r(3+i,20-i,4,4,ink);r(4+i,21-i,2,2,'#8499be');r(4+i,21-i,1,1,hi)}
  r(13,1,8,9,ink);r(14,2,6,7,'#b78bea');r(15,2,5,2,'#f0d8ff');r(16,4,4,3,'#654b9d');r(13,10,8,2,gold);
 }else{
  for(let i=0;i<16;i++){r(2+i,21-i,4,3,ink);r(3+i,21-i,2,1,'#a3c4cf')}
  r(15,2,7,7,ink);r(16,3,5,5,'#6b9cb9');r(18,2,3,5,'#d0f0ed');r(14,8,8,2,gold);r(2,20,3,3,gold);
 }
 return true;
}
