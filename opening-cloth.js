/* Original two-dimensional textured fabric simulation. The edge at x=1 is
   drawn into one clasp point at y=.5, not translated as a rigid page. */
(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 function position(u,v,p,w,h){
  const t=smooth((p-.20*(1-u))/(1-.20*(1-u))),shrink=1-t;
  // The right-hand corners go first. Material then peels from the left;
  // all vertices meet the single fixed clasp at mid-right.
  const energy=Math.sin(Math.PI*p),phase=v*Math.PI*14+u*10-p*15;
  const fold=Math.sin(phase),fine=Math.sin(phase*1.7+1.3);
  const ripple=energy*shrink*(.68*fold+.32*fine);
  const x=w*(u*shrink+t+.044*(1-u)*ripple);
  const taper=Math.pow(shrink,1+2.4*u);
  const y=h*(.5+(v-.5)*taper*(1+.18*ripple)+.026*(1-u)*ripple);
  return {x,y,shade:energy*shrink*Math.cos(phase)};
 }
 function drawTriangle(ctx,image,src,dst,tone){
  // Map three source texture coordinates into a destination triangle.
  const [a,b,c]=src,[A,B,C]=dst,dx1=b.x-a.x,dy1=b.y-a.y,dx2=c.x-a.x,dy2=c.y-a.y;
  const rx1=B.x-A.x,ry1=B.y-A.y,rx2=C.x-A.x,ry2=C.y-A.y,det=dx1*dy2-dy1*dx2;
  if(Math.abs(rx1*ry2-ry1*rx2)<.16||!det)return;
  const m0=(rx1*dy2-rx2*dy1)/det,m1=(ry1*dy2-ry2*dy1)/det,m2=(rx2*dx1-rx1*dx2)/det,m3=(ry2*dx1-ry1*dx2)/det;
  const tx=A.x-m0*a.x-m2*a.y,ty=A.y-m1*a.x-m3*a.y;
  // Slightly overdraw the internal seams to remove anti-alias hairlines.
  const cx=(A.x+B.x+C.x)/3,cy=(A.y+B.y+C.y)/3;
  const expanded=dst.map(P=>{const d=Math.hypot(P.x-cx,P.y-cy)||1;return {x:P.x+1.05*(P.x-cx)/d,y:P.y+1.05*(P.y-cy)/d}});
  ctx.save();ctx.beginPath();ctx.moveTo(expanded[0].x,expanded[0].y);
  for(let i=1;i<3;i++)ctx.lineTo(expanded[i].x,expanded[i].y);
  ctx.closePath();ctx.clip();ctx.transform(m0,m1,m2,m3,tx,ty);ctx.drawImage(image,0,0);
  // Shading is deliberately clipped to the actual triangular fold.
  if(Math.abs(tone)>.025){ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=tone>0?'rgba(255,217,164,'+(.13*tone)+')':'rgba(6,12,30,'+(-tone*.32)+')';ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height)}
  ctx.restore();
 }
 window.hmOpeningCloth={position,draw(ctx,texture,p){
  const w=ctx.canvas.width,h=ctx.canvas.height;ctx.clearRect(0,0,w,h);
  // The actual world stays under the cloth. This translucent veil dissolves
  // along with the pull, so emerging portions brighten rather than flash.
  ctx.fillStyle='rgba(9,15,31,'+(.28*(1-smooth(p)))+')';ctx.fillRect(0,0,w,h);
  if(p>=1)return;
  const nc=22,nr=14;
  const pos=Array.from({length:nr+1},(_,j)=>Array.from({length:nc+1},(_,i)=>position(i/nc,j/nr,p,w,h)));
  const src=(i,j)=>({x:i/nc*w,y:j/nr*h});
  // Fill the cloth contour before texturing so antialiased internal seams
  // can never leak bright pixels from the campaign underneath.
  ctx.beginPath();ctx.moveTo(pos[0][0].x,pos[0][0].y);
  for(let i=1;i<=nc;i++)ctx.lineTo(pos[0][i].x,pos[0][i].y);
  for(let j=1;j<=nr;j++)ctx.lineTo(pos[j][nc].x,pos[j][nc].y);
  for(let i=nc-1;i>=0;i--)ctx.lineTo(pos[nr][i].x,pos[nr][i].y);
  for(let j=nr-1;j>0;j--)ctx.lineTo(pos[j][0].x,pos[j][0].y);
  ctx.closePath();ctx.fillStyle='#141a2b';ctx.fill();
  for(let i=0;i<nc;i++){
   for(let j=0;j<nr;j++){
    const P=pos[j][i],Q=pos[j][i+1],R=pos[j+1][i+1],S=pos[j+1][i];
    const t=(P.shade+Q.shade+R.shade+S.shade)/4;
    drawTriangle(ctx,texture,[src(i,j),src(i+1,j),src(i+1,j+1)],[P,Q,R],t);
    drawTriangle(ctx,texture,[src(i,j),src(i+1,j+1),src(i,j+1)],[P,R,S],t);
   }
  }
 }};
})();
