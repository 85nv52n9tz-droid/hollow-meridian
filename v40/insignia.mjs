// Original two-colour cloisonné shapes, rendered with planar gilded relief and enamel inlays.
const shapes={
 journalBtn:['M4 4L17 2L20 5V21H5L3 18V6Z M4 17H20 M7 5V17','M10 10L13 6L16 10L13 14Z'],
 bagBtn:['M8 7V4Q12 0 16 4V7 M5 7H19L22 19L18 22H6L2 19Z M4 10L12 15L20 10','M9 14L12 11L15 14L12 17Z'],
 equipBtn:['M3 6L8 3L12 7L16 3L21 6L18 11V19L12 22L6 19V11Z M6 10L12 13L18 10 M6 16L12 19L18 16','M9 12L12 9L15 12L12 16Z'],
 partyBtn:['M3 20V16L8 13L12 17L16 13L21 16V20Z M4 9A3 3 0 1 0 10 9A3 3 0 1 0 4 9 M14 9A3 3 0 1 0 20 9A3 3 0 1 0 14 9','M7 22V18L12 13L17 18V22Z M9 9A3 3 0 1 0 15 9A3 3 0 1 0 9 9'],
 worldMap:['M3 12A9 9 0 1 0 21 12A9 9 0 1 0 3 12 M12 1V5 M12 19V23 M1 12H5 M19 12H23','M18 5L14 14L6 19L10 10Z'],
 menuBtn:['M3 5H21 M3 12H21 M3 19H21','M5 5L8 2L11 5L8 8Z M13 12L16 9L19 12L16 15Z M5 19L8 16L11 19L8 22Z'],
 head:['M3 15V10Q12 -4 21 10V19L15 22V14H9V22L3 19Z M3 11H21','M10 4L12 1L14 4L12 16Z'],
 boots:['M5 3H14L13 14L21 17V21H4L5 14Z M4 18H20','M4 4H15V7H4Z M6 11H14V13H6Z'],
 strike:['M4 20L19 5 M4 12L12 20 M3 18L6 21','M8 13L17 3L22 2L21 7L11 16Z'],
 taranGuard:['M3 6L12 2L21 6L20 14L17 19L12 22L7 19L4 14Z','M12 5L16 11L12 18L8 11Z'],
 ward:['M3 12L12 2L21 12L12 22Z M2 6L6 2 M18 22L22 18','M12 6L14 10L18 12L14 14L12 18L10 14L6 12L10 10Z'],
 magic:['M3 21L14 10 M4 8V2 M1 5H7 M19 16V22 M16 19H22','M16 1L18 6L23 8L18 10L16 15L14 10L9 8L14 6Z'],
 food:['M8 3H16V6H14V9L20 15L18 21H6L4 15L10 9V6H8Z','M7 15H17L16 19H8Z'],
 team:['M2 16L12 3L22 16Z M2 8L12 21L22 8Z','M9 12L12 8L15 12L12 16Z'],
 flee:['M12 4H5V20H12 M10 12H22L16 6 M22 12L16 18'],
 closePanel:['M5 5L19 19 M5 19L19 5','M8 12L12 8L16 12L12 16Z'],
 transfer:['M2 8H20L15 3 M22 16H4L9 21'],
 Materials:['M4 15L6 5L11 8L17 2L21 14L13 22Z','M11 8L14 12L13 22L9 14Z'],
 Keys:['M3 21L14 10 M6 18L9 21 M9 15L12 18 M11 8A5 5 0 1 0 21 8A5 5 0 1 0 11 8','M14 8L16 6L18 8L16 10Z'],
 All:['M3 3H10V10H3Z M14 3H21V10H14Z M3 14H10V21H3Z','M14 14H21V21H14Z'],
 advance:['M4 5L11 12L4 19','M11 4L20 12L11 20Z'],
 talk:['M2 4H22V17H13L7 22V17H2Z','M6 10H7V11H6Z M11 10H12V11H11Z M16 10H17V11H16Z']
}
let signSerial=0
export function sign(key){
 const [base,jewel]=shapes[({Gear:'equipBtn',Food:'food',weapon:'strike',armour:'equipBtn',accessory:'ward',shield:'taranGuard',eat:'food',back:'flee'})[key]||key]||shapes.advance
 const i='sgr'+(++signSerial), rim=i+'g', enamel=i+'b', inlay=i+'t'
 const defs='<defs><linearGradient id="'+rim+'" x1="8%" y1="0%" x2="67%" y2="100%"><stop stop-color="#fff9dc"/><stop offset=".26" stop-color="#fff0bc"/><stop offset=".52" stop-color="#f4c774"/><stop offset=".78" stop-color="#be8542"/><stop offset="1" stop-color="#f7d88b"/></linearGradient><linearGradient id="'+enamel+'" x1="20%" y1="0%" x2="82%" y2="100%"><stop stop-color="#527ba6"/><stop offset=".42" stop-color="#304f7f"/><stop offset="1" stop-color="#142746"/></linearGradient><linearGradient id="'+inlay+'" x1="14%" y1="0%" x2="80%" y2="100%"><stop stop-color="#c9fff2"/><stop offset=".28" stop-color="#87efdc"/><stop offset=".65" stop-color="#43b4b9"/><stop offset="1" stop-color="#2e7b96"/></linearGradient></defs>'
 const path=(d,attrs)=>'<path d="'+d+'" '+attrs+'/>'
 return '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="sigil sigil-relief" viewBox="0 0 24 24" stroke-linejoin="round" stroke-linecap="round">'+defs
 +path(base,'stroke="#060c1f" stroke-width="3.05" fill="#0b1530" transform="translate(0 .45)"')
 +path(base,'stroke="#6c4929" stroke-width="2.60" fill="url(#'+enamel+')"')
 +path(base,'stroke="url(#'+rim+')" stroke-width="2.02" fill="url(#'+enamel+')"')
 +(jewel?path(jewel,'fill="#10293e" stroke="#09162b" stroke-width="2.05" transform="translate(0 .25)"')+path(jewel,'fill="url(#'+inlay+')" stroke="#d0fff4" stroke-width=".95"'):'')+'</svg>'
}
export function trim(root){
 for(const b of root.querySelectorAll('button:not(.socket),a.bigButton')){
 const d=b.dataset
 if(b.firstElementChild?.classList.contains('sigil')||d.member||d.farmTab||d.farmSelect||d.farm)continue
 if(b.id==='closePanel'&&b.textContent==='×')b.textContent=''
 const k=d.tab||d.key||(d.send||d.sort?'transfer':d.gear?'equipBtn':d.remove?'closePanel':d.food?'food':d.to?'partyBtn':b.id==='interact'?'talk':b.id)
 b.insertAdjacentHTML('afterbegin',sign(k))
 }
}
