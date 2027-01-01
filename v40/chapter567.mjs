// Chapters V–VII: authored coastal campaign and backtrackable optional stories.
import {grantLoot,lootLabel} from './loot-routing.mjs';
import {awardXP} from './riverlands.mjs';
import {startChapter34Battle} from './chapter34-combat.mjs';
const R=(x,y,w,h,kind='wall',extra={})=>({x,y,w,h,kind,...extra});
const P=(id,x,y,to,tx,ty,label,extra={})=>({id,x,y,to,tx,ty,label,...extra});
const N=(id,x,y,palette,name,patrol=[])=>({id,x,y,palette,name,patrol});
const I=(id,x,y,label)=>({id,x,y,label});
const house=(x,y,w,h,name,doorX,variant)=>R(x,y,w,h,'house',{name,doorX,variant});
const shell=(w,h,kind='wall')=>[R(0,0,w,1,kind),R(0,h-1,w,1,kind),R(0,1,1,h-2,kind),R(w-1,1,1,h-2,kind)];
const d=(speaker,portrait,lines,end,options)=>({speaker,portrait,lines,...(end?{end}:{}),...(options?{options}:{})});
export const COAST_CHAPTERS=[
 {index:5,roman:'V',key:'coast',hub:'saltwind',name:'A Coastal Bearing',region:'Solace Coast',town:'Saltwind Quay',road:'Whitecliff Road',reach:'Windward Strand',beacon:'Tidewatch Lantern',cave:'Chalkfall Cavern',inn:'The Brinehouse',forge:'Quay Foundry',prev:'highmarket',backTo:[38,16],color:[1.06,1.11,1.14],ground:['#8fa890','#afc29e','#c9caa7','#637b70'],water:['#365967','#537d85'],keeper:'Harbourmaster Neris',witness:'Sailmaker Orla',scout:'Pilot Fen',scholar:'Keeper Rowan',smith:'Smith Mael',innkeeper:'Nella',boss:'tide-sentinel',optionalBoss:'chalk-keeper',reward:'Tideward blade',arrival:'The first bearing on the recovered glass points to Saltwind Quay. Mira passed through its harbour before the bells erased the charts.',welcome:'The tidewatch lantern has gone dark. Boats wait outside the harbour, unable to return. Mira asked me about a vessel that sailed before it was built. Pilot Fen saw her at Windward Strand.',evidence:'Fen saw the same sail on two horizons at once. The lantern keeper’s signal log names the missing vessel: the Mercy. Its cargo was people, not goods.',keeperLine:'The lantern once signalled to boats carrying names erased in Meridian. The old guardian has mistaken our arrival for an attempt to extinguish the light.',choiceText:'The lantern is safe. We can broadcast the Mercy’s old route to every harbour, or preserve its signal and first ask the families whether they want it made public.',close:'Boats are returning to the quay. You have done more than chase a map. The second dawn in Solace is where the Mercy was last recorded.',ending:'The lantern shines across the water again. Wives and children are waiting on the quay. A harbour can remember.',q:[
 ['Sails for the homebound','Orla’s apprentices need sailcloth. Read the stranded cargo tally on the coastal road, ask Fen about the damaged sail at the strand, then return to Orla.','sailcloth','The cloth is accounted for; the apprentices can finish their sails.'],
 ['A pilot’s little promise','A childhood friend left a token with Rowan at the lantern. Ask Rowan for the token, read the mooring list near the strand, then return to the pilot.','promise','The little promise has survived the tide.'],
 ['The chalk beneath the tide','A chalk survey cylinder was left in the deepest cavern. Explore both floors, defeat its guardian and recover it for the harbourmaster.','cave','The lost cylinder records old depths; the harbour chart can be repaired.']]},
 {index:6,roman:'VI',key:'solace',hub:'solace',name:'The City of Two Dawns',region:'Twin Harbours',town:'Solace',road:'Estuary Road',reach:'Eastwater Quays',beacon:'The Dawn Exchange',cave:'Drowned Vaults',inn:'The Second Hearth',forge:'Copper & Canvas',prev:'saltwind',backTo:[42,17],color:[1.14,1.00,.95],ground:['#b69c6b','#c8b286','#e4c9a0','#806b54'],water:['#356b70','#487b82'],keeper:'Mediator Sen',witness:'Merchant Lysael',scout:'Dockworker Joss',scholar:'Clockmaker Dima',smith:'Smith Rell',innkeeper:'Amara',boss:'dawn-warden',optionalBoss:'vault-keeper',reward:'Twinharbour staff',arrival:'The Mercy’s bearing leads to Solace, a city that watches sunrise in both harbours. One city, two calendars.',welcome:'Every morning both merchant families claim the same cargo was delivered to them. Some workers are paid twice; others are forgotten twice. Joss has the east quay records. The dawn exchange is the only place both families trusted.',evidence:'The two ledgers have identical signatures, but the dawn times disagree. The erased people were moved between the records. Mira was trying to keep the witnesses from becoming entries.',keeperLine:'I clocked two sunrises on one day. The guardian thinks a new name will destroy the exchange. Iona, did the Council ever teach you what a time seal costs?',choiceText:'We can let the two families compare their private ledgers together or publicly read the schedule for the workers who were left unpaid.',close:'The harbour clocks agree again. Neither family owns the entire truth. A witness has left for Dawnwatch, carrying a list of unrecorded arrivals.',ending:'The bells agree for the first time in months. Two families stand on the same quay. A missing wage finally has a witness.',q:[
 ['A wage without a name','Find the west cargo tally on Estuary Road and ask Joss about the dockhands’ missing pay; return both notes to Lysael.','sailcloth','The dockhands can show what they were owed.'],
 ['The clock that ran late','Ask Dima why the small clock stopped and inspect the east quays mooring list; report back to Joss.','promise','The old clock is ticking, and someone finally knows why it stopped.'],
 ['Under two tides','Recover the drowned vault survey cylinder for Sen. A sealed chest waits below the two galleries.','cave','The old vault register shows that neither merchant family owned the drowned land.']]},
 {index:7,roman:'VII',key:'dawn',hub:'dawnwatch',name:'A Harbour Without a Name',region:'The Low Tide Reach',town:'Dawnwatch',road:'Reedlight Coast',reach:'The Absent Quay',beacon:'Low Tide Archive',cave:'The Hollow Reef',inn:'The Lantern Rest',forge:'Reefsmith’s Hall',prev:'solace',backTo:[42,17],color:[.87,1.04,1.17],ground:['#819a91','#aac2aa','#c4d7c2','#556e70'],water:['#345762','#4e7f81'],keeper:'Warden Ansel',witness:'Archivist Maera',scout:'Fisher Cato',scholar:'Witness Edda',smith:'Smith Brann',innkeeper:'Rina',boss:'echo-warden',optionalBoss:'reef-keeper',reward:'Reefward pole',arrival:'A harbour stands at low tide where the common map draws only water. The road from Solace reaches a place whose name has been scratched from every stone.',welcome:'My people live here, but the Council records say they never arrived. Edda kept a second list at the old low tide archive. Cato knows the dry path across the Absent Quay.',evidence:'Mira helped Edda copy the names of travellers before they vanished from sight. The list ends with a warning: the ninth bell did not happen by accident. Her route leads inland.',keeperLine:'The archive echo has been copying everything, even grief. Iona recognises the seal from her training; it was meant to protect testimony, but someone redirected it.',choiceText:'We can bring the witness register to the town square for everyone to see, or keep it sealed with the families until they have given consent.',close:'Dawnwatch has a name again, spoken by its people. The recovered list leads inland toward the Council. Mira’s whereabouts are still unknown, but we know someone deliberately changed the seal.',ending:'At dawn the harbourmaster calls the names from the register. People answer in their own voices. They are not entries on a map.',q:[
 ['The boats that came home','Read the old boat tally along Reedlight Coast, speak with Cato about the absent arrivals, then return to Maera.','sailcloth','Families can finally mark who came home.'],
 ['A name for the shore','Ask Edda about the old harbour name, examine the mooring marker on the Absent Quay, and return to Cato.','promise','A shore that remembers its own name is harder to erase.'],
 ['The reef’s buried register','Retrieve the survey cylinder from the Hollow Reef’s deep chamber and return it to Warden Ansel.','cave','The reef register is safe, but no one will be forced to identify themselves.']]}
];
const C=COAST_CHAPTERS, key=(c,s)=>'c'+c.index+'-'+s, m=(c,s)=>s==='hub'?c.hub:c.key+s;
export const COAST_MAPS={},COAST_PALETTES={coastblue:{skin:'#c69b7d',skinHi:'#f0c7a4',hair:'#374a53',hairHi:'#80989d',coat:'#366b75',hi:'#7db6b6',shadow:'#213d4d',trim:'#ead19b'},coastrust:{skin:'#b28162',skinHi:'#e3ad88',hair:'#5c3b31',hairHi:'#a27760',coat:'#9d674c',hi:'#dca17b',shadow:'#66453b',trim:'#edda9f'},coastgold:{skin:'#d1a58d',skinHi:'#f3d2b7',hair:'#685a48',hairHi:'#ba976d',coat:'#a68b4a',hi:'#d7c57c',shadow:'#6e6337',trim:'#f4e3b4'}};
const base=(c,name,w,h,theme,region,tone=c.color)=>({name:c.region+' · '+name,short:name,w,h,theme,region,tone,groundPalette:c.ground,walls:shell(w,h,theme==='town'?'hedge':'wall'),objects:[],npcs:[],portals:[],inspect:[]});
for(const c of C){
 const i=c.index,road=m(c,'Road'),reach=m(c,'Reach'),hub=c.hub,inn=m(c,'Inn'),forge=m(c,'Forge'),cave1=m(c,'Cave1'),cave2=m(c,'Cave2'),beacon=m(c,'Beacon'),k=s=>key(c,s);
 const rd=COAST_MAPS[road]=base(c,c.road,64,42,'trail',c.key+'Road');
 rd.roads=[R(1,33,22,4),R(20,17,4,20),R(20,16,39,5),R(54,7,5,13),R(54,6,9,5),R(8,10,5,24)];
 rd.walls.push(R(1,1,6,20,'water'),R(7,1,24,5,i===6?'hedge':'wall'),R(27,24,14,14,'water'),R(40,1,10,10),R(35,32,25,9,'water'),R(48,23,6,7));
 rd.objects.push(R(12,25,3,2,'trees'),R(15,8,4,3,'trees'),R(31,9,2,2,'trees'),R(44,13,3,2,'flowers'),R(58,25,3,2,'crystals'),R(5,27,2,2,'rock'),R(24,20,2,2,'bench'),R(9,15,1,1,'ledgerDesk'),R(45,17,1,1,'ore'),R(24,15,1,1,'lamp'),R(54,12,1,1,'lamp'),R(9,29,1,1,'lamp'),R(14,35,3,2,'stoneGate'));
 rd.npcs.push(N(k('guide'),12,32,'coastgold','Roadside guide',[[12,32],[13,32],[13,31],[12,31]]));
 rd.inspect.push(I(k('tally'),9,15,'Weathered cargo tally'),I(k('ore'),45,17,'Loose coastal ore'));
 rd.portals.push(P(k('back'),1,35,c.prev,c.backTo[0],c.backTo[1],i===5?'Highmarket':i===6?'Saltwind Quay':'Solace'),P(k('town'),62,8,hub,2,17,c.town),P(k('cave'),10,10,cave1,3,24,c.cave));
 const town=COAST_MAPS[hub]=base(c,c.town,45,34,'town',c.key+'Town');
 town.roads=[R(1,14,42,7),R(17,1,8,32),R(3,27,38,4),R(30,8,7,23)];
 town.walls.push(R(39,23,5,10,'water'),R(1,1,2,11,'water'),R(30,31,8,2,'water'));
 town.objects.push(house(4,3,11,7,c.inn,9,'inn'),house(29,3,11,7,c.forge,34,'bakery'),house(4,24,10,6,'Harbour Office',9,'archive'),house(27,23,8,5,i===6?'East Hall':'Chart Shop',31,'archive'),R(18,9,5,3,'fountain'),R(6,21,3,2,'marketCanopy',{variant:'red'}),R(30,18,3,2,'stall',{variant:'green'}),R(14,23,4,2,'garden'),R(22,25,3,2,'trees'),R(25,3,2,3,'trees'),R(3,13,2,1,'flowers'),R(37,11,3,2,'flowers'),R(21,15,2,1,'bench'),R(8,14,1,1,'lamp'),R(36,15,1,1,'lamp'),R(24,20,1,1,'lamp'),R(16,26,1,1,'lamp'));
 town.npcs.push(N(k('leader'),18,17,'coastblue',c.keeper),N(k('caveGiver'),27,21,'coastgold','Survey steward'),N(k('witness'),11,19,'coastrust',c.witness,[[11,19],[12,19],[12,18],[11,18]]),N(k('child'),25,16,'lark','Harbour child',[[25,16],[26,16],[26,17],[25,17]]));
 town.portals.push(P(k('road'),1,17,road,61,8,c.road),P(k('inn'),9,10,inn,8,11,c.inn),P(k('forge'),34,10,forge,6,11,c.forge),P(k('reach'),21,1,reach,4,29,c.reach));
 if(i<7)town.portals.push(P(key(C[i-4],'departure'),43,17,m(C[i-4],'Road'),2,35,C[i-4].road));
 const lodge=COAST_MAPS[inn]=base(c,c.inn,18,15,'inn',c.key+'Town');
 lodge.objects.push(R(2,1,2,3,'bed'),R(6,1,2,3,'bed'),R(11,1,2,3,'bed'),R(15,1,2,3,'shelf'),R(3,7,3,2,'table'),R(2,7,1,1,'stool'),R(7,7,1,1,'stool'),R(10,6,5,4,'rug',{passable:true}),R(16,5,1,2,'fireplace'),R(2,11,1,1,'plant'));
 lodge.npcs.push(N(k('innkeeper'),9,4,'coastrust',c.innkeeper));
 lodge.portals.push(P(k('innExit'),8,13,hub,9,11,c.town));lodge.inspect.push(I(k('rest'),3,3,'Resting bed'));
 const workshop=COAST_MAPS[forge]=base(c,c.forge,17,15,'archive',c.key+'Town');
 workshop.objects.push(R(2,1,3,2,'shelf'),R(9,1,5,2,'shelf'),R(10,5,5,1,'counter'),R(2,5,3,1,'forgeAnvil'),R(2,9,2,2,'barrel'),R(12,10,2,2,'barrel'),R(6,7,5,3,'rug',{passable:true}),R(7,3,1,1,'lensRack'),R(1,12,1,1,'plant'),R(14,4,1,1,'lamp'));
 workshop.npcs.push(N(k('smith'),10,4,'coastgold',c.smith));workshop.portals.push(P(k('forgeExit'),6,13,hub,34,11,c.town));workshop.inspect.push(I(k('bench'),3,5,'Forge bench'));
 const strand=COAST_MAPS[reach]=base(c,c.reach,52,34,'trail',c.key+'Road');
 strand.roads=[R(2,27,16,4),R(14,13,4,15),R(14,12,32,5),R(39,7,5,9)];strand.walls.push(R(1,1,11,23,'water'),R(21,19,17,14,'water'),R(44,20,7,13,'water'),R(23,1,7,7,'water'),R(32,3,6,6,'wall'));
 strand.objects.push(R(16,5,2,2,'trees'),R(17,10,2,2,'bench'),R(28,16,3,2,'flowers'),R(5,24,3,2,'trees'),R(40,10,2,2,'stoneGate'),R(14,24,1,1,'ledgerDesk'),R(35,11,1,1,'slate'),R(42,29,1,1,'ore'),R(18,19,2,2,'rock'),R(19,13,1,1,'lamp'),R(38,16,1,1,'lamp'));
 strand.npcs.push(N(k('pilot'),18,24,'coastblue',c.scout,[[18,24],[19,24],[19,25],[18,25]]));strand.inspect.push(I(k('evidence'),14,24,'Open witness ledger'),I(k('mooring'),35,11,'Mooring register'),I(k('strandOre'),42,29,'Mineral seam'));
 strand.portals.push(P(k('return'),4,31,hub,21,2,c.town),P(k('beacon'),42,7,beacon,15,23,c.beacon));
 const room=COAST_MAPS[beacon]=base(c,c.beacon,34,27,'archive',c.key+'Cave',[c.color[0]*.93,c.color[1],c.color[2]*1.04]);
 room.walls.push(R(3,3,7,4,'water'),R(24,3,7,4,'water'),R(3,14,4,7),R(27,14,4,7),R(9,8,2,5),R(22,8,2,5));
 room.objects.push(R(12,4,7,4,'telescope'),R(4,10,2,2,'glassObelisk'),R(28,10,2,2,'glassObelisk'),R(12,15,8,3,'rug',{passable:true}),R(8,22,1,1,'lamp'),R(24,22,1,1,'lamp'),R(9,4,2,2,'crystals'),R(23,4,2,2,'crystals'),R(11,20,1,1,'ledgerDesk'),R(19,12,1,1,'globe'));
 room.npcs.push(N(k('scholar'),15,19,'coastgold',c.scholar));room.portals.push(P(k('beaconBack'),15,25,reach,42,8,c.reach));room.inspect.push(I(k('instrument'),15,7,i===5?'Tidewatch lantern mechanism':i===6?'Dawn exchange clock':'Witness seal'),I(k('token'),11,20,'Witness token'));
 const gallery=COAST_MAPS[cave1]=base(c,c.cave+' I',35,28,'archive',c.key+'Cave',[.86*c.color[0],c.color[1],c.color[2]]);
 gallery.walls.push(R(7,1,2,11),R(7,17,2,10),R(16,4,3,9),R(16,19,2,8),R(23,6,8,4,'water'),R(24,16,7,5,'water'));
 gallery.objects.push(R(4,5,2,2,'crystals'),R(12,14,1,1,'ore'),R(20,5,2,2,'stalagmite'),R(32,23,2,2,'crystals'),R(10,11,1,1,'lamp'),R(22,13,1,1,'lamp'),R(30,12,1,1,'lamp'),R(24,24,1,1,'barrel'));
 gallery.npcs.push(N(k('miner'),5,20,'coastrust','Cave surveyor'));gallery.inspect.push(I(k('caveOre'),12,14,'Cavern mineral seam'));gallery.portals.push(P(k('caveExit'),3,26,road,10,11,c.road),P(k('caveDown'),32,3,cave2,3,24,c.cave+' · deep vault'));
 const deep=COAST_MAPS[cave2]=base(c,c.cave+' II',39,30,'archive',c.key+'Cave',[.81*c.color[0],c.color[1],c.color[2]*1.09]);
 deep.walls.push(R(7,3,2,18),R(13,9,4,7,'water'),R(13,21,4,5,'water'),R(22,1,2,12),R(22,18,2,11),R(30,7,3,7),R(27,19,9,3));
 deep.objects.push(R(32,3,2,2,'globe'),R(9,5,2,2,'crystals'),R(26,23,2,2,'stalagmite'),R(34,13,2,2,'crystals'),R(5,22,1,1,'lamp'),R(18,15,1,1,'lamp'),R(27,13,1,1,'lamp'),R(34,25,1,1,'ore'));
 deep.inspect.push(I(k('reliquary'),32,3,'Survey cylinder reliquary'),I(k('deepOre'),34,25,'Deep seam'));
 deep.portals.push(P(k('caveUp'),3,28,cave1,31,3,c.cave+' I'),P(k('shortcut'),36,3,road,10,11,'Passage to '+c.road,{coastShortcut:i}));
}
export const COAST_DIALOGS={};
const empty=()=>({stage:0,complete:false,boss:false,caveBoss:false,records:{},choice:null,quests:{sailcloth:0,promise:0,cave:0},claimed:{}});
const state=(s,c)=>s.story['chapter'+c.index]??=empty();
const view=(s,c)=>s.story['chapter'+c.index]||empty();
const priorComplete=(s,c)=>!!s.story['chapter'+(c.index-1)]?.complete;
const current=s=>[...C].reverse().find(c=>priorComplete(s,c));
const byIndex=i=>C.find(c=>c.index===i);
const byKey=id=>C.find(c=>id.startsWith('c'+c.index+'-'));
const begin=(s,c,id)=>{s.dialog={id:key(c,id),line:0};s.event='Conversation';return true};
const choice=[{id:'public',label:'Share the record openly'},{id:'protect',label:'Protect the witnesses first'}];
const accept=[{id:'accept',label:'Accept'},{id:'leave',label:'Not now'}],fight=[{id:'fight',label:'Challenge guardian'},{id:'leave',label:'Later'}];
for(const c of C){
 const put=(id,...args)=>COAST_DIALOGS[key(c,id)]=d(...args);
 put('locked','Cael','cael',['We need to finish the previous bearing before travelling farther.']);
 put('arrival','Iona','iona',[c.arrival,'Let us find '+c.keeper+' in '+c.town+'.']);
 put('leaderStart',c.keeper,'coastblue',[c.welcome,'The inn and forge are near the north street.'],key(c,'leaderStart'));
 put('leaderWait',c.keeper,'coastblue',['Follow the north road to '+c.reach+'. Speak to '+c.scout+' and read the open witness ledger near the western pier.']);
 put('leaderReturn',c.keeper,'coastblue',[c.close,'Take this piece of equipment; its maker wanted a traveller to carry it.'],key(c,'leaderReturn'));
 put('leaderDone',c.keeper,'coastblue',['The harbour is open again. You are welcome to explore.']);
 put('pilotMain',c.scout,'coastblue',[c.evidence,'The witness ledger sits on the desk near the first bend. Please read it.'],key(c,'pilotMain'));
 put('pilotWait',c.scout,'coastblue',['The witness ledger is at the western pier.']);
 put('evidence','Iona','iona',[c.evidence,'The '+c.beacon+' holds the rest of the record. Speak to '+c.scholar+'.'],key(c,'evidence'));
 put('evidenceWait','Cael','cael',['Ask '+c.scout+' about the witness first.']);
 put('scholarMain',c.scholar,'coastgold',[c.keeperLine,'Inspect the instrument just ahead of the central rug.'],key(c,'scholarMain'));
 put('scholarWait',c.scholar,'coastgold',['The central instrument is waiting.']);
 put('guard','Taran','taran',['The guardian blocks the instrument. Prepare before approaching if anyone needs supplies.'],key(c,'guard'),fight);
 put('resolve','Iona','iona',[c.choiceText],key(c,'resolve'),choice);
 put('done','Cael','cael',['The record is safe. Return to '+c.keeper+' in '+c.town+'.']);
 put('guide','Roadside guide','coastgold',[c.town+' is at the far east end of the road. The cavern is an optional detour. Stay alert; local creatures occasionally leave unusual equipment.']);
 put('child','Harbour child','lark',['Can you hear the boats? I want to learn to count them.']);
 put('miner','Cave surveyor','coastrust',['The deep gallery contains a lost survey cylinder. A shortcut is marked at the far end, beyond its guardian.']);
 put('idle','Cael','cael',['Nothing here needs our attention right now.']);
 put('caveGuard','Taran','taran',['The old guardian stands before the survey cylinder. Challenge it?'],key(c,'caveGuard'),fight);
 put('cavePrize','Cael','cael',['The cylinder is intact. A passage opens to the road.'],key(c,'cavePrize'));
 for(const id of ['ore','strandOre','caveOre','deepOre'])put(id,'Cael','cael',['A useful mineral seam. We can collect a small amount for the forge.'],key(c,id));
 for(const [j,q] of c.q.entries()){
  const f=q[2],who=j===0?c.witness:j===1?c.scout:'Survey steward';
  put(f+'Offer',who,j===0?'coastrust':'coastblue',[q[0]+'. '+q[1]],key(c,f+'Offer'),accept);
  put(f+'Wait',who,j===0?'coastrust':'coastblue',[q[1]]);
  put(f+'Complete',who,j===0?'coastrust':'coastblue',[q[3],'Thank you for taking the time.'],key(c,f+'Complete'));
 }
 put('tally','Cael','cael',['I copy the names and quantities in the cargo tally.'],key(c,'tally'));
 put('pilotSail',c.scout,'coastblue',['The tally matches what I saw. Here is my signed note.'],key(c,'pilotSail'));
 put('scholarPromise',c.scholar,'coastgold',['I have kept the token safe. Its inscription matches the mooring record.'],key(c,'scholarPromise'));
 put('mooring','Cael','cael',['I have copied the marker alongside the token’s inscription.'],key(c,'mooring'));
}
export function coastMapChapter(id){const c=C.find(c=>id===c.hub||id.startsWith(c.key)&&COAST_MAPS[id]);return c?.index||0}
export function coastInfo(s){const c=current(s);if(!c)return null;const v=view(s,c);return {index:c.index,title:'CHAPTER '+c.roman+' · '+c.name.toUpperCase(),region:c.region,stage:v.stage,completed:v.complete}}
export function coastObjective(s){
 const c=current(s);if(!c)return null;const v=view(s,c),rows=[
 ['The next bearing','Follow the coastal departure','Previous town'],
 ['A harbour to find','Follow '+c.road+' to '+c.town+' and meet '+c.keeper+'.',c.town],
 ['Find the witness','Enter '+c.reach+' north of town. Speak to '+c.scout+' and inspect the open witness ledger.',c.reach],
 ['The living record','Follow the dry northern road to '+c.beacon+'; speak with '+c.scholar+' and inspect its instrument.',c.beacon],
 ['Choose how to preserve the truth','Inspect the quiet instrument again.',c.beacon],
 ['Return bearing','Return to '+c.keeper+' in '+c.town+'.',c.town],
 ['Chapter '+c.roman+' complete',c.index===7?'Dawnwatch and the coast remain open. The inland bearing awaits the next chapter.':'The coast remains open to explore.',c.town]
 ];rows[0]=['The next bearing','Take the coastal departure from '+(c.index===5?'Highmarket':c.index===6?'Saltwind Quay':'Solace')+' toward '+c.road+'.',c.index===5?'Highmarket':c.index===6?'Saltwind Quay':'Solace'];
 const q=rows[v.stage];return {title:q[0],text:q[1],where:q[2]};
}
export function coastValid(s){return C.every(c=>{const v=s.story?.['chapter'+c.index];if(!v)return true;return Number.isInteger(v.stage)&&v.stage>=0&&v.stage<=6&&(!v.complete||v.stage===6)&&(!v.choice||['public','protect'].includes(v.choice))&&v.quests&&['sailcloth','promise','cave'].every(k=>Number.isInteger(v.quests[k])&&v.quests[k]>=0&&v.quests[k]<=4)})}
export function coastPortalVisible(s,p){return !p.coastShortcut||!!(s.story?.['chapter'+p.coastShortcut]?.records?.cavePrize)}
export function coastPortalGuard(s,p){const c=byKey(p.id);if(!c)return null;if(!coastPortalVisible(s,p))return false;if(p.id===key(c,'departure')&&!priorComplete(s,c))return begin(s,c,'locked');if(p.id===key(c,'beacon')&&view(s,c).stage<3)return begin(s,c,'pilotWait');return null}
export function coastAfterVisit(s){const c=C.find(c=>s.map===m(c,'Road'));if(!c||!priorComplete(s,c)||view(s,c).stage)return false;state(s,c).stage=1;return begin(s,c,'arrival')}
export function coastInteraction(s,id){
 const c=byKey(id);if(!c)return null;let v=view(s,c),q=v.quests,k=id.slice(('c'+c.index+'-').length),show=x=>begin(s,c,x);
 if(k==='leader')return show(v.stage<2?'leaderStart':v.stage===5?'leaderReturn':v.stage<6?'leaderWait':'leaderDone');
 if(k==='caveGiver')return show(q.cave===3?'caveComplete':q.cave===0?'caveOffer':q.cave===4?'idle':'caveWait');
 if(k==='witness')return show(q.sailcloth===0?'sailclothOffer':q.sailcloth===3?'sailclothComplete':'sailclothWait');
 if(k==='pilot')return show(v.stage===2&&!v.records.pilot?'pilotMain':q.sailcloth===2?'pilotSail':q.promise===3?'promiseComplete':q.promise===0?'promiseOffer':v.stage===2?'pilotWait':'promiseWait');
 if(k==='evidence')return show(v.stage===2&&v.records.pilot?'evidence':v.stage>=3?'idle':'evidenceWait');
 if(k==='scholar')return show(v.stage===3&&!v.records.scholar?'scholarMain':q.promise===1?'scholarPromise':'scholarWait');
 if(k==='instrument')return show(v.stage<3||(!v.records.scholar&&v.stage===3)?'scholarWait':v.stage>=5?'done':v.boss?'resolve':'guard');
 if(k==='tally')return show(q.sailcloth===1?'tally':'idle');
 if(k==='token')return show(q.promise===1?'scholarPromise':'idle');
 if(k==='mooring')return show(q.promise===2?'mooring':'idle');
 if(k==='reliquary')return show(v.records.cavePrize?'idle':v.caveBoss?'cavePrize':'caveGuard');
 if(['ore','strandOre','caveOre','deepOre'].includes(k))return show(v.claimed[k]?'idle':k);
 if(['guide','child','miner'].includes(k))return show(k);
 return null
}
export function coastFinish(s,d,pick,id){
 const c=byKey(id);if(!c||!d.end)return false;const v=state(s,c),k=d.end.slice(('c'+c.index+'-').length),q=v.quests,r=v.records;
 const grant=(item,n=1)=>grantLoot(s,item,n),advance=x=>v.stage=Math.max(v.stage,x);
 switch(k){
 case 'leaderStart':if(v.stage===1)advance(2);break;
 case 'pilotMain':if(v.stage===2)r.pilot=true;break;
 case 'evidence':if(v.stage===2&&r.pilot){r.evidence=true;advance(3)}break;
 case 'scholarMain':if(v.stage===3)r.scholar=true;break;
 case 'guard':if(pick==='fight'&&v.stage===3&&r.scholar&&!v.boss)return startChapter34Battle(s,c.boss);break;
 case 'resolve':if(v.boss&&v.stage===4){v.choice=pick;advance(5)}break;
 case 'leaderReturn':if(v.stage===5&&!v.complete){advance(6);v.complete=true;s.hero.gold+=17+(c.index-5)*3;awardXP(s,18+(c.index-5)*4);grant(c.reward);s.event='Chapter '+c.roman+' complete · '+c.reward}break;
 case 'sailclothOffer':if(pick==='accept'&&q.sailcloth===0)q.sailcloth=1;break;
 case 'tally':if(q.sailcloth===1)q.sailcloth=2;break;
 case 'pilotSail':if(q.sailcloth===2)q.sailcloth=3;break;
 case 'sailclothComplete':if(q.sailcloth===3){q.sailcloth=4;s.hero.gold+=14;awardXP(s,10);grant('River tonic',2);s.event='Optional quest complete · 14 crowns · 2 tonics'}break;
 case 'promiseOffer':if(pick==='accept'&&q.promise===0)q.promise=1;break;
 case 'scholarPromise':if(q.promise===1)q.promise=2;break;
 case 'mooring':if(q.promise===2)q.promise=3;break;
 case 'promiseComplete':if(q.promise===3){q.promise=4;s.hero.gold+=12;awardXP(s,12);grant('Quartz shard',3);s.event='Optional quest complete · quartz and crowns'}break;
 case 'caveOffer':if(pick==='accept'&&q.cave===0)q.cave=1;break;
 case 'caveGuard':if(pick==='fight'&&!v.caveBoss)return startChapter34Battle(s,c.optionalBoss);break;
 case 'cavePrize':if(v.caveBoss&&!r.cavePrize){r.cavePrize=true;q.cave=3;grant('Iron scrap',3);grant('Quartz shard',2);s.event='The cylinder is recovered. The shortcut opens.'}break;
 case 'caveComplete':if(q.cave===3){q.cave=4;s.hero.gold+=18;awardXP(s,15);grant('Silt crystal',2);s.event='Optional quest complete · silt crystal and crowns'}break;
 case 'ore':case 'strandOre':case 'caveOre':case 'deepOre':if(!v.claimed[k]){v.claimed[k]=true;grant(k==='ore'?'Iron scrap':k==='strandOre'?'River glass':'Quartz shard',2);s.event='Materials recovered.'}break;
 default:return false
 }return true
}
export function coastJournal(s){const a=[];for(const c of C){if(!priorComplete(s,c)||!view(s,c).stage)continue;const v=view(s,c);for(const [i,q] of c.q.entries()){const f=q[2],n=v.quests[f];if(!n&&!s.story.visited?.includes(c.hub))continue;const refs=coastQuestRefs(c,f,n);a.push({id:key(c,f),title:q[0],status:n===4?'completed':n?'active':'available',objective:n===4?q[3]:n===0?'Meet '+(i===0?c.witness:i===1?c.scout:'Survey steward')+' in '+(i===1?c.reach:c.town):coastQuestHint(c,f,n),where:COAST_MAPS[refs[0].map].short,step:n===4?3:Math.min(3,n),total:3,reward:i===0?'14 crowns · 2 tonics':i===1?'Quartz · crowns':'Silt crystal · crowns'})}}return a}
function coastQuestHint(c,f,n){return f==='sailcloth'?(n===1?'Read the weathered cargo tally on '+c.road+'.':n===2?'Speak to '+c.scout+' at '+c.reach+'.':'Return to '+c.witness+' in '+c.town+'.'):f==='promise'?(n===1?'Speak to '+c.scholar+' in '+c.beacon+'.':n===2?'Read the mooring register in '+c.reach+'.':'Return to '+c.scout+' in '+c.reach+'.'):n===3?'Return the survey cylinder to '+'Survey steward in '+c.town+'.':'Explore both floors of '+c.cave+' and inspect the deep reliquary.'}
function coastQuestRefs(c,f,n){const k=x=>key(c,x);return [f==='sailcloth'?n===0||n>=3?{map:c.hub,id:k('witness')}:n===1?{map:m(c,'Road'),id:k('tally')}:{map:m(c,'Reach'),id:k('pilot')}:f==='promise'?n===1?{map:m(c,'Beacon'),id:k('scholar')}:n===2?{map:m(c,'Reach'),id:k('mooring')}:{map:m(c,'Reach'),id:k('pilot')}:n===0||n>=3?{map:c.hub,id:k('caveGiver')}:{map:m(c,'Cave2'),id:k('reliquary')}];}
export function coastQuestTargets(s,id){const c=byKey(id);if(!c)return [];const f=id.slice(('c'+c.index+'-').length);if(!['sailcloth','promise','cave'].includes(f))return [];return coastQuestRefs(c,f,view(s,c).quests[f])}
export function coastScene(id,ms){const c=C.find(c=>c.hub===id);if(!c)return null;const t=Math.max(0,Math.min(9,ms/1000)),p=t/9;return {map:c.hub,camera:{x:18.2+p*1.2,z:17.8+p*.7},hero:{x:19.5,z:19,dir:'up'},entities:[{id:key(c,'leader'),pal:'coastblue',x:18,z:17,dir:'down'},{id:'iona',pal:'iona',x:17.5,z:19,dir:'right'},{id:'taran',pal:'taran',x:20.8,z:20,dir:'up'},{id:key(c,'witness'),pal:'coastrust',x:11+p*3,z:19,dir:'right',walk:p<.9},{id:key(c,'child'),pal:'lark',x:25-p*2,z:16,dir:'left',walk:p<.9}],title:'Chapter '+c.roman+' · '+c.town,speaker:t<4.4?c.keeper:'Iona',line:t<4.4?c.ending:'We can carry the truth without deciding for the people it belongs to.',fade:Math.max(0,Math.min(1,t/.35,(9-t)/.4)),water:null}}


