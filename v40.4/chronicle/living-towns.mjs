// Persistent, state-derived aftermath for Chapters I–VII. No clocks, rewards,
// economy changes, portal changes, or forced progression. Geometry stays within
// existing blocked footprints; new returning residents use authored safe anchors.
const stories=[
 {map:'floodVillage',chapter:1,person:'Merrin',pal:'nessa',at:[23,15],worker:'Jory',workerPal:'bram',work:[7,13],prop:[20,12],sideProp:[11,12],side:s=>!!s.story.river?.letterReturned,
 title:'The square opens again',line:'The floodwater has fallen. We have put the washing out and opened the square to neighbours again.',workerLine:'Fresh rope and dry boards. With the pump working, we can load the ferry without wading through the market.',sideLine:'Sera put Halden’s name on her door. A few of us have started writing down our family names too.',sideTitle:'A name carried home'},
 {map:'saltMill',chapter:2,person:'Elsie',pal:'sera',at:[24,15],worker:'Bennet',workerPal:'bram',work:[8,15],prop:[6,11],sideProp:[9,16],side:s=>s.story.chapter2?.bridgeQuest?.stage===4,title:'The salt market returns',line:'The road is open. I can bring salt and flour to the village again without asking someone to escort me.',workerLine:'The pack carts are rolling again. We are stacking supplies for travellers instead of barricading the road.',sideLine:'The crossing reports mean both banks can share the same cart schedule. No more guessing which bridge is open.',sideTitle:'Two banks, one road'},
 {map:'briartown',chapter:3,person:'Mabel',pal:'nessa',at:[15,14],worker:'Rowit',workerPal:'oren',work:[24,19],prop:[8,12],sideProp:[16,10],side:s=>s.story.chapter3?.reedQuest?.stage===3,title:'The commons breathe again',line:'Weavers and shepherds are sharing this square again. The little ones have somewhere to sit and work.',workerLine:'The wetland is alive. We have brought only fallen willow and shed wool to the stalls, not stripped the banks.',sideLine:'Fen has replanted the wet reeds. The new shoots are holding the mud where the bank used to slip.',sideTitle:'The living banks'},
 {map:'highmarket',chapter:4,person:'Maren',pal:'as4rose',at:[15,13],worker:'Edden',workerPal:'as4ochre',work:[31,18],prop:[7,17],sideProp:[12,17],side:s=>s.story.chapter4?.lensQuest===4,title:'Highmarket meets in the light',line:'We can read the afternoon light again. That means a real closing hour for the smiths and stallholders.',workerLine:'The lenses have stopped throwing the wrong hour across our benches. I can finally finish the finework.',sideLine:'The calibrated prisms give us a reliable bearing. The lenswright has set out a little reference table for apprentices.',sideTitle:'Light made useful'},
 {map:'saltwind',chapter:5,person:'Cora',pal:'coastrust',at:[13,17],worker:'Hale',workerPal:'coastgold',work:[32,16],prop:[30,18],sideProp:[13,14],side:s=>s.story.chapter5?.quests?.sailcloth===4,title:'A harbour welcomes ships home',line:'We can see the lantern from the quay again. I have set out food for the people arriving with the tide.',workerLine:'Back to the ordinary work: sorting lines, drying sailcloth and unloading crates. Ordinary is good.',sideLine:'The apprentices finished the first sail from Orla’s tally. We have a mending table ready for the next one.',sideTitle:'A sail for home'},
 {map:'solace',chapter:6,person:'Arla',pal:'coastrust',at:[13,17],worker:'Tomel',workerPal:'coastblue',work:[32,16],prop:[30,18],sideProp:[6,19],side:s=>s.story.chapter6?.quests?.sailcloth===4,title:'One market, two families',line:'The families are selling their baskets in the same market again. We agree what a day’s work is worth.',workerLine:'I used to keep two schedules on my cart. One list now, and no worker is missing from it.',sideLine:'The missing wages have been accounted for. This table is where the dockhands check receipts together.',sideTitle:'Wages remembered'},
 {map:'dawnwatch',chapter:7,person:'Nell',pal:'coastgold',at:[13,17],worker:'Iver',workerPal:'coastblue',work:[32,16],prop:[30,18],sideProp:[6,19],side:s=>s.story.chapter7?.quests?.sailcloth===4,title:'Dawnwatch writes its own story',line:'We can welcome our boats with our own names again. The names belong to us, not the records.',workerLine:'We have put a fresh canopy up for the returning crews. People stop to share news instead of hurrying past.',sideLine:'Families have matched their boat tallies. The table outside the office has become a place to leave notes.',sideTitle:'Those who came home'}
];
// A second, local work feature per town, replacing only an existing inert
// decorative footprint. No impassable tile is created or removed.
const neighbors=[
 ['Tess','lark',[21,17],'There are people laughing at the market again. I had forgotten how that sounded.'],
 ['Rowan','lark',[15,17],'I am helping the porters count the empty sacks. We have a delivery tomorrow.'],
 ['Hettie','sera',[18,14],'Someone has started a little wool exchange by the market. I brought two skeins.'],
 ['Calder','as4sage',[11,16],'I can carry the new lens readings to the workshops now.'],
 ['Della','coastblue',[28,15],'The next boat is due soon. We are making room for the people waiting for their families.'],
 ['Vennel','coastgold',[28,15],'My aunt is at the west stall and my uncle is at the east stall. They compare their lists now.'],
 ['Perri','lark',[28,15],'I have been practising writing my name again, and the names of our boats.']
];
const workSites={
 floodVillage:{at:[31,11],kind:'barrel'},
 saltMill:{at:[31,10],kind:'barrel'},
 briartown:{at:[30,20],kind:'table'},
 highmarket:{at:[3,18],kind:'chartDesk'},
 saltwind:{at:[37,11],kind:'marketCanopy'},
 solace:{at:[36,24],kind:'chartDesk'},
 dawnwatch:{at:[12,12],kind:'chartDesk'}
};
const done=(s,c)=>c===1?s.story?.river?.completed===true:s.story?.['chapter'+c]?.complete===true;
const storyId=n=>'memory-'+n.chapter;
const firstId='memory-candle-keeper',followId='memory-lantern-home';
const status=s=>s.story?.townMemory?.lantern||0;
const safe=(m,p,reserved=[])=>p[0]>1&&p[1]>1&&p[0]<m.w-2&&p[1]<m.h-2&&!m.walls.concat(m.objects.filter(o=>!o.passable)).some(o=>p[0]>=o.x&&p[0]<o.x+o.w&&p[1]>=o.y&&p[1]<o.y+o.h)&&![...m.npcs,...m.portals,...m.inspect,...reserved].some(a=>Math.abs(a.x-p[0])+Math.abs(a.y-p[1])<2);
const npc=(id,name,palette,p)=>({id,name,palette,x:p[0],y:p[1],patrol:[]});
let maps=null, placements=new Map(), cache=new WeakMap();
export function installTownMaps(MAPS){
 maps=MAPS;placements=new Map();cache=new WeakMap();
 for(const n of stories){const m=MAPS[n.map],a=[];
  for(const [id,name,pal,desired] of [[storyId(n),n.person,n.pal,n.at],[storyId(n)+'-worker',n.worker,n.workerPal,n.work],[storyId(n)+'-neighbor',...neighbors[n.chapter-1].slice(0,3)],...(n.chapter===1?[[firstId,'Linn','sera',[23,17]]]:[])]){
   const possible=[];for(let y=2;y<m.h-2;y++)for(let x=2;x<m.w-2;x++)if(safe(m,[x,y],a))possible.push([x,y]);
   possible.sort((a,b)=>Math.hypot(a[0]-desired[0],a[1]-desired[1])-Math.hypot(b[0]-desired[0],b[1]-desired[1]));
   const p=possible.find(p=>[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>safe(m,[p[0]+dx,p[1]+dy],a)));
   if(!p)throw Error('No safe town memory anchor '+id);a.push(npc(id,name,pal,p));
  }placements.set(n.map,a);
 }
}
export const TOWN_MEMORY_DIALOGS={
 [firstId+'-offer']:{speaker:'Linn',portrait:'sera',lines:['I keep the little lantern above the cottages. I cannot light it until the people have a safe path home.','If you help Elen with the floodgate, come back and tell me. I want to light it for the river families.'],options:[{id:'accept',label:'I will come back'},{id:'later',label:'Not now'}],end:'town-memory-offer'},
 [firstId+'-wait']:{speaker:'Linn',portrait:'sera',lines:['The lantern is ready. Please let Elen know when the water is safe.']},
 [firstId+'-finish']:{speaker:'Linn',portrait:'sera',lines:['You kept your promise. The little lantern shines again. My neighbour’s daughter saw it from the ferry.','I will keep it lit for every traveller, whether or not we know their name.'],end:'town-memory-finish'},
 [firstId+'-late']:{speaker:'Linn',portrait:'sera',lines:['You helped Elen before I ever asked. I am lighting the lantern for every traveller again. Would you come and see it?'],options:[{id:'accept',label:'I would love to see it'},{id:'later',label:'Another time'}],end:'town-memory-offer'},
 [firstId+'-thanks']:{speaker:'Linn',portrait:'sera',lines:['You do not need to bring me anything. The light is always here when you come back.']},
 'memory-notice-homes':{speaker:'Flood notice',portrait:null,lines:['Pump repaired. East spillway open. Families may return to their cottages. Ferry loading has resumed.']},
 'memory-notice-bridge':{speaker:'Flood notice',portrait:null,lines:['Pump repaired. West supply bridge open. Low cottages remain temporarily closed; displaced families have shelter and supplies.']}
};
for(const n of stories){
 TOWN_MEMORY_DIALOGS[storyId(n)]={speaker:n.person,portrait:n.pal,lines:[n.line]};
 TOWN_MEMORY_DIALOGS[storyId(n)+'-worker']={speaker:n.worker,portrait:n.workerPal,lines:[n.workerLine]};
 TOWN_MEMORY_DIALOGS[storyId(n)+'-neighbor']={speaker:neighbors[n.chapter-1][0],portrait:neighbors[n.chapter-1][1],lines:[neighbors[n.chapter-1][3]]};
 TOWN_MEMORY_DIALOGS[storyId(n)+'-side']={speaker:n.person,portrait:n.pal,lines:[n.sideLine]};
 TOWN_MEMORY_DIALOGS[storyId(n)+'-site']={speaker:'Cael',portrait:'cael',lines:[n.title+'. The ordinary work of the town has begun again.']};
}
TOWN_MEMORY_DIALOGS['memory-1-bridge']={speaker:'Merrin',portrait:'nessa',lines:['We are staying with neighbours while the lowest cottages dry out. The repaired pump and bridge mean supplies reach us safely now.']};
TOWN_MEMORY_DIALOGS['memory-1-bridge-worker']={speaker:'Jory',portrait:'bram',lines:['The west bridge is open, so ferries can carry blankets and flour. The low cottages are not safe yet, but their people have shelter.']};
export function townMemoryMap(s,m){
 const n=stories.find(n=>n.map===s.map);if(!n||!maps||!placements.has(n.map))return m;
 const completed=done(s,n.chapter),side=n.side(s),step=n.chapter===1?status(s):0,bridge=n.chapter===1&&s.story.river?.sealChoice==='bridge';
 const signature=[completed,side,step,bridge].join(':');let keyed=cache.get(m);if(!keyed){keyed=new Map();cache.set(m,keyed)}if(keyed.has(signature))return keyed.get(signature);
 const all=placements.get(n.map),npcs=[...m.npcs,...all.filter(a=>a.id===firstId||completed)],objects=m.objects.flatMap(o=>{
  const is=p=>o.x===p[0]&&o.y===p[1];
  if(completed&&is(n.prop))return {...o,kind:'marketCanopy',variant:bridge?'red':'green',memory:'restored'};
  if(side&&is(n.sideProp))return {...o,kind:'chartDesk',memory:'side'};
  const work=workSites[n.map];if(completed&&work&&is(work.at))return {...o,kind:work.kind,memory:'workplace'};
  // Existing lamp footprint preserves collision; the golden marker is a real
  // scene object when Linn's promise is completed, not a timed reward.
  if(step===2&&n.chapter===1&&o.x===7&&o.y===16)return [{...o,w:1,kind:'lamp',memory:'lantern-lit'},{...o,x:8,w:1,kind:'flowers'},{...o,x:9,w:1,kind:'lamp',memory:'lantern-lit'}];
  return o;
 });
 // Restore a visibly furnished work table at the already-solid market footprint.
 let inspect=[...m.inspect];
 if(completed)inspect.push({id:storyId(n)+'-site',x:n.prop[0],y:n.prop[1],label:n.title,hideMarker:true});
 if(side)inspect.push({id:storyId(n)+'-side',x:n.sideProp[0],y:n.sideProp[1],label:n.sideTitle,hideMarker:true});
 // Existing lamp retains its physical position and remains a recognizable object;
 // add an inspectable record only after the promised visit.
 if(step===2)inspect.push({id:firstId+'-thanks',x:7,y:16,label:'Linn’s welcome lantern',hideMarker:true});
 const projected={...m,npcs,objects,inspect,revision:(m.revision||'')+':town:'+signature,memoryRevision:'town:'+signature};keyed.set(signature,projected);return projected;
}
function begin(s,id){s.dialog={id,line:0};s.event='Conversation';return true}
export function townMemoryInteraction(s,id){
 const n=stories.find(n=>n.map===s.map);
 if(!n)return null;
 if(n.chapter===1){
  if(id==='villageNotice'&&done(s,1))return begin(s,s.story.river.sealChoice==='bridge'?'memory-notice-bridge':'memory-notice-homes');
  if(id===firstId)return begin(s,status(s)===2?firstId+'-thanks':status(s)===1?(done(s,1)?firstId+'-finish':firstId+'-wait'):(done(s,1)?firstId+'-late':firstId+'-offer'));
  if(id===firstId+'-thanks')return status(s)===2&&begin(s,id);
 }
 if(!id.startsWith(storyId(n)))return null;
 if(!done(s,n.chapter)&&id!==storyId(n)+'-side')return false;
 if(id===storyId(n)+'-side'&&!n.side(s))return false;
 if(!TOWN_MEMORY_DIALOGS[id])return false;
 if(n.chapter===1&&s.story.river.sealChoice==='bridge'&&[storyId(n),storyId(n)+'-worker'].includes(id))return begin(s,id===storyId(n)?'memory-1-bridge':'memory-1-bridge-worker');
 return begin(s,id);
}
export function townMemoryFinish(s,d,choice,id){
 if(d.end==='town-memory-offer'){if(choice==='accept'&&!status(s)){(s.story.townMemory??={}).lantern=1;s.event='Optional quest accepted · A light for the returning';}return true}
 if(d.end==='town-memory-finish'){if(status(s)===1&&done(s,1)){s.story.townMemory.lantern=2;s.event='Optional quest complete · A light for the returning';}return true}
 if(id.startsWith('memory-')){s.event='The town remembers';return true}return false
}
export function townMemoryValid(s){const x=s.story?.townMemory;return x===undefined||!!x&&typeof x==='object'&&[0,1,2].includes(x.lantern??0)&&((x.lantern??0)!==2||done(s,1))}
export function townMemoryJournal(s){if(!status(s))return [];return [{id:followId,title:'A light for the returning',status:status(s)===2?'completed':'active',objective:status(s)===2?'Linn keeps the welcome lantern lit for every traveller.':done(s,1)?'Return to Linn near Brackenford’s market.':'Help Elen restore the floodgate, then return to Linn when you are ready.',where:'Brackenford',step:status(s),total:2,reward:'A lasting village memory'}]}
export function townMemoryTargets(s,qid){return qid===followId&&status(s)===1?[{map:'floodVillage',id:done(s,1)?firstId:'elen'}]:[]}
