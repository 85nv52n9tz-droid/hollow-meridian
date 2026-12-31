import {beam,orb,glow} from './arena.mjs'
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
// Presentation-only wall-clock timeline. HP changes follow the real event at impact.
// The frame cap never determines event time. Terminal events do not repeat attack poses.
export const timing=(ev,reduced=false)=>{
 if(['victory','defeat','flee'].includes(ev.type))return reduced?{impact:64,total:140}:{impact:92,total:220}
 if(ev.action==='stagger')return reduced?{impact:64,total:140}:{impact:110,total:270}
 if(ev.action==='charge')return reduced?{impact:85,total:190}:{impact:150,total:350}
 return reduced?{impact:100,total:255}:{impact:200,total:500}
}
export function phase(elapsed,clock){return elapsed<clock.impact?.4*clamp(elapsed/clock.impact):.4+.6*clamp((elapsed-clock.impact)/(clock.total-clock.impact))}
export const drive=p=>-.07*ease(p/.12)+1.07*ease((p-.12)/.28)-ease((p-.47)/.38)
export const isAction=ev=>ev&&['player','enemy'].includes(ev.type)
export const impactWindow=p=>p>=.4&&p<.77
const styles={
 cael:{main:'#ffc75a',light:'#fff4c7',accent:'#9fd6ee',rgb:'255,186,63'},
 iona:{main:'#52f1da',light:'#defff8',accent:'#c8a2ff',rgb:'84,236,213'},
 ionamagic:{main:'#c3a0ff',light:'#f0e2ff',accent:'#76ffdc',rgb:'178,116,255'},
 taran:{main:'#ffaa39',light:'#fff0b1',accent:'#ff7046',rgb:'255,161,45'},
 team:{main:'#fce07a',light:'#fff7d0',accent:'#af8eff',rgb:'255,204,90'},
 food:{main:'#71efac',light:'#e3ffe1',accent:'#c9f57e',rgb:'100,235,152'},
 shade:{main:'#da7bfa',light:'#f9d9ff',accent:'#8547ed',rgb:'217,106,255'},
 reed:{main:'#c8f451',light:'#f6ffb3',accent:'#ff9f42',rgb:'178,230,64'},
 'lantern-wisp':{main:'#ade8ff',light:'#f4ffff',accent:'#8e85ff',rgb:'122,220,255'},
 'rust-mite':{main:'#e99a49',light:'#fff0ab',accent:'#c96b5b',rgb:'232,145,62'},
 'marsh-stalker':{main:'#a1da61',light:'#e4ffca',accent:'#4aa971',rgb:'160,220,93'},
 'mire-sprite':{main:'#55d9cc',light:'#cafff1',accent:'#6480de',rgb:'70,210,190'},
 watcher:{main:'#ff5e64',light:'#ffe4a1',accent:'#ff9b44',rgb:'255,81,80'}
}
export function palette(ev,enemyId='shade'){
 if(ev.action==='team')return styles.team
 if(ev.action==='food')return styles.food
 if(ev.actor==='iona'&&ev.action==='magic')return styles.ionamagic
 if(ev.actor==='enemy'){
  if(/green-|moss-|briar-|sluice-/.test(enemyId))return {main:'#b2e96a',light:'#f8ffd1',accent:'#f0ab58',rgb:'142,216,97'}
  if(/glass-/.test(enemyId))return {main:'#d4aaff',light:'#fff1ff',accent:'#70eced',rgb:'190,137,236'}
  if(/summit-/.test(enemyId))return {main:'#e3d189',light:'#fff7dc',accent:'#f69b46',rgb:'224,191,120'}
 }
 return styles[ev.actor==='enemy'?enemyId:ev.actor]||styles.shade
}
const quadratic=(a,b,c,t)=>[(1-t)**2*a[0]+2*t*(1-t)*b[0]+t*t*c[0],(1-t)**2*a[1]+2*t*(1-t)*b[1]+t*t*c[1]]
function arc(c,color,a,b,d,from=0,to=1,width=2){
 let last=quadratic(a,b,d,from);for(let j=1;j<=10;j++){const n=quadratic(a,b,d,from+(to-from)*j/10);beam(c,color,...last,...n,width);last=n}
}
const star=(c,x,y,color,r=4)=>{beam(c,color,x-r,y,x+r,y,2);beam(c,color,x,y-r,x,y+r,2)}
function sigil(c,x,y,r,col,inner){
 for(let i=0;i<8;i++){let a=i*Math.PI/4,b=(i+1)*Math.PI/4;beam(c,col,x+r*Math.cos(a),y+r*Math.sin(a),x+r*Math.cos(b),y+r*Math.sin(b),2)}
 for(let i=0;i<4;i++){let a=i*Math.PI/2;star(c,x+r*Math.cos(a),y+r*Math.sin(a),inner,2)}
}
export function reveal(root,reduced){
 if(reduced||!root.animate)return
 const veil=document.createElement('div')
 veil.className='shutters';root.append(veil)
 for(let i=0;i<12;i++){
 const strip=document.createElement('div');veil.append(strip)
 strip.animate([{transform:'scaleX(0) skewX(-8deg)',opacity:.75},{transform:'scaleX(1.12) skewX(-8deg)',opacity:1,offset:.35},{transform:'scaleX(1.12) skewX(-8deg)',opacity:1,offset:.55},{transform:'scaleX(0) skewX(-8deg)',opacity:0}],{duration:260,delay:Math.abs(i-5.5)*12,fill:'both'})
 }
 root.querySelector('.duel').animate([{opacity:0},{opacity:0,offset:.49},{opacity:1,offset:.5},{opacity:1}],320)
 setTimeout(()=>veil.remove(),335)
}
export function flourish(c,ev,p,points,enemyId='shade'){
 if(!isAction(ev))return
 const a=points.find(n=>n.id===ev.actor),b=points.find(n=>n.id===ev.target),s=palette(ev,enemyId)
 if(!a)return
 const act=ev.action,team=act==='team',cast=['ward','magic','food'].includes(act),charge=act==='charge'
 c.save()
 if(act==='stagger'){const r=20+10*Math.sin(p*Math.PI);for(let j=0;j<3;j++){const theta=j*2.094+p*5;star(c,a.x+Math.cos(theta)*r,a.y-65+Math.sin(theta)*r*.45,s.light,3)}}
 // Local channel/guard effects are attached to actor, never an unrelated target.
 if((cast||charge||team)&&p<.4){
  for(const n of team?points.filter(n=>n.id!=='enemy'&&n.hp):[a]){
   const z=team?styles[n.id]||s:s,r=34*(1-ease(p/.4))+11
   glow(c,n.x,n.y-43,24,z.rgb);sigil(c,n.x,n.y-46,r,z.main,z.light)
   for(let j=0;j<7;j++){let t=j*2.4+p*11;orb(c,j%3?z.accent:z.light,n.x+Math.cos(t)*(r+5),n.y-46+Math.sin(t)*(r+5),2)}
  }
 }
 if(['taranGuard','ward','counter'].includes(act)){
  const d=act==='taranGuard'||act==='counter'?drive(p):0
  let x=a.x-112*d-22,y=a.y-13*Math.max(0,d)-43,r=23+4*Math.sin(p*Math.PI)
  c.globalAlpha=Math.sin(Math.PI*clamp(p/.95))*.85
  for(const [i,j,k,l] of [[0,-r,r*.82,-r*.55],[r*.82,-r*.55,r*.56,r*.5],[r*.56,r*.5,0,r]])for(const side of [-1,1]){beam(c,s.accent,x+i*side,y+j,x+k*side,y+l,4);beam(c,s.light,x+i*side,y+j,x+k*side,y+l,2)}
  c.globalAlpha=1
 }
 // Projectiles land at exactly the authoritative event's contact phase.
 if(b&&(cast||team)&&p>=.09&&p<.41&&(!['food'].includes(act)||ev.heal)){
  const f=clamp((p-.09)/.31),send=team?points.filter(n=>n.id!=='enemy'&&n.hp):[a]
  for(const [i,n] of send.entries()){
   const z=team?styles[n.id]||s:s,A=[n.x,n.y-45],B=[(n.x+b.x)/2,(n.y+b.y)/2-94-i*9],D=[b.x,b.y-44]
   const at=quadratic(A,B,D,f);arc(c,z.accent,A,B,D,Math.max(0,f-.32),f,4);arc(c,z.light,A,B,D,Math.max(0,f-.2),f,2);glow(c,...at,17,z.rgb);orb(c,z.main,...at,5);orb(c,z.light,...at,2)
  }
 }
 // Readable steel slash, amber shield sweep, or enemy claw trail. No flash overlay.
 if(b&&['strike','surge','taranGuard','counter'].includes(act)&&p>.23&&p<.55){
  const y=b.y-48,x=b.x,q=clamp((p-.23)/.20),dir=a.x>b.x?-1:1,A=[x-dir*39,y-25],B=[x+dir*28,y-31],D=[x+dir*35,y+29]
  arc(c,s.accent,A,B,D,Math.max(0,q-.54),q,7);arc(c,s.main,A,B,D,Math.max(0,q-.42),q,4);arc(c,s.light,A,B,D,Math.max(0,q-.30),q,2)
 }
 if(b&&(ev.damage||ev.heal)&&p>=.4&&p<.92){
  const f=clamp((p-.4)/.52),x=b.x,y=b.y-46;c.globalAlpha=1-f
  glow(c,x,y,23+f*24,s.rgb)
  for(let j=0;j<(team?21:12);j++){
   const t=j*2.399,r=8+f*(j%2?54:35),u=x+Math.cos(t)*r,w=y+Math.sin(t)*r+f*f*12,z=team?[styles.cael,styles.iona,styles.taran][j%3]:s
   if(act==='food')star(c,u,w,z.light,3)
   else {beam(c,j%2?z.main:z.accent,u,w,u+Math.cos(t)*8,w+Math.sin(t)*8,2);orb(c,z.light,u,w,1)}
  }
  if(cast||team)sigil(c,x,y,13+f*36,s.main,s.light)
 }
 c.restore()
}
