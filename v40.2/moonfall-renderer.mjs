import {appearanceImage} from './wardrobe.mjs';
import {speciesArt,speciesFrame,preloadSpecies} from './battle-species-art.mjs';
export function createMoonfall(cv){
const ctx=cv.getContext('2d'),sin=Math.sin,cos=Math.cos,pi=Math.PI,cl=x=>Math.max(0,Math.min(1,x)),ease=x=>cl(x)**2*(3-2*cl(x)),bg=document.createElement('canvas')
bg.width=360;bg.height=420
let c=bg.getContext('2d'),seed=71
function rand(n){return (seed=seed*16807%2147483647)/2147483647*n}
function rect(x,y,w,h,k){c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))}
function oval(x,y,r,h,k){c.fillStyle=k;c.beginPath();c.ellipse(x,y,r,h,0,0,7);c.fill()}
function glow(x,y,r,k){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,k);g.addColorStop(1,'transparent');rect(x-r,y-r,r*2,r*2,g)}
let sky=c.createLinearGradient(0,0,0,230)
;['#101635','#36477c','#b6809c','#ffc799'].forEach((k,i)=>sky.addColorStop(i/3,k));rect(0,0,360,420,sky)
for(let i=0;i<200;i++)rect(rand(360),rand(140),1,1,'#fff6ceaa')
glow(169,88,85,'#ffdbab');oval(169,88,29,26,'#fff3cd')
for(let i=0;i<130;i++)rect(rand(360),70+rand(85),rand(68),rand(3),'#ffcfbf40')
for(let j=0;j<3;j++)for(let x=0;x<360;x++){let y=142+j*23+sin(x/22+j)*14+cos(x/13)*8+rand(6);rect(x,y,1,90,['#655980','#424878','#27385e'][j])}
for(let x of [18,48,66,254,271,290,313]){
let y=72+rand(60);rect(x,y,19,125,'#283358');rect(x,y,4,114,'#534969')
for(let i=0;i<32;i++)rect(x+8-i*.37,y-32+i,1+i*.74,1,'#1b294c')
rect(x+8,y-44,1,15,'#162345');rect(x+9,y-43,10,5,'#bc655c')
for(let i=0;i<9;i++)rect(x+3+i%3*5,y+6+Math.floor(i/3)*12,2,5,rand(1)<.5?'#ffcb83':'#111d40')}
rect(0,192,360,70,'#347097')
for(let i=0;i<1200;i++){let x=rand(360);rect(x,192+rand(60),rand(15),1,Math.abs(x-165)<rand(49)?'#ffdb9866':'#93d3dd40')}
for(let x=0;x<360;x+=47){rect(x,152,7,58,'#172747');for(let i=0;i<40;i++)rect(x+7+i,152,1,33-Math.sqrt(400-(i-20)**2), '#172747');rect(x,151,47,2,'#be8481');rect(x,146,4,6,'#162445')}
for(let side of [0,1]){c.save();if(side){c.translate(360,0);c.scale(-1,1)}
for(let n=0;n<18;n++){let x=rand(90),h=rand(80)+135-x;rect(x,233-h,3,h,'#0b2033');for(let i=0;i<h;i++){let w=(i%24+i*.12)*.65;rect(x-w,232-h+i,2*w,2,rand(1)<.15?'#225063':'#102f43')}}
for(let y=0;y<250;y+=13){rect(0,y,26,12,'#16253e');rect(23,y,4,12,'#485375');rect(1,y,25,2,'#334361')}
for(let i=0;i<450;i++){let x=rand(110);rect(x,rand(65)-x*.42,rand(13),rand(10),['#152540','#234361','#34636a'][i%3])}
c.restore()}
rect(0,236,360,184,'#101d36')
for(let y=236;y<420;){let h=9+(y-236)*.09;for(let x=-rand(54);x<360;){let w=27+rand(42);rect(x,y,w-2,h-1,['#344667','#374f70','#455679','#324964'][Math.floor(rand(4))]);rect(x,y,w-2,1,'#8993ac');for(let i=0;i<13;i++)rect(x+rand(w-6),y+rand(h),rand(7),2,'#10193733');x+=w}y+=h}
for(let r of [106,101,75,27]){c.strokeStyle='#dcbb8655';c.beginPath();c.ellipse(180,318,r,r*.45,0,0,7);c.stroke()}
for(let x of [37,322]){rect(x-4,189,8,52,'#131d35');rect(x-9,207,18,21,'#13213c');rect(x-6,209,12,15,'#ffb748');rect(x-1,208,2,17,'#974835');glow(x,216,45,'#ff973bab')}
for(let i=0;i<1500;i++){let x=rand(360),y=420-rand(62)*Math.abs(x-180)/180;rect(x,y,3,rand(14),['#0b1d31','#113347','#235765','#488475','#ffc66e'][Math.floor(rand(4.1))])}
c=ctx;c.imageSmoothingEnabled=false
const art=['cael','iona','taran','glass-keeper','glass-wisp','glass-mite','road-raider','mire-sprite'].map(n=>{let img=new Image;img.src=new URL('./moonfall/'+n+'-idle.png',import.meta.url).href;return img})
function marker(i,x,y,scale=1,row=null){
 c.save();c.translate(x,y);c.scale(scale,scale);c.fillStyle=i<3?'#213b55':'#482b54';c.strokeStyle=i<3?'#ffce70':'#ff8ab6';c.lineWidth=2;
 c.beginPath();c.ellipse(0,-30,17,23,0,0,7);c.fill();c.stroke();c.beginPath();c.ellipse(0,-54,10,11,0,0,7);c.fill();c.stroke();
 c.restore();
}
// Separate the weapon arm and feet around the original sprite's joints.
function rig(i,x,y,step,lift,lean,arm,scale=1,row=null,attacking=false){
 let exact=null;try{exact=row?speciesFrame(row,attacking)||speciesFrame(row,false):null}catch(error){/* Loading optional creature art cannot interrupt any actor. */}
 if(i>=3&&exact){const size=(exact.spec.size??[.77,.7,.77,1,.73,.57,.64,.7][i])*scale;c.save();c.translate(x,y);c.rotate(Math.max(-.16,Math.min(.16,lean*.36)));c.scale(size,size*aspect);c.drawImage(exact.img,-72,-132-Math.min(3,Math.abs(step)*2));c.restore();return;}

let img=art[i];
 if(i===0){try{img=appearanceImage('battle',attacking)||img}catch(error){/* Base sprite remains available even if customizing the art fails. */}}
 const imageReady=im=>im&&(im instanceof HTMLCanvasElement?im.width>0&&im.height>0:im.complete&&im.naturalWidth>0);
 if(!imageReady(img)){img=art[i];if(!imageReady(img)){marker(i,x,y,scale,row);return;}}
if(i===0&&img!==art[i]){c.save();c.translate(x,y);c.rotate(Math.max(-.16,Math.min(.16,lean*.36)));c.scale(.77*scale,.77*scale*aspect);c.drawImage(img,-72,-132-Math.min(3,Math.abs(step)*2));c.restore();return;}
c.save();c.translate(x,y);let size=[.77,.7,.77,1,.73,.57,.64,.7][i]*scale;c.scale(size,size*aspect);c.translate(-76,-132)
let foot=[110,120,116,106,112,114,112,113][i],ax=[69,61,58,57,59,101,80,94][i],ay=[61,63,57,74,78,84,72,83][i]
let path=new Path2D(['M0 0H50V58L67 60L69 79L60 94L0 115Z','M0 0H45V58L62 61L58 80L53 98H0Z','M0 0H50V52L61 54L55 75H49V136H0Z','M0 0H33V67L55 70L63 86L52 110H0Z','M0 0H34V70L59 74L50 99H0Z','M144 60L101 80L93 103L144 136Z','M144 52L87 72L73 77L83 91L144 103Z','M144 68L96 77L90 89L144 110Z'][i])
function part(a,b,w,h,p,q,r,hand=false){c.save();c.translate(p,q);c.rotate(r);c.translate(-p,-q);let mask=new Path2D(path);if(!hand)mask.rect(a,b,w,h);c.clip(mask,'evenodd');if(!hand){c.beginPath();c.rect(a,b,w,h);c.clip()}c.drawImage(img,0,0);c.restore()}
for(let j of [-1,1])part(j<0?0:76,foot,76,30,76+j*17,foot,step*j)
c.translate(76,foot);c.rotate(lean);c.translate(-76,-foot+lift)
part(0,0,144,foot+1,0,0,0)
oval(ax+2,ay+5,5,7,['#223344','#532944','#24303a','#455578','#8584be','#454582','#684639','#4b6334'][i])
part(0,0,0,0,ax,ay,arm,true);c.restore()}


