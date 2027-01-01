// Optional Chapter IV–VII progression. Independent from mastery, XP, loot and charge.
import {earnedLevel} from './party-levels.mjs';
import {PARTY_EQUIPMENT} from './party.mjs';
import {disciplineValid,disciplineModifiers,disciplineEligibility,DISCIPLINE_PLANS} from './disciplines.mjs';
const IDs=['cael','iona','taran'], names={cael:'Cael',iona:'Iona',taran:'Taran'}, own=(o,k)=>!!o&&Object.hasOwn(o,k), obj=o=>!!o&&typeof o==='object'&&!Array.isArray(o), contains=(s,id)=>s.party?.includes(id==='cael'?'Cael Venn':names[id]), bag=(s,id)=>id==='cael'?s.inventory:s.members?.[id]?.inventory, eq=(s,id)=>id==='cael'?s.equipment:s.members?.[id]?.equipment;
export const BUILDS=Object.freeze({
 cael:{edge:{name:'Vanguard',desc:'Charged special +2 per rank.',special:2},counter:{name:'Riposte',desc:'Guard +2 per rank, strengthening defensive counters.',guard:2}},
 iona:{healer:{name:'Hearthkeeper',desc:'Heal All restores +3 HP each per rank.',heal:3},elemental:{name:'Lanternweaver',desc:'Ward +2 per rank, improving ward and magical damage.',ward:2}},
 taran:{protector:{name:'Bulwark',desc:'Guard +2 per rank, including defensive pole actions.',guard:2},breaker:{name:'Breaker',desc:'Attack +1 and special +1 per rank.',attack:1,special:1}}
});
export const GEM_STONES=Object.freeze({'Ember lens':{attack:1,desc:'Attack +1',color:'#d5a768'},'Tide pearl':{ward:1,desc:'Ward +1',color:'#88cbd5'},'Slate crystal':{defence:1,desc:'Defence +1',color:'#96aabc'}});
export const TEMPER_COST=Object.freeze({gold:3,material:'Iron scrap',count:1});
export const BUILD_RANKS=Object.freeze([5,12,28,46,64,82,100]);
export const BUILD_CONTACTS=Object.freeze({buildTrainer:{map:'highworkshop',x:5,y:4,kind:'build',name:'Mentor Vessa',palette:'as4sage',chapter:4},temper5:{map:'coastForge',x:6,y:4,kind:'temper',name:'Temperer Fenn',palette:'coastgold',chapter:5},temper6:{map:'solaceForge',x:6,y:4,kind:'temper',name:'Temperer Neli',palette:'coastgold',chapter:5},temper7:{map:'dawnForge',x:6,y:4,kind:'temper',name:'Temperer Lorne',palette:'coastgold',chapter:5},gemTrainer:{map:'dawnForge',x:8,y:4,kind:'socket',name:'Lapidary Senn',palette:'coastgold',chapter:7}});
const blank=()=>({version:1,paths:{},tempers:{},sockets:{},gemIssued:false,buildTaught:false,temperTaught:false});
const legalWeapon=(id,item)=>typeof item==='string'&&PARTY_EQUIPMENT[item]?.slot==='weapon'&&(!(PARTY_EQUIPMENT[item].role||PARTY_EQUIPMENT[item].wearer)||(PARTY_EQUIPMENT[item].role||PARTY_EQUIPMENT[item].wearer)===id);
export function buildValid(s){
 if(!s)return false;const b=s.buildDepth;if(b===undefined)return !Object.keys(GEM_STONES).some(k=>s.inventory?.[k]);
 if(!obj(b)||b.version!==1||typeof b.gemIssued!=='boolean'||typeof b.buildTaught!=='boolean'||typeof b.temperTaught!=='boolean'||!obj(b.paths)||!obj(b.tempers)||!obj(b.sockets))return false;
 if(Object.keys(b).some(k=>![...Object.keys(blank()),'disciplines'].includes(k)))return false;
 if(!disciplineValid(s,b))return false;
 if(!Object.entries(b.paths).every(([id,path])=>IDs.includes(id)&&contains(s,id)&&own(BUILDS[id],path)&&b.buildTaught))return false;
 if(!Object.entries(b.tempers).every(([id,t])=>IDs.includes(id)&&contains(s,id)&&obj(t)&&Object.keys(t).length===2&&legalWeapon(id,t.weapon)&&['keen','steadied'].includes(t.choice)&&b.temperTaught))return false;
 if(!Object.entries(b.sockets).every(([id,k])=>IDs.includes(id)&&contains(s,id)&&own(GEM_STONES,k)&&b.gemIssued))return false;
 for(const k of Object.keys(GEM_STONES)){
  const stock=s.inventory?.[k]??0,slotted=Object.values(b.sockets).filter(x=>x===k).length;
  if(!Number.isSafeInteger(stock)||stock<0||stock+slotted!==(b.gemIssued?1:0))return false;
  if(IDs.slice(1).some(id=>bag(s,id)?.[k]))return false;
 }
 return true;
}
const ensure=s=>buildValid(s)?(s.buildDepth??=blank()):null;
const rank=(s,id)=>BUILD_RANKS.reduce((n,x)=>n+Number(earnedLevel(s,id)>=x),0);
// Refinement remains one paid weapon finish and one conserved relic socket.
// The same technique becomes more effective with the wearer's own experience.
export const refinementPower=(s,id)=>1+[35,65,90].reduce((n,v)=>n+Number(earnedLevel(s,id)>=v),0);
export const relicDescription=(s,id,key)=>GEM_STONES[key]?.desc.replace('+1','+'+refinementPower(s,id))||'';
const stats=()=>({attack:0,defence:0,ward:0,guard:0,special:0,heal:0});
function chapterReady(s,n){return n===4?!!s.story?.chapter3?.complete:!!s.story?.['chapter'+(n-1)]?.complete;}
const adjacent=(s,p)=>s.map===p.map&&Math.abs(s.hero.x-p.x)+Math.abs(s.hero.y-p.y)<=1;
const activeContact=(s,id=s.buildContactId)=>Object.entries(BUILD_CONTACTS).find(([key,p])=>(!id||key===id)&&adjacent(s,p)&&chapterReady(s,p.chapter));
export function buildInfo(s,id='cael'){
 if(!IDs.includes(id))return null;let p=s.buildDepth?.paths?.[id],r=rank(s,id),t=s.buildDepth?.tempers?.[id],g=s.buildDepth?.sockets?.[id];
 const active=t&&eq(s,id)?.weapon===t.weapon&&bag(s,id)?.[t.weapon]>0;
 return {id,path:p||null,rank:p?r:0,refinement:refinementPower(s,id),nextLevel:r<BUILD_RANKS.length?BUILD_RANKS[r]:null,eligible:contains(s,id)&&r>0,choices:BUILDS[id],temp:t||null,tempActive:!!active,socket:g||null,buildTaught:!!s.buildDepth?.buildTaught,temperTaught:!!s.buildDepth?.temperTaught,gemIssued:!!s.buildDepth?.gemIssued};
}
export function buildModifiers(s,id='cael'){
 let out=stats();if(!contains(s,id)||!buildValid(s))return out;
 const i=buildInfo(s,id);if(i.path){const p=BUILDS[id][i.path];for(const k of Object.keys(out))out[k]+=(p[k]||0)*i.rank;}
 for(const [k,n] of Object.entries(disciplineModifiers(s,id)))out[k]+=n;
 if(i.tempActive){if(i.temp.choice==='keen')out.attack+=i.refinement;else out[id==='iona'?'ward':id==='taran'?'guard':'defence']+=i.refinement;}
 if(i.socket)for(const k of Object.keys(out))out[k]+=(GEM_STONES[i.socket][k]||0)*i.refinement;
 return out;
}
export function buildSkillModifiers(s,id){const {special,heal}=buildModifiers(s,id);return {special,heal};}
export function buildClearTemper(s,id,item){const t=s.buildDepth?.tempers?.[id];if(t?.weapon===item&&!(bag(s,id)?.[item]>0)){delete s.buildDepth.tempers[id];return true;}return false;}
const dialogue=(speaker,portrait,lines)=>({speaker,portrait,lines,options:[{id:'learn',label:'Show me'},{id:'later',label:'Not now'}]});
export const BUILD_DIALOGS=Object.freeze({
 buildLesson:dialogue('Mentor Vessa','steward',['Each traveller develops a different way to help. Choose a path to favour damage, defence or support.','The first rank needs level five. Open Party → Disciplines to spend earned points on its connected refinements. At level twelve your path improves automatically; changing paths here refunds those refinements without losing skills or equipment.']),
 temperLesson:dialogue('Forge temperer','steward',['Choose a keen edge or a steadied fitting for one equipped weapon. It costs three gold and one iron scrap.','Inspect the shape of your weapon, then choose its finish. Temper is modest and only applies while you own and equip that particular weapon. Ordinary crafting stays open at the main smith.']),
 gemLesson:dialogue('Lapidary Senn','steward',['These three modest salvage stones were recovered from discarded fittings. Each has a different property.','One relic socket per traveller. Slot a stone, or remove it to return it to our shared satchel. Stones are reusable, never duplicated.'])
});
export function buildInteraction(s,id){
 const p=BUILD_CONTACTS[id];if(!p)return null;
 if(!buildValid(s)||s.dialog||s.menu||s.battle||s.victoryReceipt||!adjacent(s,p)||!chapterReady(s,p.chapter))return false;
 s.buildContactId=id;s.dialog={id:p.kind==='build'?'buildLesson':p.kind==='temper'?'temperLesson':'gemLesson',line:0};s.event='Conversation';return true;
}
export function buildFinish(s,d,choice,id){
 if(!own(BUILD_DIALOGS,id))return false;
 const a=activeContact(s);if(choice!=='learn'||!a||s.battle||s.victoryReceipt)return true;
 const [,p]=a;if(id!==({build:'buildLesson',temper:'temperLesson',socket:'gemLesson'})[p.kind])return true;
 const b=ensure(s);if(!b)return true;
 if(p.kind==='build')b.buildTaught=true;
 if(p.kind==='temper')b.temperTaught=true;
 if(p.kind==='socket'&&!b.gemIssued){b.gemIssued=true;for(const k of Object.keys(GEM_STONES))s.inventory[k]=1;}
 s.menu='buildWorkshop';s.event='Workshop · '+p.name;return true;
}
// Server/engine-level validation: no mutation outside a genuine reachable lesson/menu.
export function buildAction(s,action,arg,id='cael'){
 if(!contains(s,id)||s.battle||s.dialog||s.victoryReceipt||s.menu!=='buildWorkshop'||!buildValid(s))return false;
 const a=activeContact(s);if(!a)return false;const [,p]=a,b=ensure(s);if(!b)return false;
 if(action==='path'&&p.kind==='build'&&b.buildTaught&&rank(s,id)>0&&own(BUILDS[id],arg)&&b.paths[id]!==arg){if(b.disciplines)delete b.disciplines[id];b.paths[id]=arg;s.event=names[id]+' chose '+BUILDS[id][arg].name;return true;}
 if(action==='temper'&&p.kind==='temper'&&b.temperTaught&&['keen','steadied'].includes(arg)){
  const weapon=eq(s,id)?.weapon,old=b.tempers[id];if(!legalWeapon(id,weapon)||!(bag(s,id)?.[weapon]>0)||old?.weapon===weapon&&old.choice===arg||s.hero.gold<TEMPER_COST.gold||!(s.inventory[TEMPER_COST.material]>=TEMPER_COST.count))return false;
  s.hero.gold-=TEMPER_COST.gold;s.inventory[TEMPER_COST.material]-=TEMPER_COST.count;if(!s.inventory[TEMPER_COST.material])delete s.inventory[TEMPER_COST.material];b.tempers[id]={weapon,choice:arg};s.event=weapon+' tempered';return true;
 }
 if(p.kind==='socket'&&b.gemIssued){
  if(action==='removeGem'&&b.sockets[id]){const k=b.sockets[id];s.inventory[k]=1;delete b.sockets[id];s.event=k+' returned to satchel';return true;}
  if(action==='socket'&&own(GEM_STONES,arg)&&s.inventory[arg]===1&&!b.sockets[id]){delete s.inventory[arg];b.sockets[id]=arg;s.event=names[id]+' slotted '+arg;return true;}
 }
 return false;
}
export function buildJournal(s){
 const b=s.buildDepth;return [{id:'character-paths',title:'A traveller’s path',map:'highworkshop',gate:4,done:b?.buildTaught,info:'Speak with Mentor Vessa at Highmarket Forge.'},{id:'forge-temper',title:'The temperer’s craft',map:'coastForge',gate:5,done:b?.temperTaught,info:'Visit a temperer in Quay Foundry.'},{id:'relic-sockets',title:'Small relics',map:'dawnForge',gate:7,done:b?.gemIssued,info:'Meet Lapidary Senn at Reefsmith’s Hall.'}].filter(q=>chapterReady(s,q.gate)&&(s.story?.visited||[]).includes(q.map)).map(q=>({id:q.id,title:q.title,status:q.done?'completed':'available',objective:q.done?'Workshop now available.':q.info,where:q.map,region:'Optional training',step:q.done?1:0,total:1,reward:'Optional equipment or role refinement.'}));
}
export function buildTargets(s,id){const k={'character-paths':'buildTrainer','forge-temper':'temper5','relic-sockets':'gemTrainer'}[id];return k?[{map:BUILD_CONTACTS[k].map,id:k}]:[];}
export function installBuildMaps(maps){
 for(const [id,p] of Object.entries(BUILD_CONTACTS)){const m=maps[p.map];if(!m)throw Error('Missing '+p.map);if(m.npcs.some(n=>n.id===id))continue;const occupied=[...m.walls,...m.objects.filter(o=>!o.passable)].some(r=>p.x>=r.x&&p.x<r.x+r.w&&p.y>=r.y&&p.y<r.y+r.h)||[...m.npcs,...m.inspect,...m.portals].some(r=>p.x===r.x&&p.y===r.y);if(occupied)throw Error('Workshop contact overlaps '+id);m.npcs.push({id,x:p.x,y:p.y,palette:p.palette,name:p.name,patrol:[]});}
 return maps;
}
export const buildContact=s=>activeContact(s)?.[1]||null;

// The Party screen spends earned personal points; entry/path changes preserve all
// existing automatic ranks, mastery, equipment and trainer authority.
export function disciplineAction(s,id,path,node){
 if(!contains(s,id)||s.menu!=='party'||s.battle||s.dialog||s.victoryReceipt||!buildValid(s)||!own(BUILDS[id],path)||!s.buildDepth?.buildTaught)return false;
 const status=disciplineEligibility(s,id,path,node);
 if(status.state!=='next')return false;
 const b=ensure(s);if(node==='entry'){b.paths[id]=path;s.event=names[id]+' chose '+BUILDS[id][path].name;return true;}
 const plan=DISCIPLINE_PLANS[id].find(p=>p.key===path);if(!plan||!['minor0','minor1','cap'].includes(node))return false;
 const allocated=(b.disciplines??={})[id]??=[];allocated.push(node);
 s.event=names[id]+' refined '+(node==='cap'?plan.cap[0]:plan.minors[node==='minor0'?0:1][0]);return true;
}
