import {clockLight,chooseClimateLight,ensureClimate} from './campaign-climate.mjs';
import {queueNightWarning,nightWarningValid} from './night-encounters.mjs';
// V25 optional travel windows. No wall clock, resource cost, healing,
// crop growth, XP, story flags or real-time expiration. Legacy default = day/high.
const W='coastReach';
const R=(x,y,w,h,kind,more={})=>({x,y,w,h,kind,...more});
const I=(id,x,y,label)=>({id,x,y,label});
const N=(id,x,y,name,palette,patrol)=>({id,x,y,name,palette,patrol});
const STATIONS=Object.freeze([{...I('phase-west-watch',19,27,'West tide lookout · Travel window'),map:W},{...I('phase-east-watch',39,26,'East tide lookout · Travel window'),map:W}]);
const CAMPS=[['greenway',3,13,15],['highlandRoad',4,36,29],['coastRoad',5,37,12],['solaceRoad',6,15,22],['dawnRoad',7,51,8]];
const INNS=[['briarlodge',3],['highlodge',4],['coastInn',5],['solaceInn',6],['dawnInn',7]];
const PHASE_OUTDOORS=new Set(['greenway','briartown','briarhill','mossfen','highlandRoad','highmarket','coastRoad','saltwind','coastReach','solaceRoad','solace','solaceReach','dawnRoad','dawnwatch','dawnReach']);
const PHASE_IDS=new Set(['phase-west-watch','phase-east-watch','phase-mara','phase-aven','phase-tide-pin','phase-public-note']);
const near=(s,p)=>s.map===p.map&&Math.abs(s.hero.x-p.x)+Math.abs(s.hero.y-p.y)<=1;
const quiet=s=>!s.dialog&&!s.battle&&!s.victoryReceipt;
const gate=(s,k)=>s.story?.['chapter'+(k-1)]?.complete===true;
export const coastPhaseOpen=s=>gate(s,5)&&s.story?.chapter5?.stage>=1;
const initial=()=>({version:1,light:'day',tide:'high',clue:false,pin:false,choice:null});
export const phaseView=s=>s.worldPhase||initial();
const ensure=s=>s.worldPhase??=initial();
export function phaseValid(s){if(!nightWarningValid(s))return false;const p=s.worldPhase;if(p===undefined)return true;return !!p&&p.version===1&&['day','night'].includes(p.light)&&['high','low'].includes(p.tide)&&typeof p.clue==='boolean'&&typeof p.pin==='boolean'&&[null,'share','keep'].includes(p.choice)&&(!p.choice||p.pin)&&(!p.pin||gate(s,5))&&!(s.map===W&&p.tide==='high'&&lowOnly(s.hero.x,s.hero.y));}
const lowOnly=(x,y)=>(x>=21&&x<=37&&y>=23&&y<=25)||(x===30&&y>=26&&y<=28);
const covered=(a,x,y)=>x>=a.x&&x<a.x+a.w&&y>=a.y&&y<a.y+a.h;
const schedule=light=>light==='night'?[N('phase-mara',39,28,'Mara the tide reader','coastrust',[[39,28],[39,29],[38,29]]),N('phase-aven',40,22,'Aven the lamp keeper','coastblue',[[40,22],[39,22],[38,22]])]:[N('phase-mara',18,26,'Mara the tide reader','coastrust',[[18,26],[17,26],[17,27]]),N('phase-aven',20,27,'Aven the lamp keeper','coastblue',[[20,27],[20,28],[19,28]])];
const cache=new WeakMap();
export function phaseMap(s,m){
 if(s.map!==W||!coastPhaseOpen(s))return m;
 const p=phaseView(s),active=!!s.worldPhase,key=[active,p.light,p.tide,p.choice].join(':');let entries=cache.get(m);if(!entries){entries=new Map();cache.set(m,entries)}if(entries.has(key))return entries.get(key);
 let walls=m.walls,roads=m.roads,objects=[...m.objects],inspect=[...m.inspect],npcs=[...m.npcs];
 // The two planner markers are passive/nonblocking additions. Existing main
 // path, NPCs and story interactions are not moved in any phase.
 for(const plan of STATIONS){objects.push(R(plan.x,plan.y,1,1,'sign',{passable:true,phaseProp:true}));inspect.push({...plan});}
 if(active){npcs.push(...schedule(p.light));
  if(p.tide==='low'){
   // Only carve previously-water tiles from the EXACT original water rectangle.
   // High tide preserves original geometry byte-for-byte. Fail closed if the
   // underlying authored geometry is ever changed by future map work.
   const basin=walls.find(w=>w.kind==='water'&&w.x===21&&w.y===19&&w.w===17&&w.h===14);
   if(basin){walls=walls.filter(w=>w!==basin).concat(R(21,19,17,4,'water'),R(21,26,9,7,'water'),R(31,26,7,7,'water'),R(30,29,1,4,'water'));
    roads=[...(roads||[]),R(21,23,17,3),R(30,26,1,3)];
    objects.push(R(30,28,1,1,'slate',{phaseProp:true}));inspect.push(I('phase-tide-pin',30,28,'Exposed brass tide pin'));
   }
  }
  if(p.choice==='share'){objects.push(R(19,29,1,1,'sign',{passable:true,phaseProp:true}));inspect.push(I('phase-public-note',19,29,'Public safe-crossing notice'));}
 }
 const result={...m,walls,roads,objects,inspect,npcs,revision:(m.revision||'')+':phase:'+key};entries.set(key,result);return result;
}
export function phaseAccess(s){if(!quiet(s))return false;
 if(s.menu==='phase')return coastPhaseOpen(s)&&STATIONS.some(a=>near(s,a));
 if(s.menu==='camp'){const a=CAMPS.find(([map,k])=>map===s.map&&gate(s,k));return !!a&&[I('',a[2],a[3],''),I('',a[2]+1,a[3],''),I('',a[2],a[3]+1,'')].some(p=>near(s,{...p,map:a[0]}));}
 if(s.menu==='innrest'){const a=INNS.find(([map,k])=>map===s.map&&gate(s,k));return !!a&&[{map:a[0],x:3,y:3},{map:a[0],x:9,y:4}].some(p=>near(s,p));}
 return false;
}
export function phaseAction(s,light,tide){
 if(!phaseAccess(s)||!phaseValid(s)||!['day','night'].includes(light)||!['high','low'].includes(tide)||tide==='low'&&!gate(s,5))return false;
 // Planning from a dry permanent anchor only; even if invoked directly while
 // on a low-tide tile, no closure can strand or teleport the party.
 if(s.map===W&&(lowOnly(s.hero.x,s.hero.y)||schedule(light).some(n=>n.x===s.hero.x&&n.y===s.hero.y)))return false;
 ensureClimate(s);const p=ensure(s);chooseClimateLight(s,light);queueNightWarning(s,p.light,light);p.light=light;p.tide=tide;
 s.event=(light==='night'?'Moonlight':'Daylight')+' · '+(tide==='high'?'High water':'Low water')+'. Travel window set; no rest, fatigue, crop growth or supplies consumed.';return true;
}
const D=(speaker,portrait,lines,end=null,options=null)=>({speaker,portrait,lines,...(end?{end}:{}),...(options?{options}:{})});
export const PHASE_DIALOGS={
 'phase-mara-day':D('Mara','coastrust',['The lower chalk bar is hidden now when the water is high. It crosses the basin below the main road; the raised road remains safe at any tide.','When the water is low, a brass tide pin shows on a tiny ledge south of the bar. That old mark belonged to the shorekeepers. Aven can read its scratches by lantern light.'],'phase-clue'),
 'phase-mara-night':D('Mara','coastrust',['At night I check the east nets. The lower bar still follows the forecast, not the darkness. Find Aven by the lamp if you have a brass mark to show him.']),
 'phase-aven-day':D('Aven','coastblue',['I clean the lighthouse lenses during the day. At moonlight I watch from the eastern bank. Bring any exposed brass mark then; the glow will catch its shallow scratches.']),
 'phase-aven-night':D('Aven','coastblue',['The old brass pin can be found on the ledge south of the chalk bar, only at low water. There is no reason to hurry; plan a safe window at either lookout.']),
 'phase-pin':D('Cael','cael',['There is a weathered brass pin set into the exposed chalk. I trace the worn scratches without taking it. Aven may be able to read the mark after dark.'],'phase-pin'),
 'phase-choice':D('Aven','coastblue',['Your rubbing shows the old shorekeepers’ warning: use the safer inland path when water covers the bar. There is a private family note beside it.','We can post only the useful crossing warning, or preserve the whole recollection in our private ledger without putting up a new sign. Neither choice changes the way home.'],'phase-choice',[{id:'share',label:'Post the safe-crossing notice'},{id:'keep',label:'Preserve the note privately'}]),
 'phase-shared':D('Aven','coastblue',['The public warning points travellers toward the safe upper road. The family’s private lines remain in the ledger.']),
 'phase-kept':D('Aven','coastblue',['The recollection is safe in the ledger. We have not changed the shore or the family’s private mark.']),
 'phase-note':D('Cael','cael',['Aven’s new notice reads: “High tide covers the lower bar. Use the upper road, which remains dry.”'])
};
const begin=(s,id)=>{s.dialog={id,line:0};s.event='Conversation';return true;};
export function phaseInteraction(s,id){
 if(!PHASE_IDS.has(id))return null;if(!quiet(s)||s.menu||!coastPhaseOpen(s)||s.map!==W||!phaseValid(s))return false;
 const p=phaseView(s),station=STATIONS.find(a=>a.id===id);
 if(station){if(!near(s,station))return false;s.menu='phase';s.event='Plan a safe travel window at the tide lookout.';return true;}
 if(!s.worldPhase)return false;
 if(id==='phase-tide-pin'){if(p.tide!=='low'||!near(s,{map:W,x:30,y:28}))return false;return begin(s,'phase-pin');}
 if(id==='phase-public-note'){if(p.choice!=='share'||!near(s,{map:W,x:19,y:29}))return false;return begin(s,'phase-note');}
 const a=schedule(p.light).find(n=>n.id===id);if(!a||!near(s,{...a,map:W}))return false;
 if(id==='phase-mara')return begin(s,p.light==='day'?'phase-mara-day':'phase-mara-night');
 return begin(s,p.light==='day'?'phase-aven-day':p.choice==='share'?'phase-shared':p.choice==='keep'?'phase-kept':p.pin?'phase-choice':'phase-aven-night');
}
export function phaseFinish(s,d,choice){
 if(!['phase-clue','phase-pin','phase-choice'].includes(d?.end))return false;if(!s.worldPhase||!coastPhaseOpen(s)||!phaseValid(s))return true;
 const p=s.worldPhase;
 if(d.end==='phase-clue'&&p.light==='day'&&near(s,{...schedule('day')[0],map:W})){p.clue=true;s.event='Tide pin lead recorded. The bar is exposed at low water.';}
 else if(d.end==='phase-pin'&&p.tide==='low'&&near(s,{map:W,x:30,y:28})){p.pin=true;s.event='Tide pin rubbing recorded. Speak to Aven during moonlight.';}
 else if(d.end==='phase-choice'&&p.light==='night'&&p.pin&&!p.choice&&['share','keep'].includes(choice)&&near(s,{...schedule('night')[1],map:W})){p.choice=choice;s.event=choice==='share'?'Optional discovery complete · Safe-crossing notice placed.':'Optional discovery complete · Private recollection preserved.';}
 return true;
}
export function phaseJournal(s){if(!coastPhaseOpen(s)||!s.worldPhase||!s.worldPhase.clue&&!s.worldPhase.pin)return [];const p=s.worldPhase;return [{id:'phase-tide-note',title:'A line beneath the tide',status:p.choice?'completed':'active',objective:p.choice?'The shorekeeper recollection is recorded. The upper road stays open.':p.pin?'Speak to Aven during moonlight at Windward Strand.':'Choose low water and examine the exposed brass pin south of the chalk bar.',where:'Windward Strand',step:p.choice?3:p.pin?2:1,total:3,reward:'A remembered shore route; optional public notice'}];}
export function phaseTargets(s,qid){if(qid!=='phase-tide-note')return [];const p=phaseView(s);if(!p.pin&&p.tide==='low')return [{map:W,id:'phase-tide-pin'}];if(p.pin&&p.light==='night')return [{map:W,id:'phase-aven'}];return STATIONS.map(a=>({map:W,id:a.id}));}
export const phaseOutdoor=s=>!!s.worldPhase&&(PHASE_OUTDOORS.has(s.map)||/^ch\d+_(road|hub|side)$/.test(s.map));
export const phaseBadge=s=>s.map===W?' · '+(phaseView(s).tide==='low'?'Low tide':'High tide'):'';
// Keep the existing safe, player-selected tide. Never relocate an NPC onto the party.
export function syncClimatePhase(s){const light=clockLight(s);if(s.map===W&&schedule(light).some(n=>n.x===s.hero.x&&n.y===s.hero.y))return false;const p=ensure(s);if(p.light===light)return false;queueNightWarning(s,p.light,light);p.light=light;return true;}
