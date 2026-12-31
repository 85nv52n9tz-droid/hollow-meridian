// Compact mechanisms in the actual tile geometry; no background-baked props.
function parts(r){
 if(r.kind==='ventureValve'){
  const a=[[.15,.17,.70,.68,.10,'#566164'],[.40,.40,.22,.22,.47,'#865c3a']];
  for(let i=0;i<12;i++){const t=i*Math.PI/6;a.push([.47+Math.cos(t)*.30-.08,.48+Math.sin(t)*.30-.08,.16,.16,.59,i%3?'#b99550':'#e4c387']);}
  a.push([.17,.45,.62,.10,.55,'#bc995c'],[.45,.17,.10,.62,.55,'#bc995c']);
  return a;
 }
 if(r.kind==='ventureLever')return [[.13,.17,.75,.67,.12,'#687277'],[.37,.29,.25,.36,.28,'#494d4d'],[.45,.23,.12,.43,.57,'#b59055'],[.27,.17,.48,.16,.64,'#684427']];
 if(r.kind==='ventureChest')return [[.08,.18,.84,.67,.30,'#65432b'],[.06,.14,.88,.73,.39,'#926640'],[.13,.15,.13,.71,.43,'#bba071'],[.74,.15,.13,.71,.43,'#bba071'],[.44,.14,.14,.12,.44,'#d4b663']];
 if(r.kind==='ventureWalkway'){
  const a=[];for(let x=0;x<r.w;x++)for(let y=0;y<r.h;y++){a.push([x+.03,y+.03,.94,.94,.027,(x+y)%2?'#807b69':'#96917c']);a.push([x+.08,y+.08,.84,.06,.035,'#b5b09a']);}return a;
 }
 return null;
}
export function drawVentureProp3D(g,r,tag){const a=parts(r);if(!a)return false;for(const [x,y,w,d,h,c] of a)g.solid(r.x+x,r.y+y,w,d,h,c,.007,tag);return true;}
export function drawVentureProp2D(g,r,T){const a=parts(r);if(!a)return false;for(const [x,y,w,d,h,c] of a){g.fillStyle=c;g.fillRect((r.x+x)*T,(r.y+y)*T,w*T,d*T);}return true;}
