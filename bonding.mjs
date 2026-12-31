// Optional named relationship quests, no repeating gift or battle-grind counters.
// Each completed lesson unlocks a distinct two-person technique with real team charge.
const NAMES={cael:'Cael Venn',iona:'Iona',taran:'Taran'};
const rows=[
 {id:'bond-lantern',name:'Lantern Cut',pair:['cael','iona'],chapter:5,camp:{map:'coastRoad',x:37,y:12},field:{map:'coastReach',x:29,y:11,kind:'chartDesk',label:'Paired survey marks'},title:'Two readings of the coast',kind:'damage',description:'Focused strike using both partners’ Attack; interrupts a charging target. Single foe.',leader:'iona',start:['When I shine the lantern across a cut in the rocks, the shadows tell a different story from the ink on your map.','There are two old survey marks on Windward Strand. Let us compare them together, then return to this fire. We can practise a joint move: it costs all 100 team charge and takes a full turn.'],lesson:['Your map shows the line at low tide; the lantern picks out the line carved beneath today’s water. Neither reading is enough on its own.','Cael, I can light the opening just as you move. Let us keep the timing precise.'],finish:['I will wait for your signal, and you will wait for mine. That is not the same as following an order. Lantern Cut is ours to use when we both stand.'],answer:'Two readings, one decision. I trust your light.'},
 {id:'bond-guard',name:'Ferryman’s Brace',pair:['cael','taran'],chapter:6,camp:{map:'solaceRoad',x:15,y:22},field:{map:'solaceReach',x:18,y:27,kind:'barrel',label:'Tide-line practice reel'},title:'Hold the line together',kind:'guard',description:'Focused lower-damage strike plus temporary guard on the acting partner against the next enemy reply.',leader:'taran',start:['A loaded rope is not held by strength alone. You must lean together or both get pulled off the quay.','At Eastwater Quays there is a weathered practice reel. Help me set it steady, then we can return here and work out a safe joint defence.'],lesson:['That is it: you give just enough slack while I take the tension. Old boat crews learnt that without a word.','When we face something stronger than us, strike while I brace. I will do the same when it is your turn.'],finish:['I have spent years telling passengers to stand back. This time I am asking you to stand alongside me. Ferryman’s Brace belongs to the two of us.'],answer:'I will hold the line with you.'},
 {id:'bond-restorative',name:'Harbour Shelter',pair:['iona','taran'],chapter:7,camp:{map:'dawnRoad',x:51,y:8},field:{map:'dawnReach',x:40,y:17,kind:'campBedroll',label:'Emergency wrap kit'},title:'Keep a lantern lit',kind:'heal',description:'Restore both conscious partners’ HP (up to 12 each), then guard the acting partner against the next enemy reply. No revival.',leader:'iona',start:['Taran keeps the watch even when he is worn out. I have been too quick to assume he will always say if he needs help.','Beside the Absent Quay is an old emergency wrap kit. Let us look at how the shorekeepers cared for one another, then meet back at the fire.'],lesson:['The wraps were cut in pairs, with a lantern ring stitched into the cloth. One person can hold the light while the other binds a wound.','Taran, let us practise both roles. Neither of us needs to carry the watch alone.'],finish:['I have learnt something about asking for help: it is part of keeping the watch, not stepping away from it. We can use Harbour Shelter when we both still stand.'],answer:'Iona, I will keep your lantern lit. You can count on me.'}
];
export const BONDS=Object.freeze(rows.map(x=>Object.freeze({...x,pair:Object.freeze(x.pair),camp:Object.freeze(x.camp),field:Object.freeze(x.field),cost:100})));
const byId=Object.fromEntries(BONDS.map(b=>[b.id,b])),own=(obj,k)=>Object.hasOwn(obj,k),ids=Object.keys(byId),cl=(n,a,b)=>Math.max(a,Math.min(b,n));
const safe=n=>Number.isInteger(n)&&n>=0&&n<=3;
const state=s=>s.bonds??={version:1,progress:{}};
export const bondProgress=(s,id)=>safe(s?.bonds?.progress?.[id])?s.bonds.progress[id]:0;
export const bondUnlocked=(s,id)=>own(byId,id)&&bondProgress(s,id)===3;
const chapterGate=(s,b)=>s?.story?.['chapter'+(b.chapter-1)]?.complete===true;
const gate=(s,b)=>chapterGate(s,b)&&b.pair.every(i=>s.party?.includes(NAMES[i]));
const learned=(s,b)=>s.camping?.unlocked===true&&s.camping?.discovered?.includes('camp-'+b.camp.map);
const context=s=>!s.dialog&&!s.battle&&!s.victoryReceipt;
const near=(s,p)=>s.map===p.map&&Math.abs(s.hero.x-p.x)+Math.abs(s.hero.y-p.y)<=1;
const nearCamp=(s,b)=>[b.camp,{...b.camp,x:b.camp.x+1},{...b.camp,y:b.camp.y+1}].some(p=>near(s,p));
const present=(s,id)=>s.party?.includes(NAMES[id]);
const member=(s,id)=>id==='cael'?s.hero:s.members?.[id];
const living=(s,id)=>present(s,id)&&Number.isFinite(member(s,id)?.hp)&&member(s,id).hp>0;
export function bondValid(s){
 const b=s.bonds,used=s.battle?.bondUsed;
 if(used!==undefined&&(!Array.isArray(used)||used.length>ids.length||new Set(used).size!==used.length||used.some(id=>!own(byId,id)||!bondUnlocked(s,id))||!s.battle?.foes))return false;
 if(b===undefined)return true;
 return !!b&&b.version===1&&b.progress&&typeof b.progress==='object'&&!Array.isArray(b.progress)&&Object.keys(b.progress).length<=ids.length&&Object.entries(b.progress).every(([id,n])=>own(byId,id)&&safe(n)&&(!n||chapterGate(s,byId[id])&&learned(s,byId[id])));
}
export function installBondMaps(maps){for(const b of BONDS){const p=b.field,m=maps[p.map];if(!m||m.inspect.some(x=>x.id===b.id+'-field'))continue;
 m.objects.push({x:p.x,y:p.y,w:1,h:1,kind:p.kind,bondId:b.id});m.inspect.push({id:b.id+'-field',x:p.x,y:p.y,label:p.label});}}
