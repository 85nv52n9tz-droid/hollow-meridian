import {FISH_SPECIES,RODS,BAITS,FISH_COOKED} from './fishing-data.mjs';
export function drawFishingProp3D(g,r,tag){
 if(r.kind==='fishStake'){
  g.solid(r.x+.13,r.y+.21,.72,.52,.045,'#877552',.008,tag); // weathered bank planks
  for(let i=0;i<3;i++)g.solid(r.x+.15+i*.23,r.y+.20,.024,.54,.013,'#504634',.056,tag);
  g.solid(r.x+.16,r.y+.16,.09,.10,.52,'#82674b',0,tag);
  g.solid(r.x+.13,r.y+.14,.16,.15,.06,'#cba465',.50,tag);
  g.solid(r.x+.56,r.y+.67,.22,.18,.17,'#665b43',0,tag);
  g.solid(r.x+.58,r.y+.69,.18,.14,.03,'#bd9b69',.17,tag);
  return true;
 }
 if(r.kind==='fishMarket'){
  for(let i=0;i<2;i++)g.solid(r.x+.16+i*.36,r.y+.20,.30,.37,.19,'#756242',0,tag);
  g.solid(r.x+.10,r.y+.18,.80,.42,.05,'#b69862',.18,tag);
  g.solid(r.x+.16,r.y+.20,.07,.08,.67,'#8b7359',0,tag);
  g.solid(r.x+.79,r.y+.20,.07,.08,.67,'#8b7359',0,tag);
  g.solid(r.x+.12,r.y+.15,.79,.40,.06,'#577f79',.64,tag);
  return true;
 }return false
}
// Illustrated specimen anatomy. Profiles are morphology, not just tints:
// back/belly, snout, caudal geometry, dorsal structure, pattern and fin style.
// All geometry is original; future species get deterministic anatomical variation.
const specimens={
 'Reed dace':[13,9,0,'fork','short','lateral','slender'],
 'Copper perch':[21,18,-1,'fork','spines','bars','perch'],
 'Bracken lanternfin':[18,17,1,'ribbon','lamps','glow','lantern'],
 'Salt silverling':[8,8,-1,'needle','aft','mirror','silver'],
 'Millpool carp':[25,25,-6,'rounded','long','scales','carp'],
 'Quartzback':[23,16,2,'crystal','crystal','facets','perch'],
 'Briar minnow':[9,7,-3,'round','short','stripe','minnow'],
 'Fern-speckled trout':[16,14,0,'fork','adipose','speckles','salmon'],
 'Moss crownfish':[29,21,1,'rounded','crown','moss','perch'],
 'Slate char':[17,16,1,'notch','adipose','paleSpots','salmon'],
 'Highwater grayling':[16,11,1,'fork','sail','bars','salmon'],
 'Glassscale pike':[8,13,-8,'fork','aft','facets','pike'],
 'Whitecliff sprat':[15,13,-3,'swallow','triangle','mirror','sprat'],
 'Tidepool wrasse':[23,20,-2,'fan','long','rings','wrasse'],
 'Pearlflash ray':[0,0,0,'whip','wings','pearls','ray'],
 'Estuary mullet':[17,14,-2,'fork','double','stripe','mullet'],
 'Solace bream':[34,30,4,'fork','triangle','scales','bream'],
 'Aurora sturgeon':[13,15,3,'shark','aft','scutes','sturgeon'],
 'Dawnshore bass':[20,15,-5,'notch','double','bars','bass'],
 'Beacon grouper':[28,25,-4,'fan','spines','spots','grouper'],
 'Sunspire leviathan':[15,16,4,'eel','crown','flame','eel']
};
function hash(s){let n=0x811c9dc5;for(const c of s)n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0}
export function fishAnatomy(id){
 if(specimens[id])return specimens[id];
 const n=hash(id),name=id.toLowerCase(),aliases=[[/loach|lamprey|eel|leviathan/,'Sunspire leviathan'],[/herring|sprat|smelt|silverling/,'Salt silverling'],[/chub|minnow|dace|threadfin|reedfin/,'Reed dace'],[/sturgeon|gar/,'Aurora sturgeon'],[/ray/,'Pearlflash ray'],[/trout|salmon|char/,'Fern-speckled trout'],[/carp/,'Millpool carp'],[/perch|sunfish/,'Copper perch'],[/mirrorfish|glassscale/,'Glassscale pike']];
 const core=Object.entries(specimens).find(([k,v])=>name.includes(k.split(' ').at(-1).toLowerCase()))?.[1]||specimens[aliases.find(([match])=>match.test(name))?.[1]];
 if(core)return [Math.max(0,core[0]+(n%7)-3+(n&255)/255),Math.max(0,core[1]+((n>>>4)%7)-3+((n>>>8)&255)/255),core[2]+((n>>>8)%5)-2+((n>>>16)&255)/255,core[3],core[4],core[5],core[6],n];
 const forms=['slender','perch','carp','salmon','bream','pike','wrasse','grouper','sturgeon','eel','ray'],form=forms[n%forms.length];
 return [10+(n>>>5)%22,8+(n>>>10)%19,(n>>>15)%13-6,['fork','fan','rounded','swallow','notch','crystal','ribbon'][(n>>>19)%7],['short','sail','spines','aft','double','long','crown'][(n>>>23)%7],['bars','spots','scales','mirror','facets','speckles','lateral'][(n>>>27)%7],form,n];
}
const polygon=(c,pts,fill,stroke='#243f42',width=1.6)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}};
const ellipse=(c,x,y,rx,ry,color)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill()};
const curve=(c,pts,stroke,width=1)=>{c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))p.length===2?c.lineTo(...p):c.bezierCurveTo(...p);c.strokeStyle=stroke;c.lineWidth=width;c.stroke()};
export function drawFishSpecimen(c,id,x,y,w,h){
 const d=FISH_SPECIES[id];if(!d)return false;
 const [back,belly,snout,tail,dorsal,pattern,form,variation]=fishAnatomy(id);
 c.save();c.translate(x,y);c.scale(w/128,h/88);c.lineJoin='round';c.lineCap='round';
 const ink='#18373d',base=d.color,light='#ecf0d9';
 const fin=c.createLinearGradient(0,5,0,79);fin.addColorStop(0,'#465a55');fin.addColorStop(.30,base);fin.addColorStop(.54,'#52716b');fin.addColorStop(.78,base);fin.addColorStop(1,'#dbe1ca');
 const fill=c.createLinearGradient(0,16,0,70);fill.addColorStop(0,'#314f4e');fill.addColorStop(.32,base);fill.addColorStop(.7,base);fill.addColorStop(1,light);
 if(form==='ray'){
  const wing=variation?((variation>>>4)%17-8):0,wide=variation?((variation>>>14)%11-5):0;c.beginPath();c.moveTo(7,43);c.quadraticCurveTo(35,7+wing,67,21+wide);c.quadraticCurveTo(87,24+wide,106,10+wing);c.quadraticCurveTo(101,39,84,44);c.quadraticCurveTo(100,56,106,78-wing);c.quadraticCurveTo(81,65,68,68-wide);c.quadraticCurveTo(32,82-wing,7,43);c.fillStyle=fill;c.fill();c.strokeStyle=ink;c.lineWidth=2;c.stroke();
  curve(c,[[78,44],[93,45,95,51,128,38]],ink,4);curve(c,[[78,44],[95,44,96,49,125,38]],base,1.4);
  for(let i=0;i<15;i++)ellipse(c,25+(i*17)%52,31+(i*13)%26,1.7,1.4,'#fff6df');ellipse(c,22,35,2.2,2.2,ink);ellipse(c,22,51,2.2,2.2,ink);c.restore();return true
 }
 const ymid=44,head=form==='pike'?5:form==='sturgeon'?3:form==='grouper'?12:8;
 const neck=tail==='eel'?120:99,top=ymid-back,bottom=ymid+belly,hx=head+snout;
 let caudal;
 switch(tail){
 case'fork':caudal=[[91,40],[119,22],[115,38],[107,44],[116,50],[121,66],[91,48]];break;
 case'needle':caudal=[[95,41],[127,21],[114,42],[116,46],[126,62],[95,48]];break;
 case'swallow':caudal=[[91,41],[125,18],[113,43],[125,70],[91,47]];break;
 case'notch':caudal=[[91,40],[118,28],[120,43],[113,44],[120,45],[118,60],[91,48]];break;
 case'rounded':case'round':caudal=[[91,39],[108,32],[118,35],[122,43],[119,54],[108,57],[91,49]];break;
 case'fan':caudal=[[91,39],[120,21],[124,32],[125,55],[119,67],[91,49]];break;
 case'crystal':caudal=[[91,41],[116,14],[120,30],[112,43],[124,52],[115,69],[91,48]];break;
 case'ribbon':caudal=[[91,40],[114,21],[126,9],[121,42],[113,45],[124,58],[128,79],[113,65],[91,48]];break;
 case'shark':caudal=[[91,39],[126,10],[112,41],[116,51],[119,61],[91,49]];break;
 default:caudal=[[88,38],[105,36],[124,44],[109,57],[88,50]];break;
 }
 polygon(c,caudal,fin,ink);
 // Fine caudal rays follow each unique tail outline and taper toward the edge.
 c.save();c.beginPath();caudal.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.clip();
 for(let i=0;i<9;i++){const yy=16+i*6.5;curve(c,[[95,44],[105,44+(yy-44)*.45,116,yy,126,yy]],i%2?'#183e4850':'#f0e8c45c',.8)}
 c.restore();
 const finShape=(pts,color=fin)=>{
  polygon(c,pts,color,ink);
  c.save();c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.clip();
  const rootY=pts[0][1],rootX=(pts[0][0]+pts.at(-1)[0])/2;
  for(const [ex,ey] of pts.slice(1,-1))curve(c,[[rootX,rootY],[ex,ey]],'#e5f1d052',.8);
  c.restore();
 };
 if(dorsal==='sail')finShape([[29,top+7],[36,5],[44,1],[56,5],[66,22],[74,top+6]]);
 if(dorsal==='spines'||dorsal==='crown'||dorsal==='crystal'||dorsal==='lamps'){
 const geom=dorsal==='crown'?[5,11,0,11,4,13]:dorsal==='crystal'?[11,3,12,0,13,8]:[18,12,15,15,19,24];
 finShape([[31,top+7],...geom.flatMap((y,i)=>[[33+i*7,Math.max(2,Math.min(top-2,y))],[36+i*7,top+3]]),[80,top+12]]);
 if(dorsal==='lamps')for(let i=0;i<3;i++)ellipse(c,39+i*14,Math.max(5,top-8),3,3,'#f8ff9c');
 }else if(dorsal==='aft')finShape([[62,top+8],[75,top-12],[87,top-10],[82,top+9]]);
 else if(dorsal==='double'){finShape([[30,top+4],[42,top-12],[55,top+4]]);finShape([[61,top+9],[71,top-5],[85,top+13]])}
 else if(dorsal==='long')finShape([[24,top+10],[40,top-6],[73,top-7],[91,top+14]]);
 else {finShape([[32,top+5],[45,Math.max(3,top-12)],[59,top+4]]);if(dorsal==='adipose')finShape([[75,top+8],[80,top+1],[87,top+12]])}
 finShape([[43,bottom-7],[56,bottom+Math.min(8,79-bottom)],[66,bottom-4]]);
 finShape([[74,bottom-8],[87,bottom+Math.min(5,78-bottom)],[93,bottom-10]]);
 // Body path, varying snout, shoulders and body depth.
 const body=()=>{
 c.beginPath();c.moveTo(hx,ymid);
 if(form==='eel'){c.bezierCurveTo(18,28-back,41,40-back,56,36);c.bezierCurveTo(69,46,85,53,105,35);c.quadraticCurveTo(127,28,124,44);c.bezierCurveTo(107,51+belly,81,52+belly,60,54);c.bezierCurveTo(43,45,19,38+belly,hx,ymid);c.closePath();return}
 if(form==='pike'){c.lineTo(2,40);c.lineTo(22,40);c.bezierCurveTo(35,27,60,top+1,76,top+3)}
 else if(form==='sturgeon'){c.lineTo(1,49);c.quadraticCurveTo(19,top+7,30,top+2);c.bezierCurveTo(51,top,65,top+4,72,top+7)}
 else if(form==='minnow'){c.quadraticCurveTo(14,top+1,33,top);c.quadraticCurveTo(53,top,72,top+7)}
 else if(form==='silver'){c.bezierCurveTo(8,top+3,45,top-3,72,top+3)}
 else if(form==='sprat'){c.bezierCurveTo(20,top+3,33,top-2,57,top+6)}
 else if(form==='grouper'){c.quadraticCurveTo(8,top+4,34,top);c.quadraticCurveTo(69,top-3,78,top+14)}
 else c.bezierCurveTo(19,top+back*.18,form==='bream'?31:45,top,57,top+2);
 c.bezierCurveTo(78,top+3,84,34,neck,39);
 c.quadraticCurveTo(105,44,neck,49);
 c.bezierCurveTo(80,bottom-2,65,bottom,49,bottom);
 c.bezierCurveTo(28,bottom,15,ymid+belly*.55,hx,ymid);c.closePath()
 };
 body();c.fillStyle=fill;c.fill();c.strokeStyle=ink;c.lineWidth=2.1;c.stroke();
 c.save();body();c.clip();
 // Broken pearlescent ridges give the specimen texture even at normal inventory size.
 for(let row=0;row<5;row++)for(let i=0;i<11;i++){
  const px=25+i*7+(row%2)*3,py=top+6+row*Math.max(3,(back+belly-6)/5);
  curve(c,[[px-2,py-2],[px+2,py-2,px+3,py+2,px-2,py+3]],row%2?'#fffbdf28':'#163b4522',.65);
 }
 curve(c,[[hx+5,top+back*.6],[35,top+3,64,top+5,84,36]],'#f8f4cc66',1.3);
 curve(c,[[hx+6,ymid+belly*.32],[42,bottom-2,64,bottom-4,84,49]],'#f7edce77',1.2);
 if(pattern==='bars'||pattern==='rings'){for(let i=0;i<6;i++)polygon(c,[[34+i*10,top-3],[39+i*10,top-3],[49+i*9,bottom+1],[43+i*9,bottom+1]],pattern==='rings'?'#155f65aa':'#33483f88',null)}
 if(['spots','speckles','paleSpots','moss','pearls','glow'].includes(pattern)){
 for(let i=0;i<20;i++)ellipse(c,22+(i*19)%73,top+8+(i*11)%Math.max(10,back+belly-10),pattern==='spots'?2.8:1.8+i%2,1.3+i%2,pattern==='paleSpots'?'#f4e6c1':pattern==='glow'?'#f4ffb9':pattern==='moss'?'#496d3a':'#415e47');}
 if(pattern==='scales'||pattern==='facets'){for(let row=0;row<6;row++)for(let i=0;i<8;i++){const px=24+i*10+(row%2)*4,py=top+4+row*9;if(pattern==='facets')polygon(c,[[px,py-4],[px+6,py],[px,py+5],[px-4,py]],row%2?'#ffffff38':'#594b8766',null);else curve(c,[[px-3,py-3],[px+4,py-2,px+4,py+4,px-3,py+6]],'#7b724d99',.8);}}
 if(pattern==='scutes'){for(let i=0;i<7;i++)polygon(c,[[25+i*10,33],[29+i*10,26],[34+i*10,33],[29+i*10,40]],'#e4edd3',ink,.6)}
 if(pattern==='mirror'||pattern==='lateral'||pattern==='stripe')curve(c,[[15,43],[37,36,67,39,98,43]],pattern==='stripe'?'#314d3f':'#f3f7d5',pattern==='mirror'?5:2);
 if(pattern==='flame'){for(let i=0;i<7;i++)polygon(c,[[17+i*14,32],[25+i*14,40],[19+i*14,49],[29+i*14,42]],'#ffe8a0',null)}
 c.restore();
 if(form==='eel'){ellipse(c,14,38,3.5,3.5,ink);ellipse(c,13,37,1,1,light);c.restore();return true}
 const eye=form==='grouper'||form==='bream'?4.1:3;
 ellipse(c,Math.max(hx+8,17),39,eye+1,eye+1,'#f6dca0');ellipse(c,Math.max(hx+8,17),39,eye,eye,ink);ellipse(c,Math.max(hx+7,16),38,1.1,1.1,'#fff9d6');
 curve(c,[[24,35],[30,41,30,48,25,54]],ink,.9);
 curve(c,[[22,39],[25,44,25,49,23,51]],'#fbf7dd77',.9);
 for(let i=0;i<4;i++)curve(c,[[23+i*.8,46+i*1.2],[24+i*.8,47+i*1.2]],'#243f4266',.8);
 curve(c,[[hx+1,45],[hx+7+(form==='bass'||form==='pike'?7:0),46]],ink,1.5);
 if(form==='carp'||form==='sturgeon'){curve(c,[[hx+5,49],[hx+5,50,hx-3,55,hx-2,57]],ink,1.2);curve(c,[[hx+7,49],[hx+8,52,hx+2,57,hx+5,60]],ink,1.2)}
 const pectoral=c.createLinearGradient(31,48,48,75);pectoral.addColorStop(0,'#cfe0bd');pectoral.addColorStop(.48,base);pectoral.addColorStop(1,'#486c65');
 finShape([[31,48],[43,51],[48,Math.min(78,bottom+7)],[34,55]],pectoral);
 c.restore();return true
}