const gold='#ffce70',ice='#89efff',mint='#69ffc8',pink='#ff8ab6',violet='#ce9cff',colors=[gold,pink,ice,violet,'#e995ff','#82baff','#ff865b','#a6ff87'];let aspect=1,low=false,lastPositions=[],lastRows=[],lastIds=[];
function ring(x,y,r,h,k,w=2,a=0,b=7){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.ellipse(x,y,r,h,0,a,b);c.stroke()}
function word(s,x,y,k,label=false){c.font=label?'bold 11px sans-serif':'bold 13px sans-serif';s=String(s??'');if(label){while(c.measureText(s).width>88&&s.length>2)s=s.slice(0,-2)+'…';let half=c.measureText(s).width/2+3;x=Math.max(half,Math.min(360-half,x))}c.textAlign='center';c.strokeStyle='#08142c';c.lineWidth=3;c.strokeText(s,x,y);c.fillStyle=k;c.fillText(s,x,y)}
// Each motion owns its contact time, pose curve and effect. Pose units are floor pixels and radians.
const pulse=(p,a,b)=>sin(pi*cl((p-a)/(b-a))),ramp=(p,a,b)=>ease((p-a)/(b-a))
function trail(x,y,X,Y,bend,width,k,t,tail=.43){
 if(t<=0||t>1+tail)return
 c.save();c.globalCompositeOperation='lighter';c.lineCap='round'
 let dx=X-x,dy=Y-y,l=Math.hypot(dx,dy)||1
 for(let pass of [2.4,1,.33]){
 c.globalAlpha=pass>1?.18:pass===1?.66:.93;c.strokeStyle=pass<1?'#fff7e7':k
 c.beginPath()
 for(let side of [1,-1])for(let n=0;n<=24;n++){
 let v=side===1?n/24:1-n/24,u=cl(t-tail+tail*v),d=bend*4*u*(1-u)+side*width*pass*sin(pi*v)*Math.min(1,u*10,(1-u)*10)
 c.lineTo(x+dx*u-dy*d/l,y+dy*u+dx*d/l)}
 c.closePath();c.fillStyle=c.strokeStyle;c.fill()}
 c.restore()
}
function curl(x,y,r,k,t,reverse=1){
 for(let n=0;n<3;n++){let a=t*5+n*2.094
 trail(x+cos(a)*r,y+sin(a)*r*.68,x+cos(a+2.3)*r,y+sin(a+2.3)*r*.68,-r*.62*reverse,1.9,k,.95,.94)}
}
function sparks(x,y,k,f,n=20,dist=43,up=0){
 if(f<=0||f>=1)return
 c.save();c.globalAlpha=1-f;c.globalCompositeOperation='lighter'
 for(let q=0;q<(low?5:n);q++){let a=q*2.4,r=dist*(.4+.6*sin(q*13)**2),u=x+cos(a)*r*ease(f),v=y+sin(a)*r*f+f*f*23-up*f
 c.beginPath();c.moveTo(u,v);c.lineTo(u-cos(a)*8*(1-f),v-sin(a)*8*(1-f));c.lineWidth=1+q%3*.48;c.strokeStyle=q%4?k:'#fff8e0';c.stroke();oval(u,v,1.2,1.2,k)}
 c.restore()
}
function burst(x,y,k,f){
 if(f<=0||f>=1)return
 c.save();c.globalAlpha=1-f;glow(x,y,54*(1-f)+1,k)
 ring(x,y,4+ease(f)*38,4+ease(f)*31,k,2.7*(1-f))
 ring(x,y,3+f*43,3+f*34,'#fff6dd',1)
 c.restore();sparks(x,y,k,f)
}
function bolt(x,y,X,Y,b,k,u){
 trail(x,y,X,Y,b,3,k,u,.42)
 if(u<0||u>1)return
 let dx=X-x,dy=Y-y,l=Math.hypot(dx,dy)||1,r=4*u*(1-u)*b,xx=x+dx*u-dy*r/l,yy=y+dy*u+dx*r/l
 glow(xx,yy,22,k);oval(xx,yy,4,4,'#fff7d9')
}
const motion=[
 {ms:2210,hit:.56,pose:(p,w,s)=>[.16*w-.48*s,1.8*w-1.15*s,4*w-2*s,0],fx:(x,y,X,Y,k,t)=>{trail(x+8,y-84,X-23,Y+21,40,5,k,t,.69);trail(x+7,y-75,X-18,Y+19,34,2,'#ffe5be',t-.06,.65)}},
 {ms:2440,hit:.62,pose:(p,w,s)=>[.09*w-.14*s,1.2*w+.62*s,-3*w,0],fx:(x,y,X,Y,k,t)=>{curl(x-25,y-56,14,k,t);bolt(x-25,y-56,X,Y,47,k,t)}},
 {ms:2540,hit:.61,pose:(p,w,s)=>[.35*w-.52*s,-.45*w+1.41*s,6*w,12*pulse(p,.31,.59)],fx:(x,y,X,Y,k,t)=>{trail(x+17,y-19,X-21,Y-28,-38,4,k,t,.72);if(t>1&&t<1.65)ring(X,Y+28,(t-1)*65,(t-1)*15,k,2)}},
 {ms:2680,hit:.64,pose:(p,w,s)=>[-.18*w+.35*s,-1.18*w+.72*s,7*w,29*pulse(p,.32,.64)],fx:(x,y,X,Y,k,t)=>{trail(x-4,y-95,X,Y+26,-20,6,k,t,.72);sparks(X,Y+31,k,(t-1)*1.6,28,56,39)}},
 {ms:2310,hit:.60,pose:(p,w,s)=>[-.28*w+.19*s,.9*w-.52*s,0,22*w],fx:(x,y,X,Y,k,t)=>{for(let q of [-1,1])bolt(x+8,y-32,X,Y,37*q,k,t)}},
 {ms:2060,hit:.51,pose:(p,w,s)=>[-.08*w+.17*s,-.68*w+.55*s,5*w,9*pulse(p,.23,.51)],fx:(x,y,X,Y,k,t)=>{for(let q of [-1,1])trail(x+6,y-23+q*23,X+10,Y-q*7,-q*17,3,k,t,.64)}},
 {ms:2280,hit:.55,pose:(p,w,s)=>[-.37*w+.46*s,-1.6*w+.8*s,3*s,19*pulse(p,.18,.49)],fx:(x,y,X,Y,k,t)=>{trail(X+22,Y-35,x+16,y-4,48,3.4,k,t,.84);trail(X+18,Y-26,x+10,y-8,32,1.7,k,t-.09,.74)}},
 {ms:2410,hit:.59,pose:(p,w,s)=>[.2*sin(p*13)*w,-.9*w+.35*s,4*w,4*s],fx:(x,y,X,Y,k,t)=>{bolt(x,y-34,X,Y,-64,k,t);if(t>.75&&t<1.65)curl(X,Y,21,k,t)}}
]
function draw(now,frame){
const {v,event,animationStart=now,low:renderLow=false}=frame;
const members=v.members||[], enemies=v.enemies||[v.enemy], ids=['cael','iona','taran',...enemies.map((e,i)=>e.id||('foe'+i))], slots=Object.fromEntries(ids.map((id,i)=>[id,i])),lookup=id=>slots[id==='enemy'?ids[3]:id], heroes=members.map(m=>lookup(m.id)).filter(i=>i!==undefined),foes=enemies.map((_,i)=>i+3),all=[...heroes,...foes], rows=[...['cael','iona','taran'].map(id=>members.find(m=>m.id===id)),...enemies],name=rows.map((m,i)=>m?.name||''),names=name, hp=rows.map(m=>m?.hp||0),max=rows.map(m=>m?.maxHp||1),alive=i=>hp[i]>0,actor=()=>lookup(v.activeActor),target=lookup(frame.targetId)||foes.find(alive),won=frame.victory?1:0, shield=rows.map(m=>m?.shield||0),
artTypes=['cael','iona','taran','glass-keeper','glass-wisp','glass-mite','road-raider','mire-sprite'],artId=rows.map((n,i)=>i<3?i:(speciesArt(n)?.family??Math.max(3,artTypes.indexOf(n?.art)))), pos=[[232,314],[296,247],[302,389],[99,305],[42,196],[48,392],[144,404],[143,194]];
// Real authoritative formation ranks. Ordinary non-positional battles keep
// their exact original coordinates; new rank movement animates a short step.
try{preloadSpecies(enemies)}catch{}
const rankShift={front:-45,mid:0,cover:32},rankProgress=event?.position?(renderLow?1:ease(cl((now-animationStart)/(frame.duration||1000)))):0;
if(v.position)for(let h of heroes){const role=ids[h],rank=v.position.ranks[role]||'mid';let offset=rankShift[rank]||0;if(event?.actor===role&&event.position){offset=(rankShift[event.position.from]||0)+(rankShift[event.position.to]-rankShift[event.position.from])*rankProgress;}pos[h][0]+=offset;}
if(foes.length<4)pos[3]=[114,311];if(foes.length<3)pos[4]=[49,392];
const motionMode=event?eventMode(event):null, slot=event?lookup(event.actor):null,targetSlot=event?lookup(event.target):null,hits=event?.hits||[event],targets=event?(hits.map(h=>lookup(h.target)).filter(i=>i!==undefined)):[],a0=event&&slot!==undefined?{i:slot,partner:event.partner?lookup(event.partner):undefined,m:motionMode,j:targetSlot??targets[0]??slot,targets:targets.length?targets:[slot],time:animationStart,dur:frame.duration||2200,dead:frame.impact?hits.filter(h=>h.defeated||h.damage>0&&!hp[lookup(h.target)]).map(h=>lookup(h.target)).filter(i=>i!==undefined):[],nums:Object.fromEntries(hits.map(h=>[lookup(h.target),event.armour&&h.target===event.armour.target?(event.armour.broken?'SHATTERED':'CRACKED'):h.heal?'+'+h.heal:h.damage?'−'+h.damage:''])),hit:frame.impact}:null;
const act=a0;low=renderLow;lastPositions=pos;lastRows=rows;lastIds=ids;
ctx.setTransform(cv.width/360,0,0,cv.height/420,0,0);ctx.imageSmoothingEnabled=false;

 aspect=Math.max(.78,Math.min(1.18,(cv.clientWidth||360)*420/((cv.clientHeight||420)*360)))
 let a=act,t=low?0:now/800,p=a?cl((now-a.time)/a.dur):0,i=a?.i,m=a?.m,j=a?.j,hit=m===7?0:m===0?motion[artId[i]].hit:.58,d=p-hit,victory=won>0||m===8,def=m>=1&&m<=3,team=m===6,sp=m===5||team,k=def?[null,gold,ice,mint][m]:team?gold:colors[artId[i]]
 
 let [X,Y]=pos[j??3];if(event?.action==='surge'&&event.aim&&v.position&&j<3){const rank=v.position.ranks[ids[j]]||'mid';X+=(rankShift[event.aim]||0)-(rankShift[rank]||0);}let zoom=low||!a||victory?0:sin(pi*p)*(sp?.088:.038)
 c.save();c.translate(-zoom*(X+180)/2+(low||def?0:sin(d*100)*2*pulse(d,0,.1)),-zoom*256);c.scale(1+zoom,1+zoom);c.drawImage(bg,0,0,360,236,0,0,360,181);c.drawImage(bg,0,236,360,184,0,181,360,239)
 if(v.position&&!victory){
 const aimed=v.position.aim;
 // Ground warning at each party member's aimed rank, no off-screen geometry.
 for(const h of heroes){const role=ids[h],rank=v.position.ranks[role]||'mid',x=pos[h][0],y=pos[h][1];if(!alive(h))continue;
  if(rank==='cover'){oval(x,y,27,7,'#75b8ff40');ring(x,y,28,7,ice,1);}
  if(aimed){const ax=x-(rankShift[rank]||0)+(rankShift[aimed]||0);oval(ax,y,25,8,'#ff625b5a');ring(ax,y,27,7,'#ffad95',1.5);}
  if(!a&&h===actor())for(const q of ['front','mid','cover']){const ax=x-(rankShift[rank]||0)+(rankShift[q]||0);if(q!==rank)ring(ax,y,15,4,'#f4d68964',1);}
 }
}
 if(sp)rect(0,0,360,420,'rgba(4,7,35,'+(.41*sin(pi*p))+')')
 for(let n=0;n<37;n++)oval((n*137+sin(t+n)*10+360)%360,390-(n*79+t*8)%330,1,1,'#ffe6a5aa')
 let actors=all.slice().sort((l,r)=>pos[l][1]-pos[r][1]);if(a)actors=actors.filter(h=>h!==i).concat(i)
 let effects=[]
 for(let h of actors){
 let [x,y]=pos[h],enemy=h>2,active=a&&(i===h||a.partner===h||team&&!enemy&&a.partner===undefined),dead=a?.dead.includes(h),hurt=a?.targets.includes(h)&&!def&&m!==8&&m!==9&&!event?.effects?.includes('line evaded')&&!(artId[i]===7&&m===5)?pulse(d,0,.18):0,dir=enemy?1:-1
 if(!alive(h)&&!dead||won&&enemy)continue
 let walk=!low&&active&&!victory&&(m===0&&![1,4,7].includes(artId[h])||m===5&&[0,5,6].includes(artId[h])||team&&artId[h]===0)
 let arrival=hit-[.12,0,.065,.028,0,.036,.078,0][artId[h]],depart=artId[h]===5?.13:artId[h]===3?.26:.1
 let run=walk?ramp(p,depart,arrival)*(1-ramp(p,hit+.09,.97)):0
 let dx=X-dir*(artId[h]===5?34:artId[h]===3?61:48)-x,dy=Y-y,step=walk?sin(run*Math.hypot(dx,dy)/8)*Math.min(1,run*8,(1-run)*8):0
 if(m===9&&active&&!low)step=sin(rankProgress*7*pi)*.7; x+=dx*run-dir*hurt*8;y+=dy*run
 let death=dead?cl(d/(m===7?.85:1-hit-.02)):0,sz=artId[h]===3&&foes.length>2?.84:1
 oval(x,y,enemy?artId[h]===3?35:21:26,5,'#04122a99')
 if(!a&&!won&&(h===target||h===actor()))ring(x,y,enemy?27:29,6,enemy?pink:gold,1.5)
 if(enemy&&!victory&&!dead&&!run){let top=y-([0,0,0,105*sz,61,51,62,58][artId[h]]*aspect)-7
 rect(x-21,top,42,5,'#11142b');rect(x-20,top+1,40*hp[h]/max[h],3,['Lead','Boss'].includes(rows[h]?.role)?gold:'#ff897f');if(!a)word((['Lead','Boss'].includes(rows[h]?.role)?'★ ':'')+(names[h].length>14?names[h].slice(0,13)+'…':names[h]),x,top-4,h===target?gold:'#fff',true);
 const plate=rows[h]?.armour;if(plate){const n=event?.armour?.target===ids[h]&&frame.impact?event.armour.remaining:plate.remaining;for(let q=0;q<plate.max;q++){const xx=x-20+q*21;rect(xx,top+6,19,5,'#172332');rect(xx+1,top+7,17,3,q<n?'#dca75c':'#6d797d');if(q>=n){rect(xx+8,top+6,2,5,'#172332');}}}}
 let cheer=victory&&!low?Math.max(0,sin(t*6+h)):0,bob=sin(t*3+h),w=active&&!victory&&m!==7?pulse(p,.01,hit+.02):0,s=active&&!victory&&m!==7?ramp(d,-.135,0)*(1-ramp(d,.035,.24)):0
 let [lean,arm,lift,jump]=motion[artId[h]].pose(p,w,s)
 if(low||!active||victory||m===7)lean=arm=lift=jump=0
 else if(m===9)[lean,arm,lift,jump]=[.09*step,.12*step,0,0]
 else if(def||m===4)[lean,arm,lift,jump]=m===1?[-.26*(w+s),.65*(w+s),6*w,0]:[.1*w,.93*w+.6*s,-2*w,0]
 else if(sp){if(artId[h]===0){jump=34*pulse(p,.25,.58);arm=2.45*w-1.1*s}else if(artId[h]===2){arm=.62*w-1.16*s;lift=6*s;jump=0}else if(artId[h]===3){jump=8*w;arm=-1.6*w+.7*s;lift=8*s}else if(artId[h]===5){jump=48*pulse(p,.24,.58);arm=-1.1*w+.94*s;lean=.6*w-.3*s}else if(artId[h]===6){jump=12*pulse(p,.25,.48);arm=1.38*w-1.18*s;lean=-.27*w+.51*s}else if(artId[h]===7){jump=9*w;arm=1.2*w-.7*s}else jump=14*w}
 y-=Math.abs(step)*5+cheer*11+(artId[h]===4?6+3*bob:0)+jump
 c.save()
 if(dead){c.globalAlpha=1-death;y+=artId[h]===4?-death*53:death*20}
 rig(artId[h],x,y,step*.71,1+bob+lift,lean+dir*(.12*run-.26*hurt+.46*death),.05*bob+step*.39+cheer*1.22+arm,sz*(1-death*.64),enemy?rows[h]:null,!!(active&&!low&&p>.20&&p<.76&&!victory&&!dead))
 c.restore()
 if(dead)sparks(x,y-33,colors[artId[h]],death,42,54,[0,0,0,23,85,17,47,66][artId[h]])
 if(shield[h]||def&&a.targets.includes(h)){
 let r=def?ease(p*4):1
 if(m===3){for(let n=0;n<4;n++)trail(x-13+n*7,y,x+5+n*6,y-78,14*sin(n+3*p),2,mint,(p*1.7+n*.32)%1.4);glow(x,y-32,36,'#44ffa866')}
 else if(m===1&&active||shield[h]===.8){glow(x-23,y-35,35,'#ffc85666');for(let z of [0,6])trail(x-12+z,y-76,x-10+z,y,29,2.6,gold,1,.99)}
 else{glow(x,y-37,48,'#65e8ff55');ring(x,y-37,31*r,44*r,ice,1.25);curl(x,y-34,34*r,ice,t*.3)}}
 if(active&&!victory&&m!==7&&m!==9&&!def){
 let K=colors[artId[h]],u=1+d/(artId[h]===1||artId[h]===4||artId[h]===7||m===4?.34:.18),tx=X,ty=Y-(j===3?42:32)
 if(w>.05)glow(x+dir*16,y-45,w*32+1,K+'96')
 effects.push(()=>{
 if(m===0)motion[artId[h]].fx(x,y,tx,ty,K,u)
 else if(m===4){if(p<.62)curl(x-21,y-46,20*w,K,p);for(let q of [-1,0,1])bolt(x-21,y-46,tx,ty,32*q,K,u)}
 else if(artId[h]===0){motion[0].fx(x,y,tx,ty,K,u);trail(x+25,y-6,tx-28,ty-36,-50,4,'#ffe2a1',u-.08,.84)}
 if(sp)for(let z of a.targets){
 let [xx,yy]=pos[z],f=1+d/.3
 if(artId[h]===1){for(let q of [-1,1])bolt(xx+q*44,yy-175,xx,yy-30,22*q,K,f)}
 if(artId[h]===2){for(let q of [-1,1])trail(xx+q*34,yy,xx-q*6,yy-86,23*q,4,K,1+d/.15,.83);if(d>-.28&&d<.19)ring(xx,yy,30,7,K,1.5)}
 if(artId[h]===3){if(d<0)curl(xx,yy-27,38*w,K,p);for(let q of [-1,0,1])bolt(x+28,y-68,xx,yy-32,q*44,K,f)}
 if(artId[h]===5){for(let q of [-1,1])trail(xx+q*42,yy-103,xx,yy-10,-q*32,5,K,1+d/.21,.8);sparks(xx,yy,K,d/.28,24,56,43)}
 if(artId[h]===6)for(let q of [-1,1])trail(xx-36,yy-36+q*34,xx+36,yy-36-q*34,10*q,3.5,K,1+d/.21+q*.16,.81)
 if(artId[h]===7){curl(xx,yy-30,30*w,K,p);for(let q of [-1,1])bolt(xx+q*31,yy,xx,yy-63,24*q,mint,f)}
 if(artId[h]===4)for(let q=0;q<5;q++)bolt(xx+cos(q*1.257)*62,yy-34+sin(q*1.257)*62,xx,yy-34,24,K,f)
 }
 })}
 }
 effects.forEach(fn=>fn())
 if(a&&!victory)for(let h of a.targets){let [x,y]=pos[h]
 if(d>=0&&!def&&m!==7)burst(x,y-34,event.heal?mint:k,cl(d/.28))
 if(a.hit&&m!==7)word(a.nums[h],x,y-52-58*d,def||artId[i]===7&&m===5?mint:'#fff2af');
 if(event.armour?.target===ids[h]&&a.hit){const z=low?.65:cl((p-hit)/.34),k=event.armour.broken?'#eddda8':'#daab6c';for(let q=0;q<(event.armour.broken?8:4);q++)rect(x+Math.cos(q*1.7)*(10+24*z),y-43+Math.sin(q*1.7)*(7+19*z)+10*z*z,3,3,k);}}
 if(victory)for(let n=0;n<47;n++)oval((n*91+sin(t+n)*17+360)%360,(n*51+t*90)%420,1.4,2.4,colors[n%3])
 c.restore()}

