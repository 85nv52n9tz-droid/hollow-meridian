import {makeFormation} from './battle-formation.mjs';
import {resolveTurn,battleView,finishBattle,reviveAfterVictory,recoverParty} from './party.mjs';
import {awardXP} from './riverlands.mjs';
import {grantLoot} from './loot-routing.mjs';
import {mercyEligible} from './field-mercy.mjs';
const R=(x,y,w,h,kind,extra={})=>({x,y,w,h,kind,...extra});
const I=(id,x,y,label)=>({id,x,y,label});
const N=(id,x,y,name,palette)=>({id,x,y,name,palette,patrol:[]});
const P=(id,x,y,to,tx,ty,label,extra={})=>({id,x,y,to,tx,ty,label,...extra});
const shell=(w,h)=>[R(0,0,w,1,'wall'),R(0,h-1,w,1,'wall'),R(0,1,1,h-2,'wall'),R(w-1,1,1,h-2,'wall')];
const D=(speaker,portrait,lines,end,options)=>({speaker,portrait,lines,...(end?{end}:{}),...(options?{options}:{})});
const options=[{id:'accept',label:'Accept'},{id:'leave',label:'Not now'}];
const entries=[
 {id:'mill-water',chapter:2,title:'The water below the mill',hub:'saltMill',short:'Salt Mill',offer:'venture-water-offer',sites:[['saltMill','venture-water-offer'],['ventureSluice','venture-water-bypass'],['ventureSluice','venture-water-gate'],['ventureSluice','venture-water-cache'],['saltMill','venture-water-offer']],where:['Salt Mill','Mill overflow','Mill overflow','Mill overflow','Salt Mill'],objectives:['Meet Fen the millwright','Open the overflow bypass','Lower the channel gate','Recover the stranded supply chest','Report to Fen'],reward:[6,5,'Iron scrap']},
 {id:'ridge-dispatch',chapter:4,title:'A dispatch over the ridge',hub:'highmarket',short:'Highmarket',offer:'venture-delivery-offer',sites:[['highmarket','venture-delivery-offer'],['highlandRoad','venture-delivery-stamp'],['observatory','venture-delivery-reader'],['highmarket','venture-delivery-offer']],where:['Highmarket','Highland Road','Observatory','Highmarket'],objectives:['Meet Elin the dispatch clerk','Stamp the sealed dispatch at the ridge station','Give the dispatch to the observatory steward','Return with the signed receipt'],reward:[8,7,'Quartz shard']},
 {id:'quay-rescue',chapter:6,title:'Those who missed the crossing',hub:'solace',short:'Solace',offer:'venture-rescue-offer',sites:[['solace','venture-rescue-offer'],['solaceRoad','venture-rescue-trail'],['ventureRescue','venture-rescue-foe'],['ventureRescue','venture-rescue-person'],['solace','venture-rescue-offer']],where:['Solace','Solace Road','Abandoned watch post','Abandoned watch post','Solace'],objectives:['Meet Mara the crossing keeper','Inspect the stranded travellers’ signal','Clear the watch post; defeat or negotiate with the scavengers','Speak to the rescued travellers','Report to Mara'],reward:[10,9,'River glass']}
];
const byId=Object.fromEntries(entries.map(e=>[e.id,e]));
const state=s=>s.ventures??={schema:1,steps:{},outcome:{}};
const step=(s,id)=>s.ventures?.steps?.[id]||0;
const unlocked=(s,e)=>(e.chapter===2?!!s.story?.river?.completed:!!s.story?.['chapter'+(e.chapter-1)]?.complete)&&s.story?.['chapter'+e.chapter]?.stage>=1;
const set=(s,e,n)=>state(s).steps[e.id]=n;
const end=(e)=>e.sites.length;
const near=(s,map,p)=>s.map===map&&Math.abs(p.x-s.hero.x)+Math.abs(p.y-s.hero.y)<=1;
const begin=(s,id)=>{s.dialog={id,line:0};s.event='Conversation';return true;};
const contacts={};
function contact(m,map,p,kind){m[kind].push(p);contacts[p.id]={map,p};}
export function installVentureMaps(maps){
 const add=(map,p,kind)=>contact(maps[map],map,p,kind);
 add('saltMill',N('venture-water-offer',15,4,'Fen the millwright','oren'),'npcs');
 add('highmarket',N('venture-delivery-offer',14,4,'Elin the dispatch clerk','ada'),'npcs');
 add('highlandRoad',I('venture-delivery-stamp',21,4,'Ridge dispatch station'),'inspect');maps.highlandRoad.objects.push(R(21,4,1,1,'ledgerDesk'));
 add('observatory',N('venture-delivery-reader',13,7,'The observatory steward','as4rose'),'npcs');
 add('solace',N('venture-rescue-offer',18,4,'Mara the crossing keeper','coastgold'),'npcs');
 add('solaceRoad',I('venture-rescue-trail',53,7,'A stranded traveller’s signal'),'inspect');maps.solaceRoad.objects.push(R(53,7,1,1,'lamp'));
 maps.saltRoad.portals.push(P('venture-water-entry',62,10,'ventureSluice',2,8,'Mill overflow',{ventureGate:'mill-water',ventureMin:1}));
 maps.solaceRoad.portals.push(P('venture-rescue-entry',43,10,'ventureRescue',2,8,'Abandoned watch post',{ventureGate:'quay-rescue',ventureMin:2}));
 maps.ventureSluice={name:'Salt Road · Mill overflow',short:'Mill overflow',w:18,h:12,theme:'archive',region:'asterCave',floor:2,ventureChapter:2,indoor:true,
 walls:[...shell(18,12),R(8,1,3,10,'water',{ventureDrain:true})],objects:[R(4,4,1,1,'ventureValve'),R(6,7,1,1,'ventureLever'),R(14,5,1,1,'ventureChest'),R(3,2,2,2,'crystals'),R(14,8,2,2,'ore')],npcs:[],inspect:[],portals:[P('venture-water-exit',2,9,'saltRoad',61,10,'Return to Salt Road')]};
 add('ventureSluice',I('venture-water-bypass',4,4,'Overflow bypass wheel'),'inspect');add('ventureSluice',I('venture-water-gate',6,7,'Sluice gate lever'),'inspect');add('ventureSluice',I('venture-water-cache',14,5,'Stranded supply chest'),'inspect');
 maps.ventureRescue={name:'Solace · Abandoned watch post',short:'Abandoned watch post',w:18,h:12,theme:'trail',region:'asterCave',floor:1,ventureChapter:6,indoor:true,walls:shell(18,12),objects:[R(3,2,2,2,'barrel'),R(13,2,3,2,'bed'),R(14,8,2,2,'barrel'),R(8,4,1,1,'campFire',{passable:true})],npcs:[],inspect:[],portals:[P('venture-rescue-exit',2,9,'solaceRoad',42,10,'Return to Solace Road')]};
 add('ventureRescue',N('venture-rescue-foe',8,6,'Cornered scavenger','oren'),'npcs');
 add('ventureRescue',N('venture-rescue-person',14,5,'Stranded traveller','nessa'),'npcs');
}
export const venturePortalVisible=(s,p)=>!p.ventureGate||step(s,p.ventureGate)>=p.ventureMin;
export const venturePortalGuard=(s,p)=>p.ventureGate&&!venturePortalVisible(s,p)?false:null;
const cache=new WeakMap();
export function ventureMap(s,m){
 const n=step(s,'mill-water'),r=step(s,'quay-rescue');
 const portals=m.portals.filter(p=>venturePortalVisible(s,p));
 const drain=m.short==='Mill overflow'&&n>=3,quiet=m.short==='Abandoned watch post'&&r>=3;
 if(!drain&&!quiet&&portals.length===m.portals.length)return m;
 let c=cache.get(m);if(!c){c=new Map();cache.set(m,c)}const key=[drain,quiet,portals.map(p=>p.id).join(',')].join('|');
 if(!c.has(key))c.set(key,{...m,revision:(m.revision||'')+':venture:'+key,walls:drain?m.walls.filter(w=>!w.ventureDrain):m.walls,objects:drain?[...m.objects,R(8,1,3,10,'ventureWalkway',{passable:true})]:m.objects,npcs:quiet?m.npcs.filter(x=>x.id!=='venture-rescue-foe'):m.npcs,portals});
 return c.get(key);
}
export const VENTURE_DIALOGS={
 'venture-water-offer-start':D('Fen','oren',['The old overflow is flooding supplies. Open its bypass first, then lower the gate. The current should fall and reveal a crossing. The access is off the east side of Salt Road.'],'mill-water:1',options),
 'venture-water-bypass':D('Cael','cael',['The bypass wheel turns. Water rushes into the old waste channel. The main gate can now be opened safely.'],'mill-water:2'),
 'venture-water-gate':D('Cael','cael',['The main sluice opens. The water falls below the walkway and the far chest is reachable.'],'mill-water:3'),
 'venture-water-cache':D('Cael','cael',['We recover the sealed supplies. Fen will be glad they survived.'],'mill-water:4'),
 'venture-water-offer-report':D('Fen','oren',['The mill is running safely again, and those spare supplies will last us this winter. Thank you.'],'mill-water:5'),
 'venture-delivery-offer-start':D('Elin','ada',['The observatory steward needs these sealed survey records. Take them via the dispatch station on Highland Road; then hand them over and return the signed receipt. There is no deadline.'],'ridge-dispatch:1',options),
 'venture-delivery-stamp':D('Cael','cael',['The station seal verifies we took the open ridge route. The dispatch is still sealed. On to the observatory.'],'ridge-dispatch:2'),
 'venture-delivery-reader':D('Steward','as4rose',['Everything is in order. Here is a signed receipt for Elin. This record belongs in the archive, not a merchant’s bag.'],'ridge-dispatch:3'),
 'venture-delivery-offer-report':D('Elin','ada',['Delivered and signed! The route record can finally be filed.'],'ridge-dispatch:4'),
 'venture-rescue-offer-start':D('Mara','coastgold',['Two travellers missed our crossing and raised a lamp on Solace Road. Check the signal. If someone is blocking their way, try to resolve it safely.'],'quay-rescue:1',options),
 'venture-rescue-trail':D('Cael','cael',['A freshly lit lamp points toward the abandoned watch post. The travellers must be sheltering there.'],'quay-rescue:2'),
 'venture-rescue-foe':D('Scavenger','oren',['Stay back! We were left without food and took shelter here. We will not let anyone pass.','Cael: If the others withdraw and you lower your weapon, we can find another way.'],'quay-rescue:fight',[{id:'accept',label:'Protect the travellers'},{id:'leave',label:'Step back'}]),
 'venture-rescue-person':D('Traveller','nessa',['The way is clear. We can walk back together by the marked path. Please tell Mara we are safe.'],'quay-rescue:4'),
 'venture-rescue-offer-report':D('Mara','coastgold',['They have arrived safely. Thank you for making the road safe again.'],'quay-rescue:5'),
 'venture-wait':D('Cael','cael',['There is nothing more to do here yet. Follow the next objective in the Journal.']),
 'venture-done':D('Cael','cael',['We have already finished this work. The path remains safe.'])
};
export function ventureInteraction(s,id){
 const a=contacts[id];if(!a)return null;if(!near(s,a.map,a.p))return false;
 const e=entries.find(x=>x.sites.some(z=>z[1]===id)),n=step(s,e.id);
 if(!unlocked(s,e))return begin(s,'venture-wait');
 if(n===end(e))return begin(s,'venture-done');
 if(id===e.offer){if(n===0)return begin(s,id+'-start');if(n===end(e)-1)return begin(s,id+'-report');}
 if(e.sites[n]?.[1]===id&&n>0)return begin(s,id);
 return begin(s,'venture-wait');
}
export function ventureFinish(s,d,choice,id){
 if(!id?.startsWith('venture-'))return false;
 if(!d.end)return true;const [key,stage]=d.end.split(':'),e=byId[key],n=step(s,key);
 if(!e||!unlocked(s,e)||!near(s,contacts[id.replace(/-(start|report)$/,'')]?.map,contacts[id.replace(/-(start|report)$/,'')]?.p||{x:-99,y:-99}))return true;
 if(d.options&&choice!=='accept')return true;
 if(stage==='fight'&&n===2){s.battle={region:'venture',ventureId:key,huntChapter:6,enemyId:'venture-scavenger',name:'Cornered scavenger',hp:106,maxHp:106,turn:0,log:'Protect the travellers. When only the weakened lead remains, Negotiate becomes available.'};makeFormation(s,{power:12,charge:15});for(const f of s.battle.foes.slice(1)){f.name='Scavenger lookout';f.art='road-raider';}s.event='Protect the travellers';return true;}
 const next=Number(stage);if(next!==n+1)return true;set(s,e,next);
 if(next===end(e)){s.hero.gold+=e.reward[0];awardXP(s,e.reward[1]);grantLoot(s,e.reward[2],1);s.event='Field venture complete · '+e.reward[0]+' crowns';}
 return true;
}
export function ventureBattleAction(s,action,item,actor,target,turn){
 const b=s.battle;if(b?.ventureId!=='quay-rescue'||s.map!=='ventureRescue'||step(s,b.ventureId)!==2)return false;
 let result;if(action==='negotiate'){
 const v=battleView(s);
 if(!mercyEligible(b)||!v.can.negotiate||(actor!=null&&actor!==v.activeActor)||(turn!=null&&turn!==v.turn)||(target!=null&&target!=='foe0'&&target!=='enemy'))return false;
 b.combat.lastEvents=[{type:'player',actor:v.activeActor,target:'foe0',action:'negotiate',damage:0,heal:0,effects:['Stand down accepted'],turn:v.turn}];result='mercy';
 }else result=resolveTurn(s,action,item,actor,target,{power:12,charge:15},turn);
 if(!result)return false;if(result==='continue')return true;
 finishBattle(s,result);
 if(result==='victory'||result==='mercy'){reviveAfterVictory(s);set(s,byId[b.ventureId],3);state(s).outcome[b.ventureId]=result==='mercy'?'negotiated':'defended';s.event=result==='mercy'?'The scavenger stands down. The travellers are safe.':'The watch post is secure. Speak to the travellers.';}
 else{if(result==='defeat')recoverParty(s);s.hero.x=2;s.hero.y=8;s.event='The travellers still need help. Return when ready.';}
 return true;
}
export function ventureJournal(s){return entries.filter(e=>unlocked(s,e)&&(s.story.visited.includes(e.hub)||step(s,e.id))).map(e=>{const n=step(s,e.id),done=n===end(e);return {id:e.id,title:e.title,status:done?'completed':n?'active':'available',objective:done?'Completed':e.objectives[n],where:done?e.short:e.where[n],step:n,total:end(e),reward:e.reward[0]+' crowns'};});}
export function ventureTargets(s,id){const e=byId[id];if(!e||!unlocked(s,e)||step(s,id)>=end(e))return [];let [map,key]=e.sites[step(s,id)];if(map==='ventureSluice'&&!s.story.visited.includes(map))return [{map:'saltRoad',id:'venture-water-entry'}];if(map==='ventureRescue'&&!s.story.visited.includes(map))return [{map:'solaceRoad',id:'venture-rescue-entry'}];return [{map,id:key}];}
export function ventureValid(s){const v=s.ventures;if(v!==undefined&&(!v||v.schema!==1||!v.steps||!v.outcome||Object.entries(v.steps).some(([id,n])=>!byId[id]||!Number.isInteger(n)||n<1||n>end(byId[id]))||Object.entries(v.outcome).some(([id,x])=>id!=='quay-rescue'||!['negotiated','defended'].includes(x)||step(s,id)<3)))return false;
 if(s.map==='ventureSluice'&&step(s,'mill-water')<1||s.map==='ventureRescue'&&step(s,'quay-rescue')<2)return false;
 return s.battle?.region!=='venture'||s.map==='ventureRescue'&&s.battle.ventureId==='quay-rescue'&&step(s,'quay-rescue')===2;
}
