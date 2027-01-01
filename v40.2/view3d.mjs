import {drawChosenSprite} from './wardrobe.mjs';
import {silverwingSprite} from './silverwing.mjs';
import {paintBlendedSeasonGround,paintWinterRoof,winterCoverage,paintContinuousEnvironment} from './climate-art.mjs'
import {drawFishingCabinet} from './fishing-cabinet-art.mjs';
import {futureMountSprite} from './future-mount-art.mjs';
import {skiffSprite} from './future-skiff-art.mjs';
import {ROOF_FINISHES,townStyle} from './place-character.mjs';
import {drawVentureProp3D} from './field-venture-art.mjs';
import {drawEpisodeProp} from './story-episode-art.mjs';
import {monsterSprite} from './ecology-art.mjs';
import {drawFishingProp3D} from './fishing-art.mjs';
import {drawDepthProp3D} from './depth-world-art.mjs';
import {drawCampProp3D} from './camp-art.mjs';
import {drawHuntTrace3D} from './living-hunt-art.mjs';
import {FARM_SITES,farmVisualKey,drawFarmBeds,animateFarmBeds} from './farm-visuals.mjs';
import {mossbackSprite,mossbackAnimalSprite} from './mossback-art.mjs'
import {drawChapterLandmark,drawLandmarkMotion} from './chapter34-world-art.mjs'
import {buildAmbientPlan,ambientSamples} from './ambient-life.mjs'
import {asterMap,asterOutdoor,asterRock,rockMaterial,decorateRock,crystalCluster,caveVariant,caveTone,poolMaterial,asterRug} from './aster-visuals.mjs'
import {tile,stamp} from './surface.mjs'
// Original orthographic 3-D world. All surfaces are world-space vertices;
// pixel textures are sampled onto projected faces (no WebGL dependency).
import {T,MAPS} from './world.mjs';import * as Art from './world-art.mjs';
const YAW=.68,ELEV=.695,cs=Math.cos(YAW),sn=Math.sin(YAW),se=Math.sin(ELEV),ce=Math.cos(ELEV);
export const DEFAULT_SCALE=22;
// Use the exact destination advertised by this entrance, not a compass
// direction or an ambiguous Street/Village/Return prompt. Only the already
// state-filtered map's visible portals are ever presented.
export function portalDestinationLabel(portal,maps=MAPS){
 const destination=maps[portal.to],short=String(destination?.short||destination?.name||'').trim();
 const raw=String(portal.label||'').trim();
 const expedition=raw.match(/^Deep expedition\s*[·:–-]\s*(.+)$/i);
 if(expedition)return expedition[1].trim();
 const cleaned=raw.replace(/^(?:Enter|Leave for|Return to|Ascend to|Descend to|Ferry to|Open(?:ed)? passage to)\s+/i,'').replace(/^(?:Ascend|Descend|Opened expedition shortcut)\s*[·:–-]\s*/i,'').replace(/\s+onward$/i,'').trim();
 // A clear location label for a named dungeon entrance is more useful than
 // its first floor, and is already revealed by the authored visible portal.
 if(short&&cleaned&&destination?.name?.toLowerCase().startsWith(cleaned.toLowerCase()+' ·'))return cleaned;
 return short||cleaned||'Exit';
}

