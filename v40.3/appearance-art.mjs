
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
function asset(name,absolutePath=null){if(typeof Image==='undefined')return null;let im=spriteArt.get(name);if(!im){im=new Image();im.addEventListener('load',()=>{for(const f of artReadyListeners)f()});im.src=demoAsset(absolutePath||('./artpack/creator/'+name+'.webp'));spriteArt.set(name,im)}return im}
if(typeof Image!=='undefined'){for(let i=0;i<5;i++)for(const tag of ['hat-','boots-','outfit-'])for(const suffix of ['', '-side','-back'])asset(tag+i+suffix);for(let i=0;i<5;i++)asset('outfit-icon-'+i);}
function garmentArt(id){const m=/^starter-(hat|outfit|boots)-(\d)$/.exec(id);return m?demoAsset('./artpack/creator/'+m[1]+(m[1]==='outfit'?'-icon':'')+'-'+m[2]+'.webp'):garment(id)?.art?demoAsset('./'+garment(id).art.replace(/^\.\//,'')):null}
function appearanceArtReady(selection,direction='down'){
 const suffix=direction==='up'?'-back':direction==='left'||direction==='right'?'-side':'';
 return Object.values(appearanceLayers(selection)).every(g=>{const name=g.id.replace(/^starter-/,'')+suffix;const im=g.art?asset('painted-'+g.id+suffix,'./'+g.art.replace(/\.webp$/,suffix+'.webp')):asset(name);return !!(im?.complete&&im.naturalWidth);});
}
function paintedStarter(c,g,direction){
 const outfit=/^starter-outfit-(\d)$/.exec(g.outfit.id),hat=/^starter-hat-(\d)$/.exec(g.hat.id),boots=/^starter-boots-(\d)$/.exec(g.boots.id);
 const side=direction==='left'||direction==='right',back=direction==='up',suffix=side?'-side':back?'-back':'';
 const styleIndex={coat:0,cloak:1,robe:2,jacket:3,vest:4},hatIndex={beret:0,cap:1,hood:2,brim:3,band:4},bootIndex={road:0,gaiters:1,ridge:2,deck:3,shoes:4};
 const oi=outfit?Number(outfit[1]):styleIndex[g.outfit.style]??0,hh=hat?Number(hat[1]):hatIndex[g.hat.style]??1,bt=boots?Number(boots[1]):bootIndex[g.boots.style]??0;
 const ready=v=>v?.complete&&v.naturalWidth;
 const choose=(g,slot,index)=>{
   const exact=g.art?asset('painted-'+g.id+suffix,'./'+g.art.replace(/\.webp$/,suffix+'.webp')):asset(slot+'-'+index+suffix);
   const reference=asset(slot+'-'+index+suffix);
   const front=asset(slot+'-'+index);
   return ready(exact)?exact:ready(reference)?reference:ready(front)?front:null;
 };
 const img=choose(g.outfit,'outfit',oi),hi=choose(g.hat,'hat',hh),bi=choose(g.boots,'boots',bt);
 if(!img||!hi||!bi)return false;
 c.save();if(direction==='left'){c.translate(300,0);c.scale(-1,1)}
 // The full-body painting is used above the footwear seam. Its baked
 // original boots are removed before a different pair is drawn.
 const knee=oi===2?373:side&&oi===1?365:350;
 const low=bt===4?380:knee;
 const footCenter=side?[162,168,162,153,153][oi]:150;
 const bw=side?[64,60,64,66,69][bt]:[108,108,108,108,108][bt];
 const bh=[74,87,78,78,44][bt],by=415-bh;
 if(bt===0&&boots)c.drawImage(img,0,0,300,440);
 else{
  // Trousers are kept through the cuff and extended in the shoe variant.
  // Long garment hems remain intact, and the replacement occupies the
  // same measured boot stance, with no underlying boot silhouettes.
  c.drawImage(img,0,0,300,Math.min(knee,by+20),0,0,300,Math.min(knee,by+20));
  if(bt===4){
   const srcY=Math.min(329,knee-40),srcH=25;
   const x=side?footCenter-27:106,ww=side?54:90;
   c.drawImage(img,x,srcY,ww,srcH,x,Math.min(knee,by+20)-2,ww,Math.max(1,by-Math.min(knee,by+20)+5));
  }
  c.drawImage(bi,footCenter-bw/2,by,bw,bh);
  if(oi===2||side&&oi===1){
   // Hem in front of tall footwear: preserve the painted lower robe and
   // cloak edges rather than covering them with the boot tubes.
   const end=oi===2?365:357,top=by;
   if(end>top)c.drawImage(img,0,top,300,end-top,0,top,300,end-top);
  }
 }
 // Hat is fitted to the painted hairline with proper profile/back art;
 // do not leave another headwear image underneath. The hood opening is
 // transparent over the face and its lower folds can hang over shoulders.
 const hx=side?[161,166,161,151,150][oi]:150;
 const sizes=[[85,45,0],[83,43,0],[104,98,0],[105,49,-1],[85,72,6]];
 let [hw,ht,hy]=sizes[hh];if(side)hw=hh===2?88:Math.round(hw*.86);
 if(back){hy=0;if(hh===4)ht=95;}
 if(hh===2&&!back){
   const layer=document.createElement('canvas');layer.width=hw*2;layer.height=ht*2;
   const x=layer.getContext('2d');x.scale(2,2);x.drawImage(hi,0,0,hw,ht);
   x.globalCompositeOperation='destination-out';x.beginPath();
   x.ellipse(hw*(side?.70:.50),55,side?22:24,25,0,0,Math.PI*2);x.fill();
   c.drawImage(layer,hx-hw/2,hy,hw,ht);
 }else c.drawImage(hi,hx-hw/2,hy,hw,ht);
 c.restore();return true;
}
function drawAppearancePreview(canvas,selection,direction='down'){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;c.clearRect(0,0,w,h);c.save();c.scale(w/300,h/440);
 const g=appearanceLayers(selection);
 // Never replace an entire painted character with geometric placeholder
 // clothes while an acquired asset is loading.
 paintedStarter(c,g,direction);c.restore();
}
function previewReady(cb){if(portraitImage&&!portraitImage.complete)portraitImage.addEventListener('load',cb,{once:true});artReadyListeners.add(cb);return ()=>artReadyListeners.delete(cb);}


const dirs=['down','right','up','left'], names=['Front','Right','Back','Left'];
function openCharacterCreator({onBegin,onCancel=null,reduced=false,initial=null,items=STARTER_GARMENTS,mode='creator',tailorName='Tailor wardrobe'}){
 if(document.getElementById('characterCreator'))return;
 const pick=appearanceOf(initial||DEFAULT_APPEARANCE);let slot='outfit',dir=0,transition=false;
 const host=document.createElement('section');host.id='characterCreator';host.setAttribute('role','dialog');host.setAttribute('aria-modal','true');host.setAttribute('aria-label','Create Cael');
 host.innerHTML='<div class="creatorTop"><span>HOLLOW MERIDIAN · THE NINTH BELL</span><h1>Create Cael</h1><p>Dress the cartographer for the road ahead.</p></div><div class="creatorStage"><div class="creatorGlow"></div><div class="creatorCompass"><i></i><b>✦</b><span>N</span></div><canvas class="creatorIllustration" width="450" height="660" aria-label="Detailed view of Cael"></canvas><aside class="creatorPixelPreview" aria-label="Live in-game preview"><span>IN GAME</span><div class="creatorPixelPlinth"><canvas class="creatorPixelLive" width="32" height="38" aria-label="Live pixel-art appearance"></canvas></div><small>Actual field look</small></aside><canvas class="creatorPixel" width="32" height="38" aria-label="In-game appearance"></canvas><div class="creatorView"><button type="button" data-turn="-1" aria-label="Turn left">‹</button><strong>Front</strong><button type="button" data-turn="1" aria-label="Turn right">›</button></div></div><div class="creatorControls"><nav aria-label="Clothing categories">'+SLOTS.map(s=>'<button type="button" data-slot="'+s+'">'+s[0].toUpperCase()+s.slice(1)+'</button>').join('')+'</nav><div class="creatorItem"><button type="button" data-cycle="-1" aria-label="Previous garment">‹</button><div><strong></strong><small></small></div><button type="button" data-cycle="1" aria-label="Next garment">›</button></div><div class="creatorChoices"></div><div class="creatorActions">'+(onCancel?'<button data-cancel type="button">Cancel</button>':'')+'<button id="creatorBegin" type="button">Begin Journey</button></div><p class="creatorNote">Appearance only · stats and story unchanged</p></div>';
 if(mode==='tailor'){host.querySelector('.creatorTop h1').textContent=tailorName;host.querySelector('.creatorTop p').textContent='Choose a permanently unlocked appearance.';host.querySelector('#creatorBegin').textContent='Wear';host.querySelector('.creatorNote').textContent='Preview only · appearance changes, properties do not';host.setAttribute('aria-label','Tailor wardrobe')}
 const game=document.getElementById('game'),overlay=document.getElementById('overlay'),old=[game?.inert,overlay?.inert];
 if(game)game.inert=true;if(overlay)overlay.inert=true;document.body.append(host);
 const detailed=host.querySelector('.creatorIllustration'),pixel=host.querySelector('.creatorPixel'),livePixel=host.querySelector('.creatorPixelLive'),paint=()=>{if(!host.isConnected)return;drawAppearancePreview(detailed,pick,dirs[dir]);const ct=pixel.getContext('2d');ct.clearRect(0,0,32,38);drawAppearanceSprite(ct,pick,dirs[dir]);const lc=livePixel.getContext('2d');lc.clearRect(0,0,32,38);lc.imageSmoothingEnabled=false;lc.drawImage(pixel,0,0);}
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




export {SLOTS,STARTER_GARMENTS,DEFAULT_APPEARANCE,registerGarments,garment,garmentList,appearanceOf,setAppearance,appearanceKey,appearanceLayers,drawAppearanceSprite,drawAppearancePreview,appearanceArtReady,openCharacterCreator};
