import {fitTownVenues} from './venue-layout.mjs';
import {installTailors,relocateTailors,tailorInteraction} from './tailor-maps.mjs';
import {validExtraCampaign} from './chronicle/extra-campaign.mjs';
import * as IC from './iona-campaign.mjs';
import ionaReflection from './iona-reflection.mjs';
IC.installReflection(ionaReflection);
import {freshClimate,climateValid,canSleep,sleepWaitText,sleepWindow} from './campaign-climate.mjs';
import * as CAB from './fishing-cabinet.mjs';
import * as CIV from './future-civilians.mjs';
import * as FC from './future-consequences.mjs';
import {installFutureTownArchitecture} from './future-town-architecture.mjs';
import * as FM from './future-mounts.mjs';
import * as FFX from './future-field.mjs';
import * as FT from './future-twelve-adapter.mjs';
import {installFutureEconomyMaps} from './future-economy-hooks.mjs';
import * as FUT from './future-runtime.mjs';
import * as VENT from './field-ventures.mjs';
import * as MUS from './museum-archive.mjs';
import * as ST from './story-episodes.mjs';
import * as TW from './tavern-game.mjs';
import * as RF from './expedition-refuge.mjs';
import * as PHASE from './world-phase.mjs';
import * as SV from './survey-trails.mjs';
import * as FISH from './fishing.mjs';
import * as DW from './depth-world.mjs';
import {guideValid} from './progressive-guide.mjs';
import * as BOND from './bonding.mjs';
import * as KN from './creature-knowledge.mjs';
import * as BLD from './progression-builds.mjs';
import * as F from './field-abilities.mjs';
import * as LT from './living-towns.mjs';
import * as H from './living-hunts.mjs';
import * as DEEP from './deep-dungeons.mjs';
import * as CP from './camping.mjs';
import * as MAST from './equipment-mastery.mjs';
import {makeFormation} from './battle-formation.mjs';
import {COAST_MAPS,COAST_DIALOGS,COAST_PALETTES,coastMapChapter,coastInfo,coastObjective,coastValid,coastPortalGuard,coastPortalVisible,coastAfterVisit,coastInteraction,coastFinish,coastJournal} from './chapter567.mjs';
import {CHAPTER3_MAPS,CHAPTER3_DIALOGS,CHAPTER3_PALETTES,chapter3Available,chapter3Info,chapter3Objective,chapter3Interaction,chapter3PortalGuard,chapter3AfterVisit,chapter3FinishDialogue,chapter3Valid,chapter3OptionalJournal} from './chapter3.mjs';
import {CHAPTER4_MAPS,CHAPTER4_DIALOGS,CHAPTER4_PALETTES,chapter4Available,chapter4Info,chapter4Objective,chapter4Interaction,chapter4PortalGuard,chapter4AfterVisit,chapter4FinishDialogue,chapter4Valid,chapter4OptionalJournal,chapter4PortalVisible} from './chapter4.mjs';
import {chapter34BattleAction,chapter34BattleValid} from './chapter34-combat.mjs';
import {MOSSBACK_DIALOGS,mossbackInteraction,mossbackFinishDialogue,mossbackValid,mossbackJournal,ensureMountContext} from './mossback.mjs';
import {CHAPTER2_MAPS,CHAPTER2_DIALOGS,CHAPTER2_PALETTES,chapter2Available,chapter2Info,chapter2Objective,chapter2Interaction,chapter2PortalGuard,chapter2AfterVisit,chapter2FinishDialogue,chapter2BattleAction,chapter2Valid,chapter2View,chapter2PortalVisible,chapter2OptionalJournal} from './chapter2.mjs';
import {craftInteract} from './salt-trade.mjs';
import {wildAfterMove,wildBattleAction,wildValid} from './wild-encounters.mjs';
import {createSideQuestEngine,validSideState,registerLivingQuests} from './sidequests.mjs';
import {installLivingSocial,livingInteract,livingValid,livingMap,livingAfterVisit} from './living-social.mjs';
import {ensureDiscovery} from './cartographer.mjs';
export function ensureMapDiscovery(s){return ensureDiscovery(s,MAPS)}
import {farmValid,farmInteract} from './rpg-farm.mjs';
export {FARM_META as ITEM_META} from './rpg-farm.mjs';
import {RIVER_MAPS,RIVER_PALETTES,RIVER_DIALOGS,RIVER_EQUIPMENT,RIVER_ITEM_META,riverValid,riverObjective,chapterInfo as riverChapterInfo,riverInteraction,riverPortalGuard,riverAfterVisit,riverAfterMove,riverFinishDialogue,awardXP,riverBattleAction,consumeRiverFood,riverView} from './riverlands.mjs';
import {PARTY_EQUIPMENT,ensureParty,partyValid,partyMembers,memberInventory,memberEquipment,memberStats,equip,unequip,transferItem,useFood,availableFood as partyFood,equipmentStats as partyStats,battleView,resolveTurn,finishBattle,reviveAfterVictory,recoverParty,restoreParty} from './party.mjs';
export {RIVER_ITEM_META,riverView,partyMembers,memberInventory,memberEquipment,memberStats,equip,unequip,transferItem,useFood,battleView};
export const availableFood=partyFood,equipmentStats=partyStats;
export const T=24;
const rect=(x,y,w,h,kind,extra={})=>({x,y,w,h,kind,...extra});
const npc=(id,x,y,palette,name,patrol=[])=>({id,x,y,palette,name,patrol});
const portal=(id,x,y,to,tx,ty,label)=>({id,x,y,to,tx,ty,label});
export const MAPS={
 ...RIVER_MAPS,...CHAPTER2_MAPS,...CHAPTER3_MAPS,...CHAPTER4_MAPS,...COAST_MAPS,
 room:{name:'The Lantern Inn · Upstairs',short:'Guest room',w:13,h:10,theme:'room',walls:[
 rect(0,0,13,1,'wall'),rect(0,0,1,10,'wall'),rect(12,0,1,10,'wall'),rect(0,9,6,1,'wall'),rect(7,9,6,1,'wall')],
 objects:[rect(2,2,2,3,'bed'),rect(7,1,3,2,'wardrobe'),rect(1,1,1,1,'window'),rect(5,1,2,1,'window'),rect(9,4,2,1,'desk'),rect(1,5,1,2,'shelf'),rect(3,6,4,2,'rug',{passable:true}),rect(10,7,1,1,'plant'),rect(8,5,1,1,'stool')],
 npcs:[],portals:[portal('stairs',6,9,'inn',5,2,'Downstairs')],inspect:[{id:'map',x:9,y:4,label:'Charcoal map'},{id:'lanternRest',x:3,y:3,label:'Rest at the Lantern Inn'}]},
 inn:{name:'The Lantern Inn',short:'Lantern Inn',w:17,h:13,theme:'inn',walls:[rect(0,0,17,1,'wall'),rect(0,0,1,13,'wall'),rect(16,0,1,13,'wall'),rect(0,12,8,1,'wall'),rect(9,12,8,1,'wall')],
 objects:[rect(2,2,2,1,'barrel'),rect(8,3,7,1,'counter'),rect(11,1,3,2,'shelf'),rect(3,5,3,2,'table'),rect(3,4,1,1,'stool'),rect(6,5,1,1,'stool'),rect(3,7,1,1,'stool'),rect(11,8,3,2,'table'),rect(10,8,1,1,'stool'),rect(14,8,1,1,'stool'),rect(11,10,1,1,'stool'),rect(6,8,4,3,'rug',{passable:true}),rect(2,10,1,1,'plant'),rect(1,8,1,1,'window'),rect(15,1,1,2,'fireplace')],
 npcs:[npc('nessa',10,4,'nessa','Nessa'),npc('orenInn',5,8,'oren','Oren')],portals:[portal('up',5,1,'room',6,8,'Upstairs'),portal('street',8,12,'town',6,10,'Market street')],inspect:[{id:'notice',x:14,y:3,label:'A weathered notice'}]},
 town:{name:'Meridian · Lantern Quarter',short:'Lantern Quarter',w:36,h:24,theme:'town',walls:[rect(0,0,36,1,'hedge'),rect(0,0,1,24,'hedge'),rect(35,0,1,24,'hedge'),rect(0,23,17,1,'hedge'),rect(19,23,17,1,'hedge')],
 objects:[rect(2,2,8,7,'house',{variant:'inn',name:'LANTERN INN',doorX:6}),rect(21,2,10,7,'house',{variant:'archive',name:'ARCHIVE',doorX:26}),rect(3,17,9,5,'house',{variant:'bakery',name:'MILO’S BAKERY',doorX:7}),
 rect(1,11,3,2,'stall',{variant:'red'}),rect(23,12,3,2,'stall',{variant:'green'}),rect(15,10,3,3,'fountain'),rect(11,3,2,2,'trees'),rect(19,2,2,2,'trees'),rect(32,2,2,4,'trees'),rect(2,15,2,1,'flowers'),rect(32,11,2,2,'trees'),rect(32,17,2,2,'trees'),rect(26,18,5,4,'garden'),rect(13,18,2,1,'bench'),rect(20,18,2,1,'bench'),rect(12,5,2,1,'flowers'),rect(5,14,3,1,'flowers'),rect(28,10,2,1,'flowers'),rect(19,8,1,1,'lamp'),rect(12,10,1,1,'lamp'),rect(20,15,1,1,'lamp'),rect(13,21,1,1,'lamp'),rect(31,15,1,1,'lamp'),rect(14,2,4,5,'bellTower'),rect(18,5,1,1,'slate')],
 npcs:[npc('lark',12,13,'lark','Lark',[[12,13],[13,13],[13,14],[12,14]]),npc('ada',19,21,'ada','Ada'),npc('miloStreet',9,15,'milo','Milo'),npc('oren',22,15,'oren','Oren',[[22,15],[22,16],[21,16],[21,15]])],
 portals:[portal('inn',6,9,'inn',8,11,'Lantern Inn'),portal('archive',26,9,'archive',7,11,'City Archive'),portal('bakery',7,22,'bakery',5,8,'Milo’s Bakery'),portal('gate',17,23,'trail',9,2,'River Gate')],
 inspect:[{id:'slate',x:18,y:5,label:'The Bell slate'},{id:'fountain',x:16,y:12,label:'The fountain'}]},
 archive:{name:'The City Archive',short:'City Archive',w:16,h:13,theme:'archive',walls:[rect(0,0,16,1,'wall'),rect(0,0,1,13,'wall'),rect(15,0,1,13,'wall'),rect(0,12,7,1,'wall'),rect(8,12,8,1,'wall')],
 objects:[rect(2,1,3,2,'shelf'),rect(6,1,3,2,'shelf'),rect(10,1,4,2,'shelf'),rect(2,5,2,3,'shelf'),rect(12,5,2,3,'shelf'),rect(6,6,4,2,'desk'),rect(6,9,3,2,'rug',{passable:true}),rect(14,9,1,1,'plant'),rect(9,3,1,1,'globe'),rect(5,4,1,1,'stool')],
 npcs:[npc('iona',8,5,'iona','Iona')],portals:[portal('exit',7,12,'town',26,10,'Street')],inspect:[{id:'ledger',x:6,y:6,label:'The name ledger'}]},
 bakery:{name:'Milo’s Bakery',short:'Milo’s Bakery',w:12,h:10,theme:'bakery',walls:[rect(0,0,12,1,'wall'),rect(0,0,1,10,'wall'),rect(11,0,1,10,'wall'),rect(0,9,5,1,'wall'),rect(6,9,6,1,'wall')],
 objects:[rect(2,1,3,2,'oven'),rect(6,2,4,1,'counter'),rect(2,5,3,2,'table'),rect(4,5,1,1,'stool'),rect(8,7,1,1,'plant'),rect(7,1,3,1,'shelf')],
 npcs:[npc('milo',8,3,'milo','Milo')],portals:[portal('exit',5,9,'town',7,22,'Street')],inspect:[]},
 trail:{name:'River Gate · North Causeway',short:'North Causeway',w:24,h:15,theme:'trail',walls:[rect(0,0,8,1,'hedge'),rect(10,0,14,1,'hedge'),rect(0,0,1,15,'hedge'),rect(23,0,1,15,'hedge'),rect(0,14,24,1,'hedge'),rect(0,6,8,3,'water'),rect(11,6,13,3,'water')],
 objects:[rect(2,1,3,3,'trees'),rect(14,1,3,3,'trees'),rect(19,2,3,3,'trees'),rect(3,10,4,3,'trees'),rect(15,10,4,3,'trees'),rect(8,9,1,1,'lamp'),rect(11,9,1,1,'lamp'),rect(13,4,1,1,'sign'),rect(8,11,3,1,'flowers')],
 npcs:[npc('ferryman',10,11,'ada','Taran')],portals:[portal('return',9,1,'town',17,22,'Lantern Quarter'),portal('riverFerry',21,13,'floodVillage',3,13,'Ferry to Brackenford')],inspect:[{id:'sign',x:13,y:4,label:'North Causeway sign'},{id:'river',x:9,y:8,label:'River bridge'},{id:'ferrySign',x:20,y:12,label:'Ferry marker'}]}
};
MAPS.floodVillage.portals.push(portal('saltDeparture',36,24,'saltRoad',2,44,'Salt Road onward'));
MAPS.floodVillage.objects.push(rect(35,24,1,1,'sign'));
MAPS.floodVillage.inspect.push({id:'saltRouteSign',x:35,y:24,label:'Salt Road onward'});
// New regions are attached to the actual existing campaign, not a new save.
MAPS.saltMill.portals.push(portal('greenDeparture',29,26,'greenway',2,30,'Northern ferry · Greenward'));
MAPS.briartown.portals.push({...portal('highDeparture',40,16,'highlandRoad',2,32,'Highland road onward')});
MAPS.highmarket.portals.push(portal('c5-departure',40,16,'coastRoad',2,35,'Whitecliff Road onward'));
// Region-specific craftsmanship: new decorative meshes reuse the exact
// existing collision footprints and interaction anchors.
for(const id of ['briarlodge','briarworkshop'])MAPS[id].decorTheme='greenward';
for(const id of ['highlodge','highworkshop'])MAPS[id].decorTheme='heights';
MAPS.briarworkshop.objects.find(o=>o.kind==='desk').kind='workbench';
MAPS.highworkshop.objects.find(o=>o.kind==='desk').kind='forgeAnvil';
MAPS.highworkshop.objects.find(o=>o.kind==='globe').kind='lensRack';
MAPS.greenway.groundPalette=['#668d50','#8fac65','#a7bc79','#4d7048'];
MAPS.mossfen.groundPalette=['#42795e','#5f9770','#80ad77','#365c51'];MAPS.mossfen.roadPalette=['#7e8874','#a5ad91','#5c7065','#ced0a6'];MAPS.mossfen.wetland=true;
MAPS.briarhill.groundPalette=['#647b56','#92a76e','#bac58a','#4f6b50'];
MAPS.highlandRoad.groundPalette=['#677583','#8899a4','#aab8c2','#4d5d6e'];
MAPS.observatory.groundPalette=['#697c90','#8aa0ac','#a9bcc8','#526776'];

