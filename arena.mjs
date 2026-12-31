// Fixed side-on pixel stage. Only particles, combatants and hit effects move.
const rect=(c,col,x,y,w=1,h=1)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function orb(c,col,x,y,r,h=r){
 for(let j=-Math.floor(h);j<=h;j++){
 const w=Math.round(r*Math.sqrt(1-j*j/(h*h)))
 rect(c,col,x-w,y+j,2*w+1)
 }}
function beam(c,col,x,y,X,Y,r=1){
 const n=Math.ceil(Math.hypot(X-x,Y-y))||1
 for(let i=0;i<=n;i++)rect(c,col,x+(X-x)*i/n,y+(Y-y)*i/n,r,r)
}
function glow(c,x,y,r,rgb){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'rgba('+rgb+',.85)');g.addColorStop(.33,'rgba('+rgb+',.29)');g.addColorStop(1,'rgba('+rgb+',0)')
 rect(c,g,x-r,y-r,r*2,r*2)
}
const random=(i)=>((Math.sin(i*23.13)*1731)%1+1)%1
function regionalStage(c,theme){
 const cave=theme==='glass-cave',star=theme==='star-glass',vault=theme==='verdant-vault',hill=theme==='highland-path',inside=cave||star||vault;
 const col=inside?(vault?['#182b26','#3d5340','#728957','#b8cf76']:['#15182d','#353754','#8a84af','#e6c8fe']):(hill?['#334859','#667b84','#bbc7bc','#f5db9b']:['#273b2a','#466141','#6d9b60','#e3d895']);
 const sk=c.createLinearGradient(0,0,0,205);sk.addColorStop(0,col[0]);sk.addColorStop(1,col[1]);rect(c,sk,0,0,360,360);
 if(inside){
  for(let i=0;i<12;i++)for(let j=0;j<16;j++){const x=i*34-10+(j%2)*9,y=j*13;rect(c,col[0],x,y,34,13);rect(c,col[1],x+1,y+1,32,11);rect(c,col[2]+'55',x+1,y+1,32,1)}
  for(let x of [42,180,318]){
   orb(c,col[0],x,104,54);orb(c,col[2],x,103,50);orb(c,col[0],x,104,46);rect(c,col[0],x-45,104,91,90);
   if(star){orb(c,'#292b50',x,99,39);for(let j=0;j<35;j++)rect(c,col[3],x-26+random(j+x)*52,76+random(82+j+x)*48,1+Number(j%5===0),1)}
   if(vault){rect(c,'#577345',x-41,174,83,18);for(let j=0;j<10;j++)beam(c,col[2],x-48+j*9,52,x-40+j*8,90+random(j)*65,2)}
  }
  if(cave||star)for(let i=0;i<19;i++){let x=random(i+23)*350,y=171+random(i+51)*12,h=18+random(i+31)*44,w=3+random(i+103)*10;beam(c,col[2],x,y,x+w/2,y-h,w);beam(c,col[3],x+1,y-4,x+w/2,y-h,1)}
 }else{
  glow(c,174,68,83,hill?'255,218,146':'151,211,119');orb(c,col[3],174,68,23);
  for(let z=0;z<3;z++)for(let x=0;x<360;x+=2){const y=111+z*19+(hill?31:15)*Math.sin(x*.028+z*2)+9*Math.cos(x*.06+z);rect(c,[col[2],col[1],col[0]][z],x,y,2,200-y)}
  for(let i=0;i<28;i++){let x=random(i)*360,h=25+random(i+91)*80,y=196;beam(c,col[0],x,y,x+3,y-h,3);for(let j=0;j<h*.65;j+=2){const w=1+j*(hill?.21:.41);rect(c,col[1],x-w,y-h+j,w*2+1,3);rect(c,col[2],x-w,y-h+j,1,2)}}
 }
 rect(c,col[0],0,194,360,166);let row=0;
 for(let y=193;y<360;){const h=7+row*2;rect(c,row%2?col[1]:col[0],0,y+1,360,h-1);rect(c,col[2]+'55',0,y+1,360,1);for(let j=0;j<45;j++){const x=random(j+row*93)*360;rect(c,col[j%3===0?2:0]+'55',x,y+2+random(j*4+row)*(h-4),2+random(j+19)*16,1)}if(inside)for(let x=(row%2)*45;x<360;x+=90)beam(c,col[0],x,y,x+(x-180)*.05,y+h-1,1);row++;y+=h}
 const fog=c.createLinearGradient(0,260,0,360);fog.addColorStop(0,'#10162300');fog.addColorStop(1,'#0a0d20da');rect(c,fog,0,260,360,100);
}
export function backdrop(c,theme){
 if(['verdant-vault','verdant-path','highland-path','glass-cave','star-glass'].includes(theme)){regionalStage(c,theme);return}

 const iron=theme==='watcher',reed=theme==='reed'
 const sky=c.createLinearGradient(0,0,0,200)
 sky.addColorStop(0,iron?'#090d23':reed?'#142642':'#182041')
 sky.addColorStop(1,iron?'#3b485e':reed?'#dfa874':'#9ae0d9')
 rect(c,sky,0,0,360,360)
 if(iron){
 for(let i=0;i<10;i++)for(let j=0;j<18;j++){
 const x=i*40-(j%2)*20,y=j*12
 rect(c,'#14192c',x,y,40,12);rect(c,j%3?'#293048':'#212a43',x+1,y+1,39,11)
 rect(c,'#3b4051',x+1,y+1,39,1)
 }
 for(let x of [50,180,310]){
 orb(c,'#0d1024',x,112,51);orb(c,'#565266',x,112,46);orb(c,'#232138',x,112,42)
 rect(c,'#10182a',x-42,112,85,92)
 for(let i=-4;i<=4;i++){
 const top=112-Math.sqrt(42*42-i*i*81)
 rect(c,'#0e1825',x+i*9,top,5,200-top);rect(c,'#394057',x+i*9,top,1,190-top)
 }
 for(let i=0;i<16;i++){
 const a=i*Math.PI/8;beam(c,'#765335',x+36*Math.cos(a),113+36*Math.sin(a),x+42*Math.cos(a),113+42*Math.sin(a),3)
 }
 for(const radius of [36,26,13]){orb(c,'#13162c',x,115,radius+3);orb(c,'#a06b44',x,114,radius+1);orb(c,'#22304a',x,115,radius-2)}
 for(let i=0;i<8;i++)beam(c,'#91623f',x,115,x+35*Math.cos(i*.7854),115+35*Math.sin(i*.7854),3)
 orb(c,'#241b32',x,115,9);orb(c,'#ffa445',x,115,5)
 }
 for(let x of [2,106,228,350]){
 rect(c,'#100f20',x,0,19,201);rect(c,'#805543',x+2,0,13,201);rect(c,'#bb8057',x+5,0,3,200)
 for(let y=3;y<200;y+=34){rect(c,'#15182a',x-1,y,21,8);rect(c,'#73645c',x,y,19,4);rect(c,'#d6ad72',x+2,y+1,2,2)}
 }
 }else{
 const moon=reed?'#ffe7ae':'#d4faff'
 glow(c,158,79,86,reed?'255,170,82':'104,232,236');orb(c,moon,158,79,24)
 for(let i=0;i<105;i++)rect(c,'#fff5df8c',random(i)*360,random(i+99)*94,1,1)
 for(let k=0;k<3;k++)for(let x=0;x<360;x+=2){
 const y=118+k*14+Math.sin(x*.029+k*3)*16+Math.sin(x*.12)*3+random(x)*4
 rect(c,(reed?['#896467','#64465a','#343449']:['#4a8396','#335c77','#1c4156'])[k],x,y,2,162-y)
 }
 for(let i=0;i<60;i++){
 const x=random(i)*360,y=162,h=20+random(i+715)*65
 if(x>105&&x<215)continue
 for(let j=0;j<h;j+=2){const w=1+j*.19*(.68+.32*Math.sin(j*.31));rect(c,reed?'#253439':'#162a40',x-w,y-h+j,w*2,3)}
 }
 rect(c,reed?'#79555b':'#336887',0,157,360,45)
 for(let i=0;i<260;i++)rect(c,i%3?'#171b4140':'#ffdfa695',random(i)*360,158+random(i+400)*43,random(i+40)*20+2,1)
 for(let x=0;x<360;x+=3){
 if(x>130&&x<230)continue
 beam(c,reed?'#484831':'#1b343e',x,201,x+random(x)*9-4,199-random(x+90)*26,2)
 }
 }
 // Quay planks and stone sills converge toward the back of the stage.
 const tones=iron?['#34364e','#3c415c','#47465e']:reed?['#53403f','#634b41','#755143']:['#35404f','#444757','#414452']
 let row=0
 for(let y=195;y<360;){
 const h=7+row*2
 rect(c,'#121527',0,y,360,h);rect(c,tones[row%3],0,y+1,360,h-2)
 rect(c,iron?'#80766e':'#a18b70',0,y+1,360,1)
 for(let i=0;i<50;i++)rect(c,i%3?'#12112b44':'#fff4ba21',random(911*i+row)*360,y+2+random(i+row*89)*(h-4),1+random(90*i+row)*22,1)
 for(let x=(row%2)*40;x<360;x+=92){
 beam(c,'#17172a',x,y,x+(x-180)*.04,y+h-1,2);rect(c,'#b89a6e',x+5,y+3,2,2)
 }
 y+=h;row++
 }
 for(let x of [23,119,245,339]){
 rect(c,'#141424',x-3,143,7,55);rect(c,'#86503c',x-1,143,3,54)
 rect(c,'#121828',x-7,137,15,22);rect(c,'#c9743f',x-5,139,11,16);rect(c,'#ffdf77',x-3,141,7,12);rect(c,'#fffaac',x-1,141,3,12)
 rect(c,'#241b27',x-10,135,21,3);rect(c,'#ac8054',x-6,132,13,3)
 glow(c,x,148,35,'255,164,52')
 }
 const shade=c.createLinearGradient(0,260,0,360);shade.addColorStop(0,'#090e2600');shade.addColorStop(1,'#080d23ed');rect(c,shade,0,260,360,100)
}
export function monster(c,id,x,y,t,hot){
 const iron=id==='watcher',reed=id==='reed',ink='#110e25',rim=iron?'#e8a96d':reed?'#cbd877':'#8ef6ed',light=hot?'#ff643b':'#ffe775'
 const hue=iron?'#91624f':reed?'#568256':'#3d89a3',dark=iron?'#42344b':reed?'#214844':'#263b67'
 c.save();c.translate(Math.round(x),Math.round(y))
 const plate=(x,y,w,h,a=hue)=>{rect(c,ink,x-2,y-2,w+4,h+4);rect(c,dark,x,y,w,h);rect(c,a,x+1,y+1,w-4,h-5);rect(c,rim,x+1,y,w-4,2);rect(c,rim,x,y,2,h-4)}
 for(const side of [-1,1]){
 c.save();c.scale(side,1)
 if(iron){plate(4,-32,25,29);plate(6,-11,29,10);plate(15,-38,14,7)}
 else for(let j=0;j<4;j++){
 const u=6+j*7
 for(let k=0;k<33;k+=2){const xx=u+5*Math.sin(t*3+k/7+j);rect(c,ink,xx-5,-39+k,11,5);rect(c,j%2?hue:dark,xx-3,-39+k,7,4);rect(c,rim,xx-3,-39+k,1,4)}
 }
 c.restore()
 }
 c.translate(0,Math.round(2*Math.sin(t*3)))
 for(const side of [-1,1]){
 c.save();c.scale(side,1)
 for(let j=0;j<(reed?10:4);j++){
 const xx=15+j*3,yy=-67-17*Math.sin(j*.8)-j*2
 beam(c,ink,11,-38,xx,yy,6);beam(c,hue,12,-37,xx+1,yy+2,4);beam(c,rim,12,-37,xx+1,yy+2,1)
 if(reed)rect(c,'#dc8c48',xx,yy-5,4,10)
 }
 plate(24,-57,17,27);plate(21,-65,23,14)
 const lift=Math.round(3*Math.sin(t*2+side))
 for(let j=0;j<3;j++)plate(30+j*2,-44+lift+j*8,16,9)
 for(let j=0;j<3;j++)rect(c,rim,34+j*5,-19+lift,3,8-j)
 c.restore()
 }
 orb(c,ink,0,-46,30,31);orb(c,dark,0,-47,27,28)
 if(iron)for(let i=0;i<12;i++){
 const a=i*Math.PI/6+t*.15
 rect(c,ink,Math.cos(a)*29-5,-53+Math.sin(a)*28,11,10)
 rect(c,hue,Math.cos(a)*29-3,-52+Math.sin(a)*28,7,7)
 }
 for(let i=0;i<4;i++)plate(-20+i*2,-33+i*5,40-i*4,5,dark)
 plate(-21,-68,42,33);plate(-16,-75,29,9)
 rect(c,ink,-17,-57,38,13)
 for(const u of [-10,9]){
 rect(c,light,u,-54,9,6);rect(c,'#fffdef',u+3,-54,3,4)
 glow(c,u+4,-52,13,hot?'255,70,24':'255,198,48')
 }
 plate(0,-63,5,26)
 for(let i=0;i<5;i++)rect(c,ink,-13+i*7,-41,3,6)
 orb(c,ink,2,-28,8);orb(c,rim,2,-28,5);orb(c,'#fff7e2',2,-28,2)
 c.restore()
}
export {beam,orb,glow,rect}
