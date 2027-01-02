// Optional renderer bridge, not installed into game.
export const MATERIALS=['floorboards','oak-timber','sandstone','cream-plaster','terracotta-roof','slate-roof','cobble','ashlar','burgundy-cloth','teal-cloth','ochre-canvas','mossy-paving'];
export const PROPS=['wall-lantern','bottle-group','crockery-shelf','bar-counter','chair-stool','barrel','flower-planter','produce-crate','market-goods','arched-window','arched-door','book-teapot-shelf'];
export async function preloadEnvironment(base='./environment/',load=url=>new Promise((yes,no)=>{let i=new Image();i.onload=()=>yes(i);i.onerror=no;i.src=url})){
 let out={};await Promise.all([...MATERIALS.map(n=>['materials',n]),...PROPS.map(n=>['props',n])].map(async([dir,n])=>{try{out[n]=await load(base+dir+'/'+n+'.png')}catch{}}));return out;
}
export function fillTile(c,image,x,y,w,h,span=96,originX=0,originY=0){
 if(!image||w<=0||h<=0)return false;
 c.save();c.imageSmoothingEnabled=false;c.beginPath();c.rect(x,y,w,h);c.clip();
 for(let j=originY+Math.floor((y-originY)/span)*span;j<y+h;j+=span)
 for(let i=originX+Math.floor((x-originX)/span)*span;i<x+w;i+=span)c.drawImage(image,i,j,span,span);
 c.restore();return true;
}
export function materialKey(kind,variant='inn',extra={}){
 if(kind==='roof')return variant==='archive'?'slate-roof':'terracotta-roof';
 if(kind==='wood'||kind==='tabletop'||kind==='furniture')return kind==='tabletop'?'floorboards':'oak-timber';
 if(kind==='stone')return variant==='archive'?'ashlar':'sandstone';
 if(kind==='plaster')return 'cream-plaster';
 if(kind==='cloth')return /red|burgundy/i.test(extra.color||'')?'burgundy-cloth':'teal-cloth';
 if(kind==='canvas')return 'ochre-canvas';
 return null;
}
export function paintFacade(c,W,H,images,variant='inn',extra={}){
 let base=images[variant==='archive'?'ashlar':'cream-plaster'];
 if(!base||!images['oak-timber'])return false;
 fillTile(c,base,0,0,W,H,96);
 let beam=images['oak-timber'];let bottom=Math.max(0,H-5);
 fillTile(c,beam,0,0,W,3,64);fillTile(c,beam,0,bottom,W,H-bottom,64);
 for(let x=0;x<W;x+=48)fillTile(c,beam,x,3,3,Math.max(0,H-8),64);
 let door=extra.door;
 for(let x=13;x<W-18;x+=31){
   if(door!=null&&Math.abs(x-door)<26)continue;
   if(images['arched-window'])c.drawImage(images['arched-window'],x-9,Math.max(2,H-31),24,25);
 }
 if(door!=null&&images['arched-door'])c.drawImage(images['arched-door'],door-16,H-35,32,32);
 if(extra.sign){let x=Math.max(0,Math.min(W-50,(door??W/2)-25));c.fillStyle='#462b23';c.fillRect(x,2,50,10);c.font='bold 7px monospace';c.textAlign='center';c.fillStyle='#ffe0a3';c.fillText(extra.sign,x+25,10);}
 return true;
}
