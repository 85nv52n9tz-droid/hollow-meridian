import {updatePackPrompt} from "./chapter-pack.mjs";
import {RELEASE_THROUGH} from "./future-data.mjs";
import {openCharacterCreator} from './appearance-art.mjs';
import {syncWardrobe,wardrobeItems,wear,setRenderAppearance,renderedLook} from './wardrobe.mjs';
import * as XC from './chronicle/extra-campaign.mjs';
import {chroniclesJournalLink,chroniclesPanel,chronicleById,configureChronicles,enterChronicle} from './companion-chronicles.mjs';
// Register the native adapter with configureChronicles after campaign initialization.
import * as IC from './iona-campaign.mjs';
import {advanceClimate,ensureClimate,climateView,climateSeason,climateDay,clockHour,fatigueLevel,fatiguePenaltyFor,fatiguePending,dismissFatigue,campaignWeather,climateGeometry,climateArtStep,outdoorClimate} from './campaign-climate.mjs';
import {clockAt,formatTime,blendWeather,weatherName} from './climate-art.mjs';
import {createCampaignResidents} from './campaign-residents.mjs';
import {nightWarningPending,dismissNightWarning,NIGHT_WARNING,queueWinterWarning,winterWarningPending,dismissWinterWarning,WINTER_WARNING} from './night-encounters.mjs';
import {cabinetAction,cabinetClose} from './fishing-cabinet.mjs';
import {cabinetPanel,cabinetTitle,paintCabinetIcons} from './fishing-cabinet-ui.mjs';
import {claimBorrowed,borrowedAvailable,claimSeal,sealAvailable} from './story-film.mjs'
import {futureMountEntities,selectFutureAnimal} from './future-mounts.mjs';
import {mountSelector} from './future-mount-ui.mjs';
import {futureMountSprite} from './future-mount-art.mjs';
import {lockerAction} from './museum-archive.mjs';
import {lockerPanel,museumGalleryPanel,installMuseumStyle} from './museum-ui.mjs';
import {episodeLeader as earlyEpisodeLeader} from './story-episodes.mjs';
import {futureEpisodeLeader,futureSplitActive} from './future-twelve-adapter.mjs';
const episodeLeader=s=>futureEpisodeLeader(s)||earlyEpisodeLeader(s);
import {tavernAction,tavernClose} from './tavern-game.mjs';
import {tavernPanel} from './tavern-ui.mjs';
import {livingAction,livingGreeting,livingSeating} from './living-social.mjs';
import {createPubConversation} from './pub-conversation.mjs';
import {createEcologyLife,visibleState} from './field-ecology.mjs';
import {phaseOutdoor,phaseView,phaseBadge,syncClimatePhase} from './world-phase.mjs';
import {phasePanel,phaseTideAction,installPhaseStyle} from './phase-ui.mjs';
import {applyLighting as applyPhaseLighting} from './phase-lighting.mjs';
import {fishingAction,cancelFishing} from './fishing.mjs';
import {createFishingUI,fishTitle,fishingPanel} from './fishing-ui.mjs';
const guideStyle=document.createElement('link');guideStyle.rel='stylesheet';guideStyle.href=new URL('./progressive-guide.css',import.meta.url).href;document.head.append(guideStyle);
import * as GUIDE from './progressive-guide.mjs';
import {bondCampAction} from './bonding.mjs';
import {knowledgePanel} from './creature-knowledge.mjs';
import {buildWorkshopPanel} from './build-ui.mjs';
import {buildAction} from './progression-builds.mjs';
import {campaignChoice,campaignBackups,saveCampaign,keepCampaign,startCampaign,restoreCampaign,CHOICE_KEY} from './campaign-save.mjs';
import {fieldHint,fieldAbilityPanel,fieldMemoryPanel} from './field-abilities.mjs';
import {campAction} from './camping.mjs';
import {campPanel,campMealLine,installCampStyle} from './camp-ui.mjs';
import {partyTabs,skillsPanel,installSkillsStyle,disciplinePanel,disciplineClick} from './skills-ui.mjs';
import {partyProgress,levelChanges} from './spoils.mjs';
import {xpBarHTML,gainText} from './level-progress-ui.mjs';
import {mossbackAnimalSprite} from './mossback-art.mjs';
import {FARM_SITES} from './farm-visuals.mjs';
import {createQuestCompletionTracker,createQuestCompletionToast,createQuestThoughtTracker,createQuestThoughtBubble} from './quest-completion.mjs';
import {anyMountOwned,anyMounted,activeMountName,activeMountId,canMount,toggleMount,mountSpeed,ensureMountContext,setMounted,mossbackAnimalEntities} from './mossback.mjs';
import {tradeLocation} from './salt-trade.mjs';
import {createRestCinema,restSnapshot,paidRestReceipt} from './rest-cinema.mjs';
import {createStoryCinema} from './story-cinema.mjs';
import {filmIds} from './private-endings.mjs'
import {sceneAvailable,claimStoryScene,storySnapshot} from './story-scenes.mjs';
import {createNPCLife} from './npc-life.mjs';
import {questTabs,optionalJournal,filteredOptionalJournal,storyQuestCard,memoriesJournal,questPanel,wayfinderOptional,wayfinderPinCard,wayfinderLedger,createWayfinderHUD} from './sidequest-ui.mjs';
import {mapPanel} from './cartographer.mjs';
import {questJournal,questMapTarget,wayfinderSnapshot,setQuestPin} from './quest-map.mjs';
import {takeCoach,playCoachJourney} from './coach-travel.mjs';
import {farmPanel,innPanel,farmAction,farmView,innRestCost} from './rpg-farm.mjs';
import {saltTradeAction} from './salt-trade.mjs';
import {beginHandsOn,handsOnAction} from './hands-on-crafting.mjs';
import {saltTradePanel,drawSaltTradeIcons} from './salt-trade-ui.mjs';
import {loadSettings,updateSettings,backingScale,renderPolicy,createFramePacer,settingsBody,settingChange} from './settings.mjs'
import {sign,trim} from './insignia.mjs'
import {issueFieldKit} from './party.mjs'
import {inventory,select} from './pack.mjs';let ui={};
import {portrait} from './art-bridge.mjs'
import {encounter} from './encounter.mjs'
import * as G from './world.mjs';import * as A from './world-art.mjs';import {View3D,projectWorld} from './view3d.mjs';
installSkillsStyle(document);const mountStyle=document.createElement('link');mountStyle.rel='stylesheet';mountStyle.href=new URL('./future-mount.css',import.meta.url).href;document.head.append(mountStyle);installPhaseStyle(document);installMuseumStyle(document);const fishingController=createFishingUI();const weaveStyle=document.createElement('link');weaveStyle.rel='stylesheet';weaveStyle.href=new URL('./tavern.css',import.meta.url).href;document.head.append(weaveStyle);const fishStyle=document.createElement('link');fishStyle.rel='stylesheet';fishStyle.href=new URL('./fishing.css',import.meta.url).href;document.head.append(fishStyle);const cabinetStyle=document.createElement('link');cabinetStyle.rel='stylesheet';cabinetStyle.href=new URL('./fishing-cabinet.css',import.meta.url).href;document.head.append(cabinetStyle);
const $=id=>document.getElementById(id),KEY='hollow-meridian-story-v02';let state=G.fresh(),creatorActive=false;
const openingSplash=window.hmOpeningSplash??{get active(){return document.documentElement.hasAttribute('data-opening-splash')},ready(){this.skip()},skip(){document.documentElement.removeAttribute('data-opening-splash')}};
let campaignStorage;try{campaignStorage=window.localStorage}catch{}
const chronicleReturn=IC.consumeResult(campaignStorage,G.valid)||XC.consumeExtra(campaignStorage,G.valid);
const initialCampaign=campaignChoice(campaignStorage,G.valid),initialRaw=initialCampaign.raw;
// An explicit fresh-journey link shows a choice, never resets automatically.
const journeyURL=new URL(window.location.href),requestedFresh=journeyURL.searchParams.get('new')==='1';
if(requestedFresh){journeyURL.searchParams.delete('new');try{history.replaceState(history.state,'',journeyURL.href)}catch{}}
let campaignPending=initialCampaign.needsChoice||(requestedFresh&&!!initialCampaign.old),campaignError='',campaignConflict=false,lastPersistedRaw=initialRaw,restoreCandidates=[],selectedBackup=null;
if(chronicleReturn?.conflict){campaignPending=true;campaignConflict=true;campaignError=chronicleReturn.reason;}
if(initialCampaign.old){state=initialCampaign.old;state.menu=null;delete state.sideContact;G.recoverLegacyPosition(state);}
else if(!initialCampaign.readError&&initialRaw===null)try{if(campaignStorage.getItem(KEY)===null)campaignStorage.setItem(CHOICE_KEY,'new')}catch{}
// Existing choice, conflict, dialog, battle and victory screens take priority.
const openingMemory=state.companionChronicles?.['iona-unwritten-vow'];
if(chronicleReturn||campaignPending||initialCampaign.old&&(state.dialog||state.battle||state.victoryReceipt)||openingMemory&&(openingMemory.reflectionPending||openingMemory.launchRequested||['farewell-motion','courier-motion'].includes(openingMemory.phase)))openingSplash.skip();
installCampStyle(document);
const livingStyle=document.createElement('link');livingStyle.rel='stylesheet';livingStyle.href=new URL('./living-world.css',import.meta.url);document.head.append(livingStyle);
const hint=document.createElement('div');hint.id='fieldHint';hint.hidden=true;hint.setAttribute('role','status');$('frame').append(hint);
ensureClimate(state);G.ensureMapDiscovery(state);
const questCompletions=createQuestCompletionTracker(G.sideJournal(state)),questToast=createQuestCompletionToast(),thoughts=createQuestThoughtTracker(G.getObjective(state),G.sideJournal(state)),thoughtBubble=createQuestThoughtBubble($('frame'),thoughts);
let lastPartyProgress=partyProgress(state);
const openWayfinderRoute=()=>{if(campaignPending||state.dialog||state.battle||state.menu||state.victoryReceipt)return;stop();ui={mapTab:'local',mapSelection:''};state.menu='world';renderUI();};
const wayfinderHUD=createWayfinderHUD($('frame'),{open:openWayfinderRoute,openMain:()=>{if(campaignPending||state.dialog||state.battle||state.menu||state.victoryReceipt)return;stop();ui={questTab:'main'};state.menu='journal';renderUI();$('panel').scrollTop=0;},unpin:()=>{if(campaignPending||state.dialog||state.battle||state.menu||state.victoryReceipt)return;setQuestPin(state,G,null);renderUI();}});
const c=$('world'),ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;let CW=c.width,CH=c.height,T=G.T;
const factory=(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c;};
let deviceStorage;try{deviceStorage=window.localStorage}catch{}
let deviceSettings=loadSettings(deviceStorage);const scenePacer=createFramePacer();const view=new View3D(c,factory);let heroVis={x:state.hero.x,z:state.hero.y},followers=[],lastMap=null,walkUntil=0,lastStamp=performance.now(),dirHeld=null,joystickId=null,frameNo=0;
function campaignBlocked(reason){campaignConflict=true;campaignPending=true;campaignError=reason;stop();queueMicrotask(()=>renderUI());}
const pendingChronicleSession=IC.currentSession(campaignStorage)||XC.extraSession(campaignStorage);
let chronicleLeaving=!!(pendingChronicleSession&&pendingChronicleSession.baseRaw===initialRaw&&!chronicleReturn),chronicleMotion=null;
if(chronicleLeaving){openingSplash.skip();location.replace('./chronicle/')}
configureChronicles({canOpen:id=>(id==='iona'?IC.unlocked(state):XC.eligible(state,id))&&!campaignPending&&!chronicleLeaving,openChronicle:id=>id==='iona'?launchChronicle('shelf'):launchExtraChronicle(id),progress:id=>id==='iona'?IC.progressInfo(state):XC.extraProgressInfo(state,id)});
function save(){if(campaignPending||chronicleLeaving||creatorActive||(!initialCampaign.old&&initialRaw===null&&!state.appearance))return false;syncWardrobe(state);setRenderAppearance(state);if(state.victoryReceipt)lastPartyProgress=partyProgress(state);const result=saveCampaign(campaignStorage,lastPersistedRaw,JSON.stringify(state));if(result.ok){lastPersistedRaw=result.raw;return true;}campaignBlocked(result.reason);return false;}
function launchChronicle(entry){
 if(!IC.unlocked(state)||campaignPending||state.battle||state.victoryReceipt||state.dialog||chronicleLeaving)return false;
 stop();state.menu=null;const q=IC.status(state);delete q.launchRequested;save();
 const result=IC.beginSession(campaignStorage,state,lastPersistedRaw,entry);
 if(!result.ok){state.event=result.reason;renderUI();return false;}
 chronicleLeaving=true;cancelInput();location.assign('./chronicle/');return true;
}
function launchExtraChronicle(id){
 if(!XC.eligible(state,id)||campaignPending||state.battle||state.victoryReceipt||state.dialog||chronicleLeaving)return false;
 stop();state.menu=null;save();if(campaignPending||!XC.beginExtra(campaignStorage,state,lastPersistedRaw,id)){state.event='Unable to open memory safely';renderUI();return false;}chronicleLeaving=true;cancelInput();location.assign('./chronicle/');return true;
}
function chronicleEntity(now){
 if(chronicleMotion){const {path,start,kind}=chronicleMotion,n=Math.min(path.length-1,(now-start)/chronicleMotion.duration*(path.length-1)),i=Math.floor(n),a=path[i],b=path[Math.min(i+1,path.length-1)],f=n-i,dir=b.x>a.x?'right':b.x<a.x?'left':b.y>a.y?'down':b.y<a.y?'up':'down';
  return {id:'iona-chronicle-motion',x:a.x+(b.x-a.x)*f,z:a.y+(b.y-a.y)*f,pal:kind==='courier'?'silverwing':'iona',mounted:kind==='courier',dir,walk:true};}
 const tile=IC.courierTile(state);return tile?{id:'iona-chronicle-courier',x:tile.x,z:tile.y,pal:'silverwing',mounted:true,dir:'down',walk:false}:null;
}
window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue!==lastPersistedRaw&&!campaignPending)campaignBlocked('Another session changed this campaign. Your newer save is safe. Reload before continuing.');});
let waking=false,path=[],arrival=null,dirty=true;
function resize(){
 const r=c.getBoundingClientRect(),ratio=backingScale(r.width,r.height,deviceSettings.quality);
 CW=c.width=Math.round(r.width*ratio);CH=c.height=Math.round(r.height*ratio);dirty=true;
}
function applySettings(){view.presentation=renderPolicy(deviceSettings);document.documentElement.dataset.reducedEffects=String(deviceSettings.reducedEffects);scenePacer.reset();resize()}
new ResizeObserver(resize).observe(c);applySettings();
let stride=0,settle=0,stick=null,waypoint=null,routeGoal=null,routeRetries=0,blockedMs=0;
function stop(){path=[];arrival=routeGoal=null;routeRetries=blockedMs=0;dirHeld=stick=waypoint=null;walkUntil=0}
// A smoothed diagonal can graze a tight corner as the continuous walker
// commits individual grid crossings. Retain the player's exact target and
// fall back to the original legal cardinal route, not a nearby floor tile.
function retryRoute(){
 if(!routeGoal||routeRetries>=2){stop();state.event='That approach is blocked. Try a clearer path.';renderUI();return false}
 const goal=routeGoal,h=state.hero;
 const route=goal.target?G.interactionRoute(state,goal.target.id):G.reachable(state.map,h,goal.portal??goal.ground,{state});
 if(!route){stop();state.event='That approach is blocked. Try a clearer path.';renderUI();return false}
 routeRetries++;blockedMs=0;waypoint=null;
 // Visually settle inside the current legal tile before the cardinal route.
 // No grid teleport and no bypass of the existing story or collision checks.
 path=[{x:h.x,y:h.y},...route];
 return true
}
window.addEventListener('blur',()=>{cancelInput()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelInput()});
// Positions are continuous. Commit only grid boundary crossings to the quest engine.
function travel(dt,now){
 const h=state.hero
 for(let left=dt;left>0;left-=12){
   if(state.dialog||state.menu||state.battle||state.victoryReceipt||fight.busy||state.map!==lastMap)return
   if(!waypoint&&path.length)waypoint=path.shift()
   let dx,dz,speed=1
   if(stick){({dx,dz,speed}=stick)}
   else if(waypoint){
     dx=waypoint.x-heroVis.x;dz=waypoint.y-heroVis.z
     if(Math.hypot(dx,dz)<.0001){waypoint=null;blockedMs=0;left+=12;continue}
   }else if(arrival){const n=arrival;arrival=null;if(n.to)enterPortal(n.id);else G.interactTarget(state,n.id);routeGoal=null;renderUI();return}
   else if(dirHeld)[dx,dz]=dirHeld
   else return
   const d=Math.hypot(dx,dz),step=Math.min(left,12)*(waypoint ? .00485:.00505)*speed
   const mountedStep=step*mountSpeed(state,G.mapOf(state));const f=waypoint?Math.min(1,mountedStep/d):mountedStep/d
   const sx=.778*dx-.629*dz,sy=.63*(.629*dx+.778*dz)
   const facing=Math.abs(sx)>Math.abs(sy)*1.12?sx<0?'left':'right':sy<0?'up':'down'
   const oldX=heroVis.x,oldZ=heroVis.z
   for(const [axis,offset] of [['x',dx*f],['z',dz*f]]){
     if(!offset)continue
     const n=heroVis[axis]+offset,x=axis==='x'?Math.round(n):h.x,y=axis==='z'?Math.round(n):h.y
     if(!clearFeet(axis==="x"?n:heroVis.x,axis==="z"?n:heroVis.z))continue
     if(x!==h.x||y!==h.y){
       if(G.blocked(state.map,x,y,state)||G.npcAt(state.map,x,y,state)){if(waypoint){retryRoute();return}continue}
       walk(x-h.x,y-h.y)
       if(state.map!==lastMap||state.dialog||state.battle)return
     }
     heroVis[axis]=n
   }
   const moved=Math.hypot(heroVis.x-oldX,heroVis.z-oldZ)
   if(moved>.00001){
     stride+=moved*2.45;h.dir=facing;walkUntil=now+40;settle=now+380;blockedMs=0
   }else if(waypoint&&routeGoal){blockedMs+=Math.min(left,12);if(blockedMs>=150){retryRoute();return}}
 }
}
function activateCampaign(result){if(!result.ok){campaignError=result.reason;if(result.conflict){campaignBlocked(result.reason);return false;}renderUI();return false;}stop();campaignPending=false;campaignConflict=false;campaignError='';lastPersistedRaw=result.raw;restoreCandidates=[];selectedBackup=null;state=result.state;wayfinderHUD.reset();ensureClimate(state);G.recoverLegacyPosition(state);lastMap=null;state.menu=null;delete state.sideContact;G.ensureMapDiscovery(state);questToast.clear();questCompletions.reset(G.sideJournal(state));thoughts.reset(G.getObjective(state),G.sideJournal(state));thoughtBubble.reset();lastPartyProgress=partyProgress(state);save();renderUI();return true;}
function chooseAppearance(fresh=true){if(creatorActive)return;stop();creatorActive=true;openCharacterCreator({mode:fresh?'creator':'tailor',initial:fresh?null:state.appearance,items:fresh?undefined:wardrobeItems(state),tailorName:G.MAPS[state.map]?.short,reduced:deviceSettings.reducedEffects,onCancel:(!initialCampaign.old&&initialRaw===null&&fresh)?null:()=>{creatorActive=false;if(!fresh)state.menu=null;renderUI()},onBegin:pick=>{creatorActive=false;if(fresh){activateCampaign(startCampaign(campaignStorage,G.valid,()=>{const s=G.fresh();wear(s,pick);return s},{raw:lastPersistedRaw}));}else{wear(state,pick);state.menu=null;renderUI();}}});}
function reset(){return chooseAppearance();}
function clearFeet(x,z){
 for(const a of [Math.round(x-.18),Math.round(x+.18)])for(const b of [Math.round(z-.18),Math.round(z+.18)])
 if(G.blocked(state.map,a,b,state)||G.npcAt(state.map,a,b,state))return false
 return true
}
const npcLife=createNPCLife(),ecologyLife=createEcologyLife(),residents=createCampaignResidents();
let climateWeather=null,weatherMap=null,clockSaved=performance.now(),worldFocused=!document.hidden;
window.addEventListener('blur',()=>{worldFocused=false;lastStamp=performance.now();if(!campaignPending)save()});
window.addEventListener('focus',()=>{worldFocused=true;lastStamp=performance.now()});
document.addEventListener('visibilitychange',()=>{lastStamp=performance.now();if(document.hidden&&!campaignPending)save()});
window.addEventListener('pagehide',()=>{if(!campaignPending)save()});
const setClimateText=(id,v)=>{const e=$(id);if(e.textContent!==v)e.textContent=v};
function climateHUD(){const hour=clockHour(state),season=climateSeason(state),clock=clockAt(hour),f=fatigueLevel(state),pending=fatiguePending(state);
 setClimateText('climateSeason',season[0].toUpperCase()+season.slice(1));setClimateText('climateDay','Day '+climateDay(state));setClimateText('climateClock',formatTime(hour));setClimateText('climatePeriod',clock.period);setClimateText('climateWeather',weatherName(hour,climateWeather??campaignWeather(state,G.mapOf(state))));
 $('climateFatigue').hidden=!f;setClimateText('climateFatigue',f?(f===2?'Exhausted':'Tired')+' · Attack −'+Math.round(fatiguePenaltyFor(climateView(state).awake)*100)+'%':'');$('fatigueVignette').hidden=!f;$('fatigueVignette').dataset.level=climateView(state).awake>=5040?'3':String(f);
 const canWarn=pending&&!openingSplash.active&&!state.dialog&&!state.menu&&!state.battle&&!state.victoryReceipt&&!cinema.active&&!restCinema.active&&!coachTravelActive&&!campaignPending&&!document.getElementById('nightWarningBox')&&!document.querySelector('.questCompleteToast');
 $('fatigueWarning').hidden=!canWarn;if(canWarn){const speaker=state.party.includes('Iona')?'Iona':state.party.includes('Taran')?'Taran':'Cael';setClimateText('fatigueSpeaker',speaker+' · '+(pending===2?'Exhausted':'Time to rest'));setClimateText('fatigueLine',pending===2?'We have been awake for three days. Our attacks are much weaker. Find an inn or sleep at a camp before the next fight.':'We have been awake for two days. Our attacks are getting weaker. We should find somewhere safe to sleep.');}
}
$('fatigueDismiss').onclick=()=>{if(dismissFatigue(state)){save();climateHUD()}};