FUT.installFutureMaps(MAPS);FFX.installFutureFieldMaps(MAPS);installFutureEconomyMaps(MAPS);RF.installRefugeMaps(MAPS);MUS.installMuseumMaps(MAPS);F.installFieldMaps(MAPS);H.installHuntMaps(MAPS);CP.installCamps(MAPS);MAST.installMasteryMaps?.(MAPS);BLD.installBuildMaps(MAPS);BOND.installBondMaps(MAPS);DW.installDepthMaps(MAPS);VENT.installVentureMaps(MAPS);LT.installTownMaps(MAPS);FISH.installFishingMaps(MAPS);DEEP.installDeepDungeons(MAPS);ST.installStoryMaps(MAPS);TW.installTaverns(MAPS);FM.installFutureMountMaps(MAPS);installFutureTownArchitecture(MAPS);CIV.installFutureCivilians(MAPS);CAB.installCabinets(MAPS);
installTailors(MAPS);
registerLivingQuests(installLivingSocial(MAPS));
relocateTailors(MAPS);
fitTownVenues(MAPS);
export const mapChapter=id=>MAPS[id]?.campaignChapter||MAPS[id]?.ventureChapter||MAPS[id]?.museumChapter||MAPS[id]?.refugeChapter||MAPS[id]?.depthChapter||MAPS[id]?.fieldChapter||MAPS[id]?.huntChapter||coastMapChapter(id)|| (Object.hasOwn(CHAPTER4_MAPS,id)?4:Object.hasOwn(CHAPTER3_MAPS,id)?3:Object.hasOwn(CHAPTER2_MAPS,id)?2:Object.hasOwn(RIVER_MAPS,id)?1:0);