function fallback(v,targetId){
 cv.width=cv.width;ctx.setTransform(cv.width/360,0,0,cv.height/420,0,0);ctx.imageSmoothingEnabled=false;
 ctx.drawImage(bg,0,0,360,420);
 const party=(v.members||[]).filter(m=>m.hp>0),foes=(v.enemies||[v.enemy]).filter(m=>m?.hp>0);
 for(const [arr,x0,offset] of [[party,248,0],[foes,101,3]])arr.forEach((row,index)=>{const x=x0+(index%2)*30,y=210+Math.floor(index/2)*68+(index%2)*25;marker(offset+index,x,y,1,row);word(row.name,x,y+17,row.id===targetId?'#ffce70':'#fff',true);word(row.hp+'/'+row.maxHp,x,y+31,'#ffdfab',true)});
}
return {draw,fallback,pick(clientX,clientY){const r=cv.getBoundingClientRect(),x=(clientX-r.left)*360/r.width,y=(clientY-r.top)*420/r.height;const a=lastPositions.map((p,i)=>({i,d:Math.hypot(p[0]-x,p[1]-(i===3?52:31)-y)})).filter(o=>o.i>=3&&lastRows[o.i]?.hp>0).sort((a,b)=>a.d-b.d)[0];return a&&a.d<73?lastIds[a.i]:null},ready:Promise.all(art.map(im=>Promise.resolve().then(()=>im.decode?.()).catch(()=>{})))};
}
export function eventMode(event){if(event.type==='victory')return 8;if(event.type==='defeat')return 7;return ({negotiate:1,reposition:9,fracture:0,'bond-lantern':6,'bond-guard':6,'bond-restorative':3,strike:0,counter:0,stagger:0,ward:2,taranGuard:1,guard:1,food:3,heal:3,magic:4,special:5,team:6,surge:5,charge:4,flee:0})[event.action]??0}
export function eventTiming(event,low=false,artType=0){const mode=eventMode(event);const total=low?180:(mode===9?1000:mode===0?[2210,2440,2540,2680,2310,2060,2280,2410][artType]||2210:[2200,2050,2250,2350,2450,3550,3850,1700,2400][mode]);return {total,impact:Math.max(50,Math.round(total*(mode===0?[.56,.62,.61,.64,.60,.51,.55,.59][artType]||.58:mode===7?0:.58)))}}
