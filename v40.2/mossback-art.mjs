// Original 48×48 directional, four-frame HD pixel artwork. Explicit rasterised
// polygons retain crisp silhouettes. A mossy shaggy woodland draft animal with
// curved horns, leather tack, split hooves and a seated blue-coated rider.
const baseC={ink:'#273431',dark:'#394238',shade:'#595b43',fur:'#827b53',light:'#ae9b6a',hi:'#d2bf86',greenD:'#425337',green:'#63794b',greenH:'#9bac63',fern:'#c1ca78',hoof:'#373b35',ivory:'#ded0a1',ivoryD:'#9b8c6a',eye:'#1d2428',leather:'#684638',strap:'#4f3b31',brass:'#e5ba72',blue:'#375060',blueH:'#6e93a2',hair:'#443130',hairH:'#87624b',skin:'#dbb193',skinH:'#f8dbb6'};
function render(ctx,dir,phase,walking,rider,look=null){
const C={...baseC};if(look){C.blue=look.outfit.palette[0];C.blueH=look.outfit.palette[2];C.brass=look.outfit.palette[3];}
const flip=dir==='down'||dir==='left',back=dir==='up'||dir==='left',gait=walking?((Math.floor(phase)%4+4)%4):0,bob=walking?[0,-1,0,-1][gait]:0;
const p=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(flip?48-x-w:x,y,w,h)};
const dot=(x,y,c)=>p(x,y,1,1,c);
function poly(list,c,dy=0){
 for(let y=Math.min(...list.map(a=>a[1]));y<=Math.max(...list.map(a=>a[1]));y++){
  let start=null,min=Math.min(...list.map(a=>a[0])),max=Math.max(...list.map(a=>a[0]))+1;
  for(let x=min;x<=max;x++){let inside=false;if(x<max)for(let i=0,j=list.length-1;i<list.length;j=i++){
  const a=list[i],b=list[j];if((a[1]>y+.5)!==(b[1]>y+.5)&&x+.5<(b[0]-a[0])*(y+.5-a[1])/(b[1]-a[1])+a[0])inside=!inside;}
  if(inside&&start===null)start=x;if(!inside&&start!==null){p(start,y+dy,x-start,1,c);start=null}}
 }}