export function projectWorld(x,z,h=0){return {u:x*cs-z*sn,v:(x*sn+z*cs)*se-h*ce,depth:(x*sn+z*cs)*ce+h*se};}
export function unprojectGround(u,v){let t=v/se;return {x:u*cs+t*sn,z:-u*sn+t*cs};}
const v=(x,z,h=0)=>({x,z,h});
const rnd=(x,y,i)=>{let q=Math.sin(x*127.1+y*311.7+i*74.13)*43758.5453;return q-Math.floor(q);};
const tint=(c,x,y,w,h,color)=>Art.pix(c,color,x,y,w,h);
function pxTexture(factory,w,h,paint){let c=factory(Math.max(2,Math.round(w)),Math.max(2,Math.round(h)));let x=c.getContext('2d');x.imageSmoothingEnabled=false;paint(x,c.width,c.height);return c;}
function material(factory,kind,w=24,h=24,variant='inn',extra={}){
 const p=kind==='roof'&&ROOF_FINISHES[variant]?ROOF_FINISHES[variant]:kind==='roof'?(variant==='archive'?['#496c80','#7396aa','#354d62','#9cb5be']:variant==='bakery'?['#b87c55','#d2a278','#83533f','#edbb8f']:['#9e534f','#ca7c67','#643d49','#dd9a78']):
 variant==='archive'?['#b9b0a1','#dfd2b8','#8d8478','#716e68']:['#d1b18a','#eed0a8','#9f8065','#7f6c5c'];
 return pxTexture(factory,w,h,(c,W,H)=>{
 const box=(a,x=0,y=0,ww=W,hh=H)=>tint(c,x,y,ww,hh,a);
 const skin=({roof:variant==='archive'?'slate-roof':'terracotta-roof',stone:variant==='archive'?'ashlar':'sandstone',wood:'oak-timber',plaster:'cream-plaster',canvas:variant==='green'?'teal-cloth':'burgundy-cloth'})[kind]
 if(kind==='asterRock'){rockMaterial(c,W,H,variant);return}
 if(kind==='asterPool'){poolMaterial(c,W,H);return}
 if(kind==='asterRug'){asterRug(c,W,H,extra.variant);return}
 if(skin&&!(kind==='roof'&&ROOF_FINISHES[variant])&&tile(c,skin,W,H,96))return
 if(kind==='underwall'){box('#53646a');tile(c,'ashlar',W,H,64,.50);box('rgba(27,48,53,.47)');for(let y=0;y<H;y+=10){box('#22343a',0,y,W,1);box('#728b87',0,y+1,W,1);for(let x=(y%20?8:0);x<W;x+=16){box('#30464a',x,y+2,1,8);box('#6f8c76',x+1,y+2,2,3);}}box('#253a42',0,H-4,W,4);box('#687c76',0,H-4,W,1);return;}
 if(kind==='metalwork'||kind==='grate'){box('#33494b');for(let y=0;y<H;y+=6){box('#203237',0,y,W,1);box('#74877a',0,y+1,W,1);for(let x=3;x<W;x+=15)box('#9d8759',x,y+2,2,2);}if(kind==='grate'){for(let x=3;x<W;x+=5)box('#18262a',x,2,2,H-4);box('#af9a6c',0,0,W,2);box('#64766e',0,H-2,W,2);}return;}
 if(kind==='interiorwall'){let warm=variant==='archive'?'#8e9b94':'#d2b08b';box(warm);for(let y=0;y<H;y+=7){box('rgba(80,59,53,.27)',0,y,W,1);for(let x=(y%14?7:0);x<W;x+=14)box('rgba(80,59,53,.22)',x,y+1,1,5);}tile(c,'cream-plaster',W,H,48,.71);let base=Math.max(4,H-12);box('#6f4838',0,base,W,H-base);box('#b2865f',0,base,W,2);for(let x=2;x<W;x+=12){box('#54372e',x,base+3,10,H-base-5);box('#9b6948',x+1,base+4,8,Math.max(2,H-base-7));}box('#5e443b',0,0,W,2);for(let x=20;x<W-10;x+=65){box('#7c5c45',x,4,15,10);box('#5e716d',x+2,6,11,6);box('#d1c4a0',x+3,7,9,2);}return;}
 if(kind==='roof'){box(p[0]);for(let y=0;y<H;y+=6){box(p[2],0,y,W,1);box(p[1],0,y+1,W,1);for(let x=-6+((y/6)%2)*6;x<W;x+=12){box(p[2],x,y+2,1,4);const patina=rnd(x,y,31);
 if(patina<.34)box('#341e402e',x+1,y+2,11,4);
 box(p[3],x+2,y+2,2+Math.floor(patina*6),1);
 if(patina>.85){box('#455539',x+5,y+4,5,2);box('#879549',x+6,y+4,3,1)}for(let i=0;i<3;i++)box(p[1],x+3+((i*7+y)%7),y+3+i,1,1);}}return;}
 if(kind==='plaster'||kind==='facade'||kind==='stone'){
 box(p[0]);for(let y=0;y<H;y+=6){box(p[2],0,y,W,1);box(p[1],0,y+1,W,1);for(let x=(y%12?5:0);x<W;x+=12)box(p[2],x,y+2,1,4);}
 if(kind==='facade'){
 tile(c,variant==='archive'?'ashlar':'cream-plaster',W,H)
 box('#2f162b66',0,0,W,6)
 const beam=variant==='archive'?'#877f73':'#725447';box(beam,0,0,W,3);box(beam,0,H-4,W,4);for(let x=0;x<W;x+=48)box(beam,x,0,3,H);
 let door=extra.door;for(let x=14;x<W-19;x+=31){if(door!=null&&Math.abs(x-door)<28)continue;let yy=Math.max(6,H-29);box('#6f564c',x-2,yy-2,18,23);box('#e2bd86',x,yy,14,19);box('#efdc9e',x+2,yy+2,10,14);box('#8e7150',x+6,yy+2,2,14);box('#8e7150',x+2,yy+8,10,2);box('#c5a57c',x-2,yy+20,18,2);stamp(c,'arched-window',x-4,yy-6,22,29);}
 if(door!=null){let x=Math.max(1,door-11),ww=22,hh=Math.min(H-4,32);box('#624739',x-3,H-hh-2,ww+6,hh+2);box('#936c45',x,H-hh,ww,hh);for(let i=3;i<ww;i+=5)box('#634b39',x+i,H-hh+1,1,hh-1);box('#f1c47a',x+ww-6,H-12,2,2);box('#ac987d',x-4,H-4,ww+8,3);stamp(c,'arched-door',x-4,H-hh-4,30,hh+4);}
 if(extra.sign){let sw=extra.venue?Math.min(W-4,Math.max(50,extra.sign.length*5+8)):50,x=extra.venue?Math.min(W-sw-2,Math.max(2,(door??W/2)-sw/2)):Math.min(W-48,Math.max(2,(door??W/2)-25));box('#493a37',x,2,sw,10);box('#ac865c',x+1,3,sw-2,1);c.font='bold 7px DM';c.textAlign='center';c.fillStyle='#ffe0a3';c.fillText(extra.sign,x+sw/2,10,sw-4);}
 }
 if(kind==='stone'){for(let i=0;i<W*H/25;i++){let x=Math.floor(rnd(W,H,i)*W),y=Math.floor(rnd(H,W,i+777)*H);box(i%2?'#a19886':'#c9c0a9',x,y,1,1);}}
 return;}
 if(kind==='tabletop'){box('#553a31');box('#b17d4e',2,2,W-4,H-4);box('#d5a36d',2,2,W-4,2);box('#724936',2,H-4,W-4,2);for(let y=7;y<H-4;y+=11){box('#9b673f',3,y,W-6,1);box('#c68e57',3,y+1,W-6,1);}return;}
 if(kind==='wood'||kind==='wardrobe'||kind==='books'||kind==='tabletop'||kind==='bedside'||kind==='furniture'){
 box(kind==='tabletop'?'#ab7850':'#8a5d40');for(let y=0;y<H;y+=7){box(kind==='tabletop'?'#c9905f':'#b68c60',0,y,W,1);box('#674e42',0,y+6,W,1);for(let x=(y%14?8:0);x<W;x+=17)box('#6c5140',x,y+1,1,5);}
 if(kind==='wardrobe'){box('#4e3d38',W/2,1,2,H-2);box('#dcb97b',W/2-5,H/2,2,3);box('#dcb97b',W/2+5,H/2,2,3);box('#c99f6d',1,1,W-2,2);}
 if(kind==='books'){for(let y=3;y<H-4;y+=11){box('#43363b',3,y,W-6,9);for(let x=4;x<W-5;x+=4){const b=['#ab7359','#77958c','#a588ac','#d2ba79','#59798a'];box(b[Math.floor(rnd(x,y,3)*5)],x,y+1,3,7);box('#cfb992',x,y+3,2,1);}box('#af895f',1,y+9,W-2,2);}}
 return;}
 if(kind==='cloth'){if(extra.color==='#888bad'&&tile(c,'teal-cloth',W,H,64))return;box(extra.color||'#777d9f');for(let y=2;y<H;y+=5){box('#b4b2bd',0,y,W,1);for(let x=3;x<W;x+=7)box('#8e91ab',x,y+2,2,1);}return;}
 if(kind==='leaf'){box(({spring:'#6b9759',autumn:'#aa7541',winter:'#a6c1c9'})[variant]||'#48724f');for(let i=0;i<W*H/10;i++){let x=Math.floor(rnd(W,H,i)*W),y=Math.floor(rnd(H,W,i+30)*H),p=variant==='spring'?['#477c49','#6fae5a','#a6c976','#d4e4a2']:variant==='autumn'?['#79442f','#a96a38','#ce9145','#e6b65b']:variant==='winter'?['#6c8b8d','#abc5cc','#d3e3e8','#eff4f2']:variant==='trail'?['#395c52','#467e62','#6e9c73','#9cba81']:['#3f6548','#5e8d54','#84a75b','#adc475'];box(p[i%p.length],x,y,2+(i%3),2+(i%2));}return;}
 if(kind==='flowers'){box('#715645');for(let i=0;i<W*H/18;i++){let x=Math.floor(rnd(W,H,i)*W),y=Math.floor(rnd(H,W,i+10)*H);box('#648853',x,y,3,3);box(['#debaa1','#f1d389','#da9576','#c1b4de'][i%4],x+1,y+1,2,2);}return;}
 if(kind==='water'){box('#568d9d');for(let y=2;y<H;y+=4)for(let x=(y*2)%9;x<W;x+=9)box('#78aeb4',x,y,4,1);return;}
 if(kind==='canvas'){for(let x=0;x<W;x+=8)box(x%16===0?(variant==='green'?'#6c9676':'#c27b6b'):'#e7c99b',x,0,8,H);box('#f3dcb4',0,1,W,1);return;}
 if(kind==='rug'){let dye=extra.variant==='greenward'?['#3e6250','#dfc18b','#59836a','#34544d']:extra.variant==='heights'?['#384d76','#cfba8d','#526b9a','#354063']:['#79545e','#d1a681','#a26d76','#715569'];box(dye[0]);box(dye[1],2,2,W-4,H-4);box(dye[2],5,5,W-10,H-10);for(let x=6;x<W-5;x+=7){box('#edc995',x,6,2,2);box('#edc995',x,H-8,2,2);}box(dye[3],W/2-9,H/2-8,18,16);box('#d3a97e',W/2-5,H/2-4,10,8);return;}
 if(kind==='glass'){box('#83a6ae');box('#d9e3d1',1,1,W-2,1);box('#4e7183',W/2-1,0,2,H);box('#4e7183',0,H/2-1,W,2);return;}
 box(extra.color||'#7b8584');if(kind==='solid'){box('rgba(244,227,186,.18)',0,0,W,1);box('rgba(25,23,29,.24)',0,H-1,W,1);return;}for(let i=0;i<W*H/34;i++)box(i%2?'#a9a79a':'#656e6d',Math.floor(rnd(W,H,i)*W),Math.floor(rnd(H,W,i+90)*H),1,1);
 });
}
export class WorldGeometry{
 constructor(map,factory,farmState=null){this.map=map;this.farmState=farmState;this.factory=factory;this.faces=[];this.textures=new Map();this.ground=factory(map.w*T,map.h*T);Art.terrain(this.ground.getContext('2d'),map,0);if(map.region!=='underworks'&&map.region!=='asterCave'&&!['town','trail'].includes(map.theme)){let c=this.ground.getContext('2d'),p=map.theme==='archive'?['#745e50','#866f58','#8c715a','#a08062']:map.theme==='bakery'?['#b78350','#bc8c5b','#ca9a65','#aa7546']:['#93633f','#9e6c43','#aa7649','#8d5b38'];for(let z=0;z<map.h*T;z+=8){let shift=(z/8%2)*17;for(let x=-shift;x<map.w*T;x+=34){let index=Math.floor(rnd(x,z,15)*p.length);tint(c,x,z,34,8,x<0?p[0]:p[index]);tint(c,x,z+7,34,1,'rgba(49,31,31,.37)');tint(c,x,z,34,1,'rgba(250,192,120,.19)');tint(c,x,z+1,1,6,'#604332');for(let j=0;j<2;j++){let xx=x+4+Math.floor(rnd(x,z,j)*22);tint(c,xx,z+3+j*2,5+j*2,1,'rgba(86,47,34,.24)');}}}tile(c,'floorboards',map.w*T,map.h*T,96,.78)}else if(map.region==='underworks'){const c=this.ground.getContext('2d');c.fillStyle='#455b52';c.fillRect(0,0,map.w*T,map.h*T);tile(c,'mossy-paving',map.w*T,map.h*T,72,.82);c.fillStyle='rgba(16,35,42,.43)';c.fillRect(0,0,map.w*T,map.h*T);for(let z=0;z<map.h*T;z+=T){c.fillStyle='#354a49';c.fillRect(0,z,map.w*T,1)}}if(map.previewSeason)paintBlendedSeasonGround(this.ground.getContext('2d'),map,T,map.previewSeason,this.factory);this.create();}
 tex(kind,w=24,h=24,variant='inn',extra={}){let key=JSON.stringify([kind,Math.round(w),Math.round(h),variant,extra]);if(!this.textures.has(key))this.textures.set(key,material(this.factory,kind,w,h,variant,extra));return this.textures.get(key);}
 quad(vertices,tex,shade=0,tag=null,uv=null){let p=vertices.map(a=>projectWorld(a.x,a.z,a.h));this.faces.push({p,tex,shade,tag,uv,depth:p.reduce((s,a)=>s+a.depth,0)/p.length,bounds:{minU:Math.min(...p.map(a=>a.u)),maxU:Math.max(...p.map(a=>a.u)),minV:Math.min(...p.map(a=>a.v)),maxV:Math.max(...p.map(a=>a.v))}});}
 quadSplitX(a,b,c,d,tex,shade,tag){let n=Math.max(1,Math.ceil(Math.abs(b.x-a.x)));for(let i=0;i<n;i++){let f=i/n,g=(i+1)/n,l=(x,y,t)=>v(x.x+(y.x-x.x)*t,x.z+(y.z-x.z)*t,x.h+(y.h-x.h)*t);this.quad([l(a,b,f),l(a,b,g),l(d,c,g),l(d,c,f)],tex,shade,tag,[f,0,g,1]);}}
 quadGrid(a,b,c,d,tex,shade,tag){let nx=Math.max(1,Math.ceil(Math.abs(b.x-a.x))),nz=Math.max(1,Math.ceil(Math.abs(d.z-a.z)));let lerp=(p,q,t)=>v(p.x+(q.x-p.x)*t,p.z+(q.z-p.z)*t,p.h+(q.h-p.h)*t);let bilerp=(u,w)=>lerp(lerp(a,b,u),lerp(d,c,u),w);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let u=i/nx,uu=(i+1)/nx,z=j/nz,zz=(j+1)/nz;this.quad([bilerp(u,z),bilerp(uu,z),bilerp(uu,zz),bilerp(u,zz)],tex,shade,tag,[u,z,uu,zz]);}}
 box(x,z,w,d,h,kind='wood',opts={}){
 const b=opts.base||0,t=b+h,tag=opts.tag||null,variant=opts.variant||'inn',front=opts.front||this.tex(kind,w*T,h*T,variant,opts.extra),side=opts.side||this.tex(kind,d*T,h*T,variant,opts.extra),top=opts.top||this.tex(opts.topKind||kind,w*T,d*T,variant,opts.topExtra||opts.extra);
 if(w<=0||d<=0||h<0)return;
 // Visible east/south faces and top. No closed mesh hidden back faces needed for this fixed orthographic camera.
 if(h>0){this.quadSplitX(v(x,z+d,t),v(x+w,z+d,t),v(x+w,z+d,b),v(x,z+d,b),front,.14,tag);this.quad([v(x+w,z,t),v(x+w,z+d,t),v(x+w,z+d,b),v(x+w,z,b)],side,.26,tag);}
 this.quadGrid(v(x,z,t),v(x+w,z,t),v(x+w,z+d,t),v(x,z+d,t),top,0,tag);
 }
 flat(x,z,w,d,kind,extra={},h=.012,tag=null){this.quad([v(x,z,h),v(x+w,z,h),v(x+w,z+d,h),v(x,z+d,h)],this.tex(kind,w*T,d*T,'inn',extra),0,tag);}
 solid(x,z,w,d,h,color,base=0,tag=null){this.box(x,z,w,d,h,'solid',{base,tag,extra:{color}});}
 tree(x,z,w=1.5,d=1.5,h=2.3,variant='town'){
 const season=this.map.nextSeason&&rnd(x,z,987)<(this.map.seasonBlend||0)?this.map.nextSeason:this.map.previewSeason;
 if(!season||season==='summer'){
 this.box(x+w*.43,z+d*.43,w*.16,d*.17,h*.57,'wood',{variant});
 this.box(x+w*.12,z+d*.13,w*.76,d*.75,h*.45,'leaf',{base:h*.46,variant});
 this.box(x+w*.02,z+d*.29,w*.98,d*.32,h*.32,'leaf',{base:h*.64,variant});
 this.box(x+w*.26,z+d*.25,w*.55,d*.5,h*.24,'leaf',{base:h*.78,variant});
 this.box(x+w*.31,z+d*.31,w*.4,d*.5,h*.18,'leaf',{base:h*.98,variant});return;
 }
 // Real seasonal geometry: actual thinner deciduous crowns and formed branches
 // in autumn/winter; spring regrows a fresh, blossoming crown.
 const trunk=season==='winter'?'#69554a':'#795338',branch='#69513c';
 this.solid(x+w*.43,z+d*.43,w*.16,d*.17,h*.83,trunk);
 for(const [i,[dx,dz]] of [[-1,0],[1,0],[0,-1],[0,1]].entries()){
  const high=.54+(i%2)*.075;
  for(let j=0;j<4;j++){
   const xx=x+w*.45+dx*w*(.08+j*.087),zz=z+d*.45+dz*d*(.08+j*.087),yy=h*(high+j*.074),sz=Math.max(.06,.15-j*.022);
   this.solid(xx,zz,sz,sz,h*.10,branch,yy);
   if(season==='winter'&&j>=1)this.solid(xx-.012,zz-.012,sz+.024,sz+.024,.035,'#d8e8ed',yy+h*.10);
  }
 }
 if(season==='winter'){
  this.solid(x+w*.415,z+d*.415,w*.205,d*.215,.05,'#e1edf0',h*.83);
  for(const [dx,dz] of [[-.17,.03],[.21,.10],[.03,-.16]])this.solid(x+w*.45+dx,z+d*.45+dz,.13,.14,.045,'#e5edf0',h*.84);
  return;
 }
 if(season==='autumn'){
  this.box(x+w*.16,z+d*.16,w*.57,d*.56,h*.28,'leaf',{base:h*.58,variant:'autumn'});
  this.box(x+w*.48,z+d*.42,w*.36,d*.36,h*.22,'leaf',{base:h*.69,variant:'autumn'});
  this.box(x+w*.24,z+d*.28,w*.35,d*.32,h*.18,'leaf',{base:h*.85,variant:'autumn'});
  return;
 }
 this.box(x+w*.18,z+d*.17,w*.66,d*.64,h*.37,'leaf',{base:h*.51,variant:'spring'});
 this.box(x+w*.11,z+d*.35,w*.82,d*.30,h*.29,'leaf',{base:h*.67,variant:'spring'});
 this.box(x+w*.28,z+d*.25,w*.46,d*.48,h*.22,'leaf',{base:h*.82,variant:'spring'});
 this.box(x+w*.36,z+d*.33,w*.30,d*.34,h*.14,'leaf',{base:h*.98,variant:'spring'});
 for(let i=0;i<5;i++){const xx=x+w*(.2+rnd(x,z,i+60)*.62),zz=z+d*(.2+rnd(z,x,i+77)*.62);this.solid(xx,zz,.07,.075,.06,i%2?'#f5d8cb':'#e9bdaf',h*(.86+i%2*.07))}
 }
 roof(x,z,w,d,eave,height,variant,tag){
 const tex=this.tex('roof',w*T,(d/2+height)*T,variant);
 this.quadSplitX(v(x-.16,z-.16,eave),v(x+w+.16,z-.16,eave),v(x+w+.16,z+d/2,eave+height),v(x-.16,z+d/2,eave+height),tex,.22,tag);
 this.quadSplitX(v(x-.16,z+d/2,eave+height),v(x+w+.16,z+d/2,eave+height),v(x+w+.16,z+d+.16,eave),v(x-.16,z+d+.16,eave),tex,.04,tag);
 // End gable is an actual triangular face with a facade texture.
 const p=[v(x+w,z-.1,eave),v(x+w,z+d+.1,eave),v(x+w,z+d/2,eave+height),v(x+w,z+d/2,eave+height)];
 this.quad(p,this.tex('plaster',d*T,height*T,variant),.2,tag);
 this.box(x-.12,z+d/2-.05,w+.24,.1,.09,'roof',{base:eave+height-.01,variant,tag});
 }
 house(r){
 const x=r.x,z=r.y,w=r.w,d=r.h,variant=r.variant,doorway=this.map.portals.find(p=>p.x===r.doorX&&p.y===r.y+r.h),tag=doorway?{kind:'portal',id:doorway.id}:null,style=townStyle(this.map,r),h=(variant==='archive'?2.35:1.9)*(style?.eave||1);
 const front=this.tex('facade',w*T,h*T,variant,{door:(r.doorX-r.x+.5)*T,sign:r.name||'INN',venue:!!r.venueID});
 this.box(x,z,w,d,h,'plaster',{front,side:this.tex('facade',d*T,h*T,variant),top:this.tex('roof',w*T,d*T,style?.roof||variant),variant,tag});
 for(const a of [r.doorX-.45,r.doorX+1.24]){
 this.solid(a,z+d,.09,.38,.09,'#462837',1.62,tag);
 this.solid(a-.07,z+d+.21,.24,.21,.42,'#502939',1.21,tag);
 this.solid(a-.045,z+d+.225,.19,.22,.27,'#ffbd48',1.29,tag);
 this.solid(a,z+d+.38,.06,.08,.24,'#fff9b3',1.31,tag)
}
const rise=(.76+Math.min(.4,d*.045))*(style?.rise||1);this.roof(x,z,w,d,h,rise,style?.roof||variant,tag);
 if(style){const trim=style.trim;this.solid(x+.1,z+d-.015,w-.2,.065,.09,trim,h-.13,tag);if(style.dormer&&w>=4&&d>=3){for(const frac of [.28,.65]){let ux=x+w*frac;this.box(ux,z+d*.57,.68,.47,.42,'plaster',{base:h+rise*.54,variant,tag});this.solid(ux+.19,z+d*.57+.47,.3,.04,.29,trim,h+rise*.59,tag);this.roof(ux-.06,z+d*.57-.03,.8,.49,h+rise*.54+.42,.23,style.roof,tag);}}else if(w>=4){this.box(x+w*.29,z+d*.30,.56,.45,.31,'wood',{base:h+rise*.57,tag});this.box(x+w*.25,z+d*.27,.75,.53,.09,'roof',{base:h+rise*.57+.3,variant:style.roof,tag});}}
 this.box(x+w-.8,z+1,.46,.6,1.1,'stone',{base:h+.45,variant,tag});this.box(x+w-.86,z+.94,.58,.72,.13,'stone',{base:h+1.55,variant,tag});
 this.box(r.doorX+.06,z+d-.01,.88,.27,.13,'stone',{variant,tag});
 // Entrance awning and decorative bracketed planter add actual silhouette.
 this.box(r.doorX-.20,z+d-.05,1.42,.42,.08,'canvas',{base:1.42,variant:variant==='archive'?'green':'red',tag});
 this.solid(r.doorX-.19,z+d+.28,.07,.07,.45,'#674937',1.02,tag);this.solid(r.doorX+1.14,z+d+.28,.07,.07,.45,'#674937',1.02,tag);
 for(let side of [x+.3,x+w-1.35]){if(Math.abs(side-r.doorX)>1.4){this.box(side,z+d-.08,1.03,.27,.23,'wood',{base:.04,tag});this.box(side+.03,z+d-.09,.97,.26,.10,'flowers',{base:.27,tag});}}

 }
 lamp(x,z){this.solid(x+.45,z+.45,.11,.11,1.35,'#514b47');this.solid(x+.34,z+.34,.32,.32,.32,'#dfb06e',1.12);this.solid(x+.40,z+.4,.2,.2,.22,'#fff0ae',1.16);this.solid(x+.31,z+.31,.38,.38,.09,'#785b4b',1.44);}
 create(){
 let m=this.map;for(const r of m.walls){let x=r.x,z=r.y,w=r.w,d=r.h;if(r.kind==='water'){this.quad([v(x,z,-.08),v(x+w,z,-.08),v(x+w,z+d,-.08),v(x,z+d,-.08)],this.tex(m.region==='asterCave'?'asterPool':'water',w*T,d*T),0);this.faces.at(-1).channel=true;continue;}
 if(asterRock(m)&&r.kind!=='water'){decorateRock(this,r,x,z,w,d,caveVariant(m),true);continue;}
 if(r.kind==='hedge'){for(let i=0;i<w;i++)for(let j=0;j<d;j++){const season=m.nextSeason&&rnd(x+i,z+j,931)<(m.seasonBlend||0)?m.nextSeason:m.previewSeason;this.box(x+i,z+j,1,1,season==='winter'?.27:.42,'leaf',{variant:season||m.theme});}continue;}
 let rearNorth=z===0&&w>=d,rearWest=x===0&&d>w;let h=r.height??(rearNorth?2.46:rearWest?2.24:.10);let xx=x,zz=z,ww=w,dd=d;if(rearNorth){zz=.74;dd=.26;}else if(rearWest){xx=.74;ww=.26;}else if(x===m.w-1){xx=x+.04;ww=.15;}else if(z===m.h-1){zz=z+.04;dd=.15;}if(w>d){const end=Math.min(xx+ww,m.w-.81);xx=Math.max(xx,.74);ww=end-xx}
 if(d>w){const end=Math.min(zz+dd,m.h-.81);zz=Math.max(zz,.74);dd=end-zz}
 this.box(xx,zz,ww,dd,h,m.region==='underworks'?'underwall':h>1?'interiorwall':'plaster',{variant:m.theme==='archive'?'archive':'inn'});if(h>1){this.box(xx,zz,ww,dd,.08,m.region==='underworks'?'metalwork':'wood',{base:h});this.box(xx,zz,ww,dd,.09,m.region==='underworks'?'metalwork':'wood',{base:.04});}
 }
 if(m.region==='underworks'){
 // Patinated conduits and brackets confined to existing rear wall.
 for(let x=2;x<m.w-2;x+=4){this.solid(x,.92,.20,.19,1.80,'#3f615c',.28);this.solid(x-.05,.90,.30,.26,.12,'#b08c50',.58);this.solid(x-.05,.90,.30,.26,.12,'#b08c50',1.78);this.solid(x,.91,Math.min(3.8,m.w-x-1),.17,.18,'#627c6b',1.82)}
 }else if(m.region!=='asterCave'&&!['town','trail'].includes(m.theme)){
 // Warm raised wall-mounted fixtures, framed reliefs and shelves, outside the
 // walkable collision layer. An inn has rows of individual colourful bottles.
 for(let xx of [2.1,Math.max(4,m.w-3.1)]){this.solid(xx,.94,.19,.18,.34,'#574333',1.32);this.solid(xx-.03,.99,.25,.17,.20,'#e4ad65',1.40);this.solid(xx-.08,.98,.35,.22,.07,'#76513b',1.63);}
 // Braced beams, brass pegs and alternating woven pennants.
 for(let i=2;i<Math.min(8,m.w-1);i+=3){
 const dye=m.theme==='archive'?'#305d75':m.theme==='bakery'?'#588658':'#982e3e'
 this.solid(i+.07,1.03,.71,.07,1.14,dye,1.02)
 this.solid(i+.03,1.04,.8,.09,.07,'#e3a756',2.14)
 for(let j=0;j<5;j++){
 const wide=.10+(.12*(2-Math.abs(2-j)))
 this.solid(i+.42-wide/2,1.10,wide,.045,.08,'#ffce69',1.38+j*.08)
 }
 this.solid(i+.07,1.1,.71,.035,.055,'#db9148',1.11)
 }
 for(let i=1;i<m.w-.8;i+=3){
 this.box(i-.06,.85,.17,.24,2.55,'wood');
 this.solid(i-.11,.88,.28,.27,.11,'#df9b50',2.13)
}
for(let i=1;i<m.h-.8;i+=3)this.box(.85,i,.24,.18,2.28,'wood')
this.box(.86,.88,m.w-1.67,.22,.18,'wood',{base:2.30})
this.box(.86,.88,.22,m.h-1.67,.18,'wood',{base:2.12})
if(m.theme==='inn'){
 for(const x of [8.12,14.07]){
 this.solid(x,3.6,.035,.035,1.4,'#432634',2.06)
 this.solid(x-.18,3.43,.4,.4,.5,'#67232b',1.73)
 this.solid(x-.15,3.45,.34,.36,.35,'#ff922e',1.8)
 this.solid(x-.08,3.54,.2,.28,.28,'#ffe981',1.84)
 }

 for(let row of [0,.49]){let x=8,z=1.06;this.box(x,z,6.2,.39,.12,'tabletop',{base:1.43+row});
 for(let i=0;i<14;i++){let xx=x+.15+i*.41,h=.22+(i%4)*.047,clr=['#1ca06d','#d5394e','#368ddb','#c38e55'][i%4];this.solid(xx,z+.06,.18,.18,h,clr,1.55+row);this.solid(xx+.06,z+.11,.06,.07,.06,'#e3c49b',1.55+row+h);this.solid(xx,z+.04,.18,.16,.045,'#e6cf9b',1.62+row);}
 }
 }
 if(m.theme==='room'){this.box(5.05,1.01,1.83,.055,.82,'glass',{base:1.06});this.box(5,1.08,1.96,.14,.10,'wood',{base:.96});}
 if(m.theme==='archive'){this.box(5,1.08,4,.22,.75,'books',{base:1.3});}
 }
 for(const r of m.objects){
  let x=r.x,z=r.y,w=r.w,d=r.h,k=r.kind;
  const start=this.faces.length;
  // Link actual scene geometry only to a known inspectable in its footprint.
  const target=['lamp','bed','desk','slate','sign','hoofprints','huntTrace','depthMark','depthPlate','ventureValve','ventureLever','ventureChest','campFire','campKettle','campBedroll','campForage','rock','ledgerDesk','chartDesk','fountain','barrel','globe','garden','aqueductArch','waterwheel','farmFence','mossbackPen','stoneGate','waystone','observatoryDome','telescope','glassObelisk','marketCanopy','fishStake','fishMarket','fishCabinet','episodeProp','meadow','workbench','forgeAnvil','lensRack'].includes(k)?m.inspect.find(p=>p.x>=x&&p.x<x+w&&p.y>=z&&p.y<z+d):null;
  try{
  if(drawEpisodeProp(this,r,target?{kind:'inspect',id:target.id}:null))continue;
  if(drawFishingCabinet(this,r,target?{kind:'inspect',id:target.id}:null))continue;
  if(drawFishingProp3D(this,r,target?{kind:'inspect',id:target.id}:null))continue;
  if(drawCampProp3D(this,r,target?{kind:'inspect',id:target.id}:null))continue;
  if(drawVentureProp3D(this,r,target?{kind:'inspect',id:target.id}:null))continue;
  if(drawDepthProp3D(this,r,target?{kind:'inspect',id:target.id}:null))continue;
  if(k==='huntTrace'){drawHuntTrace3D(this,r,target?{kind:'inspect',id:target.id}:null);continue;}
  if(drawChapterLandmark(this,r,target?{kind:'inspect',id:target.id}:null))continue;
  if(asterRock(m)&&['rock','boulder','stalagmite','cliff'].includes(k)){decorateRock(this,r,x,z,w,d,caveVariant(m));continue;}
  if(asterMap(m)&&(['ore','crystal','crystals'].includes(k)||asterRock(m)&&k==='globe')){crystalCluster(this,r);continue;}
  if(k==='house'){const start=this.faces.length;this.house(r);for(let i=start;i<this.faces.length;i++)this.faces[i].building=r;continue;}
  if(k==='trees'){for(let i=0;i<w;i++)for(let j=0;j<d;j++)if((i+j)%2===0)this.tree(x+i+.03,z+j+.01,1.45,1.5,1.75+(i%2)*.35,m.theme);continue;}
  if(k==='rug'){this.flat(x+.06,z+.06,w-.12,d-.12,asterRock(m)?'asterRug':m.region==='underworks'?'grate':'rug',asterRock(m)?{variant:caveVariant(m)}:{variant:m.decorTheme});continue;}
  if(k==='bed'){
   this.box(x+.12,z+.08,w-.24,d-.17,.27,'wood');this.box(x+.2,z+.15,w-.4,d-.3,.18,'cloth',{base:.27,topExtra:{color:'#ded3bc'},extra:{color:'#b9b7bf'}});
   this.box(x+.25,z+.18,w-.5,.55,.12,'cloth',{base:.45,extra:{color:'#ede3ca'}});this.box(x+.2,z+.9,w-.4,d-1.08,.1,'cloth',{base:.45,extra:{color:'#888bad'}});
   this.box(x+.08,z+.06,w-.16,.13,.8,'wood');this.box(x+.08,z+d-.14,w-.16,.13,.37,'wood');continue;
  }
  if(k==='window'){let xx=x+.07,zz=z+.05;this.box(xx,zz,w-.14,.05,.85,'glass',{base:.45});this.box(xx,zz-.03,w-.14,.1,.07,'wood',{base:.42});continue;}
  if(k==='wardrobe'||k==='shelf'){this.box(x+.08,z+.08,w-.16,d-.16,k==='wardrobe'?1.25:1.35,k==='shelf'?'books':'wardrobe',{topKind:'tabletop',side:this.tex('wood',d*T,(k==='wardrobe'?1.25:1.35)*T)});continue;}
  if(k==='table'||k==='desk'||k==='counter'){
   let h=k==='counter'?.95:.72;if(k==='counter'){this.box(x+.12,z+.12,w-.24,d-.24,h-.08,'wood');}else for(let a of [.18,w-.29])for(let b of [.18,d-.28])this.solid(x+a,z+b,.12,.12,h-.08,'#5d4134');this.box(x+.06,z+.06,w-.12,d-.12,.09,'tabletop',{base:h-.08});for(let i=0;i<w;i++){
   let xx=x+.18+i*.94,zz=z+d*.38;
   if(k==='desk'){this.solid(xx,zz,.40,.32,.018,'#dbcba7',h+.02);this.solid(xx+.07,zz+.09,.25,.03,.01,'#837264',h+.05);}
   else if(k==='counter'){for(let j=0;j<3;j++){let bx=xx+j*.21,bz=zz+(j%2)*.12;this.solid(bx,bz,.13,.13,.19+j*.035,['#6c9664','#bd8b4a','#607c98'][j],h+.01);this.solid(bx+.035,bz+.035,.06,.06,.07,['#89be76','#d6b565','#8ba5b4'][j],h+.20+j*.035);this.solid(bx-.015,bz-.015,.16,.16,.04,'#e0ca9a',h+.08);} }else{this.solid(xx,zz,.34,.27,.045,'#f1dcc1',h+.02);this.solid(xx+.08,zz+.06,.15,.12,.055,'#c58b51',h+.06);this.solid(xx+.5,zz+.09,.14,.14,.18,'#49857d',h+.02);
 this.solid(xx+.52,zz+.11,.095,.095,.025,'#2c1930',h+.20);
 if(i===0){this.solid(xx+.23,zz-.29,.14,.14,.38,'#fff0b7',h+.02);this.solid(xx+.25,zz-.26,.085,.08,.12,'#ffc341',h+.4)}}
   }continue;
  }
  if(k==='stool'||k==='barrel'){for(let i=0;i<w;i++){if(k==='barrel'){this.box(x+i+.2,z+.2,.6,.6,.65,m.region==='underworks'?'metalwork':'wood');this.solid(x+i+.17,z+.17,.66,.66,.07,'#554a45',.18);this.solid(x+i+.17,z+.17,.66,.66,.07,'#554a45',.48);}else{for(let a of [.23,.66])for(let b of [.24,.65])this.solid(x+i+a,z+b,.08,.08,.34,'#583e36');this.box(x+i+.18,z+.18,.63,.63,.09,'tabletop',{base:.34});}}continue;}
  if(k==='plant'&&typeof Image!=='undefined')continue;
  if(k==='plant'){this.solid(x+.26,z+.26,.48,.48,.43,'#a57654');this.box(x+.13,z+.15,.72,.67,.43,'leaf',{base:.42,variant:m.theme});continue;}
  if(k==='fireplace'||k==='oven'){this.box(x+.05,z+.06,w-.1,d-.12,1.12,'stone');this.solid(x+.3,z+d-.08,w-.6,.10,.43,'#493e41',.16);this.solid(x+.48,z+d-.04,w-.95,.1,.24,'#e0a15c',.25);continue;}
  if(k==='garden'&&this.farmState?.plots){const site=Object.values(FARM_SITES).find(f=>m.short===f.short&&x===f.bedX&&z===f.bedY);if(site){drawFarmBeds(this,r,this.farmState.plots,{kind:'inspect',id:site.id});continue;}}
  if(k==='flowers'||k==='garden'){this.box(x+.03,z+.03,w-.06,d-.06,k==='garden'?.09:.06,'flowers');continue;}
  if(k==='stall'){this.box(x+.12,z+.12,w-.24,d-.24,.68,'wood');this.box(x+.09,z+.09,w-.18,d-.18,.07,'wood',{base:.68});for(let i=0;i<4;i++){let xx=x+(i%2?w-.19:.11),zz=z+(i<2?.11:d-.19);this.solid(xx,zz,.10,.1,1.6,'#836147');}
   this.box(x,z,w,d*.6,.08,'canvas',{base:1.54,variant:r.variant==='green'?'green':'red'});continue;}
  if(k==='lamp'){this.lamp(x,z);continue;}
  if(k==='fountain'){
   const stone=m.region==='underworks'?'metalwork':'stone',cx=x+w/2,cz=z+d/2;
   // Disjoint basin wall and water cells. The old stacked full-width slabs
   // interleaved in the depth sort, so dry squares appeared inside the pool.
   const left=x+.10,right=x+w-.10,top=z+.10,bottom=z+d-.10,rim=.23,innerL=left+rim,innerR=right-rim,innerT=top+rim,innerB=bottom-rim,pl=cx-.25,pr=cx+.25,pt=cz-.25,pb=cz+.25;
   this.box(left,top,right-left,rim,.31,stone);this.box(left,innerB,right-left,rim,.31,stone);
   this.box(left,innerT,rim,innerB-innerT,.31,stone);this.box(innerR,innerT,rim,innerB-innerT,.31,stone);
   this.flat(innerL,innerT,innerR-innerL,pt-innerT,'water',{},.19);this.faces.at(-1).ambientBasin=true;
   this.flat(innerL,pb,innerR-innerL,innerB-pb,'water',{},.19);this.faces.at(-1).ambientBasin=true;
   this.flat(innerL,pt,pl-innerL,pb-pt,'water',{},.19);this.faces.at(-1).ambientBasin=true;
   this.flat(pr,pt,innerR-pr,pb-pt,'water',{},.19);this.faces.at(-1).ambientBasin=true;
   this.box(pl,pt,.5,.5,.76,stone,{base:.19});
   const l=cx-.45,r=cx+.45,t=cz-.45,b=cz+.45,k=.10;
   this.box(l,t,r-l,k,.12,stone,{base:.95});this.box(l,b-k,r-l,k,.12,stone,{base:.95});
   this.box(l,t+k,k,b-t-2*k,.12,stone,{base:.95});this.box(r-k,t+k,k,b-t-2*k,.12,stone,{base:.95});
   this.flat(l+k,t+k,r-l-2*k,b-t-2*k,'water',{},1.02);
   continue;
  }
  if(k==='bench'){this.box(x+.11,z+.22,w-.22,.52,.43,m.region==='underworks'?'metalwork':'wood');this.box(x+.10,z+.72,w-.20,.11,.46,m.region==='underworks'?'metalwork':'wood',{base:.43});continue;}
  if(k==='bellTower'){this.box(x+.12,z+.12,w-.24,d-.24,3.35,'stone');this.box(x+.23,z+.23,w-.46,d-.46,.58,'plaster',{base:3.35,variant:'archive'});this.roof(x,z,w,d,3.94,1.04,'archive',null);this.solid(x+w/2-.32,z+d-.1,.64,.13,.75,'#594b3e',2.48);this.solid(x+w/2-.23,z+d-.05,.46,.12,.45,'#cda365',2.62);continue;}
  if(k==='ledgerDesk'||k==='chartDesk'){
   const tag=target?{kind:'inspect',id:target.id}:null;
   // Low reading table, an open book or a laid-flat chart, rather than a signpost.
   for(const dx of [.19,.72])for(const dz of [.18,.70])this.solid(x+dx,z+dz,.09,.09,.50,'#5c4331',0,tag);
   this.box(x+.08,z+.10,.84,.80,.10,'wood',{base:.48,tag});
   if(k==='ledgerDesk'){
    this.solid(x+.12,z+.20,.76,.58,.045,'#55433a',.58,tag);
    this.solid(x+.15,z+.22,.325,.52,.04,'#ead5a2',.625,tag);
    this.solid(x+.525,z+.22,.325,.52,.04,'#f7e3b9',.625,tag);
    this.solid(x+.474,z+.22,.051,.52,.012,'#947856',.668,tag);
    for(const dx of [.18,.56])for(let j=0;j<5;j++)this.solid(x+dx,z+.29+j*.076,.24-(j===4?.07:0),.016,.004,'#77604a',.672,tag);
   }else{
    this.solid(x+.14,z+.16,.72,.68,.018,'#d7c391',.58,tag);
    for(let i=0;i<5;i++)this.solid(x+.21+i*.11,z+.28+(i%2)*.08,.13,.10,.004,'#658a89',.602,tag);
    this.solid(x+.24,z+.65,.40,.035,.004,'#97794b',.602,tag);
   }
   continue;
  }
  if(k==='hoofprints'){
   // Four cloven impressions on a low irregular patch of wet ground.
   // Preserve the original interactable tile and tagged visible geometry.
   const tag=target?{kind:'inspect',id:target.id}:null;
   for(const [ox,oz,ww,dd] of [[.02,.20,.94,.58],[.10,.08,.73,.83],[.22,.03,.48,.94]])this.solid(x+ox,z+oz,ww,dd,.006,'#87644a',.014,tag);
   for(const [ox,oz] of [[.23,.73],[.63,.61],[.34,.38],[.73,.24]]){
    this.solid(x+ox-.13,z+oz-.15,.29,.30,.005,'#ac8663',.024,tag);
    for(const shift of [-.09,.035]){
     this.solid(x+ox+shift,z+oz-.10,.085,.19,.004,'#46382d',.033,tag);
     this.solid(x+ox+shift+.013,z+oz-.13,.059,.055,.004,'#513b2f',.034,tag);
    }
   }
   continue;
  }
  if(k==='slate'||k==='sign'){this.solid(x+.47,z+.38,.12,.12,.65,'#826446');this.solid(x+.13,z+.36,.73,.13,.43,k==='slate'?'#9b9fa2':'#ba8859',.48,target?{kind:'inspect',id:target.id}:null);continue;}
  if(k==='globe'&&m.region==='underworks'){
 this.box(x+.16,z+.16,.68,.68,.55,'stone')
 for(let j=0;j<12;j++){const t=j*Math.PI/6;this.solid(x+.43+Math.cos(t)*.35,z+.43+Math.sin(t)*.35,.17,.17,.13,x<10?'#cd654a':'#4cd8d5',.67)}
 this.solid(x+.1,z+.43,.82,.12,.12,'#edbd70',.7);this.solid(x+.42,z+.41,.19,.19,.33,'#ffc789',.57);continue
 }
 if(k==='globe'){this.solid(x+.45,z+.45,.10,.10,.55,'#765841');this.box(x+.24,z+.24,.52,.52,.55,'water',{base:.47});continue;}
  }finally{if(target)for(let i=start;i<this.faces.length;i++)if(!this.faces[i].tag)this.faces[i].tag={kind:'inspect',id:target.id}}
 }
 // Physical brass/wood thresholds make non-house doorways and passage
 // exits tappable where the old map exposed only a floating portal marker.
 for(const q of m.portals){
  if(m.objects.some(r=>r.kind==='house'&&r.doorX===q.x&&r.y+r.h===q.y))continue;
  const t={kind:'portal',id:q.id};
  this.box(q.x+.07,q.y+.15,.86,.70,.045,'wood',{tag:t});
  this.solid(q.x+.07,q.y+.15,.86,.07,.07,'#b79a65',.045,t);
  this.solid(q.x+.07,q.y+.78,.86,.07,.07,'#b79a65',.045,t);
  if(q.requiresCaveComplete||q.huntGate||q.ventureGate||q.depthGate||q.fieldRequires){
   // Newly opened, lantern-lit stone passage, with an unobstructed threshold.
   this.solid(q.x+.03,q.y+.10,.18,.14,1.36,'#675d76',.04,t);
   this.solid(q.x+.79,q.y+.10,.18,.14,1.36,'#675d76',.04,t);
   this.solid(q.x+.03,q.y+.10,.94,.14,.25,'#8f839c',1.4,t);
   this.solid(q.x+.20,q.y+.12,.60,.11,.08,'#c9b58c',1.30,t);
   for(const side of [q.x+.065,q.x+.84])this.solid(side,q.y+.26,.10,.10,.19,'#81f3d8',.96,t);
  }
 }
 // Some existing marker-only clues had no corresponding object; give each a
 // small visible prop that leaves its existing walkable footprint unchanged.
 for(const p of m.inspect){
  if(p.id==='notice'){
   const t={kind:'inspect',id:p.id};
   this.solid(p.x+.16,p.y+.45,.67,.10,.38,'#bd9a69',.98,t);
   this.solid(p.x+.22,p.y+.55,.55,.018,.25,'#dcc8a3',1.04,t);
  }
  if(p.id==='ferrySign'){
   const t={kind:'inspect',id:p.id};
   this.solid(p.x+.72,p.y+.2,.08,.08,.65,'#76533d',0,t);
   this.solid(p.x+.46,p.y+.19,.48,.12,.28,'#ba8859',.55,t);
  }
 }
 if(asterMap(m)&&Array.isArray(m.bridges))for(const b of m.bridges){
  const x=b.x,z=b.y,w=b.w,d=b.h??b.d;
  if(w>0&&d>0){this.box(x,z,w,d,.10,'wood',{base:-.06});
   if(b.axis==='north-south'||(!b.axis&&w<d)){for(let j=0;j<d;j++){for(let side of [x+.04,x+w-.12])this.solid(side,z+j+.08,.08,.08,.43,'#705946',.04)}
   for(let side of [x+.04,x+w-.12])this.solid(side,z,.08,d,.1,'#ad8b61',.44);
   }else{for(let i=0;i<w;i++){for(let side of [z+.04,z+d-.12])this.solid(x+i+.08,side,.08,.08,.43,'#705946',.04)}
   for(let side of [z+.04,z+d-.12])this.solid(x,side,w,.08,.1,'#ad8b61',.44)}
  }
 }
 if(m.theme==='trail'&&!asterMap(m)){// raised timber bridge with a real deck at land height and two railings
  const river=m.inspect.find(p=>p.id==='river'),tag=river?{kind:'inspect',id:river.id}:null;
  this.box(8,6,3,3,.10,'wood',{base:-.06,tag});for(let i=0;i<4;i++){for(let side of [8.04,10.94])this.solid(side,6+i*.9,.08,.08,.48,'#705946',.04,tag);}
  for(let side of [8.04,10.94])this.solid(side,6,.08,3,.10,'#ad8b61',.44,tag);
 }
 this.faces.sort((a,b)=>a.depth-b.depth);
 }
}
function contains(poly,x,y){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let a=poly[i],b=poly[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)inside=!inside;}return inside;}
function paintFace(ctx,f,screen){let q=f.p.map(screen),a=q[0],b=q[1],d=q[3],tex=f.tex;if(Math.abs((b.x-a.x)*(d.y-a.y)-(b.y-a.y)*(d.x-a.x))<.0001)return;
 const uv=f.uv||[0,0,1,1],sx=uv[0]*tex.width,sy=uv[1]*tex.height,sw=(uv[2]-uv[0])*tex.width,sh=(uv[3]-uv[1])*tex.height;
 ctx.save();
 if(q[2].x===d.x&&q[2].y===d.y){
   ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(d.x,d.y);ctx.closePath();ctx.clip()
 }
 ctx.transform((b.x-a.x)/sw,(b.y-a.y)/sw,(d.x-a.x)/sh,(d.y-a.y)/sh,a.x,a.y);
 if(f.uv)ctx.drawImage(tex,sx,sy,sw,sh,0,0,sw,sh);else ctx.drawImage(tex,0,0);
 if(f.shade){ctx.fillStyle='rgba(21,31,42,'+f.shade+')';ctx.fillRect(0,0,sw,sh)}
 ctx.restore();
 return q;
}
const fixtures={
 counter:['bottle-group',.45,.64,.96,.83],
 stall:['market-goods',.56,.91,.76,.76],
 shelf:['wall-lantern',.5,.55,1.35,.79],
 plant:['flower-planter',.5,.56,.07,.94]
}
export function cluePoint(m,p){
 const r=m.objects.find(r=>r.kind!=='campGround'&&p.x>=r.x&&p.x<r.x+r.w&&p.y>=r.y&&p.y<r.y+r.h)
 const height=(asterMap(m)&&({ore:.66,crystal:.66,crystals:.66,rock:1.05})[r?.kind])||({desk:.77,counter:.98,barrel:.69,globe:.91,sign:.92,slate:.92,ledgerDesk:.68,chartDesk:.60,fountain:1.10,campFire:1.0,campKettle:.93,campBedroll:.26,campForage:.42})[r?.kind]||.05
 return projectWorld(p.x+.5,r?.kind==='fountain'?r.y+r.h/2:p.y+.5,height+.16)
}
// Exact interpolated depth of a projected building plane at a screen-space
// point. The average depth of a sloping roof is not reliable at its edge.
function projectedFaceDepth(face,u,v){
 const a=face.p[0];
 for(let i=1;i<face.p.length-1;i++){
  const b=face.p[i],c=face.p[i+1],den=(b.v-c.v)*(a.u-c.u)+(c.u-b.u)*(a.v-c.v);
  if(Math.abs(den)<1e-8)continue;
  const x=((b.v-c.v)*(u-c.u)+(c.u-b.u)*(v-c.v))/den,y=((c.v-a.v)*(u-c.u)+(a.u-c.u)*(v-c.v))/den,z=1-x-y;
  if(x>=-1e-6&&y>=-1e-6&&z>=-1e-6)return x*a.depth+y*b.depth+z*c.depth;
 }
 return null;
}
export function clueMarkerPoint(m,p,faces,used=[]){
 if(p.hideMarker||/^camp-.*-(kettle|bedroll)$/.test(p.id))return null;
 const blocked=q=>faces.some(f=>{
  if(!f.building||q.u<f.bounds.minU||q.u>f.bounds.maxU||q.v<f.bounds.minV||q.v>f.bounds.maxV)return false;
  const depth=projectedFaceDepth(f,q.u,q.v);return depth!==null&&depth>q.depth+.045;
 });
 const original=cluePoint(m,p);
 if(!blocked(original))return original;
 // A rooftop never represents a clue behind a house. Move the visible hint to
 // a legal adjacent approach tile only if it remains visually clear and does
 // not compete with a doorway, another actual clue or a person. Selecting it
 // still visits the original inspect id through the unchanged interaction route.
 const covers=(r,x,y)=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h;
 const legal=(x,y)=>x>=0&&y>=0&&x<m.w&&y<m.h&&!m.walls.some(r=>covers(r,x,y))&&!m.objects.some(r=>!r.passable&&covers(r,x,y))&&!m.npcs.some(n=>n.x===x&&n.y===y)&&!m.portals.some(n=>n.x===x&&n.y===y)&&!m.inspect.some(n=>n.id!==p.id&&n.x===x&&n.y===y)&&(x!==p.x||y!==p.y);
 const dirs=[[1,0],[0,1],[-1,0],[0,-1]],queue=[],seen=new Set();
 // If the immediate approach is also behind the roof, take at most two
 // additional connected cardinal steps into the visible path. This bounded
 // reverse search proves the shifted marker can actually walk to the clue's
 // adjacent interaction tile without crossing another portal or solid object.
 const add=(x,y,route)=>{const k=x+','+y;if(!seen.has(k)&&legal(x,y)){seen.add(k);queue.push({x,y,route})}};
 for(const [dx,dy] of dirs)add(p.x+dx,p.y+dy,[]);
 const candidates=[];
 for(let i=0;i<queue.length;i++){
  const {x,y,route}=queue[i],q={...projectWorld(x+.5,y+.5,.16),approach:[x,y],toClue:route};
  if(!blocked(q)&&!m.portals.some(portal=>{const t=projectWorld(portal.x+.5,portal.y+.5,.04);return Math.hypot(t.u-q.u,t.v-q.v)<.58})&&!used.some(t=>Math.hypot(t.u-q.u,t.v-q.v)<.58)&&!m.inspect.some(other=>{if(other.id===p.id||other.hideMarker)return false;const t=cluePoint(m,other);return !blocked(t)&&Math.hypot(t.u-q.u,t.v-q.v)<.58}))candidates.push(q);
  if(route.length<2)for(const [dx,dy] of dirs)add(x+dx,y+dy,[[x,y],...route]);
 }
 candidates.sort((a,b)=>a.toClue.length-b.toClue.length||Math.hypot(a.u-original.u,a.v-original.v)-Math.hypot(b.u-original.u,b.v-original.v));
 // Keep an original active clue visible if no short, safe approach exists.
 // It remains directly selectable and discoverable rather than silently lost;
 // roofFallback is only an in-memory audit flag for later geometry refinement.
 return candidates[0]||{...original,roofFallback:true};
}
export class View3D{
 constructor(canvas,factory){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.ctx.imageSmoothingEnabled=false;this.factory=factory;this.cache=new Map();this.geometryKeys=new WeakMap();this.geometrySerial=0;this.sprites=new Map();this.map=null;this.camera=null;this.scale=DEFAULT_SCALE;this.hits=[];}
 setMap(map,mapGeometry=MAPS[map],farmState=null){
 const farmKey=FARM_SITES[map]?farmVisualKey(farmState):'',keepCamera=this.map===map;
 // Cached world rasters are aligned to the CURRENT live camera, not screenshots.
 // Only a season-art stage may blend. No previous quest props or map can leak.
 const previous=this.geo?.map,seasonOnly=keepCamera&&previous?.climateBase&&previous.climateBase===mapGeometry.climateBase&&previous!==mapGeometry&&farmKey===this.farmKey;
 this.seasonHandoff=seasonOnly&&this.geo.bitmap?{bitmap:this.geo.bitmap,start:null,duration:1.65}:null;
 if(!this.seasonHandoff)this.seasonBlendLayer=null;
 if(!this.geometryKeys.has(mapGeometry))this.geometryKeys.set(mapGeometry,++this.geometrySerial);
 const key=map+':geometry:'+this.geometryKeys.get(mapGeometry)+(farmKey?':farm:'+farmKey:'');
 // Large Aster scenes keep the authoritative geometry while loaded, but do not retain the expensive raster after leaving.
 if(this.map!==map&&this.geo?.map&&asterMap(this.geo.map)&&this.geo.map.w*this.geo.map.h>1600){this.cache.delete(this.geoKey);this.geo.bitmap=null;}
 if(!this.cache.has(key)){
 if(this.cache.size>=3)this.cache.delete(this.cache.keys().next().value)
 this.cache.set(key,new WorldGeometry(mapGeometry,this.factory,farmState))
 }this.geo=this.cache.get(key);this.geoKey=key;this.farmKey=farmKey;this.map=map;if(!keepCamera)this.camera=null;}
 focus(x,z,snap=false){
 const center=projectWorld(x,z),m=this.geo.map;
 // Small interiors are centered enough to show the room. Outdoors the fixed
 // elevation/yaw follow player smoothly; no camera rotation or map-edge clipping.
 let u=center.u,vv=center.v;
 if(m.w<=17&&m.h<=13){const mid=projectWorld(m.w/2,m.h/2,.58);const horiz=m.theme==='room'?.22:.12,vert=m.theme==='room'?.64:.49;u=mid.u*horiz+u*(1-horiz);vv=mid.v*vert+vv*(1-vert);}
 const target={u,v:vv};if(snap||!this.camera)this.camera=target;else{this.camera.u+=(u-this.camera.u)*(this.follow??.16);this.camera.v+=(vv-this.camera.v)*(this.follow??.16);}
 }
 screen(p){return {x:(p.u-this.camera.u)*this.scale+this.canvas.width*.5,y:(p.v-this.camera.v)*this.scale+this.canvas.height*.55};}
 renderStatic(scale){
 let g=this.geo,m=g.map,key=String(scale);if(g.bitmap?.key===key)return g.bitmap;
 let outside=m.theme==='town'||m.theme==='trail',edge=outside?0:.73,corners=[v(edge,edge),v(m.w-edge,edge),v(m.w-edge,m.h-edge),v(edge,m.h-edge)].map(a=>projectWorld(a.x,a.z,0));
 let u0=Math.min(...corners.map(p=>p.u),...g.faces.map(f=>f.bounds.minU))-1,u1=Math.max(...corners.map(p=>p.u),...g.faces.map(f=>f.bounds.maxU))+1,v0=Math.min(...corners.map(p=>p.v),...g.faces.map(f=>f.bounds.minV))-1,v1=Math.max(...corners.map(p=>p.v),...g.faces.map(f=>f.bounds.maxV))+1;
 // The requested scale still controls camera projection and hit testing. Bake enormous new maps at a memory-bounded scale; upscale only this raster using nearest-neighbor.
 const requestedScale=scale,du=u1-u0,dv=v1-v0;
 if(asterMap(m)&&m.w*m.h>1600)scale=Math.max(1,Math.min(scale,Math.floor(Math.min(4094/du,4094/dv,Math.sqrt(5900000/(du*dv))))));
 const ratio=requestedScale/scale;
 let ox=-u0*scale,oy=-v0*scale,img=this.factory(Math.ceil(du*scale),Math.ceil(dv*scale)),ctx=img.getContext('2d');ctx.imageSmoothingEnabled=false;let screen=p=>({x:p.u*scale+ox,y:p.v*scale+oy});
 paintFace(ctx,{p:corners,tex:g.ground,shade:0,uv:edge?[edge/m.w,edge/m.h,(m.w-edge)/m.w,(m.h-edge)/m.h]:null},screen);
 for(const r of m.objects.filter(a=>!['rug','window','flowers','campGround'].includes(a.kind))){let sh=r.kind==='house'?.7:r.kind==='trees'?.5:.15,px=r.x+.08,pz=r.y+.06,ww=r.w+sh,dd=r.h+sh;let pts=[v(px,pz),v(px+ww,pz),v(px+ww,pz+dd),v(px,pz+dd)].map(a=>screen(projectWorld(a.x,a.z,0)));ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);for(let p of pts.slice(1))ctx.lineTo(p.x,p.y);ctx.closePath();ctx.fillStyle='rgba(31,28,37,.23)';ctx.fill();}
 for(const f of g.faces){paintFace(ctx,f,screen);if(winterCoverage(m)>0)paintWinterRoof(ctx,f,screen,winterCoverage(m));}
 // Bake contrast and local light onto projected geometry once per map/scale.
 {const pixels=ctx.getImageData(0,0,img.width,img.height),a=pixels.data;
 const regional={floodVillage:[.94,1.06,1.09],riverShop:[1.06,.88,.72],reedMarsh:[.76,.98,.79],pumpHouse:[.77,.92,.99],sluiceWorks:[.72,.94,1.06],sluiceCore:[.89,.82,1.13]}
 const tone=m.tone||m.palette?.tone||({asterRoad:[.95,1.08,.91],asterTown:m.theme==='town'?[1.1,1.03,.86]:[1.05,.82,.65],asterCave:caveTone(m),asterMountain:[.86,1.02,1.14]})[m.region]||regional[this.map]||{room:[1,.81,.73],inn:[1,.72,.62],bakery:[1,.88,.66],town:[1,.97,.94],trail:[.7,.96,1],archive:[.73,.93,1]}[m.theme]||[1,1,1];
 for(let i=0;i<a.length;i+=4)if(a[i+3])for(let j=0;j<3;j++)a[i+j]=(a[i+j]-115)*1.26*tone[j]+(outside?105:85)*tone[j]+[4,0,9][j];
 ctx.putImageData(pixels,0,0)}
 ctx.globalCompositeOperation='source-atop';
 function light(x,z,h,size,rgb){
 const p=screen(projectWorld(x,z,h)),r=scale*size;
 let glow=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
 glow.addColorStop(0,'rgba('+rgb+',.50)');glow.addColorStop(.25,'rgba('+rgb+',.19)');glow.addColorStop(1,'rgba('+rgb+',0)');
 ctx.fillStyle=glow;ctx.fillRect(p.x-r,p.y-r,2*r,2*r)
 }
 if(!outside||!m.previewSeason)for(const o of m.objects){
 if(['lamp','fireplace','oven','window','table','desk','counter','campFire'].includes(o.kind))light(o.x+o.w/2,o.y+o.h/2,o.kind==='lamp'?1.38:.85,2.2,o.kind==='window'?'103,199,255':m.region==='asterCave'?(m.floor===2?'113,215,197':m.floor===3?'215,181,231':'255,163,42'):'255,163,42');
 if(asterMap(m)&&(['ore','crystal','crystals'].includes(o.kind)||asterRock(m)&&o.kind==='globe'))light(o.x+o.w/2,o.y+o.h/2,.48,1.7,m.region==='asterCave'?(m.floor===1?'222,174,105':m.floor===3?'175,150,218':'105,199,219'):'105,199,219');
 if(o.kind==='house')light(o.doorX+.5,o.y+o.h,.9,2,'255,197,94');
 }
 if(m.theme==='inn')for(const x of [8.12,14.07])light(x,3.6,2,2.2,'255,159,40');
 if(!outside&&m.region!=='asterCave')for(const x of [2.1,m.w-3.1])light(x,1,1.5,2.6,'255,166,41');
 g.bitmap={key,img,ox,oy,ratio,bakeScale:scale,requestedScale,pixels:img.width*img.height};return g.bitmap;
 }
 // Short-lived weighted blend of two cached static world rasters. Transparent
 // silhouettes blend correctly too (no first-frame new tree pop). New map
 // hit geometry, actors, animated weather and all labels are drawn only once.
 blendSeasonStatic(cache,time){
  const h=this.seasonHandoff;if(!h)return false;
  if(h.start===null)h.start=time;
  const q=Math.max(0,Math.min(1,(time-h.start)/h.duration)),a=q*q*(3-2*q);
  if(q>=1){this.seasonHandoff=null;this.seasonBlendLayer=null;return false;}
  const W=this.canvas.width,H=this.canvas.height;
  if(this.seasonBlendLayer?.width!==W||this.seasonBlendLayer?.height!==H)this.seasonBlendLayer=this.factory(W,H);
  const c=this.seasonBlendLayer.getContext('2d');c.clearRect(0,0,W,H);c.imageSmoothingEnabled=false;
  const paint=(b,alpha,mode)=>{const ratio=this.scale/(b.bakeScale||b.requestedScale||this.scale),left=Math.round(W*.5-this.camera.u*this.scale-b.ox*ratio),top=Math.round(H*.55-this.camera.v*this.scale-b.oy*ratio);c.save();c.globalAlpha=alpha;c.globalCompositeOperation=mode;c.drawImage(b.img,left,top,b.img.width*ratio,b.img.height*ratio);c.restore();};
  paint(h.bitmap,1-a,'source-over');paint(cache,a,'lighter');this.ctx.drawImage(this.seasonBlendLayer,0,0);return true;
 }
 groundAt(x,y){let u=(x-this.canvas.width*.5)/this.scale+this.camera.u,vv=(y-this.canvas.height*.55)/this.scale+this.camera.v;return unprojectGround(u,vv);}
 spriteTexture(pal,dir,phase,walk,sleep=false,mounted=false,animal=false,boat=false,mountAnimal=null,npcLook=null){if(pal==='silverwing'){const i=Math.floor(phase*(walk?1:.30))%4,key='silverwing:'+dir+':'+(walk?'walk':'idle')+':'+i;let img=this.sprites.get(key);if(!img){img=this.factory(48,48);silverwingSprite(img,dir,i,walk);this.sprites.set(key,img);}return img;}let i=walk?Math.floor(phase)%4:phase%32<1?4:0,key=pal+':'+dir+':'+i+':'+sleep+':'+mounted+':'+animal+':'+boat +':'+mountAnimal+':'+(npcLook?.key||'');if(!this.sprites.has(key)){let img=this.factory(mounted||animal||boat?48:32,mounted||animal||boat?48:38),ct=img.getContext('2d');ct.imageSmoothingEnabled=false;if(boat)skiffSprite(ct,dir,i,walk,npcLook?.appearance);else if(mountAnimal&&(mounted||animal))futureMountSprite(ct,mountAnimal,dir,i,walk,!!mounted,npcLook?.appearance);else if(mounted)mossbackSprite(ct,dir,i,walk,npcLook?.appearance);else if(animal)mossbackAnimalSprite(ct,dir,i,walk);else if(pal==='cael'&&npcLook?.appearance&&drawChosenSprite(ct,dir,i,walk,sleep)){}else if(sleep)Art.sleeping(ct,4,4,pal);else Art.human(ct,4,7,pal,dir,i,walk,npcLook);if(this.sprites.size>=384)this.sprites.delete(this.sprites.keys().next().value);this.sprites.set(key,img);}return this.sprites.get(key);}
 draw({map,mapGeometry=MAPS[map],hero,entities,time=0,walking=false,sleeping=false,snap=false,cinema=null,waterState=null,farmState=null}){
 if(this.map!==map||this.geo?.map!==mapGeometry||this.farmKey!==(FARM_SITES[map]?farmVisualKey(farmState):''))this.setMap(map,mapGeometry,farmState);const ctx=this.ctx,g=this.geo,m=g.map,W=this.canvas.width,H=this.canvas.height;
 const quality=this.presentation?.renderFactor??1,ambient=this.presentation?.ambientEffects!==false;
 // Exploration only: pull the lens back 8%, preserving the original walking/
 // riding ratio. Cinematic composition and the angle/projection stay unchanged.
 const baseScale=Math.max(20*quality,Math.min(74*quality,W/(m.theme==='town'?13.2:m.theme==='room'?8.85:10.45),H/7.8)),oldExploreFactor=hero.mounted?.87:.94;
 this.scale=Math.round(baseScale*(cinema?(cinema.scaleFactor??1):oldExploreFactor*.92));
 const nameplateScale=cinema?this.scale:Math.round(baseScale*oldExploreFactor);
 // Brackenford-sized actors independent of environment projection.
 const townActorBase=Math.max(20*quality,Math.min(74*quality,W/13.2,H/7.8));
 const footActorScale=Math.round(townActorBase*.94*.92),mountActorScale=Math.round(townActorBase*.87*.92);
 this.focus((cinema?.camera?.x??hero.x)+.5,(cinema?.camera?.z??hero.z)+.5,snap);
 const outdoor=m.theme==='town'||m.theme==='trail',bg=outdoor?(m.region==='asterMountain'?'#657578':m.region==='asterRoad'?'#57765c':m.region==='asterTown'?'#687454':m.theme==='trail'?'#314d52':'#243240'):'#110e1b';ctx.imageSmoothingEnabled=false;
 if(outdoor){
   if(!g.river){
     const tile=this.factory(240,240),water=tile.getContext('2d');
     water.fillStyle=bg;water.fillRect(0,0,240,240)
     for(let i=0;i<180;i++){
       water.fillStyle=(asterMap(m)?['#dde1ba15','#14223422','#9ca7a233','#c0c3a022']:['#72bfc522','#14223455','#649aa333','#79c6ce33'])[i%4];
       water.fillRect(Math.floor(rnd(i,8,3)*240),Math.floor(rnd(i,13,4)*80)*3,3+Math.floor(rnd(i,6,2)*25),2)
     }
     water.putImageData(water.getImageData(0,0,240,240),0,0);g.river=tile
   }
   const dx=Math.round(-this.camera.u*this.scale)%240,dy=Math.round(-this.camera.v*this.scale)%240;
   for(let x=dx>0?dx-240:dx;x<W;x+=240)for(let y=dy>0?dy-240:dy;y<H;y+=240)ctx.drawImage(g.river,x,y)
 }else{if(!this.dusk||this.dusk.size!==W+':'+H+':'+m.region){
 const g=ctx.createRadialGradient(W*.47,H*.48,0,W*.47,H*.48,H*.69);
 g.addColorStop(0,m.region==='asterCave'?'#344455':'#5b3641');g.addColorStop(.62,m.region==='asterCave'?'#192431':'#241a2a');g.addColorStop(1,'#0d1122');
 this.dusk={g,size:W+':'+H+':'+m.region}
 }ctx.fillStyle=this.dusk.g;ctx.fillRect(0,0,W,H)}
 const screen=p=>this.screen(p),cache=this.renderStatic(this.scale);
 const ratio=cache.ratio||1,left=Math.round(W*.5-this.camera.u*this.scale-cache.ox*ratio),top=Math.round(H*.55-this.camera.v*this.scale-cache.oy*ratio);
 const blit=(y)=>ratio===1?ctx.drawImage(cache.img,left,y):ctx.drawImage(cache.img,left,y,cache.img.width*ratio,cache.img.height*ratio);
 if(!outdoor){ctx.save();ctx.globalAlpha=.62;blit(top+Math.round(this.scale*.19));ctx.restore()}
 if(!outdoor||!this.blendSeasonStatic(cache,time))blit(top);if(ambient&&!cinema)animateFarmBeds(ctx,g.farmBeds,projectWorld,screen,time,this.scale);drawLandmarkMotion(ctx,g.ambientRotors,projectWorld,screen,time,ambient&&!cinema);
 // Story-only receding water: the actual channel footprint is projected
 // from world-space vertices. The strip of wet silt widens on the chosen
 // bank and flowing pixel ripples stay clipped to the water polygon.
 const channelWater=cinema?.water||waterState;
 if(channelWater&&m.short==='Reed Marsh'){
  const {homes,progress}=channelWater,p=Math.max(0,Math.min(1,progress));
  const polygon=(x,z,w,d,h,fill)=>{const pts=[[x,z],[x+w,z],[x+w,z+d],[x,z+d]].map(([a,b])=>screen(projectWorld(a,b,h)));ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.closePath();ctx.fillStyle=fill;ctx.fill()};
  for(const r of m.walls.filter(r=>r.kind==='water')){
   const exposed=(homes?1.7:.98)*p,z=r.y+(homes?exposed:0),depth=r.h-exposed;
   polygon(r.x,r.y,r.w,r.h,-.07,'#726c53');
   for(let i=0;i<36;i++){const xx=r.x+(i*.731%r.w),zz=r.y+(i*.459%r.h);polygon(xx,zz,.075,.038,-.065,i%2?'#847960':'#625c46')}
   polygon(r.x,z,r.w,depth,-.035,'#426f84');
   polygon(r.x,z,r.w,.10,-.025,'#a2c5ba');
   polygon(r.x,z+depth-.08,r.w,.08,-.025,'#91b7b4');
   ctx.save();polygon(r.x,z,r.w,depth,-.028,'#426f84');ctx.clip();
   for(let i=0;i<(ambient?42:12);i++){const xx=r.x+((i*2.37+(ambient||cinema?time:0)*(homes?1.7:1.05))%r.w),zz=z+((i*.47)%Math.max(.1,depth));polygon(xx,zz,.34+(i%3)*.08,.037,-.02,i%3?'#7da9b2':'#b8d2c1')}
   ctx.restore()
  }
 }

 let objects=[],visible=[],margin=this.scale*2,minU=this.camera.u-(W*.5+margin)/this.scale,maxU=this.camera.u+(W*.5+margin)/this.scale,minV=this.camera.v-(H*.55+margin)/this.scale,maxV=this.camera.v+(H*.45+margin)/this.scale;
 for(const f of g.faces)if(f.bounds.maxU>=minU&&f.bounds.minU<=maxU&&f.bounds.maxV>=minV&&f.bounds.minV<=maxV)visible.push(f);
 // All weather uses world coordinates and the existing projected geometry.
 // Test the visible foreground at the particle's position, so water streaks
 // don't cross a bridge or roof and falling leaves don't draw through walls.
 let ambientCount=0;
 if(ambient&&!cinema){
  g.ambientPlan??=buildAmbientPlan(m);
  const occluded=(q,exempt,size=0)=>visible.some(f=>!exempt(f)&&f.depth>q.depth+.055&&q.u>=f.bounds.minU-size&&q.u<=f.bounds.maxU+size&&q.v>=f.bounds.minV-size&&q.v<=f.bounds.maxV+size&&contains(f.p.map(p=>({x:p.u,y:p.v})),q.u,q.v));
  const samples=ambientSamples(g.ambientPlan,time,{includeWater:!channelWater});
  const pixel=Math.max(1,Math.round(this.scale/22));
  const plot=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(x/pixel)*pixel,Math.round(y/pixel)*pixel,Math.max(pixel,Math.round(w/pixel)*pixel),Math.max(pixel,Math.round(h/pixel)*pixel))};
  for(const a of samples){
   if(a.alpha<.025)continue;
   const q=projectWorld(a.x,a.z,a.h),p=screen(q);
   if(p.x<-25||p.x>W+25||p.y<-25||p.y>H+25)continue;
   const exempt=f=>a.kind==='ripple'?f.channel:a.kind==='basin'?f.ambientBasin:false;
   if(occluded(q,exempt))continue;
   if(a.kind==='ripple'||a.kind==='basin'){
    const x=a.x+(a.axis==='x'?a.length:0),z=a.z+(a.axis==='z'?a.length:0),end=projectWorld(x,z,a.h);
    if(occluded(end,exempt)|| (a.surface&&(x>a.surface.x+a.surface.w-.06||z>a.surface.y+a.surface.h-.06)))continue;
    const pp=screen(end),segments=Math.max(2,Math.ceil(Math.hypot(pp.x-p.x,pp.y-p.y)/pixel));
    for(let i=0;i<=segments;i++){const t=i/segments;plot(p.x+(pp.x-p.x)*t,p.y+(pp.y-p.y)*t,pixel*2,pixel*1.2,'rgba(197,237,231,'+(a.alpha*(.4+.6*Math.sin(Math.PI*t)))+')')}
   }else if(a.kind==='smoke'){
    // Low-opacity stepped puffs, light enough to read as smoke not clouds.
    const r=Math.max(pixel*2,a.size*this.scale),c='rgba(205,201,187,'+a.alpha+')',edge='rgba(167,175,173,'+(a.alpha*.62)+')';
    plot(p.x-r*.53,p.y-r*.2,r*1.08,r*.57,edge);plot(p.x-r*.33,p.y-r*.43,r*.78,r*.72,c);plot(p.x-r*.13,p.y-r*.58,r*.41,r*.25,c);
   }else if(a.kind==='leaf'){
    const leafSeason=m.nextSeason&&((a.seed>>>0)%24)/24<(m.seasonBlend||0)?m.nextSeason:m.previewSeason;
    if(leafSeason==='winter'||leafSeason==='spring'&&a.seed%3!==0)continue;
    const r=Math.max(pixel,a.size*this.scale),palette=leafSeason==='autumn'?['198,127,47','216,153,74','176,89,41','225,173,71']:leafSeason==='spring'?['216,229,153','239,192,169','178,214,139']:['174,185,85','139,172,82','203,177,97','119,159,83'],clr=palette[a.seed%palette.length];
    plot(p.x,p.y,r*(1+.75*Math.abs(a.turn)),r*.65,'rgba('+clr+','+a.alpha+')');plot(p.x+pixel,p.y-pixel,r*.66,pixel,'rgba(220,210,133,'+(a.alpha*.55)+')')
   }else if(a.kind==='drop'){
    const r=Math.max(pixel,a.size*this.scale);plot(p.x,p.y,r,r*1.6,'rgba(168,225,229,'+a.alpha+')');
   }else if(a.kind==='mote'){const r=Math.max(pixel,a.size*this.scale);plot(p.x,p.y,r,r,(a.cave?'rgba(149,218,223,':'rgba(234,211,155,')+a.alpha+')');
   }else if(a.kind==='ember'){
    const r=Math.max(pixel,a.size*this.scale);plot(p.x,p.y,r,r,'rgba(255,192,86,'+a.alpha+')');
   }
   ambientCount++;
  }
 }

