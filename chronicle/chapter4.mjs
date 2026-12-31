import {sleepClimate,canSleep,sleepWaitText,sleepWindow} from './campaign-climate.mjs';
import {syncClimatePhase} from './world-phase.mjs';
import {advanceFarmNight} from './rpg-farm.mjs';
// Chapter IV · The Observatory of Glass. The optional routes do not gate the main story.
import {restoreParty} from './party.mjs'
import {awardXP} from './riverlands.mjs'
import {grantLoot,lootLabel} from './loot-routing.mjs'
import {startChapter34Battle} from './chapter34-combat.mjs'
const R=(x,y,w,h,kind='wall',extra={})=>({x,y,w,h,kind,...extra})
const N=(id,x,y,palette,name,patrol=[])=>({id,x,y,palette,name,patrol})
const P=(id,x,y,to,tx,ty,label)=>({id,x,y,to,tx,ty,label})
const I=(id,x,y,label)=>({id,x,y,label})
const shell=(w,h,kind)=>[R(0,0,w,1,kind),R(0,h-1,w,1,kind),R(0,1,1,h-2,kind),R(w-1,1,1,h-2,kind)]
const house=(x,y,w,h,name,doorX,variant)=>R(x,y,w,h,'house',{name,doorX,variant})
const f=(x,y,kind='sign')=>R(x,y,1,1,kind)
const road=(x,y,w,h)=>({x,y,w,h})
export const CHAPTER4_MAPS={
 highlandRoad:{name:'Aster Heights · Highland Road',short:'Highland Road',w:65,h:39,theme:'trail',region:'asterMountain',tone:[.86,.96,1.22],
 roads:[road(1,30,18,5),road(14,24,5,11),road(14,22,24,5),road(32,14,6,13),road(32,12,23,5),road(51,7,5,10),road(52,6,12,5),road(21,11,5,13),road(9,9,17,5)],
 walls:[...shell(65,39,'wall'),R(5,3,15,6),R(28,2,23,8),R(3,17,9,8),R(20,28,10,10),R(39,22,12,9),R(55,17,9,14),R(42,33,17,5),R(28,16,3,6),R(19,16,3,5)],
 objects:[R(6,28,3,2,'trees'),R(23,33,2,2,'stalagmite'),R(48,4,3,2,'trees'),R(40,2,2,2,'trees'),R(31,30,3,2,'flowers'),R(4,35,4,2,'flowers'),R(16,14,3,2,'trees'),R(26,11,4,1,'flowers'),R(52,32,3,2,'trees'),R(43,18,3,2,'trees'),R(57,12,4,2,'flowers'),R(8,12,2,2,'trees'),R(36,34,2,2,'rock'),R(13,28,2,1,'bench'),R(36,10,2,1,'bench'),f(12,31),f(22,13),f(53,11),f(11,10,'ore'),f(47,13,'lamp'),f(34,23,'lamp'),f(15,25,'lamp'),R(8,34,2,2,'waystone'),R(45,20,3,2,'stoneGate')],
 npcs:[N('highCourier',18,29,'as4ochre','Rook the wayfarer'),N('highGuide',34,11,'as4sage','Highland guide'),N('highCaveSeeker',13,12,'as4rose','Glass prospector')],
 portals:[P('highBack',1,32,'briartown',39,16,'Briarwatch'),P('highToMarket',63,8,'highmarket',2,14,'Highmarket'),P('glassCaveEnter',10,10,'glassCave1',3,21,'Glass Cavern')],
 inspect:[I('highRoadSign',12,31,'Mountain road sign'),I('highCaveSign',22,13,'Glass Cavern sign'),I('highMarketSign',53,11,'Highmarket sign'),I('highOre',11,10,'Loose mica and iron')]
 },
 highmarket:{name:'Aster Heights · Highmarket',short:'Highmarket',w:42,h:29,theme:'town',region:'asterTown',tone:[1.16,1.04,.88],
 roads:[road(1,12,40,5),road(16,1,7,28),road(3,20,35,5),road(27,8,8,12)],
 walls:[...shell(42,29,'hedge'),R(36,19,5,9,'water')],
 objects:[house(3,3,10,6,'Prism Lodge',8,'inn'),house(28,3,10,6,'Highmarket Forge',33,'bakery'),house(3,21,10,6,'Survey Archive',8,'archive'),house(26,21,7,6,'Lens makers',29,'archive'),R(18,9,4,3,'fountain'),R(7,17,3,2,'stall',{variant:'green'}),R(28,15,3,2,'marketCanopy',{variant:'red'}),R(23,18,3,2,'garden'),R(9,10,5,2,'garden'),R(2,9,2,2,'trees'),R(38,10,2,3,'trees'),R(23,3,3,3,'trees'),R(3,18,2,2,'flowers'),R(34,23,2,4,'flowers'),R(12,17,2,1,'bench'),R(23,12,2,1,'bench'),f(20,3),f(6,14,'lamp'),f(24,15,'lamp'),f(16,20,'lamp'),f(33,13,'lamp')],
 npcs:[N('highArchivist',18,15,'as4sage','Archivist Seraine'),N('highLenswright',29,19,'as4ochre','Lenswright Pella'),N('highPostmaster',11,14,'as4rose','Postmaster Aven'),N('highChild',23,14,'lark','Wren')],
 portals:[P('highMarketBack',1,14,'highlandRoad',62,8,'Highland Road'),P('highLodgeDoor',8,9,'highlodge',8,11,'Prism Lodge'),P('highForgeDoor',33,9,'highworkshop',6,11,'Highmarket Forge'),P('highObservatory',20,1,'observatory',18,30,'Observatory of Glass')],
 inspect:[I('highObservatorySign',20,3,'Observatory road sign'),I('highAllotment',11,11,'Shared allotment · Highmarket')]
 },
 highlodge:{name:'Highmarket · Prism Lodge',short:'Prism Lodge',w:17,h:14,theme:'inn',region:'asterTown',tone:[1.12,1.01,.89],walls:shell(17,14,'wall'),
 objects:[R(2,1,2,3,'bed'),R(5,1,2,3,'bed'),R(10,1,2,3,'bed'),R(13,1,3,2,'shelf'),R(4,6,3,2,'table'),R(3,6,1,1,'stool'),R(7,7,1,1,'stool'),R(9,6,5,4,'rug',{passable:true}),R(15,5,1,2,'fireplace'),R(2,10,1,1,'plant')],
 npcs:[N('highInnkeeper',9,4,'as4rose','Nell of the lodge')],portals:[P('highLodgeExit',8,12,'highmarket',8,10,'Highmarket')],inspect:[I('highRest',3,3,'Prism Lodge bed')]
 },
 highworkshop:{name:'Highmarket · Forge and Lensworks',short:'Highmarket Forge',w:15,h:14,theme:'archive',region:'asterTown',tone:[1.06,.95,.87],walls:shell(15,14,'wall'),
 objects:[R(2,1,3,2,'shelf'),R(9,1,4,2,'shelf'),R(8,5,5,1,'counter'),R(2,5,3,1,'desk'),R(2,9,2,2,'barrel'),R(11,9,2,2,'barrel'),R(5,7,5,3,'rug',{passable:true}),f(12,4,'lamp'),f(1,11,'plant'),f(7,3,'globe')],
 npcs:[N('highSmith',9,4,'as4ochre','Smith Arlen')],portals:[P('highForgeExit',6,12,'highmarket',33,10,'Highmarket')],inspect:[I('highBench',3,5,'Forge bench')]
 },
 glassCave1:{name:'Glass Cavern · Echo galleries',short:'Glass Cavern I',w:32,h:25,theme:'archive',region:'asterCave',tone:[.78,1.13,1.26],floor:2,
 walls:[...shell(32,25,'wall'),R(8,1,2,9),R(8,15,2,9),R(15,4,3,8),R(16,17,2,7),R(23,7,5,3,'water'),R(22,14,6,4,'water'),R(26,1,2,4)],
 objects:[f(4,6,'lamp'),f(13,13,'lamp'),f(20,4,'lamp'),f(29,12,'ore'),f(12,20,'globe'),R(20,21,2,2,'stalagmite'),R(27,19,3,2,'crystals'),R(3,3,2,2,'barrel'),f(10,13,'lamp')],
 npcs:[N('glassMiner',5,19,'as4sage','Miner of the glass')],portals:[P('glassCaveExit',3,23,'highlandRoad',10,11,'Highland Road'),P('glassCaveDown',29,3,'glassCave2',3,23,'Deep glass gallery')],inspect:[I('glassQuartz',29,12,'Pale quartz vein'),I('glassEcho',12,20,'Echo prism')]
 },
 glassCave2:{name:'Glass Cavern · The prism vault',short:'Glass Cavern II',w:38,h:27,theme:'archive',region:'asterCave',tone:[.82,.94,1.27],floor:3,
 walls:[...shell(38,27,'wall'),R(7,3,2,17),R(13,9,4,6,'water'),R(13,18,4,5,'water'),R(20,1,2,11),R(20,17,2,9),R(28,6,3,8),R(28,17,8,3)],
 objects:[f(6,22,'lamp'),f(11,3,'lamp'),f(18,15,'lamp'),f(26,11,'lamp'),f(32,3,'globe'),f(33,23,'ore'),R(24,20,2,3,'stalagmite'),R(10,6,2,2,'crystals'),R(34,9,2,3,'crystals'),f(31,5,'crystal'),f(3,11,'barrel')],
 npcs:[],portals:[P('glassCaveUp',3,25,'glassCave1',28,3,'Echo galleries'),{...P('glassShortcut',34,3,'highlandRoad',10,11,'Opened passage to Highland Road'),requiresGlassComplete:true}],inspect:[I('glassPrism',32,3,'Prism reliquary'),I('glassDeepOre',33,23,'Deep quartz seam')]
 },
 observatory:{name:'Aster Heights · Observatory of Glass',short:'Observatory terraces',w:38,h:33,theme:'trail',region:'asterMountain',tone:[.87,.94,1.23],
 roads:[road(15,24,7,8),road(16,11,5,14),road(6,10,26,4),road(16,4,5,8),road(3,16,11,3),road(24,19,10,3)],
 walls:[...shell(38,33,'wall'),R(2,2,10,6),R(27,2,9,6),R(2,22,9,7),R(27,24,9,7),R(4,12,2,4),R(30,14,5,3),R(22,4,3,5)],
 objects:[house(14,2,9,5,'Observatory',18,'archive'),R(8,13,3,2,'glassObelisk'),R(27,17,3,2,'glassObelisk'),R(7,20,3,2,'crystals'),R(29,9,3,2,'trees'),R(3,20,2,1,'flowers'),R(25,29,2,2,'flowers'),R(13,27,2,1,'bench'),f(18,22,'lamp'),f(18,10,'lamp'),f(12,16,'ledgerDesk'),f(24,13,'slate'),f(32,23,'ore'),R(24,10,3,3,'telescope'),R(3,8,4,3,'observatoryDome')],
 npcs:[N('highCustodian',18,17,'as4rose','Custodian Sol'),N('highReader',7,12,'as4sage','Sky reader')],
 portals:[P('observatoryBack',18,31,'highmarket',20,2,'Highmarket'),P('starDoor',18,7,'starChamber',15,21,'Star chamber')],
 inspect:[I('oldSurveyLedger',12,16,'Survey order ledger'),I('westGlassPost',9,13,'Western calibration prism'),I('eastGlassPost',28,17,'Eastern calibration prism'),I('surveyPlaque',24,13,'Survey order memorial'),I('observatoryOre',32,23,'Quartz seam')]
 },
 starChamber:{name:'Observatory · The Star Chamber',short:'Star Chamber',w:31,h:24,theme:'archive',region:'asterCave',tone:[.79,.98,1.32],floor:2,
 walls:[...shell(31,24,'wall'),R(1,4,5,4,'water'),R(25,4,5,4,'water'),R(4,13,3,7),R(24,13,3,7),R(9,8,2,4),R(20,8,2,4),R(11,3,9,2)],
 objects:[R(13,8,5,4,'telescope'),R(8,3,2,2,'crystals'),R(21,3,2,2,'crystals'),f(9,15,'lamp'),f(21,15,'lamp'),f(15,19,'lamp'),R(12,16,7,3,'rug',{passable:true}),f(6,21,'crystal'),f(25,21,'crystal')],
 npcs:[],portals:[P('starBack',15,22,'observatory',18,8,'Observatory terraces')],inspect:[I('starEngine',15,11,'Glass star instrument')]
 }
}
export const CHAPTER4_PALETTES={
 as4sage:{skin:'#bd987a',skinHi:'#edd0ad',hair:'#48555f',hairHi:'#8b9ba3',coat:'#526a67',hi:'#9bad9c',shadow:'#35494a',trim:'#e5cf9d'},
 as4ochre:{skin:'#99674c',skinHi:'#dba783',hair:'#493a37',hairHi:'#8d7664',coat:'#a67449',hi:'#d5a16c',shadow:'#674835',trim:'#d2ded4'},
 as4rose:{skin:'#c18e82',skinHi:'#ebbdad',hair:'#53405a',hairHi:'#9d809d',coat:'#775a76',hi:'#bd91a4',shadow:'#453e58',trim:'#dfe2be'}
}
const empty=()=>({stage:0,complete:false,sentinel:false,keeper:false,ledger:false,choice:null,prism:false,caveQuest:0,mailQuest:0,lensQuest:0,west:false,east:false,claimed:{}})
const get=s=>s.story.chapter4??=empty()
export const chapter4View=s=>s.story.chapter4||empty()
export const chapter4Available=s=>!!s.story.chapter3?.complete
export const chapter4PortalVisible=(s,p)=>!p.requiresGlassComplete||!!(s.story.chapter4?.keeper&&s.story.chapter4?.prism)
export function chapter4Valid(s){
 const c=s.story?.chapter4;if(!c)return !(s.battle?.region==='chapter4')
 return Number.isInteger(c.stage)&&c.stage>=0&&c.stage<=6&&[c.caveQuest,c.mailQuest,c.lensQuest].every(x=>Number.isInteger(x)&&x>=0&&x<=4)&&(!c.choice||['publish','shelter'].includes(c.choice))&&(!c.complete||c.stage===6)&&(!s.battle||s.battle.region!=='chapter4'||['glass-sentinel','glass-keeper'].includes(s.battle.enemyId))
}
const objectives=[
 ['A bearing above the clouds','Take the eastern Highland Road departure from Briarwatch.','Briarwatch'],
 ['A market among the peaks','Follow the high road to Highmarket and speak to Archivist Seraine.','Highmarket'],
 ['An instrument that remembers','Leave Highmarket north for the Observatory terraces. Speak to Custodian Sol in the courtyard, then read the open Survey order ledger on the desk to his west.','Observatory terraces'],
 ['The glass remembers','Enter the Star Chamber and inspect the old instrument.','Star Chamber'],
 ['A record with two faces','Inspect the quiet instrument again and decide how to preserve the truth.','Star Chamber'],
 ['Bring the bearing home','Return to Archivist Seraine in Highmarket.','Highmarket'],
 ['Chapter IV complete','Highmarket, the glass caverns and terraces remain open to explore.','Highmarket']
]
export function chapter4Info(s){const c=chapter4View(s);return {index:4,title:'CHAPTER IV · THE OBSERVATORY OF GLASS',region:'Aster Heights',stage:c.stage,completed:c.complete}}
export function chapter4Objective(s){const q=objectives[chapter4View(s).stage]||objectives[0];return {title:q[0],text:q[1],where:q[2]}}
export function chapter4OptionalJournal(s){
 const c=chapter4View(s),o=[]
 if(c.caveQuest||c.prism)o.push({id:'glass-prism',title:'The lost glass prism',status:c.caveQuest===3?'completed':'active',where:c.prism?'Highmarket':'Glass Cavern II',objective:c.caveQuest===3?'Pella received the prism.':c.prism?'Return to Pella in Highmarket.':'Explore the deep glass gallery and recover the prism.',step:c.caveQuest===3?3:c.prism?2:1,total:3,reward:'Aster guard plate · Taran'})
 if(c.mailQuest)o.push({id:'high-post',title:'A letter through the heights',status:c.mailQuest===3?'completed':'active',where:c.mailQuest===1?'Highland Road':'Highmarket',objective:c.mailQuest===1?'Deliver Aven’s letter to Rook on Highland Road.':c.mailQuest===2?'Return Rook’s receipt to Aven.':'The receipt reached Highmarket.',step:c.mailQuest,total:3,reward:'Crowns and supplies'})
 if(c.lensQuest)o.push({id:'high-lens',title:'A pair of quiet lenses',status:c.lensQuest===4?'completed':'active',where:c.lensQuest===1?'Observatory terraces':'Highmarket',objective:c.lensQuest===1?'Calibrate the west and east prisms on the terraces.':c.lensQuest===2?'Return your readings to the lenswright.':'The lenses are working.',step:c.lensQuest===4?4:1+Number(c.west)+Number(c.east),total:4,reward:'Quartz and experience'})
 return o
}
const d=(speaker,portrait,lines,end=null,options=null)=>({speaker,portrait,lines,...(end?{end}:{}),...(options?{options}:{})})
const yes=(a='accept',label='Accept')=>[{id:a,label},{id:'leave',label:'Not now'}]
const begin=(s,id)=>{s.dialog={id,line:0};s.event='Conversation';return true}
const give=(s,item,n=1)=>grantLoot(s,item,n)
const advance=(s,n)=>{get(s).stage=Math.max(get(s).stage,n)}
export const CHAPTER4_DIALOGS={
 highLocked:d('Cael','cael',['The bearings from Briarwatch are not ready. I should finish our business there first.']),
 highArrival:d('Taran','taran',['The aqueduct is flowing behind us. That survey bearing points here, into the heights.','The road bends toward a town called Highmarket. Supplies first, then we can look for answers.']),
 highRoadSign:d('Road sign',null,['Highmarket northeast. Briarwatch southwest.']),
 highCaveSign:d('Road sign',null,['Glass Cavern northwest. The deep gallery is an optional detour.']),
 highMarketSign:d('Road sign',null,['Highmarket lies to the east.']),
 highObservatorySign:d('Route sign',null,['The Observatory of Glass stands above the north road.']),
 highGuide:d('Highland guide','as4sage',['Take the switchback through the hills. The lamps mark the safe road. Travellers sometimes recover rare gear from the creatures in these parts.']),
 highCaveSeeker:d('Prospector','as4rose',['The caverns sing when the wind blows across the rocks. Pella in Highmarket once used those prisms to restore her lenses.']),
 highChild:d('Wren','lark',['When the glass tower shines, it makes stars on our walls, even before dark.']),
 highArchivistStart:d('Seraine','as4sage',['Briarwatch sent word about the restored aqueduct. Thank you. These are the heights the old Survey Order marked on your chart.','Your sister came here asking whether the old lenses could follow a missing person. The order didn’t merely catalogue distances. They recorded names.','Speak to Sol on the observatory terraces. The Lodge and Arlen’s forge are open if you need provisions.'], 'highArchivistAccept'),
 highArchivistWait:d('Seraine','as4sage',['Visit Sol at the terraces, beyond the northern road. He keeps what remains of the Survey Order’s records.']),
 highArchivistReturn:d('Seraine','as4sage',['The glass still remembers. There is a coastal bearing hidden in the sequence of missing names.','I will send copies to the free archives. The Order cannot erase the evidence everywhere at once. Some witnesses may need safe lodging; we must warn them.','Take this lens staff. It was meant to help witnesses see what a blank page hides. I will prepare the next survey passage.'], 'highComplete'),
 highArchivistReturnShelter:d('Seraine','as4sage',['The glass still remembers. There is a coastal bearing hidden in the sequence of missing names.','We will release the bearing and the evidence without the witness list. It will take longer to prove the Order’s crimes, but the living deserve the right to choose when they speak.','Take this lens staff. It was meant to help witnesses see what a blank page hides. I will prepare the next survey passage.'], 'highComplete'),
 highArchivistDone:d('Seraine','as4sage',['The heights remain open to you. I will keep the recovered record safe.']),
 highCustodianEarly:d('Sol','as4rose',['Seraine in Highmarket has the old permits. Speak to her before disturbing the instrument.']),
 highCustodianStart:d('Sol','as4rose',['The Order calibrated the sky with glass, but somebody changed the measurements into lists of people. When a name vanished from one record, another list remained.','I watched it happen and was afraid to speak. The open ledger is on the desk just west of this courtyard; the memorial is across on the east side. The chamber’s seal will recognise the ledger’s pattern.'], 'highCustodianAccept'),
 highCustodianWait:d('Sol','as4rose',['Find the open Survey order ledger on the desk directly west of me. Read it, then head north to the Star Chamber.']),
 highReader:d('Sky reader','as4sage',['Two terrace prisms caught the same star once. They now point away from each other.']),
 oldSurveyLedgerEarly:d('Iona','iona',['I should ask Sol before opening this.']),
 oldSurveyLedger:d('Iona','iona',['There are two sets of handwriting. My mentor signed the first. My name appears in the second, then somebody scraped the ink away.','Cael, my memory of the archive is real. The compass marks a track across these gaps, not merely across the land.'], 'highLedger'),
 oldSurveyLedgerDone:d('Iona','iona',['We have memorised the glass chamber’s pattern.']),
 surveyPlaque:d('Taran','taran',['These are the names of the surveyors who did not return. The unmarked spaces seem deliberate.']),
 starLocked:d('Cael','cael',['The chamber is sealed. Speak to Custodian Sol in the courtyard and read the open Survey order ledger on the desk to his west.']),
 starGuard:d('Cael','cael',['The instrument has awakened. The keeper of its central record thinks we are trying to erase it.'], 'highSentinelFight'),
 starTruth:d('Iona','iona',['The instrument is quiet. Her final reading points to a coast beyond these mountains.','The recovered witness names include people who trusted me. We can publish the record to expose the order, or shelter living witnesses and release the bearing without their names.'], 'highTruth', [{id:'publish',label:'Publish the recovered names'},{id:'shelter',label:'Protect the witnesses'}]),
 starDone:d('Cael','cael',['The reading has been recovered. Bring the bearing to Seraine.']),
 highInnkeeper:d('Nell','as4rose',['A warm bed and fresh broth are two crowns. Sleep for eight hours?'], 'highRest', yes('rest','Sleep 8h · 2 crowns')),
 highRest:d('Nell','as4rose',['A warm bed and fresh broth are two crowns. Sleep for eight hours?'], 'highRest', yes('rest','Sleep 8h · 2 crowns')),
 highPoor:d('Nell','as4rose',['You do not have enough crowns for tonight.']),
 highSmith:d('Arlen','as4ochre',['I sell provisions and work with the glass found in the heights.']),
 highBench:d('Forge bench',null,['Arlen works here.']),
 highMailOffer:d('Aven','as4rose',['Rook is waiting along Highland Road with an old route survey. Would you deliver this letter and return the receipt?'], 'highMailAccept',yes()),
 highMailWait:d('Aven','as4rose',['Rook is beside the first bend on Highland Road.']),
 highMailReturn:d('Aven','as4rose',['A receipt! Rook will know which pass is safe to use after the storms. Thank you.'], 'highMailReward'),
 highMailDone:d('Aven','as4rose',['The two roads are talking to each other again.']),
 highCourier:d('Rook','as4ochre',['The hills are beautiful, but the weather changes quickly.']),
 highCourierLetter:d('Rook','as4ochre',['From Aven? Yes, the western drift is clear. Here is my receipt.'], 'highMailDeliver'),
 highCourierDone:d('Rook','as4ochre',['The receipt is ready. Take it back to Aven.']),
 highLensOffer:d('Pella','as4ochre',['Would you help me recover the calibration readings from the western and eastern prisms on the observatory terraces?'], 'highLensAccept',yes()),
 highLensWait:d('Pella','as4ochre',['Two calibrations, one on either side of the terraces.']),
 highLensReturn:d('Pella','as4ochre',['Both measurements! I can make the lenses agree again. Thank you.'], 'highLensReward'),
 highLensDone:d('Pella','as4ochre',['I keep the lenses polished now.']),
 highCaveOffer:d('Prospector','as4rose',['A deep cavern holds an old prism that Pella lost during an expedition. Would you recover it for her?'], 'highCaveAccept',yes()),
 highCaveWait:d('Prospector','as4rose',['The old prism is in the deep gallery. Take care.']),
 highCaveReturn:d('Pella','as4ochre',['That is my old prism! My brother used it in the mountain survey. Take this reinforced plate. Taran will know how to use it.'], 'highCaveReward'),
 highCaveDone:d('Prospector','as4rose',['You found the missing prism. The pass is safer now.']),
 glassMiner:d('Miner','as4sage',['The deep gallery has a keeper. There is an old passage near the far reliquary, but it is sealed.']),
 glassEcho:d('Cael','cael',['The stone repeats the quiet sound of my footsteps.']),
 glassGuard:d('Taran','taran',['The prism keeper is guarding the reliquary. Shall we challenge it?'], 'highKeeperFight',yes('fight','Challenge keeper')),
 glassPrize:d('Iona','iona',['The keeper is still. We can recover the old prism now. The passage beside it opens to the high road.'], 'highPrismReward'),
 glassEmpty:d('Cael','cael',['The old prism is recovered.']),
 highPostIdle:d('Prism',null,['These markings make no sense without a lenswright’s instructions.']),
 highPostWest:d('Cael','cael',['I align the western lens to the calibration mark.'], 'highLensWest'),
 highPostEast:d('Cael','cael',['The eastern lens now matches its mark.'], 'highLensEast'),
 highPostDone:d('Prism',null,['The mark is recorded.']),
 highOre:d('Cael','cael',['The seam holds a little iron and quartz.'], 'highOre'),
 glassQuartz:d('Cael','cael',['Light catches on several clear quartz shards.'], 'glassQuartz'),
 glassDeepOre:d('Cael','cael',['I find glass and ore among the crystals.'], 'glassDeepOre'),
 observatoryOre:d('Cael','cael',['There is a small piece of quartz here.'], 'observatoryOre'),
 highEmpty:d('Cael','cael',['I have already taken what was useful.'])
}
export function chapter4Interaction(s,id){
 const c=chapter4View(s)
 if(id==='highArchivist')return begin(s,c.stage>=6?'highArchivistDone':c.stage===5?(c.choice==='shelter'?'highArchivistReturnShelter':'highArchivistReturn'):c.stage>=2?'highArchivistWait':'highArchivistStart')
 if(id==='highCustodian')return begin(s,c.stage<2?'highCustodianEarly':c.stage>=3?'highCustodianWait':'highCustodianStart')
 if(id==='oldSurveyLedger')return begin(s,c.stage<2||!c.sol?'oldSurveyLedgerEarly':c.ledger?'oldSurveyLedgerDone':'oldSurveyLedger')
 if(id==='starEngine')return begin(s,c.stage<3?'starLocked':c.stage>=5?'starDone':c.sentinel?'starTruth':'starGuard')
 if(id==='highPostmaster')return begin(s,['highMailOffer','highMailWait','highMailReturn','highMailDone'][Math.min(c.mailQuest,3)])
 if(id==='highCourier')return begin(s,c.mailQuest===1?'highCourierLetter':c.mailQuest>=2?'highCourierDone':'highCourier')
 if(id==='highCaveSeeker')return begin(s,c.caveQuest===3?'highCaveDone':c.caveQuest||c.prism?'highCaveWait':'highCaveOffer')
 if(id==='highLenswright')return begin(s,c.prism&&c.caveQuest!==3?'highCaveReturn':c.lensQuest===4?'highLensDone':c.lensQuest===2?'highLensReturn':c.lensQuest===1?'highLensWait':'highLensOffer')
 if(id==='glassPrism')return begin(s,c.prism?'glassEmpty':c.keeper?'glassPrize':'glassGuard')
 if(id==='westGlassPost'||id==='eastGlassPost')return begin(s,!c.lensQuest?'highPostIdle':c.lensQuest>=2||(id==='westGlassPost'?c.west:c.east)?'highPostDone':id==='westGlassPost'?'highPostWest':'highPostEast')
 if(['highOre','glassQuartz','glassDeepOre','observatoryOre'].includes(id))return begin(s,c.claimed?.[id]?'highEmpty':id)
 if(CHAPTER4_DIALOGS[id])return begin(s,id)
 return null
}
export function chapter4PortalGuard(s,p){
 if(!chapter4PortalVisible(s,p))return false
 if(p.id==='highDeparture'&&!chapter4Available(s))return begin(s,'highLocked')
 if(p.id==='starDoor'&&!chapter4View(s).ledger)return begin(s,'starLocked')
 return null
}
export function chapter4AfterVisit(s,from,p){if(s.map==='highlandRoad'&&chapter4View(s).stage===0){advance(s,1);return begin(s,'highArrival')}return false}
export function chapter4FinishDialogue(s,d,choice,id){
 if(!CHAPTER4_DIALOGS[id]?.end)return false
 const c=get(s),h=s.hero
 switch(d.end){
 case 'highArchivistAccept':if(c.stage<=1)advance(s,2);return true
 case 'highCustodianAccept':c.sol=true;return true
 case 'highLedger':if(c.stage===2&&c.sol){c.ledger=true;advance(s,3);s.event='Survey order pattern recovered.'}return true
 case 'highSentinelFight':if(c.stage===3&&!c.sentinel)return startChapter34Battle(s,'glass-sentinel');return true
 case 'highTruth':if(c.sentinel&&c.stage<5&&['publish','shelter'].includes(choice)){c.choice=choice;advance(s,5);s.event='Coastal bearing recovered.'}return true
 case 'highComplete':if(c.stage===5&&!c.complete){c.complete=true;advance(s,6);h.gold+=16;awardXP(s,12);const loot=give(s,'Prism lantern staff');s.event='Chapter IV complete · '+lootLabel(loot)+' · 16 crowns.'}return true
 case 'highRest':if(choice==='rest'){if(!canSleep(s)){s.event=sleepWaitText(s);return true;}if(h.gold<2)return begin(s,'highPoor');const window=sleepWindow(s);if(!sleepClimate(s))return true;h.gold-=2;restoreParty(s);syncClimatePhase(s);if(s.farm)advanceFarmNight(s);s.event='Slept 8 hours at Prism Lodge · '+window.from+' → '+window.to+'.'}return true
 case 'highMailAccept':if(choice==='accept'&&!c.mailQuest)c.mailQuest=1;return true
 case 'highMailDeliver':if(c.mailQuest===1)c.mailQuest=2;return true
 case 'highMailReward':if(c.mailQuest===2){c.mailQuest=3;h.gold+=12;give(s,'River tonic',2);awardXP(s,7);s.event='Letter delivered · 12 crowns · 2 tonics.'}return true
 case 'highLensAccept':if(choice==='accept'&&!c.lensQuest)c.lensQuest=1;return true
 case 'highLensWest':case 'highLensEast':if(c.lensQuest===1){c[d.end==='highLensWest'?'west':'east']=true;if(c.west&&c.east)c.lensQuest=2;s.event='Calibration recorded.'}return true
 case 'highLensReward':if(c.lensQuest===2){c.lensQuest=4;h.gold+=10;give(s,'Quartz shard',3);awardXP(s,8);s.event='Prisms calibrated · 10 crowns · 3 quartz.'}return true
 case 'highCaveAccept':if(choice==='accept'&&!c.caveQuest)c.caveQuest=1;return true
 case 'highKeeperFight':if(choice==='fight'&&!c.keeper)return startChapter34Battle(s,'glass-keeper');return true
 case 'highPrismReward':if(c.keeper&&!c.prism){c.prism=true;c.caveQuest=Math.max(2,c.caveQuest);give(s,'Quartz shard',3);give(s,'Iron scrap',2);s.event='Prism recovered. The passage to Highland Road opens.'}return true
 case 'highCaveReward':if(c.prism&&c.caveQuest!==3){c.caveQuest=3;const loot=give(s,'Aster guard plate');awardXP(s,9);s.event='Optional quest complete · '+lootLabel(loot)+'.'}return true
 default:{const reward={highOre:[['Iron scrap',2],['Quartz shard',1]],glassQuartz:[['Quartz shard',3]],glassDeepOre:[['River glass',2],['Iron scrap',2]],observatoryOre:[['Quartz shard',2]]}[d.end];if(!reward)return false;c.claimed??={};if(!c.claimed[d.end]){c.claimed[d.end]=true;for(const [item,n] of reward)give(s,item,n);s.event='Supplies recovered.'}return true}
 }
}
