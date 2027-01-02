// Original future-only code-native pixel battlers/field sprites.
// Uses exact authored enemy IDs, lazy in-memory canvas caching; no network,
// no startup rasterization, no change to legacy IDs, saves or battle mechanics.
import {FUTURE_SPECIES_ROWS as ROWS} from './future-species-data.mjs';
const registry=new Map(ROWS.map(row=>[row[0],row])),battleCache=new Map,fieldCache=new Map;
const BATTLE_LIMIT=72,FIELD_LIMIT=120;
export const FUTURE_SPECIES_COUNT=ROWS.length;
function hash(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
const rand=(seed)=>{let x=seed>>>0||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};};
const pick=(a,h)=>a[h%a.length];
const families=['beetle','crawler','stalker','wisp','moth','mender','echo','shade','sentinel','warden','construct','crab','serpent','avian','root','relic','raider','amphibian','prism','spider'];
const canonical={beetle:5,crawler:5,stalker:6,wisp:4,moth:4,mender:7,echo:4,shade:6,sentinel:3,warden:3,construct:3,crab:5,serpent:7,avian:4,root:7,relic:3,raider:6,amphibian:5,prism:3,spider:5};
export const FAMILY_NAMES=Object.freeze(families);
function chooseFamily(r){
 const [id,name,ch,region,profile,fallback,kind]=r,s=(name+' '+profile).toLowerCase(),h=hash(id+' '+name),n=name.toLowerCase();
 if(/moth|butterfl|wing|flutter|dragonfl/.test(n))return 'moth';
 if(/spider|spinner|weaver|web/.test(n))return 'spider';
 if(/serpent|eel|snake|wyrm|coil snake/.test(n))return 'serpent';
 if(/crab|lobster|pincer|shellback/.test(n))return 'crab';
 if(/bird|gull|raven|owl|hawk|kite|crow/.test(n))return 'avian';
 if(/stalker|wolf|hound|cat|fox|beast|lurker|ram|deer/.test(n))return 'stalker';
 if(/toad|frog|salamander|newt|skipper|fish/.test(n))return 'amphibian';
 if(/mite|beetle|scarab|tick|shell bug/.test(n))return 'beetle';
 if(/crawler|centipede|millipede|worm|burrow/.test(n))return 'crawler';
 if(/wisp|will-o|spark|firefly|floating/.test(n))return 'wisp';
 if(/root|bramble|bracken|briar|thorn|vine|moss|orchard|cedar/.test(n))return pick(['root','root','stalker','mender'],h);
 if(/mender|healer|tender|sprite|healing/.test(n)||/heal|support mender/.test(profile))return pick(['mender','mender','wisp','root'],h);
 if(/shade|phantom|ghost|spectre|wraith/.test(n))return pick(['shade','echo','echo'],h);
 if(/echo|reflection|memory|repeater|copying/.test(n))return pick(['echo','wisp','shade','relic'],h);
 if(/raider|duelist|bandit|scavenger|hunter/.test(n))return 'raider';
 if(/prism|crystal|glass|lens|mirror|refract/.test(n))return pick(['prism','prism','relic','sentinel'],h);
 if(/bell|tone|ring|clock|pendulum|coil|resonat|relay|signal|dynamo/.test(n))return pick(['relic','construct','relic','warden'],h);
 if(/chain|wheel|hammer|winch|lock|press|gate|gear|stamp|shutter|turnstile|valve|axle|spool/.test(n))return pick(['construct','construct','sentinel','warden'],h);
 if(/tide|shore|river|pool|water|flood|reef|coast|brine|canal|sluice|quay|dock|weir|underlock/.test(n))return pick(['crab','serpent','amphibian','warden','relic'],h);
 if(/guardian|warden|keeper|sentinel|custodian|regent|sovereign|colossus/.test(n)){
  if(/armour|shell|plate/.test(s))return pick(['beetle','crab','warden','prism','sentinel'],h);
  if(/charge|aimed|pressure|line/.test(s))return pick(['sentinel','construct','warden','relic'],h);
  return pick(['warden','sentinel','root','prism','construct','relic','crab','shade'],h);
 }
 return fallback==='rust-mite'?pick(['beetle','spider','crawler','crab'],h):fallback==='lantern-wisp'?pick(['wisp','echo','moth','relic'],h):fallback==='mire-sprite'?pick(['mender','root','relic','warden'],h):pick(families,h);
}
const paletteSets={
 water:[180,42,42,33,85,62],salt:[48,24,57,187,68,65],moss:[105,37,32,42,74,58],glass:[224,40,46,183,75,72],copper:[24,56,43,164,50,59],
 mist:[259,25,44,185,56,68],ice:[200,48,46,185,70,76],ash:[12,28,37,34,80,58],sand:[40,50,45,171,60,55],rose:[340,38,43,45,78,60],
 ink:[258,40,36,195,75,64],iron:[216,25,40,32,82,59],amber:[39,55,42,12,75,62],jade:[148,41,38,49,72,63],night:[235,39,35,296,64,66]
};
function choosePalette(r,shape){
 const n=(r[1]+' '+r[3]+' '+r[4]).toLowerCase(),h=hash(r[0]+' palette');
 if(/frost|snow|ice|glacier|winter|thaw/.test(n))return 'ice';
 if(/copper|bronze|foundry|forge|brass|iron|hammer/.test(n))return pick(['copper','amber','iron'],h);
 if(/glass|prism|crystal|lens|mirror/.test(n))return pick(['glass','ink','ice'],h);
 if(/orchard|root|briar|moss|cedar|garden|forest|reed/.test(n))return pick(['moss','jade','amber'],h);
 if(/tide|shore|canal|river|harbour|reef|water|pool|flood|ferry|dock/.test(n))return pick(['water','jade','mist','glass'],h);
 if(/sand|chalk|salt|dune|quarry/.test(n))return pick(['salt','sand','ash'],h);
 if(/mist|quiet|silence|shadow|echo|memory|dream/.test(n))return pick(['mist','night','ink','rose'],h);
 if(/paper|archive|ledger|ink|map|record|letter|bell/.test(n))return pick(['ink','amber','iron','rose'],h);
 return pick(Object.keys(paletteSets),h);
}
const color=(h,s,l)=>'hsl('+((h%360+360)%360)+' '+Math.max(0,Math.min(100,s))+'% '+Math.max(0,Math.min(100,l))+'%)';
function descriptor(r){
 const [id,name,chapter,region,profile,fallback,kind]=r,h=hash(id+' '+name+' anatomy'),rnd=rand(h),shape=chooseFamily(r),palette=choosePalette(r,shape),base=paletteSets[palette],j=(rnd()-.5)*24,s=base[1]+(rnd()-.5)*16,l=base[2]+(rnd()-.5)*11,accent=base[3]+(rnd()-.5)*32;
 const spec={id,name,chapter,region,profile,fallback,kind,shape,palette,seed:h,form:Math.floor(rnd()*5),limbs:Math.floor(rnd()*4),crest:Math.floor(rnd()*7),tail:Math.floor(rnd()*5),eyes:1+Math.floor(rnd()*3),sizeX:.86+rnd()*.24,sizeY:.88+rnd()*.20,mark:Math.floor(rnd()*6),family:canonical[shape],size:({beetle:.58,crawler:.56,crab:.57,spider:.58,amphibian:.58,stalker:.65,wisp:.56,moth:.58,avian:.58,echo:.55,shade:.54,serpent:.60,root:.67,mender:.64,raider:.68,sentinel:.73,warden:.74,construct:.70,relic:.68,prism:.70})[shape]||.68,
  colors:{ink:color(base[0]+j,s*.65,12),deep:color(base[0]+j,s,l-18),shade:color(base[0]+j,s,l-9),body:color(base[0]+j,s,l),light:color(base[0]+j+5,s*.88,l+16),shine:color(base[0]+j+13,s*.75,l+30),accent:color(accent,base[4],base[5]),glow:color(accent,Math.min(95,base[4]+18),Math.min(94,base[5]+21)),cloth:color(base[0]+j+45,s*.8,l-4)}};
 return Object.freeze(spec);
}
const specs=new Map;
export function futureSpeciesArt(row){const id=typeof row==='string'?row:row?.enemyId,r=registry.get(id);if(!r)return null;let s=specs.get(id);if(!s){s=descriptor(r);specs.set(id,s);}return {...s,future:true};}
function canvas(w,h){if(typeof document!=='undefined'&&document.createElement){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(w,h);return null;}
function lru(cache,k,make,limit){if(cache.has(k)){const v=cache.get(k);cache.delete(k);cache.set(k,v);return v;}const v=make();if(!v)return null;cache.set(k,v);while(cache.size>limit)cache.delete(cache.keys().next().value);return v;}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function render72(spec,pose=0,phase=0){
 const im=canvas(100,92);if(!im)return null;const c=im.getContext('2d'),C=spec.colors,attack=pose===1,walk=pose===2,step=walk?[0,2,0,-2][phase%4]:0,rnd=rand(spec.seed^0xa6a6),round=Math.round;
 c.clearRect(0,0,100,92);c.translate(14,12);c.imageSmoothingEnabled=false;c.lineJoin='round';c.lineCap='round';
 const poly=(p,k,stroke=C.ink,line=1.3)=>{c.beginPath();for(let i=0;i<p.length;i++){const [x,y]=p[i];i?c.lineTo(round(x),round(y)):c.moveTo(round(x),round(y));}c.closePath();if(k){c.fillStyle=k;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke();}};
 const ln=(p,k,w=1)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(round(x),round(y)):c.moveTo(round(x),round(y)));c.strokeStyle=k;c.lineWidth=w;c.stroke();};
 const dot=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(round(x),round(y),Math.max(1,round(w)),Math.max(1,round(h)));};
 const oval=(x,y,rx,ry,k,stroke=C.ink)=>{c.beginPath();c.ellipse(round(x),round(y),rx,ry,0,0,Math.PI*2);c.fillStyle=k;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.3;c.stroke();}};
 const segment=(a,b,w,k=C.body)=>{const [x,y]=a,[u,v]=b,dx=u-x,dy=v-y,l=Math.hypot(dx,dy)||1,px=-dy/l*w,py=dx/l*w;poly([[x-px,y-py],[u-px*.70,v-py*.70],[u+px*.70,v+py*.70],[x+px,y+py]],k);ln([[x-px*.4,y-py*.4],[u-px*.42,v-py*.42]],C.light,1);};
 const eye=(x,y,wide=false)=>{dot(x-1,y-1,wide?4:3,3,C.ink);dot(x,y,wide?2:1,1,C.glow);};
 const glint=(x,y)=>{dot(x,y,2,1,C.shine);dot(x+1,y-1,1,1,C.shine);};
 const claw=(x,y,a=1)=>{poly([[x,y],[x+4*a,y-2],[x+7*a,y],[x+4*a,y+1],[x+3*a,y+3]],C.light);};
 const rune=(x,y,size=4)=>{ln([[x-size,y],[x,y-size],[x+size,y],[x,y+size],[x-size,y]],C.accent,1);dot(x,y,1,1,C.glow);};
 const shard=(x,y,rx,ry,k=C.body)=>{poly([[x,y-ry],[x+rx,y-ry*.15],[x+rx*.6,y+ry],[x-rx*.5,y+ry*.8],[x-rx,y]],k);poly([[x,y-ry],[x+rx,y-ry*.15],[x,y+ry*.5]],C.light,null);ln([[x,y-ry],[x,y+ry*.5],[x-rx*.5,y+ry*.8]],C.shine,1);};
 const crest=(x,y,v)=>{for(let i=0;i<2+spec.crest%4;i++){const nx=x-i*4,ny=y+i%2*2;poly([[nx-3,ny+4],[nx,ny-4-(spec.crest+i)%4],[nx+3,ny+4]],v);}};
 function shellLegs(x,y,num=3,low=false){
  for(let side of [-1,1])for(let i=0;i<num;i++){let a=x-12+i*10,b=y+side*3,dy=low?9:13,off=(i%2?step:-step)*side;segment([a,b],[a+side*(5+i),b+dy*.49],1.8,C.shade);segment([a+side*(5+i),b+dy*.49],[a+side*(10+i)+off,b+dy],1.5,C.deep);claw(a+side*(10+i)+off,b+dy,side);}
 }
 function armoredHead(x,y,large=false){const w=large?12:9;poly([[x-w,y+5],[x-w-1,y-2],[x-5,y-10],[x+4,y-11],[x+w,y-5],[x+w+2,y+3],[x+4,y+8],[x-5,y+8]],C.body);poly([[x-6,y-8],[x+4,y-10],[x+w,y-4],[x+1,y-1]],C.light,null);poly([[x-4,y+1],[x+7,y],[x+9,y+4],[x-2,y+6]],C.deep);eye(x+4,y+1,true);glint(x-3,y-6);}
 // Feet/hover anchor remains near y65, never changes for each direction.
 c.save();c.translate(36,65);c.scale(spec.sizeX,spec.sizeY);c.translate(-36,-65);
 const v=spec.form,e=spec.crest,q=spec.limbs,ext=attack?5:0;
 switch(spec.shape){
 case 'beetle':{
  shellLegs(33,45,3+q%2,true);oval(32,39,20+v,13+v*.45,C.shade);
  poly([[12,38],[18,28],[32,23-e%3],[44,27],[53,36],[50,46],[37,49],[21,45]],C.body);
  poly([[18,29],[31,25],[43,28],[48,34],[32,34],[23,36]],C.light,null);
  for(let i=0;i<3+v%2;i++){const x=18+i*8;ln([[x,31],[x+3,38],[x+1,46]],C.deep,1.4);dot(x+2,33,2,1,C.shine);}
  oval(51+ext,40-ext*.2,9,8,C.body);poly([[52+ext,34],[60+ext,33],[63+ext,37],[60+ext,43],[53+ext,45]],C.shade);eye(57+ext,37);ln([[58+ext,32],[61+ext,26],[64+ext,25]],C.light,1.5);
  for(let j of [-1,1])poly([[57+ext,42+j*2],[63+ext,39+j*4],[67,41+j*5],[62+ext,45+j*3]],C.light);
  if(v===0){poly([[21,29],[18,18],[24,21],[29,28]],C.shade);poly([[39,28],[44,18],[46,28]],C.light);}
  if(v===1){poly([[54+ext,35],[63+ext,22],[68+ext,19],[64+ext,35]],C.light);}
  if(v===2){for(let k=0;k<4;k++)poly([[18+k*7,29+k%2],[20+k*7,20-k%2*3],[24+k*7,28+k%2]],C.shade);}
  if(v===3){poly([[20,32],[9,25],[8,34],[20,43]],C.shade);poly([[37,31],[43,20],[49,29],[42,36]],C.accent);}
  if(v===4){poly([[12,39],[7,33],[8,47],[19,48]],C.deep);poly([[43,46],[52,50],[56,43],[48,39]],C.shade);}
  if(e%2)crest(41,28,C.accent);if(spec.mark%2)rune(31,37,4);break;}
 case 'crawler':{
  const count=4+v%3;for(let i=0;i<count;i++){const x=9+i*8,y=45+Math.sin(i*.9+phase*.5)*3;segment([x,y+1],[x-4,y+8+(i%2?step:-step)],1.4,C.deep);segment([x+1,y+1],[x+5,y+10+(i%2?-step:step)],1.3,C.shade);oval(x,y,7,6+i%2,C.body);poly([[x-5,y-3],[x,y-6],[x+5,y-2],[x+2,y+1]],C.light,null);dot(x-1,y+2,2,2,C.accent);}
  const x=9+(count-1)*8+5+ext,y=43;oval(x,y,8,7,C.shade);eye(x+4,y-2);poly([[x+1,y+4],[x+7,y+3],[x+10,y+6],[x+4,y+8]],C.light);ln([[x+2,y-5],[x+4,y-12],[x+9,y-14]],C.accent,1.5);if(e>2)ln([[x,y-5],[x-2,y-11],[x+1,y-15]],C.light,1.5);break;}
 case 'stalker':{
  const x=attack?41:35,by=36-(walk?Math.abs(step):0),tailX=12-spec.tail;
  poly([[22,by+2],[13,by-2],[tailX,by-10],[6,by-11],[11,by+3],[19,by+7]],C.shade);
  for(let i=0;i<2;i++){let a=23+i*21,b=by+5;segment([a,b],[a-3+i*6,b+11],3.4,C.deep);segment([a-3+i*6,b+11],[a-7+i*10+step,b+23],2.4,C.shade);claw(a-7+i*10+step,b+23,1);}
  poly([[17,by-3],[25,by-12],[39,by-13],[50,by-6],[49,by+5],[35,by+11],[22,by+8],[15,by+3]],C.body);
  poly([[22,by-8],[30,by-12],[42,by-10],[46,by-4],[34,by+1],[22,by]],C.light,null);
  for(let i=0;i<2;i++){let a=21+i*19,b=by+7,off=(i?step:-step)+(attack&&i?5:0);segment([a,b],[a+2,b+10],3,C.body);segment([a+2,b+10],[a+off-1,b+20],2.2,C.shade);claw(a+off-1,b+20,1);}
  const hx=x+13,hy=by-4-(attack?4:0);poly([[hx-8,hy-2],[hx-4,hy-12],[hx+3,hy-12],[hx+9,hy-5],[hx+12,hy+1],[hx+4,hy+5],[hx-6,hy+4]],C.body);
  poly([[hx-4,hy-9],[hx-4,hy-17],[hx+1,hy-10],[hx+6,hy-15],[hx+6,hy-5]],e%2?C.accent:C.deep);eye(hx+4,hy-5);dot(hx+9,hy+1,2,1,C.ink);ln([[hx+3,hy+1],[hx+7,hy+2]],C.deep);
  for(let i=0;i<4+q;i++){let bx=23+i*4;ln([[bx,by-5-i%2],[bx+2,by+1]],C.deep,1.5);}if(v===0){poly([[22,by-9],[17,by-18],[30,by-17],[35,by-10]],C.shade);for(let k=0;k<3;k++)ln([[20+k*4,by-14],[18+k*4,by-3]],C.light,1);}
  if(v===1){poly([[hx-4,hy-13],[hx-11,hy-19],[hx-8,hy-8]],C.light);poly([[hx+3,hy-12],[hx+8,hy-22],[hx+8,hy-8]],C.light);}
  if(v===2){poly([[17,by],[4,by-4],[2,by-11],[10,by-10],[17,by-6]],C.body);}
  if(v===3){for(let k=0;k<5;k++)poly([[23+k*4,by-10],[24+k*4,by-17-(k%2)*3],[27+k*4,by-10]],C.shade);}
  if(v===4){poly([[hx+2,hy-4],[hx+17,hy-1],[hx+9,hy+5],[hx+3,hy+5]],C.light);}
  if(e>3)crest(40,by-12,C.shade);break;}
 case 'wisp':{
  const y=32-step+(attack?-4:0),r=12+v;for(let i=0;i<3+q%3;i++){let x=22+i*7;poly([[x,y+6],[x-4+(i%2?step:0),y+17],[x+1,y+26+(i%3)*2],[x+6,y+16],[x+7,y+7]],i%2?C.deep:C.shade,null);}
  poly([[20,y+3],[16,y-7],[23,y-15],[30,y-12],[36,y-22-e],[41,y-12],[49,y-13],[54,y-4],[53,y+7],[45,y+16],[33,y+18],[24,y+10]],C.shade);
  oval(35,y,r,r-2,C.body);poly([[23,y-3],[29,y-12],[37,y-13],[47,y-3],[39,y+7],[30,y+8]],C.light,null);
  oval(37,y-1,6+v%3,7,C.accent);oval(38,y-2,3,4,C.glow,null);eye(43,y-3);if(v===0){for(let j of [-1,1])poly([[35+j*9,y-5],[35+j*19,y-17],[35+j*22,y-10],[35+j*12,y+6]],C.shade);}
  if(v===1){poly([[30,y-10],[33,y-30],[39,y-23],[45,y-12]],C.accent);}
  if(v===2){for(let j of [-1,1])shard(35+j*16,y+8,4,7,C.light);}
  if(v===3){ln([[20,y+9],[14,y+18],[12,y+27]],C.accent,3);ln([[51,y+8],[57,y+16],[60,y+24]],C.accent,2);}
  if(v===4){oval(21,y-10,4,5,C.accent);oval(48,y-11,4,5,C.accent);}
  if(attack)for(let i=0;i<4;i++)shard(47+i*5,y-6+i%2*8,2,4,C.accent);
  for(let i=0;i<4;i++)dot(21+i*9,y+18+i%2*4,1,2,C.glow);break;}
 case 'moth':case 'avian':{
  const bird=spec.shape==='avian',y=34-step,spread=(attack?7:walk?Math.abs(step)*3:0),w=20+v;
  for(let side of [-1,1]){const a=35,b=y,x=a+side*(w+spread+(v===2?5:0)),top=y-17-(spec.crest%3)*2-(v===0?7:0);
   poly([[a,b-3],[a+side*9,top+6],[x,top],[x+side*4,top+8],[x-side*3,b+8],[a+side*10,b+13],[a,b+4]],C.body);
   poly([[a+side*5,b-2],[a+side*13,top+8],[x,top+2],[x-side*4,b],[a+side*12,b+5]],C.light,null);
   for(let i=0;i<3+q%2;i++)ln([[a+side*7,b+1],[x-side*(3+i*3),top+6+i*5]],C.deep,1.1);
   oval(a+side*(13+v),b-1,3+v%2,4,C.accent);dot(a+side*(13+v),b-2,1,1,C.glow);
   if(v===1){poly([[a+side*12,b+6],[x-side*5,b+9],[x-side*2,b+22],[a+side*8,b+15]],C.shade);}
   if(v===2){poly([[x-side*5,top+5],[x+side*7,top-2],[x+side*2,top+13]],C.light);}
   if(v===3){for(let k=0;k<3;k++)poly([[x-side*k*4,b+5],[x-side*k*4+side*3,b+13+k],[x-side*k*4-side*3,b+11]],C.shade);}
   if(v===4){oval(a+side*16,b+5,6,7,C.body);oval(a+side*17,b+5,3,4,C.accent);}
  }
  oval(35,y+3,6,13,C.shade);poly([[31,y+3],[35,y-9],[41,y-5],[39,y+13],[35,y+18]],C.deep);
  oval(40+ext,y-5,7,6,C.body);eye(43+ext,y-6);if(bird){poly([[46+ext,y-4],[56+ext,y-2],[47+ext,y+1]],C.light);poly([[31,y+12],[24,y+23],[35,y+19],[43,y+24],[39,y+11]],C.shade);}
  else {ln([[38+ext,y-10],[35+ext,y-18],[32+ext,y-21]],C.light,1.3);ln([[42+ext,y-10],[45+ext,y-18],[49+ext,y-20]],C.light,1.3);dot(32+ext,y-22,2,2,C.accent);dot(49+ext,y-21,2,2,C.accent);}break;}
 case 'mender':case 'root':{
  const root=spec.shape==='root',x=35,y=32-(attack?3:0);
  for(let j of [-1,1]){segment([x+j*7,y+14],[x+j*(10+q),49],3.2,C.deep);segment([x+j*(10+q),49],[x+j*(13+q)+step*j,61],2.5,C.shade);poly([[x+j*(13+q)+step*j,59],[x+j*(17+q)+step*j,63],[x+j*10+step*j,65]],C.light);}
  poly([[x-12,y-5],[x-4,y-13],[x+8,y-9],[x+14,y+5],[x+9,y+19],[x-8,y+20],[x-15,y+6]],C.body);
  poly([[x-8,y-8],[x-3,y-12],[x+8,y-7],[x+5,y+5],[x-6,y+7]],C.light,null);
  for(let j of [-1,1]){const a=x+j*11,b=y+1,xx=a+j*(8+ext),yy=attack?y-11:y+8;segment([a,b],[xx,yy],3.4,C.shade);segment([xx,yy],[xx+j*3,yy-5],2.3,C.body);if(root){for(let k=0;k<3;k++)ln([[xx,yy],[xx+j*(5+k),yy-9+k*4]],C.light,1);}else{oval(xx+j*3,yy-5,4,4,C.accent);dot(xx+j*3,yy-6,1,2,C.glow);}}
  if(root){poly([[x-10,y-9],[x-8,y-22],[x-3,y-18],[x,y-28-e%4],[x+4,y-17],[x+9,y-22],[x+12,y-7]],C.deep);for(let i=0;i<4+v;i++){let a=x-10+i*5;poly([[a,y-16+i%2*4],[a-5,y-22+i%2*4],[a+2,y-21+i%2*4],[a+4,y-15+i%2*4]],C.light);}}
  else{oval(x,y-10,10+v,8,C.body);for(let i=0;i<5;i++){const a=i*1.256;oval(x+Math.cos(a)*11,y-12+Math.sin(a)*7,4,5,C.accent);}oval(x,y-11,6,5,C.deep);}
  if(root){
   if(v===0){for(let j of [-1,1])poly([[x+j*9,y-15],[x+j*17,y-30],[x+j*20,y-33],[x+j*14,y-14]],C.deep);}
   if(v===1){poly([[x-15,y-12],[x-24,y-24],[x-5,y-22],[x+9,y-25],[x+20,y-13]],C.shade);}
   if(v===2){for(let j of [-1,1])ln([[x+j*10,y+5],[x+j*18,y+17],[x+j*14,y+28]],C.light,2);}
   if(v===3){poly([[x-9,y-8],[x-10,y-31],[x+1,y-37],[x+9,y-12]],C.deep);crest(x+4,y-27,C.light);}
   if(v===4){for(let j of [-1,1])oval(x+j*17,y-14,7,5,C.body);}
  }else{
   if(v===0)poly([[x-14,y-12],[x-4,y-25],[x+7,y-25],[x+15,y-12]],C.accent);
   if(v===1){for(let j of [-1,1])oval(x+j*14,y-9,5,9,C.accent);}
   if(v===2){for(let i=0;i<4;i++)shard(x-10+i*7,y-19,3,7,C.accent);}
   if(v===3){oval(x,y-23,4,8,C.light);dot(x,y-25,2,3,C.glow);}
   if(v===4){poly([[x-16,y-9],[x-18,y-23],[x,y-18],[x+17,y-23],[x+15,y-8]],C.accent);}
  }
  eye(x+3,y-7);eye(x-3,y-7);dot(x-1,y+4,3,3,C.accent);for(let i=0;i<5;i++)ln([[x-8+i*4,y+2],[x-6+i*3,y+12]],C.deep,1);
  break;}
 case 'echo':case 'shade':{
  const hood=spec.shape==='shade',x=35,y=30-step-(attack?4:0),wide=13+v;
  poly([[x-wide,y-6],[x-4,y-19],[x+7,y-18],[x+wide,y-7],[x+wide+5,y+8],[x+10,y+16],[x+6,y+30],[x,y+22],[x-6,y+32],[x-10,y+22],[x-16,y+17],[x-19,y+5]],C.deep);
  poly([[x-11,y-7],[x-4,y-17],[x+8,y-14],[x+13,y+1],[x+7,y+13],[x-2,y+20],[x-9,y+11]],C.body);
  poly([[x-9,y-10],[x-3,y-15],[x+7,y-12],[x+4,y-4],[x-5,y-1]],C.light,null);
  if(hood){poly([[x-8,y-5],[x,y-12],[x+8,y-6],[x+5,y+4],[x-4,y+5]],C.ink);eye(x+2,y-4,true);dot(x-4,y-4,1,1,C.accent);}
  else{oval(x+2,y-4,6,7,C.accent);oval(x+3,y-5,2,3,C.glow,null);}
  for(let j of [-1,1]){const a=x+j*11,b=y+3,u=a+j*(9+ext),w=b+(attack?-4:5);poly([[a,b-4],[u,w-4],[u+j*5,w],[u,w+5],[a,b+5]],C.body);ln([[a,b-2],[u,w-2]],C.light,1.4);if(hood)claw(u,w,j);}
  for(let i=0;i<3+v%3;i++){const a=x-11+i*6;ln([[a,y+11],[a+3,y+21],[a-2+step,y+29]],i%2?C.light:C.accent,1.5);}
  if(v===0){poly([[x-8,y-14],[x-14,y-25],[x-5,y-20]],C.light);poly([[x+8,y-14],[x+16,y-24],[x+5,y-20]],C.light);}
  if(v===1){poly([[x-14,y-3],[x-23,y+2],[x-20,y+16],[x-12,y+11]],C.shade);}
  if(v===2){for(let j of [-1,1])ln([[x+j*12,y+11],[x+j*21,y+21],[x+j*16,y+30]],C.accent,2);}
  if(v===3){oval(x-13,y-10,4,6,C.accent);oval(x+13,y-10,4,6,C.accent);}
  if(v===4){poly([[x-7,y-17],[x,y-27],[x+8,y-17],[x+12,y-6],[x+1,y-9]],C.shade);}
  if(e%2)crest(x+6,y-18,C.accent);break;}
 case 'sentinel':case 'warden':case 'raider':{
  const heavy=spec.shape==='warden',raider=spec.shape==='raider',w=heavy?15+v:11+v,x=35,y=29-(attack?2:0);
  for(let j of [-1,1]){const a=x+j*7,b=y+19,off=step*j+(attack&&j===1?3:0);segment([a,b],[a+j*3,53],heavy?4.4:3.2,C.deep);segment([a+j*3,53],[a+j*5+off,62],heavy?4:2.8,C.shade);poly([[a+j*5+off-4,60],[a+j*5+off+4,59],[a+j*5+off+7,64],[a+j*5+off-5,65]],C.body);}
  poly([[x-w,y-4],[x-8,y-11],[x+8,y-10],[x+w,y-4],[x+w*.7,y+16],[x+5,y+21],[x-6,y+21],[x-w*.8,y+12]],raider?C.cloth:C.body);
  if(raider){poly([[x-9,y-8],[x-14,y+4],[x-19,y+23],[x-7,y+20],[x-2,y+6]],C.deep);ln([[x-10,y-7],[x+7,y+15]],C.light,2.4);dot(x-9,y+11,14,3,C.deep);}
  else {poly([[x-w+2,y-3],[x-6,y-8],[x+7,y-7],[x+w-2,y-2],[x+6,y+3],[x-5,y+4]],C.light,null);poly([[x-w+3,y+6],[x+4,y+3],[x+w-3,y+5],[x+6,y+11],[x-7,y+12]],C.shade);rune(x+2,y+4,heavy?5:3);}
  armoredHead(x+2,y-14,heavy);if(e%3===0)crest(x+5,y-24,C.accent);else if(e%3===1){poly([[x-4,y-20],[x-11,y-27],[x-9,y-15]],C.light);poly([[x+8,y-20],[x+14,y-27],[x+12,y-15]],C.light);}
  for(let j of [-1,1]){const a=x+j*w,b=y-3,xx=a+j*(4+ext*(j===1)),yy=b+(attack&&j===1?-7:8);oval(a,b,heavy?7:5,5,C.shade);segment([a,b],[xx,yy],heavy?4:3,C.body);segment([xx,yy],[xx+j*(4+ext),yy+7],heavy?3.5:2.4,C.shade);claw(xx+j*(4+ext),yy+7,j);}
  if(v===0){for(let j of [-1,1])poly([[x+j*w,y-2],[x+j*(w+4),y-13],[x+j*(w+9),y-2],[x+j*w,y+5]],C.light);}
  if(v===1){poly([[x-w,y-3],[x-w-5,y+5],[x-w-8,y+27],[x-5,y+18],[x+4,y+19],[x+w+2,y+24],[x+w,y-3]],C.deep);ln([[x-w-4,y+6],[x-w-5,y+22]],C.accent,2);}
  if(v===2){poly([[x-7,y-23],[x,y-36],[x+7,y-23]],C.accent);dot(x,y-31,2,3,C.glow);}
  if(v===3){poly([[x-w-4,y+1],[x-w-13,y-3],[x-w-12,y+15],[x-w-3,y+21],[x-w+1,y+13]],C.shade);rune(x-w-8,y+8,4);}
  if(v===4){poly([[x+w+1,y-6],[x+w+10,y-13],[x+w+12,y+7],[x+w+4,y+12]],C.body);ln([[x+w+5,y-7],[x+w+7,y+6]],C.shine,2);}
  if(raider||e%3===2){const ax=x+w+ext*2,ay=y+10-(attack?9:0);segment([ax-2,ay+5],[ax+5,ay-5],1.5,C.deep);poly([[ax+4,ay-5],[ax+12,ay-17],[ax+14,ay-18],[ax+10,ay-4],[ax+6,ay]],C.light);}
  else if(heavy){poly([[x-w-6,y+1],[x-w+2,y-4],[x-w+3,y+15],[x-w-4,y+20],[x-w-11,y+13]],C.shade);rune(x-w-5,y+7,3);}
  break;}
 case 'construct':case 'relic':{
  const floating=spec.shape==='relic',x=35,y=32-step-(floating?4:0),w=12+v;
  if(!floating){for(let j of [-1,1]){segment([x+j*8,y+13],[x+j*12,52],3,C.deep);segment([x+j*12,52],[x+j*14+step*j,62],2.7,C.shade);poly([[x+j*14+step*j-5,62],[x+j*14+step*j+4,61],[x+j*14+step*j+6,65],[x+j*14+step*j-6,65]],C.body);}}
  else {for(let i=0;i<3+v%2;i++){const a=x-11+i*7;shard(a,y+20+i%2*3,2,4,C.shade);}}
  if(e%3===0){oval(x,y,w+3,w+1,C.deep);oval(x,y,w-1,w-3,C.body);oval(x,y,w-6,w-8,C.ink);oval(x,y,w-9,w-10,C.accent);for(let i=0;i<7+q;i++){const a=i*Math.PI*2/(7+q);poly([[x+Math.cos(a)*(w-1),y+Math.sin(a)*(w-1)],[x+Math.cos(a+.1)*(w+5),y+Math.sin(a+.1)*(w+5)],[x+Math.cos(a+.28)*(w+4),y+Math.sin(a+.28)*(w+4)]],C.shade);}}
  else {poly([[x-w,y-9],[x-6,y-17],[x+9,y-14],[x+w,y-6],[x+w,y+13],[x+5,y+18],[x-10,y+14]],C.body);poly([[x-w+2,y-8],[x-6,y-15],[x+9,y-12],[x+w-2,y-5],[x+3,y-2]],C.light,null);oval(x+3,y+1,6+v%2,7,C.deep);oval(x+4,y+1,3,4,C.accent);glint(x+3,y-1);}
  for(let j of [-1,1]){let a=x+j*w,b=y-1,xx=a+j*(8+ext),yy=b+(attack&&j===1?-5:7);if(floating){shard(xx,yy,4+q%2,8,C.shade);ln([[a,b],[xx,yy]],C.accent,1.2);}else{oval(a,b,4,4,C.deep);segment([a,b],[xx,yy],3,C.body);oval(xx,yy,4,4,C.deep);poly([[xx-3,yy+1],[xx+4,yy+2],[xx+8,yy+7],[xx,yy+8]],C.light);}}
  if(v===0){for(let j of [-1,1])shard(x+j*(w+5),y-12,4,10,C.accent);}
  if(v===1){poly([[x-8,y-12],[x,y-30],[x+9,y-12],[x+3,y-6]],C.light);}
  if(v===2){oval(x-w-4,y-10,5,7,C.body);oval(x+w+4,y-10,5,7,C.body);oval(x-w-4,y-10,2,3,C.glow);oval(x+w+4,y-10,2,3,C.glow);}
  if(v===3){for(let j of [-1,1])poly([[x+j*w,y+5],[x+j*(w+8),y+19],[x+j*(w+11),y+7]],C.shade);}
  if(v===4){poly([[x-w+2,y-4],[x-w-6,y-17],[x-w-4,y-20],[x-w+4,y-10]],C.light);poly([[x+w-2,y-4],[x+w+6,y-17],[x+w+4,y-20],[x+w-4,y-10]],C.light);}
  if(attack){for(let i=0;i<5;i++)dot(x+w+5+i*3,y-2+i%2*4,2,2,C.glow);}
  if(q%2)shard(x,y-19,4,7,C.accent);else rune(x,y-19,4);
  break;}
 case 'crab':case 'spider':{
  const spider=spec.shape==='spider',x=33,y=43-(attack?1:0);shellLegs(x,y,spider?4:3+q%2,true);
  if(spider){oval(x-8,y-7,14+v,12+v*.4,C.body);oval(x+9,y-4,10,8,C.shade);poly([[x-20,y-10],[x-8,y-18],[x+1,y-13],[x+3,y-5],[x-7,y-3]],C.light,null);}
  else{poly([[x-19,y-5],[x-12,y-15],[x+6,y-16],[x+18,y-10],[x+20,y+2],[x+7,y+8],[x-10,y+7]],C.body);poly([[x-12,y-13],[x+4,y-14],[x+15,y-9],[x+4,y-3],[x-10,y-4]],C.light,null);ln([[x-10,y-7],[x-5,y+5],[x+4,y+3],[x+9,y-6]],C.deep,1.5);}
  for(let j of [-1,1]){const a=x+j*13,b=y+1,xx=x+j*(18+q%2)+ext,yy=y-7+j*7;segment([a,b],[xx,yy],2.8,C.shade);if(spider){claw(xx,yy,j);}else{poly([[xx-4,yy-5],[xx+2,yy-7],[xx+8,yy-3],[xx+5,yy+2],[xx-1,yy+1]],C.body);poly([[xx+4,yy-4],[xx+10,yy-7],[xx+12,yy-4],[xx+7,yy],[xx+11,yy+3],[xx+8,yy+6],[xx+3,yy+1]],C.light);}}
  if(v===0){poly([[x-15,y-14],[x-22,y-23],[x-21,y-10]],C.deep);poly([[x+2,y-16],[x+9,y-24],[x+10,y-13]],C.light);}
  if(v===1){poly([[x+18,y-2],[x+29,y-13],[x+33,y-9],[x+27,y-1],[x+32,y+5],[x+25,y+10],[x+18,y+6]],C.light);}
  if(v===2){for(let k=0;k<4;k++)poly([[x-10+k*6,y-16],[x-8+k*6,y-22-k%2*3],[x-4+k*6,y-15]],C.shade);}
  if(v===3){oval(x-13,y-13,8,11,C.body);ln([[x-16,y-21],[x-13,y-7]],C.shine,2);}
  if(v===4){poly([[x-18,y],[x-28,y-4],[x-29,y+7],[x-18,y+8]],C.shade);}
  eye(x+12,y-8);eye(x+6,y-8);if(e%2)crest(x+7,y-15,C.shade);rune(x-5,y-6,3+v%2);break;}
 case 'serpent':{
  const y=45,segments=9;for(let i=0;i<segments;i++){const x=9+i*6,y0=y+Math.sin(i*.9+phase*.7)*8;oval(x,y0,6,5+i%2,C.shade);poly([[x-4,y0-3],[x,y0-5],[x+4,y0-2],[x+1,y0]],C.light,null);dot(x,y0+2,2,1,C.accent);}
  const x=57+ext,yh=33-(attack?8:0);segment([51,43],[x,yh+5],4,C.body);poly([[x-7,yh-2],[x-3,yh-8],[x+5,yh-9],[x+11,yh-3],[x+8,yh+4],[x-4,yh+5]],C.shade);poly([[x-4,yh-6],[x+4,yh-8],[x+9,yh-3],[x+2,yh-1]],C.light,null);eye(x+5,yh-3);ln([[x+8,yh+1],[x+13,yh+2],[x+14,yh+5]],C.accent,1.3);if(v===0){poly([[x-2,yh-8],[x-11,yh-18],[x-9,yh-6]],C.light);}
  if(v===1){for(let k=0;k<4;k++)poly([[17+k*10,40],[19+k*10,31-k%2*4],[23+k*10,40]],C.shade);}
  if(v===2){poly([[8,45],[0,33],[3,48],[10,51]],C.accent);}
  if(v===3){poly([[x-4,yh-6],[x+1,yh-17],[x+7,yh-8]],C.light);poly([[x-7,yh-2],[x-15,yh+4],[x-4,yh+5]],C.accent);}
  if(v===4){for(let k=0;k<3;k++)shard(27+k*8,37,3,6,C.light);}
  if(e%2)crest(50,41,C.accent);break;}
 case 'amphibian':{
  const x=35,y=43-(attack?6:0),w=15+v;for(let j of [-1,1]){const a=x+j*12,b=y+3,xx=a+j*6+step*j;segment([a,b],[xx,y+14],4.2,C.shade);segment([xx,y+14],[xx+j*7+step*j,62],3.2,C.deep);claw(xx+j*7,62,j);}
  oval(x,y,w,12,C.body);poly([[x-w+3,y-5],[x-7,y-13],[x+10,y-11],[x+w-2,y-5],[x+6,y+2],[x-13,y+2]],C.light,null);oval(x+12+ext,y-5,10,8,C.shade);eye(x+15+ext,y-8,true);eye(x+9+ext,y-8);ln([[x+7+ext,y-1],[x+19+ext,y]],C.deep,1.5);
  for(let i=0;i<5+q;i++){const a=x-w+5+i*4,b=y+Math.sin(i)*3;dot(a,b,2,2,C.deep);dot(a,b-1,1,1,C.accent);}if(v===0){poly([[x-w,y-3],[x-w-13,y-12],[x-w-9,y+6],[x-w,y+7]],C.body);}
  if(v===1){for(let k=0;k<4;k++)poly([[x-9+k*6,y-9],[x-8+k*6,y-19],[x-3+k*6,y-10]],C.shade);}
  if(v===2){oval(x+7,y-12,5,5,C.body);oval(x+18,y-12,5,5,C.body);eye(x+8,y-14);eye(x+19,y-14);}
  if(v===3){poly([[x-5,y-12],[x+1,y-26],[x+10,y-13]],C.accent);}
  if(v===4){poly([[x-w,y+3],[x-w-10,y+10],[x-w-5,y+14],[x-w+2,y+9]],C.light);}
  if(e%2)crest(x+1,y-12,C.accent);if(attack)ln([[x+20,y],[x+29,y-3],[x+31,y]],C.accent,2);break;}
 case 'prism':{
  const x=35,y=34-step,w=12+v;
  for(let j of [-1,1]){shard(x+j*9,y+16,5,13,C.shade);shard(x+j*(12+v)+step*j,y+27,4,6,C.body);}
  shard(x,y,w,20,C.body);shard(x+3,y-17,7+q%2,12,C.shade);
  for(let j of [-1,1]){shard(x+j*(w+4+ext),y+1-(attack?4:0),4+v%2,10,C.accent);shard(x+j*(w+8+ext),y+9-(attack?7:0),3,6,C.light);}
  if(v===0){for(let j of [-1,1])shard(x+j*(w+4),y-17,4,12,C.accent);}
  if(v===1){shard(x,y-31,5,10,C.accent);}
  if(v===2){for(let j of [-1,1])shard(x+j*(w+7),y+19,5,10,C.light);}
  if(v===3){shard(x-10,y-15,6,9,C.body);shard(x+12,y-10,7,13,C.shade);}
  if(v===4){for(let k=0;k<4;k++)shard(x-12+k*8,y+13,3,10,C.accent);}
  rune(x+3,y-2,5);eye(x+5,y-16);if(e%2)for(let i=0;i<3;i++)shard(x-9+i*7,y+2,3,6,C.light);break;}
 default:break;
 }
 c.restore();
 // Sparse deterministic raster chips and highlights, clipped to the sprite.
 // This adds material variation without changing transparent silhouette or eyes.
 c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=.23;
 for(let i=0;i<44+spec.mark*8;i++){const x=9+Math.floor(rnd()*54),y=10+Math.floor(rnd()*54);dot(x,y,rnd()>.7?2:1,1,i%4===0?C.shine:i%3===0?C.deep:C.light);}
 c.restore();
 // Determine complete original silhouette in overscan. Keep a common ground
 // anchor (65px), preserve natural hover gaps, and fit just enough to leave
 // a real transparent margin at both edges. No clipped weapons/head crests.
 const data=c.getImageData(0,0,100,92).data;let lx=100,ly=92,hx=-1,hy=-1;
 for(let yy=0;yy<92;yy++)for(let xx=0;xx<100;xx++)if(data[(yy*100+xx)*4+3]>32){lx=Math.min(lx,xx);ly=Math.min(ly,yy);hx=Math.max(hx,xx);hy=Math.max(hy,yy);}
 const ground=Math.max(77,hy),centre=50,scale=Math.min(1,33/Math.max(1,centre-lx,hx-centre),63/Math.max(1,ground-ly));
 const fitted=canvas(72,68);if(!fitted)return null;const o=fitted.getContext('2d');o.imageSmoothingEnabled=false;o.drawImage(im,Math.round(36-centre*scale),Math.round(64-ground*scale),Math.round(100*scale),Math.round(92*scale));return fitted;
}
function renderBattle(spec,action){
 const a=render72(spec,action?1:0,0),out=canvas(144,136);if(!a||!out)return null;const c=out.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(a,0,0,144,136);return out;
}
function renderField(spec,walking,phase,dir){
 const a=render72(spec,walking?2:0,phase),out=canvas(40,40);if(!a||!out)return null;const c=out.getContext('2d');c.imageSmoothingEnabled=false;
 // World renderer anchors at 82% of sprite height; feet sit on pixel 32.
 if(dir==='left'){c.translate(40,0);c.scale(-1,1);}c.drawImage(a,2,-1,36,34);return out;
}
export function futureBattleFrame(row,action=false){
 const s=futureSpeciesArt(row);if(!s)return null;const k=s.id+':'+(action?'action':'idle'),img=lru(battleCache,k,()=>renderBattle(s,action),BATTLE_LIMIT);return img?{img,spec:s}:null;
}
export function futureEcologyFrame(id,time=0,walking=false,dir='right',stride=null){
 const s=futureSpeciesArt(id);if(!s)return null;const phase=walking?Math.floor(((stride??time*8)%4+4)%4):0,face=dir==='left'?'left':'right',k=s.id+':'+(walking?'walk'+phase:'idle')+':'+face;
 return lru(fieldCache,k,()=>renderField(s,walking,phase,face),FIELD_LIMIT);
}
export function futureArtCacheStats(){return {battle:battleCache.size,field:fieldCache.size,battleLimit:BATTLE_LIMIT,fieldLimit:FIELD_LIMIT,metadata:registry.size,described:specs.size};}
export function clearFutureArtCache(){battleCache.clear();fieldCache.clear();specs.clear();}
