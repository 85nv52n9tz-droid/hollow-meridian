import {futurePlace,FUTURE_ROOFS,futureCaveRock} from './future-place-character.mjs';
// Presentation-only architectural and geology palettes. No map coordinates or
// collision changed; additional surfaces remain on authored building/rock footprint.
export const ROOF_FINISHES={...FUTURE_ROOFS,
 'lantern':['#8d4b46','#b16a55','#5d3838','#d99a72'],
 'bracken':['#577772','#78958a','#3b5659','#a3b8a0'],
 'saltmill':['#a1774d','#c39a62','#6f533e','#e0bd83'],
 'briar':['#536644','#758658','#364a39','#a5b77a'],
 'highmarket':['#536984','#7e93aa','#344960','#b4c1cd'],
 'saltwind':['#577a83','#7ea1a5','#36576a','#b7c4b8'],
 'solace':['#b36e48','#ca9664','#794b3d','#e2bd85'],
 'dawnwatch':['#617b8b','#9aaeb5','#3f5d70','#d0dde0']
};
export function townStyle(m,r){const loc=futurePlace(m);if(loc)return {id:loc.key,roof:loc.key,eave:loc.eave,rise:loc.rise,dormer:loc.dormer,trim:loc.trim};
 let n=(m?.name||'').toLowerCase(),id=/brackenford/.test(n)?'bracken':/salt mill/.test(n)?'saltmill':/briarwatch|greenward.*lodge/.test(n)?'briar':/highmarket/.test(n)?'highmarket':/saltwind|brinehouse/.test(n)?'saltwind':/solace|twin harbour/.test(n)?'solace':/dawnwatch|low tide reach/.test(n)?'dawnwatch':/lantern quarter|city archive/.test(n)?'lantern':null;
 if(!id)return null;
 const a=({lantern:{eave:1.02,rise:1.07,trim:'#d9bc83',dormer:true},bracken:{eave:.97,rise:.85,trim:'#87a9a1',dormer:false},saltmill:{eave:1.02,rise:1.16,trim:'#e3bd75',dormer:true},briar:{eave:.95,rise:1.3,trim:'#a6ba82',dormer:true},highmarket:{eave:1.08,rise:1.22,trim:'#d2dade',dormer:true},saltwind:{eave:.93,rise:.7,trim:'#a5c3c2',dormer:false},solace:{eave:1,rise:.73,trim:'#e5af72',dormer:false},dawnwatch:{eave:1.07,rise:1.07,trim:'#b8d3db',dormer:true}})[id];
 return {...a,id,roof:r?.variant==='archive'&&['lantern','saltmill','solace'].includes(id)?'highmarket':id};
}
export function caveStyle(m){const loc=futurePlace(m);if(loc&&m.region==='asterCave')return [loc.key,loc.stone[4]];
 const n=(m?.name||'').toLowerCase();
 if(m?.region!=='asterCave')return null;
 if(/hollow cavern/.test(n))return ['hollow','#8f734a'];
 if(/greenward/.test(n))return ['aqueduct','#7fae85'];
 if(/glass cavern|star chamber|observatory/.test(n))return ['glass','#a5bddd'];
 if(/solace coast|chalkfall|tidewatch/.test(n))return ['chalk','#d4c9ae'];
 if(/twin harbours|drowned vault|dawn exchange/.test(n))return ['copper','#c58f68'];
 if(/low tide reach|hollow reef|low tide archive/.test(n))return ['reef','#78c2c0'];
 return null;
}
const stone={
 hollow:['#65564d','#887365','#b4a184','#423c3c','#dbb984'],
 aqueduct:['#354e47','#547362','#8fa58d','#243e3c','#c0d4a8'],
 glass:['#414763','#687a9b','#a5bad2','#28344d','#cbd9e9'],
 chalk:['#6e737b','#989da2','#d4cbb8','#434e5b','#e5ddc6'],
 copper:['#6a5049','#997362','#c4a182','#493b3a','#dfbd89'],
 reef:['#36565b','#5c8381','#a0c4bc','#28454b','#c9e6d5']
};
const shade=(hex,f)=>'#'+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*f)).toString(16).padStart(2,'0')).join('');
export function regionalRock(variant){const v=futureCaveRock(variant);if(v)return v;let [id,floor]=String(variant).split(':');let p=stone[id];if(!p)return null;let f=[1,.88,1.08][(Number(floor)||1)-1]||1;return p.map(x=>shade(x,f));}
export function regionalCaveGround(m){let id=caveStyle(m)?.[0];if(!id)return null;let p=regionalRock(id+':'+(m.floor||1));return [shade(p[0],.8),p[1],p[2],p[3]];}
