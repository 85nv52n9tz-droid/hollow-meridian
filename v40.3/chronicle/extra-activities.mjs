import {fresh} from './world.mjs';
import {fishingView,fishingAction,fishingBand,fishingTick} from './fishing.mjs';
import {FISH_SPOTS} from './fishing-data.mjs';
const ids=['fish-reed','fish-mill','fish-cliff','fish-cliff'];
export function makeMemoryFishing(index=0){const id=ids[index%ids.length],spot=FISH_SPOTS[id],s=fresh();s.story.river={stage:2};s.story['chapter'+spot.tier]={stage:1};s.dialog=null;s.menu='fishing';s.map=spot.map;s.hero.x=spot.x;s.hero.y=spot.y;s.fishingContact=id;s.fishing={...fishingView(s),stage:2,seed:0x9e3779b9+index*77,assist:true};s.inventory['Reed fishing rod']=1;s.inventory['Bank worms']=99;return s;}
export {fishingAction,fishingBand,fishingTick};
