export function drawEpisodeProp(g,r,tag){
 if(r.kind!=='episodeProp')return false;
 const x=r.x,z=r.y,t=r.tone,brick=(a,b,w,d,h,color,y=0)=>g.solid(x+a,z+b,w,d,h,color,y,tag);
 if(r.detail==='cloth'){
  brick(.16,.20,.68,.48,.085,'#5d4b3b');brick(.18,.22,.64,.44,.05,t==='space'?'#717f8b':t==='names'?'#426f9b':'#394858',.084);
  for(let i=0;i<5;i++)brick(.20+i*.12,.25,.045,.36,.015,t==='space'&&i>1?'#bbac91':i%2?'#97b3c3':'#c8b98b',.134);
 }else if(r.detail==='lamp'){
  brick(.30,.32,.39,.35,.06,'#544b40');brick(.44,.44,.10,.10,.44,'#725f47',.06);
  brick(.30,.31,.38,.36,.25,t==='plain'?'#556061':t==='shade'?'#d59854':'#f5c36b',.50);brick(.26,.27,.46,.44,.05,'#654f37',.75);
  if(t==='shade')brick(.27,.31,.07,.36,.22,'#554d45',.50);
 }else if(r.detail==='memo'){
  brick(.18,.26,.64,.48,.07,'#77634c');brick(.22,.30,.27,.38,.038,t==='plain'?'#a3977b':'#d9c7a0',.07);brick(.51,.30,.27,.38,.038,'#c2b397',.07);
  for(let i=0;i<4;i++)brick(.25,.34+i*.06,.18,.014,.01,'#715f58',.11);
 }else if(r.detail==='knot'){
  brick(.16,.21,.70,.56,.045,'#7c6950');for(let i=0;i<10;i++){let a=i*Math.PI*2/10;brick(.46+Math.cos(a)*.24,.47+Math.sin(a)*.17,.075,.065,.045,t==='repair'?'#e0be88':'#ac9269',.045)}
  brick(.44,.47,.20,.06,.05,'#d6ac73',.05);
 }else if(r.detail==='game'){
  brick(.16,.16,.68,.68,.13,'#4b3a28');brick(.20,.20,.60,.60,.045,'#9b7953',.13);
  for(let i=0;i<4;i++){brick(.22+i*.14,.22,.018,.56,.013,'#4e412e',.175);brick(.22,.22+i*.14,.56,.018,.013,'#4e412e',.175)}
  brick(.26,.29,.09,.09,.042,'#d3a168',.19);brick(.55,.58,.09,.09,.042,'#5d9c89',.19);
 }
 return true;
}
