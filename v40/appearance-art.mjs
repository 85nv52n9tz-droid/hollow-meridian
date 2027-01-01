
function demoAsset(path){return path;}
const PALETTES={cael:{skin:'#dbb193',skinHi:'#f8dbb6',hair:'#3f3130',hairHi:'#87624b',coat:'#466b8d',hi:'#82a4b5',shadow:'#273e5a',trim:'#f0b979'}};
const pix=(c,color,x,y,w=1,h=1)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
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
function human(c,x,y,pal='cael',dir='down',phase=0,walking=false,npcLook=null){
 const p={...(PALETTES[pal]||PALETTES.cael)}
 if(pal==='iona')Object.assign(p,{hair:'#702724',hairHi:'#dc6440',coat:'#673662',hi:'#bb7394',trim:'#ffc26a'})
 if(pal==='taran')Object.assign(p,{hair:'#696068',hairHi:'#ead6ba',coat:'#214357',hi:'#477075',trim:'#d38b40'})
 if(pal==='cael')Object.assign(p,{coat:'#214664',hi:'#4882a0',hair:'#43242a',hairHi:'#975037',trim:'#ffbb48'})
 const selected=pal==='cael'?npcLook?.appearance:null;
 if(selected?.outfit){const [coat,shadow,hi,trim]=selected.outfit.palette;Object.assign(p,{coat,shadow,hi,trim});}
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
 if(selected){
 const r=(col,x,y,w,h)=>pix(c,col,x,y,w,h),K=colors.K;
 const [bt,bs,bh,ba]=selected.boots.palette;
 for(const xx of [5,11]){const gy=(xx===5?-1:1)*gait;r(K,xx,23+gy,5,5);r(bs,xx+1,24+gy,3,3);r(bt,xx+1,24+gy,2,2);r(bh,xx+1,26+gy,3,1);if(selected.boots.style==='gaiters')r(bt,xx+1,21,3,4);if(selected.boots.style==='ridge')r(ba,xx+1,24,3,1);if(selected.boots.style==='deck')r(bh,xx+1,23,3,1);if(selected.boots.style==='shoes'){r(colors.H,xx+1,24,3,1);r(bt,xx+1,25,3,2)}}
 const mode=selected.outfit.style;
 if(mode==='cloak'){r(K,1,13,4,9);r(p.coat,2,14,3,7);r(K,15,13,4,9);r(p.hi,15,14,3,7);r(p.trim,2,21,3,1);r(p.trim,15,21,3,1)}
 if(mode==='robe'){r(K,3,21,14,4);r(p.coat,4,21,12,3);r(p.trim,4,24,12,1)}
 if(mode==='jacket'){r(p.shadow,5,20,10,2);r(p.trim,6,20,8,1)}
 if(mode==='vest'){r(p.hi,6,14,2,6);r(p.hi,12,14,2,6)}
 const [a,b,h,t]=selected.hat.palette;
 switch(selected.hat.style){
 case 'beret':r(K,1,0,17,5);r(a,2,1,15,3);r(h,4,1,10,1);r(t,3,4,14,1);break;
 case 'cap':r(K,3,0,14,6);r(a,4,1,12,4);r(h,6,1,7,1);r(b,3,5,16,2);break;
 case 'hood':r(K,1,0,18,11);r(a,2,1,16,9);r(h,3,1,14,2);if(dir!=='up'){r(colors.S,6,6,8,4);r(colors.E,7,7,2,1);r(colors.E,11,7,2,1)}r(t,3,10,2,1);r(t,15,10,2,1);break;
 case 'brim':r(K,5,-1,10,7);r(a,6,0,8,5);r(h,7,0,5,1);r(t,6,4,8,1);r(K,0,5,20,3);r(a,1,5,18,2);break;
 case 'band':r(K,2,3,16,4);r(a,3,4,14,2);r(h,4,4,9,1);r(a,17,5,2,5);break;
 }
 }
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
function sleeping(c,x,y,pal='cael'){
 c.save();c.beginPath();c.rect(x,y-1,24,14);c.clip()
 human(c,x,y+4,pal,'down',4);c.restore()
 pix(c,'#eee2cc',x+4,y+12,16,1)
}


const SLOTS=['hat','outfit','boots'];
const items=(slot,rows)=>rows.map(([name,style,palette],i)=>Object.freeze({id:'starter-'+slot+'-'+i,slot,name,style,palette}));
const STARTER_GARMENTS=Object.freeze([
 ...items('hat',[
 ['Cartographer’s beret','beret',['#624135','#291b29','#a45d3d','#e2ae70']],
 ['Wayfarer cap','cap',['#70432d','#302025','#b17843','#d7b57c']],
 ['Woodland hood','hood',['#455b39','#222e25','#819859','#c2b978']],
 ['Surveyor’s brim','brim',['#51405c','#231b32','#9979a2','#e0bb7d']],
 ['Harbour kerchief','band',['#934b35','#482529','#cd8051','#e5bf80']]]),
 ...items('outfit',[
 ['Surveyor’s coat','coat',['#214664','#17293d','#4882a0','#ffbb48']],
 ['Briar trail cloak','cloak',['#536d46','#24372d','#9cac67','#cfa45c']],
 ['Garnet travelling robe','robe',['#77383f','#371e30','#b36760','#efc77c']],
 ['Quay leather jacket','jacket',['#84563a','#392d29','#c09260','#ddc090']],
 ['Moonwatch vest','vest',['#4f436e','#29253e','#b4a1c7','#e6c778']]]),
 ...items('boots',[
 ['Road-worn boots','road',['#754a34','#37272a','#bc8a59','#e1b06a']],
 ['Reed marsh gaiters','gaiters',['#546746','#263629','#9aaf76','#b9a76c']],
 ['Ridgewalker boots','ridge',['#5d5d68','#292c38','#a9a8b7','#d5bb7d']],
 ['Harbour deck boots','deck',['#385774','#1c2c44','#699abc','#d5b66f']],
 ['Soft traveller shoes','shoes',['#946f4a','#4a342d','#ceb082','#d9ae63']]])
]);
const catalog=new Map(STARTER_GARMENTS.map(g=>[g.id,g]));
const DEFAULT_APPEARANCE=Object.freeze({hat:'starter-hat-0',outfit:'starter-outfit-0',boots:'starter-boots-0'});
function registerGarments(list){for(const g of list??[]){if(!g||typeof g.id!=='string'||!SLOTS.includes(g.slot)||!Array.isArray(g.palette)||g.palette.length<4||!g.palette.slice(0,4).every(c=>/^#[0-9a-f]{6}$/i.test(c)))throw Error('Invalid garment descriptor');const alias={circlet:'band',mantle:'cloak',robes:'robe',cuirass:'vest',tall:'gaiters',studded:'ridge',short:'shoes',wool:'gaiters',plate:'ridge'};catalog.set(g.id,Object.freeze({...g,style:alias[g.style]||g.style}));}}
function garment(id){return catalog.get(id)||null}
function garmentList(slot){return [...catalog.values()].filter(g=>!slot||g.slot===slot)}
function appearanceOf(state){const selection=state?.appearance??state??{};return Object.fromEntries(SLOTS.map(slot=>[slot,catalog.get(selection[slot])?.slot===slot?selection[slot]:DEFAULT_APPEARANCE[slot]]))}
function setAppearance(state,selection){if(!state||!selection||!SLOTS.every(slot=>catalog.get(selection[slot])?.slot===slot))return false;state.appearance=appearanceOf(selection);return true}
function appearanceKey(selection){return SLOTS.map(slot=>appearanceOf(selection)[slot]).join('|')}
function appearanceLayers(selection){const s=appearanceOf(selection);return Object.fromEntries(SLOTS.map(slot=>[slot,catalog.get(s[slot])]))}
function drawAppearanceSprite(ctx,selection,direction='down',phase=0,walking=false,sleeping=false){
 const look={appearance:appearanceLayers(selection),canonical:true};
 if(sleeping){ctx.save();ctx.beginPath();ctx.rect(4,3,24,14);ctx.clip();human(ctx,4,8,'cael',direction,4,false,look);ctx.restore();pix(ctx,'#eee2cc',8,16,16,1);}
 else human(ctx,4,7,'cael',direction,phase,walking,look);
}
const portraitImage=typeof Image==='undefined'?null:new Image();
if(portraitImage)portraitImage.src=demoAsset('./artpack/portraits/cael.png');
const spriteArt=new Map();
const artReadyListeners=new Set();
function asset(name,absolutePath=null){if(typeof Image==='undefined')return null;let im=spriteArt.get(name);if(!im){im=new Image();im.src=demoAsset(absolutePath||('./artpack/creator/'+name+'.webp'));im.addEventListener('load',()=>{for(const f of artReadyListeners)f()});spriteArt.set(name,im)}return im}
if(typeof Image!=='undefined'){for(let i=0;i<5;i++)for(const tag of ['hat-','boots-','outfit-','outfit-icon-'])asset(tag+i);}
function garmentArt(id){const m=/^starter-(hat|outfit|boots)-(\d)$/.exec(id);return m?demoAsset('./artpack/creator/'+m[1]+(m[1]==='outfit'?'-icon':'')+'-'+m[2]+'.webp'):garment(id)?.art?demoAsset('./'+garment(id).art.replace(/^\.\//,'')):null}
function paintedStarter(c,g,direction){
 const outfit=/^starter-outfit-(\d)$/.exec(g.outfit.id),hat=/^starter-hat-(\d)$/.exec(g.hat.id),boots=/^starter-boots-(\d)$/.exec(g.boots.id);
 const side=direction==='left'||direction==='right',back=direction==='up',suffix=side?'-side':back?'-back':'';
 const styleIndex={coat:0,cloak:1,robe:2,jacket:3,vest:4},hatIndex={beret:0,cap:1,hood:2,brim:3,band:4},bootIndex={road:0,gaiters:1,ridge:2,deck:3,shoes:4};
 const oi=outfit?Number(outfit[1]):styleIndex[g.outfit.style]??0,hh=hat?Number(hat[1]):hatIndex[g.hat.style]??1,bt=boots?Number(boots[1]):bootIndex[g.boots.style]??0;
 const img=asset('outfit-'+oi+suffix), hi=asset('hat-'+hh+suffix),bi=asset('boots-'+bt+suffix);
 const fallbackHat=asset('hat-'+hh),fallbackBoot=asset('boots-'+bt);
 const custom=(g,slot)=>!g?.id.startsWith('starter-')&&g.art&&!side&&!back?asset('custom-'+g.id,'./'+g.art.replace(/^\.\//,'')):null;
 const customO=custom(g.outfit,'outfit'),customH=custom(g.hat,'hat'),customB=custom(g.boots,'boots');
 const ready=v=>v?.complete&&v.naturalWidth;
 if(!ready(img)||!ready(fallbackHat)||!ready(fallbackBoot))return false;
 c.save();if(direction==='left'){c.translate(300,0);c.scale(-1,1)}
 // Found garments are full replacement layers, not overlays on an existing coat.
 // Sample only the neutral body's head, hands and trousers; never copy its
 // shirt or vest beneath the replacement. This also removes blue coat hems.
 const neutral=asset('outfit-4'),replaceBody=ready(customO)&&ready(neutral)&&!side&&!back;
 if(replaceBody){
  const part=(x,y,w,h)=>c.drawImage(neutral,x,y,w,h,x,y,w,h);
  part(0,0,300,101); // original face/neck
  part(108,211,84,229); // central trousers
  part(82,222,27,33);part(190,222,28,33); // the two hands
  // Standard standing width; authored garment proportions determine its
  // hem and sleeve length. The custom shape replaces the starter entirely.
  const aw=155,ah=Math.min(275,aw*customO.naturalHeight/customO.naturalWidth);
  c.drawImage(customO,150-aw/2,79,aw,ah);
  // Hands are exposed beneath the cuffs, not painted into the garment.
  part(84,232,25,23);part(191,232,23,23);
  // Retain both neutral boots only when no replacement footwear is selected.
  if(bt===0&&boots)part(87,340,126,81);
 }else c.drawImage(img,0,0,300,440);
 if(!replaceBody&&!outfit){
  // Directional fallback fabric accents preserve authored silhouette and item color.
  c.globalCompositeOperation='source-atop';c.globalAlpha=.25;c.fillStyle=g.outfit.palette[0];c.fillRect(90,85,120,210);c.globalAlpha=1;c.globalCompositeOperation='source-over';
 }
 const actualH=ready(customH)?customH:ready(hi)?hi:fallbackHat;
 const actualB=ready(customB)?customB:ready(bi)?bi:fallbackBoot;
 if(hh===2&&!side&&!back){
  const layer=document.createElement('canvas');layer.width=124;layer.height=124;
  const x=layer.getContext('2d');x.drawImage(actualH,6,0,112,124);x.globalCompositeOperation='destination-out';x.beginPath();x.ellipse(62,63,30,39,0,0,Math.PI*2);x.fill();c.drawImage(layer,88,1);
 }else{
  const size=[[84,48,108,14],[89,47,105,13],[104,102,98,4],[118,60,91,9],[83,65,108,20]][hh];
  if(side){size[0]*=.73;size[2]=150-size[0]/2+3;if(hh===2){size[1]=89;size[3]=7}}
  c.drawImage(actualH,size[2],size[3],size[0],size[1]);
 }
 if(bt!==0||!boots){
  const bw=side?55:112,bh=[66,80,74,71,40][bt],bx=side?124:150-bw/2,by=412-bh;
  if(replaceBody){
   // Lower neutral cut excludes the original shoes; preserve authentic
   // cloth legs for the ankle-length shoe by extending the trouser crop.
   c.clearRect(82,Math.max(342,by),136,82);
   if(bt===4)c.drawImage(neutral,106,305,88,34,106,333,88,by-333);
   if(ready(customO)){const aw=155,ah=Math.min(275,aw*customO.naturalHeight/customO.naturalWidth);if(79+ah>342){c.save();c.beginPath();c.rect(0,342,300,100);c.clip();c.drawImage(customO,150-aw/2,79,aw,ah);c.restore()}}
  }else if(bt===4){c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=.88;c.fillStyle='#3c302d';c.fillRect(side?123:102,346,side?42:96,36);c.restore()}
  c.drawImage(actualB,bx,by,bw,bh);
 }
 c.restore();return true;
}

function drawAppearancePreview(canvas,selection,direction='down'){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height; c.clearRect(0,0,w,h);c.save();c.scale(w/300,h/440);
 const g=appearanceLayers(selection);if((Object.values(g).every(v=>v.id.startsWith('starter-')||v.art))&&paintedStarter(c,g,direction)){c.restore();return;}const [base,dark,light,accent]=g.outfit.palette,[boot,bootDark,bootLight,bootAccent]=g.boots.palette,[hat,hatDark,hatLight,hatAccent]=g.hat.palette;
 const side=direction==='left'||direction==='right',back=direction==='up';if(direction==='left'){c.translate(300,0);c.scale(-1,1)}
 const path=(points,fill,stroke='#211922',width=2)=>{c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}};
 const line=(pts,col,width=1)=>{c.beginPath();c.moveTo(...pts[0]);pts.slice(1).forEach(p=>c.lineTo(...p));c.strokeStyle=col;c.lineWidth=width;c.stroke()};
 const grad=(x1,y1,x2,y2,a,b)=>{const v=c.createLinearGradient(x1,y1,x2,y2);v.addColorStop(0,a);v.addColorStop(1,b);return v};
 const ell=(x,y,rx,ry,fill,stroke=null)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke()}};
 ell(150,411,75,12,'#080d1caa');
 // legs and boots
 const legs=side?[126,151]:[113,158];for(const x of legs){
 path([[x,274],[x+31,274],[x+28,350],[x+3,350]],grad(x,270,x+30,340,'#56484a','#211d2b'));
 const len=g.boots.style==='shoes'?375:g.boots.style==='gaiters'?322:343;
 path([[x+1,len],[x+29,len],[x+26,386],[x+43,394],[x+43,406],[x-4,406],[x-6,396]],grad(x,len,x+35,400,bootLight,bootDark));
 path([[x+1,len],[x+27,len],[x+25,len+7],[x+2,len+7]],bootAccent);line([[x+3,393],[x+34,393]],bootLight,2);line([[x-4,404],[x+43,404]],'#171725',4);
 if(g.boots.style==='ridge')for(let y=355;y<390;y+=9)line([[x+4,y],[x+25,y+3]],bootAccent,3);
 if(g.boots.style==='gaiters')for(let y=len+14;y<382;y+=10)line([[x+2,y],[x+28,y-2]],bootLight,2);
 if(g.boots.style==='deck')path([[x+6,354],[x+25,354],[x+25,360],[x+6,360]],bootDark,bootAccent);
 if(g.boots.style==='road')for(let y=359;y<382;y+=11)line([[x+7,y],[x+22,y]],bootAccent,2);
 }
 const left=side?123:95,right=side?175:207,hem=g.outfit.style==='robe'?342:g.outfit.style==='jacket'?269:g.outfit.style==='vest'?277:g.outfit.style==='cloak'?323:311;
 if(g.outfit.style==='cloak')path([[130,110],[173,110],[223,152],[234,hem],[67,hem],[77,153]],grad(72,130,220,320,light,dark));
 // torso sleeves hands
 path([[left,131],[left-22,151],[left-31,232],[left-23,248],[left-9,240],[left+8,166]],grad(left-28,145,left+6,230,light,dark));
 path([[right,131],[right+22,151],[right+29,232],[right+20,249],[right+6,237],[right-2,165]],grad(right,145,right+25,235,base,dark));
 for(const x of [left-25,right+10])path([[x,231],[x+16,231],[x+19,251],[x+9,262],[x+1,255]],grad(x,231,x+18,254,'#d9a372','#925f42'));
 const skirt=g.outfit.style==='robe'?42:g.outfit.style==='jacket'?5:24;
 path([[left,130],[136,115],[164,115],[right,130],[right-12,211],[right+skirt,hem],[side?158:150,hem-18],[left-skirt,hem],[left+12,211]],grad(left,138,right+skirt,hem,light,dark));
 for(let i=0;i<5;i++)line([[left+12+i*10,192],[left+7+i*12,hem-8]],i%2?base:dark,2);
 if(!back){
 path([[137,124],[151,166],[164,123],[180,138],[158,189],[150,225],[138,181],[118,136]],base,accent,2);
 line([[150,225],[150,hem-20]],accent,3);for(let i=0;i<5;i++){ell(155,182+i*12,3,3,accent);ell(155,181+i*12,1,1,'#fff4d2')}
 path([[left+2,211],[right-2,211],[right,224],[left,224]],'#553626',dark);
 path([[141,209],[160,209],[160,227],[141,227]],accent,dark);path([[145,213],[156,213],[156,222],[145,222]],'#422b28',null);
 }else{line([[150,132],[150,hem-19]],accent,2);path([[125,146],[176,146],[168,212],[131,212]],base,accent,2);}
 for(const x of [left+12,right-15]){line([[x,225],[x-6,hem-9]],accent,1.5);if(g.outfit.style==='vest')line([[x,148],[x,206]],light,3)}
 line([[left-skirt+4,hem-6],[side?158:150,hem-24],[right+skirt-4,hem-6]],accent,3);
 // scarf and neck
 path([[126,101],[169,99],[184,117],[174,134],[129,129],[115,115]],grad(115,100,180,132,'#e2a354','#8b4d20'),'#42272a');
 line([[127,111],[164,123],[176,119]],'#f6ca74',2);
 if(!back&&!side&&portraitImage?.complete&&portraitImage.naturalWidth){
 const sw=portraitImage.naturalWidth,sh=portraitImage.naturalHeight;c.drawImage(portraitImage,0,0,sw,sh*.62,99,6,102,114);
 }else{
 path([[112,39],[125,23],[166,22],[186,45],[186,84],[170,106],[141,111],[121,99],[111,78]],grad(113,22,181,100,'#d59e78','#8b5040'));
 path([[106,55],[109,25],[127,13],[149,10],[170,19],[188,12],[193,32],[184,55],[170,44],[162,62],[141,53],[131,72],[121,79],[110,72]],grad(104,15,190,65,'#975538','#43242a'));
 if(back)path([[108,51],[129,38],[164,36],[189,49],[184,90],[168,103],[128,99],[112,84]],'#532c2c');
 else{line([[166,67],[179,67]],'#412332',3);ell(175,72,2,3,'#f4d4a5');line([[180,82],[187,84],[180,88]],'#7d4435',2);line([[167,95],[179,95]],'#5b3433',2);}
 }
 // hat overlays preserve silhouettes
 if(g.hat.style==='beret'){path([[104,46],[91,32],[101,16],[130,8],[168,11],[189,25],[194,45],[178,50],[116,50]],grad(91,8,194,50,hatLight,hatDark));line([[108,44],[185,47]],hatAccent,3);ell(145,12,4,3,hatAccent);}
 if(g.hat.style==='cap') {path([[100,47],[110,20],[138,11],[172,17],[191,34],[190,48],[209,53],[195,60],[104,55]],grad(101,16,198,64,hatLight,hatDark));line([[109,47],[190,48]],hatAccent,3);}
 if(g.hat.style==='hood') {path([[99,87],[90,46],[107,16],[143,1],[181,17],[203,50],[200,94],[181,108],[181,72],[176,40],[138,28],[117,54],[119,94]],grad(91,4,202,108,hatLight,hatDark));line([[119,93],[117,54],[138,28],[176,40],[182,95]],hatAccent,3);}
 if(g.hat.style==='brim'){path([[105,47],[114,9],[177,8],[193,47],[224,53],[224,62],[80,62],[75,54]],grad(80,8,224,64,hatLight,hatDark));path([[106,39],[193,39],[196,47],[104,47]],hatAccent);}
 if(g.hat.style==='band'){path([[101,40],[125,27],[179,31],[193,44],[187,56],[105,51]],grad(101,27,193,56,hatLight,hatDark));path([[190,40],[213,53],[204,83],[196,58]],hat,hatDark);line([[108,45],[189,48]],hatAccent,3);}
 // deliberate fabric stitch and contour details
 for(let j=0;j<8;j++){let y=235+j*8;if(y<hem-9){line([[left+7,y],[left+11,y+1]],light,1);line([[right-8,y],[right-12,y+1]],light,1)}}
 c.restore();
}
function previewReady(cb){if(portraitImage&&!portraitImage.complete)portraitImage.addEventListener('load',cb,{once:true});artReadyListeners.add(cb);return ()=>artReadyListeners.delete(cb);}


const dirs=['down','right','up','left'], names=['Front','Right','Back','Left'];
function openCharacterCreator({onBegin,onCancel=null,reduced=false,initial=null,items=STARTER_GARMENTS,mode='creator',tailorName='Tailor wardrobe'}){
 if(document.getElementById('characterCreator'))return;
 const pick=appearanceOf(initial||DEFAULT_APPEARANCE);let slot='outfit',dir=0,transition=false;
 const host=document.createElement('section');host.id='characterCreator';host.setAttribute('role','dialog');host.setAttribute('aria-modal','true');host.setAttribute('aria-label','Create Cael');
 host.innerHTML='<div class="creatorTop"><span>HOLLOW MERIDIAN · THE NINTH BELL</span><h1>Create Cael</h1><p>Dress the cartographer for the road ahead.</p></div><div class="creatorStage"><div class="creatorGlow"></div><div class="creatorCompass"><i></i><b>✦</b><span>N</span></div><canvas class="creatorIllustration" width="450" height="660" aria-label="Detailed view of Cael"></canvas><canvas class="creatorPixel" width="32" height="38" aria-label="In-game appearance"></canvas><div class="creatorView"><button type="button" data-turn="-1" aria-label="Turn left">‹</button><strong>Front</strong><button type="button" data-turn="1" aria-label="Turn right">›</button></div></div><div class="creatorControls"><nav aria-label="Clothing categories">'+SLOTS.map(s=>'<button type="button" data-slot="'+s+'">'+s[0].toUpperCase()+s.slice(1)+'</button>').join('')+'</nav><div class="creatorItem"><button type="button" data-cycle="-1" aria-label="Previous garment">‹</button><div><strong></strong><small></small></div><button type="button" data-cycle="1" aria-label="Next garment">›</button></div><div class="creatorChoices"></div><div class="creatorActions">'+(onCancel?'<button data-cancel type="button">Cancel</button>':'')+'<button id="creatorBegin" type="button">Begin Journey</button></div><p class="creatorNote">Appearance only · stats and story unchanged</p></div>';
 if(mode==='tailor'){host.querySelector('.creatorTop h1').textContent=tailorName;host.querySelector('.creatorTop p').textContent='Choose a permanently unlocked appearance.';host.querySelector('#creatorBegin').textContent='Wear';host.querySelector('.creatorNote').textContent='Preview only · appearance changes, properties do not';host.setAttribute('aria-label','Tailor wardrobe')}
 const game=document.getElementById('game'),overlay=document.getElementById('overlay'),old=[game?.inert,overlay?.inert];
 if(game)game.inert=true;if(overlay)overlay.inert=true;document.body.append(host);
 const detailed=host.querySelector('.creatorIllustration'),pixel=host.querySelector('.creatorPixel'),paint=()=>{if(!host.isConnected)return;drawAppearancePreview(detailed,pick,dirs[dir]);const ct=pixel.getContext('2d');ct.clearRect(0,0,32,38);drawAppearanceSprite(ct,pick,dirs[dir]);}
 function refresh(){
  host.querySelectorAll('[data-slot]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.slot===slot)));
  const list=items.filter(g=>g.slot===slot),index=list.findIndex(g=>g.id===pick[slot]);
  host.querySelector('.creatorItem strong').textContent=garment(pick[slot]).name;
  host.querySelector('.creatorItem small').textContent=(index+1)+' of '+list.length;
  host.querySelector('.creatorChoices').replaceChildren(...list.map((g,i)=>{const b=document.createElement('button');b.type='button';b.dataset.garment=g.id;b.title=g.name;b.setAttribute('aria-label',g.name);b.setAttribute('aria-pressed',String(i===index));const swatch=document.createElement('i');swatch.style.setProperty('--garment',g.palette[0]);swatch.style.setProperty('--accent',g.palette[3]);const icon=document.createElement('img');const src=garmentArt(g.id);if(src){icon.src=src;icon.alt='';swatch.append(icon)}else{swatch.textContent=g.slot==='hat'?'♜':g.slot==='boots'?'◇':'✦'}b.append(swatch);return b}));
  host.querySelector('.creatorView strong').textContent=names[dir];paint();
 }
 let unlisten;function close(){unlisten?.();host.remove();if(game)game.inert=old[0];if(overlay)overlay.inert=old[1];}
 let startX=null;detailed.addEventListener('pointerdown',e=>{startX=e.clientX;detailed.setPointerCapture(e.pointerId)});detailed.addEventListener('pointerup',e=>{if(startX!==null&&Math.abs(e.clientX-startX)>24){dir=(dir+(e.clientX>startX?1:3))%4;refresh()}startX=null});
 host.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||transition)return;
 if(b.dataset.slot){slot=b.dataset.slot;refresh()}
 else if(b.dataset.garment){pick[slot]=b.dataset.garment;refresh()}
 else if(b.dataset.turn){dir=(dir+Number(b.dataset.turn)+4)%4;refresh()}
 else if(b.dataset.cycle){const list=items.filter(g=>g.slot===slot),i=list.findIndex(g=>g.id===pick[slot]);pick[slot]=list[(i+Number(b.dataset.cycle)+list.length)%list.length].id;refresh()}
 else if(b.hasAttribute('data-cancel')){close();onCancel?.()}
 else if(b.id==='creatorBegin'){transition=true;dir=0;refresh();host.querySelectorAll('button').forEach(b=>b.disabled=true);host.querySelector('.creatorTop h1').textContent=mode==='tailor'?'Appearance equipped':'Your journey begins';host.querySelector('.creatorTop p').textContent='Your chosen outfit, in the world.';host.classList.add('creatorTransition');const elapsed=reduced?900:2050;setTimeout(()=>{close();onBegin(appearanceOf(pick))},elapsed)}
 });
 refresh();unlisten=previewReady(paint);host.querySelector('[data-slot="outfit"]').focus({preventScroll:true});
 return host;
}




export {SLOTS,STARTER_GARMENTS,DEFAULT_APPEARANCE,registerGarments,garment,garmentList,appearanceOf,setAppearance,appearanceKey,appearanceLayers,drawAppearanceSprite,drawAppearancePreview,openCharacterCreator};
