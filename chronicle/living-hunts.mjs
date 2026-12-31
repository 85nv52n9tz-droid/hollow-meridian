import {applyNightBattle,nightBattleMax} from './night-encounters.mjs';
// Optional local monster hunts, independent from all canonical story progress.
// Discovery is staged by real NPC/contact tile, two physical environmental traces,
// then an optional authored cave. The main campaign flags and rare-roll RNG are never changed.
import {makeFormation} from './battle-formation.mjs';
import {resolveTurn,finishBattle,reviveAfterVictory,recoverParty,partyMembers} from './party.mjs';
import {awardXP} from './riverlands.mjs';
import {grantLoot} from './loot-routing.mjs';

const R=(x,y,w,h,kind='wall',extra={})=>({x,y,w,h,kind,...extra});
const I=(id,x,y,label,extra={})=>({id,x,y,label,...extra});
const P=(id,x,y,to,tx,ty,label,extra={})=>({id,x,y,to,tx,ty,label,...extra});
const N=(id,x,y,palette,name)=>({id,x,y,palette,name,patrol:[]});
const shell=(w,h)=>[R(0,0,w,1),R(0,h-1,w,1),R(0,1,1,h-2),R(w-1,1,1,h-2)];
const oldArt={
 'mire-sprite':{enemyId:'reed-sprite',role:'Healer',name:'Reed Mender',power:.52,charge:.65},
 'glass-wisp':{enemyId:'glass-wisp',role:'Hexer',name:'Lantern Wisp',power:.62,charge:.78},
 'glass-mite':{enemyId:'glass-mite',role:'Bruiser',name:'Armoured Mite',power:.78,charge:.82},
 'road-raider':{enemyId:'road-raider',role:'Duelist',name:'Road Shade',power:.72,charge:.88}
};
const list=[
 {id:'hunt-reed',chapter:1,cave:'huntReedDen',title:'The reed that would not bend',short:'Reed Den',hub:'floodVillage',hubName:'Brackenford',contact:[31,14],speaker:'Mara the reed cutter',palette:'oren',search:'reedMarsh',searchName:'Reed Marsh',trace1:[18,13],trace2:[29,17],entrance:[30,18],back:[29,18],style:'mud',
  rumor:['The old wreck is quiet, but something else moves against the river after dark. It breaks the reeds without leaving a boat wake.','Find the bent stems east of the waterlogged satchel. Follow them towards the far southeast bank, beyond the wreck. I will stay here until you return.'],
  clue1:'The stems are bent uphill, not with the river. Fresh mud runs southeast, toward the end of the bank.',clue2:'A wet groove under the ledge ends at a shallow root opening. A dry path runs beneath it.',
  caveText:'The root chamber hums with borrowed voices. The reed-wisp is between the stone pools.',intro:'A pale echo gathers itself out of the broken reeds. Its core flickers before each discharge.',
  lead:'Reed Wraith',enemyId:'hunt-reed-wisp',art:'glass-wisp',hp:43,power:6,charge:11,support:[],coins:5,xp:6,reportCoins:4,loot:['River glass',1],end:'The reeds are standing upright again. Thank you. The cutters can work by the river without fear.',
  w:19,h:15,floor:2,walls:[R(6,2,2,7,'water'),R(6,11,2,3,'water'),R(10,6,5,2,'water')],objects:[R(3,4,2,2,'stalagmite'),R(12,10,2,2,'rock'),R(8,11,1,1,'crystal'),R(13,2,1,1,'lamp')],boss:[15,3],exit:[16,2]},
 {id:'hunt-salt',chapter:2,cave:'huntSaltHollow',title:'A bell beneath white stone',short:'Salt Hollow',hub:'saltMill',hubName:'Salt Mill',contact:[24,15],speaker:'Tess the salt carrier',palette:'milo',search:'saltRoad',searchName:'Salt Road',trace1:[54,17],trace2:[58,5],entrance:[61,5],back:[60,5],style:'salt',
  rumor:['The carriers hear a low bell from below the white road. Our pack straps have been cut by something with a stone shell.','Look north of the bridge keeper, beyond the smaller east crossing; pale scratch marks lead north towards the mill road.'],
  clue1:'Three parallel scratches cross the salt crust. The fragments point north along the old road.',clue2:'The marks stop in a seam behind the pale stones. A narrow, abandoned salt quarry has opened.',
  caveText:'The old salt gallery still has its lifting stones. A shellbreaker guards the forgotten winch.',intro:'The Salt Husk braces its shell. Read the armour stance and use a ward, guard or special when it closes.',
  lead:'Salt Husk',enemyId:'hunt-salt-mite',art:'glass-mite',hp:72,power:8,charge:13,support:['glass-wisp'],coins:7,xp:11,reportCoins:5,loot:['Iron scrap',1],end:'The bell was a broken windlass, then. I can tell the carriers what really happened.',
  field:{member:'Taran',point:[4,12],park:[5,12],to:[10,10],kind:'rock',label:'Loose quarry boulder'},w:23,h:17,floor:1,walls:[R(6,1,2,8),R(6,12,2,4),R(13,5,2,9),R(18,8,4,2)],objects:[R(3,4,2,2,'barrel'),R(9,11,2,1,'rug',{passable:true}),R(10,3,1,1,'ore'),R(17,12,2,2,'stalagmite')],boss:[19,3],exit:[20,2]},
 {id:'hunt-moss',chapter:3,cave:'huntMossBurrow',title:'The roots remember',short:'Moss Burrow',hub:'briartown',hubName:'Briarwatch',contact:[34,15],speaker:'Rowan the basket maker',palette:'lark',search:'mossfen',searchName:'Mossfen',trace1:[29,18],trace2:[43,9],entrance:[43,7],back:[43,8],style:'root',
  rumor:['I found our young reeds folded flat around a shape too large for a Mossback. It has been pulling the new baskets down into a burrow.','Cross the western marsh bridge and look for bark shavings east of the old reed beds. Follow the shavings toward the northeast bank.'],
  clue1:'A strip of soft bark is torn from the outside in. Something heavy went northeast through the moss.',clue2:'The roots are loose. There is a dry pocket under the hummock, hidden by the tangled woodland.',
  caveText:'Roots hang over the stone like a woven roof. Something beneath them waits beside a nest of old glass.',intro:'The Rootbound Warden calls a reed mender to its side. Stop the mending creature before it repairs the larger echo.',
  lead:'Rootbound Warden',enemyId:'hunt-root-warden',art:'glass-keeper',hp:102,power:9,charge:15,support:['mire-sprite','glass-wisp'],coins:9,xp:16,reportCoins:6,loot:['Silt crystal',1],end:'The baskets can be woven again. Even the Mossbacks have returned to the lower path.',
  w:24,h:18,floor:2,walls:[R(5,4,3,9,'water'),R(12,1,2,7),R(12,11,2,6),R(17,7,4,3,'water')],objects:[R(4,14,2,1,'rug',{passable:true}),R(9,3,2,2,'stalagmite'),R(18,12,2,2,'crystals'),R(20,5,1,1,'lamp')],boss:[20,3],exit:[21,2]},
 {id:'hunt-glass',chapter:4,cave:'huntGlassFault',title:'The glass that answered',short:'Glass Fault',hub:'highmarket',hubName:'Highmarket',contact:[20,17],speaker:'Perrin the lens runner',palette:'ada',search:'highlandRoad',searchName:'Highland Road',trace1:[22,24],trace2:[35,27],entrance:[38,27],back:[37,27],style:'glass',
  rumor:['My spare lens cracked when it caught a reflection that was not mine. I marked where it happened, below the high road.','The first glitter is east of the southern climb. Follow the scattered blue fragments southeast, away from the observatory track.'],
  clue1:'Iona recognises the thin fracture of a worked lens. The fragments are getting larger toward the lower southeast ravine.',clue2:'The reflected sky conceals a crack in the cliff. A narrow passage winds behind the fault.',
  caveText:'Crystals cast points of light across the split stone. The far lens shivers without a breeze.',intro:'The Fault Sentinel alternates between hard armour and exposed glass. Ward and magic exploit the exposed phase.',
  lead:'Fault Sentinel',enemyId:'hunt-glass-sentinel',art:'glass-keeper',hp:132,power:11,charge:18,support:['glass-mite','glass-wisp'],coins:12,xp:21,reportCoins:7,loot:['Quartz shard',1],end:'I shall mark that fault on the safe lens road. The other runners need not risk it again.',
  field:{member:'Iona',point:[4,14],to:[12,5],kind:'slate',label:'Dormant prism inscription'},w:26,h:19,floor:3,walls:[R(7,2,2,11),R(7,15,2,3),R(13,7,6,2),R(19,10,2,8),R(15,2,3,3,'water')],objects:[R(3,6,2,3,'crystals'),R(11,13,2,2,'rock'),R(22,11,2,2,'crystals'),R(10,3,1,1,'lamp')],boss:[22,3],exit:[23,2]},
 {id:'hunt-chalk',chapter:5,cave:'huntChalkGrotto',title:'Where the cliff takes breath',short:'Chalk Grotto',hub:'saltwind',hubName:'Saltwind Quay',contact:[19,22],speaker:'Lena the chalk diver',palette:'nessa',search:'coastReach',searchName:'Windward Strand',trace1:[21,18],trace2:[39,14],entrance:[46,13],back:[45,13],style:'chalk',
  rumor:['The white cliff echoes even at low tide. Something scraped the mooring stones last night, and the old divers refuse to go near it.','Look inland of the low mooring path, east of the shore. The chalk flakes lead along the dry eastern bank.'],
  clue1:'Taran notes that these flakes fell after the tide turned. The scrape continues east along the dry edge.',clue2:'Behind the white wall the air is warm. The chalk has collapsed into a hidden breathing grotto.',
  caveText:'Water drips through old chalk ribs. The creature has lined the central pool with glass fragments.',intro:'The Chalk Lurker is quick, and two shades circle its nest. Its sudden gathering of power can be interrupted.',
  lead:'Chalk Lurker',enemyId:'hunt-chalk-stalker',art:'road-raider',hp:147,power:11,charge:19,support:['road-raider','glass-wisp'],coins:14,xp:26,reportCoins:8,loot:['Iron scrap',2],end:'Now we know the cliff is safe enough to mark. The mooring crews send their thanks.',
  w:25,h:19,floor:1,walls:[R(5,3,4,10,'water'),R(5,15,4,3,'water'),R(13,1,2,8),R(17,10,5,3,'water')],objects:[R(10,3,2,2,'rock'),R(11,13,2,2,'ore'),R(19,5,2,2,'crystals'),R(21,15,1,1,'barrel')],boss:[21,3],exit:[22,2]},
 {id:'hunt-copper',chapter:6,cave:'huntCopperSink',title:'A light under the estuary',short:'Copper Sink',hub:'solace',hubName:'Solace',contact:[22,23],speaker:'Jory the wire mender',palette:'milo',search:'solaceRoad',searchName:'Estuary Road',trace1:[19,17],trace2:[36,14],entrance:[39,17],back:[38,17],style:'copper',
  rumor:['A lantern under the estuary shines when every lamp above has gone out. Something is dragging old copper wire into its hole.','Follow the old road up from Solace. Find the torn wire west of the marsh cut, then follow it northeast around the dry bank.'],
  clue1:'A bent copper loop points northeast. The wire was pulled across the stones, not cut with tools.',clue2:'The last loop disappears behind a copper-stained rock. There is an old drainage gallery below.',
  caveText:'Copper runs through the drained stone in thin green veins. Echoes gather beside a forgotten survey coil.',intro:'The Copper Keeper is heavily armoured. Its little mender restores damaged allies, so target it before the surge.',
  lead:'Copper Keeper',enemyId:'hunt-copper-keeper',art:'glass-mite',hp:165,power:12,charge:20,support:['mire-sprite','glass-mite'],coins:16,xp:31,reportCoins:9,loot:['Quartz shard',1],end:'A false lantern has led enough travellers astray. Now we can mark the drainage gallery properly.',
  w:27,h:20,floor:2,walls:[R(6,1,2,11),R(6,15,2,4),R(12,6,8,2,'water'),R(17,12,2,7),R(22,7,2,5,'water')],objects:[R(4,4,1,1,'lamp'),R(10,3,2,2,'ore'),R(13,14,2,2,'rock'),R(22,15,2,2,'crystals')],boss:[23,3],exit:[24,2]},
 {id:'hunt-reef',chapter:7,cave:'huntReefPocket',title:'The echo without a shore',short:'Reef Pocket',hub:'dawnwatch',hubName:'Dawnwatch',contact:[19,22],speaker:'Sella the tide recorder',palette:'sera',search:'dawnReach',searchName:'The Absent Quay',trace1:[20,18],trace2:[44,15],entrance:[48,12],back:[47,12],style:'reef',
  rumor:['The tide records a sound that no one remembers making. At the edge of the Absent Quay, the old reef throws a shadow even at noon.','Look for shell marks on the inner dry route north of the quay. Follow them east beyond the broken terrace, toward the quiet cliff.'],
  clue1:'The shells lie in a deliberate arc. The old tide records suggest the marks continue along the eastern terrace.',clue2:'A hollow behind the reef answers with a single bell. The gap is wide enough to enter on foot.',
  caveText:'Purple reef glass interrupts the dark. The last echo has gathered around a small, forgotten survey marker.',intro:'The Reef Echo summons two different attendants. Break its armour, remove the healing one, and interrupt the rising surge.',
  lead:'Reef Echo',enemyId:'hunt-reef-sentinel',art:'glass-keeper',hp:186,power:13,charge:22,support:['mire-sprite','glass-wisp','glass-mite'],coins:18,xp:36,reportCoins:10,loot:['Silt crystal',2],end:'I have written your account beside the tide records. If the sound comes back, at least we will know its name.',
  w:29,h:21,floor:3,walls:[R(6,3,4,13,'water'),R(6,18,4,2,'water'),R(14,1,2,9),R(14,13,2,7),R(20,8,6,3,'water'),R(24,14,2,5)],objects:[R(3,7,2,2,'crystals'),R(11,16,2,1,'rug',{passable:true}),R(19,3,2,2,'crystals'),R(21,16,2,2,'rock'),R(26,6,1,1,'lamp')],boss:[25,3],exit:[26,2]}
];
export const HUNTS=Object.freeze(Object.fromEntries(list.map(h=>[h.id,Object.freeze(h)])));
const stages=s=>s.hunts?.progress||{};
const stage=(s,h)=>stages(s)[h.id]||0;
const fieldOpen=(s,h)=>!!s.hunts?.shortcuts?.[h.id];
const fieldClaimed=(s,h)=>!!s.hunts?.fieldCaches?.[h.id];
export const huntAlcove=h=>h.field?{map:h.cave+'Alcove',title:h.field.member==='Taran'?'Sealed quarry locker':'Hidden prism vault',spawn:[6,7],cache:[6,2],exit:[6,8],loot:h.field.member==='Taran'?'Iron scrap':'Quartz shard',count:2}:null;
const update=(s,h,n)=>{const hst=s.hunts??={schema:1,progress:{}};hst.progress[h.id]=n;};
const ids=h=>({offer:h.id+'-contact',trace1:h.id+'-trace1',trace2:h.id+'-trace2',portal:h.id+'-entrance',exit:h.id+'-exit',shortcut:h.id+'-shortcut',boss:h.id+'-boss',lore:h.id+'-lore',field:h.id+'-field',fieldPass:h.id+'-field-passage',fieldBack:h.id+'-field-return',cache:h.id+'-field-cache'});
const unlocked=(s,h)=>h.chapter===1?!!(s.story?.river?.arrived&&s.story.river.stage>=3&&s.encounterDone):h.chapter===2?!!s.story?.river?.completed&&s.story?.chapter2?.stage>=2:h.chapter===3?!!s.story?.chapter2?.complete&&s.story?.chapter3?.stage>=2:h.chapter===4?!!s.story?.chapter3?.complete&&s.story?.chapter4?.stage>=2:!!s.story?.['chapter'+(h.chapter-1)]?.complete&&s.story?.['chapter'+h.chapter]?.stage>=2;
const at=(s,m,p)=>s.map===m&&Math.abs(s.hero.x-p[0])+Math.abs(s.hero.y-p[1])<=1;
const quiet=s=>!s.battle&&!s.dialog&&!s.menu&&!s.victoryReceipt;
const introDialogue=(s,id)=>{s.dialog={id,line:0};s.event='Conversation';return true;};
const add=(a,o)=>{if(!a.some(n=>n.id===o.id))a.push(o);};
const caveLook={
 mud:{tone:[.83,1.04,.93],groundPalette:['#3b5148','#596954','#8b9781','#303f39']},
 salt:{tone:[1.03,.97,.88],groundPalette:['#5b5750','#746c60','#aea08d','#403d38']},
 root:{tone:[.76,1.13,.88],groundPalette:['#3f5444','#5c6951','#8d9775','#2d4238']},
 glass:{tone:[.80,.97,1.14],groundPalette:['#405265','#596d84','#9db4c4','#2e3b4d']},
 chalk:{tone:[1.05,1.02,.87],groundPalette:['#655f56','#847c69','#b6ad91','#4d4840']},
 copper:{tone:[1.02,.95,.83],groundPalette:['#4b5348','#6c7462','#9b9879','#343d36']},
 reef:{tone:[.90,.91,1.16],groundPalette:['#494258','#665a77','#a495ba','#342d44']}
};
const marker=(h,p,variant)=>R(...p,1,1,'huntTrace',{passable:true,traceStyle:h.style,traceVariant:variant,huntId:h.id});
export function installHuntMaps(MAPS){
 for(const h of list){
  const q=ids(h),hub=MAPS[h.hub],search=MAPS[h.search];if(!hub||!search)throw Error('Hunt parent missing '+h.id);
  add(hub.npcs,N(q.offer,...h.contact,h.palette,h.speaker));
  for(const [k,point] of [['trace1',h.trace1],['trace2',h.trace2]]){
   if(!search.objects.some(o=>o.huntTraceId===q[k]))search.objects.push({...marker(h,point,k),huntTraceId:q[k]});
   add(search.inspect,I(q[k],...point,k==='trace1'?'Unusual '+h.style+' marks':'Follow the '+h.style+' trace',{huntId:h.id,huntMin:k==='trace1'?1:2}));
  }
  add(search.portals,P(q.portal,...h.entrance,h.cave,2,h.h-3,'Enter '+h.short,{huntGate:h.id,needStage:3}));
  if(!MAPS[h.cave])MAPS[h.cave]={name:h.searchName+' · '+h.short,short:h.short,w:h.w,h:h.h,theme:'archive',region:'asterCave',floor:h.floor,...caveLook[h.style],huntId:h.id,huntChapter:h.chapter,indoor:true,
   walls:[...shell(h.w,h.h),...h.walls],objects:[...h.objects,R(...h.boss,1,1,'crystals'),R(h.w-6,2,1,1,'crystals'),R(h.w-2,4,1,2,'stalagmite'),R(h.w-6,4,2,1,'rug',{passable:true}),R(3,h.h-5,1,1,'slate'),R(2,h.h-2,1,1,'rug',{passable:true}),...(h.field?[R(...h.field.point,1,1,h.field.kind,{huntField:h.id})]:[])],npcs:[],
   inspect:[I(q.lore,3,h.h-5,'Old survey mark',{huntId:h.id}),I(q.boss,...h.boss,'Disturbed echo nest',{huntId:h.id}),...(h.field?[I(q.field,...h.field.point,h.field.label,{huntField:h.id})]:[])],
   portals:[P(q.exit,2,h.h-2,h.search,...h.back,'Return to '+h.searchName),P(q.shortcut,...h.exit,h.search,...h.back,'Open a quiet return passage',{huntGate:h.id,needStage:4}),...(h.field?[P(q.fieldPass,...h.field.point,huntAlcove(h).map,...huntAlcove(h).spawn,'Companion passage',{huntGate:h.id,needStage:3,huntFieldPass:true})]:[])]};
  // A genuine isolated room; the only entrance is the companion-gated portal.
  // The exit arrives at the old shortcut destination, keeping the ordinary
  // hunt route and all old player coordinates intact.
  if(h.field){const a=huntAlcove(h),w=13,ht=10;if(!MAPS[a.map])MAPS[a.map]={name:h.short+' · '+a.title,short:a.title,w,h:ht,theme:'archive',region:'asterCave',floor:h.floor,...caveLook[h.style],huntChapter:h.chapter,indoor:true,huntAlcoveId:h.id,
    walls:shell(w,ht),objects:[R(...a.cache,1,1,'ledgerDesk'),R(2,2,2,2,h.field.member==='Taran'?'barrel':'crystals'),R(9,2,2,2,h.field.member==='Taran'?'ore':'glassObelisk'),R(3,6,1,1,'lamp'),R(9,6,1,1,'lamp'),R(5,5,3,2,'rug',{passable:true})],npcs:[],
    inspect:[I(q.cache,...a.cache,'Sealed supply cache',{huntCache:h.id})],portals:[P(q.fieldBack,...a.exit,h.cave,...h.field.to,'Return to '+h.short,{huntGate:h.id,needStage:3,huntFieldPass:true})]};}
 }
 return MAPS;
}
export function huntPortalVisible(s,p){return !p.huntGate||!!(HUNTS[p.huntGate]&&stage(s,HUNTS[p.huntGate])>=p.needStage&&(!p.huntFieldPass||fieldOpen(s,HUNTS[p.huntGate])));}
export function huntPortalGuard(s,p){return p.huntGate&&!huntPortalVisible(s,p)?false:null;}
const huntProjections=new WeakMap();
export function huntMap(s,m){
 if(!m)return m;
 if(m.huntAlcoveId&&fieldClaimed(s,HUNTS[m.huntAlcoveId])){let cache=huntProjections.get(m);if(!cache)huntProjections.set(m,cache=new Map());if(!cache.has('claimed'))cache.set('claimed',{...m,inspect:m.inspect.map(p=>p.huntCache?{...p,label:'Empty supply cache'}:p),revision:(m.revision||'')+':claimed'});return cache.get('claimed');}
 const inspect=m.inspect.filter(p=>(!p.huntMin||stage(s,HUNTS[p.huntId])>=p.huntMin)&&(!p.huntField||!fieldOpen(s,HUNTS[p.huntField])));
 const quietBoss=!!(m.huntId&&stage(s,HUNTS[m.huntId])>=4),opened=!!(m.huntId&&HUNTS[m.huntId].field&&fieldOpen(s,HUNTS[m.huntId]));
 const portals=m.portals.filter(p=>huntPortalVisible(s,p));
 if(inspect.length===m.inspect.length&&portals.length===m.portals.length&&!quietBoss&&!opened)return m;
 const key=inspect.map(p=>p.id).join(',')+'|'+portals.map(p=>p.id).join(',')+'|'+Number(quietBoss)+'|'+Number(opened);
 let cache=huntProjections.get(m);if(!cache)huntProjections.set(m,cache=new Map());
 if(!cache.has(key)){const h=HUNTS[m.huntId],objects=opened?[...m.objects.filter(o=>o.huntField!==h.id),...(h.field.park?[R(...h.field.park,1,1,h.field.kind,{huntFieldMoved:h.id})]:[])]:m.objects;cache.set(key,{...m,objects,inspect:quietBoss?inspect.map(p=>p.id===ids(HUNTS[m.huntId]).boss?{...p,label:'Quiet echo nest'}:p):inspect,portals});}
 return cache.get(key);
}
const D=(speaker,portrait,lines,end=null,options=null)=>({speaker,portrait,lines,...(end?{end}:{}),...(options?{options}:{})});
const accept=[{id:'accept',label:'Follow the signs'},{id:'leave',label:'Not now'}];
const challenge=[{id:'challenge',label:'Face the echo'},{id:'leave',label:'Step back'}];
export const HUNT_DIALOGS={};
for(const h of list){
 const q=ids(h),sp=h.speaker,p=h.palette,key=(x)=>h.id+'-dialog-'+x;
 const set=(k,who,portrait,lines,end,options)=>HUNT_DIALOGS[key(k)]=D(who,portrait,lines,end,options);
 set('locked',sp,p,['There has been enough trouble on the roads. Help with the village’s pressing work first; come back when you have some experience.']);
 set('offer',sp,p,h.rumor,'hunt:'+h.id+':accept',accept);
 set('hint1',sp,p,[h.rumor[1]]);
 set('hint2',sp,p,[h.clue1]);
 set('hint3',sp,p,['Follow the opening you discovered. You can come back any time; there is no need to hurry.']);
 set('report',sp,p,[h.end,'Here is a little for your trouble. It is the least I can do.'],'hunt:'+h.id+':report');
 set('done',sp,p,['The path is quiet. I will tell any traveller who asks how you helped.']);
 set('traceEarly','Cael','cael',['Something unusual marked this stone. Perhaps someone in '+h.hubName+' knows why.']);
 set('traceOrder','Cael','cael',['These marks are difficult to read without following the earlier trace.']);
 set('trace1','Cael','cael',[h.clue1], 'hunt:'+h.id+':trace1');
 set('trace2','Cael','cael',[h.clue2], 'hunt:'+h.id+':trace2');
 set('traceRead','Cael','cael',['The trail is recorded. I can return to the place I found.']);
 set('lore','Cael','cael',[h.caveText]);
 set('boss','Cael','cael',[h.intro],'hunt:'+h.id+':challenge',challenge);
 set('cleared','Cael','cael',['The echo is gone. The stone is quiet. I can take the open passage home.']);
 if(h.field){set('fieldLocked','Cael','cael',[h.field.member==='Taran'?'The stone is too heavy to move alone. There is another route through the gallery.':'I cannot read the prism inscription alone. The ordinary path is still open.']);set('field',h.field.member,h.field.member.toLowerCase(),[h.field.member==='Taran'?'This boulder seals a forgotten quarry locker. We can open it, but nobody has been able to reach the supplies inside.':'The inscription seals a hidden prism vault, not the witness seal. I can reveal it safely.', 'The ordinary route remains open either way.'],'hunt:'+h.id+':field',[{id:'use',label:'Use field ability'},{id:'leave',label:'Keep walking'}]);}
 if(h.field){const a=huntAlcove(h);set('cache',h.field.member,h.field.member.toLowerCase(),['No one has reached this little chamber for years. There are still some useful materials here.','Recovered '+a.count+' '+a.loot+'.'],'hunt:'+h.id+':cache');set('cacheEmpty','Cael','cael',['We have already recovered the supplies from here.']);}
 if(h.chapter===3)set('trace1Mount','Cael','cael',[h.clue1,'Mossback noses the bark and turns toward the northeast; its scent confirms our direction.'],'hunt:'+h.id+':trace1');
}
function specContact(id){
 for(const h of list){const q=ids(h);for(const k of ['offer','trace1','trace2','boss','lore','field','cache'])if(q[k]===id)return[h,k];}return null;
}
export function huntInteraction(s,id){
 const c=specContact(id);if(!c)return null;const[h,k]=c,n=stage(s,h),key=x=>h.id+'-dialog-'+x;
 const a=huntAlcove(h);if(k==='cache'){if(!a||!fieldOpen(s,h)||n<3||!quiet(s)||!at(s,a.map,a.cache))return false;return introDialogue(s,key(fieldClaimed(s,h)?'cacheEmpty':'cache'));}
 const target=k==='offer'?[h.hub,h.contact]:k==='trace1'||k==='trace2'?[h.search,h[k]]:k==='boss'?[h.cave,h.boss]:k==='field'&&h.field?[h.cave,h.field.point]:[h.cave,[3,h.h-5]];
 if(!quiet(s)||!at(s,...target))return false;
 if(k==='offer')return introDialogue(s,key(!unlocked(s,h)?'locked':n===0?'offer':n===1?'hint1':n===2?'hint2':n===3?'hint3':n===4?'report':'done'));
 if(k==='trace1')return introDialogue(s,key(n===0?'traceEarly':n===1?(h.chapter===3&&s.mount?.stage===5?'trace1Mount':'trace1'):'traceRead'));
 if(k==='trace2')return introDialogue(s,key(n<2?'traceOrder':n===2?'trace2':'traceRead'));
 if(n<3)return false;
 if(k==='field')return h.field&&!fieldOpen(s,h)?introDialogue(s,key(s.party.includes(h.field.member)?'field':'fieldLocked')):false;
 return introDialogue(s,key(k==='lore'?'lore':n>=4?'cleared':'boss'));
}
function startHunt(s,h){
 if(!quiet(s)||stage(s,h)!==3||!at(s,h.cave,h.boss))return false;
 const b=s.battle={region:'hunt',enemyId:h.enemyId,huntId:h.id,name:h.lead,hp:h.hp,maxHp:h.hp,guard:false,turn:0,charging:false,intent:h.intro,log:h.intro};
 // The real formation engine sets the shared action budget/schema. Use a proxy
 // with the parent road id only for the original regional formation call.
 makeFormation({...s,map:h.search},h,{deferNight:true});
 const n=h.support.length,leadHP=n?Math.round(h.hp*.62):h.hp,rem=h.hp-leadHP,base=n?Math.floor(rem/n):0;
 b.foes=[{id:'foe0',enemyId:h.enemyId,name:h.lead,role:'Boss',art:h.art,hp:leadHP,maxHp:leadHP,power:h.power,charge:h.charge,charging:false},...h.support.map((art,i)=>{const e=oldArt[art],hp=base+(i<rem%n?1:0);return {id:'foe'+(i+1),enemyId:e.enemyId,name:e.name,role:e.role,art,hp,maxHp:hp,power:Math.max(1,Math.round(h.power*e.power)),charge:Math.max(1,Math.round(h.charge*e.charge)),charging:false}})];
 b.formationVersion=1;b.supportRotation=0;b.enemyNext=n?'foe1':'foe0';applyNightBattle(s,b);s.event='Optional hunt · '+h.lead;return true;
}
export function huntFinish(s,d,choice,id){
 if(!Object.hasOwn(HUNT_DIALOGS,id))return false;
 const end=d?.end||'';if(!end.startsWith('hunt:'))return true;
 const [,hid,k]=end.split(':'),h=HUNTS[hid];if(!h)return true;
 const n=stage(s,h);
 if(k==='accept'&&n===0&&choice==='accept'&&unlocked(s,h)&&at(s,h.hub,h.contact)){update(s,h,1);s.event='Rumour accepted · '+h.title;}
 if(k==='trace1'&&n===1&&at(s,h.search,h.trace1)){update(s,h,2);s.event='First trace found · '+h.title;}
 if(k==='trace2'&&n===2&&at(s,h.search,h.trace2)){update(s,h,3);s.event='Hidden route discovered · '+h.short;}
 if(k==='challenge'&&n===3&&choice==='challenge')startHunt(s,h);
 if(k==='field'&&n>=3&&h.field&&!fieldOpen(s,h)&&choice==='use'&&s.party.includes(h.field.member)&&at(s,h.cave,h.field.point)){(s.hunts.shortcuts??={})[h.id]=true;s.event=h.field.member+' opened a hidden reward chamber.';}
 if(k==='cache'&&n>=3&&h.field&&fieldOpen(s,h)&&!fieldClaimed(s,h)){const a=huntAlcove(h);if(at(s,a.map,a.cache)){(s.hunts.fieldCaches??={})[h.id]=true;grantLoot(s,a.loot,a.count);s.event='Hidden cache recovered · '+a.count+' '+a.loot;}}
 if(k==='report'&&n===4&&at(s,h.hub,h.contact)){
  update(s,h,5);s.hero.gold+=h.reportCoins;grantLoot(s,...h.loot);s.event='Hunt completed · '+h.reportCoins+' crowns · '+h.loot[1]+' '+h.loot[0];
 }
 return true;
}
export function huntBattleAction(s,act,item=null,actor=null,target=null,turn=null){
 const b=s.battle,h=HUNTS[b?.huntId];
 if(!b||b.region!=='hunt'||!h||s.map!==h.cave||stage(s,h)!==3||b.enemyId!==h.enemyId)return false;
 const result=resolveTurn(s,act,item,actor,target,h,turn);if(!result)return false;if(result==='continue')return true;
 finishBattle(s,result);
 if(result==='victory'){
  reviveAfterVictory(s);update(s,h,4);s.hero.gold+=h.coins;awardXP(s,h.xp,b);s.event='Hunt victory · '+h.coins+' crowns · '+h.xp+' XP · return to '+h.speaker;return true;
 }
 // The entrance is always open. Flee costs nothing beyond existing battle
 // damage, defeat uses the exact normal incapacitated-party recovery.
 s.hero.x=2;s.hero.y=h.h-3;s.hero.dir='down';
 if(result==='defeat'){recoverParty(s);s.hero.hp=Math.max(s.hero.hp,Math.min(20,s.hero.maxHp));s.event='Withdrew from '+h.short+'. Heal and retry when ready.';}else s.event='Escaped to the entrance. The hunt is still available.';
 return true;
}
export function huntValid(s){
 const x=s.hunts;
 if(x!==undefined&&(!x||Array.isArray(x)||x.schema!==1||!x.progress||Array.isArray(x.progress)||Object.entries(x.progress).some(([id,n])=>!Object.hasOwn(HUNTS,id)||!Number.isInteger(n)||n<1||n>5)))return false;
 if(x?.shortcuts!==undefined&&(!x.shortcuts||Array.isArray(x.shortcuts)||Object.entries(x.shortcuts).some(([id,v])=>v!==true||!HUNTS[id]?.field||stage(s,HUNTS[id])<3)))return false;
 if(x?.fieldCaches!==undefined&&(!x.fieldCaches||Array.isArray(x.fieldCaches)||Object.entries(x.fieldCaches).some(([id,v])=>v!==true||!HUNTS[id]?.field||!fieldOpen(s,HUNTS[id])||stage(s,HUNTS[id])<3)))return false;
 const room=list.find(h=>huntAlcove(h)?.map===s.map);if(room&&(!fieldOpen(s,room)||stage(s,room)<3))return false;
 const active=list.find(h=>h.cave===s.map);if(active&&stage(s,active)<3)return false;
 const b=s.battle;if(b?.region==='hunt'){
  const h=HUNTS[b.huntId];return !!(h&&active===h&&stage(s,h)===3&&b.enemyId===h.enemyId&&b.maxHp===nightBattleMax(b,h.hp)&&Number.isInteger(b.hp)&&b.hp>0&&b.hp<=b.maxHp);
 }
 return true;
}
const objective=(s,h,n)=>n===1?h.rumor[1]:n===2?h.clue1:n===3?(s.story.visited||[]).includes(h.cave)?'Explore '+h.short+' and face '+h.lead+'.':'Follow the discovered opening into '+h.short+'.':n===4?'Return to '+h.speaker+' in '+h.hubName+'.':'The echo is quiet and the report has been delivered.';
export function huntJournal(s){return list.filter(h=>stage(s,h)>0).map(h=>{const n=stage(s,h);return {id:h.id,title:h.title,status:n===5?'completed':'active',objective:objective(s,h,n),where:n===1||n===2?h.searchName:n===3?(s.story.visited||[]).includes(h.cave)?h.short:h.searchName:h.hubName,step:n,total:5,reward:(h.coins+h.reportCoins)+' crowns · '+h.xp+' XP · '+h.loot[1]+' '+h.loot[0]};});}
export function huntTargets(s,id){
 const h=HUNTS[id];if(!h)return [];const n=stage(s,h),q=ids(h);
 return n===1?[{map:h.search,id:q.trace1}]:n===2?[{map:h.search,id:q.trace2}]:n===3?(s.story.visited||[]).includes(h.cave)?[{map:h.cave,id:q.boss}]:[{map:h.search,id:q.portal}]:n===4?[{map:h.hub,id:q.offer}]:[];
}