export const chapterInfo=s=>FUT.futureInfo(s)||coastInfo(s)||(chapter4Available(s)?chapter4Info(s):chapter3Available(s)?chapter3Info(s):chapter2Available(s)?chapter2Info(s):riverChapterInfo(s));
const side=createSideQuestEngine({maps:MAPS,awardXP,finishLegacySera:s=>riverFinishDialogue(s,RIVER_DIALOGS.seraThanks,null,'seraThanks')});
export function sideJournal(s){
 const j=side.journal(s),c=chapter2View(s);
 if(c.caveQuest||c.caveQuestDone||s.inventory['Lost survey case'])j.optional.push({id:'cavern-case',title:'A traveller’s lost case',status:c.caveQuestDone?'completed':'active',objective:c.caveQuestDone?'The traveller recovered their case.':s.inventory['Lost survey case']?'Return the lost survey case to the traveller on Salt Road.':'Search the third gallery of Hollow Cavern for the missing case.',where:c.caveQuestDone?'Salt Road':s.inventory['Lost survey case']?'Salt Road':'Hollow Cavern III',step:s.inventory['Lost survey case']?2:1,total:2,reward:'Ridgewood pole · Taran'});
 j.optional.push(...chapter2OptionalJournal(s),...chapter3OptionalJournal(s),...chapter4OptionalJournal(s),...coastJournal(s),...FISH.fishingJournal(s),...ST.storiesJournal(s),...F.fieldJournal(s),...LT.townMemoryJournal(s),...H.huntJournal(s),...CP.campJournal(s),...(MAST.masteryJournal?.(s)||[]),...BLD.buildJournal(s),...BOND.bondJournal(s),...RF.refugeJournal(s),...MUS.museumJournal(s),...(DW.depthJournal?.(s)||[]),...PHASE.phaseJournal(s),...SV.surveyJournal(s),...VENT.ventureJournal(s),...DEEP.deepJournal(s),...FT.futureTwelveJournal(s),...FUT.futureJournal(s),...FM.futureMountJournal(s),...FFX.futureFieldJournal(s));j.priority=mossbackJournal(s);j.optional.push(...IC.journal(s));
 return j
}
export function nearbySidePrompts(s,contact=null){
 if(s.dialog||s.battle||s.victoryReceipt||(s.menu&&s.menu!=='sideQuest'))return [];
 const m=mapOf(s),savedMenu=s.menu;s.menu=null;
 try{return [...m.npcs,...m.inspect].filter(n=>dist(s.hero,n)<=1&&(!contact||contact===n.id)).flatMap(n=>side.prompts(s,n.id).map(p=>({contact:n.id,name:n.name||n.label||n.id,p})));}finally{s.menu=savedMenu}
}
export function openSideQuest(s,contact=null){
 if(s.menu||s.dialog||s.battle||s.victoryReceipt||!nearbySidePrompts(s,contact).length)return false;
 s.sideContact=contact;s.menu='sideQuest';return true;
}
export function closeSideQuest(s){if(s.menu==='sideQuest')s.menu=null;delete s.sideContact;}
export function chooseSideQuest(s,contact,questId,choice){
 if(s.menu!=='sideQuest'||s.dialog||s.battle||s.victoryReceipt||(s.sideContact&&s.sideContact!==contact))return {ok:false,reason:'wrong-context'};
 s.menu=null;
 const result=side.choose(s,contact,questId,choice);
 if(!result.ok){s.menu='sideQuest';s.event='That optional objective is not available yet.';return result;}
 delete s.sideContact;
 if(result.changed)s.event=result.kind==='completed'?'Optional quest complete'+(result.reward?' · '+result.reward:''):result.kind==='accepted'?'Optional quest accepted':result.kind==='declined'?'Optional quest declined':'Optional objective updated';
 return result;
}
export const PALETTES={
 ...RIVER_PALETTES,...CHAPTER2_PALETTES,...CHAPTER3_PALETTES,...CHAPTER4_PALETTES,...COAST_PALETTES,
 cael:{skin:'#dbb193',skinHi:'#f8dbb6',hair:'#3f3130',hairHi:'#87624b',coat:'#466b8d',hi:'#82a4b5',shadow:'#273e5a',trim:'#f0b979'},
 nessa:{skin:'#c39775',skinHi:'#edc49e',hair:'#713c38',hairHi:'#aa7455',coat:'#835c60',hi:'#c39189',shadow:'#503844',trim:'#f0cc98'},
 iona:{skin:'#c99b88',skinHi:'#f4d2b9',hair:'#b9babd',hairHi:'#e0d6ca',coat:'#7d6d9c',hi:'#b9abd4',shadow:'#4a4165',trim:'#cda774'},
 oren:{skin:'#a67557',skinHi:'#dca783',hair:'#423b34',hairHi:'#76654f',coat:'#5d816d',hi:'#91b1a0',shadow:'#365345',trim:'#e1bf8c'},
 milo:{skin:'#d3a27f',skinHi:'#f4c9a7',hair:'#624431',hairHi:'#976e4e',coat:'#b67a44',hi:'#e5b27e',shadow:'#754d3e',trim:'#f6e4c2'},
 ada:{skin:'#b98a6f',skinHi:'#e9b696',hair:'#51444a',hairHi:'#887685',coat:'#697a89',hi:'#a8b4c4',shadow:'#3f4f66',trim:'#e5b879'},
 lark:{skin:'#b98d71',skinHi:'#e7bd9b',hair:'#b46f40',hairHi:'#dfa479',coat:'#7d9252',hi:'#b4ca7c',shadow:'#4f6639',trim:'#e4cc94'}
};
export function fresh(){return {version:2,worldClimate:freshClimate(),map:'room',hero:{x:3,y:4,dir:'down',name:'Cael Venn',level:1,hp:32,maxHp:32,gold:12},inventory:{'Surveyor’s coat':1,'Charcoal map':1,'Traveler’s blade':1},equipment:{weapon:'Traveler’s blade',armour:'Surveyor’s coat'},party:['Cael Venn'],battle:null,encounterDone:false,trailSteps:0,story:{step:0,heard:[],visited:['room'],gift:false,clue:false,choice:null,arrived:false},dialog:{id:'wake',line:0},menu:null,event:'A strange morning'};}
const closedMaps=new WeakMap();
export function stateMap(s,id=s.map){
 if(/^ch1[1-5]_hub$/.test(id))installTailors(MAPS);const base=MAPS[id];if(!base)return null;const ctx=s.map===id?s:{...s,map:id};
 let m=F.fieldMap(ctx,base);m=H.huntMap?.(ctx,m)||m;m=LT.townMemoryMap(ctx,m)||m;m=DW.depthMap(ctx,m)||m;m=RF.refugeMap(ctx,m)||m;m=MUS.museumMap(ctx,m)||m;m=PHASE.phaseMap(ctx,m)||m;m=SV.surveyMap(ctx,m)||m;m=VENT.ventureMap(ctx,m)||m;m=DEEP.deepMap(ctx,m)||m;m=ST.storyMap(ctx,m)||m;m=FUT.futureMap(ctx,m)||m;m=FFX.futureFieldMap(ctx,m)||m;m=FT.futureTwelveMap(ctx,m)||m;m=FC.futureConsequenceMap(ctx,m)||m;
 m=CAB.cabinetMap(ctx,m)||m;m=IC.chronicleMap(ctx,m);m=livingMap(ctx,m);
 const visible=p=>FUT.futurePortalVisible(ctx,p)&&VENT.venturePortalVisible(ctx,p)&&chapter2PortalVisible(ctx,p)&&chapter4PortalVisible(ctx,p)&&coastPortalVisible(ctx,p)&&F.fieldPortalVisible(ctx,p)&&H.huntPortalVisible(ctx,p)&&DW.depthPortalVisible(ctx,p)&&RF.refugePortalVisible(ctx,p)&&DEEP.deepPortalVisible(ctx,p)&&MUS.museumPortalVisible(ctx,p);
 const portals=m.portals.filter(visible);if(portals.length===m.portals.length)return m;
 const key=portals.map(p=>p.id).join(',');let cache=closedMaps.get(m);if(!cache){cache=new Map();closedMaps.set(m,cache)}if(!cache.has(key))cache.set(key,{...m,portals,revision:(m.revision||'')+':portals:'+key});return cache.get(key);
}
export const mapOf=s=>stateMap(s);
// Presentation derives from permanent reward receipts, never inventory
// quantity (a spent/sold supply must not make its source appear collectible).
const riverLoot={crank:'crank',satchel:'letterFound',oldLocker:'lockerTaken'};
const saltLoot={jossCache:'cache',roadOre:'ore',caveIron:'caveIron',caveQuartz:'caveQuartz',caveThreeCache:'caveChest',passOre:'passOre',caveReliquary:'caveReward'};
const greenLoot={greenwayOre:'greenOre',fenQuartz:'greenQuartz',aquaSupplies:'greenTools',vaultCache:'greenVaultCache',hillOre:'greenHillOre'};
const glassLoot=new Set(['highOre','glassQuartz','glassDeepOre','observatoryOre']);
export function inspectSpent(s,id){
 const st=s.story||{};
 if(Object.hasOwn(riverLoot,id))return st.river?.[riverLoot[id]]===true;
 if(Object.hasOwn(saltLoot,id))return st.chapter2?.[saltLoot[id]]===true;
 if(Object.hasOwn(greenLoot,id))return st.chapter3?.[greenLoot[id]]===true;
 if(glassLoot.has(id))return st.chapter4?.claimed?.[id]===true;
 if(id==='glassPrism')return st.chapter4?.prism===true;
 let m=/^c([5-7])-(ore|strandOre|caveOre|deepOre|reliquary)$/.exec(id);
 if(m){const c=st['chapter'+m[1]];return m[2]==='reliquary'?c?.records?.cavePrize===true:c?.claimed?.[m[2]]===true;}
 // Hidden field caches, gathered forage, and one-shot side-expedition loot.
 if(id.startsWith('field-')&&s.field?.done?.[id]===true)return true;
 m=/^camp-(.+)-forage$/.exec(id);if(m)return s.camping?.foraged?.includes('camp-'+m[1])===true;
 m=/^(hunt-[a-z-]+)-field-cache$/.exec(id);if(m)return s.hunts?.fieldCaches?.[m[1]]===true;
 m=/^scent-(hill|road)-cache$/.exec(id);if(m)return (s.surveyTrails?.scents?.[m[1]]||0)>=3;
 m=/^deep-(.+)-([1-4])-cache$/.exec(id);if(m)return !!((s.deepDungeons?.progress?.[m[1]]?.finds||0)&(1<<(Number(m[2])-1)));
 m=/^(depth-(?:bridge|fen|scree|foundry))-cache$/.exec(id);if(m)return s.depthWorld?.puzzles?.[m[1]]?.done===true;
 if(id==='depth-bridge-planks')return (s.depthWorld?.puzzles?.['depth-bridge']?.step||0)>=1;
 if(id==='venture-water-cache')return (s.ventures?.steps?.['mill-water']||0)>=4;
 // The private future runtime supplies authored cache receipt keys rather
 // than assuming that a contact ID equals its reward flag.
 const future=FUT.FUTURE_CHAPTERS.find(c=>c.chapter===FUT.FUTURE_MAPS[s.map]?.campaignChapter);
 if(future){const v=st['chapter'+future.chapter];if(future.endVault?.floors.some(f=>f.cache?.id===id&&v?.claimed?.[f.receipt]===true))return true;}
 return FFX.futureFieldContactSpent(s,id);
}
// Keep the prop and its original collision geometry. Only remove its
// interaction target; the view, context action and pointer pick agree.
const spentViews=new WeakMap();
export function interactionMap(s,id=s.map){
 const m=stateMap(s,id);if(!m)return m;
 const inspect=m.inspect.filter(p=>!inspectSpent(s,p.id));
 if(inspect.length===m.inspect.length)return m;
 let entries=spentViews.get(m);if(!entries){entries=new Map();spentViews.set(m,entries);}
 const key=inspect.map(p=>p.id).join('|');
 if(!entries.has(key))entries.set(key,{...m,inspect,revision:(m.revision||'')+':spent:'+key});
 return entries.get(key);
}