// World-space doors and inspectable clues have projected ground interactions.
 const inspectMarkers=[];
 // Occlusion and approach legality are world-space properties, so compute once
 // per cached geometry revision. Moving the camera never changes a clue's tile.
 if(!cinema&&!g.inspectMarkerPlan){
  const points=[],buildings=g.faces.filter(f=>f.building);
  for(const p of m.inspect){
   const point=clueMarkerPoint(m,p,buildings,points.map(q=>q.point));
   if(point)points.push({id:p.id,point});
  }
  g.inspectMarkerPlan=points;
 }
 for(const {id,point} of cinema?[]:g.inspectMarkerPlan){
 const a=screen(point);if(a.x<0||a.x>W||a.y<0||a.y>H)continue;
 inspectMarkers.push({id,point,a});
 ctx.save();ctx.translate(Math.round(a.x),Math.round(a.y))
 ctx.rotate(Math.PI/4);ctx.fillStyle='#101b3b';ctx.fillRect(-6,-6,12,12);ctx.strokeStyle='#edc77a';ctx.strokeRect(-5,-5,10,10);ctx.fillStyle='#79ffed';ctx.fillRect(-2,-2,4,4);ctx.restore()
 }
 for(const p of cinema?[]:m.portals){let flat=projectWorld(p.x+.5,p.y+.5,.04),a=screen(flat);if(a.x<0||a.y<0||a.x>W||a.y>H)continue;objects.push({type:'marker',depth:flat.depth,point:a,portal:p,tag:{kind:'portal',id:p.id}});}
 for(const n of entities){let feet=projectWorld(n.x+.5,n.z+.53,n.h??0),mid=projectWorld(n.x+.5,n.z+.53,n.sleep?(n.h??0):(n.h??0)+.52);let p=screen(feet);if(p.x<-margin||p.x>W+margin||p.y<-margin||p.y>H+margin)continue;objects.push({type:'sprite',depth:mid.depth,n,p});}
 if(!cinema?.hideHero&&!sleeping){let feet=projectWorld(hero.x+.5,hero.z+.53,0),mid=projectWorld(hero.x+.5,hero.z+.53,.52),p=screen(feet);objects.push({type:'sprite',depth:mid.depth,n:{kind:'hero',id:'cael',pal:hero.pal||'cael',dir:hero.dir||'down',walk:walking,seated:hero.seated,mounted:hero.mounted,boat:hero.boat,mountAnimal:hero.mountAnimal,npcLook:hero.npcLook},p});}
 else if(!cinema?.hideHero){let feet=projectWorld(3,2.68,.58),p=screen(feet);objects.push({type:'sprite',depth:feet.depth,n:{kind:'hero',id:'cael',pal:'cael',dir:'down',sleep:true,npcLook:hero.npcLook},p});}
 // Base of each decal touches its support. Merchandise sits on the exposed
 // front lip, below the awning. Never paint it through a roof or back wall.
 for(const r of m.objects){
 const row=fixtures[r.kind];if(!row)continue
 const [prop,u,v,height,size]=row
 const foot=projectWorld(r.x+r.w*u,r.y+r.h*v,height)
 objects.push({type:'prop',point:screen(foot),depth:foot.depth,prop,size:this.scale*Math.min(size,r.w),support:r})
 }
 // Cut back only the foreground house. Reproject the real ground beneath
 // the party through a soft local mask without rebuilding the scene cache.
 for(const o of objects){
 if(o.type!=='sprite'||!(o.n.kind==='hero'||o.n.id==='companion'))continue
 const n=o.n.kind==='hero'?hero:o.n
 const behind=visible.some(f=>{
 const r=f.building
 if(!r||f.depth<=o.depth||(n.x+.5>=r.x&&n.z+.5>=r.y))return false
 const a=projectWorld(n.x+.5,n.z+.53,.49)
 return a.u>=f.bounds.minU-.18&&a.u<=f.bounds.maxU+.18&&a.v>=f.bounds.minV-.28&&a.v<=f.bounds.maxV+.28
 })
 if(!behind)continue
 o.cut=true
 const radius=Math.ceil(this.scale*1.72),size=radius*2
 if(this.cut?.width!==size)this.cut=this.factory(size,size)
 const mask=this.cut.getContext('2d'),x=Math.round(o.p.x-radius),y=Math.round(o.p.y-radius-this.scale*.52)
 mask.clearRect(0,0,size,size);mask.imageSmoothingEnabled=false
 const corners=[[0,0],[m.w,0],[m.w,m.h],[0,m.h]].map(([a,b])=>projectWorld(a,b))
 paintFace(mask,{p:corners,tex:g.ground,shade:.27},q=>({x:screen(q).x-x,y:screen(q).y-y}))
 mask.save();mask.globalCompositeOperation='destination-in'
 const fade=mask.createRadialGradient(radius,radius,0,radius,radius,radius)
 fade.addColorStop(0,'#000');fade.addColorStop(.54,'#000e');fade.addColorStop(1,'#0000')
 mask.fillStyle=fade;mask.fillRect(0,0,size,size);mask.restore();ctx.drawImage(this.cut,x,y)
 }
 objects.sort((a,b)=>a.depth-b.depth);this.pickGeometry=visible;this.hits=visible.filter(f=>f.tag).map(f=>({tag:f.tag,poly:f.p.map(screen),depth:f.depth}));let occlusionFaces=0;const npcLabels=[],portalLabels=[],labelActors=[];
 for(const o of objects){
 if(o.type==='prop'){
 const x=Math.round(o.point.x-o.size/2),y=Math.round(o.point.y-o.size*.97)
 if(stamp(ctx,o.prop,x,y,o.size,o.size)){
 ctx.save();ctx.beginPath();ctx.rect(x,y,o.size,o.size);ctx.clip()
 for(const f of visible)if(f.building&&f.depth>o.depth)paintFace(ctx,f,screen)
 ctx.restore()
 }
 continue
 }
 if(o.type==='marker'){let {x,y}=o.point;ctx.save();ctx.translate(x,y-5);ctx.rotate(Math.PI/4);ctx.fillStyle='#382338';ctx.fillRect(-6,-6,12,12);ctx.fillStyle='#ffe39a';ctx.fillRect(-4,-4,8,8);ctx.fillStyle='#a36539';ctx.fillRect(-2,-2,4,4);ctx.restore();ctx.fillStyle='rgba(249,214,135,.22)';ctx.fillRect(Math.round(x)-8,Math.round(y)-4,16,5);ctx.fillStyle='#f3d7a0';ctx.fillRect(Math.round(x)-3,Math.round(y)-2,6,2);if(o.portal){
 const dist=Math.hypot(o.portal.x-hero.x,o.portal.y-hero.z);
 if(dist<=8)portalLabels.push({id:o.tag.id,name:portalDestinationLabel(o.portal),x,y,dist});
 }
 this.hits.push({tag:o.tag,rect:{x:x-22*quality,y:y-24*quality,w:44*quality,h:44*quality},depth:o.depth,marker:true,center:{x,y:y-5}});}
 else{let {p,n}=o,spr=(n.monster&&monsterSprite(n.monster,time,n.walk,n.dir,n.stride))||this.spriteTexture(n.pal,n.dir||'down',n.kind==='hero'?(walking?hero.stride??time*10:time*8):time*8,n.walk,n.sleep,n.mounted,n.animal,n.boat,n.mountAnimal,n.npcLook),scale=Math.max(.95*quality,(cinema||n.boat?this.scale:n.mounted||n.animal?mountActorScale:footActorScale)/(n.sleep?20:16)),w=Math.round(spr.width*scale),h=Math.round(spr.height*scale*(n.seated?.78:1)),x=Math.round(p.x-w/2),y=Math.round(p.y-h*(n.sleep?.41:.82));
 // Apply depth occlusion to the sprite's own alpha, never repaint the
 // colour-graded world inside a rectangular billboard. Repainting raw
 // furniture here previously left a pale square over the bed and party.
 const umin=(x-W*.5)/this.scale+this.camera.u,umax=(x+w-W*.5)/this.scale+this.camera.u,vmin=(y-H*.55)/this.scale+this.camera.v,vmax=(y+h-H*.55)/this.scale+this.camera.v;
 const occluders=visible.filter(f=>!((channelWater&&f.channel)||(o.cut&&f.building)||f.depth<=o.depth||f.bounds.maxU<umin||f.bounds.minU>umax||f.bounds.maxV<vmin||f.bounds.minV>vmax));
 if(n.monster&&!occluders.length){ctx.save();ctx.fillStyle='rgba(15,22,24,.24)';ctx.beginPath();ctx.ellipse(p.x,p.y+quality,Math.max(4*quality,w*.22),Math.max(2*quality,h*.055),0,0,Math.PI*2);ctx.fill();ctx.restore();}
 ctx.save();ctx.globalAlpha=n.previewOpacity??1;
 if(!occluders.length)ctx.drawImage(spr,x,y,w,h);
 else{
  occlusionFaces+=occluders.length;
  if(this.actorLayer?.width!==w||this.actorLayer?.height!==h){this.actorLayer=this.factory(w,h);this.actorMask=this.factory(w,h)}
  const layer=this.actorLayer.getContext('2d'),mask=this.actorMask.getContext('2d');
  layer.clearRect(0,0,w,h);layer.imageSmoothingEnabled=false;layer.drawImage(spr,0,0,w,h);
  mask.clearRect(0,0,w,h);mask.fillStyle='#000';
  for(const f of occluders){const q=f.p.map(screen);mask.beginPath();q.forEach((p,i)=>i?mask.lineTo(p.x-x,p.y-y):mask.moveTo(p.x-x,p.y-y));mask.closePath();mask.fill()}
  // One combined mask prevents stacked faces repeatedly dimming the party.
  // Other NPCs remain hidden behind solid scenery, as before.
  layer.save();layer.globalCompositeOperation='destination-out';layer.globalAlpha=(n.kind==='hero'||n.id==='companion'||n.kind==='party')?.24:n.monster?.70:1;layer.drawImage(this.actorMask,0,0);layer.restore();
  ctx.drawImage(this.actorLayer,x,y)
 }
 ctx.restore();
 if(!cinema&&!n.previewResident&&(n.previewOpacity??1)>.86&&!n.sleep&&!occluders.some(f=>contains(f.p.map(screen),p.x,y+Math.max(3,h*.15)))){
 labelActors.push({x:p.x-w*.23,y:y+h*.08,w:w*.46,h:h*.57});
 }
 // A nearby NPC's actual walking head is the anchor; no map-coordinate
 // badge remains floating at the quest anchor. Never label invisible people.
 if(!cinema&&n.npcName&&n.npcLook&&!n.monster&&!n.animal&&n.kind!=='hero'&&n.id!=='companion'&&!occluders.some(f=>contains(f.p.map(screen),p.x,y+Math.max(3,h*.15)))){
 npcLabels.push({id:n.id,name:n.npcName,x:p.x,top:y,dist:Math.hypot(n.x-hero.x,n.z-hero.z)});
 }
 if(!n.previewResident&&n.kind!=='hero'&&n.id!=='companion'){if(n.label){const labelSize=n.monster?Math.max(10*quality,Math.round(nameplateScale*.42)):Math.round(nameplateScale*.31);ctx.font='bold '+labelSize+'px DM';ctx.textAlign='center';let tw=ctx.measureText(n.label).width+7;const lh=n.monster?labelSize+4:nameplateScale*.44;ctx.fillStyle=n.monster?'#13202ae8':'#15232bb8';ctx.fillRect(Math.round(p.x-tw/2),n.monster?y-lh-3:y-nameplateScale*.42,tw,lh);ctx.fillStyle=n.monster&&n.label==='Alert!'?'#ffc080':'#f3dca9';ctx.fillText(n.label,Math.round(p.x),n.monster?y-6:y-nameplateScale*.11);}this.hits.push({tag:{kind:n.kind==='ecology'?'ecology':n.animalContactKind||(n.animal?'inspect':'npc'),id:n.id},rect:{x:x+3*quality,y:y+quality,w:w-6*quality,h:h-3*quality},depth:o.depth});}}
 }
 for(const {id,point,a} of inspectMarkers){
 // The hit rectangle uses the exact same visible (possibly shifted) diamond.
 this.hits.push({tag:{kind:'inspect',id},rect:{x:a.x-18*quality,y:a.y-17*quality,w:36*quality,h:38*quality},depth:point.depth,marker:true,center:a})
 }
 this.hits.sort((a,b)=>Number(!!a.rect)-Number(!!b.rect)||a.depth-b.depth);
 // Warm lantern, window and hearth light, cooler river and archive atmospheres.
 if(ambient&&!m.previewSeason)for(let r of m.objects.filter(a=>['lamp','window','fireplace','oven','campFire'].includes(a.kind))){let pt=screen(projectWorld(r.x+r.w*.5,r.y+r.h*.5,r.kind==='lamp'?1.45:.65));if(pt.x<-60||pt.x>W+60||pt.y<-60||pt.y>H+60)continue;let glow=ctx.createRadialGradient(pt.x,pt.y,0,pt.x,pt.y,r.kind==='window'?35:29);const flicker=r.kind==='window'||cinema?.camera?.static?1:.92+.055*Math.sin(time*3.7+r.x*1.63)+.025*Math.sin(time*7.1+r.y*.71);glow.addColorStop(0,r.kind==='window'?'rgba(240,221,143,.20)':'rgba(255,191,84,'+(.18*flicker)+')');glow.addColorStop(1,'rgba(255,197,100,0)');ctx.fillStyle=glow;ctx.fillRect(pt.x-40,pt.y-40,80,80);}
 // Consistent location-specific atmosphere and a gently shaded lens.
 if(ambient){let gradient=ctx.createRadialGradient(W*.52,H*.48,Math.min(W,H)*.23,W*.5,H*.5,Math.max(W,H)*.73);gradient.addColorStop(0,'rgba(20,24,33,0)');gradient.addColorStop(1,m.theme==='trail'?'rgba(22,38,50,.28)':'rgba(22,24,34,.22)');ctx.fillStyle=gradient;ctx.fillRect(0,0,W,H);}
 if(this.previewEnvironment)paintContinuousEnvironment(this,m,time,this.previewEnvironment.weather,this.previewEnvironment.clock,projectWorld,visible);
 // Authentic exit sign labels follow the portal marker as the camera moves.
 // Sign names have a distinct gold frame; allocate room to the nearest exits
 // before drawing NPC name tags. Leave existing portal and route hits intact.
 this.portalLabels=[];
 if(portalLabels.length){
  const ratio=(this.canvas.clientWidth?W/this.canvas.clientWidth:quality)||1,fs=Math.max(10,Math.min(14,11*ratio)),pad=4*ratio,row=fs+2*ratio,max=Math.min(168*ratio,W-8*ratio);
  ctx.save();ctx.font='600 '+fs+'px DM, Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  const overlap=(b,r)=>b.x<r.x+r.w+2*ratio&&b.x+b.w+2*ratio>r.x&&b.y<r.y+r.h+2*ratio&&b.y+b.h+2*ratio>r.y;
  for(const q of portalLabels.sort((a,b)=>a.dist-b.dist||a.id.localeCompare(b.id))){
   // Wrap long real place names rather than hiding their distinguishing text.
   const lines=[];let line='';
   for(const word of q.name.split(/\s+/)){
    const joined=line?line+' '+word:word;
    if(line&&ctx.measureText(joined).width>max-pad*2){lines.push(line);line=word;}else line=joined;
   }
   if(line)lines.push(line);if(!lines.length)continue;
   const width=Math.min(max,Math.ceil(Math.max(...lines.map(l=>ctx.measureText(l).width))+pad*2)),height=Math.ceil(lines.length*row+5*ratio);
   const clampX=x=>Math.round(Math.max(2*ratio,Math.min(W-width-2*ratio,x)));
   const cx=clampX(q.x-width/2),g=10*ratio;
   const positions=[[cx,q.y-height-g-7*ratio],[cx,q.y+g],[clampX(q.x+g),q.y-height/2],[clampX(q.x-width-g),q.y-height/2]];
   const fits=positions.map(([x,y])=>({id:q.id,name:q.name,x,y:Math.round(y),w:width,h:height,anchorX:q.x,anchorY:q.y})).filter(r=>r.y>=2*ratio&&r.y+r.h<=H-2*ratio&&!this.portalLabels.some(a=>overlap(r,a)));
   let b=fits.find(r=>!labelActors.some(a=>overlap(r,a)))||fits[0];
   if(!b)continue;
   // A short bronze leader keeps a clamped or staggered sign tied to its exit.
   const sx=Math.max(b.x+3*ratio,Math.min(b.x+b.w-3*ratio,q.x)),sy=q.y<b.y?b.y:b.y+b.h;
   ctx.beginPath();ctx.moveTo(q.x,q.y-5*ratio);ctx.lineTo(sx,sy);ctx.strokeStyle='#d7b979c0';ctx.lineWidth=Math.max(1,ratio);ctx.stroke();
   const r=Math.min(3*ratio,b.h/3);ctx.fillStyle='#23313eea';ctx.beginPath();
   if(ctx.roundRect)ctx.roundRect(b.x,b.y,b.w,b.h,r);else ctx.rect(b.x,b.y,b.w,b.h);
   ctx.fill();ctx.strokeStyle='#d7b979d9';ctx.lineWidth=Math.max(1,ratio);ctx.stroke();
   ctx.fillStyle='#ffe1a0';for(let i=0;i<lines.length;i++)ctx.fillText(lines[i],Math.round(b.x+b.w/2),b.y+2.5*ratio+row*(i+.5),b.w-pad*2);
   this.portalLabels.push(b);
  }
  ctx.restore();
 }
 // Compact, readable name plates stay above heads after world lighting.
 // In crowds the closest person takes precedence and a second row may stagger
 // a little upwards. Non-overlapping labels never change the tap hit geometry.
 this.npcLabels=[];
 if(npcLabels.length){
  const ratio=(this.canvas.clientWidth?W/this.canvas.clientWidth:quality)||1,fs=Math.max(10,Math.min(14,11.5*ratio)),pad=3*ratio,lh=Math.ceil(fs+4*ratio);
  ctx.save();ctx.font='600 '+fs+'px DM, Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  for(const q of npcLabels.sort((a,b)=>a.dist-b.dist||a.id.localeCompare(b.id))){
   if(q.x<0||q.x>W||q.top<0||q.top>H)continue;
   const w=Math.ceil(ctx.measureText(q.name).width+pad*2),x=Math.round(q.x-w/2),y=Math.round(q.top-lh-2*ratio);
   if(x<1||x+w>W-1)continue;
   const overlaps=(b,r)=>b.x<r.x+r.w+ratio&&b.x+b.w+ratio>r.x&&b.y<r.y+r.h+ratio&&b.y+b.h+ratio>r.y;
   let b={id:q.id,name:q.name,x,y,w,h:lh,headX:q.x,headY:q.top};
   if([...this.npcLabels,...this.portalLabels].some(r=>overlaps(b,r)))b={...b,y:y-lh-ratio};
   if(b.y<2||[...this.npcLabels,...this.portalLabels].some(r=>overlaps(b,r)))continue;
   const r=Math.min(3*ratio,b.h/3);ctx.fillStyle='#12232ad8';ctx.beginPath();
   if(ctx.roundRect)ctx.roundRect(b.x,b.y,b.w,b.h,r);else ctx.rect(b.x,b.y,b.w,b.h);ctx.fill();
   ctx.fillStyle='#fff0d0';ctx.fillText(q.name,Math.round(q.x),b.y+b.h/2+.2*ratio);
   this.npcLabels.push(b);
  }
  ctx.restore();
 }
 return {faces:visible.length,drawn:objects.length,occlusionFaces,ambientCount,total:g.faces.length};
 }
 pick(x,y){
 const hits=this.hits,inside=h=>h.rect?x>=h.rect.x&&y>=h.rect.y&&x<=h.rect.x+h.rect.w&&y<=h.rect.y+h.rect.h:contains(h.poly,x,y);
 const matches=hits.filter(inside);
 // A deliberate tap on the center of a visible prompt is still supported.
 const direct=matches.filter(h=>h.marker&&Math.hypot(x-h.center.x,y-h.center.y)<=Math.max(9.25,8*(this.presentation?.renderFactor??1))).sort((a,b)=>Math.hypot(x-a.center.x,y-a.center.y)-Math.hypot(x-b.center.x,y-b.center.y))[0];
 if(direct)return direct.tag;
 const character=matches.filter(h=>h.tag.kind==='npc'&&h.rect).sort((a,b)=>Math.hypot(x-a.rect.x-a.rect.w/2,y-a.rect.y-a.rect.h/2)-Math.hypot(x-b.rect.x-b.rect.w/2,y-b.rect.y-b.rect.h/2))[0];
 if(character)return character.tag;
 // Prefer actual visible prop faces, doors and NPC sprites to wide marker hit slop.
 const actual=matches.filter(h=>!h.marker).sort((a,b)=>b.depth-a.depth)[0];
 if(actual){
  // A nearer non-interactive prop must not activate a tagged object hidden behind it.
  const u=(x-this.canvas.width*.5)/this.scale+this.camera.u,vv=(y-this.canvas.height*.55)/this.scale+this.camera.v;
  let front=null;
  for(let i=(this.pickGeometry?.length||0)-1;i>=0;i--){
   const f=this.pickGeometry[i],q=f.bounds;
   if(u<q.minU||u>q.maxU||vv<q.minV||vv>q.maxV)continue;
   if(contains(f.p.map(a=>({x:a.u,y:a.v})),u,vv)){front=f;break}
  }
  if(front?.tag)return front.tag;
  if(!front)return actual.tag;
 }
 const fallback=matches.filter(h=>h.marker).sort((a,b)=>Math.hypot(x-a.center.x,y-a.center.y)-Math.hypot(x-b.center.x,y-b.center.y))[0];
 return fallback?.tag||null;
 }
}
