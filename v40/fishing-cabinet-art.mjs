import {drawFishSpecimen} from './fishing-art.mjs';
const rarityColor={Common:'#cedfbb',Uncommon:'#94d3ab',Rare:'#cfb5ff',Legendary:'#fbd27f'};
export function cabinetTexture(canvas,rows,complete){
 const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
 c.fillStyle='#3c3329';c.fillRect(0,0,W,H);c.fillStyle='#c1a473';c.fillRect(4,4,W-8,H-8);
 c.fillStyle='#516c68';c.fillRect(10,10,W-20,H-20);c.fillStyle='#243c40';c.fillRect(14,14,W-28,H-28);
 // A framed, unobstructed specimen panel with discreet brass corner pins.
 for(const x of [10,W-10])for(const y of [10,H-10]){c.fillStyle='#f4d5a0';c.beginPath();c.arc(x,y,3,0,Math.PI*2);c.fill()}
 const sorted=rows.slice().sort((a,b)=>['Common','Uncommon','Rare','Legendary'].indexOf(b.rarity)-['Common','Uncommon','Rare','Legendary'].indexOf(a.rarity)||b.grams-a.grams);
 if(sorted.length){
  const slot=(H-28)/sorted.length;
  sorted.forEach((r,i)=>{const y=14+slot*i,h=Math.min(slot-3,128),w=Math.min(W-35,h*2.3);
   if(i){c.fillStyle='#bdad7766';c.fillRect(24,y,W-48,1);}
   drawFishSpecimen(c,r.id,(W-w)/2,y+(slot-h)/2,w,h);
   c.fillStyle=rarityColor[r.rarity]||'#eada9d';c.fillRect(W-23,y+slot*.3,3,slot*.4);
  });
 }else{
  c.strokeStyle='#88aaa0';c.lineWidth=3;c.beginPath();c.ellipse(W*.52,H*.48,W*.24,H*.17,0,0,Math.PI*2);c.moveTo(W*.28,H*.48);c.lineTo(W*.14,H*.30);c.lineTo(W*.14,H*.66);c.closePath();c.stroke();
  c.fillStyle='#9db3a1';c.fillRect(W*.28,H*.77,W*.44,3);
 }
 if(complete){c.fillStyle='#e7c479';c.beginPath();c.arc(W-20,20,8,0,Math.PI*2);c.fill();c.strokeStyle='#785a31';c.stroke()}
}
export function drawFishingCabinet(g,r,tag){
 if(r.kind!=='fishCabinet')return false;
 const x=r.x-.10,z=r.y+.26,w=1.20,d=.22,bottom=.44,top=1.55;
 // One short post, a low stone shoe, and a shallow display hung on it.
 // No upper billboard or tall wardrobe obscuring buildings or paths.
 g.solid(x+.36,z-.06,.48,.35,.12,'#8e8b72',0,tag);
 g.solid(x+.53,z+.04,.14,.12,.46,'#654a35',.12,tag);
 // The illustration is the cabinet's actual south face, not a second
 // coplanar decal. Depth-sorted split quads can no longer render a wooden
 // half over the picture. Leave the side thin and retain the same footprint.
 const tex=g.factory(240,186);cabinetTexture(tex,r.mounted||[],!!r.complete);
 g.box(x,z,w,.13,top-bottom,'solid',{base:bottom,tag,front:tex,extra:{color:'#735c43'}});
 g.solid(x-.015,z-.015,w+.03,.16,.045,'#c2a475',top,tag);
 return true;
}
