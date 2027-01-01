// Chapter III – The Greenward Crossing: authored, persistent, connected adventure.
import {awardXP} from './riverlands.mjs';
import {grantLoot,lootLabel} from './loot-routing.mjs';
import {startChapter34Battle} from './chapter34-combat.mjs';
const R=(x,y,w,h,kind='wall',extra={})=>({x,y,w,h,kind,...extra}), road=(x,y,w,h)=>({x,y,w,h}), N=(id,x,y,palette,name,patrol=[])=>({id,x,y,palette,name,patrol}), P=(id,x,y,to,tx,ty,label)=>({id,x,y,to,tx,ty,label}), I=(id,x,y,label)=>({id,x,y,label});
const shell=(w,h,k)=>[R(0,0,w,1,k),R(0,h-1,w,1,k),R(0,1,1,h-2,k),R(w-1,1,1,h-2,k)], F=(x,y,kind='sign')=>R(x,y,1,1,kind), T=(x,y,w,h)=>R(x,y,w,h,'trees'), G=(x,y,w,h)=>R(x,y,w,h,'flowers'), B=(x,y)=>R(x,y,2,1,'bench'), H=(x,y,w,h,name,doorX,variant)=>R(x,y,w,h,'house',{name,doorX,variant});
export const CHAPTER3_MAPS={
 greenway:{name:'Greenward · Ferry meadows',short:'Greenway',w:48,h:34,theme:'trail',region:'asterRoad',tone:[.94,1.19,.92],
 roads:[road(1,28,18,5),road(15,18,5,14),road(18,18,19,4),road(32,6,5,16),road(34,3,13,5),road(6,7,12,3),road(15,7,4,12)],bridges:[{...road(15,23,5,3),axis:'north-south'}],
 walls:[...shell(48,34,'hedge'),R(1,23,14,3,'water'),R(20,23,27,3,'water'),R(5,2,8,4,'hedge'),R(24,3,8,9,'hedge'),R(39,13,7,8,'hedge'),R(24,27,11,5,'hedge')],
 objects:[T(3,12,4,5),T(8,15,3,5),T(23,13,3,3),T(39,7,4,3),T(41,28,5,3),G(5,28,4,2),G(21,19,3,2),G(36,10,3,2),B(22,21),H(13,3,7,3,'Ferry signal shelter',16,'inn'),F(9,28),F(19,18,'lamp'),F(34,10),F(45,6,'lamp'),F(10,9,'barrel'),F(37,22,'ore'),R(20,15,3,2,'meadow',{passable:true})],
 npcs:[N('ferrymanReed',9,30,'bram','Reed the ferryman'),N('greenwardCourier',34,9,'courier','Ferry courier',[[34,9],[35,9],[36,9]]),N('greenwayWalker',22,17,'lark','Wayfarer')],
 portals:[P('greenReturn',1,30,'saltMill',29,25,'Ferry to Salt Mill'),P('greenTown',46,4,'briartown',2,16,'Briarwatch')],inspect:[I('greenwaySign',9,28,'Greenway sign'),I('greenFerrySeal',10,9,'Ferry seal box'),I('greenwayOre',37,22,'Loose river iron')]},
 briartown:{name:'Greenward · Briarwatch',short:'Briarwatch',w:42,h:32,theme:'town',region:'asterTown',tone:[1.04,1.07,.87],
 roads:[road(1,12,40,7),road(16,1,9,30),road(3,9,34,3),road(5,21,32,4),road(25,11,4,19),road(7,12,4,16)],
 walls:[...shell(42,32,'hedge'),R(1,23,4,7,'water'),R(35,24,6,7,'water')],
 objects:[H(3,3,9,6,'Briar Lodge',7,'inn'),H(28,3,9,6,'Orren’s Workshop',32,'bakery'),H(6,24,6,6,'Wool Hall',8,'archive'),H(28,23,7,6,'Waterkeepers’ Archive',31,'archive'),H(11,19,6,5,'Hearth House',13,'inn'),H(24,19,5,4,'Market stores',26,'bakery'),R(19,12,4,3,'fountain'),R(8,12,3,2,'stall',{variant:'green'}),R(31,12,3,2,'stall',{variant:'red'}),R(14,27,6,2,'garden'),R(10,10,5,2,'garden'),G(2,4,1,5),T(39,3,2,5),T(24,3,3,3),T(36,20,4,2),G(12,5,3,2),G(30,20,3,2),B(16,10),B(24,16),F(18,2),F(22,28),F(6,16,'lamp'),F(32,16,'lamp'),F(15,18,'lamp'),F(24,27,'lamp'),F(15,17,'chartDesk'),F(9,22,'barrel'),R(2,20,3,2,'waterwheel')],
 npcs:[N('briarSteward',18,16,'steward','Steward Elspeth'),N('briarArchivist',29,21,'archivekeeper','Archivist Neris'),N('briarWeaver',10,21,'nessa','Weaver Rowan'),N('briarGardener',21,25,'sera','Gardener Fen'),N('briarMarket',34,17,'oren','Market runner',[[34,17],[35,17],[36,17]]),N('briarChild',12,14,'lark','Kit')],
 portals:[P('briarRoad',1,16,'greenway',45,4,'Greenway'),P('briarInn',7,9,'briarlodge',8,11,'Briar Lodge'),P('briarForge',32,9,'briarworkshop',6,11,'Orren’s Workshop'),P('briarFen',22,30,'mossfen',2,29,'Mossfen'),P('briarPasture',20,1,'briarhill',2,28,'Briar Hill')],
 inspect:[I('briarMap',15,17,'Town watershed chart'),I('briarHillSign',18,2,'Hill trail sign'),I('briarFenSign',22,28,'Fen trail sign'),I('briarAllotment',12,11,'Shared allotment · Briarwatch')]},
 briarlodge:{name:'Briarwatch · Briar Lodge',short:'Briar Lodge',w:17,h:14,theme:'inn',region:'asterTown',tone:[1.11,.88,.72],walls:shell(17,14,'wall'),
 objects:[R(2,1,2,3,'bed'),R(5,1,2,3,'bed'),R(9,1,2,3,'bed'),R(13,1,2,2,'shelf'),R(3,7,3,2,'table'),R(2,8,1,1,'stool'),R(7,8,1,1,'stool'),R(8,6,5,4,'rug',{passable:true}),R(15,5,1,2,'fireplace'),R(2,10,1,1,'plant'),F(12,11,'lamp')],
 npcs:[N('briarInnkeeper',9,4,'nessa','Nell')],portals:[P('briarLodgeReturn',8,12,'briartown',7,10,'Briarwatch')],inspect:[I('briarRest',3,3,'Rest at Briar Lodge')]},
 briarworkshop:{name:'Briarwatch · Orren’s Workshop',short:'Orren’s Workshop',w:14,h:14,theme:'archive',region:'asterTown',tone:[1.08,.91,.79],walls:shell(14,14,'wall'),
 objects:[R(2,1,3,2,'shelf'),R(8,1,4,2,'shelf'),R(8,5,4,1,'counter'),R(2,5,3,1,'desk'),R(2,9,2,1,'barrel'),R(10,9,2,1,'barrel'),R(4,7,5,3,'rug',{passable:true}),F(11,4,'lamp'),F(1,11,'plant')],
 npcs:[N('briarSmith',8,4,'merrit','Orren')],portals:[P('briarForgeReturn',6,12,'briartown',32,10,'Briarwatch')],inspect:[I('briarBench',3,5,'Forge bench')]},
 mossfen:{name:'Greenward · Mossfen',short:'Mossfen',w:56,h:34,theme:'trail',region:'asterRoad',tone:[.77,1.12,.92],
 roads:[road(1,27,21,5),road(17,16,5,15),road(18,14,24,5),road(39,4,5,15),road(40,3,15,5),road(3,8,17,4),road(17,8,4,10),road(30,18,5,11)],bridges:[{...road(17,22,5,3),axis:'north-south'}],
 walls:[...shell(56,34,'hedge'),R(1,22,16,3,'water'),R(22,22,33,3,'water'),R(6,3,10,4,'water'),R(25,3,8,8,'water'),R(44,10,10,8,'water'),R(24,26,8,6,'hedge'),R(6,14,7,4,'hedge'),R(38,27,12,4,'hedge')],
 objects:[T(3,7,3,3),T(13,12,3,4),T(37,3,2,3),T(36,11,2,2),T(48,19,5,2),T(35,27,2,3),G(5,28,4,2),G(22,16,3,2),G(30,12,3,2),G(42,26,5,3),F(4,29),F(16,10,'lamp'),F(23,13),F(33,16,'ore'),F(19,21,'hoofprints'),F(37,10,'barrel'),F(42,7,'lamp'),F(46,4),F(26,19,'garden'),F(11,10,'slate'),F(51,8,'slate'),F(48,7,'ore'),R(40,5,2,2,'aqueductArch',{passable:true})],
 npcs:[N('fenWarden',40,14,'steward','Wetland keeper'),N('fenBoatman',18,28,'ada','Boat worker')],
 portals:[P('fenReturn',1,29,'briartown',22,29,'Briarwatch'),P('fenAqueduct',54,4,'aqueduct',2,20,'Old aqueduct')],
 inspect:[I('mossTrack',19,21,'Mossback tracks'),I('mossRescue',37,10,'Trapped Mossback'),I('fenSign',4,29,'Fen trail marker'),I('fenWatermark',23,13,'Old waterline'),I('fenSamples',26,19,'Living water reeds'),I('fenDryReeds',11,10,'Dry bank reeds'),I('fenLowerSluice',51,8,'Sluice direction plate'),I('fenQuartz',48,7,'Quartz chips')]},
 aqueduct:{name:'Greenward · Old aqueduct',short:'Old Aqueduct',w:32,h:23,theme:'archive',region:'asterCave',floor:2,tone:[.88,1.01,1.13],
 walls:[...shell(32,23,'wall'),R(6,1,3,13),R(6,18,3,4),R(13,7,4,14,'water'),R(20,2,3,8),R(20,15,3,7),R(25,12,6,3),R(27,5,4,3)],
 objects:[F(3,12,'lamp'),F(11,16,'lamp'),F(18,5,'lamp'),F(25,4,'lamp'),F(11,4,'ledgerDesk'),F(18,12,'globe'),F(28,18,'barrel'),F(29,9,'ore'),R(10,20,2,1,'rug',{passable:true}),R(10,2,2,1,'stoneGate'),R(23,10,2,2,'aqueductArch',{passable:true})],
 npcs:[N('aquaKeeper',11,20,'oren','Retired waterkeeper')],portals:[P('aquaReturn',1,20,'mossfen',53,4,'Mossfen'),P('aquaDown',30,3,'aqueductVault',2,20,'Watergate vault')],inspect:[I('aquaLedger',11,4,'Keeper’s tally ledger'),I('aquaGate',18,12,'Waterwheel governor'),I('aquaSupplies',28,18,'Abandoned tools')]},
 aqueductVault:{name:'Greenward · Watergate vault',short:'Watergate Vault',w:34,h:24,theme:'archive',region:'asterCave',floor:3,tone:[.95,.85,1.12],
 walls:[...shell(34,24,'wall'),R(6,3,3,15),R(12,7,6,4,'water'),R(12,16,6,5,'water'),R(22,4,2,8),R(22,16,2,7),R(28,10,5,2)],
 objects:[F(3,9,'lamp'),F(10,20,'lamp'),F(19,8,'lamp'),F(26,6,'lamp'),F(31,3,'globe'),F(25,18,'ledgerDesk'),F(30,18,'ore'),R(26,3,2,2,'stalagmite'),R(27,3,2,1,'stoneGate')],
 npcs:[],portals:[P('vaultReturn',1,20,'aqueduct',29,3,'Old Aqueduct')],inspect:[I('vaultWarden',31,3,'Greenward Warden'),I('vaultRegister',25,18,'Watergate register'),I('vaultCache',30,18,'Sealed mineral pocket')]},
 briarhill:{name:'Greenward · Briar Hill',short:'Briar Hill',w:42,h:32,theme:'trail',region:'asterMountain',tone:[1.05,1.14,.84],
 roads:[road(1,26,22,5),road(18,16,5,14),road(18,14,20,4),road(34,5,4,13),road(6,7,16,4),road(18,7,4,10),road(4,20,15,3)],
 walls:[...shell(42,32,'wall'),R(3,3,14,3),R(25,4,7,4),R(3,11,12,4),R(25,21,12,4),R(38,18,3,9),R(5,25,7,1,'hedge')],
 objects:[T(3,16,3,3),T(25,10,3,3),T(37,3,3,3),G(14,25,3,2),G(28,17,3,2),R(7,17,4,2,'garden'),R(7,7,4,2,'garden'),H(5,20,4,3,'Shepherd’s shelter',7,'inn'),F(12,20,'slate'),F(32,11,'slate'),F(18,24),F(26,16,'ore'),B(23,16),F(34,6,'lamp'),R(10,22,5,1,'farmFence'),R(12,17,3,2,'mossbackPen',{passable:true}),R(13,7,5,3,'meadow',{passable:true})],
 npcs:[N('mosskeeper',10,21,'sera','Mossback keeper'),N('hillShepherd',17,23,'bram','Shepherd Hal'),N('hillSurveyor',35,10,'courier','Boundary surveyor')],
 portals:[P('hillReturn',1,28,'briartown',20,2,'Briarwatch')],inspect:[I('mossTrust',12,20,'Quiet grazing clearing'),I('hillBoundary',32,11,'Old common marker'),I('hillSign',18,24,'Grazing trail sign'),I('hillOre',26,16,'Exposed hill ore')]}
};
export const CHAPTER3_PALETTES={
 steward:{skin:'#d8ad79',skinHi:'#f2d09e',hair:'#5d4840',hairHi:'#9a7770',coat:'#426d52',hi:'#8bc18c',shadow:'#294f40',trim:'#d9cd8b'},
 archivekeeper:{skin:'#a16d52',skinHi:'#d5a585',hair:'#694f6b',hairHi:'#a697b9',coat:'#4d627e',hi:'#7c9ab3',shadow:'#31405b',trim:'#f0d794'},
 courier:{skin:'#bc8761',skinHi:'#f2b987',hair:'#513c2d',hairHi:'#947257',coat:'#7f6942',hi:'#b9a15b',shadow:'#51442e',trim:'#86d7bf'}};
