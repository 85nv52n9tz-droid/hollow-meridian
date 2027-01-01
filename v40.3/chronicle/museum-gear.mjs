// Three optional early sidegrades. Existing regional/rare gear is untouched.
// Each deliberately trades a point of damage for a distinct role property.
export const MUSEUM_GEAR=Object.freeze({
 'Riverbind blade':Object.freeze({wearer:'cael',slot:'weapon',attack:14,guard:2,rarity:'Uncommon',stat:'Attack 14 · Guard +2',desc:'A broad crossguard recovered from the ferry smithy. Less damage than a Riverwarden blade, but steadier counters.'}),
 'Bankglass staff':Object.freeze({wearer:'iona',slot:'weapon',attack:6,ward:4,rarity:'Uncommon',stat:'Attack 6 · Ward +4',desc:'A recovered riverglass focus. Trades direct force for stronger warding and magical strikes.'}),
 'Braced ash pole':Object.freeze({wearer:'taran',slot:'weapon',attack:5,guard:4,rarity:'Uncommon',stat:'Attack 5 · Guard +4',desc:'An ash ferry pole with a broad iron foot. Less attack than the Boat pole, with stronger guards.'})
});
export const MUSEUM_LEVELS=Object.freeze(Object.fromEntries(Object.keys(MUSEUM_GEAR).map(k=>[k,2])));
// Original 24px richly shaded icons for the three alternate fittings.
export function museumGearIcon(canvas,id){
 if(!Object.hasOwn(MUSEUM_GEAR,id))return false;
 const c=canvas.getContext('2d'),r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)},ink='#1e1726',metal='#8eb4ce',hi='#e4f4f2',gold='#d5a76c';
 if(id==='Riverbind blade'){
  for(let i=0;i<12;i++){r(8+i,14-i,6,6,ink);r(9+i,15-i,4,4,metal);r(10+i,15-i,1,3,hi);}
  r(20,2,2,3,hi);r(5,15,10,4,ink);r(6,16,8,2,gold);r(4,19,5,5,ink);r(5,20,3,3,'#92623d');r(2,21,3,3,gold);
 }else{
  for(let i=0;i<15;i++){r(3+i,20-i,4,4,ink);r(4+i,21-i,2,2,'#9c673e');if(i%4===1)r(4+i,21-i,2,1,gold);}
  if(id==='Bankglass staff'){r(13,1,8,9,ink);r(14,2,6,7,metal);r(15,3,4,5,'#63c7cc');r(16,3,2,2,hi);r(13,9,8,2,gold);}
  else{r(15,1,7,8,ink);r(16,2,5,6,metal);r(17,3,3,3,hi);r(14,8,8,2,gold);r(3,20,5,3,gold);}
 }
 return true;
}