// Older device-local saves can stand on a floor tile that now contains a
// new NPC or prop. Move only those overlapping starts to a nearest legal
// non-portal tile; don't alter gold, HP, inventory or quest state.
export function recoverLegacyPosition(s){
 if(!s?.hero||!MAPS[s.map]||s.dialog?.id==='wake')return false;
 const m=mapOf(s),h=s.hero,legal=(x,y)=>!blockedGeometry(m,x,y)&&!m.npcs.some(n=>n.x===x&&n.y===y);
 if(legal(h.x,h.y))return false;
 const dirs=[[0,-1],[-1,0],[1,0],[0,1]],candidates=[];
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){
  if(!legal(x,y)||m.portals.some(p=>p.x===x&&p.y===y)||!dirs.some(([dx,dy])=>legal(x+dx,y+dy)))continue;
  candidates.push({x,y,d:Math.abs(x-h.x)+Math.abs(y-h.y)});
 }
 candidates.sort((a,b)=>a.d-b.d);
 const t=candidates[0];if(!t)return false;
 h.x=t.x;h.y=t.y;return true;
}
const between=(v,a,b)=>v>=a&&v<a+b;
const covers=(r,x,y)=>between(x,r.x,r.w)&&between(y,r.y,r.h);
export const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
function blockedGeometry(m,x,y){return !m||x<0||y<0||x>=m.w||y>=m.h||m.walls.some(r=>covers(r,x,y))||m.objects.some(r=>!r.passable&&covers(r,x,y));}
export function blocked(map,x,y,s=null){return blockedGeometry(s?stateMap(s,map):MAPS[map],x,y);}
export function npcAt(map,x,y,s=null){return (s?stateMap(s,map):MAPS[map])?.npcs.find(n=>n.x===x&&n.y===y);}
export function reachable(map,from,to,{allowNPC=false,state=null}={}){
 const m=state?stateMap(state,map):MAPS[map];if(!m)return null;
 let queue=[{x:from.x,y:from.y,path:[]}],seen=new Set([from.x+','+from.y]);
 for(let i=0;i<queue.length;i++){const p=queue[i];if(p.x===to.x&&p.y===to.y)return p.path;for(const [dx,dy] of [[0,-1],[-1,0],[1,0],[0,1]]){const x=p.x+dx,y=p.y+dy,k=x+','+y;if(seen.has(k)||blockedGeometry(m,x,y)||(!allowNPC&&m.npcs.some(n=>n.x===x&&n.y===y))||(m.portals.some(a=>a.x===x&&a.y===y)&&!(x===to.x&&y===to.y)))continue;seen.add(k);queue.push({x,y,path:[...p.path,{x,y}]});}}
 return null
}
export function getObjective(s){const future=FUT.futureObjective(s);if(future)return future;const coast=coastObjective(s);if(coast)return coast;if(chapter4Available(s))return chapter4Objective(s);if(chapter3Available(s))return chapter3Objective(s);if(chapter2Available(s))return chapter2Objective(s);if(s.story.step>=6)return riverObjective(s);return [
 {title:'A strange morning',text:'Wake from your strange dream',where:'Guest room'},
 {title:'Find the innkeeper',text:'Go downstairs and speak to Nessa',where:'Lantern Inn'},
 {title:'A missing name',text:'Meet Iona at the City Archive',where:'Lantern Quarter'},
 {title:'Follow the ninth bell',text:'Read the slate beside the bell tower',where:'Lantern Quarter'},
 {title:'Across the river',text:'Leave through the southern River Gate',where:'North Causeway'},
 {title:'The road beyond',text:'Meet Taran by the river bridge',where:'North Causeway'},
 {title:'Prologue complete',text:'The riverlands will open in Chapter II',where:'North Causeway'}
 ][Math.min(6,s.story.step)];}
