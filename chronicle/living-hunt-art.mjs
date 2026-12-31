// Native world geometry only. Marks remain small and walkable, not UI arrows.
// Same face-local world coordinates as the original survey props.
const palette={
 mud:['#4b4636','#797355','#b7a77e'],salt:['#90877d','#d3c3a1','#b5a88e'],root:['#415944','#93a777','#bd9c68'],
 glass:['#4e717c','#88c9d4','#e5dbe8'],chalk:['#9b917d','#dfd8bc','#b6baac'],copper:['#345d55','#6aa18a','#b88b55'],reef:['#586d68','#a0c1b4','#c4b4cc']
};
// Small marks composed of actual rectangular facets, angled via a staircase
// pixel profile. Different silhouettes distinguish mud prints, scratches,
// fragments, roots, chalk, copper wire and shell arcs.
function parts(style,variant){
 const [a,b,c]=palette[style]||palette.mud;
 const out=[],p=(x,y,w,h,col,up=.013)=>out.push({x,y,w,h,col,up});
 if(style==='mud'){
  for(let k=0;k<3;k++){const x=.17+k*.22,y=.14+k*.24;p(x,y,.18,.24,a);p(x+.025,y+.028,.12,.17,b);p(x-.025,y-.035,.07,.07,a);p(x+.065,y-.055,.08,.07,a);p(x+.15,y-.025,.06,.07,a);}
 }else if(style==='salt'){
  for(let k=0;k<3;k++)for(let j=0;j<4;j++)p(.14+k*.21+j*.045,.20+j*.135,.065,.145,j%2?a:b);
  p(.74,.72,.12,.08,c,.025);
 }else if(style==='root'){
  for(let k=0;k<5;k++){p(.10+k*.14,.20+k*.11,.20,.09,k%2?b:a,.027);p(.12+k*.14,.18+k*.11,.075,.05,c,.031);}
 }else if(style==='glass'){
  for(let k=0;k<5;k++){const x=.12+k*.155,y=.15+(k%3)*.23;p(x,y,.13,.14,a,.025);p(x+.045,y+.02,.085,.085,b,.055);p(x+.07,y+.04,.05,.05,c,.062);}
 }else if(style==='chalk'){
  for(let k=0;k<6;k++){const x=.12+k*.125,y=.18+((k*3)%5)*.11;p(x,y,.12,.10,a,.015);p(x+.025,y+.02,.09,.06,b,.035);}
 }else if(style==='copper'){
  for(let k=0;k<7;k++){const y=.21+k*.093,x=.12+(k%4)*.115;p(x,y,.17,.055,b,.025);p(x+.11,y,.05,.13,a,.023);}
  p(.73,.67,.10,.10,c,.04);
 }else for(let k=0;k<6;k++){const x=.17+k*.13,y=.20+Math.abs(k-2.5)*.12;p(x,y,.13,.10,a,.023);p(x+.03,y+.015,.08,.08,b,.045);p(x+.04,y+.03,.055,.025,c,.051);}
 // Second trace carries one small broken survey tag, not a floating icon.
 if(variant==='trace2'){p(.69,.73,.17,.12,a,.035);p(.71,.75,.13,.07,c,.045);p(.75,.77,.04,.035,b,.049);}
 return out;
}
export function drawHuntTrace3D(g,r,tag=null){
 for(const p of parts(r.traceStyle,r.traceVariant))g.solid(r.x+p.x,r.y+p.y,p.w,p.h,p.up,p.col,.008,tag);
}
export function drawHuntTrace2D(ctx,r,T){
 for(const p of parts(r.traceStyle,r.traceVariant)){
  const x=Math.round((r.x+p.x)*T),y=Math.round((r.y+p.y)*T),w=Math.max(1,Math.round(p.w*T)),h=Math.max(1,Math.round(p.h*T));
  ctx.fillStyle=p.col;ctx.fillRect(x,y,w,h);
 }
}
