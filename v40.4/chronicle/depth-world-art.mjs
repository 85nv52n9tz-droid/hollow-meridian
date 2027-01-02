// Actual small map-space meshes for optional mystery and foundry puzzles.
// Passable footprint: the plates sit at floor level, never a collision wall.
const hues={amber:['#ad793e','#e5b85b'],blue:['#496f9e','#7ecad9'],copper:['#9e6047','#f29c68']};
function pieces(r){
 if(r.kind==='depthMark'){
  const a=[{x:.18,y:.20,w:.64,d:.61,h:.025,color:'#4b4f55'}];
  // Repeated split copper ring: the gap on the eastern side is intentional.
  for(let i=0;i<12;i++){if(i===0||i===11)continue;let t=i*Math.PI/6;a.push({x:.47+Math.cos(t)*.24-.065,y:.49+Math.sin(t)*.24-.065,w:.13,d:.13,h:.042,color:i%3?'#b87b54':'#e0b981'});}
  a.push({x:.43,y:.30,w:.10,d:.37,h:.05,color:'#816245'},{x:.53,y:.45,w:.18,d:.075,h:.047,color:'#bc9468'});
  return a;
 }
 if(r.kind==='depthPlate'){
  const [tone,hot]=hues[r.plateColor]||hues.amber;
  return [{x:.10,y:.12,w:.80,d:.76,h:.032,color:'#333942'},{x:.16,y:.18,w:.68,d:.64,h:.042,color:'#797369'},
   {x:.23,y:.24,w:.54,d:.52,h:.052,color:r.lit?hot:tone},{x:.29,y:.30,w:.42,d:.40,h:.057,color:r.lit?hot:'#524f52'},
   {x:.44,y:.31,w:.12,d:.37,h:.063,color:r.lit?'#f9e1a9':tone},{x:.30,y:.44,w:.40,d:.12,h:.064,color:r.lit?'#f9e1a9':tone}];
 }
 return null;
}
export function drawDepthProp3D(g,r,tag=null){
 const a=pieces(r);if(!a)return false;for(const p of a)g.solid(r.x+p.x,r.y+p.y,p.w,p.d,p.h,p.color,.007,tag);return true;
}
export function drawDepthProp2D(ctx,r,T){
 const a=pieces(r);if(!a)return false;for(const p of a){ctx.fillStyle=p.color;ctx.fillRect(Math.round((r.x+p.x)*T),Math.round((r.y+p.y)*T),Math.max(1,Math.round(p.w*T)),Math.max(1,Math.round(p.d*T)));}return true;
}
