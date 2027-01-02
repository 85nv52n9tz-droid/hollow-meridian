const VOLUMES=Object.freeze([
 Object.freeze({id:'iona',number:'I',name:'Iona',title:'The Unwritten Vow',kind:'Flashback',when:'After Chapter VIII',description:'Step into Iona’s memories and discover a chapter of her life before the journey began.',note:'A letter from Iona arrives in Chapter IX.'}),
 Object.freeze({id:'mira',number:'II',name:'Mira',title:'The Trail Unseen',kind:'Flashback',when:'After Chapter XCV',description:'Rediscover familiar roads from Mira’s perspective, with different encounters and memories.',note:'This optional story unlocks after the chapter and can be played at any time.'}),
 Object.freeze({id:'james',number:'III',name:'James',title:'The Road from the West',kind:'Wayfarer tale',when:'After Chapter XIII',description:'Follow a new wayfarer from distant western lands on an adventure of his own.',note:'This optional story unlocks after the chapter and can be played at any time.'}),
 Object.freeze({id:'bess',number:'IV',name:'Bess',title:'The River’s Calling',kind:'Angler’s tale',when:'After Chapter V',description:'Travel through Bess’s earlier angling years and explore the waters that shaped her passion.',note:'This optional story unlocks after the chapter and can be played at any time.'})
]);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// The campaign owns eligibility, save state and scene transitions.
let bridge=null, pending=false;
export function configureChronicles(adapter){bridge=adapter;}
function eligible(id='iona'){
 try{return typeof bridge?.openChronicle==='function' && bridge.canOpen(id)===true}
 catch{return false}
}
export const companionChronicles=()=>VOLUMES.map(v=>{
 const available=eligible(v.id);
 return {...v,available,when:available?'Available':v.when};
});
export function chronicleById(id){return companionChronicles().find(v=>v.id===id)??null}
export function chronicleState(id){const v=chronicleById(id);return v?{locked:!v.available,when:v.when}:null}
export async function enterChronicle(id){
 if(pending||!eligible(id))return false;
 pending=true;
 try{return (await bridge.openChronicle(id))!==false}
 catch(error){console.error('Chronicle entry failed',error);return false}
 finally{pending=false}
}
const ornament='<span class="chronicleJewel" aria-hidden="true">✦</span>';
const openBookIcon='<svg aria-hidden="true" viewBox="0 0 28 26" class="chronicleIcon"><path d="M3 4Q10 1 14 7Q18 1 25 4L26 21Q19 17 14 24Q9 17 2 21Z" fill="#102b49" stroke="#d7ac62" stroke-width="1.6"/><path d="M14 7V23M6 7L11 9M6 11L11 13M17 9L22 7M17 13L22 11" stroke="#f3d59a" stroke-width="1.4" stroke-linecap="round"/><path d="M14 15l2 3-2 2-2-2Z" fill="#99dacb" stroke="#f4d89e" stroke-width=".7"/></svg>';
export function chroniclesJournalLink(){
 return '<button type="button" class="chronicleJournalLink" data-chronicles-open aria-label="Open Companion Chronicles">'+openBookIcon+'<span class="chronicleShortcutText"><b>Companion Chronicles</b><small>Four illustrated stories to discover · Included free</small></span><span class="chronicleShortcutChevron" aria-hidden="true">›</span></button>';
}
function cover(v,{detail=false,board=false}={}){
 const front=`<span class="cc-binding" data-bind="${v.id}"><img src="chronicle-covers/${v.id}.webp" alt=""><img src="chronicle-covers/${v.id}-binding.webp" alt=""><i></i></span>`;
 if(board)return front;
 if(detail)return `<img class="cc-plate" alt="" src="chronicle-covers/${v.id}.webp"><span class="cc-lid">${front}</span>`;
 return `<span class="cc-folio" data-bind="${v.id}" aria-hidden="true"><span class="cc-block"><span class="cc-tail"></span><span class="cc-edge"></span><span class="cc-backboard"></span>${front}</span></span>`
}
function card(v){
 return '<button type="button" class="chronicleVolume" data-chronicle-volume="'+esc(v.id)+'" aria-label="'+esc(v.name+': '+v.title+(v.available?'. ':'. Locked. ')+v.when)+'. Open book.">'+cover(v)+'<span class="chronicleVolumeTitle">'+esc(v.title)+'</span><span class="chronicleVolumeState">'+(v.available?ornament:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2M3 7h10v7H3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 9.5v2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>')+'<span>'+esc(v.when)+'</span></span></button>';
}
function header(detail){
 return '<div class="chroniclesHeader"><div class="chroniclesHeading"><small>HOLLOW MERIDIAN · STORY EXPANSIONS</small><h2 id="panelTitle" tabindex="-1">Companion Chronicles</h2></div><button type="button" id="closePanel" class="chroniclesClose" aria-label="Close Companion Chronicles">×</button></div><div class="chroniclesNavigation"><button type="button" '+(detail?'data-chronicle-shelf':'data-chronicle-back')+' class="chronicleReturn" aria-label="'+(detail?'Back to all Chronicles':'Back to Journal')+'"><span aria-hidden="true">‹</span> '+(detail?'All Chronicles':'Journal')+'</button><span class="chronicleCollectionTag">'+ornament+' Included · Play free</span></div>';
}
export function chroniclesPanel(selected){
 if(String(selected).endsWith('-reading')){const id=selected.replace(/-reading$/,'');return eligible(id)?reading(chronicleById(id)):chroniclesPanel(id);}
 const v=chronicleById(selected);
 if(v){
 return '<section class="chroniclesShell" aria-label="Companion Chronicles">'+header(true)+'<div class="chroniclesDetail" data-chronicle-detail="'+esc(v.id)+'"><div class="chronicleSpread" data-volume="'+esc(v.id)+'"><div class="chronicleSpreadLeft">'+cover(v,{detail:true})+'</div><article class="chronicleInside"><small class="chronicleInsideNumber">VOLUME '+esc(v.number)+' · '+esc(v.kind.toUpperCase())+'</small><span class="chronicleInsideName">'+esc(v.name)+'</span><h3>'+esc(v.title)+'</h3><div class="chronicleInsideRule">'+ornament+'</div><p>'+esc(v.description)+'</p><div class="chronicleInsideLock"><strong>'+(v.available?'Unlocked':v.id==='iona'?'Full story locked':'Locked')+'</strong><span>'+esc(v.when)+'</span></div></article></div>'+('<div class="cc-storyFacts"><strong>Solo story · Play as '+esc(v.name)+'</strong><span>'+ (v.id==='bess'?'25–35':'45–60')+' min estimated full adventure</span></div>')+(v.available?'<button type="button" data-chronicle-read>'+ (bridge?.progress?.(v.id)?.completed?(bridge.progress(v.id).resumeRemaining?'Resume optional quests · '+bridge.progress(v.id).resumeRemaining+' remaining':'Replay Chronicle'):bridge?.progress?.(v.id)?.unfinished?'Resume Chronicle':'Open Chronicle')+'<span>'+esc(v.title)+'</span></button>':'<p class="chronicleDetailNote">'+esc(v.note)+'</p>')+'<div class="chronicleDetailFooter"><span>Included · Play free</span><span>Optional · No purchase</span></div></div></section>';
 }
 return '<section class="chroniclesShell" aria-label="Companion Chronicles">'+header(false)+'<div class="chroniclesLibrary"><div class="chroniclesIntro"><p>Open a volume to see its story.</p><span>4 volumes</span></div><div class="chroniclesShelf">'+companionChronicles().map(card).join('')+'</div><div class="chroniclesFoot">Optional stories · Your main adventure is unchanged</div></div></section>';
}

function reading(v=VOLUMES[0]){
 const sparks=Array.from({length:26},(_,i)=>`<i class="cc-spark" style="--x:${i*47%90-45}vw;animation-delay:${.6+i*.07}s"></i>`).join('');
 return `<section class="chroniclesShell">${header(true)}<div class="cc-book-overlay opening"><div class="cc-book-reading" aria-label="Opening ${esc(v.name)}’s Chronicle"><div class="cc-book-pages"><div class="cc-paper left"><span>HOLLOW MERIDIAN</span><h2>${esc(v.title)}</h2><p>Some things are easier to remember on paper. Some, we have to live again.</p><small>Companion Chronicle ${esc(v.number)}</small></div><div class="cc-paper right"><h3>Before the Ninth Bell</h3><p>${v.id==='iona'?'Iona opens a page from years before the two of you met.':esc(v.description)}</p><p class="initial">${v.id==='iona'?'I still remember the northern road.':'Some roads remain with us.'}</p><span>✦</span></div></div><div class="cc-turning-cover">${cover(v,{board:true})}</div></div><button type="button" data-chronicle-enter>Enter memory ✦</button>${sparks}</div></section>`;
}