function frame(now){
 if(!initialCampaign.old&&initialRaw===null&&!openingSplash.active&&!state.appearance&&!creatorActive&&!campaignPending){chooseAppearance();}
 if(chronicleLeaving){lastStamp=now;return}
 if(document.getElementById("chapterPackDialog")){lastStamp=now;requestAnimationFrame(frame);return}
 if(chronicleMotion&&now>=chronicleMotion.start+chronicleMotion.duration){
  const {kind,path}=chronicleMotion;chronicleMotion=null;IC.completeMotion(state,kind,path);$('game').inert=false;$('overlay').inert=false;dirty=true;followers=[];
  if(kind==='farewell'){const q=IC.status(state),p=G.mapOf(state).portals.find(x=>x.id===q.departurePortal);delete q.departurePortal;if(p&&G.dist(state.hero,p)===0)enterPortal(p.id);}
  renderUI();lastStamp=now;
 }
 if(!openingSplash.active&&!chronicleMotion&&!campaignPending&&!coachTravelActive&&!cinema.active&&!restCinema.active&&!fight.busy&&!document.hidden&&worldFocused&&!document.getElementById('nightWarningBox')){
  const next=IC.schedule(state,G,{quietFrame:true});
  if(next?.launch){launchChronicle(next.launch);return}
  if(next?.dialog){cancelInput();renderUI();}
  if(next?.motion){cancelInput();stop();chronicleMotion={kind:next.motion,path:next.path,start:now,duration:next.motion==='farewell'?3400:3150};$('game').inert=true;$('overlay').inert=true;save();dirty=true;}
 }
 if(chronicleMotion)dirty=true;

 if(!openingSplash.active&&fishingController.frame(state,now,deviceSettings.reducedEffects,save))renderUI();
 // Pause a thought behind any conversation/menu, battle, or cinematic. World
 // input remains available throughout its brief display.
 const thoughtBlocked=openingSplash.active||!!chronicleMotion||campaignPending||coachTravelActive||cinema.active||restCinema.active||fight.busy||state.dialog||state.menu||state.battle||state.victoryReceipt;
 let thoughtAnchor=null;
 if(!thoughtBlocked&&view.camera&&lastMap===state.map){const p=view.screen(projectWorld(heroVis.x+.5,heroVis.z+.53,anyMounted(state)?1.9:1.42));thoughtAnchor={x:p.x/c.width*c.clientWidth,y:p.y/c.height*c.clientHeight-22}}
 thoughtBubble.tick(now,thoughtBlocked,thoughtAnchor);
 if(cinema.active||restCinema.active){lastStamp=now;requestAnimationFrame(frame);return}
 if(fight.busy||state.battle){lastStamp=now;requestAnimationFrame(frame);return}
 const rawDt=Math.max(0,now-lastStamp),dt=Math.min(64,rawDt);lastStamp=now;
 // Foreground exploration only, and never catch up after a suspended frame.
 if(!thoughtBlocked&&!document.hidden&&worldFocused&&!document.getElementById('nightWarningBox')&&rawDt<=1000){const changed=advanceClimate(state,rawDt/1000),phaseChanged=syncClimatePhase(state);if(changed||phaseChanged){dirty=true;save();if(phaseChanged)showNightWarning();}else if(now-clockSaved>=15000){clockSaved=now;save()}}
 const desiredWeather=campaignWeather(state,G.mapOf(state));if(weatherMap!==state.map||climateWeather===null){weatherMap=state.map;climateWeather=desiredWeather;}else climateWeather=blendWeather(climateWeather,desiredWeather,Math.min(.12,rawDt/1000));climateHUD();if(!thoughtBlocked)showNightWarning();
 let snap=lastMap!==state.map;
 if(snap){lastMap=state.map;heroVis={x:state.hero.x,z:state.hero.y};followers=[]}
 const h=state.hero,t=now*.001;
 if(!creatorActive&&!openingSplash.active&&!chronicleMotion)travel(dt,now);
 if(lastMap!==state.map){requestAnimationFrame(frame);return}
 const m=G.mapOf(state),walking=now<walkUntil;
 if(!dirty&&!walking&&!snap&&now>settle&&now-frameNo<65){requestAnimationFrame(frame);return}
 if(!scenePacer.due(now,deviceSettings.fps)){requestAnimationFrame(frame);return}
 view.follow=1-Math.exp(-Math.min(now-frameNo,90)/82);frameNo=now;dirty=false;
 const entities=npcLife(state.map,m,{x:heroVis.x,y:heroVis.z},t,{blocked:(map,x,y)=>G.blocked(map,x,y,state),focus:routeGoal?.target?.id,dialog:!!state.dialog,snap});entities.push(...mossbackAnimalEntities(state),...futureMountEntities(state),...ecologyLife(state,t,snap));
 if(pubApproachVisual){const a=pubApproachVisual,n=entities.find(n=>n.id===a.id),progress=(now-a.start)/320;if(a.map!==state.map||!n||progress>=a.path.length)pubApproachVisual=null;else{const i=Math.floor(progress),f=progress-i,prev=i?a.path[i-1]:{x:a.fromX,y:a.fromY},next=a.path[i];if(next){n.x=prev.x+(next.x-prev.x)*f;n.z=prev.y+(next.y-prev.y)*f;n.walk=true;}}}
 residents(state,m,entities,t,{blocked:(x,y)=>G.blocked(state.map,x,y,state)||!!G.npcAt(state.map,x,y,state),hero:heroVis,focus:routeGoal?.target?.id,snap,weather:climateWeather});
 const seat=livingSeating(state);if(seat)entities.push(...seat.companions);
 const leader=episodeLeader(state);if(seat||!deviceSettings.followers||anyMounted(state)||futureSplitActive(state)||m.watercraftOnly)followers=[];
 if(!seat&&deviceSettings.followers&&!anyMounted(state)&&!futureSplitActive(state)&&!m.watercraftOnly&&!['room','inn'].includes(state.map))(leader?state.party.filter(member=>member!==(leader==='iona'?'Iona':leader==='cael'?'Cael Venn':'Taran')):state.party.slice(1)).forEach((member,i)=>{
 const pal=G.COMPANIONS?.[member]?.palette||({'Cael Venn':'cael',Iona:'iona',Taran:'taran'})[member]||'oren'
 if(m.npcs.some(n=>n.name===member)||chronicleMotion?.kind==='farewell'&&member==='Iona')return
 // Spread the party along the screen horizontal, then settle on open tiles.
 const side=i%2?1:-1
 let best=null
 const free=clearFeet
 for(const [dx,dz] of [[-1.38,.52],[.52,-1.38],[-1.6,-.3],[.3,-1.6],[-1,1],[1,-1],[-1,-1],[1,1],[0,-1],[-1,0],[1,0],[0,1]]){
   const x=heroVis.x+dx,z=heroVis.z+dz
   if(!free(x,z))continue
   const u=.778*dx-.629*dz,v=.629*dx+.778*dz
   const score=Math.abs(u-side*1.42)+.58*Math.abs(v+.65)+(Math.abs(u)<.65?2:0)
     +entities.reduce((n,e)=>n+Math.max(0,1.28-Math.hypot(x-e.x,z-e.z))*3,0)
   if(!best||score<best.score)best={x,z,score}
 }
 if(!best)return
 const f=followers[i]??=best
 const d=Math.hypot(best.x-f.x,best.z-f.z)
 const amount=Math.min(1,view.follow*.62)
 f.x+=(best.x-f.x)*amount;f.z+=(best.z-f.z)*amount
 if(Math.hypot(f.x-heroVis.x,f.z-heroVis.z)>.66&&free(f.x,f.z))
 entities.push({id:'companion',x:f.x,z:f.z,pal,dir:h.dir,walk:walking&&d>.1})
 })
 const specialEntity=chronicleEntity(now);if(specialEntity)entities.push(specialEntity);
 const artStep=climateArtStep(state),drawMap=climateGeometry(G.interactionMap(state),artStep.season,artStep.next,artStep.blend);view.previewEnvironment=outdoorClimate(drawMap)?{clock:clockAt(clockHour(state)),weather:climateWeather}:null;
 view.draw({map:state.map,mapGeometry:drawMap,hero:{...heroVis,...(seat?.hero||{}),npcLook:renderedLook(),pal:leader||'cael',dir:seat?'down':h.dir,stride,mounted:anyMounted(state),mountAnimal:activeMountId(state)==='mossback'?null:activeMountId(state),boat:m.watercraftOnly},entities,time:t,walking,farmState:FARM_SITES[state.map]?farmView(state):null,sleeping:state.dialog?.id==='wake',snap,waterState:state.map==='reedMarsh'&&state.story.river?.sealChoice?{homes:state.story.river.sealChoice==='homes',progress:1}:null});
 pubConversation.tick(now,worldFocused&&!creatorActive&&!openingSplash.active&&!campaignPending);
 openingSplash.ready(); // The first world frame is actually rendered.
 // Outdoor climate lighting is painted inside View3D, before actor labels.
 requestAnimationFrame(frame);
}
function panel(title,body){if(title==='Cartographer')return '<section class="journalShell cartShell"><div class="journalHeader"><div class="journalTitle"><div class="subtitle">HOLLOW MERIDIAN</div><h2 id="panelTitle">Cartographer</h2></div><nav class="journalSettings" aria-label="Map tools"><button data-questback="1" aria-label="Back to journal">Journal</button><button class="close" id="closePanel" aria-label="Close map">×</button></nav></div><div class="journalBody cartBody">'+body+'</div></section>';if(title==='Journal')return '<section class="journalShell"><div class="journalHeader"><div class="journalTitle"><div class="subtitle">HOLLOW MERIDIAN</div><h2 id="panelTitle">Journal</h2></div><nav class="journalSettings" aria-label="Journal tools"><button id="journalSettingsBtn">Settings</button><button id="journalPauseBtn" aria-label="Pause campaign">Pause</button><button class="close" id="closePanel" aria-label="Close journal">×</button></nav></div>'+chroniclesJournalLink()+'<div class="journalBody">'+body+'</div></section>';return '<button class="close" id="closePanel">Close</button><div class="subtitle">HOLLOW MERIDIAN</div><h2 id="panelTitle">'+title+'</h2>'+body;}
let pubAudio=null,pubTimer=null,pubApproachVisual=null;
function stopPubMusic(){clearInterval(pubTimer);pubTimer=null;if(pubAudio){pubAudio.close().catch(()=>{});pubAudio=null;}}
function startPubMusic(){if(pubAudio)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;pubAudio=new C();const tune=[60,64,67,72,69,65,62,67,64,60,55,60];let i=0;const note=()=>{if(!pubAudio)return;const ctx=pubAudio,o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.type='sine';o.frequency.value=440*2**((tune[i++%tune.length]-69)/12);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.035,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+.6);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.62);};pubAudio.resume().then(note);pubTimer=setInterval(note,420);}
const pubConversation=createPubConversation($('frame'),{getState:()=>state,onUpdate:()=>renderUI(),onMusic:startPubMusic,onStopMusic:stopPubMusic,isMusic:()=>!!pubAudio,project:a=>{if(!view.camera||!a||lastMap!==state.map)return null;const pt=view.screen(projectWorld(a.x+.5,a.z+.53,1.25));return {x:pt.x/c.width*c.clientWidth,y:pt.y/c.height*c.clientHeight}}});
function showMenu(){let m=state.menu,o=$('overlay'),p=$('panelBody'),h=state.hero;pubConversation.sync();if(m==='livingPub'){o.hidden=true;return}if(!m){o.hidden=true;return;}o.hidden=false;
 if(m==='campaignChoice'&&campaignConflict){p.innerHTML='<section class="campaignChoice"><h2 id="panelTitle">Campaign protected</h2><p role="alert">'+campaignError+'</p><button class="bigButton" id="campaignRetry">Reload game</button></section>';return;}
 if(m==='campaignChoice'&&initialCampaign.unreadable){p.innerHTML='<section class="campaignChoice"><h2 id="panelTitle">Previous campaign preserved</h2><p>The existing save could not be read safely. It has not been overwritten. Please reload to try again, or ask for help recovering it.</p><button class="bigButton" id="campaignRetry">Reload game</button></section>';return;}
 if(m==='campaignChoice'){p.innerHTML='<section class="campaignChoice"><small>HOLLOW MERIDIAN · NEW JOURNEY</small><h2 id="panelTitle">Choose your campaign</h2><p>Explore the living world from the beginning: companion abilities, hunts, gathering, fishing, optional adventures and equipment mastery unlock as you progress.</p><p>Start fresh to experience them in order. Your current campaign will be backed up on this device before the reset.</p><button class="bigButton" id="campaignFresh">Start fresh (recommended)</button><button class="bigButton" id="campaignContinue">Continue my old game</button><p class="tip" role="status">'+(campaignError||'You can restore the archived campaign later from Pause.')+'</p></section>';return;}
 if(m==='restoreCampaign'){
   const rows=restoreCandidates.map(b=>'<button class="bigButton" data-backup-key="'+b.key+'" aria-pressed="'+(selectedBackup?.key===b.key)+'" style="min-height:44px;'+(selectedBackup?.key===b.key?'outline:2px solid #efd798;':'')+'">'+(b.index===0?'Original archive':'Archive '+b.index)+' · '+(b.chapter===0?'Prologue':'Chapter '+b.chapter)+' · Lv '+b.level+'<small style="display:block">'+(G.MAPS[b.map]?.short||'Known area')+' · '+b.gold+' crowns</small></button>').join('');
   p.innerHTML=panel('Choose an archived campaign','<p class="tip">Select an archive below. The current campaign will be backed up before restoring the selected one. All previous archives are retained.</p>'+rows+(selectedBackup?'<button class="bigButton" id="confirmRestore">Confirm restore selected archive</button>':'')+'<button class="bigButton" id="closePanel">Cancel</button><p role="status">'+campaignError+'</p>');return;
 }
 if(m==='museumGallery'){if(ui.museumDisplay!==state.museumDisplay){ui.museumDisplay=state.museumDisplay;ui.museumSection=state.museumDisplay;}p.innerHTML=panel('Flood Archive',museumGalleryPanel(state,ui));return;}
 if(m==='museumLocker'){p.innerHTML=panel('Gear locker',lockerPanel(state,ui));return;}
 if(m==='signalWeave'){p.innerHTML=panel('Signal Weave',tavernPanel(state));return;}
 if(m==='phase'){p.innerHTML=panel('Tide lookout',phasePanel(state));return;}
 if(m==='camp'){p.innerHTML=panel('Trail camp',campPanel(state)+phasePanel(state));return;}

 if(m==='fishCabinet'){p.innerHTML=panel(cabinetTitle(state),cabinetPanel(state));paintCabinetIcons(p);return;}
 if(m==='fishing'||m==='fishMarket'){if(ui.fishContact!==state.fishingContact){ui.fishContact=state.fishingContact;ui.fishTab='';}p.innerHTML=panel(fishTitle(state),fishingPanel(state,ui));fishingController.bind(p,state);return;}
 if(m==='saltTrade'){p.innerHTML=panel(tradeLocation(state)?.title||'Workshop',saltTradePanel(state,ui));drawSaltTradeIcons(p);return;}
 if(m==='sideQuest'){p.innerHTML=panel('Optional quests',questPanel(G.nearbySidePrompts(state,state.sideContact)));return;}
 if(m==='allotment'){p.innerHTML='<div class="farmHead"><h2 id="panelTitle">Shared allotment · '+FARM_SITES[state.map]?.short+'</h2><button class="close" id="closePanel" aria-label="Close">×</button></div>'+farmPanel(state,ui);return;}
 if(m==='buildWorkshop'){p.innerHTML=buildWorkshopPanel(state,ui);return;}
 if(m==='innrest'){p.innerHTML=panel('Sleep for 8 hours',innPanel(state)+phasePanel(state));return;}
 if(m==='settings'){p.innerHTML=panel('Settings','<button class="bigButton" id="backJournalBtn">Back to Journal</button>'+settingsBody(deviceSettings));return}
 if(m==='party'){
 if(ui.partyTab==='disciplines'){p.innerHTML=panel('Party',partyTabs('disciplines')+disciplinePanel(state,ui));for(const cc of p.querySelectorAll('[data-portrait]'))portrait(cc,cc.dataset.portrait);return;}
 if(ui.partyTab==='skills'){p.innerHTML=panel('Party',partyTabs('skills')+skillsPanel(state,ui));for(const cc of p.querySelectorAll('[data-portrait]'))portrait(cc,cc.dataset.portrait);return;}
 p.innerHTML=panel('Party',partyTabs('overview')+state.party.map((name,i)=>{
 const pal=G.COMPANIONS?.[name]?.palette||({Iona:'iona',Taran:'taran'})[name]||(i?'oren':'cael')
 const m=G.partyMembers(state)[i],desc=m.role+' · Lv '+m.level+'<br>HP '+m.hp+' / '+m.maxHp+' · Attack '+m.stats.attack+' · Defence '+m.stats.defence+' · Ward '+m.stats.ward+' · Guard '+m.stats.guard
 return '<div class="menuRow"><canvas width="48" height="48" data-portrait="'+pal+'"></canvas><div><b>'+name+'</b><p>'+desc+'</p>'+xpBarHTML(m)+'</div><span>'+(i?'Joined':'Leader')+'</span></div>'}).join('')+'<div class="tip">Crowns · '+h.gold+'</div>'+campMealLine(state)+fieldAbilityPanel(state)+mountSelector(state))
 for(let cc of p.querySelectorAll('[data-portrait]'))portrait(cc,cc.dataset.portrait);for(const cc of p.querySelectorAll('[data-mount-art]')){const id=cc.dataset.mountArt,ct=cc.getContext('2d');if(id==='mossback')mossbackAnimalSprite(ct,'right',0,false);else futureMountSprite(ct,id,'right',0,false,false);}return
 }
 if(m==='equipment'||m==='bag'){try{return inventory(state,ui,p,panel);}catch(error){console.error('Inventory rendering failed',error);p.innerHTML=panel(m==='bag'?'Satchel':'Equipment','<p role="alert">This view could not be drawn. Close and open it again. Your items have not been changed.</p>');return;}}
 if(m==='chronicles'){p.innerHTML=chroniclesPanel(ui.chronicleSelected);return;}
 if(m==='journal'){
 if(ui.questTab==='optional'||ui.questTab==='priority'){const snap=wayfinderSnapshot(state,G),priority=ui.questTab==='priority';p.innerHTML=panel('Journal',questTabs(ui.questTab)+wayfinderOptional(snap,ui.questFilter||'all',ui.questPage||0,priority,ui.questArea||null));return;}
 if(ui.questTab==='ledger'){const snap=wayfinderSnapshot(state,G,{ledger:true});p.innerHTML=panel('Journal',questTabs('ledger')+wayfinderLedger(state,G,snap,ui.ledgerFilter==='activity',ui.ledgerPage||0));return;}
 if(ui.questTab==='memories'){p.innerHTML=panel('Journal',questTabs('memories')+memoriesJournal(['floodgate','brackenford','saltmill','briarwatch','highmarket','saltwind','solace','dawnwatch','redSeal','borrowed',...filmIds].filter(k=>k==='borrowed'?borrowedAvailable(state):k==='redSeal'?sealAvailable(state):sceneAvailable(state,k)),ui.memoryFilter||'all',ui.memoryPage||0)+'<details class="journalDetails"><summary>Creature notebook</summary>'+knowledgePanel(state)+'</details><details class="journalDetails"><summary>Field discoveries</summary>'+fieldMemoryPanel(state)+'</details>');return;}
 const q=G.getObjective(state),r=G.riverView(state)
 const log=[
 r.stage>=2&&'Elen needs the floodgate crank. Taran joined the crossing.',
 r.crank&&'You recovered the crank at the ferry wreck.',
 r.stage>=4&&'Bram opened the safety lock.',
 r.gaugeRead&&r.stage<5&&'West relief first, then the east regulator.',
 r.stage>=5&&'Both valves are balanced. The lower sluice is open.',
 r.watcherDefeated&&'The Siltbound Watcher fell.',
 r.sealChoice&&(r.sealChoice==='homes'?'You protected the low homes.':'You protected the supply bridge.'),
 r.completed&&'Elen entrusted you with the Brackenford chart.',state.story.chapter2?.complete&&'The Salt Road survey is complete. Lysa opened the Greenward route.',state.story.chapter3?.complete&&'The Greenward crossing is secure. The highland road lies ahead.',state.story.chapter4?.complete&&'The Observatory survey is complete.',state.story.chapter5?.complete&&'The coastal lantern shines and Saltwind Quay is open.',state.story.chapter6?.complete&&'The harbour clocks agree in Solace.',state.story.chapter7?.complete&&'Dawnwatch remembers its name.'
 ].filter(Boolean).map(line=>'<li>'+line+'</li>').join('')
 p.innerHTML=panel('Journal',questTabs('main')+storyQuestCard(G.chapterInfo(state),q,state.story.step)+wayfinderPinCard(wayfinderSnapshot(state,G,{ids:state.journalPin?[state.journalPin]:[]}))+'<details class="journalDetails"><summary>Story so far</summary><ol class="journalList"><li>The ninth bell rang. Mira’s name has disappeared from the city’s memory.</li>'+(state.story.step>=2?'<li>Nessa directed you to the City Archive.</li>':'')+(state.story.step>=3?'<li>Iona found Mira’s message in the ledger. She has joined you.</li>':'')+(state.story.step>=4?'<li>The bell slate points to North Causeway.</li>':'')+(state.encounterDone?'<li>You encountered a Shade by the river. Cael and Iona fought together.</li>':'')+(state.story.arrived?'<li>Taran has given you the Wayfinder compass.</li>':'')+log+'</ol></details><details class="journalDetails"><summary>Visited places · '+state.story.visited.length+'</summary><p class="lore">'+(state.story.visited.length>100?state.story.visited.length+' locations · recent: '+state.story.visited.slice(-12).map(id=>G.MAPS[id].short).join(' · '):state.story.visited.map(id=>G.MAPS[id].short).join(' · '))+'</p><button data-questtab="ledger">Open region ledger</button></details>');return;}
 if(m==='world'){p.innerHTML=panel('Cartographer',mapPanel(state,G,ui));return;}
 if(m==='help'){p.innerHTML=panel('Field guide',GUIDE.guidePanel(state));return;}
 if(m==='reset'){p.innerHTML=panel('Restart the story?','<p class="tip">Your existing campaign is backed up before starting fresh. You can restore it from Pause.</p><button class="bigButton" id="confirmReset">Start fresh</button><button class="bigButton" id="closePanel">Cancel</button>');return;}
 p.innerHTML=panel('Pause','<button class="bigButton" id="resume">Resume</button><button class="bigButton" id="backJournalBtn">Back to Journal</button><button class="bigButton" id="helpMenuBtn">Field guide</button><button class="bigButton" id="settingsBtn">Settings</button><button class="bigButton" id="newRun">New story</button>'+(campaignChoice(campaignStorage,G.valid).hasBackup?'<button class="bigButton" id="restoreCampaign">Restore previous campaign</button>':'')+'<a class="bigButton" style="display:block;color:#e8d5b1;text-align:center" href="legacy-story-v02/">Previous 2D story opening</a><a class="bigButton" style="display:block;color:#e8d5b1;text-align:center" href="legacy-dungeon/">Previous dungeon prototype</a><p class="lore">Original art, story, gameplay and code. Astrolabe is an exploratory vertical slice, not a finished full RPG.</p>');
}
const cinema=createStoryCinema({factory,settings:()=>deviceSettings,onClose:()=>{$('game').inert=false;$('overlay').inert=false;stop();renderUI();(state.menu==='journal'?$('panelBody').querySelector('[data-scenes]'):$('journalBtn'))?.focus()}})
function playStoryScene(id='floodgate'){const memory=id==='redSeal'||id==='borrowed';if((id==='borrowed'?!borrowedAvailable(state):id==='redSeal'?!sealAvailable(state):!sceneAvailable(state,id))||state.battle||(state.dialog&&!memory)||cinema.active||restCinema.active||campaignPending)return;if(!memory&&state.menu!=='journal'){setMounted(state,false,state.map);save();}cancelInput();$('game').inert=true;$('overlay').inert=true;cinema.play(id==='briarwatch'?state.story.chapter3?.choice:id==='highmarket'?state.story.chapter4?.choice:state.story.river?.sealChoice,id,state.menu==='journal')}
const restCinema=createRestCinema({factory,settings:()=>deviceSettings,onClose:()=>{$('game').inert=false;$('overlay').inert=false;stop();lastStamp=performance.now();renderUI();$('interact')?.focus()}})
function playRestScene(receipt){if(!receipt||cinema.active||restCinema.active)return;cancelInput();$('game').inert=true;$('overlay').inert=true;restCinema.play(receipt)}
const fight=encounter($('battle'),G,save,()=>{stop();lastMap=null;renderUI()},()=>deviceSettings)
let contextAction;
let inputModal=false,coachTravelActive=false;
function showNightWarning(){
 if(campaignPending||openingSplash.active)return;
 if(queueWinterWarning(state))save();
 const night=nightWarningPending(state),winter=!night&&winterWarningPending(state);
 if((!night&&!winter)||state.battle||state.dialog||state.menu||state.victoryReceipt||cinema.active||restCinema.active||coachTravelActive||document.getElementById('nightWarningBox')||winter&&(fatiguePending(state)||document.querySelector('.questCompleteToast')))return;
 cancelInput();const modal=document.createElement('dialog');modal.id='nightWarningBox';modal.style.cssText='width:min(88vw,340px);border:2px solid #cdbd83;border-radius:12px;background:#19364d;color:#f5e5c0;padding:20px;box-shadow:0 0 32px #102439;text-align:center';modal.innerHTML='<h2 style="font-size:20px;margin:0 0 10px;color:#e5d2a2">'+(night?'Moonlight':'Winter arrives')+'</h2><p style="line-height:1.5">'+(night?NIGHT_WARNING:WINTER_WARNING)+'</p><button type="button" style="width:100%;min-height:44px;margin-top:10px" id="nightWarningOK">Understood</button>';document.body.append(modal);
 const close=()=>{if(!(night?dismissNightWarning(state):dismissWinterWarning(state)))return;modal.close();modal.remove();save();renderUI();};modal.querySelector('button').onclick=close;modal.addEventListener('cancel',e=>{e.preventDefault();close()});modal.showModal();
}
function renderUI(){
 syncWardrobe(state);setRenderAppearance(state);if(state.menu==='tailor'){chooseAppearance(false);return;}
 if(state.menu!=='saltTrade')ui.handsOn=null;
 if(campaignPending){openingSplash.skip();state.menu='campaignChoice';$('game').classList.add('busy');$('dialog').hidden=true;$('battle').hidden=true;hint.hidden=true;thoughtBubble.tick(performance.now(),true);showMenu();return;}
 ensureMountContext(state,G.mapOf(state));
 const greet=livingGreeting(state,G.MAPS);if(greet){questToast.enqueue([greet]);if(greet.approach)pubApproachVisual={...greet.approach,start:performance.now()};}
 const questState=G.sideJournal(state);if(state.journalPin&&[...questState.optional,...(questState.priority||[])].some(q=>q.id===state.journalPin&&q.status==='completed'))setQuestPin(state,G,null);wayfinderHUD.update(state,G,questState,!!(state.menu||state.dialog||state.battle||state.victoryReceipt));updatePackPrompt(state,{stop,save,installed:RELEASE_THROUGH>=15,canOpen:()=>!campaignPending&&!chronicleLeaving&&!state.menu&&!state.dialog&&!state.battle&&!state.victoryReceipt});questToast.enqueue(questCompletions.scan(questState));thoughtBubble.enqueue(thoughts.scan(G.getObjective(state),questState).filter(q=>!q.main));questToast.enqueue(GUIDE.guideNotices(state));
 const progress=partyProgress(state),levels=levelChanges(lastPartyProgress,progress).filter(r=>r.to>r.from);
 if(!state.battle&&!state.victoryReceipt&&levels.length)questToast.enqueue(levels.map(r=>({id:'level:'+r.id,label:'LEVEL UP',title:r.name+' · Lv '+r.from+' → '+r.to,detail:gainText(r.gains)})));
 lastPartyProgress=progress;

 // Release transient input before disabling/hiding controls, and again on a
 // real modal exit. This does not clear dialogue, menus, story or battle.
 const modal=!!(state.dialog||state.battle||state.menu||state.victoryReceipt);
 if(modal!==inputModal){cancelInput();inputModal=modal;}
 issueFieldKit(state);
 if(waking&&state.dialog?.id!=="wake")lastMap=null;waking=state.dialog?.id==="wake";
 dirty=true;
 const seenCreature=visibleState(state);const note=fieldHint(state)||(!state.battle&&seenCreature?(seenCreature.alert?'Creature alert · approach or turn away':'Creature ahead · tap to approach or walk around'):'');hint.textContent=note;hint.hidden=!note;
 const area=G.interactionMap(state),near=[...area.npcs,...area.portals,...area.inspect].filter(n=>G.dist(state.hero,n)<=1).sort((a,b)=>G.dist(state.hero,a)-G.dist(state.hero,b))[0];
 $('interact').hidden=!near;contextAction=near;
 const availableSide=G.nearbySidePrompts(state).filter(c=>c.p.mode!=='completed');
 $('sideQuestBtn').hidden=!availableSide.length||!!state.menu;
 $('sideQuestBtn').textContent=availableSide.length===1?'Optional · '+availableSide[0].name:'Optional quests';
 const fullAction=near?.name?'Talk · '+near.name:near?.label||'Examine';$('interact').textContent=fullAction.length>52?fullAction.slice(0,49).replace(/\s+[^\s]*$/,'')+'…':fullAction;$('interact').setAttribute('aria-label',fullAction);$('interact').title=fullAction;
 $('game').classList.toggle('busy',!!(state.dialog||state.battle||state.menu||state.victoryReceipt));

 const p=G.getObjective(state),h=state.hero,m=G.mapOf(state),d=G.dialogue(state);climateHUD();
 document.querySelector('.chapter').textContent=G.chapterInfo(state).title;
 $('sceneBadge').title=G.chapterInfo(state).title;$('location').textContent=m.name;$('sceneBadge').textContent=m.short+phaseBadge(state);$('partyBadge').textContent=episodeLeader(state)?(episodeLeader(state)==='iona'?'Iona leads':episodeLeader(state)==='cael'?'Cael leads':'Taran leads'):state.party?.length>1?'Party · '+state.party.length:'';$('questTitle').textContent=p.title;$('questText').textContent=p.text;$('event').textContent=state.event;
 $('dialog').hidden=!d;
 if(d){$('speaker').textContent=d.speaker;$('line').textContent=d.text;$('face').hidden=!d.portrait;if(d.portrait)portrait($('face'),['Taran','Nessa','Elen','Cael','Iona'].includes(d.speaker)?d.speaker.toLowerCase():d.portrait,true);$('choices').innerHTML=d.last&&d.options?d.options.map(o=>'<button data-choice="'+o.id+'"'+(o.disabled?' disabled':'')+'>'+o.label+'</button>').join(''):'';$('advance').hidden=!!(d.last&&d.options);$('advance').textContent=state.dialog.id==='wake'&&d.last?'Get out of bed':d.last?'Continue':'Next';}
 if(state.battle||state.victoryReceipt)fight.show(state)
 const locked=!!(d||state.battle||state.menu||state.victoryReceipt);document.querySelectorAll('#joystick,#interact,#sideQuestBtn,#journalBtn,#worldMap,footer button,#menuBtn,#mountBtn').forEach(el=>el.disabled=locked);const mb=$('mountBtn');if(mb){mb.hidden=!anyMountOwned(state)||(!canMount(state,m)&&!anyMounted(state));const mounted=anyMounted(state);mb.setAttribute('aria-label',(mounted?'Dismount ':'Mount ')+activeMountName(state));mb.title=(mounted?'Dismount ':'Mount ')+activeMountName(state);mb.querySelector('small').textContent=mounted?'Dismount':'Ride';mb.setAttribute('aria-pressed',String(mounted));$('game').classList.toggle('with-mount',!mb.hidden);const icon=mb.querySelector('canvas');if(icon.dataset.painted!==activeMountId(state)){const ct=icon.getContext('2d');if(activeMountId(state)==='mossback')mossbackAnimalSprite(ct,'right',0,false);else futureMountSprite(ct,activeMountId(state),'right',0,false,false);icon.dataset.painted=activeMountId(state)}}
 showMenu()
 if(state.menu&&state.menu!=='settings')trim($('panelBody'))
 if(d)trim($('dialog'))
 if(near)trim($('interact').parentElement)
 const seal=claimSeal(state),borrowed=claimBorrowed(state)
 save();
 if(seal){openingSplash.skip();playStoryScene('redSeal')}
 else if(borrowed){openingSplash.skip();playStoryScene('borrowed')}
 else showNightWarning()
}
function sceneTransition(){let f=$('fade');f.classList.add('on');setTimeout(()=>f.classList.remove('on'),150);}
// A companion passage can relocate the party while staying in the same map.
 // Reset the continuous walker just as for a doorway, rather than leaving
 // its visual position at the old tile and blocking every subsequent step.
