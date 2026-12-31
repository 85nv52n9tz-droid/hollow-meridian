// Original optional stories and companion-led field episodes. Existing world,
// party stats, inventory and main-quest guards are authoritative. No timers.
const C=(map,x,y,chapter,label,speaker,lines,extra={})=>({map,x,y,chapter,label,speaker,lines,...extra});
const opt=(id,label)=>({id,label});
export const STORIES=Object.freeze({
 thread:{title:'The Last Blue Thread',kind:'Local story',reward:'A warm meal, a repaired community banner and its remembered history',scenes:[
 C('floodVillage',8,15,1,'Nel the seamstress','Nel',['The old ferry towns once stitched their names into one cloth. The flood tore it apart.','A folded piece survived near the pump house square. Find it for me; we can send the picture onward.'],{npc:true,palette:'sera',prop:'cloth'}),
 C('floodVillage',27,11,1,'Folded blue cloth','Cael',['There are still names woven into this strip. Some families left in a hurry. Nel’s design sketch is folded inside.','Should I mark the design to remember each name, or leave an open place for those nobody can remember?'],{prop:'cloth',hint:'near the pump house square',options:[opt('names','Stitch the surviving names'),opt('space','Leave a place for the missing')]}),
 C('saltMill',21,12,2,'Rune the dyer','Rune',['Nel sent news of the river cloth. I can use salt dye without harming the old thread.','Carry this choice to the Briarwatch weavers; they have a frame large enough for the pieces.'],{npc:true,palette:'oren',variant:{names:['The named strips will travel with the new cloth. I will preserve each letter.','Take the design to the Briarwatch frame.'],space:['The empty strip will remain open. I will make its border just as carefully.','Take the design to the Briarwatch frame.']}}),
 C('briartown',14,15,3,'Traveller’s weaving frame','Cael',['The weavers have finished the cloth. Our earlier choice is visible in its design.','A note from Nel says the banner will travel forward with the traders.'],{prop:'cloth'}),
 C('dawnwatch',14,18,7,'The returned banner','Cael',['The route is long, but these strips have travelled farther than any of us expected.','Thank you for keeping a place for the people who walked it.'],{prop:'cloth',variant:{names:['We can still read the names along the blue edge. Families stop and point to them.','Your promise became a thing people can see.'],space:['People tie new ribbons into the open border. The missing have room beside the living.','Your promise became a thing people can see.']},reward:{'River tonic':2}})
 ]},
 window:{title:'A Window for Winter',kind:'Local story',reward:'A modest meal and a visible restored lantern',scenes:[
 C('saltMill',15,13,2,'Edda the window mender','Edda',['Our road lamps were built for people who came home after dark. The north pane broke.','Find the spare lamp frame down by the millpond before we send a replacement to Highmarket.'],{npc:true,palette:'ada'}),
 C('saltMill',30,15,2,'Old lamp frame','Cael',['Edda’s sketch gives two repairs: a bright shared light, or a shielded one that guides tired travellers without shining into homes.','Both are useful. Which design should I mark for her?'],{prop:'lamp',hint:'by the millpond',options:[opt('open','Open the light to the square'),opt('shade','Shade it toward the road')]}),
 C('highmarket',25,13,4,'Highmarket lantern bench','Cael',['The lenswright adapted the design without wasting the old frame. We can finally light the window again.'],{prop:'lamp',variant:{open:['The square lamp casts a wide amber circle. The evening vendors can see each other.'],shade:['The road-facing shade keeps the windows dark and guides travellers toward the inn.']}}),
 C('solace',14,18,6,'Estuary lamp stand','Cael',['The people here used our plans to repair another lamp. It costs less to share a good design than to start again.'],{prop:'lamp'}),
 C('dawnwatch',30,17,7,'Beacon window','Cael',['A tiny repair at the mill has become a chain of lights along the coast. I put your first sketch in our workshop book.'],{prop:'lamp',reward:{'Hearth broth':1,'River glass':1}})
 ]},
 iona:{title:'Iona · The Unwritten Margin',kind:'Companion episode',leader:'iona',reward:'Iona’s recorded memory and one restoring meal',scenes:[
 C('archive',4,8,0,'Iona’s reading nook','Iona',['There is a margin in my old notebook where I remember writing a name. The page has gone pale.','I would rather check the little marks myself. Will you let me guide us for a moment?'],{prop:'memo'}),
 C('archive',11,9,0,'Faded margin','Iona',['These are not empty lines. The pressure of the old pencil is still in the paper.','I can trace the mark into my notebook, or leave it untouched. I will not pretend I know what the missing word was.'],{prop:'memo',options:[opt('trace','Trace only the visible mark'),opt('keep','Keep the page intact')]}),
 C('ferryCottage',11,10,1,'Quiet window seat','Iona',['I kept the memory with me beyond the archive. It is strange how ordinary things make a journey feel possible.'],{prop:'memo'}),
 C('highmarket',15,16,4,'Iona’s travel notebook','Iona',['I found a way to describe the missing place without filling it with a story of my own. Thank you for walking with me.'],{prop:'memo',variant:{trace:['The copied pencil mark remains in my notebook. I can compare it without changing the original.'],keep:['The page is still intact. I wrote down the circumstances instead of guessing the word.']},reward:{'Hearth broth':1}})
 ]},
 taran:{title:'Taran · The Knot That Holds',kind:'Companion episode',leader:'taran',reward:'Taran’s recorded memory and a small travelling supply',scenes:[
 C('ferryCottage',5,9,1,'Taran’s old rope','Taran',['Before we cross another coast, I want to look at an old mooring line. I learned this knot on a boat much smaller than our troubles.','Walk with me to the rope board. I will lead for a little while.'],{prop:'knot'}),
 C('ferryCottage',15,8,1,'Weathered knot board','Taran',['The old rope is frayed at the bend. It held long enough to get everyone ashore.','We can keep the old knot as a reminder, or retie a sound line for the next ferry.'],{prop:'knot',options:[opt('remember','Keep the old knot on the board'),opt('repair','Retie a line for the next ferryman')]}),
 C('ferryCottage',8,10,1,'Return to the hearth','Taran',['That is enough for today. We have somewhere to return to, even when the road is hard.'],{prop:'knot'}),
 C('saltwind',28,18,5,'Coast rope stand','Taran',['I still remember the old line back in Brackenford. Someone here uses the same knot.'],{prop:'knot'}),
 C('solace',28,18,6,'Taran’s promised line','Taran',['I can carry the lesson without carrying the whole boat. Let’s keep walking.'],{prop:'knot',variant:{remember:['The old knot is a memory. I will show the next ferryman how it held.'],repair:['The new line helped another crossing. A good knot does something while we move on.']},reward:{'River tonic':1}})
 ]}
});
const entries=Object.entries(STORIES),byContact=Object.fromEntries(entries.flatMap(([id,d])=>d.scenes.map((q,i)=>['episode-'+id+'-'+i,{id,i,q,d}])));
const dlg=(id,i,variant='')=>'episodeDialog-'+id+'-'+i+(variant?'-'+variant:'');
const byDialog={},recapDialogs=new Set();
// Named, static recap IDs keep interrupted/reloaded conversations valid.
const places={floodVillage:'Brackenford',saltMill:'Salt Mill',briartown:'Briarwatch',highmarket:'Highmarket',solace:'Solace',dawnwatch:'Dawnwatch',archive:'City Archive',ferryCottage:'Ferry Cottage',saltwind:'Saltwind'};
const numbers=['Prologue','Chapter I','Chapter II','Chapter III','Chapter IV','Chapter V','Chapter VI','Chapter VII'];
const chapterName=q=>numbers[q.chapter]||'Chapter '+q.chapter;
const recap=(id,i,step,kind)=>'episodeRecap-'+id+'-'+i+'-'+step+'-'+kind;
export const STORY_DIALOGS={};
for(const [id,d] of entries)d.scenes.forEach((q,i)=>{
 const base={speaker:q.speaker,portrait:['Cael','Iona','Taran'].includes(q.speaker)?q.speaker.toLowerCase():q.palette||'sera',lines:q.lines,options:q.options};
 for(const [v,lines] of [['',q.lines],...Object.entries(q.variant||{})]){
  const k=dlg(id,i,v);STORY_DIALOGS[k]={...base,lines};byDialog[k]={id,i,q,d,v};
 }
 // Each contact can be revisited, examined too early, or reached before
 // another chapter opens. Author short read-only recaps of the CURRENT
 // step, not the later story events or the prior choice scene.
 for(let step=0;step<=d.scenes.length;step++){
  const next=d.scenes[step],place=next&&(places[next.map]||next.map);
  const action=next?(next.npc?'Speak to ':'Find ')+next.label+(next.hint?' '+next.hint:'')+' in '+place+'.':'';
  const lines=next?{
   ready:step===0?'To begin '+d.title+': '+action:'Next for '+d.title+': '+action+' The Journal records this step.',
   chapter:'This part of '+d.title+' can wait. Continue the main story until '+chapterName(next)+' opens.'+(step?' Check the Journal when you reach it.':''),
   companion:'This part of '+d.title+' needs '+(d.leader==='iona'?'Iona':'Taran')+' in the party. We can return then.'
  }:{done:q.npc?'Thank you for seeing '+d.title+' through. This story is complete.':'We have finished '+d.title+'. This memory is recorded in the journal.'};
  for(const [kind,line] of Object.entries(lines)){
   const k=recap(id,i,step,kind);STORY_DIALOGS[k]={speaker:base.speaker,portrait:base.portrait,lines:[line]};recapDialogs.add(k);
  }
 }
});
const own=(o,k)=>Object.hasOwn(o,k);
const reached=(s,n)=>n===0?s.story.step>=3:n===1?s.story.river?.stage>=2:s.story['chapter'+n]?.stage>=1;
const gate=(s,d,q)=>reached(s,q.chapter)&&(!d.leader||s.party?.includes(d.leader==='iona'?'Iona':'Taran'));
const near=(s,q)=>s.map===q.map&&Math.abs(s.hero.x-q.x)+Math.abs(s.hero.y-q.y)<=1;
const progress=(s,id)=>s.localStories?.arcs?.[id]||{step:0,choice:null,rewarded:false};
export function storiesValid(s){
 const p=s.localStories;if(p===undefined)return true;if(!p||p.version!==1||!p.arcs||Array.isArray(p.arcs))return false;
 return Object.entries(p.arcs).every(([id,r])=>{const d=STORIES[id];if(!d||!r||!Number.isInteger(r.step)||r.step<1||r.step>d.scenes.length||typeof r.rewarded!=='boolean'||r.rewarded!==(r.step===d.scenes.length))return false;
 const choice=d.scenes.findIndex(q=>q.options);return r.step<=choice?r.choice===null:d.scenes[choice].options.some(o=>o.id===r.choice)});
}
export function installStoryMaps(MAPS){
 for(const [contact,{q}] of Object.entries(byContact)){
  const m=MAPS[q.map];if(q.npc)m.npcs.push({id:contact,x:q.x,y:q.y,name:q.speaker,palette:q.palette||'sera',patrol:[]});
  else {m.inspect.push({id:contact,x:q.x,y:q.y,label:q.label});m.objects.push({kind:'episodeProp',episode:contact,x:q.x,y:q.y,w:1,h:1,passable:true,detail:q.prop,tone:'plain'});}
 }
}
const projectionCache=new WeakMap();
export function storyMap(s,m){
 const objects=m.objects.filter(o=>o.episode),leader=episodeLeader(s),hideIona=leader==='iona'&&m.npcs.some(n=>n.id==='iona');if(!objects.length&&!hideIona)return m;
 const tones=objects.map(o=>{const x=byContact[o.episode],r=progress(s,x.id);return r.step>x.i?(r.choice||'seen'):'plain'});
 // Completed steps remain real, recap-enabled inspect targets. Only the
 // quest marker disappears; future/inaccessible steps do not masquerade as
 // a new objective before their own stage opens.
 const hidden=p=>{const x=byContact[p.id];if(!x)return !!p.hideMarker;const r=progress(s,x.id);return !!p.hideMarker||r.step!==x.i||!gate(s,x.d,x.q)};
 const markerKey=m.inspect.filter(p=>byContact[p.id]).map(p=>hidden(p)?'0':'1').join('');
 const inspect=m.inspect.map(p=>!p.hideMarker&&hidden(p)?{...p,hideMarker:true}:p);
 const changed=inspect.some((p,i)=>p!==m.inspect[i]);
 const cacheKey=tones.join('|')+(hideIona?'|leadIona':'')+'|markers:'+markerKey;
 if(!hideIona&&!changed&&tones.every(t=>t==='plain'))return m;
 let cache=projectionCache.get(m);if(!cache){cache=new Map();projectionCache.set(m,cache)}if(cache.has(cacheKey))return cache.get(cacheKey);
 let i=0;const next={...m,objects:m.objects.map(o=>o.episode?{...o,tone:tones[i++]}:o),inspect,npcs:hideIona?m.npcs.filter(n=>n.id!=='iona'):m.npcs,revision:(m.revision||'')+':episodes:'+cacheKey};cache.set(cacheKey,next);return next;
}
export function storyInteraction(s,contact){
 const x=byContact[contact];if(!x)return null;if(!near(s,x.q)||s.dialog||s.menu||s.battle||s.victoryReceipt)return false;
 const r=progress(s,x.id);
 if(r.step!==x.i||!gate(s,x.d,x.q)){
  const next=x.d.scenes[r.step],kind=!next?'done':!reached(s,next.chapter)?'chapter':!gate(s,x.d,next)?'companion':'ready';
  s.dialog={id:recap(x.id,x.i,r.step,kind),line:0};return true;
 }
 const v=x.q.variant?.[r.choice]?r.choice:'';s.dialog={id:dlg(x.id,x.i,v),line:0};return true
}
export function storyFinish(s,d,choice,dialog){
 if(recapDialogs.has(dialog))return true;
 const x=byDialog[dialog];if(!x)return false;const r=progress(s,x.id);
 if(!near(s,x.q)||!gate(s,x.d,x.q)||r.step!==x.i)return true;
 if(x.q.options&&!x.q.options.some(o=>o.id===choice))return true;
 const next={step:r.step+1,choice:x.q.options?choice:r.choice,rewarded:r.step+1===x.d.scenes.length};
 (s.localStories??={version:1,arcs:{}}).arcs[x.id]=next;
 if(next.rewarded){for(const [item,n] of Object.entries(x.q.reward||{}))s.inventory[item]=(s.inventory[item]||0)+n;}
 s.event=next.rewarded?'Optional story completed · '+x.d.title:'Story updated · '+x.d.title;return true
}
// The next actual authored scene (not just the previous interaction's label).
export function storiesJournal(s){return entries.filter(([id])=>progress(s,id).step>0).map(([id,d])=>{const p=progress(s,id),q=d.scenes[p.step],done=!q,ready=q&&gate(s,d,q),chapter=q&&(numbers[q.chapter]||'Chapter '+q.chapter),place=q&&(places[q.map]||q.map);return {id:'episode-'+id,title:d.title,category:'optional',status:done?'completed':'active',objective:done?'Completed · '+(p.choice||'Memory saved'):ready?'Visit '+q.label+' in '+place:!reached(s,q.chapter)?'Continue the main story until '+chapter+' opens. I can pick this up in '+place+'.':'Continue with '+(d.leader==='iona'?'Iona':'Taran')+' in the party.',where:done?'Remembered':ready?place:'Later in your journey',step:p.step,total:d.scenes.length,reward:d.reward}})}
export function storyTargets(s,id){if(!id.startsWith('episode-'))return [];const key=id.slice(8),d=STORIES[key];if(!d)return [];const p=progress(s,key),q=d.scenes[p.step];return q&&gate(s,d,q)?[{map:q.map,id:'episode-'+key+'-'+p.step}]:[]}
export function episodeLeader(s){if(s.battle||s.victoryReceipt)return null;for(const [id,d] of entries)if(d.leader){const p=progress(s,id),q=d.scenes[p.step];if(p.step>0&&q&&q.map===s.map&&gate(s,d,q))return d.leader}return null}
