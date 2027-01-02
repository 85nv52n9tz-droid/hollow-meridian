import {futurePlace} from './future-place-character.mjs';
import {caveStyle,regionalRock,regionalCaveGround} from './place-character.mjs';
// Chapter II presentation only. Authored collision and map coordinates remain authoritative.
export const asterMap=m=>['asterRoad','asterTown','asterCave','asterMountain'].includes(m?.region);
export const asterOutdoor=m=>m?.region==='asterRoad'||m?.region==='asterMountain'||m?.region==='asterTown'&&m.theme==='town';
export const asterRock=m=>m?.region==='asterCave'||m?.region==='asterMountain';
const r=(x,y,k=0)=>{let n=Math.sin(x*127.1+y*311.7+k*73.13)*43758.5453;return n-Math.floor(n)};
const box=(c,clr,x,y,w=1,h=1)=>{c.fillStyle=clr;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const field=(x,y)=>.5+.19*Math.sin(x*.38+y*.21)+.21*Math.sin(y*.33-x*.15);
const blend=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const has=(a,x,y)=>Array.isArray(a)&&a.some(o=>x>=o.x&&y>=o.y&&x<o.x+(o.w??1)&&y<o.y+(o.h??o.d??1));
const ROAD={asterRoad:['#9c926f','#c3b38a','#766f57','#d6c19a'],asterTown:['#a49a83','#c6b8a1','#7f7868','#ddd0b3'],asterMountain:['#8b9596','#b5c0be','#626c77','#c7d2d0']};
const CAVE_GROUND={
 1:['#58505b','#6c6266','#97877b','#403c47'],
 2:['#334e51','#49646a','#89aeb0','#263b46'],
 3:['#50445e','#635673','#9183a3','#342d42']
};
export const caveVariant=m=>m?.region==='asterMountain'?'mountain':caveStyle(m)?caveStyle(m)[0]+':'+(m?.floor||1):'cave'+(m?.floor||1);
export const caveTone=m=>({1:[1.06,.94,.79],2:[.73,1.08,1.08],3:[.96,.84,1.04]})[m?.floor||1];
const GROUND={asterRoad:['#66885d','#82975e','#92aa73','#586e50'],asterTown:['#899368','#aaad78','#d1c894','#697657'],asterMountain:['#687b76','#8d9d98','#bac7be','#52646a'],asterCave:['#343a49','#4b5665','#899099','#262c39']};
// Pixel terrain sampled in ground-world coordinates; no fake river or bridge.
export function drawAsterGround(c,m,T){
 if(!asterMap(m)||m.region==='asterTown'&&m.theme!=='town')return false;
 const p=m.region==='asterCave'?(regionalCaveGround(m)||m.groundPalette||CAVE_GROUND[m.floor||1]):m.groundPalette||futurePlace(m)?.ground||GROUND[m.region],path=m.roadPalette||ROAD[m.region];
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){
  const gx=x*T,gy=y*T,isRoad=has(m.roads,x,y)||has(m.venuePaths,x,y),isBridge=has(m.bridges,x,y),water=m.walls.some(w=>w.kind==='water'&&has([w],x,y));
  let c0=isRoad&&path?path:p;
  if(isBridge){for(let j=0;j<T;j+=6){box(c,'#8d6949',gx,gy+j,T,6);box(c,'#bf9668',gx,gy+j,T,1);box(c,'#644e42',gx,gy+j+5,T,1)}continue}
  if(water){box(c,'#477285',gx,gy,T,T);for(let i=0;i<7;i++)box(c,['#3c6279','#6a9cab','#9abac3'][i%3],gx+Math.floor(r(x,y,i)*17),gy+Math.floor(r(y,x,i+98)*23),4+i%4,1);continue}
  if(m.region==='asterCave'||m.region==='asterMountain'&&!isRoad){
   box(c,blend(c0[0],c0[1],field(x,y)*.48),gx,gy,T,T);
   for(let j=0;j<4;j++){let xx=r(x,y,j+4)*18,yy=r(x,y,j+15)*20,ww=3+r(y,x,j+60)*5;
    box(c,c0[3],gx+xx,gy+yy,ww,3);box(c,c0[1],gx+xx,gy+yy,ww-1,2);box(c,c0[2],gx+xx+1,gy+yy,Math.max(1,ww-3),1)}
   if(r(x,y,601)>.76){box(c,'#262c35',gx+6,gy+11,7,1);box(c,'#687376',gx+11,gy+12,4,1);box(c,'#384454',gx+14,gy+13,1,5)}
  }else if(isRoad&&m.region==='asterTown'){
   box(c,c0[2],gx,gy,T,T);for(let j=0;j<3;j++)for(let i=0;i<3;i++){let xx=gx+i*8,yy=gy+j*8;box(c,c0[(r(x*3+i,y*3+j)*2)|0],xx,yy,7,7);box(c,c0[3],xx,yy,6,1)}
  }else{
   box(c,blend(c0[0],c0[1],field(x,y)*.48),gx,gy,T,T);
   for(let i=0;i<24;i++){let dx=Math.floor(r(x,y,i+8)*23),dy=Math.floor(r(y,x,i+80)*23);box(c,c0[i%4],gx+dx,gy+dy,1+(i%3===0?2:0),1);}
   if(m.wetland&&!isRoad&&m.walls.some(w=>w.kind==='water'&&x>=w.x-1&&x<w.x+w.w+1&&y>=w.y-1&&y<w.y+w.h+1)){for(let j=0;j<3;j++){let rx=Math.floor(r(x,y,j+330)*19),ry=Math.floor(r(y,x,j+13)*16);box(c,'#315e4c',gx+rx,gy+ry,2,6);box(c,'#afba70',gx+rx,gy+ry+1,1,3)}}
   if(!isRoad&&r(x,y,73)>.94){box(c,'#b9ac66',gx+8,gy+12,3,2);box(c,'#cfe0a1',gx+9,gy+11,1,1);box(c,'#496f4a',gx+9,gy+14,1,3)}
  }
 }
 return true;
}
// Chunky native pixel material, actual face-local texture in view3d.
export function rockMaterial(c,W,H,variant='cave'){
 const p=regionalRock(variant)||({mountain:['#59666e','#77868b','#9ea8a7','#424d57','#b5bfb8'],cave1:['#695b5f','#85736e','#a6937e','#453d49','#c6ad8a'],cave2:['#385259','#527078','#82a1a0','#243b46','#b2c4b6'],cave3:['#514263','#746782','#a093ac','#362e47','#bca9c8']})[variant]||['#3c4453','#555f6e','#778393','#262d3a','#979ba0'];
 box(c,p[0],0,0,W,H);
 // Jagged intersecting slate grain and fault veins, instead of orderly masonry.
 for(let i=0;i<W*H/55;i++){
  const x=Math.floor(r(W,H,i+21)*W),y=Math.floor(r(H,W,i+53)*H),rx=3+r(x,y,i+73)*10,ry=2+r(y,x,i+29)*6;
  c.fillStyle=p[i%4];c.beginPath();c.moveTo(x-rx,y-ry*.32);c.lineTo(x-rx*.4,y-ry);c.lineTo(x+rx*.53,y-ry*.8);c.lineTo(x+rx,y+ry*.1);c.lineTo(x+rx*.42,y+ry);c.lineTo(x-rx*.75,y+ry*.7);c.closePath();c.fill();
  box(c,p[2],x-rx*.42,y-ry*.68,Math.max(2,rx*.8),1);
  if(i%4===0)box(c,p[3],x+rx*.1,y+ry*.7,rx*.62,1)
 }
 for(let y=4;y<H;y+=17){
  let prev=0;for(let x=1;x<W;x++){let yy=y+Math.floor(Math.sin(x*.12+y)*3+Math.sin(x*.39+y*.5)*2);box(c,p[3],x,yy,1,Math.max(1,Math.abs(yy-(prev||yy))));prev=yy}
 }
}
export function decorateRock(g,r,x,z,w,d,variant='cave',wall=false){
 const m=g.map,kind='asterRock',cl=caveStyle(m)?.[1]||(variant==='mountain'?'#bbc5bf':'#9aadb4');
 const target=!wall&&m.inspect?.find(p=>p.x>=x&&p.y>=z&&p.x<x+w&&p.y<z+d),tag=target?{kind:'inspect',id:target.id}:null;
 // Rear and interior terrain have real layered ledges. Forward boundary stays low; no visual blocking by huge foreground walls.
 const rear=z===0||x===0,edge=z===m.h-1||x===m.w-1;
 const h=r.height??(edge&&!rear?.18:rear?2.15:wall?.88:1.05);
 g.box(x+.04,z+.04,Math.max(.1,w-.08),Math.max(.1,d-.08),h,kind,{variant,tag});
 if(h>.4)for(let i=0;i<Math.max(1,Math.ceil(Math.max(w,d)));i++){
  let major=w>=d,xx=x+(major?i:0),zz=z+(major?0:i),ww=major?Math.min(.89,w-i-.06):w*.68,dd=major?d*.72:Math.min(.89,d-i-.06);
  if(ww<=.08||dd<=.08)continue;
  const hh=.12+rnd(xx,zz)*.35;
  g.box(xx+.08,zz+.08,ww,dd,hh,kind,{variant,base:h-.06,tag});
  if(rnd(xx,zz+3)>.72&&h>.8){g.solid(xx+.14,zz+.1,.2,.17,.035,cl,h+hh-.02,tag);if(caveStyle(m)&&ww>.25&&dd>.25){g.solid(xx+.18,zz+.17,.08,.10,.18,cl,h+hh-.03,tag);g.solid(xx+.29,zz+.20,.06,.08,.12,cl,h+hh-.03,tag);}}
 }
}
const rnd=(x,z)=>r(x,z,123);
export function crystalCluster(g,r){
 const x=r.x,z=r.y,w=r.w,d=r.h,t=caveStyle(g.map)?.[1]||(g.map.region==='asterMountain'?'#c0d0df':g.map.floor===1?'#ceaa78':g.map.floor===3?'#bba3d9':'#75bcc2');
 const target=g.map.inspect?.find(p=>p.x>=x&&p.y>=z&&p.x<x+w&&p.y<z+d),tag=target?{kind:'inspect',id:target.id}:null;
 g.box(x+.14,z+.15,Math.max(.1,w-.28),Math.max(.1,d-.3),.28,'asterRock',{variant:g.map.region==='asterMountain'?'mountain':'cave',tag});
 for(let i=0;i<6;i++){const xx=x+.18+rnd(x+i,z)*Math.max(.2,w-.45),zz=z+.18+rnd(z+i,x)*Math.max(.2,d-.45),h=.23+rnd(i,x+z)*.48,s=.09+rnd(i,z)*.08;g.solid(xx,zz,s,s,h,t,.24,tag);g.solid(xx+s*.17,zz+s*.1,s*.57,s*.68,.09,'#c2eddf',.24+h-.03,tag)}
}

