const P={black:'#100e19',ink:'#151322',gray:'#4c4657',light:'#857081',sand:'#d7b27d',cream:'#ffe2ad',rust:'#8d4f59',green:'#5b958c',gold:'#f3bc6b',teal:'#6dd3c1'};
const px=(c,color,x,y,w=1,h=1)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
function pattern(c,x,y,t){let n=(x*101+y*97+t*13)%11;return n<0?n+11:n;}
export function tile(c,x,y,t,tx,ty,floor,lit,shown){
 const b=floor===0?['#262431','#312c3c','#423a4a','#1d1b29']:['#28343d','#35434a','#48565a','#1e2b36'],e=floor===0?['#4c4251','#3d3547','#655263']:['#41565a','#32454a','#637c75'];
 if(!shown){px(c,'#0b0a11',x,y,16,16);return;}
 if(t==='#'){
  px(c,b[3],x,y,16,16);for(let i=0;i<3;i++){let yy=y+i*5;px(c,e[0],x,yy,16,4);px(c,e[2],x,yy,16,1);px(c,e[1],x+((i%2)?7:0),yy+1,1,3);px(c,e[1],x+((i%2)?15:8),yy+1,1,3);}
  px(c,'#13111b',x,y+14,16,2);if(pattern(c,tx,ty,1)<3){px(c,'#746174',x+5,y+6,2,1);px(c,'#251e2c',x+6,y+7,1,3);}if(floor&&pattern(c,tx,ty,5)<3){px(c,'#4b796d',x+1,y+10,4,1);px(c,'#42665f',x+2,y+11,2,2);}
 }else{
  px(c,b[0],x,y,16,16);px(c,b[1],x+1,y+1,14,6);px(c,b[1],x+1,y+9,14,6);px(c,b[2],x+1,y+1,14,1);px(c,b[2],x+1,y+9,14,1);
  px(c,b[3],x+7,y+2,1,5);px(c,b[3],x+4,y+10,1,5);
  let n=pattern(c,tx,ty,0);if(n<5){px(c,b[2],x+n+3,y+6,2,1);px(c,b[3],x+n+5,y+7,1,1);}if(n===8){px(c,'#524335',x+9,y+12,3,2);px(c,'#6e5543',x+10,y+10,2,2);}
  if(t==='+'){px(c,'#1b1720',x+2,y+1,12,14);px(c,'#9c7656',x+3,y+1,10,1);px(c,'#665040',x+4,y+2,8,12);for(let i=0;i<4;i++)px(c,'#342a35',x+4+i*2,y+3,1,10);px(c,'#dbc18a',x+10,y+8,2,2);px(c,'#483744',x+3,y+4,10,2);}
  if(t==='D'){px(c,'#100f1a',x+2,y+2,12,12);px(c,'#745867',x+2,y+2,12,1);for(let i=0;i<4;i++)px(c,i%2?'#534353':'#766171',x+3+i,y+4+i*2,10-i*2,1);px(c,'#e5bb73',x+1,y+3,2,2);px(c,'#e5bb73',x+13,y+3,2,2);}
  if(t==='S'){px(c,'#18131e',x+4,y+4,8,8);px(c,'#605566',x+4,y+4,8,1);px(c,'#3f3548',x+4,y+6,8,2);px(c,'#837082',x+5,y+9,6,1);}
 }
 if(!lit){px(c,'rgba(7,5,13,.64)',x,y,16,16);}
}
function shadow(c,x,y){px(c,'rgba(0,0,0,.48)',x+2,y+12,12,3);px(c,'rgba(0,0,0,.35)',x+4,y+11,8,5)}
export function sprite(c,x,y,kind,t=0,choice=null,flip=false){
 c.save();c.translate(x,y);if(flip){c.translate(16,0);c.scale(-1,1);}shadow(c,0,0);
 if(kind==='hero'||kind==='scribe'){
 let a=kind==='hero'?'#586b91':'#85659b',b=kind==='hero'?'#a7a7c4':'#bca0d1',trim=kind==='hero'?'#deba82':'#d9be8d';
 px(c,P.ink,4,1,8,4);px(c,'#46384a',5,1,6,3);px(c,'#cc9d83',5,3,6,4);px(c,'#f0c599',6,3,4,3);px(c,P.ink,9,4,1,1);px(c,'#342c3e',3,7,10,6);px(c,a,4,7,8,6);px(c,b,4,7,7,1);px(c,trim,6,9,5,1);px(c,'#392e38',5,12,2,3);px(c,'#392e38',9,12,2,3);px(c,'#a28b7b',5,14,2,1);px(c,'#a28b7b',9,14,2,1);px(c,a,2,8,3,4);px(c,a,11,8,2,3);px(c,'#cf9a7c',12,11,2,2);
 if(kind==='hero'){px(c,'#9f9eaf',14,4,1,7);px(c,'#d6d4d0',14,4,1,5);px(c,'#ab8659',12,11,4,1);px(c,'#4f343d',14,12,1,2);px(c,choice==='vow'?'#e3b5ff':'#fec974',1,9,2,3);}
 else {px(c,'#bc976a',1,8,4,5);px(c,'#d2b788',2,9,2,3);px(c,'#53374c',1,10,1,3);}
 }else if(kind==='rat'){
 px(c,'#1e1822',3,7,11,6);px(c,'#735264',4,7,9,5);px(c,'#a87982',8,6,4,3);px(c,'#b98e8b',12,8,3,2);px(c,'#d2ac96',12,8,1,1);px(c,'#fb637b',10,8,1,1);px(c,'#946074',2,9,3,1);px(c,'#a37482',0,6,1,4);px(c,'#463140',6,12,2,2);px(c,'#463140',10,12,2,2);
 }else if(kind==='guard'||kind==='boss'){
 let boss=kind==='boss',a=boss?'#855a68':'#6a7881',b=boss?'#ba8895':'#a3a2a9';px(c,P.ink,4,1,8,6);px(c,a,5,1,6,5);px(c,b,5,1,6,1);px(c,'#221c29',5,4,6,2);px(c,boss?'#ffb073':'#ef637d',6,4,4,1);px(c,'#251d28',3,6,10,7);px(c,a,4,6,8,6);px(c,b,4,6,8,1);px(c,'#7d6558',5,10,6,1);px(c,a,2,7,3,5);px(c,a,12,7,3,4);px(c,'#2a2531',4,12,3,3);px(c,'#2a2531',9,12,3,3);px(c,b,1,8,1,6);px(c,'#8b5c45',0,10,3,1);if(boss){px(c,'#d7ac70',2,1,1,4);px(c,'#d7ac70',13,1,1,4);px(c,'#d7ac70',3,0,10,2);px(c,'#c99a65',13,5,3,5);px(c,'#f1d48e',14,4,1,1);}
 }else if(kind==='wisp'||kind==='bell'){
 let a=kind==='bell'?'#ddbe84':'#6dbab0';px(c,'rgba(77,177,160,.18)',3,2,10,12);px(c,'#30565e',4,3,8,10);px(c,a,5,3,6,7);px(c,'#bfdfcd',6,3,4,4);px(c,'#273f49',6,6,1,1);px(c,'#273f49',9,6,1,1);px(c,a,5,10,2,3);px(c,a,8,10,2,4);px(c,a,11,9,1,3);
 }else if(kind==='chest'){
 px(c,'#221a22',1,5,14,9);px(c,'#8f6349',2,5,12,4);px(c,'#b68a60',3,4,10,2);px(c,'#5f3c38',2,9,12,5);px(c,'#bb9766',2,9,12,1);px(c,'#d3bc83',7,8,3,4);px(c,'#48303b',8,9,1,2);
 }else if(kind==='supply'){px(c,'#3f3140',3,5,10,10);px(c,'#726153',4,6,8,8);px(c,'#c3a77b',4,6,8,1);px(c,'#9d876b',5,10,6,1);px(c,'#c3a77b',7,7,2,6);}
 else if(kind==='key'){px(c,'#dcb879',4,3,6,4);px(c,'#2b2337',6,4,2,2);px(c,'#edcb8e',6,7,2,6);px(c,'#edcb8e',7,10,4,2);px(c,'#edcb8e',7,13,3,1);}
 c.restore();
}
export function itemArt(c,icon,color){c.clearRect(0,0,16,16);if(icon==='sword'){px(c,color,11,1,2,11);px(c,'#edddd1',13,1,1,8);px(c,'#937159',7,10,9,2);px(c,'#5a4050',11,12,2,3);}else if(icon==='potion'){px(c,'#d0c7aa',6,2,4,3);px(c,'#755460',5,5,6,2);px(c,'#302539',4,7,8,8);px(c,color,5,8,6,6);px(c,'#f4cee1',6,9,1,3);}else if(icon==='coat'){px(c,'#272131',3,2,10,13);px(c,color,4,4,8,8);px(c,color,2,5,3,5);px(c,color,11,5,3,5);px(c,'#e1c4a0',7,6,2,5);}else if(icon==='bread'){px(c,color,2,5,12,7);px(c,'#975b42',3,11,10,2);px(c,'#f3d39c',5,5,1,3);px(c,'#f3d39c',10,6,1,3);}else if(icon==='key')sprite(c,0,0,'key');else if(icon==='book'){px(c,color,3,3,10,11);px(c,'#172733',4,4,2,9);px(c,'#f2d1a5',7,5,4,1);px(c,'#f2d1a5',7,8,3,1);}else{px(c,'#ac8c65',4,4,8,11);px(c,'#3b2c41',5,5,6,8);px(c,color,6,6,4,6);px(c,'#e7cc8d',6,2,4,2);}}
export function portrait(c,kind='hero'){
 px(c,'#211c30',0,0,32,32);px(c,'#3f3450',2,2,28,28);px(c,'#2e283e',4,4,24,24);c.save();c.scale(2,2);sprite(c,0,0,kind,0);c.restore();px(c,'#e3ae77',0,0,6,1);px(c,'#e3ae77',0,0,1,6);px(c,'#e3ae77',26,31,6,1);px(c,'#e3ae77',31,26,1,6);
}
export function storyArt(c,kind){
 const W=160,H=64;px(c,'#171322',0,0,W,H);for(let y=0;y<H;y++){px(c,y<24?'#211c33':y<43?'#29233b':'#30283f',0,y,W,1);}
 // Painted pixel silhouette of abandoned Meridian and a bell in its vault.
 for(let i=0;i<11;i++){let x=i*17-7,h=10+(i*31)%28;px(c,'#393044',x,44-h,13,h+18);px(c,'#514059',x,41-h,13,3);px(c,'#252031',x+4,38-h,5,6);if(i%3===0)px(c,'#a67c69',x+5,48-h,2,3);}
 px(c,'#1c1728',0,46,160,18);for(let i=0;i<18;i++)px(c,'#645064',i*9,48+(i%3)*4,6,1);
 if(kind==='intro'||kind==='stair'){px(c,'#765966',59,7,42,45);px(c,'#a48575',63,9,34,3);px(c,'#2d2336',62,12,36,40);px(c,'#b08f70',70,13,20,3);px(c,'#b08f70',67,16,26,19);px(c,'#7e605b',67,32,26,3);px(c,'#d4ad7c',65,35,30,3);px(c,'#d4ad7c',78,37,4,6);px(c,'#574050',40,51,80,2);c.save();c.translate(67,46);sprite(c,0,0,'hero');c.restore();}
 else{c.save();c.translate(71,28);c.scale(2,2);sprite(c,-4,0,kind==='scribe'?'scribe':'bell');c.restore();}
 for(let i=0;i<22;i++){let x=(i*37+9)%160,y=(i*11+7)%44;px(c,i%4?'#806174':'#edb779',x,y,1,1);}
}
