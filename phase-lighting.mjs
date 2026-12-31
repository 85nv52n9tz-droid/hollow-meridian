// Native renderer lighting pass: global ambient colour plus world-anchored
// lantern/camp lights and moonlit water. No CSS filter or screen-fixed glow.
import {projectWorld} from './view3d.mjs';
export function applyLighting(view,map,light,time=0,reduced=false){
 const ctx=view.ctx,W=view.canvas.width,H=view.canvas.height,sc=view.scale;
 const at=(x,z,h=0)=>view.screen(projectWorld(x,z,h));
 const glow=(x,z,h,r,color,alpha)=>{const q=at(x,z,h),R=r*sc;if(q.x+R<0||q.x-R>W||q.y+R<0||q.y-R>H)return;const g=ctx.createRadialGradient(q.x,q.y,0,q.x,q.y,R);g.addColorStop(0,'rgba('+color+','+alpha+')');g.addColorStop(.36,'rgba('+color+','+alpha*.36+')');g.addColorStop(1,'rgba('+color+',0)');ctx.fillStyle=g;ctx.fillRect(q.x-R,q.y-R,R*2,R*2);};
 ctx.save();
 if(light==='day'){
  ctx.globalCompositeOperation='screen';const warm=ctx.createLinearGradient(0,0,W,H);warm.addColorStop(0,'rgba(255,213,141,.095)');warm.addColorStop(1,'rgba(255,213,141,0)');ctx.fillStyle=warm;ctx.fillRect(0,0,W,H);
  ctx.restore();return;
 }
 ctx.globalCompositeOperation='multiply';ctx.fillStyle='rgba(66,92,145,.68)';ctx.fillRect(0,0,W,H);
 ctx.globalCompositeOperation='screen';
 // Moon's reflected strip is clipped to actual visible water polygons. Dry
 // low-tide ground cannot show the reflection.
 for(const r of map.walls.filter(o=>o.kind==='water')){
  const pts=[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]].map(([x,z])=>at(x,z,-.075));
  ctx.save();ctx.beginPath();pts.forEach((q,j)=>j?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.closePath();ctx.clip();
  for(let z=r.y+.35;z<r.y+r.h;z+=.55){const x=r.x+r.w*.47+Math.sin(z*1.45+(reduced?0:time*.7))*.15,a=at(x-.38,z,-.065),b=at(x+.38,z,-.065);ctx.strokeStyle='rgba(134,186,235,.21)';ctx.lineWidth=Math.max(1,sc*.035);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
  ctx.restore();
 }
 for(const o of map.objects){if(!['lamp','campFire','house'].includes(o.kind))continue;const flame=o.kind==='campFire',house=o.kind==='house';const phase=reduced?1:.91+.09*Math.sin(time*3+o.x*1.8);
  glow(house?o.doorX+.4:o.x+.5,house?o.y+o.h-.15:o.y+.5,house?.8:flame?.42:1.32,house?2.5:flame?2.15:2.05,'255,167,76',(house?.24:flame?.51:.42)*phase);
 }
 // Cool edge light remains readable on handheld screens without hiding geometry.
 ctx.globalCompositeOperation='source-over';const rim=ctx.createRadialGradient(W*.49,H*.53,Math.min(W,H)*.22,W*.49,H*.53,Math.max(W,H)*.75);rim.addColorStop(0,'rgba(10,25,55,0)');rim.addColorStop(1,'rgba(8,17,41,.24)');ctx.fillStyle=rim;ctx.fillRect(0,0,W,H);ctx.restore();
}