// Cave-water texture: irregular shoreline strips drawn strictly INSIDE
// the original impassable rectangular pool footprint; no new traversable land.
export function poolMaterial(c,W,H){
 box(c,'#2b5968',0,0,W,H);
 for(let y=1;y<H;y+=5)for(let x=(y*7)%11-8;x<W;x+=13){
  const k=r(x,y,19),n=3+Math.round(r(y,x,7)*5);box(c,k>.8?'#72adb1':k>.4?'#4a8598':'#3c7186',x,y,n,1);
 }
 const rim=(t,L)=>Math.min(7,1+Math.floor(3.2*(1+Math.sin(t*.17+L*.3))*r(t,L,46)));
 for(let x=0;x<W;x++){
  const a=rim(x,W),b=rim(x+19,H);box(c,'#354851',x,0,1,a);box(c,'#687d76',x,a,1,1);box(c,'#324a54',x,H-b,1,b);box(c,'#638b87',x,H-b-1,1,1);
 }
 for(let y=0;y<H;y++){
  const a=rim(y,H),b=rim(y+36,W);box(c,'#354851',0,y,a,1);box(c,'#687d76',a,y,1,1);box(c,'#324a54',W-b,y,b,1);box(c,'#638b87',W-b-1,y,1,1);
 }
}
// Passable formerly domestic rugs become old trestles, moss-covered floor or a buried carved relic.
export function asterRug(c,W,H,variant){
 if(variant==='cave1'||variant==='mountain'){
  const colors=variant==='mountain'?['#79736b','#9f9a86','#5f605e']:['#795842','#bd9268','#4f4040'];
  box(c,colors[2],0,0,W,H);for(let y=1;y<H;y+=7){box(c,colors[0],1,y,W-2,6);box(c,colors[1],1,y,W-2,1);for(let x=3;x<W-2;x+=19)box(c,colors[2],x,y+1,1,5)}
  for(let x of [2,W-4]){box(c,colors[2],x,2,2,H-4);for(let y=4;y<H-3;y+=14)box(c,'#c4ad8a',x,y,1,1)}
 }else if(variant==='cave2'){
  rockMaterial(c,W,H,variant);for(let i=0;i<W*H/14;i++){let x=Math.floor(r(W,H,i+100)*W),y=Math.floor(r(H,W,i+12)*H),rad=1+r(x,y,99)*4;box(c,['#526851','#70876a','#91a585'][i%3],x,y,rad,2)}
 }else{
  box(c,'#54465e',0,0,W,H);for(let y=0;y<H;y+=10)for(let x=-5+(y%20?5:0);x<W;x+=17){box(c,'#7b6d80',x+1,y+1,15,8);box(c,'#9b8b97',x+1,y+1,14,1)}
  c.strokeStyle='#aa987b';c.lineWidth=1;c.strokeRect(2,2,W-4,H-4);const x=W/2,y=H/2,rad=Math.min(W,H)*.34;
  c.beginPath();for(let i=0;i<=8;i++){let a=i*Math.PI/4,xx=x+Math.cos(a)*rad,yy=y+Math.sin(a)*rad;if(i)c.lineTo(xx,yy);else c.moveTo(xx,yy)}c.stroke();
  for(let a=0;a<8;a++){let t=a*Math.PI/4,xx=x+Math.cos(t)*rad*.65,yy=y+Math.sin(t)*rad*.65;box(c,'#c3ad8c',xx-1,yy-1,2,2)}
  box(c,'#5b4b68',x-3,y-3,6,6);box(c,'#c6a693',x-1,y-1,2,2)
 }
}
