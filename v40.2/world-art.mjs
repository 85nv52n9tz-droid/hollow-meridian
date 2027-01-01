import {drawVentureProp2D} from './field-venture-art.mjs';
import {drawDepthProp2D} from './depth-world-art.mjs';
import {drawCampProp2D} from './camp-art.mjs';
import {drawHuntTrace2D} from './living-hunt-art.mjs';
import {drawAsterGround} from './aster-visuals.mjs'
import {paving} from './surface.mjs'
import {T,PALETTES} from './world.mjs';
export const pix=(c,color,x,y,w=1,h=1)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const seed=(x,y,i=0)=>{let n=Math.sin(x*127.1+y*311.7+i*73.13)*43758.5453;return n-Math.floor(n)};
function patch(c,x,y,w,h,a,b,tx,ty,count=18){pix(c,a,x,y,w,h);for(let i=0;i<count;i++)pix(c,b,x+Math.floor(seed(tx,ty,i)*w),y+Math.floor(seed(ty,tx,i+39)*h),1+(i%3===0?1:0),1);}
function grass(c,x,y,tx,ty,time){let p=['#708b5f','#7c9867','#849d6e','#789263'];patch(c,x,y,T,T,p[Math.floor(seed(tx,ty)*4)],'#9caf78',tx,ty,22);for(let i=0;i<4;i++){let xx=x+Math.floor(seed(tx,ty,20+i)*22),yy=y+Math.floor(seed(ty,tx,90+i)*22);pix(c,'#526f57',xx,yy,2,1);pix(c,'#a9b77a',xx+1,yy-1);}
if(seed(tx,ty,10)>.91){pix(c,'#d6c784',x+7,y+13,2,2);pix(c,'#f0de8e',x+8,y+12,1,1);pix(c,'#567e58',x+8,y+15,1,3);}}
function cobble(c,x,y,tx,ty,floor='#9a8b75'){if(paving(c,floor==='#9a8b75'?'cobble':'mossy-paving',x,y,T,T))return;pix(c,'#807565',x,y,T,T);let gr=['#a99a83','#b7a68b','#9e8d79','#c0b196','#978976'];for(let j=0;j<3;j++)for(let i=-1;i<3;i++){let xx=x+i*8+(j===1?4:0),yy=y+j*8,w=Math.min(x+24,xx+8)-Math.max(x,xx),start=Math.max(x,xx);if(w<=0)continue;let t=gr[Math.floor(seed(tx*3+i,ty*3+j)*5)];pix(c,t,start,yy+1,w-1,7);pix(c,'#c5b89d',start,yy+1,w-2,1);pix(c,'#71685e',start,yy+7,w-1,1);}}
function woodFloor(c,x,y,tx,ty,theme){let shades=theme==='archive'?['#786353','#826d59','#8f745a']:['#a77f57','#b18a5f','#99734f','#bf9868'];for(let j=0;j<3;j++){let k=Math.floor(seed(tx,ty,j)*shades.length);pix(c,shades[k],x,y+j*8,T,7);pix(c,'#6f5947',x,y+j*8+7,T,1);pix(c,'#d1a975',x,y+j*8,T,1);let xx=(Math.floor(seed(tx,ty,j+30)*3)*8+8)%24;pix(c,'#775e4b',x+xx,y+j*8+1,1,6);pix(c,'#8b694d',x+3,y+j*8+4,5,1);}}
function water(c,x,y,tx,ty,t){let base=['#416e82','#4b8091','#548e9c'];pix(c,base[Math.floor(seed(tx,ty)*3)],x,y,T,T);for(let i=0;i<5;i++){let yy=(i*6+Math.floor(t*2)+ty*7)%24,xx=(tx*9+i*5+Math.floor(t))%19;pix(c,i%3?'#82b2bc':'#b3d1cd',x+xx,y+yy,4+(i%3)*2,1);}}
export function terrain(c,m,time){
 if(m.watercraftOnly){for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)water(c,x*T,y*T,x,y,time);return;}
 if(drawAsterGround(c,m,T))return;
 for(let ty=0;ty<m.h;ty++)for(let tx=0;tx<m.w;tx++){let x=tx*T,y=ty*T;
 if(m.theme==='town'){
 let road=m.region==='riverlands'?((ty>=9&&ty<=15)||(tx>=17&&tx<=19&&ty>=7&&ty<=23)||(ty>=15&&ty<=18&&tx>=11&&tx<=24)):Array.isArray(m.roads)?m.roads.some(r=>tx>=r.x&&ty>=r.y&&tx<r.x+r.w&&ty<r.y+r.h):(ty>=9&&ty<=16&&tx>=1&&tx<=34)||(tx>=14&&tx<=19)||(ty===22&&tx>=2&&tx<=30)||(tx>=24&&tx<=27&&ty>=8&&ty<=10)||(tx>=5&&tx<=7&&ty>=8&&ty<=10);
 if(m.venuePaths?.some(r=>tx>=r.x&&ty>=r.y&&tx<r.x+r.w&&ty<r.y+r.h))road=true;
 if(m.region==='riverlands'&&road&&(ty===12||ty===13||tx===18)){
 woodFloor(c,x,y,tx,ty,'archive')
 pix(c,'#433836',x,y,1,T);pix(c,'#f8ce78',x+2,y+3,2,2)
 }else if(road){
 cobble(c,x,y,tx,ty)
 for(let i=0;i<7;i++){
 const xx=x+Math.floor(seed(tx,ty,i)*20),yy=y+Math.floor(seed(ty,tx,i+8)*22)
 pix(c,i%2?'#55334140':'#fff1af4d',xx,yy,3,1)
 }
 if(!m.region&&!m.roads&&(ty===10||ty===15)&&tx%3!==0){
 pix(c,'#765654',x,y+8,24,4);pix(c,'#d6a565',x,y+9,24,2)
 for(let j of [0,8,16])pix(c,'#754937',x+j,y+8,1,4)
 }
 if(seed(tx,ty,12)>.81)for(let i=0;i<4;i++){
 const a=x+Math.floor(seed(tx,i,ty)*19),b=y+Math.floor(seed(i,ty,tx)*20)
 pix(c,'#714238',a,b,4,2);pix(c,'#edb540',a+1,b-1,3,2)
 }
 }else grass(c,x,y,tx,ty,time);
 if(!m.region&&!m.roads&&(ty===9||ty===16)&&tx>1&&tx<34&&!(tx>=14&&tx<=19)){pix(c,'#796e5d',x, y+(ty===9?0:23),24,2);}
 }else if(m.theme==='trail'){
 if(ty>=6&&ty<=8&&!(tx>=8&&tx<=10)){water(c,x,y,tx,ty,time);if(ty===6)pix(c,'#5a8a88',x,y,24,2);if(ty===8)pix(c,'#96b6a0',x,y+22,24,2);}
 else if(ty>=6&&ty<=8){woodFloor(c,x,y,tx,ty,'inn');pix(c,'#584b44',x,y,2,24);pix(c,'#584b44',x+22,y,2,24);pix(c,'#d8b075',x+2,y,1,24);}
 else if((tx>=8&&tx<=10)||(ty===11&&tx>=8&&tx<=13))cobble(c,x,y,tx,ty,'#a18e74');
 else if(m.region==='riverlands'&&ty>=10&&ty<=15&&tx>=9&&tx<24)cobble(c,x,y,tx,ty)
 else grass(c,x,y,tx,ty,time);
 }else if(m.region==='underworks'){
 pix(c,'#233346',x,y,T,T)
 pix(c,seed(tx,ty)<.5?'#526075':'#485e6f',x+1,y+1,T-2,T-2)
 pix(c,'#748395',x+1,y+1,T-2,1)
 for(let i of [2,19])for(let j of [2,19])pix(c,'#a19775',x+i,y+j,2,2)
 if(tx===Math.floor(m.w/2)){pix(c,'#3a3034',x+8,y,8,T);pix(c,'#b67549',x+9,y,5,T);pix(c,'#f4bb64',x+10,y,1,T)}
 }else woodFloor(c,x,y,tx,ty,m.theme);
 }
}
function shadow(c,x,y,w,h){pix(c,'rgba(32,33,44,.24)',x+3,y+h-2,w,5);pix(c,'rgba(32,33,44,.14)',x+6,y+h+3,w-2,3)}
function brick(c,x,y,w,h,colors=['#d1b58f','#aa8d71','#e4caa0']){pix(c,colors[0],x,y,w,h);for(let row=0;row<h;row+=6){
 pix(c,colors[1],x,y+row,w,1);pix(c,colors[2],x,y+row+1,w,1);
 for(let col=(row%12?5:0);col<w;col+=10)pix(c,colors[1],x+col,y+row+2,1,4);
}}
function frame(c,x,y,w=12,h=18,lit=true){pix(c,'#614f4b',x-1,y-1,w+2,h+2);pix(c,'#d0a57c',x,y,w,h);pix(c,'#345263',x+2,y+2,w-4,h-4);if(lit){pix(c,'#dfc870',x+3,y+3,w-6,h-6);pix(c,'#f9df97',x+4,y+4,w-8,h-8);}else{pix(c,'#789ca8',x+3,y+3,w-6,h-6);pix(c,'#c4dadd',x+3,y+3,w-7,1);}
 pix(c,'#80694d',x+w/2-1,y+2,2,h-4);pix(c,'#80694d',x+2,y+h/2-1,w-4,2);pix(c,'#c5a47b',x-2,y+h,w+4,2);}