const empty=()=>({stage:0,watermark:false,ledger:false,governor:false,warden:false,register:false,choice:null,complete:false});
const get=s=>s.story.chapter3??=empty();export const chapter3View=s=>s.story.chapter3||empty();
export const chapter3Available=s=>s.story.chapter2?.complete===true;
export function chapter3Info(s){const c=chapter3View(s);return {index:3,title:'CHAPTER III · THE GREENWARD CROSSING',region:'Greenward',stage:c.stage,completed:c.complete}}
export function chapter3Valid(s){const c=s.story.chapter3;return !c||Number.isInteger(c.stage)&&c.stage>=0&&c.stage<=7&&(!c.choice||['names','route'].includes(c.choice))}
const stages=[
 ['Across the ferry','Return to Salt Mill and take the ferry departure near the southeast edge.','Salt Mill'],
 ['A traveller unseen','Reach Briarwatch and speak to Steward Elspeth.','Briarwatch'],
 ['The broken waterline','Travel south to Mossfen and inspect the old waterline; take the northeastern aqueduct entrance.','Mossfen'],
 ['Keeper’s tally','Find the keeper’s tally ledger in the western aqueduct branch.','Old Aqueduct'],
 ['A borrowed current','Inspect the waterwheel governor to open the vault route.','Old Aqueduct'],
 ['Voices below the gate','Approach the Greenward Warden in the far vault and recover its register.','Watergate Vault'],
 ['The road remembers','Return to Steward Elspeth in Briarwatch.','Briarwatch'],
 ['Chapter III complete','Chapter III is complete. The highland road is now open. Optional Greenward quests remain available.','Briarwatch']];
