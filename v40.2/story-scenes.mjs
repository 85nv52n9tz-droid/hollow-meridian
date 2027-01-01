import {filmIds,endingSnapshot} from './private-endings.mjs'
import {coastScene} from './chapter567.mjs';
// Authored, deterministic story timeline. No rewards, no movement of save-state,
 // and no automatic replay for saves that already reached the seal before V9.
export const FLOOD_SCENE='floodgate';
export const DURATION=13_000;
export function availableScene(s){return ['homes','bridge'].includes(s.story?.river?.sealChoice)}
export function claimNewScene(s,previousChoice){
 if(previousChoice||!availableScene(s)||s.story.sceneSeen?.floodgate)return false;
 s.story.sceneSeen={...s.story.sceneSeen,floodgate:true};return true
}
const clamp=(v)=>Math.max(0,Math.min(1,v));
const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
const mix=(a,b,t)=>a+(b-a)*t;
const n=(id,pal,x,z,dir='down',walk=false)=>({id,pal,x,z,dir,walk});
export function floodScene(choice,ms,reduced=false){
 const t=Math.max(0,Math.min(DURATION,ms))/1000,homes=choice==='homes';
 if(t<3.4){
  const p=ease(t/3.4),camera={x:mix(11.1,11.7,p),z:mix(7,5.8,p)};
  return {map:'sluiceCore',camera,hero:{x:11,z:7,dir:'up'},entities:[n('iona','iona',9.6,7.5,'right'),n('taran','taran',12.5,7.9,'up')],title:'The seal answers',speaker:'Taran',line:homes?'Let the east spillway take the flood. Those homes must stand.':'Hold the western route. We must keep supplies moving.',fade:clamp(Math.min(t/.35,(3.4-t)/.22)),water:null};
 }
 if(t<8){
  const a=t-3.4,p=ease(a/4.6),camera={x:mix(9.4,13.1,p),z:mix(8.2,7.9,p)};
  return {map:'reedMarsh',camera,hero:null,entities:[n('dara','oren',12.3,9.7,'up'),n('witness','sera',mix(8.5,10.1,p),10.4,'right',p<.95)],title:'The river changes',speaker:'Dara',line:homes?'Look! The river is dropping on the cottage side. The old crossing is taking the current.':'The bridge is holding. Warn the low cottages, we have time to move them.',fade:clamp(Math.min(a/.25,(8-t)/.25)),water:{homes,progress:p}};
 }
 const a=t-8,p=ease(a/5),camera={x:mix(18.8,17.4,p),z:mix(16.9,17.2,p)};
 return {map:'floodVillage',camera,hero:{x:19.1,z:17.9,dir:'left'},entities:[n('elen','elen',17.4,17.1,'right'),n('sera','sera',mix(14.2,16,p),15.9,'right'),n('nim','lark',mix(21.8,20.6,p),15.4,'down',p<.95),n('taran','taran',18.4,18.9,'up'),n('iona','iona',20.7,17.7,'left')].map(e=>e.id==='sera'?{...e,z:15.9,walk:p<.85}:e),title:'Brackenford breathes',speaker:a<2.8?'Elen':'Iona',line:a<2.8?(homes?'We still have our homes. Thank you. We can rebuild the crossing together.':'The ferries can bring food. We’ve begun moving the families uphill. Thank you.'):'What we do here matters to people, Cael. Remember that.',fade:clamp(Math.min(a/.35,(13-t)/.35)),water:null};
}

