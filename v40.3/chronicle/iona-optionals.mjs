const line=(id,unlock,title,steps)=>({id,unlock,title,steps:steps.map((s,i)=>({id:id+'-'+i,map:s[0],x:s[1],y:s[2],title:s[3],label:s[3],speaker:s[4],pal:s[5],lines:s.slice(6)}))});
export const ionaOptionals=[
 line('marta-ink',3,'The spare bottle',[
 ['oldQuarter',24,16,'Speak with Marta','Marta','scribe','A customer set down a bottle of ink and never came back. The shop is closing, and I cannot decide whether to keep charging her account. Would you help find out which shelf her order was placed on?'],
 ['pastArchive',2,5,'Inspect the older records shelf','Iona','iona','The bottle is recorded as a donation to apprentices. That makes the whole order make sense: she had paid for someone who would not know her name. I copy the receipt rather than moving it.'],
 ['oldQuarter',24,16,'Return the receipt to Marta','Marta','scribe','So it was meant for someone else. I can leave it on the apprentice shelf, then, and stop waiting for a customer who has already finished her kindness. Thank you for checking first.']]),
 line('gate-water',11,'The water carrier’s promise',[
 ['northGate',8,16,'Talk with Pell','Pell','lark','My wife asked me to leave water near the north gate while the weather stays dry. The old milepost was repaired and I cannot find the place where we used to leave the jar.'],
 ['northGate',5,11,'Find the milepost hollow','Iona','iona','The hollow survives behind the foundation. Someone has cleared the leaves from it. Keeping a promise does not require keeping the exact old stone, provided the people who rely on it can find the new place.'],
 ['northGate',8,16,'Show Pell the sheltered nook','Pell','lark','I was afraid that moving the jar meant breaking my promise. I see now that the promise was about the thirsty, not the stone. I will leave a mark on the new post.']]),
 line('cora-lantern',17,'A light for the road menders',[
 ['inkwood',7,10,'Speak with Cora','Cora','apprentice','The lamp that guides the workers to the bridge goes dark when the wind turns. The flame is good, but the hook has worn smooth. Would you check the old trellis?'],
 ['inkwood',3,10,'Check the old trellis hook','Iona','iona','The hook has a narrow slot behind the broken trellis. It is strong enough to hold the little lantern without moving it into the path. I leave a chalk note so the menders know where I found it.'],
 ['inkwood',7,10,'Explain the safer lantern mount','Cora','apprentice','That will do. The workers can find the bridge before dawn now. A lantern is a small thing until you have walked the road with one in bad weather.']]),
 line('alin-garden',29,'The kitchen garden’s second harvest',[
 ['refuge',21,14,'Ask Alin about the garden','Alin','apprentice','Some of the herbs have been growing too close to the wall. The patients need more than one harvest; I think someone kept an older ledger of where the light falls.'],
 ['refuge',20,17,'Read the garden ledger','Iona','iona','The old planting diagram shows the shade of a tree that has since been cut down. The brighter patch was once reserved for the herbs that needed shade. We can change the plan without changing the medicine.'],
 ['refuge',21,14,'Bring Alin the revised planting order','Alin','apprentice','We can move the beds after supper. Patients coming next month will not see that anything changed, and that is all right. They will have the medicine when they need it.']]),
 line('brin-board',40,'The floodward warning',[
 ['canal',9,13,'Speak with Brin','Brin','keeper','People see a water mark on the wall and think it is a promise that the water cannot rise higher. I want to change the sign, but nobody has agreed where the mark ought to be.'],
 ['canal',13,4,'Inspect the old weather sign','Iona','iona','The mark has a notch for a second reading. The date beside it has faded. The sign should say what was measured rather than promising what cannot happen. I write the wording on a spare piece of paper.'],
 ['canal',9,13,'Give Brin the warning wording','Brin','keeper','A warning with a reason. I like that. The next keeper can correct it when the water changes, and nobody has to pretend a measurement made today will be true forever.']])
];
export const ionaRemaining=flash=>ionaOptionals.filter(q=>(flash?.optional?.[q.id]||0)<q.steps.length).length;
export function validateIonaOptionals(f){return (!f.optional||Object.entries(f.optional).every(([id,n])=>ionaOptionals.some(q=>q.id===id&&Number.isInteger(n)&&n>=0&&n<=q.steps.length&&f.stage>=q.unlock)))&&(f.mainSeen===undefined||typeof f.mainSeen==='boolean');}