function finishPortalTransition(){sceneTransition();stop();joyRelease();lastMap=null;dirty=true;}
function enterPortal(id){const before={map:state.map,x:state.hero.x,y:state.hero.y};const ok=G.interactPortal(state,id);if(ok&&(state.map!==before.map||state.hero.x!==before.x||state.hero.y!==before.y))finishPortalTransition();return ok}
function walk(dx,dy){if(document.getElementById('chapterPackDialog')||creatorActive||openingSplash.active||state.dialog||state.battle||state.menu||state.victoryReceipt||fight.busy)return false;let oldMap=state.map,expectedX=state.hero.x+dx,expectedY=state.hero.y+dy;let ok=G.move(state,dx,dy);if(state.map!==oldMap||(ok&&!state.dialog&&!state.battle&&(state.hero.x!==expectedX||state.hero.y!==expectedY))){finishPortalTransition();}
 if(state.dialog||state.battle){stop();joyRelease()}renderUI();return ok;
}
// Skip unnecessary right-angle turns across open ground. Keep narrow corners
// and doorway crossings on the original reachable route.
function simplify(route,m){
 let x=heroVis.x,z=heroVis.z
 const result=[]
 function clear(p){
   const steps=Math.ceil(10*Math.hypot(p.x-x,p.y-z))
   for(let i=1;i<=steps;i++){
     const a=x+(p.x-x)*i/steps,b=z+(p.y-z)*i/steps
     for(const u of [Math.round(a-.22),Math.round(a+.22)])for(const v of [Math.round(b-.22),Math.round(b+.22)]){
       if(G.blocked(state.map,u,v,state)||G.npcAt(state.map,u,v,state))return false
       if(m.portals.some(r=>r.x===u&&r.y===v&&(p.x!==u||p.y!==v)))return false
     }
   }
   return true
 }
 for(let i=0;i<route.length;){
   let j=i
   for(let k=Math.min(i+10,route.length-1);k>i;k--)if(clear(route[k])){j=k;break}
   const p=route[j];result.push(p);x=p.x;z=p.y;i=j+1
 }
 return result
}
function tapTarget(e){
 if(state.dialog||state.battle||state.menu||state.victoryReceipt||fight.busy||!view.camera)return;stop();let r=c.getBoundingClientRect(),scale=Math.min(r.width/CW,r.height/CH),left=r.left+(r.width-CW*scale)/2,top=r.top+(r.height-CH*scale)/2;
 const sx=(e.clientX-left)/scale,sy=(e.clientY-top)/scale,tag=view.pick(sx,sy),ground=view.groundAt(sx,sy);
 let x=Math.floor(ground.x),y=Math.floor(ground.z),m=G.interactionMap(state),h=state.hero,target=null,portal=null;
 if(tag?.kind==='ecology'){const monster=visibleState(state);if(monster){x=monster.x;y=monster.y;}}
 if(tag?.kind==='npc')target=m.npcs.find(n=>n.id===tag.id);if(tag?.kind==='inspect')target=m.inspect.find(n=>n.id===tag.id);
 if(tag?.kind==='portal')portal=m.portals.find(p=>p.id===tag.id);
 if(!target&&!portal){if(x<0||y<0||x>=m.w||y>=m.h)return;target=[...m.npcs,...m.inspect].find(n=>n.x===x&&n.y===y);portal=m.portals.find(p=>p.x===x&&p.y===y);if(!portal){let building=m.objects.find(o=>o.kind==='house'&&x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h);if(building)portal=m.portals.find(p=>p.x===building.doorX&&p.y===building.y+building.h);}}
 let route=null;if(target)route=G.interactionRoute(state,target.id);
 else if(portal)route=G.reachable(state.map,h,portal,{state});else route=G.reachable(state.map,h,{x,y},{state});
 if(!route){state.event='That spot is not reachable. Try a path or doorway.';renderUI();return;}
 if(!route.length){if(!target&&!portal){waypoint={x:h.x,y:h.y};return}if(target)G.interactTarget(state,target.id);else if(portal)enterPortal(portal.id);renderUI();return;}
 // Link the visual position to the route, retaining the current fractional offset.
 routeGoal={target,portal,ground:{x,y}};routeRetries=blockedMs=0;
 // Keep the last two cardinal steps into a selected doorway. This prevents
 // overshooting the threshold on a visually shortened diagonal.
 path=portal&&route.length>2?[...simplify(route.slice(0,-2),m),...route.slice(-2)]:portal?route:simplify(route,m);
 arrival=target??portal;dirty=true;

}
let press,lastTap;
c.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button||joystickId!==null||fight.busy||state.victoryReceipt||state.battle||state.menu||state.dialog)return
 press=e;try{if(e.isTrusted)c.setPointerCapture(e.pointerId)}catch{/* Pointer may already be released by mobile browser. */}
});
c.addEventListener('pointermove',e=>{if(press?.pointerId===e.pointerId&&Math.hypot(e.clientX-press.clientX,e.clientY-press.clientY)>9)press=null});
c.addEventListener('pointerup',e=>{
 if(press?.pointerId!==e.pointerId)return
 const start=press;press=null
 if(joystickId!==null||e.timeStamp-start.timeStamp>550||Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)>9)return
 if(lastTap&&e.timeStamp-lastTap.timeStamp<270&&Math.hypot(e.clientX-lastTap.clientX,e.clientY-lastTap.clientY)<18)return
 lastTap=e;tapTarget(e)
});
for(const ev of ['pointercancel','lostpointercapture'])c.addEventListener(ev,()=>press=null)
let buttonPress
document.addEventListener('pointerdown',e=>{buttonPress=e.target.closest('button')?{pointerId:e.pointerId,clientX:e.clientX,clientY:e.clientY,dragged:false}:null},true)
document.addEventListener('pointermove',e=>{if(buttonPress?.pointerId===e.pointerId&&Math.hypot(e.clientX-buttonPress.clientX,e.clientY-buttonPress.clientY)>10)buttonPress.dragged=true},true)
document.addEventListener('pointercancel',e=>{if(buttonPress?.pointerId===e.pointerId)buttonPress=null},true)
document.addEventListener('click',e=>{const dragged=buttonPress?.dragged;buttonPress=null;if(e.detail&&(dragged||joystickId!==null)){e.preventDefault();e.stopImmediatePropagation()}},true)

