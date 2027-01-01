// Silverwing • Chronicle-only, original courier wyvern-griffin.
// Four articulated walk poses, quiet breathing/feather movement at rest.
// Draws into the existing 48×48 native texture; no acquisition identifier.
export function silverwingSprite(canvas,dir='down',frame=0,moving=false){
 const ctx=canvas.getContext('2d'),f=((Math.floor(frame)%4)+4)%4;
 const bob=moving?[0,-.8,0,.65][f]:[0,-.18,0,.18][f];
 const breathing=[0,.45,.8,.35][f];
 const lift=moving?[0,-1.8,0,1.4][f]:[0,-.45,-.8,-.35][f];
 ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,48,48);ctx.save();
 if(dir==='left'||dir==='down'){ctx.translate(48,0);ctx.scale(-1,1)}
 const outline='#242b3d',shadow='#40556d',deep='#607e92',steel='#89a9b9',silver='#afcbd0',pale='#dae2db',ivory='#f7f0d5',gold='#c69a56',brass='#e4bd75',navy='#30495f',cloth='#476b83',lightCloth='#7898a6',saddle='#744f39',skin='#caa184';
 const shape=(cmd,fill,line=outline,width=.82)=>{ctx.beginPath();for(const a of cmd){const [op,...v]=a;if(op==='M')ctx.moveTo(...v);else if(op==='L')ctx.lineTo(...v);else if(op==='Q')ctx.quadraticCurveTo(...v);else if(op==='C')ctx.bezierCurveTo(...v);else if(op==='Z')ctx.closePath()}if(fill){ctx.fillStyle=fill;ctx.fill()}if(line){ctx.strokeStyle=line;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke()}};
 const P=(pts,col,line=null,w=.75)=>shape([['M',...pts[0]],...pts.slice(1).map(p=>['L',...p]),['Z']],col,line,w);
 const R=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};
 // Fore/hind legs have visible upper joints, bent hocks, tapering talons.
 function leg(x,hipY,offset,far,fore){
  const cycle=[0,1.8,0,-1.65][(f+offset)%4],stride=moving?cycle:0;
  const raised=moving?[0,1.6,0,0][(f+offset)%4]:0;
  const k=x+(fore?.3:-1.65)+(moving?stride*.48:0),foot=x+stride+(fore?.8:-.45);
  const bottom=42-raised;
  const col=far?deep:steel,topCol=far?shadow:silver;
  shape([['M',x-2.7,hipY],['Q',x-4.0,hipY+4,k-1.2,hipY+7],['L',k-.2,36-raised*.35],['L',foot-.9,bottom-1.05],['Q',foot-3,bottom+.1,foot-1,bottom+.55],['L',foot+3,bottom+.4],['Q',foot+4,bottom-.1,foot+1.5,bottom-2],['L',k+1.6,35-raised*.2],['Q',x+2.4,hipY+5,x+2.9,hipY],['Z']],col,outline,.75);
  shape([['M',x-.7,hipY+1],['Q',x-1.7,hipY+5,k+.1,hipY+7],['L',foot,bottom-1.5]],null,topCol,.85);
  R(Math.round(foot-.65),Math.round(bottom-.8),2,.85,brass);
  if(!far)R(Math.round(foot+1.6),Math.round(bottom-.4),.7,.7,ivory);
 }
 // Far-side wing: a shoulder and a row of distinct pointed flight feathers.
 ctx.save();ctx.translate(0,bob+lift*.52);
 shape([['M',23,23],['Q',14,13,11,9],['Q',8,7,7,12],['L',8,18],['Q',4,16,3,18],['L',8,23],['Q',4,22,4,25],['L',12,28],['L',22,26],['Z']],deep,outline,.9);
 shape([['M',20,24],['Q',11,14,10,11],['Q',9,14,11,21],['L',7,19],['L',11,24],['L',8,24],['Q',16,28,20,24],['Z']],silver,shadow,.45);
 ctx.restore();
 leg(14.1,28.2,2,true,false);leg(33.3,27.6,0,true,true);
 ctx.save();ctx.translate(0,bob);
 // Tapered, curling feathered tail; avoid a blunt rectangle.
 const tailSwing=moving?[0,-1.2,0,1.1][f]:[0,-.4,-.7,-.25][f];
 shape([['M',13,26],['Q',6,25,4,20+tailSwing],['Q',3,17+tailSwing,1.7,19+tailSwing],['Q',1,22+tailSwing,4,25+tailSwing],['L',2.1,25.7+tailSwing],['Q',6,29+tailSwing,12,29],['L',17,26],['Z']],steel,outline,.8);
 shape([['M',3,21+tailSwing],['Q',7,26+tailSwing,13,26],['Q',7,29+tailSwing,4.5,26+tailSwing],['Z']],pale,null);
 // Round croup, long barrel, strong chest, tucked belly.
 shape([['M',10.6,23],['C',12,18.7,17.4,18,23,19.2],['Q',28,18,34.8,21.8],['Q',39.1,24.5,36.3,29.6],['Q',33.7,33,29.8,32.6],['Q',25.8,35.6,20.8,34.5],['Q',15.5,35,12.3,31.7],['Q',9,28,10.6,23],['Z']],steel,outline,1);
 shape([['M',11.7,23],['Q',15.6,19.6,23.6,20.1],['Q',30.5,18.8,35.3,23],['Q',34.4,27.7,27.5,28.5],['Q',21,30,15,27.6],['Q',12.1,27,11.7,23],['Z']],silver,null);
 shape([['M',14.1,29.5],['Q',23.2,33.8,31.8,30.7],['Q',28.3,34.1,22.3,34.5],['Q',17.8,34.6,14.1,29.5],['Z']],deep,null);
 // Proud arched neck and eagle-drake head; eyes and beak are deliberately legible.
 const nh=breathing*.18;
 shape([['M',30.6,29.5],['Q',29,24.4,31,20],['Q',33.4,16.3,33.2,12.9+nh],['Q',33.2,8.5+nh,36.8,6.2+nh],['Q',39.9,4.5+nh,43.5,8.8+nh],['Q',45.2,12.8+nh,42.1,16.3+nh],['Q',39.3,16.8+nh,38.3,15.4+nh],['Q',37.2,20.9,37.5,25.8],['Q',35.3,31.3,30.6,29.5],['Z']],pale,outline,.95);
 shape([['M',34.4,13.5+nh],['Q',36.1,16,38.4,16.9+nh],['Q',35.3,20.3,36.9,25.1],['Q',34.7,29.7,32.5,27.9],['Q',31.7,23.6,33.5,20.1],['Z']],silver,null);
 shape([['M',34.5,9.8+nh],['Q',34,6.5+nh,35.7,2.9+nh],['Q',38.3,4.2+nh,38.8,6.9+nh],['Q',40.1,5.4+nh,42.6,4.4+nh],['L',42.1,8.5+nh],['Z']],ivory,outline,.65);
 shape([['M',39.2,9.2+nh],['Q',42.3,7.9+nh,43.3,10.7+nh],['L',43.6,12+nh],['L',40.1,12.7+nh],['Z']],ivory,null);
 P([[41.5,12.2+nh],[47.1,12.8+nh],[45.9,16.6+nh],[43.2,14.9+nh],[41,15.3+nh]],gold,outline,.72);
 P([[42.3,12.65+nh],[46.4,13+nh],[44.7,13.7+nh],[42.4,13.6+nh]],brass,null);
 R(39.5,10.7+nh,2.05,1.95,outline);R(40,10.7+nh,1,1,'#a2ecdc');R(40.9,10.65+nh,.6,.7,ivory);
 // Fine breast feather chevrons and the chest harness.
 P([[34.1,20],[36.2,21.3],[35,23],[34.3,22]],ivory);
 P([[33,24],[35.7,25],[34,26.8]],steel);
 shape([['M',31.9,20],['Q',34.6,22.2,37.5,20.9]],null,saddle,1.65);R(34.9,21.6,1.7,1.8,brass);
 // Blanket, saddle, small golden buckle.
 shape([['M',17.1,19.3],['Q',23.4,17.6,29.1,19.2],['L',29.7,25.8],['L',23.4,29.5],['L',17.3,26.7],['Z']],navy,outline,.9);
 shape([['M',18,20],['L',28,20],['L',28.8,25.3],['L',23.4,27.9],['L',18.7,26]],null,brass,.65);
 shape([['M',18.6,18.2],['Q',22.3,16.2,27.5,18.5],['L',27.9,21],['Q',23.4,22,18.2,20.9],['Z']],saddle,outline,.7);R(25,23,1.8,1.8,brass);
 // Near wing shoulder stays rounded; separate overlapping long curved flight feathers.
 ctx.save();ctx.translate(0,lift*.62);
 shape([['M',17.3,22.1],['Q',12.3,16.7,9.4,14.8],['Q',8,13.9,8.1,16.7],['Q',7.8,19.1,9.6,21],['Q',5,19.9,3.8,21.6],['Q',5.4,24.9,9.4,25.6],['L',5.5,26.8],['Q',8,29.8,13.5,29.1],['L',11.1,31.1],['Q',14.9,32.3,19.2,28.3],['Q',22,24.2,19.7,22.8],['Z']],shadow,outline,.84);
 const feather=(x1,y1,x2,y2,col)=>shape([['M',x1,y1],['Q',x2+2,y2-2,x2,y2],['Q',x2+1.8,y2+1.5,x1+1.6,y1+1.7],['Q',x1+2,y1+.6,x1,y1],['Z']],col,deep,.38);
 feather(16,22.2,9.8,17.3,pale);feather(16.5,23.2,5.4,22.4,silver);feather(16.9,24.4,7.1,26.9,pale);feather(17.8,25.1,12.1,30.1,silver);
 shape([['M',15.5,21.5],['Q',20.2,20.8,20.4,24.9],['Q',19.1,27.2,16,27.3],['Q',12.2,25.7,12.7,23],['Z']],steel,null);
 P([[14,22.9],[16.5,22.3],[18.5,23.4],[17.8,24.5],[15.6,24.7]],pale);
 P([[14.8,25.6],[17.4,24.7],[17.8,26],[16.6,26.8]],silver);ctx.restore();
 ctx.restore();
 leg(12.9,30+bob,0,false,false);leg(33.9,29+bob,2,false,true);
 // Rider is supported by saddle, bent thighs and boots (not floating above).
 ctx.save();ctx.translate(0,bob);
 shape([['M',23,17],['Q',26,18.6,26.5,21.3],['L',29.3,24.6],['L',28,26.2],['L',25.2,24.3],['L',22.4,20.8],['Z']],navy,outline,.75);
 P([[27.2,24],[30,25.2],[28.8,27],[26.8,26.6]],saddle,outline,.55);R(27.4,25.2,2,1,brass);
 shape([['M',18.6,10.4],['Q',20.1,8.8,23.5,9.5],['Q',26.6,10.2,27.7,14.5],['L',25.8,19.8],['Q',22.6,21.2,18.4,18.6],['L',16.8,15.4],['Z']],cloth,outline,.9);
 shape([['M',19.3,10.7],['Q',23.5,9.9,25.8,12.8],['L',25,17.6],['Q',22.2,15.5,19,17]],null,lightCloth,1);
 // Scarf streams gently in flight and at an idle breeze.
 const flutter=moving?[0,-1,0,.9][f]:[0,-.35,-.65,0][f];
 P([[20,11.1],[16.4,11.5],[12.7,9.2+flutter],[11.3,10.4+flutter],[15.6,13.6],[20.4,13.3]],navy,outline,.6);
 shape([['M',18.1,8.3],['Q',17.8,3.7,20.8,2.3],['Q',24.2,.9,26.4,4.9],['L',25.9,9.2],['Q',23.8,11.6,21.1,10.4],['Z']],navy,outline,.8);
 shape([['M',21.1,4.8],['Q',23.7,3.6,25.5,6],['L',25.1,8.7],['Q',23.6,10,21.5,9],['Z']],skin,null);
 P([[19.1,4.2],[21,2.5],[24.1,3.1],[25.6,4.6],[21,5.3]],lightCloth);R(24.1,6.1,.9,1,outline);
 shape([['M',25.2,12],['Q',27.3,11.4,28.8,14.9],['L',32,17.3],['L',31.7,19.2],['Q',28.7,18.8,26.1,16.5],['Z']],cloth,outline,.65);
 R(31.1,17.6,1.7,1.7,skin);
 shape([['M',32,18.1],['Q',35.6,17.6,39.9,14.7]],null,saddle,.55);
 // Sealed dispatch satchel: keeps the messenger role readable at native scale.
 shape([['M',20.1,14.8],['L',24.4,14.3],['L',25.2,18.3],['L',20.6,19],['Z']],gold,saddle,.6);
 P([[20.7,15.2],[24,14.9],[23.3,16.5],[21.3,16.4]],ivory);R(22,16.6,1,1,'#9a563e');
 ctx.restore();ctx.restore();
}

