// Pocket-sized original skiff pixel sprite; movement remains authoritative grid travel.
export function skiffSprite(c,dir,frame,walk,look=null){
 const p=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)},side=dir==='left'||dir==='right';
 c.save();if(dir==='left'){c.translate(48,0);c.scale(-1,1)}
 const wake=walk?frame%4:0;p(5,36,38,2,'#91c6c2');p(9+wake,39,24-wake*2,1,'#b6d9cd');p(4,32,3,2,'#6ba4ab');
 if(side){p(4,24,39,4,'#563722');p(6,28,34,7,'#62402a');p(10,35,26,3,'#3f2d26');p(6,22,35,4,'#c79657');p(10,25,27,2,'#e3b777');}
 else{p(11,18,26,4,'#5a3928');p(8,22,32,11,'#865b38');p(11,33,26,6,'#523827');p(15,39,18,2,'#3f2d26');p(13,27,22,3,'#deb06b');}
 p(19,12,10,9,'#dfba91');p(18,11,12,4,'#4d3a2d');p(18,21,12,9,look?.outfit.palette[0]||'#527990');p(16,23,3,5,look?.outfit.palette[1]||'#3e5970');p(29,23,4,5,look?.outfit.palette[1]||'#3e5970');p(20,26,8,3,look?.outfit.palette[2]||'#8cafb5');
 if(look){p(17,10,14,4,look.hat.palette[0]);p(18,9,12,2,look.hat.palette[1]);p(17,13,14,1,look.hat.palette[3]);p(21,29,7,2,look.boots.palette[0])}
 const o=walk?frame%3:1;p(31,23+o,2,13,'#dbc492');p(30,36+o,5,3,'#b18b54');p(12,24-o,2,12,'#dbc492');p(10,34-o,5,3,'#b18b54');c.restore();
}