const begin=(s,id,title)=>{s.menu=null;s.dialog={id,line:0};s.event=title;return true;};
export function bondCampAction(s,op,id){
 if(!own(byId,id)||!context(s)||s.menu!=='camp'||!bondValid(s))return false;const b=byId[id],n=bondProgress(s,id);
 if(!gate(s,b)||!learned(s,b)||!nearCamp(s,b))return false;
 if(op==='start'&&n===0)return begin(s,id+'-start',b.title);
 if(op==='finish'&&n===2)return begin(s,id+'-finish',b.title);
 return false;
}
export function bondInteraction(s,id){
 const b=BONDS.find(x=>x.id+'-field'===id);if(!b)return null;
 if(!context(s)||s.menu||!near(s,b.field)||!bondValid(s))return false;
 if(!gate(s,b)||!learned(s,b)||bondProgress(s,b.id)===0){s.event='A quiet place for joint practice. Talk with your companions at the nearby road camp first.';return true;}
 if(bondProgress(s,b.id)!==1){s.event='The joint lesson has been recorded. Return to the camp if your training is not complete.';return true;}
 return begin(s,b.id+'-lesson',b.title);
}
const dialog=(b,speaker,lines,end,options=null)=>({speaker:NAMES[speaker].replace('Cael Venn','Cael'),portrait:speaker,lines,end,bondId:b.id,...(options?{options}:{})});
export const BOND_DIALOGS=Object.freeze(Object.fromEntries(BONDS.flatMap(b=>[
 [b.id+'-start',dialog(b,b.leader,b.start,'bond-accept',[{id:'accept',label:'Practise together'},{id:'later',label:'Another time'}])],
 [b.id+'-lesson',dialog(b,b.leader,b.lesson,'bond-lesson')],
 [b.id+'-finish',dialog(b,b.leader,b.finish,'bond-response')],
 [b.id+'-answer',dialog(b,b.id==='bond-restorative'?'taran':'cael',[b.answer],'bond-unlock')]
])));
export function bondFinish(s,d,choice,id){
 if(!['bond-accept','bond-lesson','bond-response','bond-unlock'].includes(d?.end))return false;const b=byId[d.bondId];
 if(!b||!gate(s,b)||!learned(s,b)||!bondValid(s))return true;
 const n=bondProgress(s,b.id);
 if(d.end==='bond-accept'&&n===0&&nearCamp(s,b)){if(choice==='accept'){state(s).progress[b.id]=1;s.event='Shared practice accepted · '+b.title;}else s.event='Shared practice can wait until another camp visit.';}
 else if(d.end==='bond-lesson'&&n===1&&near(s,b.field)){state(s).progress[b.id]=2;s.event='Joint lesson complete. Return to the road camp to finish '+b.title+'.';}
 else if(d.end==='bond-response'&&n===2&&nearCamp(s,b))return begin(s,b.id+'-answer',b.title);
 else if(d.end==='bond-unlock'&&n===2&&nearCamp(s,b)){state(s).progress[b.id]=3;s.event='Joint technique unlocked · '+b.name+' · 100 team charge, one use per encounter.';}
 return true;
}
export function bondJournal(s){return BONDS.filter(b=>gate(s,b)&&learned(s,b)).map(b=>{const n=bondProgress(s,b.id);return {id:b.id,title:b.title,status:n===3?'completed':n===0?'available':'active',objective:n===0?'At the campsite, choose Shared practice.':n===1?'Examine '+b.field.label+' with your companions.':n===2?'Return to the road camp and finish the joint lesson.':b.name+' unlocked through shared practice.',where:n===1?({coastReach:'Windward Strand',solaceReach:'Eastwater Quays',dawnReach:'The Absent Quay'})[b.field.map]:({coastRoad:'Whitecliff Road',solaceRoad:'Estuary Road',dawnRoad:'Reedlight Coast'})[b.camp.map],step:n,total:3,reward:b.name+' · Joint technique'};});}
export function bondTargets(s,qid){if(!own(byId,qid))return [];const b=byId[qid],n=bondProgress(s,qid);return n===1?[{map:b.field.map,id:b.id+'-field'}]:[{map:b.camp.map,id:'camp-'+b.camp.map}];}
const injured=(s,id)=>living(s,id)&&Number.isFinite(member(s,id)?.maxHp)&&member(s,id).hp<member(s,id).maxHp;
function descriptor(s,b,actor){
 const partner=b.pair.find(x=>x!==actor),g=s.battle?.combat?.teamGauge??0;
 const reason=!s.battle?.foes?'Available in the next formed encounter.':s.battle?.combat?.activeActor!==actor?'Wait for a partner’s turn.':!living(s,actor)||!living(s,partner)?'Both partners must be conscious.':s.battle.bondUsed?.includes(b.id)?'Already used this encounter.':b.kind==='heal'&&!b.pair.some(id=>injured(s,id))?'Neither partner needs healing.':g<b.cost?'Team charge '+g+' / '+b.cost:'';
 return {id:b.id,action:b.id,name:b.name,pair:[...b.pair],partner,kind:b.kind,cost:b.cost,description:b.description,ready:!reason,reason,used:!!s.battle?.bondUsed?.includes(b.id)};
}
// If no action specified, return unlocked techniques for the acting character;
// with an action, return that one exact descriptor or null. Never grants charge.
export function bondMove(s,actor,action=null){
 const moves=BONDS.filter(b=>b.pair.includes(actor)&&gate(s,b)&&bondUnlocked(s,b.id)).map(b=>descriptor(s,b,actor));return action===null?moves:moves.find(x=>x.action===action)||null;
}
// Pure power calculation; authoritative party engine applies exact effects only
// after turn, target and 100 real team-charge validation.
export function bondPreview(action,stats){
 if(!own(byId,action)||!stats?.actorStats||!stats?.partnerStats)return null;
 const a=stats.actorStats,p=stats.partnerStats;const nums=[a.attack,p.attack,a.guard,p.guard,a.ward,p.ward];if(nums.some(n=>!Number.isFinite(n)||n<0))return null;
 const sum=a.attack+p.attack,guard=cl(Math.floor((a.guard+p.guard)/2)+4,4,12);
 if(action==='bond-lantern')return {damage:Math.floor(sum*.82)+7,guard:0,healCap:0,interrupt:true};
 if(action==='bond-guard')return {damage:Math.floor(sum*.56)+3,guard,healCap:0,interrupt:false};
 return {damage:0,guard:Math.min(guard,6),healCap:cl(7+Math.floor((a.ward+p.ward)/8),7,12),interrupt:false};
}
export function bondPower(s,actor,stats,action){
 const move=bondMove(s,actor,action),p=bondPreview(action,stats);if(!move?.ready||!p)return null;
 return {...p,name:move.name,partner:move.partner,healTargets:p.healCap?move.pair.filter(id=>injured(s,id)).map(id=>({id,amount:Math.min(p.healCap,member(s,id).maxHp-member(s,id).hp)})):[]};
}
// Called only after accepted battle action. No trust progression, reward or
// recurring XP hook. Mark usage idempotently for the actual battle object.
export function bondBattleAction(s,b,actor,action,events){
 if(!own(byId,action)||b!==s.battle||!b?.foes||!bondMove(s,actor,action)?.ready)return false;
 const used=b.bondUsed??=[];if(used.includes(action))return false;used.push(action);return true;
}
export function bondBattleEnded(s,b,outcome){return false;}
