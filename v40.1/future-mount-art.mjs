// Original directional HD pixel silhouettes, families share movement contract
// but have different body/head/limb anatomy. Original Mossback unchanged.
import {FUTURE_ANIMALS} from './future-mounts.mjs';
const palettes=[
 ['#716047','#a68c63','#dac18a'],['#625e58','#a99f91','#dfd1b4'],['#685343','#b18560','#ddbd91'],
 ['#4b6457','#82926a','#b4c18c'],['#665a76','#9c91a4','#cac0d0'],['#775448','#b17f65','#dcb696'],
 ['#5a676d','#8fb0b9','#d0dfd8'],['#675139','#b29a5e','#e4c88a'],['#546c55','#91a67c','#c6d4a0'],
 ['#4d485c','#857c93','#c8c1d3'],['#6a6253','#baa47a','#f2df9f']
];
export function futureMountSprite(ctx,id,dir='down',phase=0,walking=false,rider=true,look=null){
 const a=FUTURE_ANIMALS[id];if(!a)return false;
 const [shade,body,hi]=palettes[a.palette%palettes.length],ink='#253332',tack='#5d4634',gold='#e5bf72',blue=look?.outfit.palette[0]||'#456d82',blueHi=look?.outfit.palette[2]||'#91b1bd',skin='#ddb18b';
 const flip=dir==='down'||dir==='left',back=dir==='up'||dir==='left',f=walking?Math.floor(phase)%4:0,bob=walking?[0,-1,0,-1][f]:0;
 const p=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(flip?48-x-w:x,y,w,h)};
 function poly(q,c,dy=bob){for(let y=Math.min(...q.map(v=>v[1]));y<=Math.max(...q.map(v=>v[1]));y++){let first=null,min=Math.min(...q.map(v=>v[0])),max=Math.max(...q.map(v=>v[0]))+1;for(let x=min;x<=max;x++){let on=false;if(x<max)for(let i=0,j=q.length-1;i<q.length;j=i++){const u=q[i],v=q[j];if((u[1]>y+.5)!==(v[1]>y+.5)&&x+.5<(v[0]-u[0])*(y+.5-u[1])/(v[1]-u[1])+u[0])on=!on}if(on&&first===null)first=x;if(!on&&first!==null){p(first,y+dy,x-first,1,c);first=null}}}}
 const B=(q,c)=>poly(q,c),H=(q,c)=>poly(q,c,bob+(back?-2:0)),shape=a.shape;
 ctx.clearRect(0,0,48,48);ctx.imageSmoothingEnabled=false;poly([[5,37],[10,35],[39,35],[44,38],[39,41],[10,41],[5,39]],'#19272955',0);
 const leg=(x,y,far,len)=>{const shift=walking?((f===1?2:f===3?-2:0)*(far?-1:1)):0;B([[x-3,y-4],[x+3,y-4],[x+2,y+2],[x+shift+2,len],[x+shift-2,len+1],[x-2,y+1]],ink);B([[x-2,y-2],[x+2,y-2],[x+1,y+2],[x+shift+1,len-1],[x+shift-1,len-1],[x-1,y+1]],far?shade:body);p(x-2+shift,len+bob-1,5,2,ink);};
 if(shape==='beetle'){
  for(let i=0;i<3;i++)leg(10+i*9,29,true,38);B([[7,23],[12,18],[21,16],[30,18],[35,24],[35,32],[27,35],[14,35],[7,30]],ink);
  B([[9,24],[15,18],[23,18],[31,21],[33,26],[32,31],[24,33],[14,33],[9,29]],shade);
  for(let i=0;i<3;i++){B([[10+i*7,23],[14+i*7,20],[18+i*7,23],[18+i*7,29],[14+i*7,32],[10+i*7,29]],body);p(12+i*7,22+bob,4,2,hi);}
  H([[32,23],[38,20],[43,24],[42,28],[37,31],[32,29]],ink);H([[34,23],[38,22],[41,25],[39,29],[35,28]],body);
  H([[40,23],[44,19],[46,20],[43,25]],tack);H([[40,27],[45,29],[44,31],[40,29]],tack);p(39,24+bob,2,2,gold);
  for(let i=0;i<3;i++)leg(11+i*9,31,false,39);
 }else{
  const slender=shape==='deer'||shape==='runner',tall=shape==='pack'||slender,deep=shape==='horn',reed=shape==='reed';
  const bottom=slender?28:deep?34:31,top=slender?19:deep?17:reed?21:19,headY=slender?12:deep?18:reed?14:12;
  leg(14,bottom-1,true,38);leg(29,bottom-1,true,38);
  B([[9,top+4],[5,top+2],[4,top+7],[7,top+9],[9,top+8]],ink);B([[8,top+4],[6,top+4],[5,top+7],[7,top+7]],shade);
  B([[8,top+5],[13,top],[22,top-1],[31,top+1],[35,top+5],[36,bottom-1],[32,bottom+1],[12,bottom+1],[8,bottom-3]],ink);
  B([[10,top+5],[14,top+1],[23,top],[31,top+2],[33,top+6],[33,bottom-2],[29,bottom],[14,bottom],[10,bottom-3]],body);
  B([[13,top+3],[20,top+1],[29,top+3],[30,top+7],[22,top+8],[14,top+7]],hi);
  B([[12,bottom-5],[20,bottom-2],[30,bottom-5],[31,bottom-1],[15,bottom]],shade);
  if(deep)for(let i=0;i<5;i++)p(11+i*4,bottom-4+bob,2,3,shade);
  B([[27,top+2],[30,headY],[35,headY-2],[38,headY+3],[37,top+8],[34,bottom],[29,top+8]],ink);
  B([[29,top+3],[31,headY+1],[35,headY],[36,headY+4],[35,top+7],[33,bottom-2],[30,top+7]],body);
  H([[32,headY-1],[37,headY-3],[41,headY],[44,headY+4],[42,headY+8],[36,headY+8],[32,headY+4]],ink);
  H([[34,headY],[37,headY-1],[40,headY+1],[42,headY+4],[40,headY+6],[36,headY+6],[34,headY+3]],hi);
  if(!back){p(39,headY+2+bob,2,1,ink);p(42,headY+5+bob,1,1,shade)}else p(35,headY+bob,3,2,shade);
  if(shape==='horn'){H([[32,headY],[28,headY-3],[27,headY-8],[30,headY-10],[32,headY-8],[30,headY-5],[35,headY]],ink);H([[29,headY-7],[30,headY-8],[31,headY-3],[34,headY]],hi);H([[39,headY-1],[42,headY-6],[44,headY-9],[45,headY-7],[44,headY-3],[41,headY+1]],ink);H([[42,headY-4],[44,headY-7],[43,headY-2]],hi)}
  else if(shape==='deer'){for(const x of [34,39]){H([[x,headY],[x-1,headY-5],[x-4,headY-8],[x-3,headY-10],[x+1,headY-6],[x+2,headY-10],[x+4,headY-9],[x+3,headY-4],[x+1,headY]],shade)}}
  else if(shape==='runner'){H([[32,headY],[30,headY-9],[33,headY-11],[35,headY-7],[35,headY]],ink);H([[34,headY-1],[36,headY-8],[38,headY-9],[39,headY-5],[37,headY]],body)}
  else if(reed){H([[34,headY],[32,headY-4],[34,headY-6],[37,headY-3],[40,headY-5],[42,headY-3],[39,headY]],shade);p(32,top+1+bob,2,5,hi)}
  else{H([[34,headY],[33,headY-6],[35,headY-9],[36,headY-5],[37,headY]],ink);H([[39,headY],[39,headY-5],[41,headY-7],[42,headY-4],[41,headY+1]],body);p(31,headY+5+bob,3,6,shade)}
  leg(12,bottom+1,false,39);leg(31,bottom,false,39);
  // Distinct saddle and bridle, never just a colour-swapped body.
  B([[17,top],[26,top],[28,top+4],[26,bottom-2],[19,bottom-2],[17,top+7]],tack);
  p(18,top+1+bob,8,4,blue);p(18,top+5+bob,8,1,gold);p(23,top+3+bob,2,9,tack);p(40,headY+5+bob,3,1,tack);
 }
 // Each region stitches its own subtle identifying saddle motif.
 const motifY=shape==='beetle'?21:shape==='horn'?19:shape==='reed'?23:21,trim=['#d8b972','#b9c7ac','#c0a1a5','#a3c1ce','#c5b894','#dab5a0','#9cb7b0'][a.chapter%7];
 if(shape==='beetle'){p(17,motifY+bob,11,7,tack);p(18,motifY+1+bob,9,5,blue);}
 for(let i=0;i<7;i++)if((a.chapter>>i)&1)p(18+i%4*2,motifY+Math.floor(i/4)*2+bob,1,1,trim);
 if(rider){
  const ry=shape==='horn'?0:shape==='beetle'?1:-2;
  B([[18,11+ry],[21,9+ry],[25,10+ry],[28,14+ry],[27,20+ry],[23,22+ry],[18,20+ry],[17,15+ry]],ink);
  B([[19,12+ry],[22,11+ry],[25,12+ry],[26,15+ry],[25,20+ry],[20,20+ry],[19,17+ry]],blue);
  p(19,12+ry+bob,3,3,blueHi);p(22,15+ry+bob,1,4,gold);
  B([[19,20+ry],[24,20+ry],[26,25+ry],[23,27+ry],[20,24+ry]],ink);p(23,24+ry+bob,4,2,tack);
  B([[18,6+ry],[20,3+ry],[24,3+ry],[27,6+ry],[26,10+ry],[23,12+ry],[20,11+ry]],ink);
  B([[20,6+ry],[22,4+ry],[25,6+ry],[25,9+ry],[23,10+ry],[21,9+ry]],back?'#5c4334':skin);
  p(20,4+ry+bob,5,2,'#4f3b30');if(look){p(18,2+ry+bob,10,4,look.hat.palette[1]);p(19,2+ry+bob,8,2,look.hat.palette[0]);p(18,6+ry+bob,10,1,look.hat.palette[3]);p(23,24+ry+bob,4,2,look.boots.palette[0])}if(!back)p(24,8+ry+bob,1,1,ink);
  B([[25,14+ry],[28,13+ry],[31,16+ry],[34,16+ry],[34,18+ry],[30,18+ry],[26,17+ry]],ink);p(30,16+ry+bob,3,2,skin);p(33,17+ry+bob,3,1,tack);
 }return true
}
