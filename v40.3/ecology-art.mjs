import {futureEcologyFrame} from './future-species-art.mjs';
import {FUTURE_ECOLOGY_ALIAS} from './future-wild-data.mjs';
// Original compact pixel sprite frames, decoded once; stable ground anchor.
const sprites=new Map();
export const ECOLOGY_SPRITE_TYPES=['marsh-stalker','mire-sprite','lantern-wisp','rust-mite'];
export const ECOLOGY_PHASES=['idle','walk0','walk1','walk2','walk3'];
export const ECOLOGY_DIRECTIONS=['right','left'];
const alias={...FUTURE_ECOLOGY_ALIAS,'salt-wisp':'lantern-wisp','salt-mite':'rust-mite'};
const key=(id,phase,dir)=>id+'-'+phase+'-'+dir;
export function registerMonsterSprite(id,phase,dir,img){sprites.set(key(id,phase,dir),img);}
if(typeof Image!=='undefined')await Promise.all(ECOLOGY_SPRITE_TYPES.flatMap(id=>ECOLOGY_PHASES.flatMap(phase=>ECOLOGY_DIRECTIONS.map(async dir=>{const im=new Image();im.src=new URL('./artpack/ecology/'+key(id,phase,dir)+'.png',import.meta.url).href;await im.decode();registerMonsterSprite(id,phase,dir,im)}))));
export function monsterSprite(id,time=0,walking=false,dir='right',stride=null){
 const phase=walking?'walk'+(Math.floor((stride??time*8)%4+4)%4):'idle';
 return futureEcologyFrame(id,time,walking,dir,stride)||sprites.get(key(alias[id]??id,phase,dir==='left'?'left':'right'));
}
