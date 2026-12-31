// Native world-space landmarks for the Greenward and Aster Heights regions.
// All footprints are authored in the canonical maps; these are only geometry.
const V=(x,z,h=0)=>({x,z,h});
const c={stone:'#7a8c85',dark:'#485956',gold:'#b69b5a',light:'#d0c9a4',wood:'#795a3c',green:'#4f7860',glass:'#75bcc3'};
const cyl=(g,cx,cz,r,h,base,material='stone',variant='archive',n=12)=>{
 const tex=g.tex(material,28,36,variant),top=g.tex(material,40,40,variant);
 for(let i=0;i<n;i++){const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,X=cx+Math.cos(b)*r,Z=cz+Math.sin(b)*r;
  g.quad([V(x,z,base+h),V(X,Z,base+h),V(X,Z,base),V(x,z,base)],tex,.06+(i%4)*.07);
  g.quad([V(cx,cz,base+h),V(x,z,base+h),V(X,Z,base+h),V(X,Z,base+h)],top,.07);}
};
function arch(g,x,z,w,d,h,tag){const pier=Math.min(.7,w*.23);g.box(x,z,pier,d,h,'stone',{variant:'archive',tag});g.box(x+w-pier,z,pier,d,h,'stone',{variant:'archive',tag});
 g.box(x-.12,z-.12,pier+.24,d+.24,.18,'stone',{base:0,variant:'archive',tag});g.box(x+w-pier-.12,z-.12,pier+.24,d+.24,.18,'stone',{variant:'archive',tag});
 // Segmented voussoirs produce a true open silhouette rather than a solid wall.
 for(let i=0;i<7;i++){const a=Math.PI-i*Math.PI/7,b=Math.PI-(i+1)*Math.PI/7,r=(w-pier*2)/2,outer=r+.28,cx=x+w/2,cz=z+d;
  const av=(ang,rr,zz)=>V(cx+Math.cos(ang)*rr,zz,h-.2+Math.sin(ang)*rr*.65);
  const tex=g.tex('stone',32,32,'archive');g.quad([av(a,outer,cz),av(b,outer,cz),av(b,r,cz),av(a,r,cz)],tex,.10,tag);
  g.quad([av(a,outer,z),av(b,outer,z),av(b,outer,cz),av(a,outer,cz)],tex,.03,tag);
 }
 g.solid(x+w/2-.16,z+d+.02,.32,.12,.22,c.gold,h+(w-pier*2)*.28,tag)
}
function tube(g,x,z,h,w,d,tag){
 const l=Math.min(w,d)*.8,r=.34,axis=[.7,-.46,.62],pos=[x+w*.52,z+d*.51,h+1.3],t0=-l*.48,t1=l*.62,tex=g.tex('metalwork',40,24);
 // Two perpendicular ring vectors for an inclined, faceted brass telescope.
 const B=[.55,.83,0],C=[-.51,.34,.79];
 const ring=(t,a,R=r)=>V(pos[0]+axis[0]*t+R*(B[0]*Math.cos(a)+C[0]*Math.sin(a)),pos[1]+axis[1]*t+R*(B[1]*Math.cos(a)+C[1]*Math.sin(a)),pos[2]+axis[2]*t+R*C[2]*Math.sin(a));
 for(let i=0;i<10;i++){let a=i*2*Math.PI/10,b=(i+1)*2*Math.PI/10;
  g.quad([ring(t0,a),ring(t0,b),ring(t1,b),ring(t1,a)],tex,.04+i%5*.055,tag);
  g.quad([ring(t1,a),ring(t1,b),ring(t1,b,.24),ring(t1,a,.24)],g.tex('solid',24,24,'inn',{color:c.gold}),.03,tag);
  g.quad([ring(t1-.02,a,.24),ring(t1-.02,b,.24),V(pos[0]+axis[0]*(t1-.02),pos[1]+axis[1]*(t1-.02),pos[2]+axis[2]*(t1-.02)),V(pos[0]+axis[0]*(t1-.02),pos[1]+axis[1]*(t1-.02),pos[2]+axis[2]*(t1-.02))],g.tex('glass',24,24),.02,tag);
 }
 g.box(x+w*.37,z+d*.37,w*.26,d*.26,h+1.13,'stone',{variant:'archive',tag});
 for(const [dx,dz] of [[.13,.2],[.68,.2],[.48,.72]])g.solid(x+w*dx,z+d*dz,.25,.25,.27,c.gold,.15,tag);
}
export function drawChapterLandmark(g,r,tag=null){const x=r.x,z=r.y,w=r.w,d=r.h,cx=x+w/2,cz=z+d/2;
 switch(r.kind){
 case 'aqueductArch':case 'stoneGate':arch(g,x,z,w,d,r.kind==='aqueductArch'?1.75:1.4,tag);return true;
 case 'waystone':g.box(x+.08,z+.08,w-.16,d-.16,.22,'stone',{variant:'archive',tag});g.box(cx-w*.22,cz-d*.22,w*.44,d*.44,1.3,'stone',{base:.22,variant:'archive',tag});g.solid(cx-.2,cz+d*.22,.4,.06,.46,c.gold,.72,tag);g.solid(cx-.12,cz+d*.22+.06,.24,.04,.24,c.glass,.82,tag);return true;
 case 'glassObelisk':{
  // The calibration instrument: a low masonry altar, brass optical cage and
  // suspended faceted prism, not a tall crystal/rocket silhouette.
  const trim='#c3a45b',bronze='#63543b',deep='#344759',blue='#3f7d91',high='#b4d9d3';
  g.box(x+.06,z+.06,w-.12,d-.12,.18,'stone',{variant:'archive',tag});
  g.solid(x+.13,z+.13,w-.26,d-.26,.09,deep,.18,tag);
  g.box(x+.24,z+.21,w-.48,d-.42,.46,'stone',{base:.27,variant:'archive',tag});
  g.solid(x+.18,z+.18,w-.36,d-.36,.10,trim,.73,tag);
  g.solid(x+.22,z+.22,w-.44,d-.44,.07,bronze,.83,tag);
  // Brass access panel and engraved calibration ticks, visible on the approach.
  g.solid(cx-.38,z+d-.20,.76,.08,.29,deep,.38,tag);
  g.solid(cx-.32,z+d-.13,.64,.03,.22,bronze,.42,tag);
  for(let i=0;i<5;i++)g.solid(cx-.27+i*.12,z+d-.10,.045,.025,.09,i===2?high:trim,.48,tag);
  // Closed optical housing. The glass is opaque: no terrain or metal parts
  // are visible through the lens, and every tapered facet is triangulated.
  const rr=Math.min(w*.38,d*.44),hh=1.02+rr,zz=cz+.05;
  // Two substantial machined supports beneath the solid housing.
  for(const dx of [-rr*.53,rr*.53]){
   g.solid(cx+dx-.12,cz-.24,.24,.52,.54,deep,.89,tag);
   g.solid(cx+dx-.15,cz-.27,.30,.58,.075,trim,1.43,tag);
  }
  const colors=new Map(),tex=clr=>{if(!colors.has(clr)){const img=g.factory(4,4),ctx=img.getContext('2d');ctx.fillStyle=clr;ctx.fillRect(0,0,4,4);colors.set(clr,img)}return colors.get(clr)},tri=(p,q,r,clr,shade=0)=>g.quad([p,q,r,r],tex(clr),shade,tag),face=(p,q,r,s,clr,shade=0)=>{tri(p,q,r,clr,shade);tri(p,r,s,clr,shade)};
  const ring=(a,r,zoff=0)=>V(cx+Math.cos(a)*r,zz+zoff,hh+Math.sin(a)*r),center=V(cx,zz+.28,hh);
  const bands=[[rr,0.12],[rr-.045,.22],[rr-.16,.22],[rr-.22,.265]];
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6,b=(i+1)*Math.PI/6,mid=(a+b)/2;
   // Only the visible side of the casing; no hidden back faces can overpaint.
   if(Math.cos(mid)*.483+Math.sin(mid)*.640>0)face(ring(a,rr,-.23),ring(b,rr,-.23),ring(b,rr,.12),ring(a,rr,.12),i%2?'#645e50':'#7c6b4b',.12);
   for(let j=0;j<3;j++){let [R,Z]=bands[j],[r,z]=bands[j+1];face(ring(a,R,Z),ring(b,R,Z),ring(b,r,z),ring(a,r,z),j===0?'#283b49':j===1?i%3===0?'#e1bf75':'#a4824c':'#354553',.03+(i%3)*.035);}
   // Low bevel meets the faceted optical element without intersecting faces.
   const R=rr-.22;tri(ring(a,R,.265),ring(b,R,.265),center,['#8cc0c6','#6fa8b8','#456f95','#2c526c','#28506a','#346780','#588e9c','#9ac7cb','#b5d3cc','#c4e2d9','#83b6be','#65969e'][i],.035);
  }
  // Small bright index mark on the fixed mounting, not inside the lens.
  g.solid(cx-.07,z+d-.09,.14,.035,.06,'#d9ca90',.51,tag);
  return true;
 }
 case 'observatoryDome':{
  // Observatory pavilion: grounded stone instrument room, dark blue copper
  // cupola, brass ribs and an unmistakable split observation shutter.
  const trim='#c4a568',dark='#394957',copper='#47778a',light='#97aeb1',base=.23;
  g.box(x+.04,z+.04,w-.08,d-.08,.16,'stone',{variant:'archive',tag});
  g.solid(x+.13,z+.12,w-.26,d-.24,.07,dark,.16,tag);
  const pw=w-.52,pd=d-.42,px=x+.26,pz=z+.21,front=pz+pd;
  g.box(px,pz,pw,pd,1.25,'stone',{variant:'archive',base,tag});
  g.solid(px-.06,pz-.06,pw+.12,pd+.12,.12,trim,1.48,tag);
  g.solid(px-.04,pz-.04,pw+.08,pd+.08,.10,dark,1.60,tag);
  // Recessed-looking, boarded door, amber glass panes and lintel masonry.
  g.solid(cx-.43,front-.02,.86,.10,.94,dark,.31,tag);
  g.solid(cx-.33,front+.08,.66,.035,.78,'#696457',.38,tag);
  for(let i=0;i<4;i++)g.solid(cx-.29+i*.16,front+.117,.025,.02,.72,'#383e43',.41,tag);
  g.solid(cx+.19,front+.14,.06,.04,.065,trim,.63,tag);
  g.solid(cx-.51,front+.02,1.02,.15,.12,trim,1.24,tag);
  for(const dx of [-pw*.32,pw*.32]){
   g.solid(cx+dx-.20,front-.025,.40,.075,.52,dark,.72,tag);
   g.solid(cx+dx-.14,front+.05,.28,.03,.37,'#cbb881',.79,tag);
   g.solid(cx+dx-.02,front+.085,.04,.025,.37,dark,.79,tag);
  }
  for(const vz of [pz+pd*.25,pz+pd*.68]){
   g.solid(px+pw-.01,vz-.17,.09,.34,.53,dark,.70,tag);
   g.solid(px+pw+.085,vz-.11,.025,.22,.39,'#72969c',.77,tag);
   g.solid(px+pw+.111,vz-.015,.02,.035,.39,dark,.77,tag);
  }
  // A closed copper cupola. Convex facets are triangle-clipped rather than
  // drawn as the renderer's default parallelograms, which previously exposed
  // the brass trim and rear panels through tapered roof faces.
  const rr=Math.min(w,d)*.43,roofH=1.69,roof=(u,t)=>V(cx+rr*Math.cos(t)*Math.cos(u),cz+rr*Math.cos(t)*Math.sin(u),roofH+1.26*Math.sin(t));
  const colors=new Map(),mt=clr=>{if(!colors.has(clr)){const img=g.factory(4,4),ctx=img.getContext('2d');ctx.fillStyle=clr;ctx.fillRect(0,0,4,4);colors.set(clr,img)}return colors.get(clr)},tri=(p,q,r,clr,shade=0)=>g.quad([p,q,r,r],mt(clr),shade,tag),face=(p,q,r,s,clr,shade=0)=>{tri(p,q,r,clr,shade);tri(p,r,s,clr,shade)};
  for(let j=0;j<16;j++){
   const u=j*Math.PI/8,v=(j+1)*Math.PI/8,mid=(u+v)/2,at=(a,r,h)=>V(cx+Math.cos(a)*r,cz+Math.sin(a)*r,h);
   if(Math.cos(mid)*.483+Math.sin(mid)*.598>0)face(at(u,rr+.015,roofH+.065),at(v,rr+.015,roofH+.065),at(v,rr+.015,roofH),at(u,rr+.015,roofH),'#8d8670',.09);
   for(let i=0;i<5;i++){
    const a=i*Math.PI/10,b=(i+1)*Math.PI/10,t=(a+b)/2;
    // Camera-facing normals only. Back roof panels cannot appear through front.
    if(Math.cos(t)*(Math.cos(mid)*.483+Math.sin(mid)*.598)+Math.sin(t)*.640<=0)continue;
    const shutter=j===2||j===3, seam=.024,shade=.035+(j%4)*.045;
    const pane=(U,V,color)=>face(roof(U,a),roof(V,a),roof(V,b),roof(U,b),color,shade);
    // Seams are inlaid on the same mesh, rather than overlaid overlapping faces.
    pane(u,u+seam,shutter?'#aa965f':'#718d99');
    pane(u+seam,v,shutter?'#344a5c':j%2?'#527d8b':'#3d6179');
   }
  }
  g.solid(cx-.075,cz-.075,.15,.15,.12,'#96885b',roofH+1.25,tag);
  return true;
 }
 case 'telescope':g.box(x+.1,z+.1,w-.2,d-.2,.22,'stone',{variant:'archive',tag});tube(g,x,z,.25,w,d,tag);return true;
 case 'marketCanopy':g.box(x+.12,z+.12,w-.24,d-.24,.48,'wood',{tag});for(let a of [.12,w-.24])for(let b of [.12,d-.24])g.solid(x+a,z+b,.12,.12,1.65,c.wood,0,tag);
  g.box(x,z,w,d*.62,.09,'canvas',{base:1.56,variant:'green',tag});g.box(x,z+d*.62,w,d*.38,.08,'canvas',{base:1.37,variant:'green',tag});
  for(let i=0;i<Math.ceil(w);i++)g.solid(x+.16+i*.78,z+d*.30,.32,.29,.18,['#c6a96e','#668b66','#c58b57'][i%3],.52,tag);return true;
 case 'farmFence':case 'mossbackPen':{
  const n=Math.max(1,Math.floor(w)),m=Math.max(1,Math.floor(d)),rail=(X,Z,W,D)=>{for(let h of [.27,.59])g.solid(X,Z,W,D,.11,c.wood,h,tag)};
  rail(x,z,w,.08);rail(x,z+d-.08,w,.08);rail(x,z,.08,d);rail(x+w-.08,z,.08,d);
  for(let i=0;i<=n;i++)for(let zz of [z,z+d-.12])g.solid(Math.min(x+w-.12,x+i*w/n),zz,.12,.12,.83,c.wood,0,tag);
  for(let i=1;i<m;i++)for(let xx of [x,x+w-.12])g.solid(xx,z+i*d/m,.12,.12,.83,c.wood,0,tag);return true;
 }
 case 'waterwheel':{
  g.box(x+.08,z+.18,w-.16,d-.36,.3,'stone',{variant:'archive',tag});const rr=Math.min(w*.42,1.65),hh=rr+.35,zz=cz+d*.15;
  g.box(cx-.24,cz-.22,.48,.44,hh,'wood',{tag});
  for(let i=0;i<16;i++){const a=i*Math.PI/8,b=(i+1)*Math.PI/8,ring=(angle,R)=>V(cx+Math.cos(angle)*R,zz,hh+Math.sin(angle)*R);
   g.quad([ring(a,rr),ring(b,rr),ring(b,rr-.19),ring(a,rr-.19)],g.tex('wood',20,20),.12,tag);
  }g.solid(cx-.12,zz-.12,.24,.24,.24,c.gold,hh-.12,tag);(g.ambientRotors??=[]).push({x:cx,z:zz,h:hh,r:rr});return true;
 }
 case 'workbench':{
  for(let a of [.15,w-.30])for(let b of [.12,d-.24])g.solid(x+a,z+b,.16,.16,.70,c.wood);
  g.box(x+.04,z+.04,w-.08,d-.08,.11,'tabletop',{base:.70,tag});
  for(let i=0;i<4;i++){let xx=x+.17+i*.64;g.solid(xx,z+.15,.36,.32,.10,['#c89b65','#708b7b','#997d5e','#9bbd9a'][i],.81,tag);g.solid(xx+.08,z+.20,.13,.16,.045,'#e6c98d',.91,tag)}
  g.solid(x+w-.58,z+.57,.40,.22,.28,'#555c55',.82,tag);g.solid(x+w-.63,z+.52,.10,.35,.25,'#a7ae96',.84,tag);
  g.solid(x+.3,z+.62,.65,.08,.06,'#c4a67c',.82,tag);return true;
 }
 case 'forgeAnvil':{
  const q=w*.47;g.box(x+.04,z+.06,q-.10,d-.12,1.05,'stone',{variant:'archive',tag});
  g.solid(x+.18,z+d-.10,q-.42,.11,.49,'#2a2632',.19,tag);g.solid(x+.34,z+d-.08,q-.73,.11,.30,'#e88840',.25,tag);g.solid(x+.40,z+d-.05,q-.84,.09,.17,'#ffca68',.29,tag);
  g.box(x+.25,z+.16,q-.54,d-.32,.14,'metalwork',{base:1.05,tag});g.box(x+q+.24,z+.25,w-q-.45,d-.50,.41,'stone',{variant:'archive',tag});
  const ax=x+q+.65;g.solid(ax-.15,z+.22,.3,.48,.30,'#59636a',.41,tag);g.solid(ax-.46,z+.16,.95,.59,.19,'#9ba5a3',.71,tag);
  for(let i=0;i<3;i++)g.solid(x+q+.35+i*.35,z+.72,.25,.08,.05,'#c5ad7e',.48,tag);return true;
 }
 case 'lensRack':{
  g.box(x+.12,z+.12,w-.24,d-.24,.54,'wood',{tag});for(let i=0;i<6;i++){const a=i*Math.PI/3,b=(i+1)*Math.PI/3,R=Math.min(.35,w*.36);g.quad([V(cx,cz,.92),V(cx+Math.cos(a)*R,cz,.92+Math.sin(a)*R),V(cx+Math.cos(b)*R,cz,.92+Math.sin(b)*R),V(cx+Math.cos(b)*R,cz,.92+Math.sin(b)*R)],g.tex('glass',18,18),.02,tag)}
  g.solid(cx-.4,cz-.05,.80,.1,.07,c.gold,.88,tag);g.solid(cx-.04,cz-.05,.08,.1,.62,c.gold,.55,tag);return true;
 }
 case 'meadow':case 'flowerMeadow':{g.flat(x+.04,z+.04,w-.08,d-.08,'flowers',{},.02,tag);return true}
 default:return false;
 }
}
export function drawLandmarkMotion(ctx,rotors,project,screen,time,animate=true){
 for(const r of rotors||[]){const a=screen(project(r.x,r.z,r.h));if(a.x<-120||a.x>ctx.canvas.width+120||a.y<-120||a.y>ctx.canvas.height+120)continue;
  for(let i=0;i<10;i++){const t=i*Math.PI/5+(animate?time*.46:0),p=screen(project(r.x+Math.cos(t)*(r.r-.15),r.z,r.h+Math.sin(t)*(r.r-.15)));ctx.strokeStyle='#6f4b32';ctx.lineWidth=Math.max(2,r.r*3);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(p.x,p.y);ctx.stroke();ctx.strokeStyle='#be9664';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(a.x,a.y-1);ctx.lineTo(p.x,p.y-1);ctx.stroke();}
 }
}
