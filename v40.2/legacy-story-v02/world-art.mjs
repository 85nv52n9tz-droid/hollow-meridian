import {T,PALETTES} from './world.mjs';
export const pix=(c,color,x,y,w=1,h=1)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const seed=(x,y,i=0)=>{let n=Math.sin(x*127.1+y*311.7+i*73.13)*43758.5453;return n-Math.floor(n)};
function patch(c,x,y,w,h,a,b,tx,ty,count=18){pix(c,a,x,y,w,h);for(let i=0;i<count;i++)pix(c,b,x+Math.floor(seed(tx,ty,i)*w),y+Math.floor(seed(ty,tx,i+39)*h),1+(i%3===0?1:0),1);}
function grass(c,x,y,tx,ty,time){let p=['#708b5f','#7c9867','#849d6e','#789263'];patch(c,x,y,T,T,p[Math.floor(seed(tx,ty)*4)],'#9caf78',tx,ty,22);for(let i=0;i<4;i++){let xx=x+Math.floor(seed(tx,ty,20+i)*22),yy=y+Math.floor(seed(ty,tx,90+i)*22);pix(c,'#526f57',xx,yy,2,1);pix(c,'#a9b77a',xx+1,yy-1);}
if(seed(tx,ty,10)>.91){pix(c,'#d6c784',x+7,y+13,2,2);pix(c,'#f0de8e',x+8,y+12,1,1);pix(c,'#567e58',x+8,y+15,1,3);}}
function cobble(c,x,y,tx,ty,floor='#9a8b75'){pix(c,'#807565',x,y,T,T);let gr=['#a99a83','#b7a68b','#9e8d79','#c0b196','#978976'];for(let j=0;j<3;j++)for(let i=-1;i<3;i++){let xx=x+i*8+(j===1?4:0),yy=y+j*8,w=Math.min(x+24,xx+8)-Math.max(x,xx),start=Math.max(x,xx);if(w<=0)continue;let t=gr[Math.floor(seed(tx*3+i,ty*3+j)*5)];pix(c,t,start,yy+1,w-1,7);pix(c,'#c5b89d',start,yy+1,w-2,1);pix(c,'#71685e',start,yy+7,w-1,1);}}
function woodFloor(c,x,y,tx,ty,theme){let shades=theme==='archive'?['#786353','#826d59','#8f745a']:['#a77f57','#b18a5f','#99734f','#bf9868'];for(let j=0;j<3;j++){let k=Math.floor(seed(tx,ty,j)*shades.length);pix(c,shades[k],x,y+j*8,T,7);pix(c,'#6f5947',x,y+j*8+7,T,1);pix(c,'#d1a975',x,y+j*8,T,1);let xx=(Math.floor(seed(tx,ty,j+30)*3)*8+8)%24;pix(c,'#775e4b',x+xx,y+j*8+1,1,6);pix(c,'#8b694d',x+3,y+j*8+4,5,1);}}
function water(c,x,y,tx,ty,t){let base=['#416e82','#4b8091','#548e9c'];pix(c,base[Math.floor(seed(tx,ty)*3)],x,y,T,T);for(let i=0;i<5;i++){let yy=(i*6+Math.floor(t*2)+ty*7)%24,xx=(tx*9+i*5+Math.floor(t))%19;pix(c,i%3?'#82b2bc':'#b3d1cd',x+xx,y+yy,4+(i%3)*2,1);}}
export function terrain(c,m,time){
 for(let ty=0;ty<m.h;ty++)for(let tx=0;tx<m.w;tx++){let x=tx*T,y=ty*T;
 if(m.theme==='town'){
 let road=(ty>=9&&ty<=16&&tx>=1&&tx<=34)||(tx>=14&&tx<=19)||(ty===22&&tx>=2&&tx<=30)||(tx>=24&&tx<=27&&ty>=8&&ty<=10)||(tx>=5&&tx<=7&&ty>=8&&ty<=10);
 if(road)cobble(c,x,y,tx,ty);else grass(c,x,y,tx,ty,time);
 if((ty===9||ty===16)&&tx>1&&tx<34&&!(tx>=14&&tx<=19)){pix(c,'#796e5d',x, y+(ty===9?0:23),24,2);}
 }else if(m.theme==='trail'){
 if(ty>=6&&ty<=8&&!(tx>=8&&tx<=10)){water(c,x,y,tx,ty,time);if(ty===6)pix(c,'#5a8a88',x,y,24,2);if(ty===8)pix(c,'#96b6a0',x,y+22,24,2);}
 else if(ty>=6&&ty<=8){woodFloor(c,x,y,tx,ty,'inn');pix(c,'#584b44',x,y,2,24);pix(c,'#584b44',x+22,y,2,24);pix(c,'#d8b075',x+2,y,1,24);}
 else if((tx>=8&&tx<=10)||(ty===11&&tx>=8&&tx<=13))cobble(c,x,y,tx,ty,'#a18e74');
 else grass(c,x,y,tx,ty,time);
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
 let signX=dx-20;woodBox(c,signX,y+h-51,62,13,'#594435','#ac885d');c.font='bold 7px monospace';c.textAlign='center';c.fillStyle='#f3d89e';c.fillText(r.variant==='archive'?'ARCHIVE':r.variant==='inn'?'LANTERN INN':'BAKERY',signX+31,y+h-42);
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
export function human(c,x,y,pal='cael',dir='down',phase=0,walking=false){
 const p=PALETTES[pal]||PALETTES.cael,small=pal==='lark',bounce=walking?Math.floor(phase)%2:0,leg=walking?Math.round(Math.sin(phase*Math.PI/2)*2):0;
 c.save();c.translate(Math.round(x),Math.round(y)-bounce-(small?0:4));if(dir==='left'){c.translate(24,0);c.scale(-1,1);}
 pix(c,'rgba(34,33,41,.35)',5,22,14,4);pix(c,'#413b3c',7,19,4,6+leg);pix(c,'#413b3c',13,19,4,6-leg);pix(c,'#241e24',7,23+leg,5,3);pix(c,'#241e24',13,23-leg,5,3);pix(c,'#d2c2a8',7,23+leg,2,1);pix(c,'#d2c2a8',13,23-leg,2,1);
 pix(c,p.shadow,5,12,14,10);pix(c,p.coat,6,12,12,9);pix(c,p.hi,7,12,10,2);pix(c,p.trim,11,14,2,6);pix(c,'#493e3c',7,19,10,1);pix(c,p.trim,11,19,3,2);
 pix(c,p.shadow,3,13,3,7);pix(c,p.coat,4,13,3,5);pix(c,p.skin,4,18,3,3);pix(c,p.shadow,18,13,3,7);pix(c,p.coat,17,13,3,5);pix(c,p.skin,17,18,3,3);
 pix(c,'#382c30',5,1,14,11);pix(c,p.hair,6,0,12,10);pix(c,p.hairHi,7,1,10,3);pix(c,p.hairHi,6,3,3,5);
 if(dir==='up'){pix(c,p.hair,6,3,12,9);pix(c,p.hairHi,7,4,3,6);pix(c,p.hairHi,13,5,4,2);pix(c,p.trim,9,12,6,2);}
 else if(dir==='right'||dir==='left'){pix(c,p.skin,10,4,8,8);pix(c,p.skinHi,11,5,6,5);pix(c,p.skinHi,17,7,2,2);pix(c,'#333340',15,6,1,2);pix(c,p.hair,7,3,5,8);pix(c,p.hairHi,8,4,2,3);}
 else{pix(c,p.skin,7,4,10,8);pix(c,p.skinHi,8,4,8,6);pix(c,p.hair,7,3,5,3);pix(c,p.hairHi,8,2,6,2);pix(c,'#342f3c',9,7,2,2);pix(c,'#342f3c',14,7,2,2);pix(c,'#bb836f',11,10,3,1);pix(c,p.skin,11,12,3,2);}
 if(pal==='iona'){pix(c,p.hair,5,5,3,10);pix(c,p.hair,16,5,3,10);pix(c,p.trim,3,14,2,4);}
 if(pal==='cael'&&dir==='up'){pix(c,'#7e6046',8,13,9,6);pix(c,'#d8a875',9,13,8,2);}
 if(pal==='ada'){pix(c,'#697684',6,0,12,3);pix(c,'#bcc0b5',7,0,10,1);pix(c,p.trim,6,3,12,1);}
 if(pal==='milo')pix(c,'#efe1c7',7,12,10,8);
 c.restore();
}
export function sleeping(c,x,y){pix(c,'#4e423f',x+5,y+2,14,11);pix(c,'#785d4a',x+6,y+2,12,5);pix(c,'#c89b7f',x+7,y+7,11,7);pix(c,'#f5d2ac',x+8,y+7,8,6);pix(c,'#664945',x+12,y+10,4,1);pix(c,'#7882a3',x+3,y+14,18,12);pix(c,'#acb1cb',x+4,y+15,16,3);}
export function portal(c,p,time,m){let x=p.x*T,y=p.y*T,light=(Math.sin(time*2)+1)*.2;pix(c,'rgba(219,191,131,'+(.22+light)+')',x+3,y+3,18,17);pix(c,'#f4d796',x+9,y+12,6,2);pix(c,'#f4d796',x+6,y+9,12,2);pix(c,'#e4af78',x+9,y+6,6,2);}
export function portrait(c,pal){const p=PALETTES[pal]||PALETTES.cael;c.clearRect(0,0,48,48);pix(c,'#31404c',0,0,48,48);pix(c,'#586473',3,3,42,42);for(let i=0;i<8;i++)pix(c,'#697886',3,3+i*6,42,1);pix(c,p.shadow,5,33,38,15);pix(c,p.coat,8,31,32,17);pix(c,p.hi,8,32,32,3);pix(c,p.trim,22,34,4,13);pix(c,'#382e32',10,6,28,30);pix(c,p.hair,12,4,24,29);pix(c,p.hairHi,14,6,20,7);pix(c,p.skin,13,13,22,23);pix(c,p.skinHi,15,13,19,18);pix(c,p.hair,13,10,11,6);pix(c,p.hairHi,12,8,10,4);pix(c,'#b38d77',15,25,3,2);pix(c,'#b38d77',30,25,3,2);pix(c,'#362e36',17,19,5,3);pix(c,'#362e36',28,19,5,3);pix(c,'#d7d0c3',18,19,2,1);pix(c,'#d7d0c3',29,19,2,1);pix(c,'#c8937e',22,24,4,2);pix(c,'#ad7667',21,29,8,2);pix(c,p.skin,20,35,9,5);if(pal==='iona'){pix(c,p.hair,11,10,5,26);pix(c,p.hair,32,10,6,26);pix(c,p.hairHi,12,12,2,22);pix(c,p.trim,12,29,2,3);}if(pal==='ada'){pix(c,'#7a8792',10,4,28,8);pix(c,'#c4c5b6',11,5,26,2);}
 pix(c,'#c1a67b',0,0,10,2);pix(c,'#c1a67b',0,0,2,10);pix(c,'#c1a67b',38,46,10,2);pix(c,'#c1a67b',46,38,2,10);
}