// Each district shares the canonical rendering vocabulary but its actual geometry
// and materials are authored separately. Never move NPC/door/inspect collision anchors.
for(const c of C){
 for(const suffix of ['Road','Reach']){const a=COAST_MAPS[m(c,suffix)];a.region='asterRoad';a.roadPalette=c.index===5?['#bda987','#d0c4a3','#837b64','#e5d9b8']:c.index===6?['#a9784d','#d6a776','#886047','#e5c69a']:['#819297','#b5c4be','#587078','#c7d1c7'];a.wetland=c.index===7;}
 COAST_MAPS[c.hub].region='asterTown';COAST_MAPS[c.hub].roadPalette=c.index===5?['#a59b81','#c0b598','#807b6c','#d8c9a6']:c.index===6?['#ac805d','#d3b18b','#805e49','#e5c4a1']:['#869d9a','#adc1bd','#607c7b','#cfdbcb'];
 for(const suffix of ['Inn','Forge']){const a=COAST_MAPS[m(c,suffix)];a.region='asterTown';a.indoor=true;a.decorTheme=c.index===6?'greenward':'heights';}
 for(const [suffix,floor] of [['Cave1',1],['Cave2',2],['Beacon',3]]){const a=COAST_MAPS[m(c,suffix)];a.region='asterCave';a.floor=c.index===5?floor:c.index===6?(floor%3)+1:(floor+1)%3+1;a.groundPalette=c.index===5?['#696d79','#87929c','#b8ced1','#344e60']:c.index===6?['#564745','#806854','#c8af83','#343138']:['#33535a','#597c80','#a8c5b7','#253b49'];a.indoor=true;}
}
const remove=(map,fn)=>map.objects=map.objects.filter(o=>!fn(o));
const SIX=COAST_MAPS.solace;
remove(SIX,o=>o.kind==='fountain');SIX.objects.push(R(18,7,5,5,'bellTower'),R(5,11,3,2,'marketCanopy',{variant:'red'}),R(27,13,2,2,'marketCanopy',{variant:'green'}),R(14,4,3,2,'garden'),R(23,26,3,2,'garden'));
SIX.walls[4]=R(40,23,4,10,'water');SIX.roads.push(R(3,11,13,2),R(24,11,14,4));
const SIXROAD=COAST_MAPS.solaceRoad;SIXROAD.walls[4]=R(1,1,5,26,'water');SIXROAD.walls[7]=R(38,2,13,7,'hedge');SIXROAD.objects.push(R(23,7,5,2,'garden'),R(32,27,5,2,'crystals'),R(21,9,3,2,'stoneGate'),R(54,28,3,2,'marketCanopy',{variant:'red'}));SIXROAD.roads.push(R(23,10,19,3));
const SIXREACH=COAST_MAPS.solaceReach;SIXREACH.walls[4]=R(1,1,11,21,'water');SIXREACH.walls[5]=R(23,20,15,13,'water');SIXREACH.objects.push(R(23,8,6,2,'marketCanopy',{variant:'red'}),R(24,10,4,2,'barrel'),R(30,10,3,2,'marketCanopy',{variant:'green'}),R(10,27,3,2,'bench'));
const SIXROOM=COAST_MAPS.solaceBeacon;remove(SIXROOM,o=>o.kind==='glassObelisk');SIXROOM.objects.push(R(4,10,2,2,'globe'),R(28,10,2,2,'globe'),R(11,3,1,1,'globe'),R(22,3,1,1,'globe'));
const SEVEN=COAST_MAPS.dawnwatch;remove(SEVEN,o=>o.kind==='fountain');SEVEN.objects.push(R(19,8,4,4,'observatoryDome'),R(14,11,3,2,'crystals'),R(37,25,2,4,'trees'),R(5,7,1,2,'slate'));SEVEN.walls[4]=R(40,22,4,11,'water');SEVEN.walls[5]=R(1,1,2,13,'water');SEVEN.roads.push(R(12,2,5,2),R(26,26,12,4));
const SEVENROAD=COAST_MAPS.dawnRoad;SEVENROAD.walls[4]=R(1,1,6,23,'water');SEVENROAD.walls[7]=R(39,1,10,9,'water');SEVENROAD.objects.push(R(25,9,4,2,'glassObelisk'),R(14,20,3,3,'stalagmite'),R(55,28,4,3,'crystals'),R(7,31,2,2,'slate'));SEVENROAD.roads.push(R(15,10,16,3),R(37,12,12,3));
const SEVENREACH=COAST_MAPS.dawnReach;SEVENREACH.walls[4]=R(1,1,10,24,'water');SEVENREACH.walls[5]=R(23,19,15,14,'water');SEVENREACH.objects.push(R(23,10,3,2,'crystals'),R(28,10,3,2,'glassObelisk'),R(30,29,3,2,'rock'),R(39,26,2,2,'stalagmite'));
const SEVENROOM=COAST_MAPS.dawnBeacon;remove(SEVENROOM,o=>o.kind==='glassObelisk');SEVENROOM.objects.push(R(4,10,3,3,'crystals'),R(26,10,3,3,'crystals'),R(10,2,2,2,'shelf'),R(23,2,2,2,'shelf'));
for(const key of ['solace','dawn']){
 const g=COAST_MAPS[key+'Cave1'],deep=COAST_MAPS[key+'Cave2'];
 g.walls[7]=key==='solace'?R(22,5,9,5,'water'):R(23,4,7,6,'water');g.objects.push(R(11,6,3,2,key==='solace'?'barrel':'crystals'),R(22,25,3,2,'stalagmite'));
 deep.walls[6]=key==='solace'?R(13,22,5,4,'water'):R(14,21,4,6,'water');deep.objects.push(R(10,16,2,2,key==='solace'?'ore':'glassObelisk'),R(18,5,2,2,'crystals'));
}