function woodBox(c,x,y,w,h,a='#876349',b='#bc956f'){pix(c,'#4b3e3c',x,y,w,h);pix(c,a,x+1,y+1,w-2,h-2);pix(c,b,x+2,y+2,w-4,2);for(let i=4;i<w-2;i+=7)pix(c,'#6a503e',x+i,y+4,1,h-6);}
function roof(c,x,y,w,h,variant){let p=variant==='archive'?['#4c687a','#64899a','#365364','#84a0a8']:variant==='bakery'?['#b27551','#d29968','#845039','#e9b580']:['#9b5149','#c16e56','#633f44','#df9270'];p[2]=variant==='inn'?'#633f44':p[2];
 pix(c,p[2],x-4,y+4,w+8,h);pix(c,p[0],x-2,y,w+4,h);for(let j=0;j<h;j+=6){let off=(j/6%2)*5;pix(c,p[1],x-2,y+j,w+4,2);for(let i=-2+off;i<w+1;i+=10){let col=x+i;pix(c,p[2],col,y+j+2,1,4);pix(c,p[3],col+1,y+j+1,5,1);}}
 pix(c,p[3],x-3,y,w+6,2);pix(c,p[2],x-4,y+h-2,w+8,5);pix(c,p[1],x-2,y+h-3,w+4,1);
}
function house(c,r,time){let x=r.x*T,y=r.y*T,w=r.w*T,h=r.h*T,top=Math.round(h*.59),color=r.variant==='archive'?['#b8b1a1','#8f8c83','#dfd9c3']:['#d7bb8f','#af8f70','#ebd1a6'];
 shadow(c,x,y,w,h);brick(c,x,y+top,w,h-top,color);pix(c,'#5a4d4a',x,y+top,w,2);pix(c,'#5d5752',x,y+h-5,w,5);pix(c,'#e2c6a1',x+1,y+h-7,w-2,2);
 roof(c,x,y,w,top,r.variant);pix(c,'#57404a',x+3,y+2,4,top-3);pix(c,'#c39173',x+w-25,y-12,13,25);brick(c,x+w-25,y-12,13,25,['#bb8d73','#925e56','#d2ac88']);pix(c,'#684f47',x+w-27,y-13,17,3);
 for(let i=0;i<3;i++){let yy=y-16-i*4-((time*4+i)%4),xx=x+w-21+i*3;pix(c,'rgba(221,213,183,.34)',xx,yy,5+i*2,2);}
 // symmetrical roof dormers are original and produce readable door alignments
 for(let i=0;i<Math.floor(w/45);i++){let xx=x+21+i*45;pix(c,'#3c3545',xx-3,y+18,18,16);pix(c,color[0],xx-1,y+21,14,12);frame(c,xx+1,y+22,10,9,false);pix(c,r.variant==='archive'?'#405f74':'#ae6755',xx-4,y+17,20,3);}
 const dx=r.doorX*T+1;pix(c,'#654f42',dx-4,y+h-33,30,34);pix(c,'#c19b73',dx-3,y+h-32,28,2);pix(c,'#594434',dx,y+h-27,22,26);pix(c,'#977248',dx+2,y+h-25,18,23);for(let i=4;i<18;i+=5)pix(c,'#694e39',dx+i,y+h-25,1,23);pix(c,'#e8c475',dx+16,y+h-12,2,3);pix(c,'#a18d70',dx-5,y+h-2,32,3);pix(c,'#c4b199',dx-5,y+h+1,32,3);
 let winY=y+h-35;for(let i=0;i<Math.floor(w/38);i++){let xx=x+9+i*38;if(Math.abs(xx-dx)<31)continue;frame(c,xx,winY,15,22,true);pix(c,'#715849',xx-2,winY-2,19,2);}
 let signLabel=r.venueID?r.name:(r.variant==='archive'?'ARCHIVE':r.variant==='inn'?'LANTERN INN':'BAKERY'),signW=r.venueID?Math.min(w-4,Math.max(62,signLabel.length*5+8)):62,signX=r.venueID?Math.max(x+2,Math.min(x+w-signW-2,dx+11-signW/2)):dx-20;woodBox(c,signX,y+h-51,signW,13,'#594435','#ac885d');c.font='bold 7px monospace';c.textAlign='center';c.fillStyle='#f3d89e';c.fillText(signLabel,signX+signW/2,y+h-42,signW-4);
 if(r.variant==='inn'||r.variant==='bakery'){pix(c,'#59473b',x+8,y+h-5,24,7);pix(c,'#ba8d54',x+9,y+h-4,22,4);for(let i=0;i<6;i++){pix(c,'#4b7858',x+10+i*3,y+h-8,3,3);pix(c,'#cf8565',x+11+i*3,y+h-10,2,2);}}
}
function wall(c,r,m){let x=r.x*T,y=r.y*T,w=r.w*T,h=r.h*T;
 if(r.kind==='water')return;
 if(r.kind==='hedge'){for(let i=x;i<x+w;i+=12)for(let j=y;j<y+h;j+=13){pix(c,'#355c4d',i,j,14,14);pix(c,'#547c55',i+1,j+1,12,10);pix(c,'#78a168',i+2,j+1,9,4);pix(c,'#9db176',i+3,j+2,3,2);}return;}
 brick(c,x,y,w,h,m.theme==='archive'?['#b2a6a0','#8b7e78','#d5c5b3']:['#d0ac82','#ab8869','#edd0a0']);pix(c,'#4f3e3b',x,y+h-3,w,3);pix(c,'#f0cf9b',x,y,w,2);
}
function tree(c,x,y,w=44,h=48,n=0){pix(c,'rgba(43,54,49,.26)',x+9,y+h-3,w-6,8);pix(c,'#5f493d',x+w/2-3,y+h-22,6,23);pix(c,'#8e684b',x+w/2-2,y+h-21,2,18);
 for(let k=0;k<9;k++){let xx=x+Math.floor(seed(n,k,1)*(w-18)),yy=y+Math.floor(seed(n,k,2)*24),ww=14+Math.floor(seed(n,k,3)*11),hh=13+Math.floor(seed(n,k,4)*12);pix(c,'#3d6249',xx,yy+4,ww,hh);pix(c,'#527b52',xx+2,yy+1,ww-3,hh);pix(c,'#72985d',xx+3,yy+1,ww-7,6);pix(c,'#a1af6b',xx+4,yy+2,ww-11,2);}
}
export function object(c,r,m,time){
 if(drawVentureProp2D(c,r,T))return;
 if(drawDepthProp2D(c,r,T))return;if(drawCampProp2D(c,r,T))return;if(r.kind==='huntTrace'){drawHuntTrace2D(c,r,T);return;}
 let x=r.x*T,y=r.y*T,w=r.w*T,h=r.h*T,k=r.kind;
 if(k==='house'){house(c,r,time);return;}
 if(k==='trees'){for(let i=0;i<r.w;i++)for(let j=0;j<r.h;j++)if((i+j)%2===0)tree(c,x+i*T-5,y+j*T-8,36,42,r.x*17+r.y*9+i*3+j);return;}
 if(k==='rug'){pix(c,'#77535c',x+2,y+2,w-4,h-4);pix(c,'#c89379',x+4,y+4,w-8,h-8);pix(c,'#966774',x+6,y+6,w-12,h-12);for(let i=7;i<w-4;i+=7){pix(c,'#e1b489',x+i,y+5,2,2);pix(c,'#e1b489',x+i,y+h-7,2,2);}pix(c,'#6e4b66',x+w/2-10,y+h/2-8,20,16);pix(c,'#e0b683',x+w/2-6,y+h/2-4,12,8);return;}
 if(k==='bed'){shadow(c,x,y,w,h);woodBox(c,x+3,y+2,w-6,h-3,'#6f5241','#a67a59');pix(c,'#8e795f',x+6,y+7,w-12,h-11);pix(c,'#f5e0bf',x+6,y+8,w-12,18);pix(c,'#c1b3a7',x+6,y+24,w-12,3);pix(c,'#7b789f',x+6,y+27,w-12,h-32);pix(c,'#a5a7c9',x+7,y+28,w-14,4);for(let j=34;j<h-7;j+=6)pix(c,'#68698e',x+7,y+j,w-14,1);pix(c,'#d0a17a',x+3,y+h-6,w-6,5);return;}
 if(k==='window'){frame(c,x+4,y+1,w-8,h-3,false);pix(c,'rgba(255,222,134,.22)',x-2,y+h,w+18,30);pix(c,'rgba(255,218,130,.15)',x+5,y+h+30,w+18,16);return;}
 if(k==='wardrobe'||k==='shelf'){shadow(c,x,y,w,h);woodBox(c,x+2,y+1,w-4,h-4,'#7c5942','#b79062');if(k==='shelf'){for(let j=6;j<h-4;j+=10){pix(c,'#3e3235',x+5,y+j,w-10,7);for(let i=7;i<w-6;i+=4){let p=['#be9a67','#74908f','#94616c','#718271','#c2a9a0'];pix(c,p[Math.floor(seed(r.x+i,r.y+j)*5)],x+i,y+j+1,3,5);}pix(c,'#b69066',x+3,y+j+7,w-6,2);}}else{pix(c,'#67503f',x+w/2,y+5,2,h-10);pix(c,'#e0b379',x+w/2-6,y+h/2,2,3);pix(c,'#e0b379',x+w/2+5,y+h/2,2,3);}return;}
 if(k==='counter'||k==='desk'||k==='table'){shadow(c,x,y,w,h);woodBox(c,x+1,y+3,w-2,h-5,'#94694a','#c99865');pix(c,'#cba170',x+2,y+3,w-4,3);for(let i=8;i<w-6;i+=18){if(k==='desk'){pix(c,'#dfd2ae',x+i,y+7,10,7);pix(c,'#8a7867',x+i+2,y+9,6,1);pix(c,'#8a7867',x+i+2,y+11,4,1);}else if(k==='table'){pix(c,'#e7d9b6',x+i,y+9,9,8);pix(c,'#ab7347',x+i+2,y+11,5,4);pix(c,'#6e695b',x+i+13,y+11,2,6);}else{pix(c,'#d6af77',x+i,y+8,6,8);pix(c,'#9b6d4b',x+i+1,y+8,4,2);}}return;}
 if(k==='stool'||k==='barrel'){for(let i=0;i<r.w;i++){let xx=x+i*T+5;pix(c,'#5c473a',xx,y+4,14,17);pix(c,'#98704a',xx+2,y+5,10,14);pix(c,'#bf9866',xx+2,y+5,10,3);pix(c,'#514c48',xx,y+10,14,2);pix(c,'#514c48',xx,y+16,14,2);}return;}
 if(k==='plant'){pix(c,'#614b40',x+8,y+14,10,9);pix(c,'#a16a4f',x+7,y+14,12,3);for(let i=0;i<7;i++){let xx=x+10+Math.round(Math.sin(i*2)*6),yy=y+10-Math.floor(seed(r.x,r.y,i)*9);pix(c,'#4d785a',xx,yy,5,7);pix(c,'#93a56c',xx,yy,4,2);}return;}
 if(k==='fireplace'||k==='oven'){brick(c,x+2,y+2,w-4,h-4,['#a18a75','#7b685b','#c0aa8b']);pix(c,'#413138',x+5,y+h/3,w-10,h*.6);for(let i=0;i<6;i++){let xx=x+6+i*(w-13)/6,dy=Math.round(Math.sin(time*4+i)*4);pix(c,'#bd6444',xx,y+h-13-dy,4,10+dy);pix(c,'#f5b467',xx+1,y+h-12,2,8);}return;}
 if(k==='flowers'||k==='garden'){if(k==='garden'){pix(c,'#765b46',x,y,w,h);pix(c,'#b0a079',x+1,y+1,w-2,2);}for(let i=0;i<r.w*9;i++){let xx=x+3+Math.floor(seed(r.x,r.y,i)*(w-7)),yy=y+4+Math.floor(seed(r.y,r.x,i+40)*(h-8));pix(c,'#3f7156',xx+1,yy+3,1,4);pix(c,['#eed28d','#df9c8f','#b5bcdf','#e7d8ad'][i%4],xx,yy,3,3);pix(c,'#b78b6a',xx+1,yy+1,1,1);}return;}
 if(k==='stall'){shadow(c,x,y,w,h);woodBox(c,x+2,y+10,w-4,h-12);for(let i=0;i<w-4;i+=9){pix(c,r.variant==='green'?(i%18?'#b1be8b':'#6e9076'):(i%18?'#e1c198':'#b9695d'),x+i+2,y+1,9,18);pix(c,'#54474a',x+i+2,y+18,9,2);}for(let i=6;i<w-5;i+=11){pix(c,'#ceaf6d',x+i,y+h-11,8,5);pix(c,'#8f6951',x+i+1,y+h-10,2,2);}return;}
 if(k==='lamp'){pix(c,'rgba(250,215,132,.14)',x+1,y+1,22,22);pix(c,'#4b4948',x+11,y+4,3,19);pix(c,'#c28a5d',x+8,y+2,9,9);pix(c,'#ffe0a2',x+10,y+3,5,6);pix(c,'#4b4948',x+7,y+1,11,2);pix(c,'#514747',x+8,y+21,9,2);return;}
 if(k==='fountain'){let cx=x+w/2,cy=y+h/2;pix(c,'#827d74',x+4,y+4,w-8,h-8);pix(c,'#c7c1aa',x+5,y+5,w-10,4);pix(c,'#a19e94',x+8,y+8,w-16,h-16);pix(c,'#598995',x+12,y+12,w-24,h-24);for(let i=0;i<18;i++){let xx=x+14+Math.floor(seed(i,3,4)*(w-28)),yy=y+14+Math.floor(seed(i,8,7)*(h-28));pix(c,'#9dc3c6',xx,yy,3,1);}pix(c,'#b9b3a3',cx-5,cy-8,10,16);pix(c,'#e4d9b7',cx-7,cy-10,14,3);for(let i=0;i<6;i++)pix(c,'#c1d9d2',cx+(i%2?1:-3),cy-13+Math.round((time*8+i*4)%20),2,2);return;}
 if(k==='bench'){woodBox(c,x+2,y+5,w-4,10,'#785c45','#b7956a');pix(c,'#584d4f',x+5,y+15,4,7);pix(c,'#584d4f',x+w-9,y+15,4,7);return;}
 if(k==='bellTower'){shadow(c,x,y,w,h);brick(c,x+7,y+18,w-14,h-20,['#b4ada0','#8b887f','#ded6c1']);roof(c,x+1,y,w-2,22,'archive');pix(c,'#443d42',x+w/2-17,y+26,34,39);pix(c,'#b29155',x+w/2-9,y+30,18,26);pix(c,'#efcd80',x+w/2-11,y+55,22,4);pix(c,'#c38258',x+w/2-2,y+59,4,6);pix(c,'#594d45',x+w/2-9,y+h-20,18,18);return;}
 if(k==='slate'||k==='sign'){pix(c,'#5d524b',x+10,y+11,3,12);pix(c,k==='slate'?'#777881':'#ae8054',x+3,y+2,19,15);pix(c,'#bbb6a8',x+4,y+3,17,1);for(let i=4;i<14;i+=3)pix(c,'#4d4c52',x+6,y+i+1,13-i%3,1);return;}
 if(k==='globe'){pix(c,'#795c46',x+10,y+12,4,11);pix(c,'#b39672',x+5,y+3,14,14);pix(c,'#4e8397',x+7,y+5,10,10);pix(c,'#8ca86e',x+8,y+6,5,5);return;}
}
// Warm, weathered wardrobes with distinctive hair, shoulder/hem shapes and
// accessories. Only NPC-specific sprites use these variants; portraits and crew
// keep their authored colours and appearance.
const CIVIL_COATS=[
 ['#32615c','#6faba0','#203f42','#d5b875'],['#7e4236','#c78554','#4f3031','#ecc792'],
 ['#69517c','#a788bc','#423650','#e5bb74'],['#405b83','#8daec6','#2b3d59','#efcc91'],
 ['#8b743a','#c9ac68','#584823','#f0dcaf'],['#82706b','#c8af99','#51444a','#eed1a1'],
 ['#975a74','#d8a1a5','#57384f','#ebc28e'],['#425b40','#9ab278','#283c32','#e0c885'],
 ['#364954','#859fa5','#25313c','#d4a86b'],['#9a6250','#e2a37a','#674237','#f1d7ac']
]
const CIVIL_HAIR=[['#292331','#655967'],['#51372a','#a97643'],['#6e372c','#cb7a4f'],['#54484b','#9e8b7f'],['#8e7452','#e3c58e'],['#625e65','#c3b9ae'],['#3a292b','#835048']]
function civilLook(p,look){
 const s=look.seed>>>0,role=look.role;
 const clothing=CIVIL_COATS[((s>>>5)^(s>>>17))%CIVIL_COATS.length];
 const hair=CIVIL_HAIR[((s>>>11)^(s>>>23))%CIVIL_HAIR.length];
 const blend=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
 // Keep some of the original region's palette while making neighbours distinct.
 const [coat,hi,shadow,trim]=clothing;
 Object.assign(p,{coat:blend(p.coat,coat,.82),hi:blend(p.hi,hi,.82),shadow:blend(p.shadow,shadow,.82),trim:blend(p.trim,trim,.83),hair:hair[0],hairHi:hair[1]});
 let accessory=(s>>>19)%8;
 if(/smith|temperer|apprentice|millwright|mender/.test(role))accessory=0;
 if(/archiv|reader|scholar|scribe|lenswright|survey/.test(role))accessory=5;
 if(/fisher|ferry|sail|dock|harbour|boat|pilgrim|traveller|guide/.test(role))accessory=3;
 if(/keeper|warden|steward|custodian|mentor|trainer/.test(role))accessory=2;
 if(look.child)accessory=6;
 return {head:(s>>>2)%7,body:(s>>>13)%4,accessory,child:look.child,detail:(s>>>24)%5,civilBadge:look.futureCivilian?((s>>>7)^(s>>>20))%4:null};
}
export function human(c,x,y,pal='cael',dir='down',phase=0,walking=false,npcLook=null){
 const p={...(PALETTES[pal]||PALETTES.cael)}
 if(pal==='iona')Object.assign(p,{hair:'#702724',hairHi:'#dc6440',coat:'#673662',hi:'#bb7394',trim:'#ffc26a'})
 if(pal==='taran')Object.assign(p,{hair:'#696068',hairHi:'#ead6ba',coat:'#214357',hi:'#477075',trim:'#d38b40'})
 if(pal==='cael')Object.assign(p,{coat:'#214664',hi:'#4882a0',hair:'#43242a',hairHi:'#975037',trim:'#ffbb48'})
 const civil=npcLook&&!npcLook.canonical?civilLook(p,npcLook):null;
 const colors={K:'#170f21',H:p.hair,L:p.hairHi,S:p.skin,F:p.skinHi,E:'#322336',T:p.trim,B:p.coat,C:p.hi,D:p.shadow,W:'#fff4ce',R:'#ad5d4e'}
 const rows=[
 '.......KK..KK......',
 '.....KKHHKKHHKK....',
 '...KKHHLLHHHLHHK...',
 '..KHHLLLHHLLHLHHKK.',
 '...KHLLHHHHHHHHHHK.',
 '..KHHHHHHSHHSHHHK..',
 '.KKHLHHSFFHSFFHHK..',
 '..KHHLSEEFHFEESHK..',
 '..KHHSFWEFFFWESHK..',
 '...KHSFEEFFFEESK...',
 '...KHSSFFFSFFSSK...',
 '....KKSSFFFFSSK....',
 '....KDTSSSSSSTDK...',
 '...KBCCTTTTTCCBDK..',
 '..KCBBDCTTTDBBBBDK.',
 '..KBBKDBCTDBBDKBDK.',
 '..KDDKDBBTDBBDKDDK.',
 '..KTTKDBBTDBBDKTTK.',
 '..KFSKDDDTDDDDKFSK.',
 '...KKKBBKTKBBBDKK..',
 '....KCBBDKDBBBDK...',
 '....KDBDK.KDBBDK...',
 '....KKKK...KKKKK...']
 if(civil){
 const heads=[
 ['.........KK........','......KKKHHKK......','....KKHHLLHHHKK....','...KHHLLLHHHLHHK...','...KHLLHHHHHHHHHK..','..KHHHHHHSHHSHHHK..'],
 ['...KKKKKKKKKKKK....','..KHHHHHHHLHHHHK...','..KHLLLHHHHHHHHHK..','..KHHHLLHHHHHHHHK..','...KHHHHHHHHHHHHK..','..KHHHHHHSHHSHHHK..'],
 ['.......KKKK........','.....KKLLHHKK......','....KHHLLHHHHK.....','..KKHLHHHHHHHHKK...','..KHHHHHHHHHHHHHK..','..KHHHHHHSHHSHHHK..'],
 ['........KK.........','.......KHLK........','.....KKHHHHKK......','...KKHLHHLLHHKK....','..KHLHHHHHHHHHHK...','..KHHHHHHSHHSHHHK..'],
 ['......KKKKKK.......','.....KLLLLHHK......','...KKHLLLHHHHKK....','..KHHHHLLHHHHHHK...','..KHHHHHHHHHHHHHK..','..KHHHHHHSHHSHHHK..'],
 ['.......KKKKK.......','....KKKHHHHHKK.....','...KHHHHHHHHHHK....','...KHHLLHHHHHHK....','...KHHHHHHHHHHK....','..KHHHHHHSHHSHHHK..'],
 ['........KK.........','.....KKKHHLKKK.....','...KKHHHLLHHHKK....','..KHLLLHHHLHHHHK...','..KHHLLHHHHHHHHHK..','..KHHHHHHSHHSHHHK..']
 ];
 rows.splice(0,6,...heads[civil.head])
 }
 if(dir==='up'){
 rows.splice(6,6,'..KHLHHHLHHHLHHHK..','..KHHLLHHLLHHHHHK..','..KHHHHHHHHHHHHHK..','...KHLHHHLHHHHHK...','...KHHHHHHHHHHHK...','....KKHHHHHHHKK....')
 rows.splice(14,5,'..KCBKTTTTTTTTKBDK.','..KBBKRRRRRRRRKBDK.','..KDDKRRRTTRRRKDDK.','..KTTKHHHTTHHHKTTK.','..KFSKHHHHHHHHKFSK.')
 }else if(dir!=='down')rows.splice(6,5,'..KHLHHHHSFFHFFHK..','..KHHLHHHSFFFEEK...','..KHHHHSSFFFFWEFK..','...KHHHSSFFFFEEFK..','...KKHHHSFFFFSSK...')
 c.save();c.translate(x+2,y-5+((civil?civil.child:pal==='lark')?3:0))
 c.fillStyle='#150f2388';c.beginPath();c.ellipse(10,27,9,2.5,0,0,Math.PI*2);c.fill()
 if(dir==='left'){c.translate(20,0);c.scale(-1,1)}
 const gait=walking?[0,1,0,-1][phase%4]:0;c.translate(0,-Math.abs(gait))
 for(const leg of [-1,1]){
 const a=leg<0?5:11,b=leg*gait
 pix(c,colors.K,a,21,5,7+b);pix(c,p.shadow,a+1,21,3,4+b);pix(c,p.trim,a+1,24+b,3,1);pix(c,colors.H,a+1,26+b,3,1)
 }
 rows.forEach((r,j)=>[...r].forEach((ch,i)=>{if(colors[ch])pix(c,colors[ch],i+(dir==='right'||dir==='left'?gait:0)*(j<12?1:0),j+(j>13&&j<19?(i<5?gait:i>14?-gait:0):0))}))
 if(civil){
 const box=(color,x,y,w,h)=>pix(c,color,x,y,w,h),K=colors.K;
 // Hair silhouettes, braids and cropped sides do not merely recolour the base.
 if(civil.head===1||civil.head===3){for(let j=0;j<10;j++){box(K,1+(j>6?1:0),6+j,3,1);box(p.hair,2+(j>6?1:0),6+j,2,1);if(j<6)box(p.hairHi,2,6+j,1,1)}}
 if(civil.head===4){box(K,1,7,4,5);box(p.hair,2,8,3,3);box(p.hairHi,2,8,2,1)}
 if(civil.head===5&&dir!=='up'){box(p.hair,5,10,10,3);box(p.hairHi,7,11,6,1)}
 if(civil.head===6){box(K,16,4,3,4);box(p.hair,16,5,2,3);box(p.hairHi,17,5,1,1)}
 // Coat silhouettes: short cape, long coat, double breasted or messenger sash.
 if(civil.body===0){box(K,0,13,5,7);box(p.coat,1,14,4,5);box(p.hi,1,14,3,1);box(K,15,13,5,7);box(p.coat,15,14,4,5);box(p.shadow,17,15,2,4)}
 if(civil.body===1){box(K,2,19,15,5);box(p.coat,3,19,13,4);box(p.shadow,3,22,13,1);box(p.trim,4,23,11,1);box(p.hi,5,19,1,3)}
 if(civil.body===2&&dir!=='up'){for(const j of [14,16,18,20]){box(p.trim,7,j,1,1);box(p.trim,12,j,1,1)}}
 if(civil.body===3){for(let j=0;j<6;j++)box(j%2?p.trim:p.hi,5+j,14+j,2,1);box(p.shadow,11,20,3,2)}
 switch(civil.accessory){
 case 0: // leather work apron and rolled sleeves
  box(K,5,14,10,10);box('#936044',6,15,8,8);box('#bd875b',7,15,6,2);box('#6a4238',7,21,6,1);box(p.trim,9,19,3,1);break;
 case 1: // shoulder-bag
  box(K,14,18,6,6);box('#a47744',15,19,4,4);box('#dfb47d',15,19,4,1);box('#e5c98c',17,21,1,1);break;
 case 2: // structured cap or warden's helmet
  box(K,3,0,14,5);box(p.coat,4,0,12,3);box(p.hi,6,0,8,1);box(p.trim,2,4,16,1);break;
 case 3: // broad traveler's or fisher's brim, visible in every direction
  box(K,4,-1,12,4);box(p.coat,5,-1,10,3);box(p.hi,7,-1,6,1);box(K,0,3,20,3);box(p.shadow,1,3,18,2);box(p.trim,3,3,14,1);break;
 case 4: // bright tied scarf
  box(K,4,12,12,3);box(p.trim,5,12,10,2);box(p.trim,14,14,2,5);box(p.hi,14,18,3,1);break;
 case 5: // scholar's cowl and book
  box(K,1,13,5,8);box(p.hi,2,14,3,5);box(K,13,17,7,7);box(p.shadow,14,18,5,5);box(p.trim,14,18,5,1);box('#dbcfaa',18,19,1,3);break;
 case 6: // child cap + small chest pocket
  box(K,3,0,14,3);box(p.coat,4,0,12,2);box(p.trim,4,2,12,1);box(p.hi,8,15,4,3);break;
 case 7: // wrapped shoulders, jewellery or clasp
  box(K,3,12,14,3);box(p.shadow,4,13,12,2);box(p.trim,9,14,2,2);box('#f2d9a1',9,14,1,1);break;
 }
 // Make near-duplicate variants visibly recognisable at normal map scale.
 if(civil.detail===0){box(p.trim,7,13,5,1)}
 else if(civil.detail===1){box(p.hi,8,16,3,2);box(p.trim,9,16,1,1)}
 else if(civil.detail===2){box(p.trim,3,10,2,1);box(p.trim,4,11,1,2)}
 else if(civil.detail===3){box(p.hi,8,20,4,1)}
 else {box(p.trim,5,14,2,2)}
 // Local future civilians have a small district-patterned clasp; prevents an
 // accidental repeat of a named quest contact's otherwise identical outfit.
 if(civil.civilBadge!==null){
  const bx=6+(civil.civilBadge%2)*7,by=15+Math.floor(civil.civilBadge/2)*5;
  box('#18202a',bx-1,by,3,3);box('#e6d9a9',bx,by+1,1,1);box(p.trim,bx+1,by,1,1)
 }
 }
 if(!civil&&['iona','nessa','ada','sera','elen'].includes(pal))for(let j=0;j<9;j++){pix(c,p.hair,3-Math.floor(j/5),8+j,2,1);pix(c,p.hairHi,3,8+j,1,1)}
 if(!civil&&['taran','bram','renn'].includes(pal)){
 pix(c,p.hair,6,10,9,3);pix(c,p.hairHi,7,11,6,1)
 pix(c,p.shadow,2,1,16,3);pix(c,p.trim,1,4,18,1)
 }
 if(phase===4&&dir==='down'){for(const a of [7,12]){pix(c,p.skinHi,a,7,2,3);pix(c,colors.K,a,9,2,1)}}
 if(!civil&&pal==='iona'){
 for(let i=0;i<6;i++){pix(c,colors.K,1+i%2,10+i*2,3,3);pix(c,i%2?p.hair:p.hairHi,1+i%2,10+i*2,2,2)}
 pix(c,'#fff7a0',10,15,2,2);pix(c,p.trim,5,20,10,1)
 }
 if(!civil&&pal==='taran'){pix(c,p.coat,4,0,12,3);pix(c,p.hi,6,0,8,1);pix(c,p.shadow,2,4,2,10);pix(c,p.coat,16,4,2,11);pix(c,p.hairHi,9,12,4,2)}
 if(!civil&&pal==='cael'){pix(c,'#ffd17a',5,2,3,1);pix(c,'#d08e55',3,3,2,1)
 for(let i=0;i<7;i++)pix(c,'#8e5529',5+i,14+i,2,1)
 pix(c,'#ffdb83',12,19,2,2);pix(c,p.trim,3,13,3,2);pix(c,'#ef9d2a',0,14,6,2);pix(c,'#cc641f',-2,16+gait,5,2)}
 c.restore()
}
export function sleeping(c,x,y,pal='cael'){
 c.save();c.beginPath();c.rect(x,y-1,24,14);c.clip()
 human(c,x,y+4,pal,'down',4);c.restore()
 pix(c,'#eee2cc',x+4,y+12,16,1)
}
export function portal(c,p,time,m){let x=p.x*T,y=p.y*T,light=(Math.sin(time*2)+1)*.2;pix(c,'rgba(219,191,131,'+(.22+light)+')',x+3,y+3,18,17);pix(c,'#f4d796',x+9,y+12,6,2);pix(c,'#f4d796',x+6,y+9,12,2);pix(c,'#e4af78',x+9,y+6,6,2);}
export function portrait(c,pal){
 const p={...(PALETTES[pal]||PALETTES.cael)}
 if(pal==='iona')Object.assign(p,{hair:'#702724',hairHi:'#dc6440',coat:'#673662',hi:'#bb7394',trim:'#ffc26a'})
 if(pal==='taran')Object.assign(p,{hair:'#696068',hairHi:'#ead6ba',coat:'#214357',hi:'#477075',trim:'#d38b40'})
 if(pal==='cael')Object.assign(p,{coat:'#214664',hi:'#4882a0',hair:'#43242a',hairHi:'#975037',trim:'#ffbb48'})
 const k='#160f20',long=['iona','nessa','ada','sera','elen'].includes(pal)
 c.clearRect(0,0,48,48)
 function shape(color,...pts){
 for(let y=0;y<48;y++){
 let hits=[]
 for(let i=0;i<pts.length;i+=2){
 const a=pts[i],b=pts[i+1],d=pts[(i+2)%pts.length],e=pts[(i+3)%pts.length]
 if((b>y)!==(e>y))hits.push(Math.round(a+(d-a)*(y-b)/(e-b)))
 }
 hits.sort((a,b)=>a-b)
 for(let j=0;j<hits.length;j+=2)pix(c,color,hits[j],y,hits[j+1]-hits[j],1)
 }}
 shape(k,1,48,6,39,13,35,6,34,9,30,5,20,1,21,8,11,5,9,17,6,23,1,24,4,34,4,43,11,40,13,44,22,39,20,37,32,31,38,44,43,47,48)
 shape(p.hair,9,33,10,25,6,18,11,12,8,10,19,7,22,4,23,6,33,5,40,11,38,13,41,19,34,16,25,28,15,32)
 shape(p.skin,15,20,34,12,38,23,36,25,39,27,36,28,35,32,30,36,24,34,25,39,17,36,18,29,13,26)
 shape(p.skinHi,20,22,33,14,36,23,34,26,37,27,34,31,30,35,23,31)
 shape(p.hair,11,19,16,10,32,9,34,18,29,14,30,20,25,15,20,24,18,30,15,22)
 shape(p.hairHi,8,16,16,9,29,7,22,10,27,10,18,15,19,12,12,17,14,13)
 shape(p.hairHi,29,7,35,8,39,13,33,10,35,14)
 for(let x of [22,32]){
 let w=x===22?6:4
 pix(c,k,x,21,w,2);pix(c,'#fff2da',x,23,w,3);pix(c,k,x+w-3,22,3,4);pix(c,p.coat,x+w-2,24,1,2);pix(c,'white',x+w-3,22)
 pix(c,p.hair,x,19,w-1,1)
 }
 pix(c,'#ac5e54',29,30,5);pix(c,p.skin,30,28,2)
 shape(p.shadow,2,48,7,40,15,36,13,31,27,38,36,37,45,48)
 shape(p.coat,5,48,10,40,19,38,29,43,36,39,42,48)
 shape(p.hi,6,46,11,40,18,39,14,41,20,44,11,43)
 shape(p.trim,12,33,29,39,36,37,30,42,21,39)
 if(long)shape(p.hair,8,18,16,23,14,37,18,46,8,40,5,45,8,30)
}
