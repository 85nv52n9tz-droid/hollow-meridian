import {puzzles} from './extra-puzzles.mjs';
import {sideStories} from './extra-side-stories.mjs';
import {testimony} from './extra-testimony.mjs';
import {sceneBeats} from './extra-episodes.mjs';
import {scenes,metadata} from './extra-story-data.mjs';
import {R,P,N,I,roadMap,chamber} from './chronicle-maps.mjs';
import {PALETTES} from './world.mjs';
export const catalog=Object.fromEntries(Object.entries(metadata).map(([id,v])=>[v.id,{...v,key:id}]));
const themes={town:{theme:'town',tone:[1.07,.99,.87]},snow:{theme:'trail',tone:[.83,.98,1.20]},trail:{theme:'trail',tone:[.94,1.03,.93]},cave:{theme:'cave',tone:[.82,.87,1.03]},shore:{theme:'trail',tone:[.85,1.06,1.10]}};
PALETTES.mira={...PALETTES.nessa,hair:'#663d37',hairHi:'#aa7256',coat:'#326d77',hi:'#9cc3b7',shadow:'#263d58'};
PALETTES.james={...PALETTES.cael,hair:'#7d5940',coat:'#876043',hi:'#b8a278',shadow:'#453c35'};
PALETTES.bess={...PALETTES.lark,hair:'#713e31',coat:'#326f6f',hi:'#9fc5a8',shadow:'#264c53'};
function makeMap(key,i,scene,len){
 const [name,theme,witness,,,challenge,,optional]=scene,id=`${key}_${i}`,w=30+(i%3)*4,h=24+(i%4)*2,cx=Math.floor(w/2);
 const obs=[R(3,3,5,4,theme==='cave'?'rock':theme==='town'?'house':'trees',theme==='town'?{variant:'inn',doorX:5,name:name.toUpperCase().split(' · ')[0]}:{}),R(w-9,3,5,4,theme==='town'?'house':theme==='shore'?'rock':'trees',theme==='town'?{variant:'archive',doorX:w-7,name:(witness+'’S PLACE').toUpperCase()}:{}),R(3,h-7,4,3,theme==='town'?'stall':theme==='cave'?'rock':'trees'),R(w-8,h-8,5,4,theme==='cave'?'rock':theme==='town'?'garden':'trees'),R(cx-5,Math.floor(h/2),2,2,theme==='cave'?'rock':'flowers'),R(2,12,2,1,'bench'),R(w-3,10,1,1,'lamp'),R(cx+4,5,1,1,'sign')];
 if(theme==='shore'){obs.push(R(cx+3,10,2,1,'barrel'))}
 if(theme==='cave')obs.push(R(cx-2,3,2,6,'rock'),R(cx+1,h-10,2,6,'rock'));
 if(theme==='snow')obs.push(R(cx-5,4,3,2,'rock'),R(cx+5,h-5,3,2,'rock'));
 const npcs=[N('witness',5,9,'keeper',witness),N('helper',w-6,8,'apprentice',optional),N('traveller',cx,h-5,'scribe',theme==='cave'?'Survey worker':'Passing traveller')];
 const inspect=[I('evidence',w-5,h-3,'Inspect evidence'),I('challenge',cx+4,7,challenge==='fish'?'Fishing water':challenge==='battle'?'Guardian trail':'Study the mechanism'),I('optional',4,h-4,'Search the side path'),I('camp',cx-4,8,'Review journal at shelter'),I('secondEvidence',cx+5,h-4,'Check the route independently'),I('reflection',cx-4,h-5,'Review the memory notes')];
 const portals=[...(i>0?[P('south',cx,h-1,`${key}_${i-1}`,Math.floor((30+((i-1)%3)*4)/2),1,'Previous region')]:[]),...(i<len-1?[P('north',cx,0,`${key}_${i+1}`,Math.floor((30+((i+1)%3)*4)/2),24+((i+1)%4)*2-2,'Continue the journey')]:[])];
 const m=(theme==='cave'?chamber:roadMap)(id,name,w,h,obs,npcs,inspect,portals,{...themes[theme],...(theme==='cave'?{region:'underworks'}:{}),roads:[R(cx-2,1,5,h-2,'path'),R(2,8,w-4,3,'path'),R(2,h-4,w-4,2,'path')],chronicleTrail:theme!=='town'&&theme!=='cave',chronicleRiver:false});if(theme==='shore')m.walls.push(R(2,8,3,7,'water'),R(w-5,12,3,7,'water'));return m;
}
const tasksFor=(key,i,s)=>{const [name,theme,witness,arrival,evidence,type,outcome,helper,optional]=s,map=`${key}_${i}`,prefix=`${key}${i}`,t=(id,target,title,lines,kind='talk')=>({id:prefix+id,map,target,title,lines,kind,...(kind==='puzzle'?{sequence:puzzles[key][i]}:{})});return [t('arrival','witness','Speak with '+witness,[arrival,sceneBeats[key][i][0]]),t('traveller','traveller','Hear another perspective',[testimony[key][i][0]]),t('evidence','evidence','Investigate the evidence',[evidence,sceneBeats[key][i][1]]),t('secondEvidence','secondEvidence','Check the evidence independently',[testimony[key][i][1]]),t('challenge','challenge',type==='fish'?'Land a catch':type==='battle'?'Clear the dangerous path':'Resolve the evidence',[sceneBeats[key][i][2]],type),t('review','camp','Record the discovery',[sceneBeats[key][i][3]]),t('reflection','reflection','Reflect on the journey',[testimony[key][i][2]]),t('return','witness','Report back to '+witness,[outcome])];};
const cache=new Map();
export function buildStory(id){if(cache.has(id))return cache.get(id);const key=catalog[id]?.key;if(!key)return null;const list=scenes[key],maps={},tasks=[],optional=[];for(let i=0;i<list.length;i++){const m=makeMap(key,i,list[i],list.length);maps[m.id]=m;tasks.push(...tasksFor(key,i,list[i]));optional.push({id:`${key}side${i}`,map:m.id,unlock:i*8,steps:[{target:'helper',title:'Speak with '+list[i][7],lines:[list[i][8],sideStories[key][i][0]]},{target:'optional',title:'Search the side path',lines:[sideStories[key][i][1]]},{target:'helper',title:'Return to '+list[i][7],lines:[sideStories[key][i][2]]}]});}
const story={...catalog[id],maps,tasks,optional,start:{map:`${key}_0`,x:15,y:20,dir:'up'}};cache.set(id,story);return story;}
export function freshExtra(story){return {v:1,stage:0,side:{},map:story.start.map,x:story.start.x,y:story.start.y,dir:'up',finished:false,turns:0,catches:0};}
export const remaining=(story,p)=>story.optional.filter(o=>(p.side[o.id]||0)<o.steps.length).length;
export function validExtra(p,story){if(p==null)return true;return p.v===1&&Number.isInteger(p.stage)&&p.stage>=0&&p.stage<=story.tasks.length&&!!story.maps[p.map]&&Number.isInteger(p.x)&&p.x>=0&&p.x<story.maps[p.map].w&&Number.isInteger(p.y)&&p.y>=0&&p.y<story.maps[p.map].h&&['up','down','left','right'].includes(p.dir)&&typeof p.finished==='boolean'&&p.finished===(p.stage===story.tasks.length)&&p.side&&Object.entries(p.side).every(([k,v])=>story.optional.some(o=>o.id===k&&p.stage>=o.unlock&&Number.isInteger(v)&&v>=0&&v<=o.steps.length));}
export function target(story,t){const m=story.maps[t.map];return [...m.npcs,...m.inspect].find(o=>o.id===t.target)}
export function advance(story,p,sideId=null){if(sideId){const o=story.optional.find(o=>o.id===sideId),n=p.side[sideId]||0;if(!o||p.stage<o.unlock||n>=o.steps.length)return false;p.side[sideId]=n+1;}else{if(p.finished)return false;p.stage++;p.finished=p.stage===story.tasks.length;}return true;}
