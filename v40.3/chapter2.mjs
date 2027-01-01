import {sleepClimate,canSleep,sleepWaitText,sleepWindow} from './campaign-climate.mjs';
import {syncClimatePhase} from './world-phase.mjs';
import {makeFormation} from './battle-formation.mjs';
// Chapter II: Cartographer's Reach. Canonical geometry, dialogue and battles.
import {resolveTurn,finishBattle,reviveAfterVictory,recoverParty,restoreParty} from './party.mjs'
import {awardXP} from './riverlands.mjs'
import {grantLoot,lootLabel} from './loot-routing.mjs'
const R=(x,y,w,h,kind='wall',extra={})=>({x,y,w,h,kind,...extra})
const N=(id,x,y,palette,name,patrol=[])=>({id,x,y,palette,name,patrol})
const P=(id,x,y,to,tx,ty,label)=>({id,x,y,to,tx,ty,label})
const I=(id,x,y,label)=>({id,x,y,label})
const shell=(w,h,kind)=>[R(0,0,w,1,kind),R(0,h-1,w,1,kind),R(0,1,1,h-2,kind),R(w-1,1,1,h-2,kind)]
const bench=(x,y)=>R(x,y,2,1,'bench')
const road=(x,y,w,h)=>({x,y,w,h})
const house=(x,y,w,h,name,doorX,variant)=>R(x,y,w,h,'house',{name,doorX,variant})
const feature=(x,y,kind='sign')=>R(x,y,1,1,kind)
const paths={
 saltRoad:[road(1,43,24,4),road(21,34,5,12),road(22,32,24,5),road(42,25,5,11),road(42,20,17,6),road(55,5,5,21),road(56,3,15,5),road(18,7,6,27),road(21,20,22,5),road(53,24,5,12),road(46,31,12,5),road(10,37,12,5)],
 saltMill:[road(1,12,36,5),road(15,1,7,27),road(5,8,27,4),road(7,17,25,4),road(1,22,18,3)],
 mountainPass:[road(1,26,25,5),road(20,17,6,11),road(20,15,22,5),road(37,4,5,15),road(19,3,23,5),road(16,5,5,7),road(6,8,14,5),road(7,12,4,9)]
}
export const CHAPTER2_MAPS={
 saltRoad:{name:'Aster Reach · Salt Road',short:'Salt Road',w:72,h:52,theme:'trail',region:'asterRoad',roads:paths.saltRoad,bridges:[{...road(42,25,5,3),axis:'north-south'},{...road(55,25,5,3),axis:'north-south'}],
 walls:[...shell(72,52,'hedge'),R(1,25,41,3,'water'),R(47,25,8,3,'water'),R(60,25,11,3,'water'),R(5,5,10,13,'hedge'),R(27,4,14,9,'hedge'),R(44,4,8,10,'hedge'),R(6,29,10,6,'hedge'),R(29,39,11,8,'hedge'),R(61,34,8,11,'hedge')],
 objects:[R(4,40,4,2,'trees'),R(12,47,5,2,'trees'),R(15,31,4,4,'trees'),R(27,37,2,2,'trees'),R(32,20,3,3,'trees'),R(65,15,4,4,'trees'),R(62,29,3,4,'trees'),R(50,41,4,3,'trees'),R(3,19,4,2,'trees'),R(28,8,2,4,'trees'),R(17,6,4,3,'trees'),R(53,9,2,5,'trees'),R(27,15,4,3,'flowers'),R(35,30,3,2,'flowers'),R(66,31,3,2,'flowers'),R(7,35,3,2,'flowers'),R(39,42,3,3,'flowers'),R(25,47,2,2,'flowers'),R(29,29,3,2,'garden'),bench(23,38),bench(48,22),bench(64,9),R(12,38,3,2,'stall'),R(21,11,3,3,'house',{name:'Stone Rest Shelter',doorX:22,variant:'inn'}),feature(22,41),feature(20,22),feature(57,7),feature(14,41,'barrel'),feature(29,17,'ore'),feature(63,9,'lamp'),feature(47,22,'lamp'),feature(42,31,'lamp'),feature(41,24),feature(60,28)],
 npcs:[N('joss',13,40,'joss','Joss the traveller',[[13,40],[14,40],[15,40]]),N('roadRaider',40,34,'oren','Blocked-road collector'),N('saltScout',58,12,'ada','Survey runner'),N('roadKeeper',49,21,'elen','Bridge keeper'),N('caveTraveller',22,16,'renn','Cave traveller')],
 portals:[P('backBracken',1,44,'floodVillage',36,25,'Brackenford'),P('toMill',70,4,'saltMill',2,14,'Salt Mill'),P('hollowCave',23,7,'hollowCave1',3,20,'Hollow Cavern')],
 inspect:[I('roadSign',22,41,'Salt Road sign'),I('caveSign',20,22,'Cavern sign'),I('millSign',57,7,'Salt Mill sign'),I('jossCache',14,41,'Dropped survey satchel'),I('roadOre',29,17,'Exposed mineral seam'),I('westBridgeSurvey',41,24,'West crossing survey post'),I('eastBridgeSurvey',60,28,'East crossing survey post')]
 },
 saltMill:{name:'Aster Reach · Salt Mill',short:'Salt Mill',w:38,h:28,theme:'town',region:'asterTown',roads:paths.saltMill,
 walls:[...shell(38,28,'hedge'),R(31,18,6,9,'water')],
 objects:[house(4,3,10,6,'Mill Lodge',9,'inn'),house(24,3,10,6,'Merrit’s Workshop',28,'bakery'),house(3,18,9,6,'Salt Store',8,'archive'),house(24,19,7,6,'Survey Hall',27,'archive'),R(16,11,4,3,'fountain'),R(28,12,3,2,'stall'),R(6,11,3,2,'stall'),R(20,21,3,3,'garden'),R(2,2,2,4,'trees'),R(34,2,2,4,'trees'),R(2,25,3,2,'trees'),R(11,1,3,2,'flowers'),R(31,10,4,1,'flowers'),R(11,16,2,1,'flowers'),bench(21,13),bench(9,16),feature(17,2),feature(4,14,'lamp'),feature(30,16,'lamp'),feature(16,18,'lamp')],
 npcs:[N('wardenLysa',19,15,'lysa','Warden Lysa'),N('millPorter',14,14,'bram','Mill porter',[[14,14],[14,15],[13,15]]),N('millChild',22,17,'lark','Pip'),N('millMerchant',29,14,'renn','Salt merchant')],
 portals:[P('millRoad',1,14,'saltRoad',69,4,'Salt Road'),P('millInn',9,9,'millInn',8,11,'Mill Lodge'),P('millWorkshop',28,9,'millWorkshop',6,11,'Merrit’s Workshop'),P('mountain',18,1,'mountainPass',2,28,'Aster mountain pass')],
 inspect:[I('mountainSign',17,2,'Mountain route sign')]
 },
 millInn:{name:'Salt Mill · Mill Lodge',short:'Mill Lodge',w:17,h:14,theme:'inn',region:'asterTown',
 walls:shell(17,14,'wall'),
 objects:[R(2,1,2,3,'bed'),R(5,1,2,3,'bed'),R(9,1,2,3,'bed'),R(13,1,2,2,'shelf'),R(3,7,3,2,'table'),R(2,8,1,1,'stool'),R(7,8,1,1,'stool'),R(8,6,5,4,'rug',{passable:true}),R(15,5,1,2,'fireplace'),R(2,10,1,1,'plant')],
 npcs:[N('innkeeperPell',9,4,'nessa','Pell')],portals:[P('millLodgeExit',8,12,'saltMill',9,10,'Salt Mill')],inspect:[I('millRest',3,3,'Rest at Mill Lodge')]
 },
 millWorkshop:{name:'Salt Mill · Merrit’s Workshop',short:'Merrit’s Workshop',w:14,h:14,theme:'archive',region:'asterTown',
 walls:shell(14,14,'wall'),
 objects:[R(2,1,3,2,'shelf'),R(8,1,4,2,'shelf'),R(8,5,4,1,'counter'),R(2,5,3,1,'desk'),R(2,9,2,1,'barrel'),R(10,9,2,1,'barrel'),R(4,7,5,3,'rug',{passable:true}),R(11,4,1,1,'lamp'),R(1,11,1,1,'plant')],
 npcs:[N('merrit',8,4,'merrit','Merrit')],portals:[P('workshopExit',6,12,'saltMill',28,10,'Salt Mill')],inspect:[I('smithBench',3,5,'Smithing bench')]
 },
 hollowCave1:{name:'Hollow Cavern · Entrance gallery',short:'Cavern I · Entrance',w:30,h:24,theme:'archive',region:'asterCave',floor:1,walls:[...shell(30,24,'wall'),R(7,1,2,8),R(7,13,2,10),R(17,5,2,7),R(17,17,2,6),R(22,8,5,2),R(23,14,6,2)],
 objects:[R(2,4,3,2,'barrel'),feature(11,4,'lamp'),feature(13,14,'lamp'),feature(25,4,'lamp'),feature(25,18,'ore'),feature(12,12,'slate'),R(10,19,3,2,'rug',{passable:true}),R(21,18,2,2,'stalagmite')],
 npcs:[N('caveMiner',5,18,'oren','Miner Sedge')],portals:[P('caveExit',3,22,'saltRoad',23,8,'Salt Road'),P('caveDown2',27,3,'hollowCave2',3,22,'Cavern II · Pools')],inspect:[I('caveIron',25,18,'Mineral cache'),I('caveOneSign',12,12,'Carved warning')]
 },
 hollowCave2:{name:'Hollow Cavern · Luminous pools',short:'Cavern II · Pools',w:34,h:26,theme:'archive',region:'asterCave',floor:2,walls:[...shell(34,26,'wall'),R(10,1,5,8,'water'),R(10,13,5,12,'water'),R(21,4,6,3,'water'),R(20,14,6,4,'water'),R(28,15,3,10),R(7,5,2,16),R(17,1,2,10),R(17,16,2,9)],
 objects:[feature(4,5,'lamp'),feature(16,13,'lamp'),feature(31,5,'lamp'),feature(24,11,'globe'),feature(30,12,'ore'),feature(23,21,'barrel'),R(11,10,3,2,'rug',{passable:true}),R(27,5,2,4,'stalagmite')],
 npcs:[],portals:[P('caveUp1',3,24,'hollowCave1',26,3,'Cavern I'),P('caveDown3',31,3,'hollowCave3',3,23,'Cavern III · Reliquary')],inspect:[I('caveQuartz',30,12,'Glittering quartz pocket'),I('caveTwoSign',24,11,'Pool reflector')]
 },
 hollowCave3:{name:'Hollow Cavern · Buried reliquary',short:'Cavern III · Reliquary',w:36,h:27,theme:'archive',region:'asterCave',floor:3,walls:[...shell(36,27,'wall'),R(7,6,2,16),R(12,2,2,12),R(12,18,2,8),R(22,5,2,17),R(28,5,5,2),R(27,15,8,2),R(17,1,2,5)],
 objects:[R(3,6,2,2,'barrel'),feature(10,4,'lamp'),feature(19,14,'lamp'),feature(26,12,'lamp'),feature(31,10,'globe'),feature(31,23,'barrel'),feature(32,3,'rock'),R(27,9,3,2,'rug',{passable:true}),R(4,20,2,2,'rug',{passable:true}),R(16,21,3,2,'stalagmite')],
 npcs:[],portals:[P('caveUp2',3,25,'hollowCave2',30,3,'Cavern II'),{...P('caveShortcut',33,3,'saltRoad',23,8,'Open passage to Salt Road'),requiresCaveComplete:true}],inspect:[I('caveReliquary',32,3,'Buried reliquary'),I('caveThreeCache',31,23,'Forgotten supply chest')]
 },
 mountainPass:{name:'Aster Reach · Mountain road',short:'Aster Mountain Pass',w:46,h:32,theme:'trail',region:'asterMountain',roads:paths.mountainPass,
 walls:[...shell(46,32,'wall'),R(4,4,13,3,'wall'),R(4,14,13,3,'wall'),R(9,20,9,4,'wall'),R(26,21,18,4,'wall'),R(25,8,11,5,'wall'),R(22,5,2,9,'wall'),R(41,10,4,6,'wall'),R(1,1,6,7,'wall')],
 objects:[R(3,22,4,2,'trees'),R(29,27,4,2,'trees'),R(8,18,3,2,'trees'),R(34,2,3,2,'trees'),R(41,26,3,2,'trees'),R(4,9,3,2,'flowers'),R(23,17,3,2,'flowers'),R(15,25,3,2,'flowers'),bench(17,27),bench(35,18),feature(23,26,'lamp'),feature(39,8,'lamp'),feature(20,11,'lamp'),feature(9,9,'globe'),feature(12,9,'slate'),feature(36,14,'ore'),R(7,8,2,1,'rug',{passable:true})],
 npcs:[N('riven',38,18,'riven','Riven the surveyor'),N('mountainPilgrim',17,26,'sera','Mountain pilgrim')],
 portals:[P('mountainBack',1,28,'saltMill',18,2,'Salt Mill')],inspect:[I('passOre',36,14,'Loose iron seam'),I('observatoryMirror',9,9,'Abandoned observatory mirror'),I('summitMarker',12,9,'Summit survey mark')]
 }
}
export const CHAPTER2_PALETTES={
 lysa:{skin:'#996c52',skinHi:'#d5a579',hair:'#513d38',hairHi:'#887060',coat:'#426b73',hi:'#89c0c1',shadow:'#273d43',trim:'#e2c580'},
 merrit:{skin:'#bc8761',skinHi:'#e3ba89',hair:'#675546',hairHi:'#9e8c68',coat:'#925943',hi:'#d18c67',shadow:'#583e38',trim:'#e8cc8d'},
 riven:{skin:'#c09981',skinHi:'#f0bd91',hair:'#3e3046',hairHi:'#765c87',coat:'#42627c',hi:'#809db9',shadow:'#2c3d59',trim:'#c7cfac'},
 joss:{skin:'#8b5c44',skinHi:'#ce9267',hair:'#40352c',hairHi:'#6e6048',coat:'#807047',hi:'#bcad73',shadow:'#4c472f',trim:'#9ad7c4'}
}
export const CHAPTER2_ENEMIES={
 'road-raider':{name:'Road collector',hp:52,power:7,charge:11,coins:8,xp:9,art:'rust-mite',theme:'shade',intent:'The collector steadies their stance.'},
 'cave-keeper':{name:'Cavern Keeper',hp:78,power:9,charge:15,coins:15,xp:18,art:'watcher',theme:'watcher',intent:'Amber light pulses through the stone.'},
 'survey-sentinel':{name:'Survey Sentinel',hp:88,power:10,charge:16,coins:18,xp:22,art:'watcher',theme:'watcher',intent:'The survey instrument rises from its cradle.'}
}
const empty=()=>({stage:0,raider:false,cache:false,ore:false,caveIron:false,caveQuartz:false,caveChest:false,caveBoss:false,caveReward:false,caveQuest:false,caveQuestDone:false,passOre:false,sentinel:false,choice:null,complete:false})
const get=s=>s.story.chapter2??=empty()
export const chapter2View=s=>s.story.chapter2||empty()
const bridgeQuest=c=>c.bridgeQuest||{stage:0,west:false,east:false};
const surveyQuest=c=>c.surveyQuest||{stage:0};
export function chapter2OptionalJournal(s){
 const c=chapter2View(s),b=bridgeQuest(c),q=surveyQuest(c),out=[];
 if(b.stage)out.push({id:'bridge-ledger',title:'A bridge between neighbours',status:b.stage===4?'completed':'active',
  objective:b.stage===1?'Inspect both crossing survey posts: '+(!b.west?'west crossing, ':'west checked, ')+(!b.east?'east crossing.':'east checked.'):b.stage===2?'Take the repair report to the mill porter in Salt Mill.':b.stage===3?'Return the replacement fittings to the Bridge keeper on Salt Road.':'Both crossing repairs have been arranged, and the neighbours can share supplies again.',
  where:b.stage===2?'Salt Mill':'Salt Road',step:b.stage,total:3,reward:'9 crowns · 1 Quartz shard · 5 XP'});
 if(q.stage)out.push({id:'high-road-survey',title:'A light on the high road',status:q.stage===4?'completed':'active',
  objective:q.stage===1?'Speak to the mountain pilgrim on Aster Mountain Pass (the route opens after talking to Warden Lysa).':q.stage===2?'Find the summit survey mark on the western high route. Read the mark and compare it with the pilgrim’s instructions.':q.stage===3?'Return your corrected bearing to the Survey runner on Salt Road.':'The corrected survey will guide future travellers past the dangerous terraces.',
  where:q.stage===3||q.stage===4?'Salt Road':'Aster Mountain Pass',step:q.stage,total:3,reward:'8 crowns · 1 Iron scrap · 1 River tonic · 5 XP'});
 return out;
}
export const chapter2PortalVisible=(s,p)=>!p.requiresCaveComplete||!!(s.story.chapter2?.caveBoss&&s.story.chapter2?.caveReward);
export const chapter2Valid=s=>!s.story.chapter2||(Number.isInteger(s.story.chapter2.stage)&&s.story.chapter2.stage>=0&&s.story.chapter2.stage<=6&&(!s.story.chapter2.choice||['witness','protect'].includes(s.story.chapter2.choice))&&(!s.battle||s.battle.region!=='chapter2'||!!CHAPTER2_ENEMIES[s.battle.enemyId]))
const advance=(s,n)=>get(s).stage=Math.max(get(s).stage,n)
const objective=[
 ['A chart beyond the river','Take the new Salt Road departure at the southeast edge of Brackenford, then travel to Salt Mill.'],
 ['A town in white stone','Reach Salt Mill at the far northeast end of the route and speak to Warden Lysa.'],
 ['The missing survey','Leave Salt Mill by the north path and meet Riven on the mountain road.'],
 ['The mirror above the clouds','Find the abandoned observatory mirror on the western high route.'],
 ['The mirror above the clouds','Examine the observatory mirror again to recover its message.'],
 ['A record worth keeping','Return to Warden Lysa in Salt Mill.'],
 ['Chapter II complete','Chapter II is complete. Explore the routes, optional cavern or settlements. Chapter III is not available yet.']
]
export function chapter2Objective(s){const q=objective[chapter2View(s).stage];return {title:q[0],text:q[1],where:chapter2View(s).stage===0?'Brackenford':chapter2View(s).stage===1||chapter2View(s).stage>=5?'Salt Mill':'Aster Mountain Pass'}}
export function chapter2Info(s){const c=chapter2View(s);return {index:2,title:'CHAPTER II · THE SALT ROAD',region:'Aster Reach',stage:c.stage,completed:c.complete}}
export const chapter2Available=s=>!!s.story.river?.completed
const begin=(s,id)=>{s.dialog={id,line:0};s.event='Conversation';return true}
const give=(s,item,n=1)=>grantLoot(s,item,n)
const optionalOffer=[{id:'accept',label:'I can help'},{id:'leave',label:'Not now'}];
const d=(speaker,portrait,lines,end=null,options=null)=>({speaker,portrait,lines,...(end?{end}:{}),...(options?{options}:{})})
export const CHAPTER2_DIALOGS={
 saltLocked:d('Cael','cael',['Elen is still waiting for our report. I should finish the river work before leaving.']),
 saltDeparture:d('Taran','taran',['Elen’s chart marks Salt Mill to the northeast. The lantern route is long, so use the road signs and rest when you need to.','The caverns are off the northwestern fork. We do not need to enter them to find Mira.']),
 joss:d('Joss','joss',['I have walked this road since morning. If you see an old satchel by the stall, take the tools inside; its owner has gone on ahead.']),
 roadKeeper:d('Bridge keeper','elen',['Two dry crossings span the stream. The eastern bridge leads straight toward the mill.','The floods twisted the fittings on both crossings. The mill supplies are ready, but I cannot leave my post. Will you inspect both survey posts so we know which repairs to order?'],'bridgeAccept',optionalOffer),
 bridgeKeeperWait:d('Bridge keeper','elen',['Please check both survey posts. You will find one at the north bank of the west crossing and one at the south bank of the east crossing.']),
 bridgeKeeperPorter:d('Bridge keeper','elen',['The reports are ready. Take them to the mill porter in Salt Mill; they can arrange the right fittings.']),
 bridgeKeeperFinish:d('Bridge keeper','elen',['Perfect. The mill can supply both sets without shutting the crossings. The cottages and the mill need one another; now the keeper has a proper repair plan. Please take this for your trouble.'],'bridgeFinish'),
 bridgeKeeperDone:d('Bridge keeper','elen',['The mill porter sent word that the supplies are on their way. Thank you for keeping the road open.']),
 bridgePostIdle:d('Cael','cael',['A crossing survey post. The Bridge keeper probably maintains these.']),
 bridgePostWest:d('Cael','cael',['The west crossing has a cracked foot on its lower rail. I will mark that we need two new iron brackets.'],'bridgeWest'),
 bridgePostEast:d('Cael','cael',['The east crossing’s pegs have shifted, but its support posts are sound. Replacement pegs should be enough.'],'bridgeEast'),
 bridgePostDone:d('Cael','cael',['We already recorded this crossing.']),
 bridgePorterSupply:d('Mill porter','bram',['Two iron brackets for the west, oak pegs for the east. Good catch: the last supply ledger had the crossings reversed.','Here is the package and a corrected report. Please give them to the keeper.'],'bridgeSupply'),
 caveTraveller:d('Cave traveller','renn',['I left my survey case in the third cavern gallery. The keeper scared me away. Would you look for it? It is not worth your life.'], 'acceptCave',[{id:'accept',label:'Look for the case'},{id:'leave',label:'Not now'}]),
 caveTravellerWait:d('Cave traveller','renn',['The case is by the deepest reliquary. Be careful.']),
 caveTravellerReturn:d('Cave traveller','renn',['You found it! Thank you. Take this ferryman’s pole; it is tougher than it looks.'], 'returnCase'),
 caveTravellerDone:d('Cave traveller','renn',['I have everything I need. Take care out on the road.']),
 caveMiner:d('Miner Sedge','oren',['Look out for the loose stones. The far tunnel leads down. Keep an eye on your health and retreat if you need to.']),
 saltScout:d('Survey runner','ada',['The road forks by the lanterns. Salt Mill is northeast; follow the pale paving.','My trail notes disagree with the old summit marks. A pilgrim on the mountain road knows how the terrace lanterns were aligned. Will you help me correct the route?'],'surveyAccept',optionalOffer),
 surveyScoutWait:d('Survey runner','ada',['Speak to the mountain pilgrim first; the old marks have a meaning beyond their arrows.']),
 surveyScoutMark:d('Survey runner','ada',['Use the pilgrim’s advice at the summit survey mark, then bring me the corrected bearing.']),
 surveyScoutFinish:d('Survey runner','ada',['The reflection points east, not west. That explains the missing travellers: we marked the wrong terrace! I will send the corrected chart to Salt Mill. Take these supplies.'],'surveyFinish'),
 surveyScoutDone:d('Survey runner','ada',['The chart is corrected. The old terraces should be much safer for new travellers.']),
 surveyPilgrim:d('Mountain pilgrim','sera',['The old survey marks read by reflection. Carved arrows face away from the direction of the lantern light.','At the western summit marker, reverse the carved arrow to find the safe route.'],'surveyPilgrim'),
 surveyMarkQuestion:d('Cael','cael',['The carved arrow points west across the broken terrace. The pilgrim said the bearing was written in reflection. Which way should the route be marked?'],'surveyMark',[{id:'east',label:'East, reverse the arrow'},{id:'west',label:'West, follow the arrow'}]),
 surveyMarkWrong:d('Iona','iona',['That takes us toward the broken terrace. The pilgrim told us to reverse the carved arrow. Let us inspect it again.']),
 surveyMarkDone:d('Cael','cael',['Our corrected bearing points east. The Survey runner can use this.']),
 roadRaider:d('Road collector','oren',['The survey order stopped paying for this road. I’ve been collecting my own toll.','I could let you through, but I think one of you has a map worth taking.'], 'raiderFight',[{id:'stand',label:'Stand your ground'},{id:'leave',label:'Walk away'}]),
 raiderDone:d('Road collector','oren',['Keep your map. I have enough scars for one afternoon.']),
 wardenLysa:d('Warden Lysa','lysa',['Taran! So you carried the Brackenford chart here after all. Mira passed through before sunrise.','She left a survey mark in the hills. Riven, one of the old surveyors, knows the mountain road. Show them your compass.','You can rest at the Lodge or equip yourself at Merrit’s workshop first.'], 'lysa'),
 lysaWait:d('Warden Lysa','lysa',['Riven knows the abandoned survey instruments. Take the north path.']),
 lysaReturn:d('Warden Lysa','lysa',['Mira took the northern ferry route after the storm. The bearing gives us the next direction, though the passage is closed for now.','I will keep this safe. We can follow the next clue another day. The mountain paths stay open if you want to return.'], 'lysaComplete'),
 lysaDone:d('Warden Lysa','lysa',['Our doors remain open. You are welcome to explore or return along the lantern road.']),
 millPorter:d('Mill porter','bram',['The lodge is on the northwest street; Merrit repairs gear across the square.']),
 millChild:d('Pip','lark',['The waterwheel turns all night. I heard a bell once, but nobody else did.']),
 millMerchant:d('Salt merchant','renn',['Merrit has the trading ledger. I only deal in bulk salt.']),
 innkeeperPell:d('Pell','nessa',['A bed and a warm meal are four crowns. Sleep for eight hours?'], 'millRest',[{id:'rest',label:'Sleep 8h · 4 crowns'},{id:'leave',label:'Not now'}]),
 millRest:d('Pell','nessa',['A bed and a warm meal are four crowns. Sleep for eight hours?'], 'millRest',[{id:'rest',label:'Sleep 8h · 4 crowns'},{id:'leave',label:'Not now'}]),
 poorRest:d('Pell','nessa',['I cannot cover the meal just now. The benches outside are free.']),
 riven:d('Riven','riven',['That compass... I recognise the symbol from old survey stations in the foothills.','Mira came searching for it. The survey mark on your compass matches one of our oldest instruments. I do not know why Mira had it.','The observatory mirror is west of this path, beyond the old terraces. Its bearings may tell us which village Mira visited next.'], 'riven'),
 rivenRepeat:d('Riven','riven',['The mirror is west along the upper road. Do not trust the summit markings without inspecting it.']),
 mountainPilgrim:d('Mountain pilgrim','sera',['The summit stones catch the evening light. Follow the roads; the cliffs are not safe to cross.']),
 mirrorEarly:d('Cael','cael',['Iona, there is a notch in this mirror. I should speak to Riven before trying it.']),
 mirrorGuarded:d('Iona','iona',['Something has disturbed the reflector. The survey sentinel still has enough power to defend the mirror.'], 'sentinelFight'),
 mirrorChoice:d('Cael','cael',['Mira’s mark. She has scratched a bearing beneath the calibration lines.','The bearing points beyond these foothills. There is also a list of travelers sheltered by an old mill worker. We can carry a copy to Lysa, or seal the names to keep them private.'], 'mirrorChoice',[{id:'witness',label:'Take a copy to Lysa'},{id:'protect',label:'Seal the names safely'}]),
 mirrorDone:d('Cael','cael',['We have the message. Back to Salt Mill.']),
 caveGuard:d('Cael','cael',['An old keeper blocks the reliquary. This was never on Elen’s chart. We can leave or confront it.'], 'caveFight',[{id:'fight',label:'Challenge the keeper'},{id:'leave',label:'Leave it'}]),
 cavePrize:d('Iona','iona',['The keeper is quiet. Inside the reliquary: survey fragments and a little quartz.'], 'cavePrize'),
 caveEmpty:d('Cael','cael',['The reliquary is empty now.']),
 roadCache:d('Cael','cael',['A worker’s satchel. The tools inside are still usable.'], 'roadCache'),
 roadOre:d('Cael','cael',['A mineral seam catches the light. There is usable ore here.'], 'roadOre'),
 caveIron:d('Cael','cael',['Iron scrap and a little glass are wrapped in cloth.'], 'caveIron'),
 caveQuartz:d('Cael','cael',['The pocket holds several clear quartz shards.'], 'caveQuartz'),
 caveChest:d('Cael','cael',['A supply chest. A tonic, a piece of iron and a tarnished miner’s keepsake survive the damp. A trader may value the keepsake.'], 'caveChest'),
 passOre:d('Cael','cael',['The mountain seam has yielded workable iron.'], 'passOre'),
 emptyCache:d('Cael','cael',['I have already taken what was useful.']),
 roadSign:d('Road sign',null,['Salt Mill ↗ · Brackenford southwest. Rest shelter northwest.']),
 caveSign:d('Cavern sign',null,['Hollow Cavern north. Three galleries below. Optional route.']),
 millSign:d('Road sign',null,['Salt Mill northeast. Main paved road.']),
 mountainSign:d('Route sign',null,['Aster Mountain Pass north. Survey station west of the high road.']),
 caveOneSign:d('Warning stone',null,['The second gallery floods after heavy rain. Follow the dry crossing.']),
 caveTwoSign:d('Pool reflector',null,['The deep gallery lies beyond the eastern wall.']),
 summitMarker:d('Summit mark',null,['The mirror is the true survey anchor.']),
 merrit:d('Merrit','merrit',['Tools, provisions and repairs. My bench is beside the window.']),
 smithBench:d('Workbench',null,['Merrit can help you here.'])
}
function start(s,id){const q=CHAPTER2_ENEMIES[id];s.battle={region:'chapter2',enemyId:id,name:q.name,hp:q.hp,maxHp:q.hp,guard:false,turn:0,charging:false,intent:q.intent,log:q.intent};makeFormation(s,q);s.event='Encounter!';return true}
export function chapter2Interaction(s,id){
 const c=chapter2View(s),b=bridgeQuest(c),q=surveyQuest(c);
 if(id==='roadKeeper')return begin(s,b.stage===4?'bridgeKeeperDone':b.stage===3?'bridgeKeeperFinish':b.stage===2?'bridgeKeeperPorter':b.stage===1?'bridgeKeeperWait':'roadKeeper');
 if(id==='westBridgeSurvey'||id==='eastBridgeSurvey')return begin(s,b.stage===0?'bridgePostIdle':b.stage>=2||(id==='westBridgeSurvey'?b.west:b.east)?'bridgePostDone':id==='westBridgeSurvey'?'bridgePostWest':'bridgePostEast');
 if(id==='millPorter'&&b.stage===2)return begin(s,'bridgePorterSupply');
 if(id==='saltScout')return begin(s,q.stage===4?'surveyScoutDone':q.stage===3?'surveyScoutFinish':q.stage===2?'surveyScoutMark':q.stage===1?'surveyScoutWait':'saltScout');
 if(id==='mountainPilgrim'&&q.stage===1)return begin(s,'surveyPilgrim');
 if(id==='summitMarker'&&q.stage>=2)return begin(s,q.stage===2?'surveyMarkQuestion':'surveyMarkDone');
 const cache={jossCache:['cache','roadCache'],roadOre:['ore','roadOre'],caveIron:['caveIron','caveIron'],caveQuartz:['caveQuartz','caveQuartz'],caveThreeCache:['caveChest','caveChest'],passOre:['passOre','passOre']}[id]
 if(cache)return begin(s,c[cache[0]]?'emptyCache':cache[1])
 if(id==='roadRaider')return begin(s,c.raider?'raiderDone':'roadRaider')
 if(id==='wardenLysa')return begin(s,c.stage>=6?'lysaDone':c.stage===5?'lysaReturn':c.stage>=2?'lysaWait':'wardenLysa')
 if(id==='riven')return begin(s,c.stage>=3?'rivenRepeat':'riven')
 if(id==='observatoryMirror')return begin(s,c.stage<3?'mirrorEarly':c.stage>=5?'mirrorDone':c.sentinel?'mirrorChoice':'mirrorGuarded')
 if(id==='caveTraveller')return begin(s,c.caveQuestDone?'caveTravellerDone':s.inventory['Lost survey case']?'caveTravellerReturn':c.caveQuest?'caveTravellerWait':'caveTraveller')
 if(id==='caveReliquary')return begin(s,c.caveReward?'caveEmpty':c.caveBoss?'cavePrize':'caveGuard')
 if(CHAPTER2_DIALOGS[id])return begin(s,id)
 return null
}
export function chapter2PortalGuard(s,p){
 if(!chapter2PortalVisible(s,p))return false;
 if(p.id==='saltDeparture'&&!chapter2Available(s))return begin(s,'saltLocked');
 if(p.id==='mountain'&&chapter2View(s).stage<2)return begin(s,'lysaWait')
 return null
}
export function chapter2AfterVisit(s,from,p){
 if(s.map==='saltRoad'&&chapter2View(s).stage===0){advance(s,1);return begin(s,'saltDeparture')}
 return false
}
export function chapter2FinishDialogue(s,d,choice,id){
 if(!CHAPTER2_DIALOGS[id]?.end)return false;const c=get(s),h=s.hero;
 switch(d.end){
 case 'bridgeAccept':if(choice==='accept'&&!bridgeQuest(c).stage){c.bridgeQuest={stage:1,west:false,east:false};s.event='Optional quest accepted · A bridge between neighbours.'}return true;
 case 'bridgeWest':case 'bridgeEast':{const b=c.bridgeQuest;if(b?.stage===1){b[d.end==='bridgeWest'?'west':'east']=true;if(b.west&&b.east)b.stage=2;s.event=b.stage===2?'Both crossing reports complete. Visit the mill porter.':'Crossing report added.'}return true}
 case 'bridgeSupply':if(c.bridgeQuest?.stage===2){c.bridgeQuest.stage=3;s.event='Repair package ready. Return to the Bridge keeper.'}return true;
 case 'bridgeFinish':if(c.bridgeQuest?.stage===3){c.bridgeQuest.stage=4;h.gold+=9;give(s,'Quartz shard');awardXP(s,5);s.event='Optional quest complete · 9 crowns · 1 Quartz shard · 5 XP.'}return true;
 case 'surveyAccept':if(choice==='accept'&&!surveyQuest(c).stage){c.surveyQuest={stage:1};s.event='Optional quest accepted · A light on the high road.'}return true;
 case 'surveyPilgrim':if(c.surveyQuest?.stage===1){c.surveyQuest.stage=2;s.event='Check the summit mark and reverse its carved arrow.'}return true;
 case 'surveyMark':if(c.surveyQuest?.stage===2){if(choice==='east'){c.surveyQuest.stage=3;s.event='Bearing corrected. Return to the Survey runner.'}else return begin(s,'surveyMarkWrong')}return true;
 case 'surveyFinish':if(c.surveyQuest?.stage===3){c.surveyQuest.stage=4;h.gold+=8;give(s,'Iron scrap');give(s,'River tonic');awardXP(s,5);s.event='Optional quest complete · 8 crowns · Iron scrap · River tonic · 5 XP.'}return true;
 case 'raiderFight':if(choice==='stand'&&!c.raider)return start(s,'road-raider');return true;
 case 'lysa':advance(s,2);return true
 case 'riven':advance(s,3);return true
 case 'sentinelFight':if(c.stage===3&&!c.sentinel)return start(s,'survey-sentinel');return true
 case 'mirrorChoice':if(c.stage===4&&c.sentinel){c.choice=choice;advance(s,5);return true}return true
 case 'lysaComplete':if(c.stage===5&&!c.complete){c.complete=true;advance(s,6);h.gold+=10;awardXP(s,8);give(s,'Foothill compass blade');s.event='Chapter II complete · Foothill compass blade · 10 crowns · 8 XP'}return true
 case 'acceptCave':if(choice==='accept')c.caveQuest=true;return true
 case 'returnCase':if(s.inventory['Lost survey case']&&!c.caveQuestDone){delete s.inventory['Lost survey case'];c.caveQuestDone=true;const reward=give(s,'Ridgewood pole');awardXP(s,4);s.event='Optional quest complete · '+lootLabel(reward)+'.'}return true
 case 'caveFight':if(choice==='fight'&&!c.caveBoss)return start(s,'cave-keeper');return true
 case 'cavePrize':if(c.caveBoss&&!c.caveReward){c.caveReward=true;give(s,'Quartz shard',3);give(s,'Silt crystal',1);give(s,'Iron scrap',2);give(s,'Lost survey case');s.event='Reliquary recovered. A passage opens beside it, leading back to Salt Road.'}return true
 case 'millRest':if(choice==='rest'){if(!canSleep(s)){s.event=sleepWaitText(s);return true;}if(h.gold<4)return begin(s,'poorRest');const window=sleepWindow(s);if(!sleepClimate(s))return true;h.gold-=4;restoreParty(s);syncClimatePhase(s);s.event='Slept 8 hours at Mill Lodge · '+window.from+' → '+window.to+'.'}return true
 default:{
  const rewards={roadCache:['cache',[['Iron scrap',1],['River tonic',1],['Lantern turnip seed',1]]],roadOre:['ore',[['Iron scrap',2]]],caveIron:['caveIron',[['Iron scrap',3],['River glass',1]]],caveQuartz:['caveQuartz',[['Quartz shard',3]]],caveChest:['caveChest',[['Iron scrap',1],['River tonic',1],['Miner’s keepsake',1]]],passOre:['passOre',[['Iron scrap',2]]]};
  const pair=rewards[d.end];if(!pair)return false;if(!c[pair[0]]){c[pair[0]]=true;for(const [item,n] of pair[1])give(s,item,n);s.event='Supplies recovered.'}return true
 }
 }
}
export function chapter2BattleAction(s,action,item,actor,target,turn){
 const b=s.battle,q=CHAPTER2_ENEMIES[b?.enemyId];if(!q||b.region!=='chapter2')return false
 const result=resolveTurn(s,action,item,actor,target,q,turn);if(!result)return false;if(result==='continue')return true
 finishBattle(s,result);const c=get(s),h=s.hero
 if(result==='victory'){
  reviveAfterVictory(s);let key=b.enemyId==='road-raider'?'raider':b.enemyId==='cave-keeper'?'caveBoss':'sentinel';
  if(!c[key]){c[key]=true;h.gold+=q.coins;awardXP(s,q.xp,b);if(key==='raider')give(s,'Iron scrap',2);if(key==='sentinel'){give(s,'Quartz shard',1);advance(s,4)}if(key==='caveBoss')give(s,'Silt crystal',1);}
  s.event='Victory · '+q.coins+' crowns · '+q.xp+' XP.';return true
 }
 if(result==='flee'&&s.map!=='hollowCave3'){s.event='Retreated safely. You can retry or leave.';return true}
 if(result==='defeat'){recoverParty(s);h.hp=Math.max(h.hp,Math.min(20,h.maxHp))}
 const retreat=b.enemyId==='road-raider'?[s.map,23,40]:b.enemyId==='cave-keeper'?['hollowCave3',3,23]:['mountainPass',2,28];
 [s.map,h.x,h.y]=retreat;s.event='Retreated safely. You can retry or leave.';return true
}
