import {FUTURE_FARM_SITES} from './future-economy.mjs';
// Original in-engine allotment art: deterministic geometry from actual farm state.
import {CROPS} from './allotment-prototype.mjs';
export const FARM_SITES=Object.freeze({...FUTURE_FARM_SITES,
 floodVillage:{id:'allotment',x:14,y:20,bedX:12,bedY:20,short:'Brackenford'},
 briartown:{id:'briarAllotment',x:12,y:11,bedX:10,bedY:10,short:'Briarwatch'},
 highmarket:{id:'highAllotment',x:11,y:11,bedX:9,bedY:10,short:'Highmarket'}
});
export const bedState=p=>!p.unlocked?'locked':!p.crop?(p.tilled?'tilled':'untended'):p.growth>=CROPS[p.crop].days?'ripe':p.growth>0?'growing':'seed';
export const farmVisualKey=f=>f?.plots?.map(p=>[p.id,p.unlocked,p.tilled,p.crop,p.growth,p.watered].join(':')).join('|')||'';
export function bedLayout(r){
 return Array.from({length:6},(_,i)=>({id:i+1,x:r.x+.10+(i%3)*r.w/3,z:r.y+.10+Math.floor(i/3)*r.h/2,w:r.w/3-.20,d:r.h/2-.20}));
}
// Each bed is a real tagged object: separate timber edge, soil furrows, crop shapes.
export function drawFarmBeds(g,r,plots,tag){
 const beds=bedLayout(r);g.farmBeds=[];
 for(const b of beds){
  const p=plots.find(p=>p.id===b.id);if(!p)continue;
  const state=bedState(p),x=b.x,z=b.z,w=b.w,d=b.d;
  g.solid(x,z,w,d,.08,'#725031',0,tag);
  g.solid(x+.045,z+.045,w-.09,d-.09,.055,state==='locked'||state==='untended'?'#677848':p.watered?'#553b2b':'#895b3d',.08,tag);
  for(let row=0;row<3;row++){
   const zz=z+.17+row*(d-.31)/3;
   g.solid(x+.12,zz,w-.24,.09,.015,state==='locked'||state==='untended'?'#83935b':p.watered?'#302822':'#62422f',.137,tag);
   if(p.watered)g.solid(x+.14,zz+.10,w-.28,.025,.004,'#75948d',.147,tag);
  }
  if(state==='locked'){for(let j=0;j<4;j++){const xx=x+.17+j*.29,zz=z+.27+(j%2)*.36;g.solid(xx,zz,.13,.12,.13,'#9b9380',.14,tag);}continue}
  if(state==='untended'){for(let j=0;j<4;j++)g.solid(x+.15+j*.29,z+.30+(j%2)*.4,.09,.10,.13,'#61854b',.14,tag);continue}
  if(!p.crop)continue;
  for(let row=0;row<2;row++)for(let col=0;col<3;col++){
   const cx=x+.28+col*(w-.53)/2,cz=z+.26+row*(d-.48),base=.15;
   if(state==='seed'){g.solid(cx-.055,cz-.055,.11,.11,.023,'#f0cf88',base,tag);continue}
   const ripe=state==='ripe',h=ripe?.25:.13+(p.growth||0)*.027;
   g.solid(cx-.025,cz-.025,.05,.05,h,'#508141',base,tag);
   g.solid(cx-.15,cz-.055,.16,.11,.055,'#72a65a',base+h*.7,tag);
   g.solid(cx+.01,cz-.055,.16,.11,.055,'#4a8c4b',base+h*.8,tag);
   if(p.crop==='turnip'&&ripe){g.solid(cx-.09,cz-.08,.18,.16,.11,'#e9bc77',base,tag);g.solid(cx-.06,cz-.06,.12,.12,.07,'#ffe3a1',base+.1,tag);}
   if(p.crop==='berry'&&ripe){for(const [a,c] of [[-.13,-.03],[.015,.025],[-.02,-.12]])g.solid(cx+a,cz+c,.09,.10,.10,'#d85d6a',base+h*.64,tag);}
   if(ripe&&p.crop.startsWith('c')){g.solid(cx-.11,cz-.11,.22,.22,.10,CROPS[p.crop].colour,base+h*.6,tag);}
   if(p.crop==='leaf'&&ripe){g.solid(cx-.13,cz-.13,.26,.26,.07,'#94cd75',base+h,tag);g.solid(cx-.03,cz-.15,.06,.30,.035,'#b8df91',base+h+.05,tag);}
  }
  g.farmBeds.push({...b,wet:p.watered,ripe:state==='ripe',state});
 }
}
// Soil sparkle gives wet and ripe state a subtle living cue; no reward or time progression.
export function animateFarmBeds(ctx,beds,project,screen,time,scale){
 const px=Math.max(1,Math.floor(scale/23));
 for(const b of beds||[]){
  if(!b.wet&&!b.ripe)continue;
  for(let i=0;i<3;i++){
   const phase=(time*.95+i*.32+b.id*.23)%1;if(phase>.45)continue;
   const a=screen(project(b.x+.19+i*(b.w-.38)/2,b.z+.23+(i%2)*.4,b.ripe?.60:.17));
   ctx.fillStyle=b.ripe?'rgba(255,220,134,'+(.75*(1-phase/.45))+')':'rgba(125,201,220,'+(.65*(1-phase/.45))+')';
   ctx.fillRect(Math.round(a.x),Math.round(a.y),px*2,px);
  }
 }
}
