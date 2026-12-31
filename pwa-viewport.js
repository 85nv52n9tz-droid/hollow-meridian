/* Installed-app viewport only; never reads or changes game data. iPhone home
   screen WebKit can underreport dvh by a status/home safe-area-sized amount.
   Use the actual fixed viewport and a bounded portrait edge-to-edge recovery. */
(()=>{
 const html=document.documentElement,mode=matchMedia('(display-mode: standalone)'),vv=window.visualViewport;
 const editable=()=>{const e=document.activeElement;return !!e&&(e.matches?.('input,textarea,select,[contenteditable="true"]')||e.isContentEditable)};
 const isIPhoneHome=()=>navigator.standalone===true&&/iPhone|iPod/.test(navigator.userAgent)&&screen.height>screen.width;
 let probe=null,raf=0;
 function measure(){
  raf=0;
  if(!(mode.matches||navigator.standalone===true)){
   html.removeAttribute('data-hm-standalone');html.style.removeProperty('--hm-standalone-height');
   probe?.remove();probe=null;return;
  }
  html.setAttribute('data-hm-standalone','');
  if(!probe){
   probe=document.createElement('div');probe.setAttribute('aria-hidden','true');
   probe.style.cssText='position:fixed;inset:0;visibility:hidden;pointer-events:none;contain:strict;z-index:-1';
   html.appendChild(probe);
  }
  // Explicit height is independent of #game/body. Existing ResizeObserver
  // redraws the world into a correctly-sized backing canvas, no image stretch.
  const rect=probe.getBoundingClientRect(),w=Math.max(rect.width,window.innerWidth,html.clientWidth),visual=(vv?.height||0)+(vv?.offsetTop||0);
  let h=Math.max(rect.height,window.innerHeight,html.clientHeight,visual);
  const keyboard=editable()&&vv&&vv.height+48<h;
  if(keyboard)h=visual;
  // Only an actual full-width iPhone home-screen app with viewport-fit=cover
  // and translucent status bar should extend to physical logical screen height.
  // A small, plausible deficit is the standalone WebKit viewport defect; do
  // not apply screen metrics to ordinary Safari, iPad multitasking or zoom.
  const edge=document.querySelector('meta[name="viewport"]')?.content.includes('viewport-fit=cover')&&document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')?.content==='black-translucent';
  if(isIPhoneHome()&&edge&&!keyboard&&(!vv||Math.abs(vv.scale-1)<.02)&&Math.abs(screen.width-w)<=2&&screen.height>=h&&screen.height-h<=120)h=screen.height;
  if(Number.isFinite(h)&&h>100)html.style.setProperty('--hm-standalone-height',Math.round(h)+'px');
 }
 function queue(){if(!raf)raf=requestAnimationFrame(measure)}
 if(mode.matches||navigator.standalone===true)measure();
 mode.addEventListener?.('change',queue);window.addEventListener('resize',queue,{passive:true});window.addEventListener('orientationchange',queue,{passive:true});window.addEventListener('pageshow',queue);vv?.addEventListener('resize',queue,{passive:true});vv?.addEventListener('scroll',queue,{passive:true});document.addEventListener('focusin',queue);document.addEventListener('focusout',queue);
})();
