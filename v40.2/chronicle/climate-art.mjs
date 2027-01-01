// Standalone visual-only climate model. No campaign state, storage or economy.
export const SEASONS=['spring','summer','autumn','winter'];
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t);return t*t*(3-2*t)},mod=(x,n)=>((x%n)+n)%n;
const fract=n=>n-Math.floor(n),noise=(a,b=0)=>fract(Math.sin(a*127.1+b*311.7+19.83)*43758.5453);
const KEYS=[
 {h:0,m:[.40,.51,.72],sky:[62,111,190],glow:.045,lamp:1,moon:.91},
 {h:3.5,m:[.43,.54,.74],sky:[70,121,198],glow:.05,lamp:.98,moon:.76},
 {h:5,m:[.55,.64,.79],sky:[100,139,197],glow:.07,lamp:.72,moon:.40},
 {h:6.5,m:[.78,.79,.84],sky:[255,162,127],glow:.15,lamp:.30,moon:.12},
 {h:8.25,m:[.97,.96,.94],sky:[255,214,168],glow:.07,lamp:0,moon:0},
 {h:12,m:[1,1,.99],sky:[255,241,204],glow:.055,lamp:0,moon:0},
 {h:16,m:[.99,.96,.92],sky:[255,219,165],glow:.065,lamp:0,moon:0},
 {h:18,m:[.95,.80,.67],sky:[255,147,85],glow:.15,lamp:.12,moon:.025},
 {h:19.6,m:[.67,.62,.78],sky:[190,109,153],glow:.095,lamp:.57,moon:.28},
 {h:21,m:[.45,.55,.77],sky:[71,125,207],glow:.065,lamp:.94,moon:.77},
 {h:24,m:[.40,.51,.72],sky:[62,111,190],glow:.045,lamp:1,moon:.91}
];
export function clockAt(hour){
 const h=mod(hour,24);let i=0;while(i<KEYS.length-2&&h>=KEYS[i+1].h)i++;
 const a=KEYS[i],b=KEYS[i+1],t=smooth((h-a.h)/(b.h-a.h));
 const period=h<4.5?'Late night':h<6.25?'Dawn':h<10.5?'Morning':h<16?'Daylight':h<18?'Afternoon':h<20.5?'Dusk':h<23?'Night':'Late night';
 return {hour:h,period,m:a.m.map((v,j)=>mix(v,b.m[j],t)),sky:a.sky.map((v,j)=>mix(v,b.sky[j],t)),glow:mix(a.glow,b.glow,t),lamp:mix(a.lamp,b.lamp,t),moon:mix(a.moon,b.moon,t)};
}
export function formatTime(hour){const n=Math.floor(mod(hour,24)*60+1e-5)%1440;return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
const pulse=(h,a,b,ramp)=>smooth((h-a)/ramp)*smooth((b-h)/ramp);
export function targetWeather(hour,season,mode='auto'){
 const h=mod(hour,24);
 if(mode==='sunny')return {rain:0,snow:0,cloud:0};
 if(mode==='rain')return {rain:.85,snow:0,cloud:.72};
 if(mode==='snow')return {rain:0,snow:.82,cloud:.58};
 if(season==='winter'){const p=.72*pulse(h,8,16,1.9)+.38*pulse(h,21.4,24,1.0);return {rain:0,snow:clamp(p),cloud:p*.7}}
 if(season==='spring'){const p=.80*pulse(h,10,15.6,1.35);return {rain:p,snow:0,cloud:p*.82}}
 if(season==='autumn'){const p=.80*pulse(h,12,17,1.7);return {rain:p,snow:0,cloud:p*.86}}
 const p=.67*pulse(h,14.1,17.4,1);return {rain:p,snow:0,cloud:p*.82};
}
export function blendWeather(prev,next,dt){const f=1-Math.exp(-clamp(dt,0,.12)*1.8);return Object.fromEntries(['rain','snow','cloud'].map(k=>[k,mix(prev[k]||0,next[k]||0,f)]))}
export function weatherName(hour,w){if(w.snow>.075&&w.snow>=w.rain)return 'Snow';if(w.rain>.075)return 'Rain';if(w.cloud>.22)return 'Overcast';return clockAt(hour).moon>.26?'Clear':'Sunny'}
const covers=(r,x,y)=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h;
// Change the actual ground texture once per season/map; no screen tint masquerading as snow.
export function paintSeasonGround(ctx,map,T,season){
 const W=ctx.canvas.width,H=ctx.canvas.height,a=ctx.getImageData(0,0,W,H),d=a.data;
 const tiles=Array.from({length:map.w*map.h},(_,i)=>{const x=i%map.w,y=Math.floor(i/map.w);return {water:map.walls.some(r=>r.kind==='water'&&covers(r,x,y)),road:(map.roads||[]).some(r=>covers(r,x,y)),building:map.objects.some(r=>r.kind==='house'&&covers(r,x,y))}});
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=(y*W+x)*4;if(!d[i+3])continue;const t=tiles[Math.floor(y/T)*map.w+Math.floor(x/T)];if(!t||t.water)continue;
  let r=d[i],g=d[i+1],b=d[i+2],green=g>r*.93&&g>b*1.09&&(g-r>4||g-b>20);
  if(season==='spring'&&green&&(map.short!=='Salt Mill'||!t.road)){d[i]=r*.94+8;d[i+1]=g*1.11+7;d[i+2]=b*.95+5}
  else if(season==='autumn'&&green){d[i]=mix(r,r*1.21+38,.83);d[i+1]=g*.86;d[i+2]=b*.68;}
  else if(season==='winter'){
   const varied=noise(Math.floor(x/5),Math.floor(y/4));const f=green?.68+.13*varied:t.road?.24+.11*varied:.45+.11*varied;
   const v=(r+g+b)/3,shade=clamp((v-100)/80,-.22,.18)*40;
   d[i]=mix(r,220+shade,f);d[i+1]=mix(g,232+shade,f);d[i+2]=mix(b,239+shade,f);
  }
 }
 ctx.putImageData(a,0,0);
 if(season==='autumn'||season==='spring'){
  const colors=season==='autumn'?['#d29a50','#b45b36','#e0b053','#91673b','#bd7642']:['#f0c8b9','#b8ce88','#f4d7c6','#d3df9e'];
  for(const [j,r] of map.objects.filter(o=>o.kind==='trees').entries())for(let i=0;i<(season==='autumn'?110:36);i++){
   const x=Math.floor((r.x-1.2+noise(j+3,i)* (r.w+3.5))*T),y=Math.floor((r.y-.7+noise(i,j+19)*(r.h+2.8))*T),tx=Math.floor(x/T),ty=Math.floor(y/T);
   if(x<1||x>=W-1||y<1||y>=H-1||tiles[ty*map.w+tx]?.water||tiles[ty*map.w+tx]?.building||(season==='spring'&&map.short==='Salt Mill'&&tiles[ty*map.w+tx]?.road&&i%6!==0))continue;
   ctx.globalAlpha=.64+noise(i,j+34)*.25;ctx.fillStyle=colors[i%colors.length];ctx.fillRect(x,y,season==='autumn'?3:2,1+(i%2));if(season==='autumn'&&i%3===0)ctx.fillRect(x+1,y-1,1,3)
  }
  ctx.globalAlpha=1;
 }
}
export function paintBlendedSeasonGround(ctx,map,T,season,factory){const f=map.seasonBlend||0;if(!f||!map.nextSeason){paintSeasonGround(ctx,map,T,season);return;}const other=factory(ctx.canvas.width,ctx.canvas.height),c=other.getContext('2d');c.drawImage(ctx.canvas,0,0);paintSeasonGround(ctx,map,T,season);paintSeasonGround(c,map,T,map.nextSeason);ctx.save();ctx.globalAlpha=f;ctx.drawImage(other,0,0);ctx.restore();}
export function winterCoverage(map){const f=map.seasonBlend||0;return map.previewSeason==='winter'?1-f:map.nextSeason==='winter'?f:0;}
export function paintWinterRoof(ctx,f,screen,amount=1){
 if(!f.building)return;
 const se=Math.sin(.695),ce=Math.cos(.695),heights=f.p.map(p=>p.depth*se-p.v*ce);if(Math.min(...heights)<1.78)return;
 const q=f.p.map(screen),xs=q.map(p=>p.x),ys=q.map(p=>p.y),left=Math.min(...xs),top=Math.min(...ys),w=Math.max(...xs)-left,h=Math.max(...ys)-top;
 if(w<1||h<1||amount<=0)return;ctx.save();ctx.globalAlpha=amount;ctx.beginPath();q.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.clip();
 // Irregular powder, still showing the original roof tile detail.
 const g=ctx.createLinearGradient(left,top,left,top+h);g.addColorStop(0,'rgba(231,246,251,.66)');g.addColorStop(.73,'rgba(203,223,231,.38)');g.addColorStop(1,'rgba(229,242,246,.53)');ctx.fillStyle=g;ctx.fillRect(left,top,w,h);
 ctx.fillStyle='rgba(245,251,251,.45)';for(let i=0;i<Math.max(2,w/4);i++){const x=left+noise(i,left)*w,y=top+noise(i,top)*h;ctx.fillRect(x,y,1.8+noise(i,w)*2,1.1)}
 ctx.restore()
}
function contains(p,x,y){let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a.v>y)!==(b.v>y)&&x<(b.u-a.u)*(y-a.v)/(b.v-a.v)+a.u)hit=!hit}return hit}
const color=(a,k)=>'rgba('+a.map(v=>Math.round(v)).join(',')+','+k+')';
export function paintContinuousEnvironment(view,map,time,weather,clock,project,visible){
 const ctx=view.ctx,W=view.canvas.width,H=view.canvas.height,sc=view.scale,dpr=view.canvas.clientWidth?W/view.canvas.clientWidth:1;
 const at=(x,z,h=0)=>view.screen(project(x,z,h));
 const visibleWorld=(x,z,h=0)=>{const q=project(x,z,h);return !visible.some(f=>f.building&&f.depth>q.depth+.06&&q.u>=f.bounds.minU&&q.u<=f.bounds.maxU&&q.v>=f.bounds.minV&&q.v<=f.bounds.maxV&&contains(f.p,q.u,q.v))};
 const glow=(x,z,h,size,rgb,a)=>{if(a<.012)return;if(!visibleWorld(x,z,h))return;const q=at(x,z,h),R=size*sc;if(q.x+R<0||q.x-R>W||q.y+R<0||q.y-R>H)return;const g=ctx.createRadialGradient(q.x,q.y,0,q.x,q.y,R);g.addColorStop(0,color(rgb,a));g.addColorStop(.32,color(rgb,a*.39));g.addColorStop(1,color(rgb,0));ctx.fillStyle=g;ctx.fillRect(q.x-R,q.y-R,R*2,R*2);};
 ctx.save();
 const winter=winterCoverage(map),mixSeason=map.seasonBlend||0,summer=map.previewSeason==='summer'?1-mixSeason:map.nextSeason==='summer'?mixSeason:0;
 const cloud=weather.cloud||0,snow=weather.snow||0,rain=weather.rain||0;
 const m=clock.m.map((v,i)=>clamp(v*(1-cloud*(i===0?.16:i===1?.11:.065))*(i===0?1-.05*winter:i===2?1-.03*summer:1)));
 ctx.globalCompositeOperation='multiply';ctx.fillStyle='rgb('+m.map(v=>Math.round(v*255)).join(',')+')';ctx.fillRect(0,0,W,H);
 ctx.globalCompositeOperation='screen';const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,color(clock.sky,clock.glow*(1-cloud*.55)));g.addColorStop(.7,color(clock.sky,clock.glow*.22));g.addColorStop(1,color(clock.sky,0));ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // Soft silver reflection only on actual pond/channel polygons (plus the actual
 // Brackenford shoreline background outside the map footprint).
 const water=[...map.walls.filter(x=>x.kind==='water')];if(map.short==='Brackenford')water.push({x:map.w+.12,y:.2,w:5,h:map.h-.4});
 for(const r of water){
  const points=[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]].map(([x,z])=>at(x,z,-.075));
  const strength=clock.moon*(1-cloud*.8);
  ctx.save();ctx.beginPath();points.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.closePath();ctx.clip();
  if(strength>.04)for(let z=r.y+.35;z<r.y+r.h;z+=.43){
   const shift=.14*Math.sin(time*.75+z*1.45),center=r.x+r.w*(.37+.20*Math.sin((clock.hour-19)/24*Math.PI*2))+shift;
   const wave=.30+.26*noise(z,7)+.15*Math.sin(time*1.3+z*2.8);if(!visibleWorld(center,z,-.065))continue;
   const a=at(center-wave,z,-.065),b=at(center+wave,z,-.065);ctx.strokeStyle=color([150,197,238],strength*(.13+.25*noise(z,3)));ctx.lineWidth=Math.max(1,sc*.032);
   ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
  }
  if(rain>.025)for(let i=0;i<34;i++){
   const x=r.x+.25+noise(i,95)*(r.w-.5),z=r.y+.25+noise(i,98)*(r.h-.5),p=fract(time*.7+noise(i,99));if(!visibleWorld(x,z,-.06))continue;
   const q=at(x,z,-.06);ctx.beginPath();ctx.ellipse(q.x,q.y,(.045+p*.25)*sc,(.025+p*.10)*sc,0,0,Math.PI*2);ctx.strokeStyle=color([210,230,239],rain*(1-p)*.21);ctx.lineWidth=Math.max(.65,dpr*.7);ctx.stroke()
  }
  ctx.restore();
 }
 // Window and lamp glows remain attached to world geometry; intensity ramps
 // continuously with the clock and is never randomized or flickered.
 for(const o of map.objects){
  if(o.kind==='lamp'){glow(o.x+.5,o.y+.5,1.32,2.25,[255,174,74],clock.lamp*.58);glow(o.x+.5,o.y+.5,1.32,.46,[255,208,107],clock.lamp*.44)}
  else if(o.kind==='house'){
   glow(o.doorX+.5,o.y+o.h+.18,.92,2.55,[255,167,74],clock.lamp*.40);
   for(let x=o.x+.9;x<o.x+o.w-.65;x+=1.36)if(Math.abs(x-(o.doorX+.5))>1.1)glow(x,o.y+o.h+.03,1.02,.65,[255,192,98],clock.lamp*.15)
  }else if(o.kind==='fountain')glow(o.x+o.w/2,o.y+o.h/2,.3,1.16,[146,206,237],clock.moon*.12);
 }
 // Rain creates a few ground-anchored wet highlights at actual open cells.
 if(rain>.02){
  for(let z=2;z<map.h-2;z+=2)for(let x=2;x<map.w-2;x+=2){
   if(noise(x,z)>.34||map.walls.some(r=>covers(r,x,z))||map.objects.some(r=>!r.passable&&covers(r,x,z))||!visibleWorld(x+.5,z+.5,.035))continue;
   const q=at(x+.5,z+.5,.035);if(q.x<-sc||q.y<-sc||q.x>W+sc||q.y>H+sc)continue;
   ctx.fillStyle=color([152,201,222],rain*.105);ctx.beginPath();ctx.ellipse(q.x,q.y,sc*(.15+noise(x,z+34)*.24),sc*.09,-.11,0,Math.PI*2);ctx.fill();
  }
 }
 // Atmospheric rain and snow are continuous trajectories (not per-frame random flashes).
 ctx.globalCompositeOperation='source-over';
 if(view.presentation?.ambientEffects!==false&&rain>.012){const count=Math.ceil(125*rain);ctx.lineWidth=Math.max(1,dpr*.75);for(let i=0;i<count;i++){
  const speed=H*(.63+.43*noise(i,12)),fraction=fract(time*speed/(H+50)+noise(i,14)),y=fraction*(H+50)-25,x=mod(noise(i,16)*(W+55)+time*35*dpr+i*3,W+55)-28;
  const fade=Math.min(1,fraction*12,(1-fraction)*12),len=(7+noise(i,31)*12)*dpr*rain;ctx.strokeStyle=color([204,231,244],rain*fade*(.10+.15*noise(i,19)));ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+len*.28,y+len);ctx.stroke()
 }}
 if(view.presentation?.ambientEffects!==false&&snow>.012){const count=Math.ceil(116*snow);for(let i=0;i<count;i++){
  const fraction=fract(time*(.066+.055*noise(i,35))+noise(i,36)),y=fraction*(H+38)-19,x=mod(noise(i,38)*(W+36)+time*(7+noise(i,39)*7)*dpr+Math.sin(time*1.25+i)*9*dpr,W+36)-18;
  const size=(1+noise(i,42)*1.8)*dpr,fade=Math.min(1,fraction*14,(1-fraction)*14);ctx.fillStyle=color([238,250,255],snow*fade*(.36+.35*noise(i,43)));ctx.fillRect(x,y,size,size)
 }}
 ctx.restore();
}
