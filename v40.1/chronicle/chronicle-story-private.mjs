// PRIVATE STORY MATERIAL. Never copy into a spoiler-free hosted preview.
import {MAPS} from './world.mjs';
import {R,P,N,I,roadMap,chamber} from './chronicle-maps.mjs';
const maps={
 oldQuarter:roadMap('oldQuarter','Lantern Quarter · Earlier years',30,24,
 [R(2,3,8,6,'house',{variant:'inn',name:'THE LANTERN INN',doorX:6}),R(20,3,8,6,'house',{variant:'archive',name:'CITY ARCHIVE',doorX:24}),R(3,16,7,5,'house',{variant:'bakery',name:'MILO’S BAKERY',doorX:7}),R(12,10,3,3,'fountain'),R(2,10,3,2,'stall',{variant:'red'}),R(23,14,3,2,'stall',{variant:'green'}),R(16,4,2,3,'trees'),R(26,18,3,3,'trees'),R(11,17,2,2,'flowers'),R(19,19,3,2,'garden'),R(11,6,1,1,'lamp'),R(18,13,2,1,'bench')],
 [N('nessaYoung',7,10,'nessa','Nessa'),N('ren',22,11,'keeper','Keeper Ren'),N('willow',10,14,'riverchild','Willow'),N('inkmonger',24,16,'scribe','Marta'),N('student',17,7,'apprentice','Apprentice Vey')],
 [I('notice',12,16,'Apprentice notice'),I('northRegistry',18,2,'Northern registry stone')],
 [P('northGate',17,0,'northGate',12,21,'North gate'),P('room',17,23,'pastRoom',6,1,'Apprentice quarters'),P('archiveDoor',24,9,'pastArchive',7,11,'City Archive')],
 {theme:'town',roads:[R(11,0,8,24,'path'),R(2,9,26,7,'path'),R(20,8,9,4,'path'),R(5,15,4,8,'path')],tone:[1.05,1.04,.94]}),
 pastArchive:{...structuredClone(MAPS.archive),id:'pastArchive',name:'City Archive · Earlier years',short:'Old archive',
 npcs:[N('clerk',11,4,'scribe','Clerk Orin'),N('renInside',8,5,'keeper','Keeper Ren')],
 inspect:[I('ledgerCabinet',6,6,'Northern ledger'),I('shelfCheck',2,5,'Older records shelf'),I('sealedDrawer',12,6,'Sealed desk drawer')],portals:[P('exit',7,12,'oldQuarter',24,10,'Lantern Quarter')]},
 northGate:roadMap('northGate','North gate · The old boundary',24,23,
 [R(2,2,4,4,'trees'),R(17,2,4,4,'trees'),R(3,15,3,4,'trees'),R(18,16,4,4,'trees'),R(4,9,3,1,'bench'),R(8,7,1,1,'lamp'),R(14,7,1,1,'lamp'),R(7,3,2,2,'rock'),R(15,17,2,1,'flowers'),R(10,4,4,2,'house',{variant:'archive',name:'NORTH GATE OFFICE',doorX:12}),R(15,12,1,1,'sign')],
 [N('gatewarden',10,14,'ada','Gatekeeper Tove'),N('rider',16,8,'chronicleCourier','Sorin the courier'),N('waterCarrier',8,16,'lark','Water-carrier Pell')],
 [I('gateSeal',13,6,'Gate registry'),I('weatherStone',15,12,'Weather stone'),I('firstPost',5,11,'Old milepost')],
 [P('north',12,0,'inkwood',12,21,'Inkwood road'),P('back',12,22,'oldQuarter',17,1,'Lantern Quarter')],{tone:[.97,1.05,1.01],chronicleTrail:true,chronicleRiver:false}),
 inkwood:roadMap('inkwood','Inkwood · The northern road',24,23,
 [R(2,3,4,4,'trees'),R(17,2,4,4,'trees'),R(2,11,4,3,'trees'),R(18,12,4,4,'trees'),R(6,4,2,2,'rock'),R(15,4,2,2,'rock'),R(4,17,3,2,'flowers'),R(16,16,2,2,'rock'),R(7,18,1,1,'lamp'),R(15,3,1,1,'sign'),R(3,10,2,1,'bench')],
 [N('roadWorker',7,10,'apprentice','Mender Cora'),N('basketGirl',17,9,'riverchild','Mara')],
 [I('fallenSign',15,3,'Fallen route sign'),I('inkwoodStone',6,4,'Waypoint stone'),I('trellis',3,10,'Broken trellis'),I('sparkBank',16,16,'Wisp-marked stones'),I('bridgeMark',10,7,'Bridge chalk mark')],
 [P('north',12,0,'refuge',12,22,'Northern refuge'),P('back',12,22,'northGate',12,1,'North gate')],{tone:[.94,1.07,.90],chronicleTrail:true,chronicleRiver:true}),
 refuge:roadMap('refuge','North Lantern Refuge · Earlier years',26,24,
 [R(2,3,7,5,'house',{variant:'inn',name:'HEARTH HOUSE',doorX:5}),R(17,2,6,6,'house',{variant:'archive',name:'INFIRMARY',doorX:20}),R(2,16,6,5,'house',{variant:'bakery',name:'NET HOUSE',doorX:5}),R(18,17,5,3,'garden'),R(8,4,2,1,'bench'),R(11,9,3,3,'fountain'),R(3,10,3,2,'stall',{variant:'green'}),R(19,11,4,2,'stall',{variant:'red'}),R(10,18,2,1,'flowers'),R(16,15,1,1,'lamp'),R(7,13,1,1,'sign')],
 [N('hearthKeeper',6,9,'elen','Hearthkeeper Vale'),N('netMender',8,17,'ada','Net-mender Ader'),N('refugeChild',14,14,'riverchild','Pip'),N('elder',17,11,'scribe','Elder Sen'),N('herbalist',21,14,'apprentice','Herbalist Alin')],
 [I('hearthBoard',7,13,'Refuge tally'),I('wellDepth',12,10,'Public well'),I('gardenNote',20,17,'Kitchen garden ledger')],
 [P('north',12,0,'canal',12,22,'Old canal'),P('south',12,23,'inkwood',12,1,'Inkwood road'),P('hallDoor',20,8,'refugeHall',6,11,'Infirmary hall')],
 {theme:'town',roads:[R(8,0,8,24,'path'),R(1,8,24,7,'path'),R(18,7,8,5,'path'),R(4,14,5,9,'path')],tone:[1.02,.99,.87]}),
 refugeHall:chamber('refugeHall','Refuge · Infirmary hall',14,13,
 [R(2,2,2,3,'bed'),R(10,2,2,3,'bed'),R(1,6,2,2,'shelf'),R(6,5,3,2,'table'),R(10,9,2,2,'desk'),R(5,8,4,2,'rug',{passable:true}),R(3,8,1,1,'plant'),R(10,1,2,1,'window')],
 [N('healer',8,4,'nessa','Healer Leen'),N('patient',10,6,'riverchild','Nim')],[I('cotLedger',10,9,'Cot ledger'),I('bowl',6,5,'Medicine table')],[P('exit',6,12,'refuge',20,9,'Refuge square')],{theme:'room',tone:[1.01,.96,.90]}),
 canal:roadMap('canal','Old canal · Floodward path',24,23,
 [R(2,3,4,3,'trees'),R(17,2,4,4,'trees'),R(2,15,3,4,'trees'),R(18,16,3,4,'trees'),R(6,9,2,2,'rock'),R(16,9,2,2,'rock'),R(9,11,1,1,'lamp'),R(14,11,1,1,'lamp'),R(13,4,1,1,'sign'),R(5,12,2,2,'barrel')],
 [N('sluiceTender',9,13,'keeper','Sluice-tender Brin'),N('porter',16,15,'oren','Porter Esme')],
 [I('canalMeasure',13,4,'Canal measure'),I('sluiceLever',6,9,'Abandoned lever'),I('waterLog',16,9,'Waterlogged notation'),I('canalSigil',14,11,'Ward stone')],
 [P('north',12,0,'cistern',11,21,'Under-archive cistern'),P('back',12,22,'refuge',12,1,'North Lantern Refuge')],{tone:[.82,1.01,1.12],chronicleTrail:true,chronicleRiver:true}),
 cistern:chamber('cistern','Under-archive cistern · Lantern chamber',22,22,
 [R(2,2,3,3,'rock'),R(17,2,3,3,'rock'),R(2,8,3,1,'water',{passable:true}),R(17,8,3,1,'water',{passable:true}),R(3,14,3,1,'water',{passable:true}),R(16,14,3,1,'water',{passable:true}),R(8,9,1,1,'lamp'),R(14,9,1,1,'lamp'),R(5,18,2,2,'barrel'),R(15,18,2,1,'bench'),R(8,4,2,2,'desk'),R(12,4,2,2,'globe'),R(10,14,2,2,'rug',{passable:true})],
 [],[I('firstLamp',8,9,'First lantern'),I('secondLamp',14,9,'Second lantern'),I('registerStone',8,4,'Register stone'),I('breach',16,14,'Gleaming breach'),I('cisternValve',12,4,'Cistern valve')],
 [P('north',11,0,'vault',11,17,'Sealed record chamber'),P('back',11,21,'canal',12,1,'Old canal')],{theme:'archive',tone:[.80,.95,1.16]}),
 vault:chamber('vault','The sealed record chamber',22,19,
 [R(2,2,3,4,'shelf'),R(17,2,3,4,'shelf'),R(3,9,2,3,'rock'),R(17,9,2,3,'rock'),R(8,3,6,2,'desk'),R(5,6,1,1,'lamp'),R(16,6,1,1,'lamp'),R(8,14,6,2,'rug',{passable:true}),R(11,8,1,1,'globe')],
 [],[I('wardGlyph',11,8,'Sealed glyph'),I('recordDesk',10,3,'Record desk'),I('westShelf',2,4,'Western record shelf'),I('eastShelf',17,4,'Eastern record shelf')],
 [P('back',11,18,'cistern',11,1,'Lantern chamber')],{theme:'archive',tone:[.90,.90,1.17]}),
};
// Real collision follows the visual trail river; the original projected timber deck remains walkable.
for(const m of Object.values(maps))if(m.chronicleRiver)m.walls.push(R(1,6,7,3,'water'),R(11,6,m.w-12,3,'water'));
maps.firstMeeting={...structuredClone(MAPS.archive),id:'firstMeeting',name:'City Archive · The first meeting',short:'City Archive',npcs:[],inspect:[],portals:[]};
const L=(...a)=>a;
const task=(id,chapter,map,x,y,title,label,hint,type,speaker,pal,lines,extra={})=>({id,chapter,map,x,y,title,label,hint,type,speaker,pal,lines,...extra});
const talk=(id,c,map,x,y,title,label,speaker,pal,lines,extra={})=>task(id,c,map,x,y,title,label,'Follow the marked route; speak with '+speaker+'.','talk',speaker,pal,lines,extra);
const examine=(id,c,map,x,y,title,label,lines,extra={})=>task(id,c,map,x,y,title,label,'Walk to '+label.toLowerCase()+' and investigate.','inspect','Iona','iona',lines,extra);
const puzzle=(id,c,map,x,y,title,label,lines,title2,clue,tokens,answer,success)=>task(id,c,map,x,y,title,label,'Read the clues and solve the mechanism.','puzzle','Iona','iona',lines,{puzzle:{title:title2,clue,tokens:tokens.map(([id,label])=>({id,label})),answer,success}});
const battle=(id,c,map,x,y,title,label,lines,name,hp,power,charge,enemyId='lantern-wisp',art='lantern-wisp',xp=14,victory)=>task(id,c,map,x,y,title,label,'Approach the creature. Ward can answer a gathering surge.','battle','Iona','iona',lines,{enemy:{name,hp,power,charge,enemyId,art,xp},victory});
const choice=(id,c,map,x,y,title,label,speaker,pal,lines,options)=>task(id,c,map,x,y,title,label,'Choose how Iona will answer. Both paths continue the memory.','choice',speaker,pal,lines,{options});
const tasks=[
// I — a young archivist
talk('renApprentice',1,'oldQuarter',22,11,'The oldest instruction','Speak to Keeper Ren','Keeper Ren','keeper',L(
 'You are late, apprentice. But do not apologise to me; apologise to the people whose letters wait on the shelf.',
 'An archivist is not a judge. We make the record legible and keep it whole. One day someone may need a name we wrote this morning.',
 'There is a bundle on the north register. Before you open it, read the public notices. There are rules about who may be written into a city ledger.',
 'If the rule and the truth disagree, do not invent a third thing. Ask why. Come back once you have seen the rule.')),
examine('publicRule',1,'oldQuarter',12,16,'The rule in the square','Read the apprentice notice',L(
 'Public register, Rule Four: every household present before the first winter bell must name its members, purpose and route of arrival.',
 'A margin note, in darker ink: the north bank contains no recognised households. Requests to amend that account require the gatekeeper’s mark.',
 'There is a third line almost scraped away. “The protection of a name cannot depend on the protection of its dwelling.” Someone had written that before the notice was revised.',
 'Iona touches the erased line. It seems a strange rule, but a stranger erasure.')),
talk('martaInk',1,'oldQuarter',24,16,'Supply of lamp ink','Speak to Marta','Marta','scribe',L(
 'Ren sends you, I suppose. Look carefully at these two bottles, apprentice. The city’s official ink dries blue. The old northern ink dries brown.',
 'They made the northern mixture from silt and tree bark when there were no merchants across the gate. It takes longer to set, but it will endure a flood.',
 'A woman bought three bottles this week, even though the registry says nobody lives there. She paid for them with coins wrapped in blue thread.',
 'If you are copying north-bank names, use the brown bottle. Better to preserve what someone made than pretend there was never anything on the page.')),
talk('willowNote',1,'oldQuarter',10,14,'A child at the fountain','Speak to Willow','Willow','riverchild',L(
 'Excuse me, miss. Have you seen a woman with a yellow ribbon? She said she would be here when the fountain rang at midday.',
 'My mother is a nurse in the northern refuge. She said the city scribe needed the names of every household before the flood.',
 'I cannot remember all the names. I know how she writes her own, though. She is called Leth. She draws the L like a little lantern handle.',
 'You can take my folded note if it helps. Please do not throw it away because the letters are crooked.'),{record:{keptWillowNote:true}}),
talk('orinRecord',1,'pastArchive',11,4,'An account with no households','Speak to the clerk','Clerk Orin','scribe',L(
 'The northern refuge? There is no such household in the city index. I am not telling you no one lives there; I am telling you what the account says.',
 'The archive cannot manufacture residence unless a steward signs the corresponding road register. This is the order we received after the last flooding.',
 'We have a box of requests with no matching entry. If you want to help someone, bring us a register that the gatekeeper can verify.',
 'I have copied this same sentence thirty times. I cannot make it warmer by writing it again.')),
puzzle('ledgerOrder',1,'pastArchive',6,6,'Unfasten the old register','Examine the northern ledger',L(
 'The ledger is bound with an old clasp. A little brass panel remembers the order in which the account was closed.',
 'Four marks are visible, each beside a faded sentence. A margin instruction tells an apprentice how to open the clasp without breaking the leather.'),
 'Register clasp','From the margin: “First the road by which they came; second the light by which they travelled; finally the name.” Leave the blank seal untouched.',
 [['road','Road'],['lantern','Lantern'],['name','Name'],['seal','Blank seal']],['road','lantern','name'],
 L('The old clasp yields. Several pages are water-stained, but their sequence is intact.','The north account was not empty. It was closed when a whole bundle of temporary passes expired.')),
talk('renChoice',1,'pastArchive',8,5,'Ren’s permission','Speak to Keeper Ren','Keeper Ren','keeper',L(
 'An empty account is more convenient than a disputed one. That does not make it true.',
 'You have three things: a child’s note, ink that came from the north and an old register. One of them is testimony; none of them alone is proof.',
 'I can give you my apprentice token. It is not a writ from Council. It only means the archive is expecting you back.',
 'Take the northern gate. Do not go into the sealed lower vaults, and do not mistake curiosity for courage. I want a truthful account, not a heroic account.'),{supply:2}),
examine('firstDrawer',1,'pastArchive',12,6,'A promise in pencil','Check the desk drawer',L(
 'At the bottom of the drawer lies a ribbon woven from the same blue thread as Marta’s coins.',
 'I write a promise in pencil, not official ink: I will return the names that belong to the people who carried them.',
 'Iona folds the ribbon around the notebook. It carries no authority, which is why she can make this promise without asking for permission.')),
// II — cross the boundary
examine('northStone',2,'oldQuarter',18,2,'The northward mark','Read the registry stone',L(
 'The roads out of Meridian each have a mark. East is the road of commerce, south the bridge account; north is a plain lantern with an unfinished line beneath it.',
 'The stone is old enough to predate the four-part register. Beneath the moss someone has incised a new little cross: water level, recent.',
 'Iona puts away the map. She does not have a cartographer’s gift, but she can follow the people who have left traces.')),
talk('gateQuestion',2,'northGate',10,14,'Permission to travel north','Speak to Gatekeeper Tove','Gatekeeper Tove','ada',L(
 'Keeper Ren’s token tells me you have reason to be here, but it does not say where you will sleep, apprentice. The old path is dangerous after the flood.',
 'The northern gate used to open on two bells. Now the lower bank has changed, and the official survey has not caught up.',
 'Show me the ledger. Ah. There are no current household names in that part. I can mark your travelling pass, not acknowledge the missing settlements.',
 'If you meet Sorin by the road sign, he can read the weather better than I can. Take enough lamplight to come back.')),
talk('courierPast',2,'northGate',16,8,'The messenger’s route','Speak to Sorin','Sorin the courier','chronicleCourier',L(
 'You are the apprentice with the little blue ribbon. Ren has let you leave the city, has he?',
 'The Moonfeathers know this road before they see it. They feel the change of water beneath stone, not just the direction of wind. They belong to the courier lodge; they are not for sale.',
 'I have delivered letters to that refuge for six years. A clerk once asked how a place could receive post if it had no registry entry. I asked him whether his breakfast ceased to exist before the delivery receipt was signed.',
 'Here, copy these three route marks. A person on foot can follow them, even where the original signs have fallen.')),
puzzle('gateMarks',2,'northGate',13,6,'Decode the northern passage','Examine the gate registry',L(
 'The gatekeeper has unlocked the gate, but the register has a second section. It is a route journal rather than a household ledger.',
 'Sorin’s copied marks match three squares. The earliest mark is the only one shared with every northern pass.'),
 'Route marks','Sorin said: “Find the common lantern first. Cross only where the chalk measures the water. Finish on the tree marked for refuge; ignore the old toll.”',
 [['toll','Toll'],['chalk','Water chalk'],['tree','Refuge tree'],['lantern','Lantern']],['lantern','chalk','tree'],
 L('A route number appears under the three marks. Iona records it beside the child’s note.')),
talk('pellStory',2,'northGate',8,16,'A name outside the gate','Ask Pell about the old road','Water-carrier Pell','lark',L(
 'I carry water through the north gate every third morning. If you go there, the first bridge has a harmless stream on one side, a very deep channel on the other.',
 'My brother built the old milepost. His name still exists in the city account because he has a room here. But his wife never moved south.',
 'When someone tells you the north account is empty, remember that one person can live in one book and love someone missing from it.',
 'There is an old Lantern Ward on the milepost. The creatures have been drawn to it. Use your lamp when you approach.')),
battle('milepostWisp',2,'northGate',5,11,'The milepost wisp','Approach the old milepost',L(
 'A pale shape drifts around the chalk mark. It is not a messenger. Its glow contracts whenever Iona lifts her lantern.',
 'Iona remembers Ren’s lesson: lantern magic can turn a surge aside. A loud strike is not always the useful answer.'),
 'Milepost wisp',25,4,8,'lantern-wisp','lantern-wisp',10,L('The wisp falls into little sparks. Under the post, a stamped north-bound receipt is still dry.','Iona pockets the receipt and writes where she found it.')),
examine('weatherRead',2,'northGate',15,12,'Read the flood line','Check the weather stone',L(
 'The stain above the bottom line is almost a hand higher than the gate register suggests.',
 'The old water measurement explains why a whole row of households needed temporary residence. It gives no names, but it gives a date the archive can check.',
 'If they were moved after the register was closed, the clerk could have been right about the account and very wrong about the people.')),
talk('toveBack',2,'northGate',10,14,'Leave with a witness','Return to Gatekeeper Tove','Gatekeeper Tove','ada',L(
 'You actually checked the water, did you? Most people copy the figure in the gate book without asking whether the book was written before the rain.',
 'I will mark the date on your note. If Council asks, I marked a flood measurement, not a disputed entry.',
 'Find a safe place north of the bridge. If you cannot return by sunset, Sorin knows where to bring a letter.')),
// III — a route that still exists
talk('coraRoute',3,'inkwood',7,10,'The broken waypost','Speak to Mender Cora','Mender Cora','apprentice',L(
 'A fallen sign is worse than no sign, because people follow it quite confidently in the wrong direction.',
 'The northern refuge has a doctor and a hearth, but the older route through the marsh was washed out. A few city maps still point down that path.',
 'I have been repairing the bridge chalk. There is a missing timber under the trellis, and something bright keeps scratching at the waypoint stone.',
 'If you make the old route legible again, the next traveller will not need me to stand in the rain and shout.')),
puzzle('northSign',3,'inkwood',15,3,'Reassemble the fallen sign','Examine the fallen sign',L(
 'Three old sign fragments are tied beneath the pole. Their backs carry parts of the same north-road carving.',
 'The curves form a continuous line only when placed in the original order. The maker’s initials appear at the bottom.'),
 'Waypost carving','The upper panel begins with a lamp. The central panel joins two bridge rails. The maker’s initials sit under the root motif.',
 [['initials','Root & initials'],['rails','Bridge rails'],['lamp','Lamp crown'],['blank','Unmarked board']],['lamp','rails','initials'],
 L('The sign reads North Lantern Refuge. Its old side arrow points back to the city. Iona ties it into the pole.')),
battle('waypointGuard',3,'inkwood',6,4,'Clear the waypoint','Inspect the waypoint stone',L(
 'Flickers lean away from the stone, as if it were drawing them out of the soil. One takes the shape of a tiny glass-winged sentinel.',
 'The old road has begun responding to a current below ground. Iona sees a ward pattern where the chalk has washed away.'),
 'Waystone shade',36,5,10,'road-sentinel','glass-wisp',12,L('The sentinel folds into a thin glimmer. Iona finds a date scratched into the stone, one day before the passes expired.')),
examine('trellisTimber',3,'inkwood',3,10,'The missing timber','Check the broken trellis',L(
 'Cora was right. A fallen redwood branch has lodged against the trellis. It is not rotten, only held fast beneath wet rope.',
 'Iona untangles the rope and draws the branch across the ground. A child’s copper whistle hangs from it.',
 'The repaired branch will be useful to the bridge crew. The whistle can be returned even if its owner’s name is not in the ledger.')),
talk('maraBridge',3,'inkwood',17,9,'A child’s whistle','Speak to Mara','Mara','riverchild',L(
 'You found it! That is my brother’s whistle. He blew it whenever he wanted my mother to know that the bridge was still safe.',
 'We went to the city after the rain, but the gatekeeper asked us which registered household we belonged to. My mother named our village. He did not find it.',
 'We went back north. Nobody disappeared. We were right here the whole time.',
 'The chalk bridge mark is ours. We make it whenever the river is low enough for children to cross.')),
examine('bridgeChalk',3,'inkwood',10,7,'The children’s bridge mark','Read the bridge chalk',L(
 'A broad white line on the stone rail, then two small crosses. The broad mark means the middle plank is sound; the little marks mean someone walked across after testing it.',
 'The bridge is safer than the official maps say. The water is still too deep near the sides, but the timber in the centre holds.',
 'Iona marks the crossing as verified in her notebook. Her route now makes sense without the old survey.')),
battle('bankWatch',3,'inkwood',16,16,'Guard the repaired route','Inspect the wisp-marked stones',L(
 'Another spirit slips between the trees. Its bright centre shutters every time the wind moves through the reeds.',
 'The passage can remain safe for Cora only if the creature is turned away from the bridge. Iona sets the lantern down and readies her staff.'),
 'Inkwood glass moth',44,6,10,'inkwood-wisp','glass-wisp',16,L('The creature’s glow dims. A dark fragment of floodglass remains at the roots.','Iona takes it to study later, but the repaired sign matters more.')),
talk('coraReturn',3,'inkwood',7,10,'A repaired road','Tell Cora the waypost is clear','Mender Cora','apprentice',L(
 'The bridge crew will be grateful for the branch. You have done more practical archive work this morning than half the people with Council seals.',
 'You will find the refuge by the two lanterns at the bend. Tell Vale that the road is readable again.',
 'When you go back, do not just copy our names. Draw the crossing. A name in a book is not much use if nobody can find the person.')),
// IV — refuge
talk('valeIntroduction',4,'refuge',6,9,'The people beyond the register','Speak to Hearthkeeper Vale','Hearthkeeper Vale','elen',L(
 'Welcome to the North Lantern Refuge. There are twenty-one beds and twenty-four people today. We borrow chairs when the waters rise.',
 'If you ask about who lives here, ask each household rather than counting the bedrolls. The number changes with every delivery.',
 'Leth is down in the infirmary. She sends her little girl to the fountain when the river is low. I have not seen the child this morning, but a courier came with this note.',
 'We are not a new town. We are people who stayed here when the city moved its boundary posts. If the ledger forgets us, bring the ledger here.')),
examine('refugeTally',4,'refuge',7,13,'The refuge’s own tally','Read the household board',L(
 'The board carries names on little removable slats. When someone leaves, the slat is turned, not thrown away. Some slats have three notches from three different families.',
 'There is no official city seal. There are dates, repairs, medicine, deliveries and witness marks, which together describe a real community.',
 'Iona counts twenty-four present people, and six who will return when the water falls. She copies them as separate categories so absence does not become erasure.')),
talk('aderNet',4,'refuge',8,17,'The returning household','Speak to Ader','Net-mender Ader','ada',L(
 'I was born south of the river. My work is north. My wife and I split our days between the two banks until the gate book asked us to choose a permanent house.',
 'The book has me on one side, and my wife on neither. The tax clerk said she could apply again after the flood account was final.',
 'If I come back tomorrow, I want the archivist to know there are still two of us. Waiting for a stamp is not the same as ceasing to exist.',
 'I would rather you write I cannot yet prove where someone sleeps than write there is nobody there.')),
talk('pipLetter',4,'refuge',14,14,'A letter without a destination','Speak to Pip','Pip','riverchild',L(
 'Can you post a letter if you do not know a house number? My brother left for the city before the spring rains. I wrote “the room with the lantern”, but the courier gave it back.',
 'He visits the fountain because that is where I used to wait. If you ask the baker, he knows which steps he sits on.',
 'I drew a picture of the bridge. It has four blue lines because it is always raining where I draw it.',
 'Don’t tell him I missed him. Tell him he still owes me my wooden boat.')),
talk('alinsHerbs',4,'refuge',21,14,'Supplies for the infirmary','Ask Alin about medicine','Herbalist Alin','apprentice',L(
 'We use riverleaf, cut at dawn, to soothe the cough that comes after the water rises. The southern merchants call it a weed.',
 'Inside the infirmary there is a cot ledger, not a residence book. Each name is written there because someone needed help.',
 'If you carry our story to the city, remember that medicine is not an argument. Children should not wait for the archive to finish its counting.',
 'Please take two tonics for the road. Do not be proud about using them.'),{supply:2}),
talk('leenInfirmary',4,'refugeHall',8,4,'The infirmary witness','Speak to Healer Leen','Healer Leen','nessa',L(
 'You are looking for Leth? She is helping settle a family beside the canal. She will be back when the water stops rising.',
 'Her daughter’s note? Good. Leth asked the courier to bring her south for a day so she could see the fountain again.',
 'This is not a secret village. The archive knows us when it needs supplies, and forgets us when we need help.',
 'If you look at the cot ledger, do not copy the illnesses. Those belong to the patient, not the public register. I can give you confirmation of residence without giving you their private life.')),
examine('cotWitness',4,'refugeHall',10,9,'Separate care from identity','Examine the cot ledger',L(
 'The names are written beside dates when blankets or broth were given. The illnesses are marked in a separate cipher. Leen keeps that key.',
 'Iona records only the agreed witness information: name, date, the household that confirmed residence. Nothing about pain or weakness belongs in the public account.',
 'A careful record can be both useful and kind. She had not known that was a choice she could make.')),
talk('patientNim',4,'refugeHall',10,6,'What a name means','Speak to Nim','Nim','riverchild',L(
 'Are you writing in the big book? My uncle says if they write us in a book we will have to leave.',
 'I only want my own bed. I do not want the people in the city to tell me the place where I was born is not mine.',
 'Maybe you can write that I live here with my father and that he makes the good soup. The soup is important.',
 'When I have a house, I will put the names of everybody who helped build it over the door. Then I will not forget them when it rains.')),
talk('elderSen',4,'refuge',17,11,'The refuge’s missing copy','Speak to Elder Sen','Elder Sen','scribe',L(
 'The refuge once had a duplicate copy of the north account. After the flood, someone took it through the canal to store it in the dry chamber beneath the archive.',
 'The official register was closed before the next copy could be returned. We have wanted to retrieve it for years. Nobody wants to open the old water gate without a lantern ward.',
 'Tove’s flood date is enough to prove a discrepancy, but you need the old record, and we need a copy that will not go missing again.',
 'Brin tends the canal. Tell him the refuge asked you to look, and tell him we will not blame him for the water.')),
// V — floodward infrastructure
talk('brinCanal',5,'canal',9,13,'The canal’s old account','Speak to Sluice-tender Brin','Sluice-tender Brin','keeper',L(
 'The canal is not a river. It takes water from the north bank when the old channels are full. The city used to send a scribe to note the depth twice a day.',
 'On the day the household register expired, the depth was already above the highest brass mark. Nobody could carry paper down that path without getting it wet.',
 'There is a dry chamber beyond the cistern. I can show you the route, not guarantee the old fittings.',
 'The lantern wards have started opening and closing in the water. Let them settle before you try a valve.')),
puzzle('canalValve',5,'canal',6,9,'Release the pressure from the old lever','Check the abandoned lever',L(
 'Brin’s lever has three interlocked notches. The gauge is not measuring depth; it is measuring which side of the chamber bears the greater pressure.',
 'The north channel is higher. The bypass is empty. The stone gate must not move until the pressure is shared.'),
 'Canal lever sequence','First open the dry bypass; second admit water until both channels agree; only then release the stone gate.',
 [['gate','Stone gate'],['drain','Dry bypass'],['share','Equalise'],['close','Lock bypass']],['drain','share','gate'],
 L('The lever clicks softly. A small amount of water runs into the empty bypass. The old gate settles without shaking.')),
battle('canalShade',5,'canal',14,11,'The ward at the sluice','Approach the ward stone',L(
 'A glass shape rises from the moving water as the old gate comes awake. It is not angry; it behaves like a door that will not recognise a new key.',
 'Iona lifts the lantern and watches which part of the shape brightens before it strikes. The ward is older than the road signs.'),
 'Sluice lantern keeper',55,7,13,'sluice-keeper','glass-keeper',20,L('The keeper yields. Its reflection is briefly a row of three lanterns. Iona recognises an instruction she may need below.')),
examine('waterNotation',5,'canal',16,9,'A date washed from paper','Examine the waterlogged notation',L(
 'The page pinned to the stone is almost unreadable. The numbers have washed away, leaving the lower edge of a wax seal intact.',
 'The top line names the north households; the second line states the page was carried to the dry chamber pending a new account. The seal shows the night after the flood.',
 'Iona wraps the paper in wax cloth. It corroborates the household tally without saying anything the people did not agree to share.')),
talk('porterReturn',5,'canal',16,15,'A witness to the missing register','Speak to Porter Esme','Porter Esme','oren',L(
 'I carried that bundle when the footbridge still existed. It was wrapped in oilskin. The Council officer told me not to open it until the new boundary book was ready.',
 'I came back twice. Each time the archive gate said the new book was not open to amendments.',
 'One can obey an instruction for so long that they forget to ask who it was meant to help. The old bundle is still in the dry chamber, unless someone moved it without telling me.',
 'Tell my name to the archivist. I will say the same thing if he asks me directly.')),
battle('measureSpirit',5,'canal',13,4,'Quiet the flooded measure','Approach the canal measure',L(
 'The little brass gauge has a lantern spirit trapped inside the casing. It lunges at the moving pointer rather than at Iona.',
 'The old canal must remain stable. Iona tries to interrupt its surging light without breaking the measure.'),
 'Measure-bound shade',61,7,15,'canal-shade','glass-keeper',22,L('The spirit disperses. The gauge settles on a clear line. The northern passage remains open.')),
talk('brinPermission',5,'canal',9,13,'Prepare for the cistern','Return to Brin','Sluice-tender Brin','keeper',L(
 'You read the bypass correctly. Good. The dry chamber is through a second passage. There are two lamps and a valve in the cistern, and both lamps need to be accounted for.',
 'I remember the instruction from childhood: the lamp by the door is a witness, the lamp by the valve is a guard. Nothing makes sense if one lamp is mistaken for the other.',
 'If the old guardian wakes, do not chase it into the water. Wait for the glowing charge and ward it down.',
 'Take these supplies. I will tend the channel while you are below.'),{supply:3}),
examine('canalLast',5,'canal',14,11,'A measured crossing','Inspect the ward stone again',L(
 'The water is quieter. The pale marks along the rail now read as an instruction rather than a warning.',
 'Iona records the current depth, the verified seal and Brin’s witness in separate rows. She does not need to embellish the event.',
 'The underground passage is directly north. She tightens the ribbon around her notebook.')),
// VI — the lower gates
puzzle('firstLampGate',6,'cistern',8,9,'The witness lamp','Examine the first lantern',L(
 'The lamp beside the entrance is cold. It has four marked sides but only three are part of the chamber sequence.',
 'Iona compares the symbols to Brin’s instruction and the reflection of the keeper above.'),
 'Lantern ward · Witness','The witness begins with an open eye. It records the two channels, then finishes with a single lamp. A closed eye cannot bear witness.',
 [['closed','Closed eye'],['two','Twin channels'],['lamp','Single lamp'],['open','Open eye']],['open','two','lamp'],
 L('The witness lamp glows. A faint line leads from it toward the second lantern.')),
battle('cisternMite',6,'cistern',16,14,'The creature in the breach','Inspect the gleaming breach',L(
 'A silver creature scrapes along the stone lip. The first lantern has interrupted its sleep, and the narrow wall is no place to draw a wide swing.',
 'Iona takes a step toward the dry tiles and waits for its charge.'),
 'Cistern glass mite',67,8,16,'cistern-mite','glass-mite',25,L('The mite’s casing cracks into harmless glass. The exposed surface beneath it bears a second ward mark.')),
puzzle('guardLampGate',6,'cistern',14,9,'The guardian lamp','Examine the second lantern',L(
 'The second lantern has three rings. The outer ring is marked with the rising channel; the inner ring with the safe crossing.',
 'A witness records what happened. A guard keeps the passage safe while it is recorded. That is the difference between the two lamps.'),
 'Lantern ward · Guard','Set the barrier first, route the water into the lower channel, and light the guarded passage last. Do not start with the light.',
 [['barrier','Barrier'],['light','Passage light'],['water','Lower channel'],['witness','Witness']],['barrier','water','light'],
 L('The second lantern burns bright. Both lights now point to the register stone.')),
examine('stoneRead',6,'cistern',8,4,'What the stone remembers','Examine the register stone',L(
 'A name carved in stone endures longer than a name written in ink. Yet the old cistern has no names on its walls, only roles: those who came, those who kept the lamp, those who recorded.',
 'Iona realises that the ward is not a lock built to keep a single person out. It was made to prevent a record from being moved without both witnesses.',
 'The two lamps are already lit. She must set the valve into a dry position and leave both witnesses alive.')),
battle('registerGuardian',6,'cistern',12,4,'The lantern beneath the register','Challenge the register guardian',L(
 'A guardian rises from the brass valve, taller than the creatures above. Its lantern twists inward before every heavy strike.',
 'Iona can see the same ward ring in its chest and the chamber’s lamps. A burst of resonance can interrupt the surge if she times it well.'),
 'Register guardian',82,9,18,'register-guardian','glass-keeper',30,L('The guardian lowers its lantern. A sound like a distant bell rings through the chamber, but the old stones do not move.')),
puzzle('cisternDry',6,'cistern',12,4,'Open the dry chamber','Set the cistern valve',L(
 'The valve has five symbols. The two lamps glow above the three unlit channels, which makes the arrangement easier to read.',
 'Brin asked her to open the dry passage, not drain the whole cistern. The refuge depends on that water.'),
 'Cistern balance','Keep the two lit lamps. Close the north overflow, open the dry chamber conduit, then release the chamber latch. Never drain the refuge.',
 [['drain','Drain refuge'],['latch','Dry latch'],['conduit','Dry conduit'],['overflow','North overflow'],['lamp','Lamp switch']],['overflow','conduit','latch'],
 L('The stone doorway opens, leaving the two lanterns untouched. The route north is dry.')),
examine('vaultThreshold',6,'cistern',11,2,'The dry chamber threshold','Inspect the open threshold',L(
 'The floor beyond the doorway is covered in a dust so fine it must have remained dry for a very long time.',
 'Iona leaves the wet cloth beside the lanterns. A record that survived the flood deserves clean hands when she opens it.',
 'She can still go back. No one asked her to carry a danger home in the shape of a victory. But the route is stable, and she is ready.')),
// VII — recovered testimony and decision
battle('sealedGlyphGuardian',7,'vault',11,8,'The keeper of the sealed glyph','Approach the sealed glyph',L(
 'The dry chamber has its own guardian, formed from lines of warm light around a small lantern. It watches Iona as though no one has stood here for years.',
 'Its charge is slower than the cistern keeper’s, but much stronger. Iona can see the dangerous ring closing around its centre.'),
 'Dry-chamber sentinel',96,10,20,'dry-sentinel','glass-keeper',37,L('The sentinel steps aside and fades. Its final light moves across the northern desk as if releasing an old permission.')),
examine('westRecord',7,'vault',2,4,'The first copy','Search the western record shelf',L(
 'A wooden box sits beneath older tax books. Its label says “Temporary household pass: Northern copy.” It contains the missing duplicate register.',
 'The first page is dated before the flood. A second page was added after people moved north for safety. The office receipt shows that the book was to be carried back when the new account reopened.',
 'The names are not a puzzle. They are written plainly. Iona feels a quiet anger that so much travel was necessary merely to read them.',
 'One final entry is different. A woman carried children through the floodward channel and went back for the last family. The keeper never learned her name.',
 'There is a little drawing of her lantern beside the empty line. Iona will preserve the account exactly, rather than guess a name for the woman.')),
examine('eastRecord',7,'vault',17,4,'The movement of a household','Search the eastern record shelf',L(
 'The east shelf holds the change-of-residence register for the flood weeks. A line beside each household describes a move, not an erasure.',
 'Someone wrote “temporarily north” and “return pending repairs” in careful dip-pen script. The following clerk copied only permanent households into the new city list.',
 'Neither book is false when read alone. The error was the assumption that the narrower book replaced the larger one.',
 'Iona must take both registers. If she takes only the page supporting the refuge, someone could legitimately say she omitted the rest.')),
puzzle('deskIndex',7,'vault',10,3,'Restore the household index','Open the record desk',L(
 'Two boxes of loose pages have become interleaved. The sealed desk has separate places for the original pass, movement record and new boundary account.',
 'Iona knows enough now to put each piece where it belongs without altering its content.'),
 'Household index','Use the oldest household pass, then the flood movement record, then the new city account. End with any later witness testimony. Keep the blank future page separate.',
 [['city','New city account'],['testimony','Witness testimony'],['pass','Old household pass'],['move','Flood movement'],['blank','Blank future page']],['pass','move','city','testimony'],
 L('The desk opens. The register pages lie in chronological order. Iona makes two complete copies of the account, not a new abridgement.')),
choice('unwrittenVow',7,'vault',10,3,'What can be returned','Decide how to present the account','Iona','iona',L(
 'The duplicate record contains private remarks from a healer, small notes written by children, and names of adults who no longer live at the refuge.',
 'The city needs evidence of residence, not everyone’s secrets. Ren said a record must remain whole; Leen said care should not become something a stranger can read without consent.',
 'Iona makes a choice about how to bring this account into public view. She can submit a complete, sealed copy with the private notes protected; or ask Ren to prepare witness extracts while preserving the complete original in the archive.',
 'She cannot control whether the Council will listen. She can control whether the people feel safe enough to speak.'),
 [{id:'sealed',label:'Submit a sealed complete record with protected notes',response:L('Iona ties the full register into wax cloth, with a second sealed envelope for the private details. The public index will still show every name and the evidence behind it.','No one will have to surrender their illness or grief to prove that they live somewhere.')},{id:'witness',label:'Preserve the full original; present consented witness extracts',response:L('Iona marks the original as a protected document and prepares public witness extracts that each household can check.','The complete record remains available for a legitimate review, but no stranger will read private notes merely because the gate book was wrong.')}]),
examine('vaultLastLight',7,'vault',5,6,'A lantern for the return','Inspect the chamber lantern',L(
 'The guardian’s lantern is dim, but it still burns. It was not meant to keep the people of the refuge out; it was meant to keep their records dry.',
 'Iona leaves a little brown ink on the keeper’s ledge. Not as payment, but as thanks for the oldest witness in the chamber.',
 'She copies the route back to the archive and places the duplicate register in the driest bag. She will carry it north to the refuge before she carries it south to the city.')),
examine('cisternLeave',7,'cistern',11,3,'Close the chamber safely','Inspect the lantern chamber',L(
 'Both ward lamps are still lit. The valve is balanced. Iona can return without flooding the passage or turning the lanterns off.',
 'She marks the open chamber in the route notebook. Later travellers may need it. There is no reason to make them solve the same mistake again.')),
talk('brinBack',7,'canal',9,13,'Brin’s final witness','Return to the canal tender','Sluice-tender Brin','keeper',L(
 'You found the old record. I can see it in the way you are holding your bag.',
 'I will sign beside the water measure. I do not remember every name in the refuge, but I remember the day they moved through the floodward channel.',
 'Take the duplicate to Vale before the gate. Let people see their own names before they are asked to defend them in the city.',
 'And leave the canal mark as you found it. The northern road is safer today because you opened the right passage, not every passage.')),
// VIII — names have witnesses
talk('valeRecord',8,'refuge',6,9,'Bring the record to its people','Show the register to Vale','Hearthkeeper Vale','elen',L(
 'That is our old book. Look, here is the net house and here is the hearth. The first three pages have been sewn back into the spine.',
 'People are gathering outside, not because a clerk declared us a town, but because we know those names. If a name has moved or died, a household can tell you in their own words.',
 'Do not let the original go away again without a copy left here. We do not want to claim a person who has moved; we want the record to show where they went.',
 'Bring the consented changes to the archive. We will keep this copy dry and ask Sorin to carry future updates.')),
puzzle('refugeWitnessOrder',8,'refuge',7,13,'Sort the refuge updates','Review the household board',L(
 'Vale and three households have given consent to record recent changes. Iona must write in the order of events rather than grouping people by the old city boundary.',
 'A family moved after the spring flood. A child was born in the refuge. One older resident returned south once repairs ended.'),
 'Household testimony','The family moved first, during spring flood. Their child was born during the summer. Last, the elder returned south after repairs.',
 [['child','Summer birth'],['moved','Spring move'],['elder','Autumn return'],['unknown','Unverified rumour']],['moved','child','elder'],
 L('The board updates. The earlier names remain legible beside the new dates. There is no need to erase their former homes.')),
talk('lethMeet',8,'refugeHall',8,4,'Willow’s mother','Speak to Leen about Leth','Healer Leen','nessa',L(
 'Leth returned from the canal a little while ago. Her daughter’s note reached her, and she has sent word to the fountain.',
 'She says that yellow ribbon on the note is a sign she will be home before the rain. She uses the same mark in the ledger.',
 'I will sign the residence witness you showed me. You respected the cot ledger, and the notes about patients are still inside the sealed envelope.',
 'I think you will be a good archivist, Iona. Not because you can win an argument, but because you remembered who would have to live with the result.')),
talk('senCopy',8,'refuge',17,11,'Leave a copy with the refuge','Speak to Elder Sen','Elder Sen','scribe',L(
 'We have a full ink copy again. This is ours to check and ours to amend with a witness. We will not keep it locked away from the household it describes.',
 'You are taking the other copy to the archive. It is good to have two places that hold the same record. A mistake in one book need not become the truth everywhere.',
 'Do you see that little mark beside the hearth? It is a lantern with an unfinished line. We leave the line unfinished for the next name.',
 'If one day you find a name that someone has deliberately removed, remember this. A record is a promise to allow the next witness to speak.')),
talk('coraSafeReturn',8,'inkwood',7,10,'Back along the readable road','Speak to Mender Cora','Mender Cora','apprentice',L(
 'The sign still stands. I sent two travellers across the bridge without having to guide them myself.',
 'Did the archive send you to fix our road? No? Well, tell them a record can include the work people do, even if there is no Council contract.',
 'The next letter is already marked for the North Lantern Refuge. Sorin will know which route to take.')),
talk('sorinReturn',8,'northGate',16,8,'A courier’s copy','Speak to Sorin','Sorin the courier','chronicleCourier',L(
 'A sealed register? I can carry it to Ren, but you may wish to take it yourself. A letter gets read differently when a witness carries it in person.',
 'The refuge has written its own delivery route in the copy. I will add the change to my courier journal.',
 'Keep the apprentice ribbon. There may be a day when you are the person sending a letter down this road.',
 'If it comes to that, ask the courier to find the person, not the household number. People move. Letters can follow them.')),
talk('toveRecord',8,'northGate',10,14,'A gatekeeper’s amendment','Speak to Gatekeeper Tove','Gatekeeper Tove','ada',L(
 'The refuge households have signed their account. I am able to append the travel evidence to the gate register.',
 'It does not mean the city has declared their dispute resolved. But a person who asks for the northern account tomorrow will no longer be told that there is nothing to see.',
 'Your apprentice token has survived the whole route. Ren will be pleased to get it back, even if he pretends you were late.')),
talk('willowReunited',8,'oldQuarter',10,14,'A letter returned to the square','Speak to Willow','Willow','riverchild',L(
 'She came back! She came to the fountain yesterday when Sorin brought the next letter. She said the route was dry again.',
 'Did you see our home? There is a big lamp by the hearth, and the little board has a mark for everybody. I have my own mark.',
 'I think I will go north with my mother again when the next cart leaves. Thank you for keeping my crooked note.',
 'I will make the L a little straighter next time. But she said you would know whose name it was anyway.')),
talk('orinCorrected',8,'pastArchive',11,4,'The clerk reads the evidence','Speak to Clerk Orin','Clerk Orin','scribe',L(
 'There are twenty-four current persons, six temporary absences, three confirmed changes, and a dated passage account. The older register is complete.',
 'I can append an unresolved-origin note to the new account. It can point to the refuge’s consented witness copy and the older register rather than claim the persons never existed.',
 'The Council will have to decide a boundary. I do not have to wait for its decision before preserving the correct account.',
 'I am glad you asked why, Iona. It is a good question to keep asking, even when it is inconvenient.')),
talk('renReturn',8,'pastArchive',8,5,'The promise is not a seal','Speak to Keeper Ren','Keeper Ren','keeper',L(
 'You brought back the people as witnesses, not subjects of an argument. Your account has room for uncertainty, and it does not confuse uncertainty with absence.',
 'A perfect register is not possible. A truthful register admits where the next writer must look.',
 'There will be days in the archive when it would be easier to agree with the last clerk than to cross the town and ask a second person. Remember this road when that happens.',
 'You made a promise in pencil, did you not? Leave it there. Let it remind you that before any official seal, you had already chosen what you would protect.',
 'As for the woman with the lantern: keep that line open. Ask the refuge to send word if a witness ever learns her name. We owe her the truth, not a beautiful invention.',
 'And remember what the two ward lamps taught you. First listen for the danger; then shape the light to shelter what is vulnerable. A ward is a promise you can practise.')),
examine('ribbonKeepsake',8,'pastArchive',6,6,'The unwritten vow','Tie the blue ribbon to the ledger',L(
 'The northern copy rests on the shelf beside the current register. Its blue ribbon is visible even before the ledger is opened.',
 'Iona writes to Willow through Sorin: if a witness remembers the lantern woman, please let me know. I promise her name will have its own place in this book.',
 'She leaves the line open, and the promise unfinished. All she can do now is keep the record safe until an honest witness comes forward.',
 'The image blurs: another year, more pages, other apprentices, familiar footsteps outside the archive. Iona grows older and still keeps the ribbon.',
 'She does not know what the ninth bell will mean. She only knows the look of a name that has been removed by someone who should have preserved it.',
 'A familiar cartographer’s footsteps sound beyond the archive door. This time, the woman behind the desk is Iona the archivist.')),
];
// Found gear belongs only to Iona’s isolated memory bag. Equip through the native role/level gate.
for(const [id,gear] of [['renChoice','Archivist charm'],['bankWatch','Wispglass talisman'],['brinPermission','Quartz lantern staff']]){const t=tasks.find(a=>a.id===id);if(t)t.gear=gear;}
export const story={maps,tasks,
 canonMeeting:L(
 'Cael Venn. I was hoping you would come.',
 'Look at the ledger: a torn page. Every name on it vanished at the ninth toll. No one remembers the people except those who were close enough to the bell.',
 'Your sister was here last night. She left a message: “Follow the bell slate. Trust the map you have not drawn.”',
 'The city’s eight seals keep the river beneath the streets. I’ll travel with you.',
 'The memory of the northern road returns as Iona takes down the passage slip. The cartographer has not yet drawn the map. A name can still have a witness.'
 ),
 reflection:L(
 'Cael, that is the promise I meant when I asked you to come home. The woman who carried a lantern through the flood was still unnamed in that book.',
 'For years I told myself keeping her account safe was enough. Then, not long before I left you, Sorin brought me a letter from Willow. She had found a living witness who remembered the lantern woman: Merren, a net-mender.',
 'After what we have seen together, I could not put that letter away and wait for someone else to write her name. I returned here, checked Willow’s testimony with the archive clerk, and entered Merren’s name beside her lantern.',
 'I sent a copy north, so the refuge can keep her story too. Then I sent for you. It is a little thing, perhaps, but for the first time in years that promise is no longer waiting on a blank line.',
 'Those old ward lamps taught me to listen before I raise a shield. I have carried that lesson into every ward I cast since: guard the person first, not the barrier itself.',
 'You have never asked me to tell you more than I wished to. Now you know why I stayed in the archive, why I could not walk past that torn page, and why I travelled with you.',
 'I cannot spare everyone from being forgotten. But today, someone we nearly lost has her name back. That is why I needed to come home, and why I can leave again.'
 ),
 reflectionCael:L(
 'I have read your story now, Iona. I wish I could have helped you carry that promise all those years.',
 'You kept a place for a woman nobody could name. When I walked into this room with a map I could not explain and a sister no one remembered, you did the same for me.',
 'Thank you for letting me know you better. You do not have to carry the old road alone anymore.'
 ),
 reflectionIona:L(
 'Thank you, Cael. I had thought that closing the book meant leaving those people behind. Now I know I can keep what they taught me without carrying the unfinished promise every day.',
 'Merren has her name. The book can rest here. And I can walk out of this room without looking over my shoulder.',
 'A new page, then. Come. Taran will be waiting. We still have a road to walk.'
 )};
export default story;
