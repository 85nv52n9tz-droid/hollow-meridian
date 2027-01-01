// Original approved riverbank trial rendering, now driven solely by the real
// campaign session. No separate timer, inventory, random seed or catch logic.
import {drawFishSpecimen} from './fishing-art.mjs';
const W=600,H=390,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lanePoint=i=>[{x:327,y:256},{x:412,y:180},{x:491,y:105}][i];
let artist;
function createArtist(){
 let c,backgroundTime=null;
 const background=document.createElement('canvas');background.width=W;background.height=H;const bc=background.getContext('2d');
 function path(points,fill,stroke,width=1){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
function line(points,color,width=1){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.stroke()}
function ellipse(x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,rx,ry,0,0,6.283);c.fillStyle=color;c.fill()}
function ring(x,y,r,alpha=.6){c.save();c.globalAlpha=alpha;c.strokeStyle='#d1ecdc';c.lineWidth=1.6;c.beginPath();c.ellipse(x,y,r,r*.30,0,0,Math.PI*2);c.stroke();c.restore()}
const hash=(n)=>{const x=Math.sin(n*73.37)*43758.5453;return x-Math.floor(x)};
// Original procedural pixel art. Seeded static texture/rubble is baked once,
// while surface glints, reeds, reflected shadows and the hooked wake move.
const pixelLayer=document.createElement('canvas');pixelLayer.width=W;pixelLayer.height=H;const px=pixelLayer.getContext('2d');
const palette={
 gravel:['#a99d73','#bcae82','#c9b78a','#8c8868','#7b825f','#c6ba99'],
 stone:['#6d7770','#81877a','#a6aa91','#858e79','#b2ad95'],
 reeds:['#384f41','#486747','#587952','#7c8d57','#a3a063','#b5b67b']
};
function pixelRock(ctx,x,y,size,seed){
 const f=(n,a=0)=>hash(seed+n+a);const w=Math.ceil(size*(.65+f(4)*.6)),h=Math.max(3,Math.ceil(size*.47));
 ctx.fillStyle='#293e3570';ctx.fillRect(x+3,y+h-1,w,3);ctx.beginPath();ctx.moveTo(x,y+h-2);ctx.lineTo(x+2,y+2);ctx.lineTo(x+w*.37,y);ctx.lineTo(x+w-2,y+2);ctx.lineTo(x+w,y+h-1);ctx.lineTo(x+w*.75,y+h+1);ctx.lineTo(x+2,y+h+1);ctx.closePath();ctx.fillStyle=palette.stone[Math.floor(f(5)*palette.stone.length)];ctx.fill();
 ctx.fillStyle='#c2bf9c';ctx.fillRect(x+Math.floor(w*.24),y+1,Math.max(1,Math.floor(w*.53)),2);ctx.fillStyle='#505e52';ctx.fillRect(x+Math.floor(w*.32),y+h-1,Math.floor(w*.60),2);
 if(size>10){ctx.fillStyle='#6c8054';ctx.fillRect(x+1,y+h-1,Math.floor(w*.25),2);ctx.fillRect(x+4,y+h-2,2,2)}
}
function reed(ctx,x,y,h,seed,sway=0){
 const bend=Math.round((hash(seed)*12-6)+sway),color=palette.reeds[Math.floor(hash(seed+3)*palette.reeds.length)],sx=x;
 ctx.fillStyle='#294a4160';ctx.fillRect(x-3,y-1,7,2);
 for(let j=0;j<h;j+=2){const u=j/h,bx=Math.round(sx+bend*u*u);ctx.fillStyle=j%7===0?'#526e4b':color;ctx.fillRect(bx,y-j,2,3);
  if(j>h*.20&&j<h*.62&&j%8===0){const dir=seed%2?1:-1;ctx.fillRect(bx,y-j,4,1);ctx.fillRect(bx+dir*3,y-j-2,5,1);ctx.fillRect(bx+dir*6,y-j-4,3,1);}
 }
 const tip=Math.round(sx+bend);if(seed%4===0){ctx.fillStyle='#594a32';ctx.fillRect(tip-1,y-h-6,4,7);ctx.fillStyle='#9c8654';ctx.fillRect(tip,y-h-6,1,4)}
 else{ctx.fillStyle='#b5b77c';ctx.fillRect(tip,y-h-1,2,4)}
}
(function bake(){
 // Riparian sand and silt follow the actual shoreline rather than a rectangle.
 const boundary=x=>255+x*.193+Math.sin(x*.013)*9;
 for(let i=0;i<3500;i++){const x=Math.round(hash(i+811)*W),y=Math.round(264+hash(i+210)*H*.4);if(y<boundary(x)||y>=H)continue;px.fillStyle=palette.gravel[Math.floor(hash(i+730)*6)];px.globalAlpha=.42+hash(i+29)*.25;px.fillRect(x,y,1+Math.floor(hash(i)*4),1+Math.floor(hash(i+27)*2))}
 px.globalAlpha=1;
 for(let i=0;i<420;i++){const x=Math.round(hash(i+920)*W),y=Math.round(30+hash(i+930)*35);px.globalAlpha=.28;px.fillStyle=palette.gravel[i%6];px.fillRect(x,y,2+i%4,1+i%2)}
 px.globalAlpha=1;
 for(let i=0;i<66;i++){const x=Math.round(hash(i+1291)*W),y=Math.round(boundary(x)+4+hash(i+15)*17);if(y>H-2||x<160&&y>285&&y<351)continue;pixelRock(px,x,y,4+Math.floor(hash(i+74)*13),i+125);}
 for(let i=0;i<34;i++){const x=Math.round(hash(i+347)*W),y=56+Math.round(hash(i+25)*13);pixelRock(px,x,y,3+Math.floor(hash(i+77)*8),i+55)}
 // Far-bank alder clusters anchor the marsh in the same visual language
 // as the game's woodland tiles: irregular stepped canopies, visible trunks
 // and muted, broken silhouettes reflected in shallow water.
 for(let i=0;i<9;i++){const x=Math.round(hash(i+990)*W),y=24+Math.round(hash(i+998)*22),r=8+Math.floor(hash(i+985)*12);
  px.fillStyle='#534b36';px.fillRect(x-1,y-6,3,13);
  for(let k=0;k<55;k++){const ox=Math.round((hash(i*83+k+661)-.5)*r*2/3)*3,oy=Math.round((hash(i*91+k+125)-.5)*r*1.5/3)*3;if(ox*ox+oy*oy>r*r)continue;px.fillStyle=['#314f41','#3f654b','#597d53','#76905a','#93a16a'][(k+i)%5];px.fillRect(x+ox,y-r*.65+oy,4+k%3,3+k%2);}
  px.globalAlpha=.11;for(let j=0;j<9;j++){px.fillStyle=j%3?'#3a6453':'#688570';px.fillRect(x-r*.5+j%3*2,69+j*3,Math.max(2,r-j),1)}px.globalAlpha=1;
 }
 // Sparse grass patches and darker moist contours under the clumps.
 for(let i=0;i<75;i++){const x=Math.round(hash(i+454)*W);const y=Math.round(boundary(x)+10+hash(i+909)*23);if(y>H||x<160&&y>284&&y<350)continue;px.fillStyle='#46654c66';px.fillRect(x-2,y,7,2);for(let j=0;j<4;j++){const h=2+Math.floor(hash(i+j+44)*5);px.fillStyle=palette.reeds[(i+j)%6];px.fillRect(x+j,y-h,1,h)}}
 // Gentle water stipple. Its tiny fixed details support moving wave bands.
 for(let i=0;i<850;i++){const x=Math.round(hash(i+2102)*W),y=Math.round(75+hash(i+4532)*260);if(y>boundary(x)-7)continue;px.globalAlpha=.08+hash(i+45)*.09;px.fillStyle=i%4?'#e3f2cc':'#174b52';px.fillRect(x,y,1+Math.floor(hash(i+91)*5),1)}
 px.globalAlpha=1;
})();
function detailedShore(time){
 c.drawImage(pixelLayer,0,0);
 // Layered pixel reeds with small rhythmic wind offsets and water reflections.
 for(let i=0;i<48;i++){const x=Math.round(hash(i+116)*W),y=57+Math.round(hash(i+17)*12),h=11+Math.round(hash(i+18)*26),sway=Math.sin(time*.75+i*.56)*3;
  c.globalAlpha=.23;for(let j=2;j<h*.46;j+=4){c.fillStyle='#324f47';c.fillRect(x+Math.round(sway+j*.16),y+j,2+(i%2),2)}c.globalAlpha=1;reed(c,x,y,h,i,sway)}
 for(let i=0;i<29;i++){const x=Math.round(hash(i+2001)*W),y=Math.round(268+x*.19+hash(i+54)*13);if(y>H-5||x<160&&y>289&&y<348)continue;for(let j=0;j<3;j++)reed(c,x+j*3,y+2*(j%2),14+Math.floor(hash(i+4+j*6)*18),i*5+j,Math.sin(time*.75+i+j*.2)*3);}
 // A broken column of reflected light drifts slowly across the surface.
 for(let i=0;i<22;i++){const y=94+i*7,x=380+(hash(i+118)-.5)*(62+i*2)+Math.sin(time*.72+i*.8)*8;const alpha=.035+Math.max(0,Math.sin(time*.9+i))*.075;c.fillStyle='rgba(244,235,175,'+alpha+')';c.fillRect(Math.round(x),Math.round(y),5+Math.floor(hash(i+13)*15),2)}
 // Sun-glints pulse in short moving strips; not a flat color wash.
 for(let i=0;i<36;i++){const y=94+(i*23)%210,x=(hash(i+781)*W+time*(2+i%5))%W;const shimmer=.13+Math.max(0,Math.sin(time*1.12+i*.87))*.24;c.fillStyle='rgba(219,239,214,'+shimmer+')';c.fillRect(Math.round(x),Math.round(y),3+i%10,1);if(i%3===0)c.fillRect(Math.round(x+11),Math.round(y+3),4+i%6,1)}
}

function scenery(time){
 let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#344f5b');g.addColorStop(.24,'#527b79');g.addColorStop(.64,'#438587');g.addColorStop(1,'#a6b18d');c.fillStyle=g;c.fillRect(0,0,W,H);
 // Glimpses of the actual bank's upper edge; warm morning haze behind reed beds.
 path([[0,8],[32,15],[67,8],[112,18],[156,9],[205,14],[264,4],[301,12],[354,4],[412,17],[466,8],[534,15],[600,7],[600,66],[547,54],[482,64],[431,48],[358,61],[285,46],[223,55],[150,44],[81,53],[0,69]],'#536753');
 path([[0,36],[52,33],[97,45],[165,33],[219,41],[285,35],[356,48],[423,31],[486,43],[549,34],[600,44],[600,71],[540,64],[480,76],[421,60],[356,67],[276,58],[212,70],[145,61],[82,72],[0,78]],'#a7ae82');
 for(let i=0;i<86;i++){const x=hash(i+9)*W,y=46+hash(i+90)*20,L=10+hash(i+330)*25;c.strokeStyle=i%3===0?'#c6bc87':'#71865e';c.lineWidth=1.5;c.beginPath();c.moveTo(x,y+2);c.quadraticCurveTo(x+3,y-L/2,x+Math.sin(i+time*.8)*5,y-L);c.stroke()}
 for(let i=0;i<26;i++){const y=78+(i*29)%256,x=(i*107+time*(2+((i%4)*3)))%W;ellipse(x,y,19+i%7*8,1.3+i%4*.55,i%3?'#bdebd629':'#194c5c25')}
 for(let i=0;i<120;i++){const y=70+hash(i+71)*270,x=(hash(i+90)*W+time*(2+hash(i)*7))%W,l=6+hash(i+33)*22;line([[x,y],[x+l*.4,y-1],[x+l,y]],i%7===0?'#ebf5c955':'#d1edcf23',1)}
 // Faint reflected reeds, water depth shelves and slow lily clusters.
 for(let i=0;i<11;i++){const x=hash(i+150)*W,y=79+hash(i+188)*29;line([[x,y],[x+Math.sin(time+i)*2,y+18+hash(i)*12]],'#47695a40',2)}
 for(const [x,y,n]of[[530,90,6],[90,111,5],[565,220,7]])for(let i=0;i<n;i++){const dx=(hash(i+x)-.5)*48,dy=(hash(i+y)-.5)*20;ellipse(x+dx,y+dy,6+i%4,3+i%3,'#648963');path([[x+dx,y+dy],[x+dx+7,y+dy-3],[x+dx+7,y+dy+1]],'#496d60');if(i===n-1)ellipse(x+dx,y+dy-1,3,1.6,'#e8bfa4')}
 // A irregular near shoreline: wet silt, bank grasses, cobbles.
 const coast=[[0,255],[70,264],[116,294],[160,308],[210,326],[270,339],[330,352],[405,358],[483,369],[600,370],[600,H],[0,H]];
 path(coast,'#869471');path(coast.map(([x,y],i)=>[x,i<10?y+7:y]),'#b6a77c');path(coast.map(([x,y],i)=>[x,i<10?y+20:y]),'#526b4c');
 for(let i=0;i<58;i++){let x=hash(i+400)*W,y=258+x*.20+hash(i+800)*30;if(y>H)continue;ellipse(x,y,2+hash(i)*6,1+hash(i+1)*3,['#c8b991','#78816b','#687661','#b3a67c'][i%4])}
 for(let i=0;i<18;i++){let x=i*35+2,y=270+x*.19+hash(i)*13;if(y>H-4)continue;for(let j=0;j<4;j++){const lean=Math.sin(time*.9+i+j)*4;c.strokeStyle=j%2?'#95a062':'#58744e';c.lineWidth=2;c.beginPath();c.moveTo(x+j*3,y);c.quadraticCurveTo(x+j*3+lean,y-14,x+j*4+lean,y-26-hash(i+j)*15);c.stroke()}}
 detailedShore(time);
 // Weathered wooden pier, anchored to the foreground bank.
 path([[24,290],[105,277],[154,314],[72,347],[24,344]],'#463f32','#263a39',2);
 for(let i=0;i<6;i++){const y=291+i*8;path([[27,y],[103+i*7,y-11],[116+i*7,y-5],[34,y+7]],i%2?'#b29365':'#967d59','#766043',1)}
 // Grain lines, knots, chipped plank corners and tiny nail heads.
 for(let i=0;i<6;i++){const y=291+i*8;for(let j=0;j<3;j++){const x=42+hash(i*29+j)*56;line([[x,y-1],[x+12+hash(i+j)*15,y-3]],i%2?'#ddba8277':'#674e3b85',1)}ellipse(36,y+1,1.2,1.2,'#394239');ellipse(97+i*6,y-8,1.2,1.2,'#394239')}
 for(const [x,y]of[[29,288],[106,276],[72,345],[155,314]]){c.fillStyle='#6e5940';c.fillRect(x-4,y-9,8,15);ellipse(x,y-9,4,2,'#cfb17b')}
}
function draw(time,now,f,b,visual,held,receipt,reduced){
 // Shore vegetation and reflections animate at a gentler rate. The rod,
 // bobber, line and real tension gameplay remain at the main frame rate.
 const dest=c;if(backgroundTime===null||backgroundTime!==0&&reduced||!reduced&&Math.abs(now-backgroundTime)>=67){c=bc;scenery(time);backgroundTime=reduced?0:now;c=dest}dest.drawImage(background,0,0);const t=f.session,lane=lanePoint(f.lane),hooked=t?.phase==='reel',strain=t?.tension??(.26+visual.charge*.35),pull=hooked?Math.sin((t.challenge?.stageElapsed||0)*6+(t.challenge?.stage||0))*5:0;
 const aim=f.lane,castFrom={x:113,y:270},casting=now-(t?.elapsed||0)*1000,castPower=visual.power??.5,landMoment=receipt?.showAfter?receipt.showAfter-750:now;
 let bob=lane;if(!t&&!receipt){for(let i=0;i<3;i++){const q=lanePoint(i);ring(q.x,q.y,i===aim?18:8,i===aim?.95:.30);if(i===aim){ring(q.x,q.y,27,.45);line([[q.x-5,q.y],[q.x+5,q.y]],'#f4dc96',1);line([[q.x,q.y-5],[q.x,q.y+5]],'#f4dc96',1)}}}
 if(t){if(t.phase==='cast'){const p=reduced?1:clamp((now-casting)/720,0,1);bob={x:castFrom.x+(lane.x-castFrom.x)*p,y:castFrom.y+(lane.y-castFrom.y)*p-Math.sin(p*Math.PI)*(35+castPower*65)}}else if(hooked){const progress=1-t.stamina,force=(b.low+b.high)/2-.5;bob={x:lane.x+(220-lane.x)*progress+force*72*(1-progress)+pull*(1-progress),y:lane.y+(285-lane.y)*progress+Math.sin(time*8)*3+Math.abs(strain-(b.low+b.high)/2)*15};}else bob={x:lane.x,y:lane.y+Math.sin(time*17)*5}}
 if(receipt){bob={x:220,y:285};const jump=reduced?1:clamp((now-landMoment)/750,0,1);if(jump<1){c.save();c.globalAlpha=1-jump*.4;drawFishSpecimen(c,receipt.fish,184,258-Math.sin(jump*Math.PI)*84,76,45);c.restore();ring(220,285,20+jump*40,1-jump)}}
 // The rod tip bends in the actual line-tension direction. Pull, slack and
 // capture progress are derived from the unchanged campaign session state.
 const rodTip={x:111+strain*38+(hooked?pull*1.45:0),y:226+strain*33},base={x:52,y:342},mid={x:68+strain*16,y:258+strain*15};
 c.lineCap='round';c.strokeStyle='#30291f';c.lineWidth=9;c.beginPath();c.moveTo(base.x,base.y);c.quadraticCurveTo(mid.x,mid.y,rodTip.x,rodTip.y);c.stroke();c.strokeStyle='#d4b578';c.lineWidth=4;c.stroke();
 ellipse(62,325,11,12,'#514d3d');ellipse(62,325,7,8,'#cbb679');ellipse(62,325,3,4,'#47565b');const spoolAngle=held&&hooked?time*21:0;const sx=62+Math.cos(spoolAngle)*13,sy=325+Math.sin(spoolAngle)*7;line([[62,325],[sx,sy]],'#b7a878',3);ellipse(sx,sy,4,3,'#3f463d');path([[30,350],[50,327],[68,337],[58,359],[40,374]],'#9e7654','#4e4637',2);path([[28,350],[42,356],[59,379],[43,389],[11,369]],'#425b63','#293d40',2);
 if(t){const tight=hooked&&strain>b.high,slack=hooked&&strain<b.low,lineColor=tight?'#ef9c83':slack?'#b7c2b4':'#eadfb5';c.lineWidth=tight?1.9:1.3;c.strokeStyle=lineColor;c.beginPath();c.moveTo(rodTip.x,rodTip.y);const sag=hooked?Math.max(1,(1-strain)*35):9;c.quadraticCurveTo((rodTip.x+bob.x)/2,(rodTip.y+bob.y)/2+sag,bob.x,bob.y);c.stroke();
 if(t.phase!=='cast'||now-casting>630||reduced){ring(bob.x,bob.y,9+(t.phase==='bite'?Math.sin(time*12)*4:Math.sin(time*3)*2),.85);ring(bob.x,bob.y,18+Math.sin(time*4)*4,.4)}
 if(hooked){const dir=Math.sign((b.low+b.high)/2-strain)||1;ellipse(bob.x+dir*13,bob.y+8,22,6,'#143f45a6');path([[bob.x+dir*22,bob.y+8],[bob.x+dir*40,bob.y-1],[bob.x+dir*34,bob.y+8],[bob.x+dir*40,bob.y+17]],'#1a4c4baa');for(let i=0;i<8;i++){const q=(time*2.5+i*.13)%1;ellipse(bob.x+dir*(9+q*31),bob.y+Math.sin(i)*q*10,1.5*(1-q)+.3,.8,'rgba(225,249,225,'+(1-q)*.7+')')}// Fish's real pull/tension determines wake force, foam rings and droplets.
 const force=clamp(Math.abs(strain-(b.low+b.high)/2)*2+.35,0,1);
 for(let i=0;i<4;i++){const q=(time*(1.6+force)+i*.23)%1;ring(bob.x+dir*q*9,bob.y+q*3,10+q*(23+force*20),(1-q)*(.42+force*.28))}
 for(let i=0;i<13;i++){const q=(time*(2.8+force*2)+i*.077)%1,dx=dir*(5+hash(i+99)*36)*q,dy=-Math.sin(q*Math.PI)*(5+force*14+hash(i)*9);c.fillStyle='rgba(231,249,226,'+(1-q)*(.52+force*.32)+')';c.fillRect(Math.round(bob.x+dx),Math.round(bob.y+dy),i%3===0?3:2,2)}
 if(tight)ring(bob.x,bob.y,28,.84)}
 ellipse(bob.x,bob.y-5,4.2,8.3,'#ede9cf');c.fillStyle='#c7674a';c.fillRect(bob.x-4,bob.y-6,8,4);line([[bob.x,bob.y-12],[bob.x,bob.y-17]],'#dbab64',1.8);
 }
}

 return (canvas,f,band,now,visual,held,receipt,reduced)=>{
  c=canvas.getContext('2d');
  if(!c)return;
  draw(reduced?0:now/1000,now,f,band,visual,held,receipt,reduced);
 };
}
export function drawRiverbank(canvas,f,band,now,visual={},held=false,receipt=null,reduced=false){
 artist??=createArtist();artist(canvas,f,band,now,visual,held,receipt,reduced);
}
