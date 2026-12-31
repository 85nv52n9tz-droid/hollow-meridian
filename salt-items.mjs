import {FUTURE_GEAR,FUTURE_MATERIALS} from './future-economy.mjs';
import {CHAPTER57_GEAR} from './chapter57-items.mjs';
import {CHAPTER34_GEAR} from './chapter34-items.mjs';
// Independent Chapter II item metadata; no starter-kit or story mutation.
export const SALT_MATERIALS={...FUTURE_MATERIALS,
 'Miner’s keepsake':{category:'Materials',rarity:'Uncommon',icon:'charm',desc:'A silver keepsake found in the old mine. Merrit will buy it for seven crowns.'},
 'Iron scrap':{category:'Materials',rarity:'Common',icon:'glass',desc:'Salvaged iron for the Salt Mill forge.'},
 'Quartz shard':{category:'Materials',rarity:'Uncommon',icon:'glass',desc:'Clear quartz that focuses lantern light.'}
};
export const SALT_GEAR={...FUTURE_GEAR,
 ...CHAPTER34_GEAR,...CHAPTER57_GEAR,
 'Saltforged blade':{wearer:'cael',slot:'weapon',attack:17,stat:'Attack 17',rarity:'Rare',desc:'A Riverwarden blade reforged with mountain iron.'},
 'Quartz lantern staff':{wearer:'iona',slot:'weapon',attack:9,ward:4,stat:'Attack 9 · Ward +4',rarity:'Rare',desc:'A lantern staff fitted with a clear quartz lens.'},
 'Ridgewalker boots':{slot:'boots',attack:1,defence:1,stat:'Attack +1 · Defence +1',rarity:'Uncommon',desc:'Reinforced trail boots made for climbs and wet rock.'}
};
