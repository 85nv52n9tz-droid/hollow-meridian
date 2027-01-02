import {futureSpeciesArt,futureBattleFrame} from './future-species-art.mjs';
// View-only identity selection. Existing old formation save's "art" field
// is deliberately untouched; actual enemyId is authoritative for rendering.
const native=new Set(['briar-wisp','cave-keeper','glass-keeper','glass-mite','glass-sentinel','glass-wisp','green-warden','lantern-wisp','marsh-stalker','mire-sprite','moss-stalker','reed','road-raider','rust-mite','shade','sluice-mite','summit-stalker','survey-sentinel','watcher']);
export const regionalSpecies={
 'salt-wisp':['lantern-wisp','salt','wisp'],'salt-mite':['rust-mite','salt','mite'],
 'cavern-wisp':['lantern-wisp','chalk','wisp'],'cavern-mite':['rust-mite','chalk','mite'],
 'ridge-wisp':['glass-wisp','ridge','wisp'],'ridge-mite':['rust-mite','ridge','mite'],
 'coast-stalker':['summit-stalker','coast','stalker'],'coast-wisp':['glass-wisp','coast','wisp'],
 'solace-stalker':['moss-stalker','solace','stalker'],'solace-wisp':['briar-wisp','solace','wisp'],
 'dawn-stalker':['summit-stalker','reef','stalker'],'dawn-wisp':['glass-wisp','reef','wisp'],
 'tide-sentinel':['glass-sentinel','coast','sentinel'],'chalk-keeper':['cave-keeper','chalk','keeper'],
 'dawn-warden':['green-warden','solace','warden'],'vault-keeper':['watcher','solace','keeper'],
 'echo-warden':['glass-keeper','reef','warden'],'reef-keeper':['cave-keeper','reef','keeper'],
 'hunt-reed-wisp':['lantern-wisp','marsh','wisp'],'hunt-salt-mite':['rust-mite','salt','mite'],
 'hunt-root-warden':['green-warden','marsh','warden'],'hunt-glass-sentinel':['glass-sentinel','ridge','sentinel'],
 'hunt-chalk-stalker':['marsh-stalker','chalk','stalker'],'hunt-copper-keeper':['watcher','solace','keeper'],
 'hunt-reef-sentinel':['glass-sentinel','reef','sentinel'],
 // Optional expedition guardians retain a distinctive regional silhouette,
 // with the deeper warden represented by a different full-bodied form.
 'deep-reed-vault-keeper':['green-warden','reedlock','keeper'],
 'deep-reed-vault-warden':['cave-keeper','undertow','warden'],
 'deep-salt-vault-keeper':['glass-sentinel','saltiron','sentinel'],
 'deep-salt-vault-warden':['watcher','whitebell','warden'],
 'deep-briar-vault-keeper':['green-warden','heartroot','keeper'],
 'deep-briar-vault-warden':['summit-stalker','briarheart','stalker'],
 'deep-glass-vault-keeper':['glass-sentinel','prism','sentinel'],
 'deep-glass-vault-warden':['glass-keeper','lens','warden'],
 'deep-chalk-vault-keeper':['cave-keeper','whitebell','keeper'],
 'deep-chalk-vault-warden':['survey-sentinel','drowned','sentinel'],
 'deep-copper-vault-keeper':['watcher','verdigris','keeper'],
 'deep-copper-vault-warden':['glass-keeper','coppercoil','warden'],
 'deep-reef-vault-keeper':['survey-sentinel','pearl','sentinel'],
 'deep-reef-vault-warden':['glass-keeper','reefecho','warden'],
 'venture-scavenger':['road-raider','wayfarer','raider']
};
const alias={'river-shade':'shade','reed-sprite':'mire-sprite'};
const family=id=>/wisp|shade/.test(id)?4:/mite/.test(id)?5:/raider/.test(id)?6:/sprite|^reed$/.test(id)?7:3;
export function speciesArt(row){
 const id=alias[row?.enemyId]||row?.enemyId;
 if(regionalSpecies[id])return {id,folder:'regions/',family:family(regionalSpecies[id][2]),size:/stalker/.test(id)?.78:undefined};
 if(native.has(id))return {id,folder:'',family:family(id),size:/stalker/.test(id)?.78:undefined};
 return futureSpeciesArt(row);
}
const cache=new Map,decoded=new Set;
export function speciesFrame(row,action=false){
 const spec=speciesArt(row);if(spec?.future)return futureBattleFrame(row,action);if(!spec||typeof Image==='undefined')return null;
 let url=new URL('./artpack/battlers/'+spec.folder+spec.id+(action?'-action.png':'-idle.png'),import.meta.url).href;
 let img=cache.get(url);if(!img){img=new Image;img.src=url;cache.set(url,img);img.decode().then(()=>decoded.add(url)).catch(()=>{});}
 return decoded.has(url)&&img.naturalWidth?{img,spec}:null;
}
export function preloadSpecies(rows){for(const row of rows){speciesFrame(row,false);speciesFrame(row,true)}}

export async function readySpecies(rows){preloadSpecies(rows);await Promise.all([...cache.entries()].map(async([url,img])=>{try{await img.decode();decoded.add(url)}catch{}}));}