export function sceneDuration(id){return id==='floodgate'?DURATION:9000}
export function storySnapshot(s){return {...endingSnapshot(s),floodgate:s.story?.river?.sealChoice,brackenford:!!s.story?.river?.completed,saltmill:!!s.story?.chapter2?.complete,briarwatch:!!s.story?.chapter3?.complete,highmarket:!!s.story?.chapter4?.complete,saltwind:!!s.story?.chapter5?.complete,solace:!!s.story?.chapter6?.complete,dawnwatch:!!s.story?.chapter7?.complete}}
export function claimStoryScene(s,prior){
 const now=storySnapshot(s),id=['floodgate','brackenford','saltmill','briarwatch','highmarket','saltwind','solace','dawnwatch',...filmIds].find(k=>!prior[k]&&now[k]&&!s.story.sceneSeen?.[k]);
 if(!id)return null;s.story.sceneSeen={...s.story.sceneSeen,[id]:true};return id
}
export function sceneAvailable(s,id){return !!storySnapshot(s)[id]}
export function sceneShot(id,choice,ms){
 const coast=coastScene(id,ms);if(coast)return coast;
 if(id==='floodgate')return floodScene(choice,ms)
 if(id==='briarwatch'||id==='highmarket')return chapterEnding(id,ms,choice)
 const t=Math.max(0,Math.min(9,ms/1000)),p=ease(t/9),end=id==='saltmill',homes=choice==='homes';
 const camera=end?{x:mix(20,18.5,p),z:mix(16.9,15.4,p)}:{x:mix(19.5,17.3,p),z:mix(17.8,16.5,p)};
 const entities=end?[n('lysa','lysa',19,15.8,'down'),n('porter','oren',mix(22.5,20.7,p),17.8,'left',p<.9),n('iona','iona',18,17.5,'up'),n('taran','taran',20.8,18.7,'left')]:[n('elen','elen',17.4,17,'right'),n('sera','sera',mix(14.2,16,p),15.6,'right',p<.9),n('nim','lark',mix(22,20.6,p),15.9,'left',p<.95),n('iona','iona',20,18.5,'left'),n('taran','taran',18,18.9,'up')];
 return {map:end?'saltMill':'floodVillage',camera,hero:end?{x:19.2,z:17.4,dir:'up'}:{x:19,z:17.7,dir:'left'},entities,title:end?'Chapter II · The Salt Road':'Chapter I · Brackenford',speaker:t<4.4?(end?'Warden Lysa':'Elen'):(end?'Taran':'Iona'),line:t<4.4?(end?'You brought back a bearing. The survey hall has something solid to work with at last.':homes?'Our cottages are safe. We can start rebuilding. You have our gratitude.':'The west crossing holds. Everyone is accounted for, and supplies are on the way.'):(end?'A long road behind us, and another ahead. At least we know where to look now.':'You did more than open a gate today. You gave Brackenford a chance.'),fade:clamp(Math.min(t/.35,(9-t)/.4)),water:null}
}

// Chapter III and IV are authored from the town geometry. Cutscenes use only
// canonical completed flags; the timeline never writes to the game save.
export function chapterEnding(id,ms,choice){
 const t=Math.max(0,Math.min(9,ms/1000)),p=ease(t/9),briar=id==='briarwatch';
 const camera=briar?{x:mix(19.8,18.3,p),z:mix(14.9,16.6,p)}:{x:mix(17.1,18.5,p),z:mix(15.3,16.7,p)};
 const entities=briar?[
  n('briarSteward','steward',18,16,'down'),n('briarGardener','sera',mix(16,16.9,p),15.1,'right',p<.8),n('briarChild','lark',mix(22,20.7,p),17.6,'left',p<.9),n('iona','iona',19.6,17.5,'left'),n('taran','taran',17.6,18.7,'up')
 ]:[
  n('highArchivist','as4sage',18,15,'down'),n('highPostmaster','as4rose',mix(16.1,16.9,p),16.1,'right',p<.85),n('highChild','lark',mix(23,21.5,p),14.2,'left',p<.8),n('iona','iona',17.3,18,'right'),n('taran','taran',20,18.5,'up')
 ];
 return {map:briar?'briartown':'highmarket',camera,hero:{x:18.6,z:17.1,dir:'up'},entities,title:briar?'Chapter III · Briarwatch':'Chapter IV · Highmarket',
 speaker:t<4.4?(briar?'Steward Elspeth':'Seraine'):(briar?'Taran':'Iona'),
 line:t<4.4?(briar?'Hear that? Water in the channels again. We can tend our gardens and fill our cups.': 'You brought the observatory’s reading back to us. We can finally put the fragments together.'):
 (briar?(choice==='names'?'Carry those names carefully. They belong to people, not to a machine.':choice==='route'?'The original pages are safe. We will follow the bearing without erasing what remains.':'Let this be a place we remember for what grew here, not what was lost.'):choice==='publish'?'Let the names be heard. If someone asks why we kept searching, we have an answer.':choice==='shelter'?'We will keep the record safe until its people can be heard. The truth deserves care.':'A clue changes everything when someone has the courage to follow it. Thank you for staying.'),
 fade:clamp(Math.min(t/.35,(9-t)/.4)),water:null};
}