export function chapter3Objective(s){const row=stages[chapter3View(s).stage]||stages[0];return {title:row[0],text:row[1],where:row[2]}}
const d=(speaker,portrait,lines,end=null,options=null)=>({speaker,portrait,lines,...(end?{end}:{}),...(options?{options}:{})}),begin=(s,id)=>{s.dialog={id,line:0};s.event='Conversation';return true},accept=[{id:'accept',label:'I can help'},{id:'leave',label:'Not now'}];
export const CHAPTER3_DIALOGS={
 greenLocked:d('Taran','taran',['We should finish the Salt Mill report before taking the northern ferry.']),
 greenArrival:d('Taran','taran',['This ferry belongs to the upland villages. Mira came this way, but she was not on its passenger tally.','A town named Briarwatch keeps the old crossings. Let us ask there; the road lanterns lead northeast.']),
 ferrymanReed:d('Reed','bram',['I remember a young woman who paid with an old survey token instead of crowns. She wanted to know why the water ran backward at dusk.','She walked inland toward Briarwatch.']),
 greenwardCourier:d('Ferry courier','courier',['The route is sound as far as Briarwatch. Stay on the clear timber crossings.']),
 greenwayWalker:d('Wayfarer','lark',['Ferry tokens are handed down. The people here care more about the stories attached to them than their value.']),
 greenwaySign:d('Road sign',null,['Briarwatch northeast · Salt Mill ferry southwest.']),
 greenFerrySeal:d('Cael','cael',['A stamp of three green reeds. Mira’s token bore the same mark.']),
 greenwayOre:d('Cael','cael',['A little usable iron lies among the river stones.'],'greenOre'),
 briarSteward:d('Elspeth','steward',['Mira met me here. She asked why the ferry tally listed people nobody in our town remembered.','I offered her an escort, but she refused. At dusk she left for the old aqueduct. We have closed that route since a waterwheel started running against the river.','Cael, inspect the old waterline in Mossfen. If you find proof the aqueduct is failing, follow the lanterns into its eastern entrance.'],'greenSteward'),
 briarStewardWait:d('Elspeth','steward',['Our water still feeds the homes, fields and ferry. Find the old waterline in Mossfen and see why the aqueduct current changed.']),
 briarStewardFinish:d('Elspeth','steward',['You have brought back what Mira wanted us to keep. The water seal was not simply a machine: someone used it to remove names from the register.','We cannot undo every loss today, but I can protect those who still live here. The highland archive keeps an older set of records. The east road is open.','Take this blade. It belonged to the surveyor who marked that road. Let its next owner decide whose names are remembered.'],'greenComplete'),
 briarStewardDone:d('Elspeth','steward',['Briarwatch owes you its thanks. The east road remains open, and you can always return.']),
 briarArchivist:d('Neris','archivekeeper',['Our earliest flood ledger was water-damaged; some names are barely legible. Could you help me recover one family’s story from two witnesses?'],'archiveAccept',accept),
 archiveWait:d('Neris','archivekeeper',['Reed at the ferry and Weaver Rowan in town knew the missing family. Ask both before coming back.']),
 archiveWeaver:d('Rowan','nessa',['The family wove blue thread into their ferry coats. They shared their wool freely with neighbours, but they left no official register.'],'archiveWeaver'),
 archiveReed:d('Reed','bram',['I remember that family. They came downriver after the flood, with two children and a bundle of blue wool. None of the names in the ledger are right.'],'archiveReed'),
 archiveReturn:d('Neris','archivekeeper',['Two independent memories agree. We can preserve the family’s story without inventing names we cannot verify. The children should be able to read it someday.'],'archiveFinish'),
 archiveDone:d('Neris','archivekeeper',['Their story is safe in our archive. Thank you for listening.']),
 briarWeaver:d('Rowan','nessa',['My wool comes from Briar Hill, but the old boundary markers are puzzling the shepherds.']),
 briarGardener:d('Fen','sera',['The wetland keeps our medicinal reeds alive. The dry bank and wet bank plants look deceptively similar. Would you bring back a careful observation, not handfuls of plants?'],'reedAccept',accept),
 reedWait:d('Fen','sera',['Inspect both the living water reeds and dry bank reeds in Mossfen. I need evidence before choosing a safe harvest.']),
 reedWet:d('Cael','cael',['These reeds have broad, bright green leaves and water beads on the stem. The lower roots are alive.'],'reedWet'),
 reedDry:d('Cael','cael',['The dry bank reeds are brittle and the leaves split at the tips. These will not grow if transplanted.'],'reedDry'),
 reedChoose:d('Fen','sera',['Which reeds should we divide for replanting after checking both banks?'],'reedChoose',[{id:'wet',label:'Living green reeds'},{id:'dry',label:'Brittle dry reeds'}]),
 reedWrong:d('Fen','sera',['Brittle reeds won’t survive. Think about what you saw at the living bank. We can try again.']),
 reedDone:d('Fen','sera',['The replanted reeds will help replenish the wetland. You did not strip its banks, and that matters.']),
 briarMarket:d('Market runner','oren',['Orren’s workshop stands on the northeast corner. Nell keeps beds free at the lodge.']),
 briarChild:d('Kit','lark',['Sometimes the water fountain makes a sound like a bell. Grandmother says that means the springs are awake.']),
 briarMap:d('Watershed chart',null,['Briarwatch · Mossfen south · Briar Hill north · Highland road east.']),
 briarHillSign:d('Hill sign',null,['Briar Hill · common grazing and survey markers.']),
 briarFenSign:d('Fen sign',null,['Mossfen · northeastern path leads to the aqueduct.']),
 fenWarden:d('Wetland keeper','steward',['The flow used to carry leaves east. Now the old aqueduct pulls them inward, even when the gate is open.']),
 fenBoatman:d('Boat worker','ada',['We stopped carrying water by boat when the current changed. The old waterline post can show you how far it shifted.']),
 fenSign:d('Fen sign',null,['Briarwatch west · Aqueduct northeast. Look for the direction plates.']),
 fenWatermark:d('Cael','cael',['The wet line is far above the current water level. Something downstream is taking the flow; the wheel cannot turn this fast on its own.','The aqueduct’s tally ledger should tell us who last changed the governor.'],'greenWatermark'),
 fenWatermarkIdle:d('Cael','cael',['A dark tide mark on the stone. The town steward may know why this matters.']),
 fenLowerSluice:d('Direction plate',null,['Service intake east · Emergency overflow west.']),
 fenSamples:d('Cael','cael',['These reeds are still green, even in the cool water.']),
 fenDryReeds:d('Cael','cael',['The reeds are dry at the tips.']),
 fenQuartz:d('Cael','cael',['Clear quartz has collected beside the old spillway.'],'greenQuartz'),
 aquaKeeper:d('Waterkeeper','oren',['I was told to operate the governor from the tally, but someone scratched out the final line. Mira tried to restore it.','She left an annotation in the ledger. Go north along the dry passage, not across the pool.']),
 aquaLedger:d('Iona','iona',['The tally shows a repeated transfer of water at the ninth bell. But there is no date, no destination and not one name beside the entries.','Here, below the scratches: Mira wrote that the governor should be returned to the emergency overflow before we enter the vault.'],'greenLedger'),
 aquaLedgerIdle:d('Cael','cael',['The keeper’s ledger. We need to understand what changed outside first.']),
 aquaGate:d('Cael','cael',['The old governor is drawing water toward the vault. Which way should we redirect the flow?'],'greenGovernor',[{id:'overflow',label:'Emergency overflow'},{id:'intake',label:'Service intake'}]),
 aquaGateWrong:d('Taran','taran',['The intake would draw more water down. Mira’s annotation points to the emergency overflow. Try again.']),
 aquaGateIdle:d('Cael','cael',['The governor has old markings. We should read the keeper’s tally first.']),
 aquaGateDone:d('Taran','taran',['The current is stable. The vault route is open.']),
 aquaSupplies:d('Cael','cael',['A box of old repair tools. We can salvage the usable pieces.'],'greenTools'),
 vaultLocked:d('Cael','cael',['The vault is still drawing water. Stabilize the governor in the aqueduct first.']),
 vaultWarden:d('Iona','iona',['The register is locked beneath this Warden. Its lamp flickers every time a name is spoken.','Cael, stand with me. This time we are not just chasing a clue. We are protecting the people who live above us.','Watch where its gathering surge is aimed. You can spend your turn moving to an adjacent battle rank, or defend with Guard or Ward. Cover softens ordinary hits but weakens your basic attack.'],'greenBoss',[{id:'fight',label:'Stand against the Warden'},{id:'leave',label:'Return and prepare'}]),
 vaultWardenDone:d('Cael','cael',['The Warden is quiet. Look at the register below the eastern wall.']),
 vaultRegisterIdle:d('Cael','cael',['The Warden still controls the register’s lock.']),
 vaultRegister:d('Cael','cael',['The register contains ferry names struck through, each beside a bearing toward the highland archive. Mira left us a note: do not let the old machines decide who counts.','Iona, should we bring the unaltered names to Elspeth under seal, or copy only the route and preserve these fragile pages here?'],'greenRegister',[{id:'names',label:'Carry names under seal'},{id:'route',label:'Preserve the pages; copy route'}]),
 vaultRegisterDone:d('Cael','cael',['We already have the information. Elspeth should hear it.']),
 vaultCache:d('Cael','cael',['Two chips of quartz remain in the casing.'],'greenVaultCache'),
 hillShepherd:d('Hal','bram',['The old common grazing line is disputed. Weavers claim the stream, farmers claim the whole hill. Could you help work out what the old markers actually say?'],'hillAccept',accept),
 hillWait:d('Hal','bram',['Ask the boundary surveyor on the upper pasture, then compare the old common marker nearby.']),
 hillSurveyor:d('Boundary surveyor','courier',['The marker’s open circle means shared pasture; the line through it protects a public path. Neither the farmers nor the weavers own the whole hillside.'],'hillSurveyor'),
 hillSurveyorIdle:d('Boundary surveyor','courier',['The cairns mark grazing boundaries, not ownership of the people who use them.']),
 hillBoundary:d('Cael','cael',['An open circle crossed by a line. We can explain that the pasture stays shared, and the public trail remains open.'],'hillMarker'),
 hillBoundaryIdle:d('Cael','cael',['The old marker has a circle and a line through it. I should ask someone who understands survey symbols.']),
 hillReturn:d('Hal','bram',['So both sides keep access, and the trail is protected. That is a fair reading of the old agreement.','I will speak to the weavers before the next grazing day. Please take these boots; they are made here on the hill.'],'hillFinish'),
 hillDone:d('Hal','bram',['The weavers agreed to share the pasture. Our animals can graze again without blocking travellers.']),
 hillSign:d('Trail sign',null,['Briarwatch southwest · Common marker in the upper east pasture.']),
 hillOre:d('Cael','cael',['A small lump of iron lies beside the trail.'],'greenHillOre')
};
const opt=(c,k)=>c[k]||{stage:0};
export function chapter3Interaction(s,id){
 const c=chapter3View(s),a=opt(c,'archiveQuest'),r=opt(c,'reedQuest'),h=opt(c,'hillQuest');
 if(id==='briarSteward')return begin(s,c.stage>=7?'briarStewardDone':c.stage===6?'briarStewardFinish':c.stage>=2?'briarStewardWait':'briarSteward');
 if(id==='fenWatermark')return begin(s,c.stage>=2?'fenWatermark':'fenWatermarkIdle');
 if(id==='aquaLedger')return begin(s,c.stage>=3?'aquaLedger':'aquaLedgerIdle');
 if(id==='aquaGate')return begin(s,c.governor?'aquaGateDone':c.stage>=4?'aquaGate':'aquaGateIdle');
 if(id==='vaultWarden')return begin(s,c.warden?'vaultWardenDone':'vaultWarden');
 if(id==='vaultRegister')return begin(s,c.register?'vaultRegisterDone':c.warden?'vaultRegister':'vaultRegisterIdle');
 if(id==='briarArchivist')return begin(s,a.stage===3?'archiveDone':a.stage===2?'archiveReturn':a.stage===1?'archiveWait':'briarArchivist');
 if(id==='ferrymanReed'&&a.stage===1&&!a.reed)return begin(s,'archiveReed');
 if(id==='briarWeaver'&&a.stage===1&&!a.weaver)return begin(s,'archiveWeaver');
 if(id==='briarGardener')return begin(s,r.stage===3?'reedDone':r.stage===2?'reedChoose':r.stage===1?'reedWait':'briarGardener');
 if(id==='fenSamples'&&r.stage===1&&!r.wet)return begin(s,'reedWet');
 if(id==='fenDryReeds'&&r.stage===1&&!r.dry)return begin(s,'reedDry');
 if(id==='hillShepherd')return begin(s,h.stage===4?'hillDone':h.stage===3?'hillReturn':h.stage===1||h.stage===2?'hillWait':'hillShepherd');
 if(id==='hillSurveyor')return begin(s,h.stage===1?'hillSurveyor':'hillSurveyorIdle');
 if(id==='hillBoundary')return begin(s,h.stage===2?'hillBoundary':'hillBoundaryIdle');
 if(CHAPTER3_DIALOGS[id])return begin(s,id);
 return null;
}
export function chapter3PortalGuard(s,p){
 if(p.id==='greenDeparture'&&!chapter3Available(s))return begin(s,'greenLocked');
 if(p.id==='aquaDown'&&!chapter3View(s).governor)return begin(s,'vaultLocked');
 return null;
}
export function chapter3AfterVisit(s,from,p){if(s.map==='greenway'&&chapter3View(s).stage===0){get(s).stage=1;return begin(s,'greenArrival')}return false}
function step(c,n){c.stage=Math.max(c.stage,n)}
function reward(s,c,key,items){if(c[key])return false;c[key]=true;for(const [name,n] of items)grantLoot(s,name,n);s.event='Supplies recovered.';return true}
export function chapter3FinishDialogue(s,d,choice,id){
 if(!CHAPTER3_DIALOGS[id]?.end)return false;
 const c=get(s),a=opt(c,'archiveQuest'),r=opt(c,'reedQuest'),h=opt(c,'hillQuest');
 switch(d.end){
 case 'greenSteward':step(c,2);return true;
 case 'greenWatermark':if(c.stage>=2){c.watermark=true;step(c,3)}return true;
 case 'greenLedger':if(c.stage>=3){c.ledger=true;step(c,4)}return true;
 case 'greenGovernor':if(c.stage>=4&&!c.governor){if(choice==='overflow'){c.governor=true;step(c,5);s.event='The waterwheel slows and the vault route opens.'}else return begin(s,'aquaGateWrong')}return true;
 case 'greenBoss':if(c.stage===5&&!c.warden&&choice==='fight')return startChapter34Battle(s,'green-warden');return true;
 case 'greenRegister':if(c.warden&&!c.register&&['names','route'].includes(choice)){c.register=true;c.choice=choice;step(c,6);s.event='The register’s evidence is secure. Return to Briarwatch.'}return true;
 case 'greenComplete':if(c.stage===6&&!c.complete){c.complete=true;step(c,7);s.hero.gold+=16;awardXP(s,12);const q=grantLoot(s,'Greenward blade');s.event='Chapter III complete · '+lootLabel(q)+' · 16 crowns · 12 XP.'}return true;
 case 'archiveAccept':if(choice==='accept'&&!a.stage){c.archiveQuest={stage:1,reed:false,weaver:false};s.event='Optional quest accepted · A story worth keeping.'}return true;
 case 'archiveWeaver':case 'archiveReed':if(a.stage===1){a[d.end==='archiveReed'?'reed':'weaver']=true;if(a.reed&&a.weaver)a.stage=2;s.event='Witness account recorded.'}return true;
 case 'archiveFinish':if(a.stage===2){a.stage=3;s.hero.gold+=12;grantLoot(s,'Quartz shard',2);awardXP(s,7);s.event='Optional quest complete · 12 crowns · 2 Quartz shards · 7 XP.'}return true;
 case 'reedAccept':if(choice==='accept'&&!r.stage){c.reedQuest={stage:1,wet:false,dry:false};s.event='Optional quest accepted · Living roots.'}return true;
 case 'reedWet':case 'reedDry':if(r.stage===1){r[d.end==='reedWet'?'wet':'dry']=true;if(r.wet&&r.dry)r.stage=2;s.event='Reed observation recorded.'}return true;
 case 'reedChoose':if(r.stage===2){if(choice!=='wet')return begin(s,'reedWrong');r.stage=3;s.hero.gold+=10;grantLoot(s,'Riverleaf seed',2);grantLoot(s,'River tonic');awardXP(s,7);s.event='Optional quest complete · 10 crowns · 2 Riverleaf seeds · 1 River tonic · 7 XP.'}return true;
 case 'hillAccept':if(choice==='accept'&&!h.stage){c.hillQuest={stage:1};s.event='Optional quest accepted · Ground we share.'}return true;
 case 'hillSurveyor':if(h.stage===1){h.stage=2;s.event='Compare the surveyor’s explanation with the common marker.'}return true;
 case 'hillMarker':if(h.stage===2){h.stage=3;s.event='The common agreement is clear. Return to Hal.'}return true;
 case 'hillFinish':if(h.stage===3){h.stage=4;grantLoot(s,'Reedweave boots');s.hero.gold+=8;awardXP(s,8);s.event='Optional quest complete · Reedweave boots · 8 crowns · 8 XP.'}return true;
 default:{const loot={greenOre:[['Iron scrap',2]],greenQuartz:[['Quartz shard',2]],greenTools:[['Iron scrap',2],['River tonic',1]],greenVaultCache:[['Quartz shard',2]],greenHillOre:[['Iron scrap',2]]}[d.end];return !!loot&&(reward(s,c,d.end,loot)||true)}
 }
}
export function chapter3OptionalJournal(s){
 const c=chapter3View(s),a=opt(c,'archiveQuest'),r=opt(c,'reedQuest'),h=opt(c,'hillQuest'),out=[];
 if(a.stage)out.push({id:'greenward-memory',title:'A story worth keeping',status:a.stage===3?'completed':'active',objective:a.stage===1?'Speak to both witnesses: '+[!a.reed?'Reed the ferryman (Greenway)':null,!a.weaver?'Weaver Rowan (Briarwatch)':null].filter(Boolean).join(' and ')+'.':a.stage===2?'Return the two witness accounts to Archivist Neris.':'The family’s story is preserved without inventing its forgotten names.',where:a.stage===1?'Greenway / Briarwatch':'Briarwatch',step:a.stage,total:2,reward:'12 crowns · 2 Quartz shards · 7 XP'});
 if(r.stage)out.push({id:'greenward-reeds',title:'Living roots',status:r.stage===3?'completed':'active',objective:r.stage===1?'Inspect both Mossfen reed patches: '+[!r.wet?'living water reeds':null,!r.dry?'dry bank reeds':null].filter(Boolean).join(' and ')+'.':r.stage===2?'Return to Gardener Fen and advise which reeds to replant.':'The wetland can be replenished without stripping its banks.',where:r.stage===1?'Mossfen':'Briarwatch',step:r.stage,total:2,reward:'10 crowns · 2 Riverleaf seeds · River tonic · 7 XP'});
 if(h.stage)out.push({id:'greenward-common',title:'Ground we share',status:h.stage===4?'completed':'active',objective:h.stage===1?'Consult the boundary surveyor in the upper eastern pasture.':h.stage===2?'Inspect the old common marker near the surveyor.':h.stage===3?'Explain the shared grazing agreement to Shepherd Hal.':'The weavers and shepherds share the grazing and leave the public trail clear.',where:'Briar Hill',step:h.stage,total:3,reward:'Reedweave boots · 8 crowns · 8 XP'});
 return out;
}
