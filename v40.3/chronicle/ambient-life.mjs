// Original lightweight, deterministic environmental animation. Nothing in
// this module touches gameplay, collisions, story state or save data.
const fract=n=>n-Math.floor(n);
const noise=(a,b)=>fract(Math.sin(a*127.1+b*311.7+17.3)*43758.5453);
const mod=(a,b)=>((a%b)+b)%b;
export function buildAmbientPlan(map){
 const outdoor=['town','trail'].includes(map.theme),plan={water:[],chimneys:[],trees:[],fountains:[],hearths:[],lamps:[],motes:[],outdoor};
 for(const [i,r] of map.walls.entries())if(r.kind==='water')plan.water.push({...r,seed:i+10,axis:r.w>=r.h?'x':'z',pool:map.region==='asterCave'});
 for(const [i,r] of map.objects.entries()){
  const seed=i+101;
  if(outdoor&&r.kind==='house'){
   const h=r.variant==='archive'?2.35:1.9;
   plan.chimneys.push({x:r.x+r.w-.57,z:r.y+1.30,h:h+1.68,seed});
  }
  if(outdoor&&r.kind==='trees')plan.trees.push({...r,seed});
  if(r.kind==='fountain')plan.fountains.push({x:r.x+r.w/2,z:r.y+r.h/2,w:r.w,d:r.h,seed});
  if(r.kind==='oven'||r.kind==='fireplace')plan.hearths.push({x:r.x+r.w/2,z:r.y+r.h-.02,h:.45,seed});
  if(r.kind==='lamp')plan.lamps.push({x:r.x+.50,z:r.y+.50,h:1.27,seed});
  if(!outdoor&&r.kind==='window')plan.motes.push({x:r.x+r.w*.5,z:r.y+.7,h:.65,seed,cave:false});
  if(map.region==='asterCave'&&['ore','crystal','crystals','lamp'].includes(r.kind)&&plan.motes.length<8)plan.motes.push({x:r.x+r.w*.5,z:r.y+r.h*.5,h:.7,seed,cave:true});
 }
 // Indoor wall lamps in rooms without individual lamp objects.
 if(!outdoor&&!plan.motes.length&&map.region!=='asterCave')plan.motes.push({x:2.1,z:1.8,h:1.6,seed:339,cave:map.region==='underworks'});
 return plan;
}
export function ambientSamples(plan,time,{includeWater=true}={}){
 const result=[];
 if(includeWater)for(const r of plan.water){
  const horizontal=r.axis==='x',length=horizontal?r.w:r.h,across=horizontal?r.h:r.w;
  // Each ribbon has a smooth phase, with staggered world-space positions.
  // A long river produces more individual ripples, not a moving screen texture.
  const rows=Math.max(1,Math.min(5,Math.floor(across/.62))),n=Math.max(2,Math.min(26,Math.ceil(length/1.45)));
  for(let row=0;row<rows;row++)for(let i=0;i<n;i++){
   const a=(i+noise(r.seed+row,i)*.72)/n,phase=mod(a+time*(r.pool?.18:.86)/Math.max(2,length-.6),1),u=.24+phase*(length-.70),v=.30+(row+.23+noise(i,row+r.seed)*.5)*(across-.60)/rows;
   const fade=Math.min(1,phase*12,(1-phase)*12),w=(r.pool?.30:.49)+noise(i+r.seed,row)*.49;
   result.push({kind:'ripple',x:r.x+(horizontal?u:v),z:r.y+(horizontal?v:u),h:-.078,axis:horizontal?'x':'z',length:w,alpha:(.38+noise(i,row)*.27)*fade,surface:r});
  }
 }
 for(const a of plan.chimneys){
  for(let i=0;i<8;i++){
   const t=mod(time*.28+i/8+noise(a.seed,3),1),drift=t*t;
   result.push({kind:'smoke',x:a.x+drift*.79+Math.sin(time*.55+i)*.04*t,z:a.z-drift*.27,h:a.h+t*2.04,size:.20+t*.39,alpha:(.29+.25*Math.sin(Math.PI*t))*Math.min(1,t*9,(1-t)*3),seed:a.seed+i});
  }
 }
 for(const r of plan.trees){
  // At most three loose leaves per grove, with a lull between gusts.
  for(let i=0;i<5;i++){
   const t=mod(time*.19+i/5+noise(r.seed,i),1);if(t>.78)continue;
   const u=t/.78,drift=u*(.75+noise(r.seed,i+5)*1.1);
   result.push({kind:'leaf',x:r.x+r.w*.61+drift,z:r.y+r.h*.45+Math.sin(u*5+i)*.26-u*.23,h:1.75-u*1.13+Math.sin(u*8+i)*.09,size:.12+noise(r.seed,i)*.07,alpha:.85*Math.min(1,u*7,(1-u)*5),seed:r.seed+i,turn:Math.sin(time*3.2+i)});
  }
 }
 for(const a of plan.fountains){
  // Each falling droplet follows a short ballistic arc from the center into
  // the lower basin; no holes or solid stone faces are moved.
  for(let i=0;i<24;i++){
   const direction=(i%6)*Math.PI*2/6,t=mod(time*.93+i*.173,1);
   const radius=Math.min(a.w,a.d)*.26*t;
   result.push({kind:'drop',x:a.x+Math.cos(direction)*radius,z:a.z+Math.sin(direction)*radius,h:1.04+.67*Math.sin(Math.PI*t)-.83*t*t,size:.075+(i%2)*.035,alpha:.78*Math.min(1,t*12,(1-t)*12)});
  }
  for(let i=0;i<8;i++){
   const theta=i*Math.PI/4,t=mod(time*.72+i*.137,1),radius=.36+t*Math.min(a.w,a.d)*.19;
   result.push({kind:'basin',x:a.x+Math.cos(theta)*radius,z:a.z+Math.sin(theta)*radius,h:.20,axis:Math.abs(Math.cos(theta))>.5?'z':'x',length:.14+t*.09,alpha:.65*(1-t),fountain:a});
  }
 }
 for(const a of plan.hearths){
  for(let i=0;i<5;i++){
   const t=mod(time*1.23+i*.22,1);
   result.push({kind:'ember',x:a.x+(noise(a.seed,i)-.5)*.17+Math.sin(t*3+i)*.025,z:a.z+.045,h:a.h+t*.34,size:.065+(i%2)*.025,alpha:.85*(1-t),seed:a.seed+i});
  }
 }
 for(const a of plan.motes)for(let i=0;i<3;i++){
  const t=mod(time*.17+i/3+noise(a.seed,i),1);
  result.push({kind:'mote',x:a.x+(noise(a.seed,i)-.5)*.9+t*.38,z:a.z+.3+t*.65,h:a.h+.20*Math.sin(t*6+i)-t*.25,size:.048,alpha:.46*Math.sin(Math.PI*t),cave:a.cave});
 }
 return result;
}
