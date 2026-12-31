/* Installed-app viewport. WebKit may reserve a strip outside the web view.
   Never extend interactive controls to the physical screen's reported height. */
(()=>{
 const html=document.documentElement,mode=matchMedia('(display-mode: standalone)'),vv=window.visualViewport;
 const editable=()=>{const e=document.activeElement;return !!e&&(e.matches?.('input,textarea,select,[contenteditable="true"]')||e.isContentEditable)};
 const isIPhoneHome=()=>navigator.standalone===true&&/iPhone|iPod/.test(navigator.userAgent)&&screen.height>screen.width;
 let probe=null,raf=0;
 function measure(){
  raf=0;
  if(!(mode.matches||navigator.standalone===true)){
   html.removeAttribute('data-hm-standalone');
   for(const key of ['--hm-standalone-height','--hm-excluded-bottom'])html.style.removeProperty(key);
   probe?.remove();probe=null;return;
  }
  html.setAttribute('data-hm-standalone','');
  if(!probe){
   probe=document.createElement('div');probe.setAttribute('aria-hidden','true');
   probe.style.cssText='position:fixed;inset:0;visibility:hidden;pointer-events:none;contain:strict;z-index:-1';
   html.appendChild(probe);
  }
  const rect=probe.getBoundingClientRect(),w=Math.max(rect.width,window.innerWidth,html.clientWidth);
  // These are independent viewport limits; when they disagree, don't put
  // bottom controls below the shortest reported visible extent.
  const valid=n=>Number.isFinite(n)&&n>100;
  const heights=[rect.height,window.innerHeight,html.clientHeight].filter(valid);
  const zoomed=vv&&Math.abs(vv.scale-1)>=.02;
  if(vv&&!zoomed&&valid(vv.height))heights.push(vv.height+Math.max(0,vv.offsetTop||0));
  if(!heights.length)return;
  const h=Math.floor(Math.min(...heights));
  const keyboard=editable()&&vv&&vv.height+48<Math.max(...heights);
  const edge=document.querySelector('meta[name="viewport"]')?.content.includes('viewport-fit=cover')&&document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')?.content==='black-translucent';
  // If a portrait iPhone's web view is already inset from the bottom, the
  // absent strip consumes that portion of the home-indicator safe area.
  // This affects padding only: screen.height is NEVER used to size the game.
  const deficit=screen.height-h;
  const omitted=isIPhoneHome()&&edge&&!keyboard&&!zoomed&&Math.abs(screen.width-w)<=2&&deficit>=0&&deficit<=120?deficit:0;
  html.style.setProperty('--hm-standalone-height',h+'px');
  html.style.setProperty('--hm-excluded-bottom',Math.floor(omitted)+'px');
 }
 function queue(){if(!raf)raf=requestAnimationFrame(measure)}
 if(mode.matches||navigator.standalone===true)measure();
 mode.addEventListener?.('change',queue);window.addEventListener('resize',queue,{passive:true});window.addEventListener('orientationchange',queue,{passive:true});window.addEventListener('pageshow',queue);vv?.addEventListener('resize',queue,{passive:true});vv?.addEventListener('scroll',queue,{passive:true});document.addEventListener('focusin',queue);document.addEventListener('focusout',queue);
})();
