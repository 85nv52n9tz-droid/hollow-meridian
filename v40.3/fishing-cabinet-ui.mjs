import {FISH_SPOTS} from './fishing-data.mjs';
import {cabinetView} from './fishing-cabinet.mjs';
import {drawFishSpecimen} from './fishing-art.mjs';
const safe=s=>String(s).replace(/[<>&"']/g,x=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[x]));
const kg=n=>(n/1000).toFixed(2)+' kg';
/* Each water's heraldic shape and motif are distinct, not a recoloured star.
   Future waters cycle motif families with tier-dependent inlay bands. */
const emblems=[
 {shape:'M12 8 Q32 2 52 8 L51 36 Q48 51 32 61 Q16 51 13 36Z',field:'#284d46',metal:'#cab77f',motif:'<path d="M15 48 20 33m0 15 8-11m21 11-5-15m0 15-8-11" stroke="#b9c58a" stroke-width="2" fill="none"/>'},
 {shape:'M32 3 55 15 55 42 32 61 9 42 9 15Z',field:'#34505a',metal:'#e0b479',motif:'<path d="M16 42h32M18 47h28M23 42v5m9-5v5m9-5v5M32 9v9m-7-5h14" stroke="#cba778" stroke-width="2" fill="none"/>'},
 {shape:'M32 4 C38 11 59 9 57 25S44 54 32 61C20 54 7 41 7 25S26 11 32 4Z',field:'#334639',metal:'#c8c6a0',motif:'<path d="M14 48q4-17 17-11-5 9-17 11m36 0q-4-17-17-11 5 9 17 11" fill="#b4c794"/>'},
 {shape:'M32 3 59 26 55 45 32 62 9 45 5 26Z',field:'#413f5d',metal:'#d2b0dd',motif:'<path d="M16 43 23 52 32 43 41 52 48 43M32 10 26 17 32 21 38 17Z" stroke="#c7bedf" stroke-width="2" fill="none"/>'},
 {shape:'M6 14 18 8 32 11 46 8 58 14 55 45 32 60 9 45Z',field:'#2c5159',metal:'#ead0a1',motif:'<path d="M13 43q7-6 14 0t14 0 12 0m-38 6q8-5 16 0t16 0" stroke="#a5d1d1" stroke-width="2" fill="none"/>'},
 {shape:'M32 4Q44 7 57 15L55 39Q54 54 32 61 10 54 9 39L7 15Q20 7 32 4Z',field:'#5a433d',metal:'#e4bf87',motif:'<path d="M19 52Q22 35 32 43 Q42 35 45 52M24 47 18 39m22 8 6-8" stroke="#dfab78" stroke-width="2" fill="none"/>'},
 {shape:'M32 3 54 10 61 27 51 48 32 62 13 48 3 27 10 10Z',field:'#354c65',metal:'#ffd6a0',motif:'<path d="M32 8v11M18 13l6 7m22-7-6 7M16 49h32m-26 5h20" stroke="#f5c784" stroke-width="2" fill="none"/>'}
];
export function regionalBadgeHTML(spot,earned=false,caption=''){
 const d=FISH_SPOTS[spot];if(!d)return '';
 const tier=d.tier,e=emblems[(tier-1)%emblems.length],tint=earned?e.metal:'#84938d',field=earned?e.field:'#35454a';
 const title=caption||d.name+' collection '+(earned?'completed':'in progress');
 const accents=tier>7?Array.from({length:Math.min(5,Math.ceil(tier/20))},(_,i)=>'<circle cx="'+(24+i*4)+'" cy="56" r="1" fill="'+tint+'"/>').join(''):'';
 return '<span class="regionalFishBadge'+(earned?' earned':'')+'" role="img" aria-label="'+safe(title)+'"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="'+e.shape+'" fill="#272f31" stroke="#242825" stroke-width="4"/><path d="'+e.shape+'" fill="'+field+'" stroke="'+tint+'" stroke-width="2.5"/><path d="M14 30Q32 16 48 28Q36 44 17 36L8 41 12 31 8 21Z" fill="'+tint+'" stroke="#273e3f" stroke-width="1.2"/><path d="M24 24q6-8 12-2m-10 15 9 6 4-8M37 25q-5 6-1 11" stroke="#273e3f" fill="none" stroke-width="1.5"/><circle cx="43" cy="29" r="1.8" fill="#233f41"/><path d="M18 31h13M17 34h10" stroke="#f8ebc4" opacity=".4" stroke-width="1.2"/>'+e.motif+accents+'</svg></span>';
}

export function cabinetTitle(s){return cabinetView(s)?.site.name||'Trophy cabinet'}
export function cabinetPanel(s){
 const v=cabinetView(s);if(!v)return '<p>This cabinet is not available.</p>';
 const caught=v.rows.filter(r=>r.record).length,mounted=v.rows.filter(r=>r.mount).length;
 return '<div class="cabinetShell"><section class="cabinetBanner"><div><small>ANGLER’S TROPHY CABINET</small><h3>'+safe(v.site.water)+'</h3><span>'+mounted+' / '+v.rows.length+' mounted · '+caught+' / '+v.rows.length+' species recorded</span></div>'+regionalBadgeHTML(v.site.spot,v.complete,v.badge)+'</section><div class="cabinetBadge '+(v.complete?'earned':'')+'">'+(v.complete?'Collection complete · '+safe(v.badge)+' badge earned':'Record every local species to earn the '+safe(v.badge)+' badge.')+'</div><div class="cabinetDisplay">'+v.rows.map(r=>{
 const rr=r.rarity.toLowerCase(),label=r.record?safe(r.id):'Undiscovered specimen';
 return '<article class="cabinetRow rarity-'+rr+'"><div class="cabinetFrame '+(r.mount?'mounted':'')+'">'+(r.mount?'<canvas data-cabinet-art="'+safe(r.id)+'" width="256" height="176" aria-label="'+safe(r.id)+' mounted specimen"></canvas>':'<span>'+(r.record?'◇':'?')+'</span>')+'</div><div class="cabinetInfo"><b>'+label+'</b><small>'+safe(r.rarity)+'</small>'+(r.record?'<span>Best record · '+kg(r.record.best)+'</span><small>'+r.bag+' in party bags'+(r.mount?' · 1 protected here':'')+'</small>'+(r.mount?'<small>Mounted · '+(r.mount.weighedGrams!==undefined?kg(r.mount.weighedGrams):'Unweighed · historical plaque '+kg(r.mount.recordGrams))+'</small>':r.candidate?'<small>Next mount · '+(r.candidate.grams!==null?kg(r.candidate.grams):'Unweighed')+'</small>':''):'<small>Catch one in local waters.</small>')+'</div>'+(r.mount?'<button type="button" class="cabinetBtn" data-cabinet-op="unmount" data-cabinet-fish="'+safe(r.id)+'">Unmount</button>':'<button type="button" class="cabinetBtn" data-cabinet-op="mount" data-cabinet-fish="'+safe(r.id)+'" '+(!r.record||!r.bag||r.elsewhere?'disabled':'')+'>Mount best</button>')+'</article>'
 }).join('')+'</div><p class="cabinetNote">Mounting stores the heaviest weighed fish in your party bags. Older unweighed trophies retain their historical plaque but never gain a fabricated sale weight. Unmount returns exactly one fish with its original weight, if known. Sell extra fish at the local tackle store; records and badges stay permanently.</p><p class="cabinetStatus" role="status">'+safe(s.event||'')+'</p></div>'
}
export function paintCabinetIcons(panel){panel.querySelectorAll('[data-cabinet-art]').forEach(c=>drawFishSpecimen(c.getContext('2d'),c.dataset.cabinetArt,0,0,c.width,c.height));}