const b=(q,c)=>poly(q,c,bob), h=(q,c)=>poly(q,c,bob+(back?-3:0));
ctx.clearRect(0,0,48,48);ctx.imageSmoothingEnabled=false;
poly([[6,37],[11,35],[36,35],[43,37],[43,39],[36,41],[12,41],[6,39]],'#18272340');
function leg(x,y,far){const d=walking?(gait===1||gait===3?(far?-1:1)*(gait===1?2:-2):0):0;
 b([[x-3,y-5],[x+4,y-5],[x+3,y+1],[x+2+d,38],[x-3+d,40],[x-4+d,37],[x-2,y]],C.ink);
 b([[x-2,y-4],[x+3,y-4],[x+2,y+2],[x+1+d,37],[x-2+d,37],[x-1,y]],far?C.shade:C.fur);
 p(x-2+d,37+bob,4,2,C.hoof);dot(x+d,38+bob,'#74746a');
 if(!far)p(x-2,y-2+bob,2,5,C.light);
}
leg(14,32,true);leg(29,30,true);
b([[5,24],[8,20],[10,21],[11,24],[9,29],[7,31],[5,30],[6,27]],C.ink);
b([[6,25],[8,22],[10,23],[8,27],[7,29],[6,28]],C.light);
b([[9,23],[12,19],[18,17],[25,17],[31,18],[36,22],[37,29],[34,34],[31,35],[28,32],[26,35],[22,34],[20,36],[17,33],[13,35],[10,32],[8,28]],C.ink);
b([[10,24],[13,20],[19,18],[27,18],[32,20],[35,23],[35,28],[32,32],[29,33],[26,31],[23,34],[20,32],[16,33],[12,31],[10,28]],C.fur);
b([[11,23],[15,20],[21,19],[28,19],[32,21],[32,25],[27,28],[20,28],[13,27]],C.light);
b([[12,28],[17,29],[19,31],[23,29],[27,30],[31,27],[33,30],[31,33],[28,31],[25,33],[21,32],[18,33],[15,31]],C.shade);
for(const [x,y,k] of [[12,24,0],[15,22,1],[18,23,0],[21,21,1],[25,22,0],[29,23,1],[12,28,1],[17,27,0],[21,26,1],[25,28,0],[30,27,1]]){p(x,y+bob,2,1,k?C.hi:C.shade);p(x+1,y+1+bob,1,2,k?C.light:C.shade)}
b([[10,22],[13,19],[17,18],[20,18],[22,20],[24,19],[27,20],[27,22],[24,24],[21,22],[18,24],[16,22],[13,24]],C.greenD);
b([[12,21],[15,19],[18,19],[20,21],[23,20],[25,21],[24,22],[21,22],[18,21],[15,22]],C.green);
for(const [x,y] of [[14,20],[17,19],[19,21],[22,20],[24,21]]){dot(x,y+bob,C.greenH);dot(x+1,y+bob,C.fern)}
// Leather saddle and blue sleeping blanket, brass fittings.
b([[17,19],[25,19],[28,21],[28,26],[25,28],[18,26],[16,23]],C.strap);
b([[17,20],[25,20],[27,22],[27,25],[24,27],[18,25]],C.blue);
p(18,21+bob,7,2,C.blueH);p(18,24+bob,8,1,C.brass);p(22,23+bob,2,7,C.leather);p(22,27+bob,2,2,C.brass);
leg(12,34,false);leg(31,33,false);
b([[28,22],[29,17],[34,16],[39,19],[40,27],[36,31],[34,29],[32,31],[28,28]],C.ink);
b([[30,21],[31,17],[35,17],[38,20],[39,26],[36,29],[33,27],[31,29],[29,26]],C.greenD);
b([[30,19],[33,17],[37,19],[38,23],[35,25],[33,24],[32,26],[30,24]],C.green);
for(const [x,y,w] of [[31,19,2],[34,18,2],[35,21,2],[32,23,1],[36,24,1],[30,25,1]]){p(x,y+bob,w,1,C.greenH);dot(x+1,y+1+bob,C.fern)}
h([[29,16],[28,12],[26,10],[26,7],[28,7],[31,10],[33,14],[32,17]],C.ink);
h([[29,15],[29,12],[27,10],[27,8],[29,10],[31,14]],C.ivoryD);
h([[29,13],[28,10],[27,8],[29,9],[31,13]],C.ivory);
h([[35,15],[37,12],[38,8],[40,6],[41,7],[40,10],[40,13],[38,16]],C.ink);
h([[36,15],[38,12],[39,8],[40,7],[39,12],[38,15]],C.ivory);
h([[30,15],[27,15],[26,17],[27,19],[31,20],[34,17]],C.ink);
h([[31,16],[28,16],[27,17],[29,18],[31,18]],C.light);
h([[33,15],[36,13],[40,15],[42,19],[43,24],[40,27],[36,26],[33,24],[31,20]],C.ink);
h([[33,16],[36,14],[39,15],[41,19],[41,23],[39,26],[36,25],[33,22],[32,19]],C.light);
h([[34,15],[36,14],[39,15],[40,17],[39,19],[37,17],[35,19],[33,18]],C.green);
if(!back){h([[37,20],[40,19],[42,21],[42,24],[40,25],[37,24]],C.shade);p(38,21+bob,3,2,C.hi);dot(40,22+bob,C.eye);dot(39,24+bob,C.leather);p(35,18+bob,2,2,C.eye);dot(35,18+bob,'#e7ce9c');p(33,20+bob,1,3,C.leather);p(33,23+bob,5,1,C.leather)}
else{h([[34,17],[37,15],[40,17],[40,20],[38,22],[35,21]],C.fur);p(36,14+bob,2,1,C.hi);p(35,16+bob,3,1,C.greenD);p(35,18+bob,2,1,C.leather)}
if(!rider)return;
// Seated Cael, matched blue travel coat palette, knees over saddle, face and reins.
b([[18,18],[22,18],[25,20],[26,25],[24,27],[22,25],[20,23],[18,23]],C.ink);
b([[19,19],[22,19],[24,21],[25,24],[24,25],[22,23],[21,21],[19,22]],C.blue);
p(24,25+bob,3,2,C.strap);p(25,24+bob,2,1,C.brass);
b([[17,11],[20,10],[23,10],[26,13],[27,18],[24,20],[20,20],[17,18],[16,15]],C.ink);
b([[17,12],[20,11],[23,11],[25,13],[26,18],[24,19],[20,19],[17,17]],C.blue);
p(18,12+bob,4,2,C.blueH);p(21,14+bob,1,4,C.brass);p(19,18+bob,5,1,C.leather);
b([[18,5],[20,3],[24,3],[26,5],[27,8],[25,11],[22,12],[19,10],[17,8]],C.ink);
b([[19,6],[20,4],[24,4],[25,6],[25,9],[23,11],[20,10],[18,8]],back?C.hair:C.skin);
b([[18,5],[20,4],[24,4],[26,6],[25,8],[22,6],[20,7],[18,8]],C.hair);
p(20,4+bob,3,1,C.hairH);if(look){const [a,b,h,t]=look.hat.palette;p(18,2+bob,9,5,b);p(19,2+bob,7,3,a);p(18,6+bob,10,1,t);p(20,3+bob,3,1,h);p(24,24+bob,3,2,look.boots.palette[0]);}if(!back){dot(23,7+bob,C.eye);dot(24,8+bob,C.skinH)}
b([[24,13],[26,12],[28,15],[31,16],[31,18],[28,18],[25,16]],C.ink);
b([[24,13],[26,13],[28,16],[30,16],[30,17],[28,17],[25,15]],C.blueH);
p(30,16+bob,2,2,C.skinH);p(31,17+bob,2,1,C.strap);p(32,18+bob,1,3,C.strap);
}
export function mossbackSprite(ctx,dir='down',phase=0,walking=false,look=null){render(ctx,dir,phase,walking,true,look)}
export function mossbackAnimalSprite(ctx,dir='down',phase=0,walking=false){render(ctx,dir,phase,walking,false)}
export function drawMossback(ctx,x,y,{scale=1,dir='down',time=0,walking=false,rider=true}={}){
 ctx.save();ctx.translate(Math.round(x-24*scale),Math.round(y-39*scale));ctx.scale(scale,scale);render(ctx,dir,time,walking,rider);ctx.restore()
}