export function fishingItemIcon(canvas,id){
 const fish=FISH_SPECIES[id],rod=RODS[id],bait=BAITS[id],cooked=FISH_COOKED[id];if(!fish&&!rod&&!bait&&!cooked)return false;
 const c=canvas.getContext('2d');c.clearRect(0,0,24,24);const p=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 if(fish){drawFishSpecimen(c,id,1,4,22,16)}
 else if(rod){const tint=rod.tier===1?'#ac8758':rod.tier===2?'#9ab9b3':'#a7def0';for(let k=0;k<18;k++){p('#513b27',3+k,20-k,2,2);p(tint,4+k,20-k,1,1);if(k%5===0)p('#efd38a',4+k,21-k,2,1)}p('#ccc1ab',20,4,1,13);p('#cfb36c',18,17,4,2);p('#735737',6,16,4,4);p(tint,7,16,2,2)}
 else if(bait){if(bait.tier>=4){p('#3c6773',4,7,6,11);p('#b0e8de',10,8,9,3);p('#d9ba68',13,11,5,4);p('#e3ecdf',19,12,2,6);p('#d3a467',15,18,5,1)}else{p('#51432f',4,8,16,10);p('#b69b61',5,6,14,4);p('#76543a',6,11,3,5);p('#bd9f6b',7,12,11,5);p(bait.tier===1?'#a76559':'#c0ac68',8,11,9,2);p(bait.tier===1?'#dbad89':'#f0d9a4',10,13,7,2);p('#6c5a44',10,12,1,4)}}
 else{p('#50433c',3,12,18,7);p('#b49b76',4,10,16,3);p('#dcbb8b',6,9,12,3);p('#b16d42',7,11,10,2);p('#8cba80',8,10,3,2);p('#d9e1c4',9,5,1,3);p('#d9e1c4',14,4,1,3)}
 return true
}
