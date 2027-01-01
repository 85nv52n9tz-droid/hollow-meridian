import {appearanceImage} from './wardrobe.mjs';
import {museumGearIcon} from './museum-gear.mjs';
import {fishingItemIcon} from './fishing-art.mjs';
import {chapter57Icon} from './chapter57-items.mjs';
import {rareWeaponIcon} from './weapon-levels.mjs'
import {chapter34Icon} from './chapter34-items.mjs'
import {fieldIcon} from './field-kit.mjs'
// Central drawing interface for portraits, inventory icons and character frames.
import * as Art from './world-art.mjs'
const images={}
const items={"Traveler’s blade": "items/traveler-blade.png", "Surveyor’s coat": "items/surveyor-coat.png", "Archivist charm": "items/archivist-charm.png", "Honey bun": "items/honey-bun.png", "River glass": "items/river-glass.png", "Charcoal map": "items/charcoal-map.png", "Archive passage slip": "items/archive-passage-slip.png", "Mira’s note": "items/mira-note.png", "Wayfinder compass": "items/wayfinder-compass.png", "Ferry knife": "items/ferry-knife.png", "Reedguard coat": "items/reedguard-coat.png", "Reedwoven band": "items/reedwoven-band.png", "Riverwarden blade": "items/riverwarden-blade.png", "River tonic": "items/river-tonic.png", "Floodgate crank": "items/floodgate-crank.png", "Waterlogged letter": "items/waterlogged-letter.png", "Sluice seal": "items/sluice-seal.png", "Brackenford chart": "items/brackenford-chart.png", "Silt crystal": "items/silt-crystal.png", "Antique key": "items/antique-key.png"}
const paths=[...Object.values(items),...['cael','iona','taran','nessa','elen'].flatMap(id=>['','-square'].map(k=>'portraits/'+id+k+'.png')),...['cael','iona','taran','shade','reed','watcher','lantern-wisp','rust-mite','marsh-stalker','mire-sprite','road-raider','cave-keeper','survey-sentinel','green-warden','glass-sentinel','glass-keeper','moss-stalker','briar-wisp','sluice-mite','glass-wisp','glass-mite','summit-stalker'].flatMap(id=>['idle','action'].map(k=>'battlers/'+id+'-'+k+'.png'))]
if(typeof Image!=='undefined')await Promise.all(paths.map(async path=>{
 const im=new Image(); im.src='./artpack/'+path
 try{await im.decode();images[path]=im}catch{}
}))
export const pose=(id,hot)=>images['battlers/'+id+(hot?'-action':'-idle')+'.png']
function draw(canvas,im){
 canvas.width=im.width;canvas.height=im.height;canvas.getContext('2d').drawImage(im,0,0)
}
export function portrait(canvas,key,bust=false){
 if(key==='cael'){const im=appearanceImage('portrait');if(im)return draw(canvas,im)}
 const im=images['portraits/'+key+(bust?'':'-square')+'.png']
 if(im)return draw(canvas,im)

 canvas.width=canvas.height=48
 const c=canvas.getContext('2d')
 c.imageSmoothingEnabled=false
 Art.portrait(c,key)
}
export function itemArt(canvas,id,fallback){
 if(images[items[id]])return draw(canvas,images[items[id]])
 canvas.width=canvas.height=24
 if(museumGearIcon(canvas,id)||fishingItemIcon(canvas,id)||chapter57Icon(canvas,id)||rareWeaponIcon(canvas,id)||chapter34Icon(canvas,id)||fieldIcon(canvas,id))return
 if(['Lantern staff','Boat pole','Archivist robes','Ferry jacket'].includes(id)){
 const c=canvas.getContext('2d'),rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const gold='#e59944',light='#ffe79d',ink='#241627',a=id.startsWith('Lantern')||id.startsWith('Archivist')
 if(id==='Boat pole'||id==='Lantern staff'){
 for(let i=0;i<17;i++){rect(ink,2+i,18-i,4,5);rect('#965137',3+i,19-i,2,3);rect(i%6?gold:light,3+i,19-i,1,1)}
 if(a){rect(ink,13,1,9,9);rect(gold,14,2,7,7);rect('#b04420',15,3,5,5);rect(light,16,4,3,3);rect('#fff',17,4,1,2)}
 else for(let i=0;i<6;i++){rect(ink,12+i,6-i,6,6);rect('#ad6540',13+i,7-i,4,4);rect(light,13+i,7-i,1,1)}
 }else{
 for(let i=0;i<10;i++){
 const w=i<2?5+i*2:i<5?9:i<7?5:a?7:6
 rect(ink,11-w,2+i*2,w*2+2,3)
 rect(a?'#693565':'#20465b',12-w,2+i*2,w*2,2)
 rect(a?'#ca7799':'#55a3ac',12-w,2+i*2,2,1)
 rect(gold,11,2+i*2,1,2)
 }
 rect(gold,6,13,12,2);rect(light,10,13,3,2);rect(ink,9,2,6,2);rect(light,10,4,4,1)
 rect(gold,6,20,12,1)
 }
 return
 }
 fallback(canvas)
}