function begin(s,id){s.dialog={id,line:0};s.event='Conversation';return true}
function visit(s,portal){
 const futureGuard=FUT.futurePortalGuard(s,portal);if(futureGuard!==null)return futureGuard;
 const ionaGuard=IC.portalGuard(s,portal);if(ionaGuard!==null)return ionaGuard;
 const ventureGuard=VENT.venturePortalGuard(s,portal);if(ventureGuard!==null)return ventureGuard;
 const deepGuard=DEEP.deepPortalGuard(s,portal);if(deepGuard!==null)return deepGuard;
 const museumGuard=MUS.museumPortalGuard(s,portal);if(museumGuard!==null)return museumGuard;
 const refugeGuard=RF.refugePortalGuard(s,portal);if(refugeGuard!==null)return refugeGuard;
 const depthGuard=DW.depthPortalGuard(s,portal);if(depthGuard!==null)return depthGuard;
 const fieldGuard=F.fieldPortalGuard(s,portal);if(fieldGuard!==null)return fieldGuard;const huntGuard=H.huntPortalGuard(s,portal);if(huntGuard!==null)return huntGuard;const gc=coastPortalGuard(s,portal);if(gc!==null)return gc;const g4=chapter4PortalGuard(s,portal);if(g4!==null)return g4;const g3=chapter3PortalGuard(s,portal);if(g3!==null)return g3;
 const nextGuard=chapter2PortalGuard(s,portal);if(nextGuard!==null)return nextGuard;const guard=riverPortalGuard(s,portal);if(guard!==null)return guard;const from=s.map;
 if(portal.id==='gate'&&s.story.step<4)return begin(s,'gateLocked');
 ensureMapDiscovery(s);
 s.map=portal.to;livingAfterVisit(s,from);s.hero.x=portal.tx;s.hero.y=portal.ty;s.hero.dir=portal.id==='return'?'up':'down';s.event='Entered '+MAPS[s.map].short;ensureMapDiscovery(s);
 if(s.map==='trail'&&s.story.step===4){s.story.step=5;return begin(s,'arrival');}
 riverAfterVisit(s,from,portal);if(!s.dialog)chapter2AfterVisit(s,from,portal);if(!s.dialog)chapter3AfterVisit(s,from,portal);if(!s.dialog)chapter4AfterVisit(s,from,portal);if(!s.dialog)coastAfterVisit(s);FUT.futureAfterVisit(s);ensureMountContext(s,MAPS[s.map]);return true;
}
export function interact(s,id){
 if(s.dialog||s.menu||s.battle||s.victoryReceipt)return false;
 const tailor=tailorInteraction(s,id);if(tailor!==null)return tailor;
 if(id.startsWith("livingMessenger")&&nearbySidePrompts(s,id).length)return openSideQuest(s,id);
 const living=livingInteract(s,id);if(living!==null)return living;
 const chron=IC.archiveInteraction(s,id);if(chron!==null)return chron;
 for(const fn of [FFX.futureFieldInteraction,FT.futureTwelveInteraction,FUT.futureInteraction,FC.futureConsequenceInteraction,FM.futureMountInteraction,CIV.futureCivilianInteraction,VENT.ventureInteraction,MUS.museumInteraction,DEEP.deepInteraction,RF.refugeInteraction,F.fieldInteraction,LT.townMemoryInteraction,H.huntInteraction,CP.campInteract,MAST.masteryInteraction,BLD.buildInteraction,BOND.bondInteraction,DW.depthInteraction,PHASE.phaseInteraction,SV.surveyInteraction,CAB.cabinetInteraction,FISH.fishingInteraction,ST.storyInteraction,TW.tavernInteraction].filter(Boolean)){const result=fn(s,id);if(result!==null&&result!==undefined)return result;}
 const craft=craftInteract(s,id);if(craft!==null)return craft;
 if(id==='sera'&&side.ownsSeraConversation(s))return openSideQuest(s,'sera');
 const farm=farmInteract(s,id);if(farm!==null)return farm;
 if(id==='saltRouteSign')return begin(s,chapter2Available(s)?'saltDeparture':'saltLocked');
 const coastal=coastInteraction(s,id);if(coastal!==null)return coastal;const mount=mossbackInteraction(s,id);if(mount!==null)return mount;const fourth=chapter4Interaction(s,id);if(fourth!==null)return fourth;const third=chapter3Interaction(s,id);if(third!==null)return third;
 const next=chapter2Interaction(s,id);if(next!==null)return next;
 const handled=riverInteraction(s,id);if(handled!==null)return handled;
 if(id==='nessa')return begin(s,s.story.step===1?'nessaFirst':'nessaRepeat');
 if(id==='iona')return begin(s,s.story.step===2?'ionaFirst':s.story.step===1?'ionaEarly':'ionaRepeat');
 if(id==='slate')return begin(s,s.story.step===3?'slateFirst':s.story.step<3?'slateEarly':'slateRepeat');
 if(id==='ferryman')return begin(s,s.story.step===5&&!s.encounterDone?'taranDanger':s.story.step===5?'taranFirst':'taranRepeat');
 if(id==='milo'||id==='miloStreet')return begin(s,!s.story.gift?'miloGift':'miloRepeat');
 if(DIALOGS[id])return begin(s,id);
 return false;
}
export function move(s,dx,dy){
 if(s.dialog||s.menu||s.battle||s.victoryReceipt||Math.abs(dx)+Math.abs(dy)!==1)return false;const h=s.hero,x=h.x+dx,y=h.y+dy;
 h.dir=dx<0?'left':dx>0?'right':dy<0?'up':'down';
 const n=npcAt(s.map,x,y,s);if(n)return interact(s,n.id);
 const inspect=interactionMap(s).inspect.find(a=>a.x===x&&a.y===y);
 if(inspect&&blocked(s.map,x,y,s))return interact(s,inspect.id);
 if(blocked(s.map,x,y,s))return false;
 h.x=x;h.y=y;s.event='Exploring '+MAPS[s.map].short;
 const p=mapOf(s).portals.find(a=>a.x===x&&a.y===y);if(p)return visit(s,p);
 FM.futureMountAfterMove(s);
 if(inspect&&inspect.id==='river')s.event='A quiet bridge over the river';
 if(s.map==='trail'&&y>=9&&!s.encounterDone&&s.story.step===5){s.trailSteps++;if(s.trailSteps>=4||((x*13+y*7+s.trailSteps*3)%7===0)){s.battle={name:'River Shade',hp:32,maxHp:32,guard:false,log:'A River Shade emerges from the reeds.',turn:0};makeFormation(s,{power:5});s.event='Encounter!';}}
 riverAfterMove(s);if(!s.battle)DW.depthAfterMove?.(s,mapOf(s));if(!s.battle)wildAfterMove(s,mapOf(s));ensureMountContext(s,MAPS[s.map]);return true;
}
// Exact-current portal action: never let an adjacent NPC/other portal replace
// a player's explicitly chosen visible doorway.
export function interactionRoute(s,id){
 const m=mapOf(s),h=s.hero,t=[...m.npcs,...m.inspect].find(a=>a.id===id);
 if(!t||s.dialog||s.menu||s.battle||s.victoryReceipt)return null;
 if(dist(h,t)<=1)return [];
 return [[0,-1],[-1,0],[1,0],[0,1]].map(([dx,dy])=>({x:t.x+dx,y:t.y+dy})).filter(q=>!m.portals.some(p=>p.x===q.x&&p.y===q.y)).map(q=>reachable(s.map,h,q,{state:s})).filter(Boolean).sort((a,b)=>a.length-b.length)[0]||null;
}
export function interactTarget(s,id){
 const m=mapOf(s),p=[...m.npcs,...m.inspect].find(a=>a.id===id);
 if(!p||dist(s.hero,p)>1||s.victoryReceipt)return false;
 return interact(s,id);
}
export function interactPortal(s,id){
 if(s.dialog||s.menu||s.battle||s.victoryReceipt)return false;
 const p=mapOf(s).portals.find(a=>a.id===id);
 return p&&dist(s.hero,p)===0?visit(s,p):false;
}
export function interactNearest(s){
 if(s.dialog||s.menu||s.battle)return false;let m=interactionMap(s),h=s.hero;
 let adjacent=[...m.npcs,...m.inspect,...m.portals].filter(n=>dist(h,n)<=1).sort((a,b)=>dist(h,a)-dist(h,b));
 if(!adjacent.length){s.event='Nothing close enough to examine';return false;}
 let p=adjacent[0];if(p.to)return visit(s,p);return interact(s,p.id);
}
export const DIALOGS={
 ...IC.dialogs,
 ...FT.FUTURE_TWELVE_DIALOGS,...FFX.FUTURE_FIELD_DIALOGS,...FUT.FUTURE_DIALOGS,...FC.FUTURE_CONSEQUENCE_DIALOGS,...FM.FUTURE_MOUNT_DIALOGS,...CIV.FUTURE_CIVILIAN_DIALOGS,...VENT.VENTURE_DIALOGS,...MUS.MUSEUM_DIALOGS,...DEEP.DEEP_DIALOGS,...RF.REFUGE_DIALOGS,...RIVER_DIALOGS,...CHAPTER2_DIALOGS,...CHAPTER3_DIALOGS,...CHAPTER4_DIALOGS,...COAST_DIALOGS,...MOSSBACK_DIALOGS,...F.FIELD_DIALOGS,...LT.TOWN_MEMORY_DIALOGS,...H.HUNT_DIALOGS,...CP.CAMP_DIALOGS,...MAST.MASTERY_DIALOGS,...BLD.BUILD_DIALOGS,...BOND.BOND_DIALOGS,...(DW.DEPTH_DIALOGS||{}),...PHASE.PHASE_DIALOGS,...SV.SURVEY_DIALOGS,...FISH.FISH_DIALOGS,...ST.STORY_DIALOGS,
 wake:{speaker:'Cael',portrait:'cael',lines:['…Nine bells. I heard them again.','Mira? Your room is empty. Even our photograph seems to have forgotten your face.','The charcoal map on my desk is drawn in my handwriting — but the date is tomorrow. I should ask Nessa what happened last night. As a cartographer, I can decipher unusual route sketches when I find them.'],end:'wake'},
 nessaFirst:{speaker:'Nessa',portrait:'nessa',lines:['Morning, Cael. You look as if you haven’t slept at all.','You’re asking about Mira? I’ve never heard that name. You came here alone three winters ago.','Wait… that charcoal mark. The archivist Iona asked about a map like yours. Her archive is on the far side of the market square. Show it to her.'],end:'nessa'},
 nessaRepeat:{speaker:'Nessa',portrait:'nessa',lines:['The City Archive is east of the square, across the cobbles. Iona will be there.']},
 ionaEarly:{speaker:'Iona',portrait:'iona',lines:['Ah, the cartographer. Nessa was looking for you. Speak with her first; I’ll be here.']},
 ionaFirst:{speaker:'Iona',portrait:'iona',lines:['Cael Venn. I was hoping you would come.','Look at the ledger: a torn page. Every name on it vanished at the ninth toll. No one remembers the people except those who were close enough to the bell.','Your sister was here last night. She left a message: “Follow the bell slate. Trust the map you have not drawn.”','The city’s eight seals keep the river beneath the streets. I’ll travel with you. I can sense hidden magic in unusual markings; if I notice one nearby, we can investigate it. In battle, a glowing core is vulnerable to Ward or magic. A gathering surge is dangerous; protect yourself instead of merely striking. Whatever the Council is hiding, we cannot investigate from an inn room. What will you do?'],options:[{id:'truth',label:'Find the truth, even if it hurts'},{id:'mira',label:'Find Mira first'}],end:'iona'},
 ionaRepeat:{speaker:'Iona',portrait:'iona',lines:['Look for the slate beside the old bell tower north of the market fountain. It may carry Mira’s route.']},
 slateEarly:{speaker:'Cael',portrait:'cael',lines:['An inscription in an old survey cipher. I can’t make sense of it without the archivist’s ledger.']},
 slateFirst:{speaker:'Cael',portrait:'cael',lines:['The markings match my sister’s handwriting. North Causeway. The bell’s forgotten names are being sent along the river.','A tiny note is hidden below the slate: “I’ll find you before the tenth bell, Cael.”','Iona’s permission slip will get me past the River Gate. I have to leave town.'],end:'slate'},
 slateRepeat:{speaker:'Cael',portrait:'cael',lines:['North Causeway. Follow the river, not the Council road.']},
 arrival:{speaker:'Cael',portrait:'cael',lines:['The air smells of rain and cedar beyond Meridian. A ferryman waits on the other bank.']},
 taranFirst:{speaker:'Taran',portrait:'ada',lines:['Iona sent word. You are the one who remembers.','I can take you to the Riverlands, but the roads have changed since the ninth bell. Your first journey will not be a short one.','Mira left this compass. It points to places people have forgotten. Keep it close. When we travel together, I can shift heavy obstacles that a cartographer cannot move alone.'],end:'taran'},
 taranDanger:{speaker:'Taran',portrait:'ada',lines:['Something lurks in the reeds south of the bridge. Get your footing and be careful.']},
 taranRepeat:{speaker:'Taran',portrait:'ada',lines:['The ferry is at the southeast bank, beyond the bridge. Board when you are ready. Our next stop is Brackenford.']},
 gateLocked:{speaker:'Cael',portrait:'cael',lines:['The river gate is sealed until Iona can give me a passage slip. I should visit the Archive.']},
 miloGift:{speaker:'Milo',portrait:'milo',lines:['Bread, still warm. You’re the cartographer, aren’t you? My wife says she used to know your family. Odd thing: I remember nobody.','Take a honey bun for the road. No charge.'],end:'milo'},
 miloRepeat:{speaker:'Milo',portrait:'milo',lines:['Another, Cael? The ovens will be hot until the evening bell.']},
 lark:{speaker:'Lark',portrait:'lark',lines:['I can count to eight. Then there is a bell that makes me forget the number. Do you remember what comes next?']},
 ada:{speaker:'Ada',portrait:'ada',lines:['North Causeway is sealed by the Council. Show the archive’s passage slip and I’ll let you cross.']},
 oren:{speaker:'Oren',portrait:'oren',lines:['Delivery for the City Archive. The Council ordered all clocks reset this morning. Odd, isn’t it?']},
 orenInn:{speaker:'Oren',portrait:'oren',lines:['Good morning, Cael. The roads west are flooded. The river people are the only ones still delivering letters.']},
 map:{speaker:'Cael',portrait:'cael',lines:['A map of the city’s oldest waterways. I have no memory of drawing it. Tomorrow’s date stares back at me.']},
 notice:{speaker:'Notice board',portrait:null,lines:['River travel restricted until further notice. By order of the Council of Seals.']},
 ledger:{speaker:'Cael',portrait:'cael',lines:['A row of ink stains where the missing names should be. Iona’s notes mark the ninth toll in red.']},
 fountain:{speaker:'Cael',portrait:'cael',lines:['The fountain flows from a spring under the city. Eight brass birds sit on its rim. A ninth perch is empty.']},
 sign:{speaker:'Wooden sign',portrait:null,lines:['North Causeway · Riverlands 3 leagues · Meridian 1 league.']},
 river:{speaker:'Cael',portrait:'cael',lines:['The bridge creaks above dark water. This is the road Mira took.']}
};
export function dialogue(s){if(!s.dialog)return null;let d=DIALOGS[s.dialog.id],last=s.dialog.line===d.lines.length-1,rest=d.options?.some(o=>o.id==='rest'),allowed=canSleep(s),window=rest?sleepWindow(s):null;const options=rest?d.options.map(o=>o.id==='rest'?{...o,disabled:!allowed}:o):d.options;return {...d,options,line:s.dialog.line,text:d.lines[s.dialog.line]+(rest&&last?' '+(allowed?'Sleep: '+window.from+' → '+window.to+' (8 hours).':sleepWaitText(s)):''),last};}
function advanceCore(s,choice=null){
 if(!s.dialog)return false;let id=s.dialog.id,d=DIALOGS[id];if(s.dialog.line<d.lines.length-1){s.dialog.line++;return true;}
 if(d.options&&!d.options.some(o=>o.id===choice))return false;
 if(choice==='rest'&&!canSleep(s)){s.event=sleepWaitText(s);return false;}
 if(id.startsWith('ionaChron'))return IC.finish(s,id,choice);
 if(CIV.futureCivilianFinish(s,id))return true;
 if(!s.story.heard.includes(id))s.story.heard.push(id);
 if(d.end==='wake'){s.story.step=1;s.hero.x=4;s.hero.y=5;}
 if(d.end==='nessa'){s.story.step=2;}
 if(d.end==='iona'){s.story.step=3;s.story.choice=choice;s.inventory['Archive passage slip']=1;if(!s.party.includes('Iona'))s.party.push('Iona');s.inventory['Archivist charm']=1;ensureParty(s);}
 if(d.end==='slate'){s.story.step=4;s.story.clue=true;s.inventory['Mira’s note']=1;}
 if(d.end==='taran'){s.story.step=6;s.story.arrived=true;s.inventory['Wayfinder compass']=1;}
 if(d.end==='milo'){s.story.gift=true;s.inventory['Honey bun']=1;}
 s.dialog=null;for(const fn of [FFX.futureFieldFinish,FT.futureTwelveFinish,FUT.futureFinish,FM.futureMountFinish,VENT.ventureFinish,MUS.museumFinish,DEEP.deepFinish,RF.refugeFinish,F.fieldFinish,LT.townMemoryFinish,H.huntFinish,CP.campFinishDialogue,MAST.masteryFinish,BLD.buildFinish,BOND.bondFinish,DW.depthFinish,PHASE.phaseFinish,SV.surveyFinish,FISH.fishingFinish,ST.storyFinish].filter(Boolean))if(fn(s,d,choice,id))return true;if(mossbackFinishDialogue(s,d,choice,id))return true;if(coastFinish(s,d,choice,id))return true;if(chapter4FinishDialogue(s,d,choice,id))return true;if(chapter3FinishDialogue(s,d,choice,id))return true;if(chapter2FinishDialogue(s,d,choice,id))return true;if(riverFinishDialogue(s,d,choice,id))return true;s.event=d.end==='taran'?'The Brackenford ferry is now available.':d.end==='iona'?'Iona joined the party.':getObjective(s).title;return true;
}
export function advance(s,choice=null){const id=s.dialog?.id,ok=advanceCore(s,choice);if(ok&&!s.dialog)KN.observeWorld(s,id);return ok;}
export function valid(s){return s?.version===2&&MAPS[s.map]&&s.hero&&Number.isFinite(s.hero.x)&&Number.isFinite(s.hero.y)&&s.story&&Number.isInteger(s.story.step)&&s.story.step>=0&&s.story.step<=6&&riverValid(s)&&chapter2Valid(s)&&chapter3Valid(s)&&chapter4Valid(s)&&coastValid(s)&&chapter34BattleValid(s)&&mossbackValid(s)&&wildValid(s)&&FISH.fishingValid(s)&&ST.storiesValid(s)&&TW.tavernValid(s)&&livingValid(s)&&partyValid(s)&&farmValid(s)&&F.fieldValid(s)&&LT.townMemoryValid(s)&&H.huntValid(s)&&CP.campValid(s)&&MAST.masteryValid(s)&&BLD.buildValid(s)&&BOND.bondValid(s)&&KN.knowledgeValid(s)&&guideValid(s)&&RF.refugeValid(s)&&(DW.depthValid?.(s)??true)&&PHASE.phaseValid(s)&&climateValid(s)&&SV.surveyValid(s)&&VENT.ventureValid(s)&&MUS.museumValid(s)&&DEEP.deepValid(s)&&IC.chronicleValid(s)&&validExtraCampaign(s)&&FUT.futureValid(s)&&FM.futureMountValid(s)&&FFX.futureFieldValid(s)&&FT.futureTwelveValid(s)&&(!s.dialog||DIALOGS[s.dialog.id]&&s.dialog.line>=0&&s.dialog.line<DIALOGS[s.dialog.id].lines.length);}
function battleActionCore(s,act,item=null,actor=null,target=null,expectedTurn=null){
 const b=s.battle;if(!b)return false;
 if(b.region==='futureActivities')return FT.futureTwelveBattleAction(s,act,item,actor,target,expectedTurn);
 if(b.region==='futureFieldHunt')return FFX.futureFieldBattleAction(s,act,item,actor,target,expectedTurn);
 if(b.region==='futureChapter')return FUT.futureBattleAction(s,act,item,actor,target,expectedTurn);
 if(b.region==='venture')return VENT.ventureBattleAction(s,act,item,actor,target,expectedTurn);
 if(b.region==='deepDungeon')return DEEP.deepBattleAction(s,act,item,actor,target,expectedTurn);
 if(b.region==='hunt')return H.huntBattleAction(s,act,item,actor,target,expectedTurn);
 if(b.region==='chapter34')return chapter34BattleAction(s,act,item,actor,target,expectedTurn);
 if(b.region==='chapter2')return chapter2BattleAction(s,act,item,actor,target,expectedTurn);
 if(b.region==='wild')return wildBattleAction(s,act,item,actor,target,expectedTurn);
 if(b.region==='riverlands')return riverBattleAction(s,act,item,actor,target,expectedTurn);
 const result=resolveTurn(s,act,item,actor,target,{name:b.name,power:5},expectedTurn);
 if(!result)return false;
 if(result==='continue')return true;
 finishBattle(s,result);
 if(result==='flee'){reviveAfterVictory(s);s.hero.x=9;s.hero.y=5;s.trailSteps=0;s.event='Retreated to the safe side of the bridge';return true;}
 if(result==='victory'){reviveAfterVictory(s);s.encounterDone=true;s.hero.gold+=8;s.inventory['River glass']=(s.inventory['River glass']||0)+1;s.event='Victory! River glass and 8 crowns recovered.';return true;}
 if(result==='defeat'){recoverParty(s);s.hero.hp=20;s.hero.x=9;s.hero.y=5;s.trailSteps=0;s.event='The party retreated to the bridge. Heal or retry.';return true;}
 return false;
}
const recoveryHubs=[
 ['town','room'],['floodVillage','ferryCottage'],['saltMill','millInn'],['briartown','briarlodge'],['highmarket','highlodge'],['saltwind','coastInn'],['solace','solaceInn'],['dawnwatch','dawnInn']
];
function recoverAtCheckpoint(s,origin){
 if(FUT.futureRecovery(s,origin)){recoverLegacyPosition(s);ensureMapDiscovery(s);ensureMountContext(s,MAPS[s.map]);return;}
 const chapter=mapChapter(origin),visited=new Set(s.story.visited||[]),known=recoveryHubs.filter(([hub,inn],i)=>i<=chapter&&(visited.has(hub)||visited.has(inn)||inn==='room'));
 const [hub,inn]=known.at(-1)||recoveryHubs[0];const fee=Math.min(3,Math.max(0,s.hero.gold||0));s.hero.gold-=fee;
 s.map=inn;s.hero.x=4;s.hero.y=4;s.hero.dir='down';restoreParty(s);ensureMapDiscovery(s);ensureMountContext(s,MAPS[inn]);s.menu=null;
 s.recovery={count:(s.recovery?.count||0)+1,fee,map:inn,from:origin};
 s.event='Recovered at '+MAPS[inn].short+' · '+(fee?fee+' crowns for care':'no fee')+'. Gear, XP and quest progress are safe.';
}
export function battleAction(s,act,item=null,actor=null,target=null,expectedTurn=null){
 if(s.battle?.region==='futureActivities'&&s.battle.echo)return battleActionCore(s,act,item,actor,target,expectedTurn);
 const b=s.battle,origin=s.map,prior=battleView(s),ok=battleActionCore(s,act,item,actor,target,expectedTurn);if(!ok)return false;
 const v=battleView(s);KN.observeBattle(s,prior,v,{map:origin,chapter:mapChapter(origin),region:b.region,leadId:b.enemyId});if(!s.battle){BOND.bondBattleEnded(s,b,v?.outcome);DW.depthBattleEnded?.(s,b,v?.outcome);}const e=v?.lastEvents?.find(x=>x.type==='player');
 if(e?.damage>0)MAST.recordMasteryAction(s,b,e.actor,e.action,e.damage);
 if(!s.battle&&v?.outcome==='victory')MAST.recordMastery(s,b);
 if(!s.battle&&v?.outcome==='defeat')recoverAtCheckpoint(s,origin);
 return true
}
export const EQUIPMENT={...PARTY_EQUIPMENT,...RIVER_EQUIPMENT};
