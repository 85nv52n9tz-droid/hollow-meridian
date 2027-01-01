// Original regional architectural survey. All new presentation fits existing
// authored collision footprints and never changes portal coordinates.
import {FUTURE_CHAPTERS} from './future-data.mjs';
const H={
 coast:{roof:['#526f7a','#85a8ad','#304e57','#b6d1c7'],stone:['#425c64','#688991','#abd1c8','#264550','#c1efdb'],ground:['#739684','#9eaf91','#bac8a1','#47675e'],eave:.94,rise:.73,dormer:false},
 city:{roof:['#955d49','#c09267','#513c39','#e4b88e'],stone:['#68544c','#94725c','#d0b28e','#473737','#ecd09f'],ground:['#8c846b','#b2a080','#ded4ac','#655d57'],eave:1.08,rise:1.15,dormer:true},
 water:{roof:['#386a77','#7199a0','#284e57','#a2c1b7'],stone:['#324f58','#5d7987','#a1beb9','#253e48','#bbe5ce'],ground:['#658e83','#92b3a7','#c1d0bc','#4d6d63'],eave:.94,rise:.86,dormer:false},
 civic:{roof:['#687681','#a3a9ad','#48535d','#dfd5ad'],stone:['#4b4c59','#787c89','#b8bac6','#363944','#ddd1b0'],ground:['#929477','#b6b497','#ded5b6','#676a5c'],eave:1.12,rise:1.24,dormer:true},
 mountain:{roof:['#735d4d','#a48770','#493f37','#d9c3a1'],stone:['#655c5a','#8e8174','#bfb9a0','#403c42','#e6d7ab'],ground:['#73827e','#a0b1a8','#c0cfc6','#4d6768'],eave:.88,rise:1.45,dormer:true},
 wood:{roof:['#45684b','#7e9967','#304938','#bed18c'],stone:['#40564b','#718066','#a7b78a','#2c4137','#c9d59d'],ground:['#4e8054','#8ea66e','#b4c592','#365e44'],eave:.94,rise:1.34,dormer:true},
 snow:{roof:['#53647b','#94a8c5','#34445b','#e4eaf5'],stone:['#4b6179','#85a6bc','#cfdae4','#30435b','#f1f7fd'],ground:['#9bb5bb','#cad8dc','#e9eeeb','#748f9b'],eave:.93,rise:1.55,dormer:false},
 desert:{roof:['#b87949','#e1b07e','#684636','#f7d4a3'],stone:['#80664e','#b39161','#d8c49b','#554333','#f5d4a0'],ground:['#b69b68','#dabd83','#f0d9a8','#87724c'],eave:.87,rise:.60,dormer:false},
 ruin:{roof:['#645976','#9a8db0','#453953','#cabbda'],stone:['#514861','#827991','#b5a7bc','#382d47','#d8c8e7'],ground:['#777788','#a1a2ad','#ccd0cf','#4e4c65'],eave:1.05,rise:1.13,dormer:true}
};
const hash=s=>Array.from(String(s)).reduce((h,ch)=>Math.imul(h^ch.charCodeAt(0),16777619)>>>0,2166136261);
const classify=(c,m)=>{const t=[c.art?.style,c.art?.theme,c.layout,c.region,m.landform,m.layoutSignature,m.name].join(' ').toLowerCase();if(/snow|frost|ice|thaw|winter|glacier/.test(t))return 'snow';if(/drought|salt.*plateau|desert|mesa|dryland|tableland/.test(t))return 'desert';if(/harbour|coast|reef|quay|tidal|breakwater|shore|archipelago/.test(t))return 'coast';if(/river|water|marsh|weir|flood|canal|cistern|pump|lake/.test(t))return 'water';if(/mount|ridge|cliff|basalt|peak|stone|spanhold/.test(t))return 'mountain';if(/grove|forest|orchard|root|herd|wood|garden|heather|meadow/.test(t))return 'wood';if(/civic|court|parliament|assembly|hall|council|school|library/.test(t))return 'civic';if(/ruin|archive|atlas|threshold|echo/.test(t))return 'ruin';return 'city';};
const shade=(hex,f,shift)=>'#'+[1,3,5].map((i,j)=>Math.min(255,Math.max(0,Math.round(parseInt(hex.slice(i,i+2),16)*f+shift[j]))).toString(16).padStart(2,'0')).join('');
const keyed=new Map(),fallback=new Map();
export const FUTURE_ROOFS={},FUTURE_STONE={},FUTURE_LOOK={};
for(const c of FUTURE_CHAPTERS)for(const [id,m] of Object.entries(c.maps)){
 const h=hash(id),type=classify(c,m),p=H[type],key='future-'+id.replace(/[^a-zA-Z0-9_-]/g,'_'),s=[(h%13)-6,((h>>>6)%13)-6,((h>>>14)%13)-6],f=.93+(h%15)*.01;
 const look={key,type,roof:p.roof.map(x=>shade(x,f,s)),stone:p.stone.map(x=>shade(x,f,s)),ground:p.ground.map(x=>shade(x,f,s)),eave:p.eave+(h%7-3)*.025,rise:p.rise+(h%9-4)*.025,dormer:p.dormer,trim:shade(p.roof[3],f,s),profile:type==='coast'?'low coastal sheds':type==='mountain'?'steep snow-shedding gables':type==='city'?'tall tiled workshop roofs':type==='wood'?'timber woodland roofs':type==='desert'?'low warm sun terraces':type==='snow'?'insulated steep roof':type==='civic'?'formal civic gables':'archival stonework'};
 keyed.set(c.chapter+'|'+m.name,look);fallback.set(c.chapter,look);FUTURE_ROOFS[key]=look.roof;FUTURE_STONE[key]=look.stone;FUTURE_LOOK[id]=look;
}
export function futurePlace(m){return m?.campaignChapter>=8?(keyed.get(m.campaignChapter+'|'+m.name)||fallback.get(m.campaignChapter)||null):null;}
export function futureCaveRock(variant){const [key,floor]=String(variant).split(':'),p=FUTURE_STONE[key];return p?p.map(c=>shade(c,[1,.88,1.08][(Number(floor)||1)-1]||1,[0,0,0])):null;}
