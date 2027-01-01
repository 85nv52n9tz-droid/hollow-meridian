// Hand-authored world-space geometry and pixel fallback for five real camp clearings.
// The actual mesh faces are tagged to their own interaction target.
const KINDS=new Set(['campFire','campKettle','campBedroll','campForage','campGround']);
export function drawCampProp3D(g,r,t=null){
 if(!KINDS.has(r.kind))return false;const x=r.x,z=r.y;const solid=(dx,dz,w,d,h,color,base=0)=>g.solid(x+dx,z+dz,w,d,h,color,base,t);
 const wedge=(dx,dz,width,depth,base,height,c1,c2)=>{
  const here=(a,b,h)=>({x:x+dx+a,z:z+dz+b,h}),p=here(width*.56,depth*.42,base+height),a=here(0,0,base),b=here(width,0,base),c=here(width,depth,base),d=here(0,depth,base);
  const tex=(color)=>g.tex('solid',8,8,'inn',{color});
  g.quad([a,b,p,p],tex(c1),.13,t);g.quad([b,c,p,p],tex(c2),.18,t);g.quad([c,d,p,p],tex(c1),.07,t);g.quad([d,a,p,p],tex(c2),.21,t);
 };
 if(r.kind==='campGround'){
  // Irregular, low worn trail clearing. No collision or interaction of its own.
  const center={x:x+1.46,z:z+1.47,h:.022},N=10;
  const ring=Array.from({length:N},(_,i)=>{const a=i*Math.PI*2/N,radius=1.28+.14*Math.sin(i*3.3+r.x*.4);return{x:center.x+radius*Math.cos(a),z:center.z+radius*.86*Math.sin(a),h:.022};});
  const color=r.variant===4?'rgba(103,99,91,.29)':r.variant>=5?'rgba(118,95,68,.26)':'rgba(117,86,52,.30)';
  const tex=g.tex('solid',12,12,'inn',{color});for(let i=0;i<N;i++)g.quad([center,ring[i],ring[(i+1)%N],ring[(i+1)%N]],tex,.02,null);
  return true;
 }
 if(r.kind==='campFire'){
  solid(.08,.10,.84,.78,.045,'#514a40');solid(.18,.19,.64,.60,.045,'#32323a',.04);
  const rock=['#929388','#6f776e','#b2aa94','#7e8176'];
  for(let i=0;i<8;i++){const a=i*Math.PI/4;solid(.43+.32*Math.cos(a),.40+.30*Math.sin(a),.15+.025*(i%2),.14,.11+.035*(i%3),rock[i%4],.04);}
  // Charred crossed logs, hot ember cores, tapered native flame faces.
  solid(.23,.42,.53,.12,.09,'#6d4430',.09);solid(.42,.21,.12,.49,.10,'#815436',.10);solid(.32,.37,.30,.24,.055,'#d56831',.20);
  solid(.24,.26,.49,.42,.09,'#d35526',.22);
  // Several distinct asymmetric tongues and bright inner tips, not one tent shape.
  wedge(.23,.26,.27,.27,.29,.59,'#e67a29','#ffae3a');
  wedge(.43,.23,.27,.25,.29,.48,'#e97225','#ffa838');
  wedge(.31,.45,.25,.26,.28,.42,'#d95e28','#ffac38');
  wedge(.47,.43,.25,.25,.30,.53,'#ff9b35','#ffcc56');
  solid(.36,.40,.20,.19,.18,'#ffb23b',.27);
  solid(.40,.43,.14,.13,.15,'#ffdb71',.45);
  solid(.44,.42,.09,.10,.09,'#fff0b2',.58);
  solid(.30,.31,.10,.10,.15,'#ffcf59',.62);
  solid(.33,.32,.065,.07,.09,'#ffe39a',.77);
 }else if(r.kind==='campKettle'){
  solid(.13,.11,.72,.76,.05,'#80725c');solid(.25,.28,.50,.43,.10,'#584c3f',.05);
  solid(.23,.29,.09,.09,.45,'#6b5a43',.10);solid(.69,.29,.09,.09,.45,'#6b5a43',.10);solid(.25,.69,.10,.08,.45,'#6b5a43',.10);
  solid(.27,.27,.47,.44,.10,'#424240',.18);solid(.22,.24,.57,.51,.23,'#454f50',.28);solid(.28,.30,.46,.40,.08,'#798178',.51);solid(.43,.46,.11,.10,.07,'#ac9a73',.59);
  solid(.28,.32,.045,.05,.21,'#988669',.54);solid(.67,.32,.045,.05,.21,'#988669',.54);solid(.28,.32,.44,.05,.05,'#a59479',.75);
  solid(.79,.40,.13,.12,.08,'#838c81',.40);solid(.86,.40,.06,.12,.13,'#838c81',.46);
 }else if(r.kind==='campBedroll'){
  solid(.06,.14,.89,.70,.035,'#695847');
  solid(.12,.19,.76,.60,.075,'#385b5d',.035);solid(.15,.21,.70,.55,.035,'#5c7e79',.11);
  for(let i=0;i<4;i++)solid(.16,.24+i*.12,.68,.025,.012,'#81a19a',.145);
  solid(.16,.24,.24,.49,.15,'#b6aa8a',.12);solid(.18,.24,.035,.49,.17,'#78684f',.12);solid(.35,.24,.035,.49,.17,'#78684f',.12);
  solid(.53,.21,.035,.55,.02,'#d0ba82',.15);solid(.80,.21,.025,.55,.02,'#d0ba82',.15);
 }else {
  // Source farm crop silhouettes, physically rooted in the local patch.
  const leaf=r.variant==='Riverleaf',berry=r.variant==='Emberberry';
  for(let i=0;i<4;i++){const xx=.20+(i%2)*.39,zz=.23+(i>>1)*.43;solid(xx,zz,.15,.15,.035,'#5e5040');
   solid(xx+.06,zz+.06,.035,.035,.17,'#547c4b',.02);solid(xx+.02,zz+.06,.13,.06,.04,'#88a66e',.13);
   solid(xx+.06,zz+.01,.06,.15,.05,'#74945f',.14);
   solid(xx+.035,zz+.035,.1,.1,.08,leaf?'#add18b':berry?'#ad444d':'#d5aa65',.14);
  }
 }return true;
}
export function drawCampProp2D(c,r,T=24){if(!KINDS.has(r.kind))return false;let x=r.x*T,y=r.y*T;
 const p=(color,a,b,w,h)=>{c.fillStyle=color;c.fillRect(Math.round(x+a*T/24),Math.round(y+b*T/24),Math.round(w*T/24),Math.round(h*T/24));};
 if(r.kind==='campGround'){c.fillStyle='rgba(112,85,57,.25)';c.beginPath();c.ellipse(x+T*1.5,y+T*1.5,T*1.28,T*1.05,0,0,Math.PI*2);c.fill();return true;}
 if(r.kind==='campFire'){p('#655d50',2,5,20,18);p('#343737',5,7,14,12);p('#9b998a',2,8,4,5);p('#a9a290',17,8,4,5);p('#9a9484',8,19,9,3);p('#795238',7,15,11,4);p('#a96a40',10,12,4,8);p('#e27631',8,7,9,11);p('#ffb64f',10,3,5,13);p('#fff0ad',11,8,3,7);}
 if(r.kind==='campKettle'){p('#786b53',3,17,18,5);p('#b69467',5,4,2,16);p('#9f8661',17,5,2,15);p('#b7a781',7,2,10,3);p('#394345',5,9,13,10);p('#73847e',7,8,9,2);p('#9fa18b',11,5,3,3);p('#85948b',18,11,4,3);}
 if(r.kind==='campBedroll'){p('#5f5044',1,6,21,14);p('#557d77',3,7,17,12);p('#83a79d',4,9,15,1);p('#a79a7b',4,6,6,14);p('#695d46',4,6,1,14);p('#695d46',9,6,1,14);p('#c4ad7a',15,7,1,12);}
 if(r.kind==='campForage')for(let i=0;i<4;i++){const a=5+(i%2)*12,b=7+(i>>1)*10;p('#557b50',a,b,7,3);p('#9ebd76',a+2,b-3,3,7);p(r.variant==='Emberberry'?'#b74d51':r.variant==='Riverleaf'?'#aad68a':'#d4b078',a+2,b,3,3);}
 return true;
}