// Saltwind waterfront: playable timber quay cut into water footprint, with
// safe access from the strand and genuinely raised chalk cliffs behind it.
const COASTROAD=COAST_MAPS.coastRoad,COASTREACH=COAST_MAPS.coastReach,SALTWIND=COAST_MAPS.saltwind;
COASTROAD.region='asterMountain';COASTREACH.region='asterMountain';SEVENROAD.region='asterMountain';SEVENREACH.region='asterMountain';
COASTREACH.walls.splice(4,1,R(1,1,11,17,'water'),R(1,18,6,6,'water'),R(10,18,2,6,'water'));
remove(COASTREACH,o=>o.kind==='trees'&&o.x===5);
COASTREACH.bridges=[{x:7,y:18,w:3,h:9,axis:'north-south'}];
SALTWIND.walls.splice(4,1,R(39,23,5,4,'water'),R(39,30,5,3,'water'));
SALTWIND.bridges=[{x:38,y:27,w:6,h:3,axis:'east-west'}];
SALTWIND.roads.push(R(34,26,5,4));
const decor=(map,rows)=>{for(const [x,y,w,h,kind,extra={}] of rows){
 const footprint=(r,a,b)=>a>=r.x&&a<r.x+r.w&&b>=r.y&&b<r.y+r.h;let safe=true;
 for(let a=x;a<x+w;a++)for(let b=y;b<y+h;b++){
  if([...map.walls,...map.objects].some(r=>footprint(r,a,b))||[...map.portals,...map.npcs,...map.inspect].some(n=>Math.abs(n.x-a)+Math.abs(n.y-b)<2)||map.npcs.some(n=>n.patrol?.some(([u,v])=>u===a&&v===b))||map.bridges?.some(r=>footprint(r,a,b)))safe=false;
 }if(safe)map.objects.push(R(x,y,w,h,kind,extra));
}};
decor(COASTROAD,[[10,20,3,2,'trees'],[12,12,2,2,'rock'],[16,5,2,2,'crystals'],[22,7,2,2,'flowers'],[29,13,3,2,'trees'],[33,19,2,1,'bench'],[46,10,2,1,'bench'],[50,14,1,1,'lamp'],[58,19,3,2,'trees'],[12,37,3,2,'flowers'],[7,24,2,2,'barrel'],[16,31,1,1,'lamp'],[22,28,2,2,'rock']]);
decor(COASTREACH,[[10,26,2,2,'barrel'],[11,21,1,2,'barrel'],[5,25,2,2,'crystals'],[15,17,2,2,'trees'],[23,11,2,1,'flowers'],[24,13,1,1,'lamp'],[31,13,2,2,'barrel'],[37,8,2,2,'rock'],[39,24,2,2,'trees'],[13,28,2,1,'flowers'],[18,8,2,2,'rock'],[11,28,1,1,'lamp']]);
decor(SALTWIND,[[35,24,2,2,'barrel'],[37,26,1,1,'lamp'],[35,30,2,2,'barrel'],[26,29,2,2,'flowers'],[3,16,2,2,'trees'],[13,14,2,1,'bench'],[14,11,2,2,'flowers'],[27,10,1,1,'lamp'],[7,12,2,1,'flowers'],[15,21,1,1,'lamp'],[24,12,2,2,'garden'],[33,12,2,1,'bench']]);
decor(SIXROAD,[[16,11,3,2,'garden'],[25,11,3,2,'flowers'],[31,13,3,2,'trees'],[37,16,2,1,'bench'],[59,21,3,2,'barrel'],[12,38,2,2,'trees'],[8,24,2,2,'marketCanopy',{variant:'red'}]]);
decor(SIXREACH,[[15,20,2,2,'barrel'],[20,17,2,1,'bench'],[37,8,2,1,'bench'],[11,23,2,2,'flowers'],[34,16,2,2,'marketCanopy',{variant:'green'}],[12,28,1,1,'lamp']]);
decor(SIX,[[13,13,2,2,'garden'],[23,13,2,1,'bench'],[26,10,1,1,'lamp'],[35,22,2,2,'barrel'],[36,24,2,2,'garden'],[6,19,2,1,'bench'],[15,28,3,2,'flowers']]);
decor(SEVENROAD,[[10,21,2,2,'crystals'],[10,26,2,2,'rock'],[25,14,2,2,'flowers'],[30,12,2,2,'crystals'],[36,17,2,1,'bench'],[46,10,2,2,'glassObelisk'],[57,19,2,2,'rock'],[12,37,2,2,'trees']]);
decor(SEVENREACH,[[13,11,2,2,'crystals'],[20,11,2,2,'rock'],[34,14,2,2,'flowers'],[38,9,2,2,'stalagmite'],[40,25,2,2,'crystals'],[11,26,2,2,'rock'],[15,29,2,1,'flowers']]);
decor(SEVEN,[[12,12,2,2,'flowers'],[15,14,1,1,'lamp'],[25,12,2,2,'crystals'],[36,24,2,1,'bench'],[34,29,2,2,'barrel'],[25,29,2,2,'trees'],[6,19,2,1,'bench']]);

