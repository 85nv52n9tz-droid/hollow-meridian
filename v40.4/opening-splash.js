/* Presentation gate. The save belongs to the existing campaign engine. */
(()=>{
 const root=document.documentElement,splash=document.getElementById('openingSplash'),enter=document.getElementById('openingEnter');
 const elements=[document.getElementById('game'),document.getElementById('overlay')].filter(Boolean);
 const originalInert=new Map();let active=!!splash&&root.hasAttribute('data-opening-splash'),ready=false,requested=false,pulling=false,failed=false,progress=0;
 let fallbackTimer=0,raf=0,waitTimer=0,atlasStatus='loading',atlasFrames=[],atlasNode=null,atlasIndex=-1,atlasPromise=null,atlasMode='none';
 const events=['keydown','keyup','pointerdown','pointerup','click','dblclick','contextmenu','touchstart','wheel'];
 function block(e){
  if(!active)return;
  if(!pulling&&enter&&(e.target===enter||enter.contains(e.target))&&
    (!['keydown','keyup'].includes(e.type)||['Enter',' ','Tab'].includes(e.key))){
   if(e.key==='Tab'){e.preventDefault();enter.focus()}return
  }
  e.preventDefault();e.stopImmediatePropagation();
 }
 function finish(){
  if(!active)return;active=false;clearTimeout(waitTimer);clearTimeout(fallbackTimer);clearTimeout(window.hmOpeningWatchdog);cancelAnimationFrame(raf);
  root.removeAttribute('data-opening-splash');root.removeAttribute('data-opening-reduced');
  splash.classList.remove('openingSplashPulling','openingSplashConeFallback','openingSplashSimplePull','openingSplashFade');
  atlasNode?.remove();atlasNode=null;
  splash.querySelector('canvas.openingSplashMesh')?.remove();
  for(const [e,previous] of originalInert)e.inert=previous;
  for(const event of events)window.removeEventListener(event,block,true);
 }
 const caption=()=>splash.querySelector('.openingSplashCaption');
 function sourceTexture(){
  const rect=splash.getBoundingClientRect(),ratio=Math.min(1.25,Math.max(1,devicePixelRatio||1));
  const texture=document.createElement('canvas');texture.width=Math.round(rect.width*ratio);texture.height=Math.round(rect.height*ratio);
  const w=texture.width,h=texture.height,ctx=texture.getContext('2d',{alpha:false});if(!ctx||!w||!h)throw Error('No canvas');
  const bg=ctx.createRadialGradient(w/2,h*.46,0,w/2,h*.46,Math.max(w,h)*.62);bg.addColorStop(0,'#253953');bg.addColorStop(.64,'#101c30');bg.addColorStop(1,'#080f20');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  const img=splash.querySelector('img'),art=splash.querySelector('.openingSplashArt').getBoundingClientRect();
  const box=b=>({x:(b.left-rect.left)*ratio,y:(b.top-rect.top)*ratio,w:b.width*ratio,h:b.height*ratio});
  const a=box(art);
  // Render the subtle, blurred art spill behind the full framed cover.
  if(img?.naturalWidth){
   const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight)*1.12,iw=img.naturalWidth*scale,ih=img.naturalHeight*scale;
   ctx.save();ctx.filter='blur('+20*ratio+'px) saturate(.55)';ctx.drawImage(img,(w-iw)/2,(h-ih)/2,iw,ih);ctx.restore();
   const shade=ctx.createLinearGradient(0,0,0,h);shade.addColorStop(0,'rgba(6,13,28,.62)');shade.addColorStop(.42,'rgba(10,19,33,.35)');shade.addColorStop(1,'rgba(6,13,28,.65)');ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
  }

  const g=ctx.createRadialGradient(w/2,h*.42,0,w/2,h*.42,h*.68);g.addColorStop(0,'#384864');g.addColorStop(.47,'#18273f');g.addColorStop(1,'#0c1628');ctx.fillStyle=g;ctx.fillRect(a.x,a.y,a.w,a.h);
  if(img?.naturalWidth){
   const scale=Math.min(a.w/img.naturalWidth,a.h/img.naturalHeight),iw=img.naturalWidth*scale,ih=img.naturalHeight*scale;
   ctx.save();ctx.beginPath();ctx.rect(a.x,a.y,a.w,a.h);ctx.clip();ctx.drawImage(img,a.x+(a.w-iw)/2,a.y+(a.h-ih)/2,iw,ih);ctx.restore();
  }
  // Render the same authored title typography into the cloth texture, so
  // title and Enter button fold with the actual image rather than floating.
  function line(sel,upper=false){
   const el=splash.querySelector(sel);if(!el)return;
   const b=box(el.getBoundingClientRect()),st=getComputedStyle(el);if(st.display==='none')return;
   ctx.font=st.fontWeight+' '+(parseFloat(st.fontSize)*ratio)+'px '+st.fontFamily;
   ctx.fillStyle=st.color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor='#060c19';ctx.shadowBlur=6*ratio;ctx.shadowOffsetY=2*ratio;
   const words=(upper?el.textContent.toUpperCase():el.textContent).trim(),spacing=(parseFloat(st.letterSpacing)||0)*ratio;
   if(spacing>0){const glyphs=[...words],widths=glyphs.map(ch=>ctx.measureText(ch).width),total=widths.reduce((a,n)=>a+n,0)+spacing*(glyphs.length-1);let x=b.x+(b.w-total)/2;ctx.textAlign='left';for(let i=0;i<glyphs.length;i++){ctx.fillText(glyphs[i],x,b.y+b.h*.52);x+=widths[i]+spacing}}else ctx.fillText(words,b.x+b.w/2,b.y+b.h*.52,b.w);ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  }
  line('.openingSplashKicker');line('.openingSplashTitle h2');line('.openingSplashCaption');line('.openingSplashEnter');
  return texture;
 }
 function preloadAtlas(){
  if(atlasPromise)return atlasPromise;
  // Choose the matching viewport aspect, not just width. This avoids a tall
  // frame sheet being squashed on Safari's shorter ordinary browser viewport.
  const rect=splash.getBoundingClientRect(),set=rect.width/Math.max(1,rect.height)>.51?320:390;
  atlasFrames=Array.from({length:6},(_,i)=>'opening-cloth-'+set+'-'+i+'.webp?title=full1');
  atlasPromise=Promise.all(atlasFrames.map(src=>new Promise((resolve,reject)=>{
   const im=new Image();im.onload=()=>{if(typeof im.decode==='function')im.decode().catch(()=>{}).then(()=>resolve(im));else resolve(im)};im.onerror=reject;im.src=src;
  }))).then(images=>{atlasStatus='ready';return images},()=>{atlasStatus='failed';return []});
  return atlasPromise;
 }
 function fallbackCone(){
  // Never a rigid translation, even if graphics fail. The artwork contracts
  // on both axes and the top/bottom edges taper into the same fixed point.
  atlasMode='css-cone';splash.classList.add('openingSplashConeFallback');fallbackTimer=setTimeout(finish,2650);
 }
 function animateAtlas(){
  if(!active)return;
  if(atlasStatus!=='ready'){fallbackCone();return}
  try{
   atlasMode='pre-rendered-fabric';atlasNode=document.createElement('div');atlasNode.className='openingSplashAtlas';
   const sheets=atlasFrames.map((src,i)=>{const el=document.createElement('div');el.className='openingSplashSheet';el.style.backgroundImage='url("'+src+'")';el.style.visibility=i?'hidden':'visible';atlasNode.append(el);return el});
   function showFrame(idx){
    idx=Math.max(0,Math.min(35,Math.floor(idx)||0));if(idx===atlasIndex)return;const group=Math.floor(idx/6),cell=idx%6;
    for(let n=0;n<sheets.length;n++)sheets[n].style.visibility=n===group?'visible':'hidden';
    sheets[group].style.backgroundPosition=(cell%3)*50+'% '+Math.floor(cell/3)*100+'%';atlasIndex=idx;
   }
   showFrame(0);splash.append(atlasNode);splash.classList.add('openingSplashPulling');
   const start=performance.now(),duration=2600;
   function animate(now){if(!active)return;progress=Math.max(0,Math.min(1,(now-start)/duration));showFrame(Math.min(35,Math.floor(progress*36)));if(progress>=1){finish();return}raf=requestAnimationFrame(animate)}
   raf=requestAnimationFrame(animate);fallbackTimer=setTimeout(finish,3200);
  }catch{atlasNode?.remove();splash.classList.remove('openingSplashPulling');fallbackCone()}
 }
 function startPull(){
  if(!active||pulling||!requested||!ready)return;
  pulling=true;clearTimeout(waitTimer);enter.disabled=true;
  // The user explicitly chose Enter. OS and game reduced-effects settings
  // never substitute a rigid page wipe for this requested visual mechanic.
  if(atlasStatus==='ready'||atlasStatus==='failed'){animateAtlas();return}
  caption().textContent='Preparing your journey…';
  Promise.race([preloadAtlas(),new Promise(resolve=>setTimeout(resolve,2500))]).then(()=>{if(active){caption().textContent='Your journey awaits';animateAtlas()}});
 }
 function firstFrame(){if(!active||ready)return;ready=true;if(failed&&!requested){failed=false;enter.disabled=false;enter.innerHTML='Enter the Game';caption().textContent='Your journey awaits'}startPull()}
 function requestEnter(){
  if(!active||pulling||requested)return;
  if(failed){location.reload();return}
  requested=true;
  if(ready){startPull();return}
  enter.disabled=true;caption().textContent='Opening your journey…';
  waitTimer=setTimeout(()=>{if(active&&!ready){requested=false;failed=true;enter.disabled=false;enter.textContent='Retry opening';caption().textContent='The game is taking longer to open.';enter.focus()}},9000);
 }
 window.hmOpeningSplash={get active(){return active},get phase(){return !active?'closed':pulling?'pulling':requested?'waiting':'title'},get frameReady(){return ready},get progress(){return progress},get atlasMode(){return atlasMode},get atlasStatus(){return atlasStatus},get atlasIndex(){return atlasIndex},ready:firstFrame,skip:finish};
 // Cancel the head watchdog only once this controller is present; the title
 // then stays indefinitely until Enter, with no automatic opening.
 clearTimeout(window.hmOpeningWatchdog);
 if(active){
  preloadAtlas();
  for(const e of elements){originalInert.set(e,e.inert);e.inert=true}
  for(const event of events)window.addEventListener(event,block,{capture:true,passive:false});
  const img=splash.querySelector('img');
  if(img){const hide=()=>{img.hidden=true;img.style.display='none'};img.addEventListener('error',hide,{once:true});if(img.dataset.src)img.src=img.dataset.src;}
  if(enter){enter.addEventListener('click',requestEnter);enter.focus({preventScroll:true})}
 }
})();
