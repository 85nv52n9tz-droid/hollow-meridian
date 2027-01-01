import {makeFormation} from './battle-formation.mjs';
import {awardPartyXP,ensureParty,restoreParty,totalOwned,equipmentStats,useFood as consumeRiverFood,availableFood,resolveTurn,finishBattle,reviveAfterVictory,recoverParty} from './party.mjs';
export {equipmentStats,consumeRiverFood,availableFood};
// Original Act I expansion. No renderer or UI dependencies; immutable authored
// locations, story definitions, encounter rules and inventory catalogue.
const rect=(x,y,w,h,kind,extra={})=>({x,y,w,h,kind,...extra});
const npc=(id,x,y,palette,name,patrol=[])=>({id,x,y,palette,name,patrol});
const portal=(id,x,y,to,tx,ty,label)=>({id,x,y,to,tx,ty,label});
const inspect=(id,x,y,label)=>({id,x,y,label});
const shell=(w,h,top=null,bottom=null,kind='wall')=>[
 ...(top!==null?[rect(0,0,top,1,kind),rect(top+1,0,w-top-1,1,kind)]:[rect(0,0,w,1,kind)]),
 rect(0,0,1,h,kind),rect(w-1,0,1,h,kind),
 ...(bottom!==null?[rect(0,h-1,bottom,1,kind),rect(bottom+1,h-1,w-bottom-1,1,kind)]:[rect(0,h-1,w,1,kind)])
];
export const RIVER_PALETTES={
 elen:{skin:'#b8836b',skinHi:'#e4bc9a',hair:'#4f4139',hairHi:'#88715a',coat:'#467e80',hi:'#81b6ae',shadow:'#2e5357',trim:'#d8c48b'},
 renn:{skin:'#c09367',skinHi:'#edd1a7',hair:'#58452c',hairHi:'#b59664',coat:'#aa7957',hi:'#d7ad7c',shadow:'#76503e',trim:'#efe0b9'},
 sera:{skin:'#ba9587',skinHi:'#efd2bb',hair:'#674d63',hairHi:'#aa8499',coat:'#796a91',hi:'#b7afd0',shadow:'#4b4968',trim:'#dec7a1'},
 bram:{skin:'#b1876d',skinHi:'#e6bca0',hair:'#463e40',hairHi:'#8c8280',coat:'#7c6b49',hi:'#c8a773',shadow:'#554f42',trim:'#e2c19a'},
 taran:{skin:'#b1825f',skinHi:'#e3b998',hair:'#4b4335',hairHi:'#948366',coat:'#48767b',hi:'#85b4b8',shadow:'#314f57',trim:'#dcb27a'}
};
export const RIVER_MAPS={
 floodVillage:{name:'Riverlands · Brackenford',short:'Brackenford',w:38,h:27,theme:'town',region:'riverlands',
  walls:shell(38,27,null,null,'hedge'),
  objects:[
   rect(3,2,10,7,'house',{variant:'bakery',name:'RENN’S SUPPLY',portalId:'bakery',doorX:8}),
   rect(24,2,10,7,'house',{variant:'archive',name:'PUMP HOUSE',portalId:'archive',doorX:28}),
   rect(2,18,9,6,'house',{variant:'inn',name:'FERRY COTTAGES',doorX:6}),
   rect(28,18,7,6,'house',{variant:'inn',name:'FLOOD COTTAGES',doorX:31}),
   rect(15,10,3,3,'fountain'),rect(2,10,3,2,'stall',{variant:'green'}),
   rect(20,12,3,2,'stall',{variant:'red'}),rect(15,3,3,2,'trees'),rect(20,3,2,2,'trees'),
   rect(2,14,3,2,'flowers'),rect(7,16,3,1,'flowers'),rect(31,11,4,1,'flowers'),
   rect(12,20,5,3,'garden'),rect(21,20,5,3,'garden'),rect(34,3,2,3,'trees'),
   rect(34,17,2,1,'trees'),rect(13,11,1,1,'lamp'),rect(19,17,1,1,'lamp'),
   rect(36,14,1,1,'sign'),rect(2,12,1,1,'sign'),rect(25,11,1,1,'lamp'),rect(11,12,2,1,'bench')
  ],
  npcs:[npc('elen',17,17,'elen','Elen'),npc('sera',13,15,'sera','Sera'),npc('nim',20,15,'lark','Nim',[[20,15],[21,15]]),npc('rennStreet',10,11,'renn','Renn')],
  portals:[portal('ferryHome',1,12,'trail',20,13,'Meridian ferry'),portal('bakery',8,9,'riverShop',5,8,'Renn’s Supply'),portal('archive',28,9,'pumpHouse',8,11,'Pump House'),portal('cottage',6,24,'ferryCottage',8,11,'Ferry Cottages · Rest'),portal('marsh',36,13,'reedMarsh',9,2,'Reed Marsh')],
  inspect:[inspect('villageNotice',2,12,'Flood notice'),inspect('marshSign',36,14,'Reed Marsh sign'),inspect('allotment',14,20,'Brackenford allotment')]
 },
 ferryCottage:{name:'Brackenford · Ferry Cottages',short:'Ferry Cottages',w:17,h:13,theme:'inn',region:'riverlands',walls:shell(17,13,null,8),
  objects:[rect(2,2,2,3,'bed'),rect(6,2,2,3,'bed'),rect(10,2,2,3,'bed'),rect(13,2,2,2,'shelf'),rect(3,7,3,2,'table'),rect(2,8,1,1,'stool'),rect(6,8,1,1,'stool'),rect(8,6,5,4,'rug',{passable:true}),rect(15,5,1,2,'fireplace'),rect(2,10,1,1,'plant'),rect(1,1,1,1,'window')],
  npcs:[],portals:[portal('exitCottage',8,12,'floodVillage',6,25,'Village')],inspect:[inspect('brackenRest',3,3,'Rest at Ferry Cottages')]},
 riverShop:{name:'Brackenford · Renn’s Supply',short:'Renn’s Supply',w:13,h:10,theme:'bakery',region:'riverlands',walls:shell(13,10,null,5),
  objects:[rect(2,1,3,2,'shelf'),rect(7,1,4,2,'shelf'),rect(6,3,5,1,'counter'),rect(2,6,2,1,'barrel'),rect(9,6,2,1,'table'),rect(1,7,1,1,'plant'),rect(5,5,2,3,'rug',{passable:true})],
  npcs:[npc('renn',8,4,'renn','Renn')],portals:[portal('exit',5,9,'floodVillage',8,10,'Street')],inspect:[]},
 reedMarsh:{name:'Riverlands · Reed Marsh',short:'Reed Marsh',w:32,h:20,theme:'trail',region:'riverlands',
  walls:[...shell(32,20,9,null,'hedge'),rect(1,6,7,3,'water'),rect(11,6,20,3,'water')],
  objects:[rect(2,2,4,3,'trees'),rect(14,2,4,3,'trees'),rect(23,2,5,3,'trees'),rect(13,10,2,2,'trees'),rect(3,12,5,4,'trees'),rect(27,12,3,4,'trees'),
   rect(24,12,4,4,'house',{variant:'archive',name:'FERRY WRECK',portalId:'wreckDecoration',doorX:25}),
   rect(22,15,1,1,'slate'),rect(16,12,1,1,'barrel'),rect(8,9,1,1,'lamp'),rect(11,9,1,1,'lamp'),
   rect(15,16,4,2,'flowers'),rect(19,10,2,1,'flowers'),rect(10,16,3,1,'flowers'),rect(29,9,2,1,'flowers')],
  npcs:[npc('marshScout',12,10,'oren','Dara')],portals:[portal('return',9,1,'floodVillage',35,13,'Brackenford')],inspect:[inspect('crank',22,15,'Old floodgate crank'),inspect('satchel',16,12,'Waterlogged satchel')]
 },
 pumpHouse:{name:'Brackenford · Pump House',short:'Pump House',w:17,h:13,theme:'archive',region:'riverlands',walls:shell(17,13,8,8),
  objects:[rect(2,2,2,3,'barrel'),rect(12,2,3,2,'shelf'),rect(5,3,2,2,'globe'),rect(10,4,4,1,'counter'),rect(2,7,3,2,'desk'),rect(13,8,2,2,'barrel'),
   rect(7,7,3,3,'rug',{passable:true}),rect(1,9,1,1,'plant'),rect(9,1,1,1,'slate')],
  npcs:[npc('bram',11,5,'bram','Bram')],portals:[portal('intoWorks',8,1,'sluiceWorks',10,14,'Upper Underworks'),portal('exit',8,12,'floodVillage',28,10,'Street')],
  inspect:[inspect('pumpPlans',3,7,'Pump schematic')]},
 sluiceWorks:{name:'Underworks · Pressure Gallery',short:'Pressure Gallery',w:21,h:16,theme:'archive',region:'underworks',walls:[
  ...shell(21,16,10,10),
  rect(5,3,1,7,'wall',{height:.72}),rect(15,3,1,7,'wall',{height:.72}),
  rect(6,6,3,1,'wall',{height:.52}),rect(12,6,3,1,'wall',{height:.52}),
  rect(6,11,3,1,'wall',{height:.52}),rect(12,11,3,1,'wall',{height:.52})],
  objects:[rect(4,5,1,1,'globe'),rect(16,5,1,1,'globe'),rect(9,12,1,1,'slate'),
   rect(2,2,2,2,'barrel'),rect(17,2,2,2,'barrel'),rect(2,12,2,2,'barrel'),
   rect(18,12,1,1,'lamp'),rect(10,3,1,1,'lamp'),rect(9,9,3,1,'rug',{passable:true})],
  npcs:[],portals:[portal('descend',10,1,'sluiceCore',11,14,'Lower Sluice Chamber'),portal('returnPump',10,15,'pumpHouse',8,2,'Pump House')],
  inspect:[inspect('pressureGauge',9,12,'Pressure gauge'),inspect('westValve',4,5,'West valve'),inspect('eastValve',16,5,'East valve')]
 },
 sluiceCore:{name:'Underworks · Lower Sluice Chamber',short:'Lower Sluice Chamber',w:23,h:16,theme:'archive',region:'underworks',
  walls:[...shell(23,16,null,11),rect(6,3,1,4,'wall',{height:.65}),rect(16,3,1,4,'wall',{height:.65}),rect(6,9,1,3,'wall',{height:.65}),rect(16,9,1,3,'wall',{height:.65})],
  objects:[rect(10,2,3,2,'fountain'),rect(11,4,1,1,'slate'),rect(3,3,2,2,'barrel'),rect(18,3,2,2,'barrel'),rect(4,9,1,1,'barrel'),
   rect(10,11,3,2,'rug',{passable:true}),rect(8,5,1,1,'lamp'),rect(14,5,1,1,'lamp'),
   rect(2,12,2,1,'bench'),rect(19,12,2,1,'bench')],
  npcs:[],portals:[portal('ascend',11,15,'sluiceWorks',10,2,'Pressure Gallery')],
  inspect:[inspect('floodSeal',11,4,'The river seal'),inspect('oldLocker',4,9,'Discarded locker')]
 }
};
export const RIVER_EQUIPMENT={
 'Ferry knife':{slot:'weapon',desc:'Renn’s short working knife, shaped for the cut-and-thrust of a narrow ferry deck.',stat:'Attack 13',attack:13},
 'Reedguard coat':{slot:'armour',desc:'A layered raincoat reinforced against river hazards.',stat:'Defence +2',defence:2},
 'Reedwoven band':{slot:'accessory',desc:'Sera’s woven keepsake. Strengthens Iona’s Lantern Ward.',stat:'Ward damage +2 · Defence +1',ward:2,defence:1},
 'Riverwarden blade':{slot:'weapon',desc:'A recovered ceremonial blade once carried by the sluice wardens.',stat:'Attack 15',attack:15}
};
export const RIVER_ITEM_META={
 'Ferry knife':{category:'Gear',rarity:'Common',icon:'sword',desc:RIVER_EQUIPMENT['Ferry knife'].desc},
 'Reedguard coat':{category:'Gear',rarity:'Uncommon',icon:'coat',desc:RIVER_EQUIPMENT['Reedguard coat'].desc},
 'Reedwoven band':{category:'Gear',rarity:'Uncommon',icon:'charm',desc:RIVER_EQUIPMENT['Reedwoven band'].desc},
 'Riverwarden blade':{category:'Gear',rarity:'Rare',icon:'sword',desc:RIVER_EQUIPMENT['Riverwarden blade'].desc},
 'River tonic':{category:'Food',rarity:'Common',icon:'bun',heal:14,stat:'Restores 14 HP',desc:'A restorative blend prepared by Renn.'},
 'Floodgate crank':{category:'Keys',rarity:'Story',icon:'charm',desc:'The pump’s missing crank, recovered from the ferry wreck.'},
 'Waterlogged letter':{category:'Keys',rarity:'Story',icon:'note',desc:'A damaged letter bearing a familiar red seal.'},
 'Sluice seal':{category:'Keys',rarity:'Story',icon:'compass',desc:'The ancient regulator of Brackenford’s floodgate.'},
 'Brackenford chart':{category:'Keys',rarity:'Story',icon:'map',desc:'A chart of the rural ferry routes, authorised by Elen.'},
 'Silt crystal':{category:'Materials',rarity:'Uncommon',icon:'glass',desc:'Mineral glass left behind by a Siltbound Watcher.'}
};
export const RIVER_BATTLES={
 reed:{id:'reed',name:'Reed Husk',hp:30,power:6,charge:10,coins:10,xp:7,loot:['River glass'],intro:'A Reed Husk rises between the reeds, carrying the echo of a human voice.',intent:'The Husk raises a ragged arm.'},
 watcher:{id:'watcher',name:'Siltbound Watcher',hp:56,power:8,charge:14,coins:18,xp:13,loot:['Sluice seal','Silt crystal','Riverwarden blade'],intro:'The Watcher wakes as you approach the dark sluice seal.',intent:'The Watcher shakes silt from its armour.'}
};
const blank=()=>({stage:0,arrived:false,crank:false,reedDefeated:false,watcherDefeated:false,gaugeRead:false,valve:0,sealChoice:null,letterFound:false,letterReturned:false,lockerTaken:false,restUsed:false,bought:{},completed:false,reedSteps:0,watcherSteps:0});
export const ensureRiver=s=>s.story.river||(s.story.river=blank());
export const riverView=s=>s.story.river||blank();
export function riverValid(s){let r=s.story.river;if(!r)return true;return Number.isInteger(r.stage)&&r.stage>=0&&r.stage<=8&&Number.isInteger(r.valve)&&r.valve>=0&&r.valve<=2&&(!r.sealChoice||['homes','bridge'].includes(r.sealChoice));}
const give=(s,id,n=1)=>{s.inventory[id]=(s.inventory[id]||0)+n;};
const once=(s,id)=>{if(!s.inventory[id])s.inventory[id]=1;};
const begin=(s,id)=>{s.dialog={id,line:0};s.event='Conversation';return true;};
const stepTo=(r,n)=>{r.stage=Math.max(r.stage,n);};
const objective=[
 {title:'A road across the river',text:'Board the ferry at North Causeway',where:'North Causeway'},
 {title:'Brackenford in the rain',text:'Speak to Elen near the village square',where:'Brackenford'},
 {title:'The missing crank',text:'Find the floodgate crank at the wreck in Reed Marsh',where:'Reed Marsh'},
 {title:'Keeping the pumps alive',text:'Take the crank to Bram in the Pump House',where:'Pump House'},
 {title:'A gallery of pressure',text:'Read the gauge and open the two valves in order',where:'Pressure Gallery'},
 {title:'Beneath the sluice',text:'Descend and defeat the Siltbound Watcher',where:'Lower Sluice Chamber'},
 {title:'Where should the water go?',text:'Examine the river seal and choose a spillway',where:'Lower Sluice Chamber'},
 {title:'A village remembered',text:'Return to Elen and tell her your decision',where:'Brackenford'},
 {title:'Chapter I complete',text:'Chapter II is now available. Follow the Salt Road departure southeast.',where:'Riverlands'}
];
export function riverObjective(s){return objective[Math.min(8,riverView(s).stage)];}
export function chapterInfo(s){const r=riverView(s);return {index:r.arrived?1:0,title:r.arrived?'CHAPTER I · A RIVER WITHOUT NAMES':'PROLOGUE · THE MISSING NAME',region:r.arrived?'Riverlands':'Meridian',stage:r.stage,completed:r.completed};}
export const RIVER_DIALOGS={
 marshLocked:{speaker:'Taran',portrait:'taran',lines:['Elen is waiting in the village square. Let us hear what she needs before we cross the reeds.']},
 ferryLocked:{speaker:'Cael',portrait:'cael',lines:['I should speak to Taran at the causeway before I board the ferry.']},
 ferrySign:{speaker:'Ferry marker',portrait:null,lines:['Brackenford ferry • Lantern crossing. Ring once for passage.']},
 floodArrival:{speaker:'Taran',portrait:'taran',lines:['Brackenford used to be the safest place on the river. That flood line was made last night, not last winter.','The village keeper Elen is in the square. She keeps the names of all the families who travel here. If Mira passed through, Elen will know.']},
 elenFirst:{speaker:'Elen',portrait:'elen',lines:['Iona? You came at the right time. The night bell sent the river straight through our cottages.','The pump house stopped. Our ferryman’s crank was lost when the old ferry broke in the reeds. Bram can repair the pump, but not without that crank.','Mira? I remember a girl with a compass. She left our dock before sunrise. I have the ferry chart, but I can’t let anyone sail until the village is safe.','Taran: These are my people. I left them when the Council called in their debts. I won’t leave them now. Cael, I’ll travel with you if we help them first.'],end:'elenFirst'},
 elenRepeat:{speaker:'Elen',portrait:'elen',lines:['The ferry wreck is east of the village, past the wooden bridge in Reed Marsh. Find the crank and take it to Bram.']},
 elenRest:{speaker:'Elen',portrait:'elen',lines:['You’ve been fighting in the reeds. Sit by the fire a moment and drink something warm. You’ll need your strength below.'],end:'elenRest'},
 elenAwait:{speaker:'Elen',portrait:'elen',lines:['Bram will show you the Underworks. Please don’t let another family disappear from these shores.']},
 elenComplete:{speaker:'Elen',portrait:'elen',lines:['The water is falling. The bell has not rung again, and the children can sleep upstairs instead of on the roofs.','Mira asked me to put this chart aside for you. It shows the rural ferries beyond Brackenford and a stop called Salt Mill. She never told me why she was going there.','Taran: I’ll guide you there. We might not save everyone, Cael, but we can stop pretending we never knew their names.'],end:'elenComplete'},
 elenBridge:{speaker:'Elen',portrait:'elen',lines:['The old bridge survived your choice, and the ferry route can carry supplies. I’ve moved the lowest cottages’ families to the school until the river falls.','Mira asked me to keep this chart for you. It shows the route inland through Salt Mill. Taran can guide you there.'],end:'elenComplete'},
 elenDone:{speaker:'Elen',portrait:'elen',lines:['The ferry chart is yours. Brackenford will remember your help, even if the rest of the world forgets.']},
 nim:{speaker:'Nim',portrait:'lark',lines:['The fountain used to be a well, you know. Elen says there’s another village down below it, with a bell nobody can hear.']},
 rennStreet:{speaker:'Renn',portrait:'renn',lines:['My supply house is beside the western lane. Tonic, working knives, raincoats. You might need something stronger than a surveyor’s coat in the marsh.']},
 rennShop:{speaker:'Renn',portrait:'renn',lines:['Some wild creatures carry unusual gear. Keep an eye out. Choose a supply below; equip weapons from your bag and use tonics to restore health.'],options:[{id:'knife',label:'Ferry knife · weapon, Attack 13 · 14 crowns'},{id:'coat',label:'Reedguard coat · armour, Defence +2 · 12 crowns'},{id:'tonic',label:'River tonic · restores 14 HP to one member · 6 crowns'},{id:'leave',label:'Nothing for now'}],end:'shop'},
 shopNoFunds:{speaker:'Renn',portrait:'renn',lines:['Sorry. I can’t give that away. Make sure you have enough crowns before you choose it.']},
 shopDuplicate:{speaker:'Renn',portrait:'renn',lines:['You already bought that piece of gear. Keep it safe.']},
 seraAsk:{speaker:'Sera',portrait:'sera',lines:['Have you been out to the marsh? An old porter dropped my father’s satchel near the wreck.','There was a letter inside it. I remember writing the letter, but I don’t remember his face. If you find it, please bring it back.'],end:'seraAsk'},
 seraWaiting:{speaker:'Sera',portrait:'sera',lines:['The satchel has a red tie. Somewhere near the marsh bridge, on the eastern bank.']},
 seraThanks:{speaker:'Sera',portrait:'sera',lines:['That red seal… I tied it myself. His name was Halden. I remember it now. Only the name, but it’s a start.','Take this reedwoven band. He made it from the fibres at the edge of the water. Iona can bind a charm through its knot.'],end:'seraThanks'},
 seraDone:{speaker:'Sera',portrait:'sera',lines:['I wrote Halden’s name on the back of my door. I’m not going to lose it again.']},
 villageNotice:{speaker:'Flood notice',portrait:null,lines:['Ferry loading suspended while the pump house is out of service. West causeway unsafe; avoid deep water.']},
 marshSign:{speaker:'Road marker',portrait:null,lines:['Reed Marsh · floodgate wreck. Travellers should keep to the plank bridge.']},
 marshScout:{speaker:'Dara',portrait:'oren',lines:['Something rises in the reeds at night. It says the names of children who disappeared from Brackenford. I don’t know whether it wants help or to hurt us.','The crank glints near the wreck to the east. Stay on dry land.']},
 crankGuarded:{speaker:'Iona',portrait:'iona',lines:['The reeds are moving. Something is protecting the wreck. Ready your lantern.'],end:'crankBattle'},
 crankFound:{speaker:'Cael',portrait:'cael',lines:['A bronze crank, still caught beneath the broken ferry’s crossbeam. The maker’s notch matches the schematic Taran described.','Bram should be able to repair the sluice lock with this.'],end:'crank'},
 crankRepeat:{speaker:'Cael',portrait:'cael',lines:['The crank came from this wreck. It is time to fix the pump.']},
 satchelFound:{speaker:'Cael',portrait:'cael',lines:['A waterlogged satchel, red-tied. Inside, a letter to someone named Halden. Sera may recognise it.'],end:'satchel'},
 satchelRepeat:{speaker:'Cael',portrait:'cael',lines:['The satchel was here. I have already recovered its letter.']},
 bramEarly:{speaker:'Bram',portrait:'bram',lines:['The crank is missing. Elen knows how the ferry broke. Without that part I can’t open the Underworks.']},
 bramFirst:{speaker:'Bram',portrait:'bram',lines:['You found the crank! The pump responds; listen to that gear.','The lower chamber is under pressure, though. Go up the gallery first. Read the gauge beside the stairs before touching either valve.','Something has been knocking from the other side of the sluice seal. I’ve never heard stone make a sound like that.'],end:'bram'},
 bramRepeat:{speaker:'Bram',portrait:'bram',lines:['Read the pressure gauge, open the western relief valve, then the eastern regulator. Only then will the lower stairs be safe.']},
 pumpPlans:{speaker:'Cael',portrait:'cael',lines:['The old plan marks eight regulator stations. Brackenford’s name is printed in a script older than Meridian. The ninth station has been scratched away.']},
 worksLocked:{speaker:'Bram',portrait:'bram',lines:['Don’t enter the Underworks yet. Bring me the crank so I can open the safety lock.']},
 stairsLocked:{speaker:'Iona',portrait:'iona',lines:['The stair is flooded. Open both pressure valves in the correct order before we go lower.']},
 gaugeNeeded:{speaker:'Iona',portrait:'iona',lines:['Read the pressure gauge near the entrance before touching the valves.']},
 gauge:{speaker:'Cael',portrait:'cael',lines:['The gauge needle points west. A stamped line reads: WEST RELIEF FIRST — EAST REGULATOR SECOND.','The east valve would force the pressure back up if we open it first.'],end:'gauge'},
 westValve:{speaker:'Cael',portrait:'cael',lines:['The western relief valve turns. Water rushes into the overflow channel. The gauge begins to fall.'],end:'west'},
 westRepeat:{speaker:'Iona',portrait:'iona',lines:['The western relief is already open. Now turn the east regulator.']},
 eastEarly:{speaker:'Iona',portrait:'iona',lines:['Pressure leaps. We stop before the regulator bursts. The gauge shows the western relief must be first.'],end:'eastEarly'},
 eastValve:{speaker:'Cael',portrait:'cael',lines:['The eastern regulator falls into alignment. A latch lifts and the lower stair drains. We can descend now.'],end:'east'},
 valvesDone:{speaker:'Cael',portrait:'cael',lines:['Both valves are aligned. The lower chamber should be drained.']},
 coreArrival:{speaker:'Taran',portrait:'taran',lines:['I have ferried people past this place for thirty years, and never seen what was under it.','The water is quiet. Too quiet. Keep your guard ready.']},
 sealGuarded:{speaker:'Iona',portrait:'iona',lines:['The seal has a guardian. It is gathering silt around itself. We need to overcome the Watcher.'],end:'sealBattle'},
 sealChoice:{speaker:'Taran',portrait:'taran',lines:['The guardian is down. The seal remembers the names of the people who built the sluice. Some are names I have forgotten.','The chart says we can send the overflow east, away from the lowest cottages, but the old bridge may wash out. Or we can preserve the bridge for supplies, while Elen evacuates the cottages. We cannot keep both dry tonight.'],options:[{id:'homes',label:'Divert the water away from the homes'},{id:'bridge',label:'Preserve the bridge and ferry supply route'}],end:'seal'},
 sealHomes:{speaker:'Cael',portrait:'cael',lines:['The east spillway is open. The lowest cottages will stay dry. The old bridge is taking the current.']},
 sealBridge:{speaker:'Cael',portrait:'cael',lines:['The west route is holding. Supplies can still cross, but Elen must move the families in the lower cottages to higher ground.']},
 locker:{speaker:'Cael',portrait:'cael',lines:['Inside the old locker is a sealed river tonic. The label is still intact.'],end:'locker'},
 lockerRepeat:{speaker:'Cael',portrait:'cael',lines:['The locker is empty.']}
};
function startBattle(s,id){
 const d=RIVER_BATTLES[id];s.battle={region:'riverlands',enemyId:id,name:d.name,hp:d.hp,maxHp:d.hp,guard:false,turn:0,charging:false,intent:d.intent,log:d.intro};makeFormation(s,d);s.event='Encounter!';return true;
}
export function riverInteraction(s,id){
 const r=riverView(s);
 if(id==='elen'){if(r.stage===7)return begin(s,r.sealChoice==='bridge'?'elenBridge':'elenComplete');if(r.stage>=8)return begin(s,'elenDone');if(r.stage<=1)return begin(s,'elenFirst');if(r.reedDefeated&&!r.restUsed&&s.hero.hp<s.hero.maxHp)return begin(s,'elenRest');return begin(s,r.stage<4?'elenRepeat':'elenAwait');}
 if(id==='renn')return begin(s,'rennShop');
 if(id==='sera'){if(r.letterReturned)return begin(s,'seraDone');if(r.letterFound)return begin(s,'seraThanks');return begin(s,r.seraAsked?'seraWaiting':'seraAsk');}
 if(id==='crank'){if(r.crank)return begin(s,'crankRepeat');if(!r.reedDefeated)return begin(s,'crankGuarded');return begin(s,'crankFound');}
 if(id==='satchel')return begin(s,r.letterFound?'satchelRepeat':'satchelFound');
 if(id==='bram'){if(r.stage<3)return begin(s,'bramEarly');return begin(s,r.stage===3?'bramFirst':'bramRepeat');}
 if(id==='pressureGauge')return begin(s,'gauge');
 if(id==='westValve')return begin(s,!r.gaugeRead?'gaugeNeeded':r.valve===2?'valvesDone':r.valve===1?'westRepeat':'westValve');
 if(id==='eastValve')return begin(s,!r.gaugeRead?'gaugeNeeded':r.valve===2?'valvesDone':r.valve===1?'eastValve':'eastEarly');
 if(id==='floodSeal')return begin(s,r.sealChoice?(r.sealChoice==='homes'?'sealHomes':'sealBridge'):r.watcherDefeated?'sealChoice':'sealGuarded');
 if(id==='oldLocker')return begin(s,r.lockerTaken?'lockerRepeat':'locker');
 if(['ferrySign','villageNotice','marshSign','marshScout','rennStreet','nim','pumpPlans'].includes(id))return begin(s,id);
 return null;
}
export function riverPortalGuard(s,p){
 const r=riverView(s);
 if(p.id==='riverFerry'&&!(s.story.step>=6&&s.story.arrived))return begin(s,'ferryLocked');
 if(p.id==='marsh'&&r.stage<2)return begin(s,'marshLocked');
 if(p.id==='intoWorks'&&r.stage<4)return begin(s,'worksLocked');
 if(p.id==='descend'&&r.stage<5)return begin(s,'stairsLocked');
 return null;
}
export function riverAfterVisit(s,from,p){
 if(s.map==='floodVillage'&&!riverView(s).arrived&&s.story.step>=6){let r=ensureRiver(s);r.arrived=true;stepTo(r,1);return begin(s,'floodArrival');}
 if(s.map==='sluiceCore'&&riverView(s).stage===5&&!riverView(s).coreVisited){let r=ensureRiver(s);r.coreVisited=true;return begin(s,'coreArrival');}
 return false;
}
export function riverAfterMove(s){
 const r=riverView(s);
 if(s.map==='reedMarsh'&&r.stage>=2&&r.stage<=3&&s.hero.y>=9&&!r.reedDefeated){let r=ensureRiver(s);r.reedSteps++;if(r.reedSteps>=3||((s.hero.x*7+s.hero.y*3+r.reedSteps)%5===0))return startBattle(s,'reed');}
 if(s.map==='sluiceCore'&&r.stage===5&&!r.watcherDefeated&&s.hero.y<=8){let r=ensureRiver(s);r.watcherSteps++;if(r.watcherSteps>=1)return startBattle(s,'watcher');}
 return false;
}
export function riverFinishDialogue(s,d,choice,id){
 if(!RIVER_DIALOGS[id]||!d.end)return false;
 const r=ensureRiver(s),h=s.hero;
 switch(d.end){
  case 'elenFirst':stepTo(r,2);if(!s.party.includes('Taran'))s.party.push('Taran');ensureParty(s);restoreParty(s);s.event='Taran joined your party. Elen has given you a warm meal.';return true;
  case 'elenRest':if(!r.restUsed){r.restUsed=true;restoreParty(s);s.event='Rested by Elen’s fire.';}return true;
  case 'seraAsk':r.seraAsked=true;s.event='Optional quest: bring Sera the letter.';return true;
  case 'seraThanks':if(!r.letterReturned){r.letterReturned=true;delete s.inventory['Waterlogged letter'];give(s,'Reedwoven band');h.gold+=4;awardXP(s,3);s.event='Optional quest complete · Reedwoven band, 4 crowns, 3 XP';}return true;
  case 'shop':{
   const items={knife:['Ferry knife',14],coat:['Reedguard coat',12],tonic:['River tonic',6]};if(choice==='leave'){s.event='Left Renn’s Supply.';return true;}const item=items[choice];if(!item)return true;
   let [name,cost]=item;if(choice!=='tonic'&&totalOwned(s,name))return begin(s,'shopDuplicate');
   if(h.gold<cost)return begin(s,'shopNoFunds');h.gold-=cost;give(s,name);r.bought[name]=(r.bought[name]||0)+1;s.event='Bought '+name+' for '+cost+' crowns.';return true;
  }
  case 'crankBattle':if(r.stage>=2&&!r.reedDefeated)return startBattle(s,'reed');return true;
  case 'crank':if(r.reedDefeated&&!r.crank){r.crank=true;once(s,'Floodgate crank');stepTo(r,3);s.event='Recovered the floodgate crank.';}return true;
  case 'satchel':if(!r.letterFound){r.letterFound=true;once(s,'Waterlogged letter');s.event='Recovered Sera’s letter.';}return true;
  case 'bram':if(r.crank){stepTo(r,4);h.hp=Math.max(h.hp,Math.ceil(h.maxHp*.75));s.event='The lower safety lock is open. Bram restored some of your HP.';}return true;
  case 'gauge':r.gaugeRead=true;s.event='Gauge read · west first, east second.';return true;
  case 'west':if(r.stage>=4&&r.valve===0){r.valve=1;s.event='West relief opened · turn the east regulator.';}return true;
  case 'eastEarly':if(r.valve!==2)r.valve=0;s.event='Regulator reset safely. Read the gauge.';return true;
  case 'east':if(r.stage>=4&&r.valve===1){r.valve=2;stepTo(r,5);s.event='Valves aligned. Lower stair unlocked.';}return true;
  case 'sealBattle':if(r.stage>=5&&!r.watcherDefeated)return startBattle(s,'watcher');return true;
  case 'seal':if(r.watcherDefeated&&['homes','bridge'].includes(choice)&&!r.sealChoice){r.sealChoice=choice;stepTo(r,7);s.event=choice==='homes'?'Opened the east spillway.':'Preserved the west supply bridge.';}return true;
  case 'locker':if(!r.lockerTaken){r.lockerTaken=true;give(s,'River tonic');s.event='Recovered a river tonic.';}return true;
  case 'elenComplete':if(r.stage===7&&!r.completed){r.completed=true;stepTo(r,8);once(s,'Brackenford chart');awardXP(s,6);h.gold+=8;s.event='Chapter I complete · Brackenford chart, 8 crowns, 6 XP.';}return true;
  default:return false;
 }
}
export function awardXP(s,n,battle=null){return awardPartyXP(s,n,battle);}
export function riverBattleAction(s,action,item=null,actor=null,target=null,expectedTurn=null){
 const b=s.battle;if(!b||b.region!=='riverlands'||!RIVER_BATTLES[b.enemyId])return false;
 const r=ensureRiver(s),h=s.hero,d=RIVER_BATTLES[b.enemyId];
 const result=resolveTurn(s,action,item,actor,target,d,expectedTurn);if(!result)return false;if(result==='continue')return true;
 finishBattle(s,result);
 if(result==='victory'){
  reviveAfterVictory(s);let key=b.enemyId==='reed'?'reedDefeated':'watcherDefeated';
  if(!r[key]){r[key]=true;h.gold+=d.coins;awardXP(s,d.xp,b);for(let id of d.loot)give(s,id);if(b.enemyId==='watcher')stepTo(r,6);}
  s.event='Victory! '+d.coins+' crowns · '+d.xp+' XP · '+d.loot.join(', ')+'.';return true;
 }
 if(result==='defeat')recoverParty(s);else reviveAfterVictory(s);
 s.hero.x=b.enemyId==='reed'?9:11;s.hero.y=b.enemyId==='reed'?5:13;r.reedSteps=0;r.watcherSteps=0;
 if(result==='defeat'){s.hero.hp=Math.min(h.maxHp,20);s.event='The party retreated to safety. Re-equip, heal or retry.';}else s.event='Retreated safely. The encounter can be attempted again.';
 return true;
}
