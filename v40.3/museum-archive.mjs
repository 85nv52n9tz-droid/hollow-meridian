import {futureActivitiesFor} from './future-activity-registry.mjs';
import {FUTURE_CHAPTERS} from './future-data.mjs';
// Original Brackenford archive and physical refuge locker. Museum records are
// read-only projections of existing earned game discoveries, never donations.
import {MUSEUM_GEAR} from './museum-gear.mjs';
import {PARTY_EQUIPMENT,memberInventory,memberEquipment,partyMembers} from './party.mjs';
import {meetsWeaponLevel,isUniqueFind} from './weapon-levels.mjs';
import {buildClearTemper} from './progression-builds.mjs';
import {FIELD_SITES} from './field-abilities.mjs';
import {refugeTradeReady} from './expedition-refuge.mjs';
const ROOM='brackenMuseum',IDS=['cael','iona','taran'],NAMES={cael:'Cael Venn',iona:'Iona',taran:'Taran'},slots=['head','armour','weapon','shield','boots','accessory'],own=(o,k)=>!!o&&Object.hasOwn(o,k),obj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),count=(o,k)=>Number.isSafeInteger(o?.[k])&&o[k]>0?o[k]:0;
const R=(x,y,w,h,kind,other={})=>({x,y,w,h,kind,...other}),I=(id,x,y,label)=>({id,x,y,label}),P=(id,x,y,to,tx,ty,label)=>({id,x,y,to,tx,ty,label});
export const MUSEUM_CONTACTS=Object.freeze({curator:{map:ROOM,x:7,y:4,id:'museum-curator'},river:{map:ROOM,x:4,y:5,id:'museum-river'},explore:{map:ROOM,x:10,y:5,id:'museum-explore'},rare:{map:ROOM,x:7,y:8,id:'museum-rare'},locker:{map:'expeditionRefuge',x:20,y:8,id:'refuge-locker'}});
const futureLockers=FUTURE_CHAPTERS.flatMap(c=>(futureActivitiesFor(c).storage||[]).map(q=>({...q.site,chapter:c.chapter})));
const lockerContext=s=>adjacent(s,MUSEUM_CONTACTS.locker)||futureLockers.some(p=>s.story['chapter'+(p.chapter-1)]?.complete&&adjacent(s,p));
const entered=s=>s.story?.step>=6;
const present=(s,id)=>IDS.includes(id)&&s.party?.includes(NAMES[id]);
const adjacent=(s,p)=>s.map===p.map&&Math.abs(s.hero.x-p.x)+Math.abs(s.hero.y-p.y)<=1;
const available=s=>!s.dialog&&!s.battle&&!s.victoryReceipt;
const blank=()=>({version:1,quest:0,reward:null,storage:{},presets:{}});
const rawBag=(s,id)=>id==='cael'?s.inventory:s.members?.[id]?.inventory;
const gear=(item,id)=>{const d=own(PARTY_EQUIPMENT,item)?PARTY_EQUIPMENT[item]:null;return d&&(!(d.role||d.wearer)||(d.role||d.wearer)===id)?d:null;};
const totalBags=(s,item)=>IDS.reduce((n,id)=>n+count(rawBag(s,id),item),0);
function add(b,k,n){let next=count(b,k)+n;if(!Number.isSafeInteger(next)||next<0)return false;if(next)Object.defineProperty(b,k,{value:next,writable:true,enumerable:true,configurable:true});else delete b[k];return true;}
export function museumValid(s){
 if(s.map===ROOM&&!entered(s))return false;
 const m=s.museum;if(m===undefined)return true;
 if(!obj(m)||m.version!==1||!Number.isInteger(m.quest)||m.quest<0||m.quest>2||!obj(m.storage)||!obj(m.presets)||Object.keys(m).some(k=>!Object.keys(blank()).includes(k)))return false;
 if(m.quest>0&&!entered(s))return false;
 if(m.quest===2?(!own(MUSEUM_GEAR,m.reward)||galleryProgress(s)<3):m.reward!==null)return false;
 const storage=Object.entries(m.storage);if(storage.length&&!refugeTradeReady(s))return false;
 if(storage.reduce((n,[,v])=>n+(Number.isInteger(v)?v:1000),0)>50)return false;
 if(!storage.every(([k,n])=>own(PARTY_EQUIPMENT,k)&&Number.isSafeInteger(n)&&n>0&&n<=50&&(!isUniqueFind(k)||(n+totalBags(s,k)<=1&&s.wild?.rareFound?.[k]===true))))return false;
 for(const [id,sets] of Object.entries(m.presets)){
  if(!present(s,id)||!refugeTradeReady(s)||!obj(sets)||Object.keys(sets).some(k=>!['a','b'].includes(k)))return false;
  for(const opts of Object.values(sets)){if(!obj(opts)||!own(opts,'weapon')||!Object.entries(opts).every(([slot,item])=>slots.includes(slot)&&gear(item,id)?.slot===slot))return false;}
 }
 return true;
}
const ensure=s=>museumValid(s)?s.museum??=blank():null;
function record(id,title,desc,section){return {id,title,desc,section};}
export function museumRecords(s){
 const rows=[],r=s.story?.river||{};
 const story=[
 ['ferry-crank','Ferry crank','A replica records the recovered floodgate mechanism.',r.crank],
 ['river-gauge','Pressure chart','A copy of the gauge reading and safe valve sequence.',r.gaugeRead],
 ['river-warden','Siltbound Watcher','A charcoal tracing of the defeated guardian.',r.watcherDefeated],
 ['bracken-chart','Brackenford chart','A local chart records the restored crossing.',r.completed],
 ...[[2,'Salt Road bearing','A copy of the recovered road survey.'],[3,'Greenward crossing','A record of the preserved crossing.'],[4,'Observatory lens','An illustration of the verified glass observatory.'],[5,'Tidewatch lantern','A record of the returning harbour light.'],[6,'Twin Harbour clock','A record of the reconciled harbour clocks.'],[7,'Dawnwatch ledger','A copy of the verified arrival list.']].map(([n,t,d])=>['chapter'+n,t,d,s.story?.['chapter'+n]?.complete])
 ];
 for(const [id,t,d,ok] of story)if(ok)rows.push(record(id,t,d,'river'));
 for(const f of FIELD_SITES)if(s.field?.done?.[f.secret?f.id+'-cache':f.id])rows.push(record(f.id,f.title,'A recovered field note, recorded without removing the original.','explore'));
 if(s.surveyTrails?.cart===5)rows.push(record('survey-three','Three Bearings','A completed survey of known landmarks.','explore'));
 for(const [id,p] of Object.entries(s.surveyTrails?.scents||{}))if(p===3)rows.push(record('scent-'+id,id==='hill'?'Hill trail tin':'Salt Road cache','A recorded expedition discovery.','explore'));
 for(const [id,r] of Object.entries(s.fishing?.records||{}))if(r.count>0)rows.push(record('fish-'+id,id,'Best observed catch: '+r.best+' g. No specimen surrendered.','explore'));
 for(const [id,flag] of Object.entries(s.wild?.rareFound||{}))if(flag===true&&isUniqueFind(id))rows.push(record('rare-'+id,id,'A replica of your recorded unique discovery; the original remains yours.','rare'));
 return rows;
}
export const galleryProgress=s=>museumRecords(s).filter(r=>['ferry-crank','river-gauge','river-warden','bracken-chart'].includes(r.id)).length;
const D=(lines,options)=>({speaker:'Curator Lene',portrait:'sera',lines,...(options?{options}:{})});
const pick=[{id:'accept',label:'I will bring records'},{id:'later',label:'Another time'}];
export const MUSEUM_DIALOGS={
 'museum-offer':D(['Our village is rebuilding. I am making a small archive of the things we recovered, not collecting your belongings.','Bring records of three discoveries around Brackenford: the lost crank, pressure gauge, guardian or restored crossing. Return whenever your journey permits.'],pick),
 'museum-wait':D(['The archive needs records of three genuine river discoveries. You keep every item. The story and your own explorations are the records.']),
 'museum-report':D(['Three discoveries recorded! Let us display their copies so travellers can understand the repaired crossing.','One salvaged fitting remains. Choose a small alternative for a companion, not a greater weapon in every respect. You may wait if you prefer.'],Object.keys(MUSEUM_GEAR).map(k=>({id:k,label:k+' · '+MUSEUM_GEAR[k].stat})).concat({id:'later',label:'Decide later'})),
 'museum-done':D(['The collection is yours to revisit. We display replicas only; no possessions or unique finds are surrendered. Explore the cases as your records grow.'])
};
const begin=(s,id)=>{s.dialog={id,line:0};s.event='Conversation';return true;};
export function museumInteraction(s,id){
 const c=[...Object.values(MUSEUM_CONTACTS),...futureLockers].find(p=>p.id===id);if(!c)return null;
 if(!available(s)||s.menu||!museumValid(s)||!adjacent(s,c))return false;
 if(id==='refuge-locker'||futureLockers.some(p=>p.id===id)){
  if(!refugeTradeReady(s)||!lockerContext(s))return false;
  s.menu='museumLocker';s.event='Refuge gear locker';return true;
 }
 if(!entered(s))return false;
 if(id==='museum-curator'){const q=s.museum?.quest||0;return begin(s,q===0?'museum-offer':q===2?'museum-done':galleryProgress(s)>=3?'museum-report':'museum-wait');}
 s.menu='museumGallery';s.museumDisplay=id.slice(7);s.event='Archive collection';return true;
}
export function museumFinish(s,d,choice,id){
 if(!own(MUSEUM_DIALOGS,id))return false;
 if(!available(s)||!adjacent(s,MUSEUM_CONTACTS.curator)||!entered(s)||!museumValid(s))return true;
 if(id==='museum-offer'&&choice==='accept'&&(s.museum?.quest||0)===0){ensure(s).quest=1;s.event='Optional archive project accepted.';}
 if(id==='museum-report'&&own(MUSEUM_GEAR,choice)&&s.museum?.quest===1&&galleryProgress(s)>=3){
  const role=MUSEUM_GEAR[choice].wearer,bag=present(s,role)?memberInventory(s,role):null;
  if(bag&&add(bag,choice,1)){const m=ensure(s);m.quest=2;m.reward=choice;s.event=choice+' · archive fitting earned.';}
 }
 return true;
}
export function museumJournal(s){if(!entered(s)||!(s.story?.visited||[]).includes('floodVillage')&&s.map!==ROOM&&s.map!=='floodVillage')return [];const q=s.museum?.quest||0;return [{id:'museum-first-records',title:'Records of the River',status:q===2?'completed':q?'active':'available',objective:q===2?'Three river discoveries copied into the archive.':q===1?galleryProgress(s)>=3?'Return to Curator Lene.':'Record three real river discoveries ('+Math.min(3,galleryProgress(s))+'/3).':'Meet Curator Lene at the Flood Archive.',where:'Brackenford · Flood Archive',step:q===2?3:q?Math.min(2,galleryProgress(s)):0,total:3,reward:'One optional role-specific sidegrade. Original records and items retained.'}];}
export function museumTargets(s,id){if(id!=='museum-first-records'||!entered(s)||s.museum?.quest===2)return [];return s.story.visited.includes(ROOM)||s.map===ROOM?[{map:ROOM,id:'museum-curator'}]:[{map:'floodVillage',id:'museum-door'}];}
export function installMuseumMaps(maps){
 if(maps[ROOM])return;
 const town=maps.floodVillage,house=town.objects.find(o=>o.kind==='house'&&o.doorX===31&&o.y===18);if(!house)throw Error('Museum cottage not found');house.name='FLOOD ARCHIVE';house.variant='archive';house.portalId='museum-door';town.portals.push(P('museum-door',31,24,ROOM,7,11,'Flood Archive · Collections'));
 maps[ROOM]={name:'Brackenford · Flood Archive',short:'Flood Archive',museumChapter:1,w:15,h:14,theme:'archive',region:'riverlands',indoor:true,tone:[1.07,1,.88],walls:[R(0,0,15,1,'wall'),R(0,13,15,1,'wall'),R(0,1,1,12,'wall'),R(14,1,1,12,'wall')],objects:[R(2,1,4,2,'shelf'),R(9,1,4,2,'shelf'),R(3,5,3,1,'chartDesk'),R(9,5,3,1,'workbench'),R(6,8,3,1,'counter'),R(5,10,5,2,'rug',{passable:true}),R(2,9,1,1,'plant'),R(12,9,1,1,'lamp'),R(12,4,1,1,'globe'),R(2,4,1,1,'lamp'),R(2,7,1,1,'barrel',{museumExhibit:'river'}),R(12,7,1,1,'barrel',{museumExhibit:'explore'}),R(7,2,1,1,'barrel',{museumExhibit:'rare'})],npcs:[{id:'museum-curator',x:7,y:4,name:'Curator Lene',palette:'sera',patrol:[]}],portals:[P('museum-return',7,12,'floodVillage',31,25,'Brackenford')],inspect:[I('museum-river',4,5,'River memorial · Recorded discoveries'),I('museum-explore',10,5,'Explorer’s folio · Field records'),I('museum-rare',7,8,'Relic display · Unique records')]};
}
const lockerMaps=new WeakMap(),galleryMaps=new WeakMap();
export function museumMap(s,m){
 if(s.map===ROOM){
  const records=museumRecords(s),sig=['river','explore','rare'].map(k=>Number(records.some(r=>r.section===k))).join('');
  let map=galleryMaps.get(m);if(!map){map=new Map();galleryMaps.set(m,map);}if(map.has(sig))return map.get(sig);
  const kinds={river:'chartDesk',explore:'globe',rare:'crystals'},objects=m.objects.map(o=>o.museumExhibit&&records.some(r=>r.section===o.museumExhibit)?{...o,kind:kinds[o.museumExhibit]}:o);
  const out={...m,objects,revision:(m.revision||'')+':museum-collection:'+sig};map.set(sig,out);return out;
 }
 if(s.map!=='expeditionRefuge'||!refugeTradeReady(s))return m;
 if(!lockerMaps.has(m))lockerMaps.set(m,{...m,objects:[...m.objects,R(20,8,1,1,'shelf')],inspect:[...m.inspect,I('refuge-locker',20,8,'Gear locker · Storage & loadouts')],revision:(m.revision||'')+':museum-locker'});return lockerMaps.get(m);
}
export const museumPortalVisible=(s,p)=>p.id!=='museum-door'||entered(s);
export const museumPortalGuard=(s,p)=>p.id==='museum-door'&&!entered(s)?false:null;
export const storageCount=s=>Object.values(s.museum?.storage||{}).reduce((n,x)=>n+x,0);
export function lockerAction(s,op,id,item){
 if(s.menu!=='museumLocker'||!available(s)||!refugeTradeReady(s)||!lockerContext(s)||!present(s,id)||!museumValid(s))return false;
 const m=s.museum||blank(),bag=memberInventory(s,id),eq=memberEquipment(s,id);
 if(!m||!bag||!eq)return false;
 if(op==='deposit'){
  const d=gear(item,id),n=count(bag,item),reserved=Object.values(eq).filter(x=>x===item).length;
  // Keep at least one usable weapon/armour, and never move gear currently worn.
  if(!d||n<=reserved||storageCount(s)>=50||['weapon','armour'].includes(d.slot)&&!Object.entries(bag).some(([k,q])=>gear(k,id)?.slot===d.slot&&meetsWeaponLevel(s,k,id)&&q-(k===item?1:0)>0)||isUniqueFind(item)&&totalBags(s,item)+count(m.storage,item)!==1)return false;
  if(isUniqueFind(item)){s.wild??={seed:81737,zones:{}};(s.wild.rareFound??={})[item]=true;}
  s.museum=m;add(bag,item,-1);add(m.storage,item,1);buildClearTemper(s,id,item);s.event='Stored '+item+'.';return true;
 }
 if(op==='withdraw'){
  if(!gear(item,id)||!count(m.storage,item)||!Number.isSafeInteger(count(bag,item)+1))return false;
  s.museum=m;add(m.storage,item,-1);add(bag,item,1);s.event='Retrieved '+item+'.';return true;
 }
 if(!['a','b'].includes(item))return false;
 const p=m.presets[id]||{};
 if(op==='savePreset'){if(!eq.weapon||!Object.entries(eq).every(([k,v])=>gear(v,id)?.slot===k&&count(bag,v)>0))return false;s.museum=m;m.presets[id]=p;p[item]={...eq};s.event='Loadout '+item.toUpperCase()+' saved.';return true;}
 if(op==='applyPreset'){
  const set=p[item];if(!set||!Object.entries(set).every(([k,v])=>gear(v,id)?.slot===k&&count(bag,v)>0&&meetsWeaponLevel(s,v,id)))return false;
  // Atomic checked swap of references, no new item and no currency.
  for(const k of Object.keys(eq))delete eq[k];Object.assign(eq,set);s.event='Loadout '+item.toUpperCase()+' equipped.';return true;
 }
 if(op==='erasePreset'&&p[item]){delete p[item];s.event='Loadout cleared.';return true;}
 return false;
}