const joy=$('joystick'),knob=$('knob');
function releaseCapture(el,id){if(id===null||id===undefined)return;try{if(el.hasPointerCapture(id))el.releasePointerCapture(id)}catch{/* Stale touch id is already released. */}}
function joyRelease(e){if(e&&e.pointerId!==joystickId)return;const id=joystickId;joystickId=null;stick=null;walkUntil=0;dirty=true;knob.style.transform='translate(-50%,-50%)';releaseCapture(joy,id)}
function cancelInput(){const id=press?.pointerId;press=null;lastTap=null;buttonPress=null;releaseCapture(c,id);stop();joyRelease()}

function joyMove(e){if(e.pointerId!==joystickId)return;const r=joy.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,m=Math.hypot(dx,dy),lim=26;
 knob.style.transform='translate(calc(-50% + '+(m>lim?dx/m*lim:dx)+'px),calc(-50% + '+(m>lim?dy/m*lim:dy)+'px))';
 if(m<5||!view.camera){stick=null;walkUntil=0;return}
 const center=view.groundAt(CW/2,CH/2),point=view.groundAt(CW/2+dx,CH/2+dy);
 stick={dx:point.x-center.x,dz:point.z-center.z,speed:.14+.86*Math.pow(Math.min(1,(m-5)/25),1.24)};

}
joy.addEventListener('pointerdown',e=>{if(joystickId!==null||state.dialog||state.battle||state.menu||state.victoryReceipt||fight.busy)return;e.preventDefault();stop();joystickId=e.pointerId;try{if(e.isTrusted)joy.setPointerCapture(e.pointerId)}catch{/* Capture is optional; dragging still works on the element. */}joyMove(e);});
joy.addEventListener('pointermove',joyMove);joy.addEventListener('pointerup',joyRelease);joy.addEventListener('pointercancel',joyRelease);joy.addEventListener('lostpointercapture',joyRelease);
function advanceStory(choice){if(restCinema.active||cinema.active)return;const previous=storySnapshot(state),legacyRest=choice==='rest'&&((state.map==='millInn'&&['millRest','innkeeperPell'].includes(state.dialog?.id))||(state.map==='highlodge'&&['highRest','highInnkeeper'].includes(state.dialog?.id))),restBefore=legacyRest?restSnapshot(state):null;const ok=G.advance(state,choice);const freshScene=claimStoryScene(state,previous),receipt=ok&&restBefore?paidRestReceipt(restBefore,state,restBefore.map==='millInn'?4:2):null;if(receipt){playRestScene(receipt);renderUI();}else{renderUI();if(freshScene)playStoryScene(freshScene)}}
$('advance').onclick=()=>advanceStory();$('choices').onclick=e=>{let b=e.target.closest('[data-choice]');if(b)advanceStory(b.dataset.choice)};
if($('mountBtn'))$('mountBtn').onclick=()=>{if(cinema.active||restCinema.active||fight.busy||state.battle||state.dialog||state.menu||state.victoryReceipt)return;stop();if(toggleMount(state,G.mapOf(state))){followers=[];dirty=true;renderUI()}};
$('sideQuestBtn').onclick=()=>{if(fight.busy||state.battle||state.victoryReceipt||state.menu||state.dialog)return;stop();if(G.openSideQuest(state))renderUI();};
$('interact').onclick=()=>{
 if(fight.busy||state.battle||state.victoryReceipt||state.menu||state.dialog)return;
 stop()
 const p=contextAction,h=state.hero
 if(!p||G.dist(h,p)>1)return
 if(p.to&&G.dist(h,p)===1){routeGoal={portal:p};arrival=p;path=[{x:p.x,y:p.y}];dirty=true;return}
 if(p.to)enterPortal(p.id);else G.interactTarget(state,p.id)
 renderUI()
};
for(let [id,m] of [['menuBtn','menu'],['worldMap','world'],['journalBtn','journal'],['partyBtn','party'],['equipBtn','equipment'],['bagBtn','bag'],['helpBtn','help']])$(id).onclick=()=>{if(fight.busy||state.battle||state.victoryReceipt||state.dialog)return;stop();ui={member:state.party[0],tab:m==='equipment'?'Gear':'All'};state.menu=m;renderUI();};
$('panelBody').addEventListener('click',e=>{
 const target=e.target.closest('[data-mapfeature]');
 if(state.menu==='world'&&target){ui.mapSelection=target.dataset.mapfeature;showMenu();return;}
 const b=e.target.closest('button');if(!b||b.id==='fishReel')return
 if(campaignPending){if(b.id==='campaignFresh')reset();else if(b.id==='campaignContinue')activateCampaign(keepCampaign(campaignStorage,G.valid,{raw:lastPersistedRaw}));else if(b.id==='campaignRetry')location.reload();return;}
 if(state.menu==='journal'&&b.hasAttribute('data-chronicles-open')){
  ui.chronicleSelected=null;state.menu='chronicles';showMenu();$('panelTitle')?.focus({preventScroll:true});return;
 }
 if(state.menu==='chronicles'){
  const present=id=>{ui.chronicleSelected=id;showMenu();$('panelTitle')?.focus({preventScroll:true})};
  if(b.hasAttribute('data-chronicle-volume')&&chronicleById(b.dataset.chronicleVolume)){present(b.dataset.chronicleVolume);return;}
  if(b.hasAttribute('data-chronicle-read')){
   if(ui.chronicleSelected==='iona'&&chronicleById('iona').available)present('iona-reading');
   else if(chronicleById(ui.chronicleSelected)?.available)present(ui.chronicleSelected+'-reading');
   else present(ui.chronicleSelected);
   return;
  }
  if(b.hasAttribute('data-chronicle-enter')){
   const id=String(ui.chronicleSelected||'').replace(/-reading$/,'');if(!String(ui.chronicleSelected).endsWith('-reading')||b.disabled||!$('panelBody').contains(b))return;
   b.disabled=true;
   enterChronicle(id).then(ok=>{if(!ok&&state.menu==='chronicles'&&b.isConnected)present(id)});
   return;
  }
  if(b.hasAttribute('data-chronicle-shelf')){
   const prior=String(ui.chronicleSelected||'').replace(/-reading$/,'');
   present(null);$('panelBody').querySelector('[data-chronicle-volume="'+prior+'"]')?.focus({preventScroll:true});return;
  }
  if(b.hasAttribute('data-chronicle-back')){
   ui.chronicleSelected=null;state.menu='journal';showMenu();trim($('panelBody'));$('panelBody').querySelector('[data-chronicles-open]')?.focus({preventScroll:true});return;
  }
 }
 if(state.menu==='party'&&b.dataset.mountSelect){selectFutureAnimal(state,b.dataset.mountSelect);followers=[];dirty=true;renderUI();return;}
 if(state.menu==='party'&&['overview','skills','disciplines'].includes(b.dataset.partyTab)){ui.partyTab=b.dataset.partyTab;showMenu();$('panelBody').querySelector('[data-party-tab="'+ui.partyTab+'"]')?.focus({preventScroll:true});return;}
 if(state.menu==='party'&&ui.partyTab==='disciplines'&&disciplineClick(state,ui,b)){renderUI();$('panelBody').querySelector('[data-discipline-inspector]')?.scrollIntoView({block:'nearest'});return;}
 if(state.menu==='party'&&['cael','iona','taran'].includes(b.dataset.skillMember)){ui.skillMember=b.dataset.skillMember;showMenu();$('panelBody').querySelector('[data-skill-member="'+ui.skillMember+'"]')?.focus({preventScroll:true});return;}
 if(state.menu==='world'&&b.dataset.coachTo){
  if(coachTravelActive||cinema.active||restCinema.active||fight.busy)return;
  stop();if(takeCoach(state,G,b.dataset.coachFrom,b.dataset.coachTo,Number(b.dataset.coachFee))){lastMap=null;ui.mapSelection='';renderUI();coachTravelActive=true;$('game').inert=true;$('overlay').inert=true;playCoachJourney(b.dataset.coachFrom,b.dataset.coachTo,{reduced:deviceSettings.reducedEffects||matchMedia('(prefers-reduced-motion: reduce)').matches,done:()=>{coachTravelActive=false;$('game').inert=false;$('overlay').inert=false;stop();renderUI();$('worldMap')?.focus()}});}return;
 }
 if(state.menu==='journal'&&b.dataset.questpin){if(setQuestPin(state,G,b.dataset.questpin))renderUI();return;}
 if(['journal','world'].includes(state.menu)&&b.dataset.questunpin){setQuestPin(state,G,null);delete ui.trackedQuest;ui.mapSelection='';renderUI();return;}
 if(state.menu==='journal'&&b.dataset.questmap){
  if(!setQuestPin(state,G,b.dataset.questmap))return;
  ui.mapTab='local';ui.mapSelection='';state.menu='world';renderUI();$('panel').scrollTop=0;
  return;
 }
 if(state.menu==='world'&&b.dataset.questlocal){
  const route=wayfinderSnapshot(state,G,{ids:[state.journalPin]}).guidance[state.journalPin]?.route;
  if(route?.feature===b.dataset.questlocal){ui.mapTab='local';ui.mapSelection=route.feature;showMenu();
   // The pinned route may already be selected. Jump within the map panel,
   // never within the actual world, so the tap has a visible result.
   const target=[...$('panelBody').querySelectorAll('[data-mapfeature]')].find(a=>a.dataset.mapfeature===route.feature);
   const map=$('wayfinderMapFocus'),panel=$('panelBody').querySelector('.cartBody')||$('panel'),tabs=panel?.querySelector('.cartTabs');if(map&&panel)panel.scrollTop=Math.max(0,panel.scrollTop+map.getBoundingClientRect().top-panel.getBoundingClientRect().top-(tabs?.offsetHeight||0)-5);target?.focus({preventScroll:true});
  }return;
 }
 if(state.menu==='world'&&b.dataset.questback){state.menu='journal';ui.questTab='optional';ui.questArea=null;renderUI();$('panel').scrollTop=0;return;}
 if(state.menu==='journal'&&b.dataset.questarea){ui.questTab='optional';ui.questArea=b.dataset.questarea==='all'?null:b.dataset.questarea;ui.questPage=0;ui.questFilter='all';renderUI();return;}
 if(state.menu==='journal'&&b.dataset.ledgerfilter){ui.ledgerFilter=b.dataset.ledgerfilter;ui.ledgerPage=0;renderUI();return;}
 if(state.menu==='journal'&&b.dataset.ledgerpage!==undefined){ui.ledgerPage=Math.max(0,Number(b.dataset.ledgerpage)||0);renderUI();$('panel').scrollTop=0;return;}
 if(state.menu==='world'&&b.dataset.maptab){ui.mapTab=b.dataset.maptab;ui.mapSelection='';showMenu();return;}
 if(state.menu==='settings'){
  const change=settingChange(b);
  if(change){
   deviceSettings=updateSettings(deviceSettings,change,deviceStorage);applySettings();showMenu();
   const selector=b.id?'#'+b.id:'[data-setting="'+b.dataset.setting+'"][data-value="'+b.dataset.value+'"]';
   $('panelBody').querySelector(selector)?.focus();return
  }
 }
 if(b.dataset.scenes){playStoryScene(b.dataset.scenes);return}
 if(b.id==='journalSettingsBtn')state.menu='settings';
 else if(b.id==='journalPauseBtn')state.menu='menu';
 else if(b.id==='backJournalBtn')state.menu='journal';
 else if(b.id==='closePanel'||b.id==='resume'){if(state.menu==='fishCabinet')cabinetClose(state);if(state.menu==='fishing'||state.menu==='fishMarket')cancelFishing(state);if(state.menu==='signalWeave')tavernClose(state);if(state.menu==='livingPub')stopPubMusic();G.closeSideQuest(state);state.menu=null;}
 else if(b.dataset.questtab){ui.questTab=b.dataset.questtab;ui.questPage=0;ui.questArea=null;}
 else if(b.dataset.questfilter){ui.questFilter=b.dataset.questfilter;ui.questPage=0;}
 else if(b.dataset.questpage!==undefined)ui.questPage=Math.max(0,Number(b.dataset.questpage)||0);
 else if(b.dataset.memoryfilter){ui.memoryFilter=b.dataset.memoryfilter;ui.memoryPage=0;}
 else if(b.dataset.memorypage!==undefined)ui.memoryPage=Math.max(0,Number(b.dataset.memorypage)||0);
 else if(b.dataset.sidequest){
  const prior=!!state.story.river?.letterReturned
  const result=G.chooseSideQuest(state,b.dataset.sidecontact,b.dataset.sidequest,b.dataset.sidechoice)
  if(result.ok&&b.dataset.sidequest==='name-in-reeds'&&claimSeal(state,prior)){renderUI();playStoryScene('redSeal');return}
 }
 else if(state.menu==='saltTrade'&&b.dataset.saltMember){ui.handsOn=null;ui.saltMember=b.dataset.saltMember;ui.saltNote='';}
 else if(state.menu==='saltTrade'&&b.dataset.saltTab){ui.handsOn=null;saltTradeAction(state,'tab',{tab:b.dataset.saltTab});ui.saltNote='';}
 else if(state.menu==='saltTrade'&&b.dataset.craftOp){handsOnAction(state,ui.handsOn,b.dataset.craftOp,b.dataset.craftToken,b.dataset.craftValue,b.dataset.craftStage);renderUI();$('panelBody').querySelector('.handsOnCraft')?.scrollIntoView({block:'nearest'});return;}
 else if(state.menu==='saltTrade'&&b.dataset.saltOp==='handsOn'){ui.handsOn=beginHandsOn(state,b.dataset.saltId,ui.saltMember);ui.saltNote=ui.handsOn?'':'Not enough materials, crowns or unused gear.';}
 else if(state.menu==='saltTrade'&&b.dataset.saltOp){ui.handsOn=null;ui.saltNote=saltTradeAction(state,b.dataset.saltOp,{id:b.dataset.saltId,member:ui.saltMember})?state.event:'Not enough materials, crowns or unused gear.';}
 else if(state.menu==='museumGallery'&&b.dataset.museumSection){ui.museumSection=b.dataset.museumSection;}
 else if(state.menu==='museumLocker'&&b.dataset.lockerTabMember){ui.lockerMember=b.dataset.lockerTabMember;ui.lockerNote='';}
 else if(state.menu==='museumLocker'&&b.dataset.lockerTab){ui.lockerTab=b.dataset.lockerTab;ui.lockerNote='';}
 else if(state.menu==='museumLocker'&&b.dataset.lockerAction){ui.lockerNote=lockerAction(state,b.dataset.lockerAction,b.dataset.lockerMember,b.dataset.lockerItem)?state.event:'Unavailable: check ownership, equipped slots, capacity and level.';}
 else if(state.menu==='buildWorkshop'&&b.dataset.buildAction){buildAction(state,b.dataset.buildAction,b.dataset.buildArg,b.dataset.buildMember);}
 else if(b.dataset.phaseTide){stop();if(phaseTideAction(state,b.dataset.phaseTide)){dirty=true;lastMap=null;}}
 else if(state.menu==='camp'&&b.dataset.bond){bondCampAction(state,b.dataset.bond,b.dataset.bondId);}
 else if(state.menu==='camp'&&b.dataset.camp){campAction(state,b.dataset.camp,b.dataset.campId);}
 else if(b.dataset.farmTab)ui.farmTab=b.dataset.farmTab
 else if(b.dataset.farmSelect){ui.farmPlot=Number(b.dataset.farmSelect);ui.farmTab='plots'}
 else if(state.menu==='livingPub'&&b.dataset.living){if(b.dataset.living==='music')startPubMusic();else if(b.dataset.living==='stopmusic')stopPubMusic();else livingAction(state,b.dataset.living);}
 else if(state.menu==='signalWeave'&&b.dataset.weave){tavernAction(state,b.dataset.weave,{cell:b.dataset.cell,nonce:b.dataset.nonce,turn:b.dataset.turn});}
 else if(state.menu==='fishCabinet'&&b.dataset.cabinetOp){if(cabinetAction(state,b.dataset.cabinetOp,b.dataset.cabinetFish)){dirty=true;}}
 else if(b.dataset.fishTab&&(state.menu==='fishing'||state.menu==='fishMarket')){ui.fishTab=b.dataset.fishTab;}
 else if(b.dataset.fish&&(state.menu==='fishing'||state.menu==='fishMarket')){fishingAction(state,b.dataset.fish,{id:b.dataset.fishId,nonce:b.dataset.fishNonce});}
 else if(b.dataset.farm){if(restCinema.active)return;const before=b.dataset.farm==='rest'?restSnapshot(state):null,cost=innRestCost(state),ok=farmAction(state,b.dataset.farm,{id:b.dataset.plot,crop:b.dataset.crop});if(ok&&before){const receipt=paidRestReceipt(before,state,cost);if(receipt)playRestScene(receipt);renderUI();return}}
 else if(b.id==='helpMenuBtn')state.menu='help'
 else if(b.id==='settingsBtn')state.menu='settings'
 else if(b.id==='newRun'){campaignError='';state.menu='reset';}
 else if(b.id==='restoreCampaign'){campaignError='';const backups=campaignBackups(campaignStorage,G.valid,s=>G.chapterInfo(s).index);restoreCandidates=backups.items;selectedBackup=null;if(!backups.ok)campaignError=backups.reason;state.menu='restoreCampaign';} 
 else if(state.menu==='restoreCampaign'&&b.dataset.backupKey){selectedBackup=restoreCandidates.find(x=>x.key===b.dataset.backupKey)||null;}
 else if(b.id==='confirmRestore'&&state.menu==='restoreCampaign'&&selectedBackup){activateCampaign(restoreCampaign(campaignStorage,G.valid,{raw:lastPersistedRaw,backupKey:selectedBackup.key,backupRaw:selectedBackup.raw}));return;}
 else if(b.id==='confirmReset'){reset();return}
 else select(state,ui,b)
 renderUI()
 if(b.dataset.questpage!==undefined||b.dataset.bagpage!==undefined)$('panel').scrollTop=0;
 if(b.dataset.item||b.dataset.send)$('panelBody').querySelector('.inspect')?.scrollIntoView({block:'nearest'})
})
$('panelBody').addEventListener('keydown',e=>{
 const target=e.target.closest('[data-mapfeature]');if(state.menu==='world'&&target&&(e.key==='Enter'||e.key===' ')){
 e.preventDefault();e.stopPropagation();const id=target.dataset.mapfeature;ui.mapSelection=id;showMenu();
 [...$('panelBody').querySelectorAll('[data-mapfeature]')].find(a=>a.dataset.mapfeature===id)?.focus();
 }
});
document.addEventListener('keydown',e=>{if(document.getElementById('chapterPackDialog')||creatorActive||openingSplash.active||campaignPending||coachTravelActive||restCinema.active||cinema.active||fight.busy||state.battle||state.victoryReceipt)return;let d={ArrowUp:[0,-1],w:[0,-1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0],ArrowDown:[0,1],s:[0,1]}[e.key];if(d&&!state.dialog&&!state.battle&&!state.menu){e.preventDefault();if(!e.repeat){stop();dirHeld=d;}}else if(e.key==='Escape'&&state.menu==='chronicles'){e.preventDefault();$('panelBody').querySelector('[data-chronicle-shelf],[data-chronicle-back]')?.click();}else if(e.key==='Escape'&&state.menu){if(state.menu==='fishCabinet')cabinetClose(state);if(state.menu==='fishing'||state.menu==='fishMarket')cancelFishing(state);if(state.menu==='signalWeave')tavernClose(state);if(state.menu==='livingPub')stopPubMusic();G.closeSideQuest(state);state.menu=null;renderUI()}else if(e.key==='Enter'&&state.dialog){advanceStory();}});
document.addEventListener('keyup',e=>{if(/^(Arrow.+|[wasd])$/.test(e.key))dirHeld=null});renderUI();requestAnimationFrame(frame);
for(const [id,label] of Object.entries({journalBtn:'Journal',bagBtn:'Inventory',equipBtn:'Gear',partyBtn:'Party',worldMap:'World map',menuBtn:'Open pause menu'})){
 const b=$(id);b.setAttribute('aria-label',label);b.title=label;b.innerHTML=sign(id)+(id==='menuBtn'?'':'<small>'+(id==='worldMap'?'Map':id==='bagBtn'?'Bag':label)+'</small>')
}
