// Private review overlay. Social choices never enter main story flags.
import {COACH_HUBS} from './coach-travel.mjs';
import {climateDay} from './campaign-climate.mjs';
const HUBS=['floodVillage','saltMill','briartown','highmarket','saltwind','solace','dawnwatch',...Array.from({length:8},(_,i)=>'ch'+(i+8)+'_hub')];
const PUBS=['The Reed & Oar','The Salt Finch','The Briar Lantern','The Copper Cup','The Tide & Anchor','The Quiet Hearth','The Dawn Glass','The Woven Bell','The Open Window','The Travellers’ Rest','The Silt Lantern','The Paper Crown','The Little Accord','The Hearthstone','The Windward Cup'];
const HOSTS=['Enna','Tollin','Brin','Maris','Kellan','Olla','Davin','Merrit','Sela','Orrick','Fenna','Quill','Nora','Wren','Perrin'];
// Two local stories per region, with distinct practical stakes and meaningful
// return visits; additional early settlements preserve post-story relevance.
const STORIES=[
 ['A Dry Pair of Boots','Children are crossing the flood road barefoot.','Find the raised supply bench','Ask which families need the spare boots','Leave the sorted bundles with the keeper','A little dry warmth makes the return road kinder.'],
 ['The Mill’s Borrowed Hour','The porter has been covering two shifts since the repairs.','Check the shift notice','Ask a second worker to share the watch','Confirm the new rota','The porter finally has an evening to himself.'],
 ['A Hedge Opens','A family’s garden track has been swallowed by brambles.','Survey the garden path','Ask a gardener where the old footpath ran','Mark an accessible route','A neighbour can now visit without taking the long way.'],
 ['Clear Glass, Kind Light','The lamp glass is cracked and the lenswright is stretched thin.','Inspect the lantern fittings','Discuss safe repair priorities','Return the repair note','Warm lights return to the market steps.'],
 ['The Empty Mooring','A family has waited too long for news from the quay.','Check the mooring list','Ask the witness who last used the berth','Return the safe-arrival note','Someone is no longer waiting alone.'],
 ['The Quiet Workbench','A novice wants to repair a tool without pretending to know how.','Check the old bench marks','Ask for advice on the repair','Pass on the lesson','The apprentice keeps the repaired tool rather than throwing it away.'],
 ['A Seat for a Stranger','The watch is crowded and a visitor needs shelter.','Check the shelter list','Ask a resident about spare space','Reserve a safe corner','The next traveller has somewhere to sit.'],
 ['A Cord Between Doors','An elderly neighbour cannot carry the new message boards.','Read the notice rail','Find someone who can share delivery duty','Arrange a regular round','The neighbours keep each other informed.'],
 ['Two Versions of the Same Day','Two witnesses recall the meeting differently.','Examine the public record','Hear the second account','Leave both recollections intact','The record preserves more than one voice.'],
 ['The Unclaimed Parcel','A wrapped parcel sits without a legible address.','Read the parcel label','Ask a local about its origins','Make a safe delivery plan','The parcel finds a home without exposing private names.'],
 ['Small Acts of Repair','A worn step keeps catching travellers’ feet.','Inspect the marked step','Find a resident who knows the stonework','Agree a repair plan','The route is a little kinder underfoot.'],
 ['A Letter Without a Seal','A young clerk wants to send a difficult apology.','Read the empty writing desk','Ask the witness what a fair apology might include','Return with advice, not a verdict','The clerk chooses their own words.'],
 ['A Place at the Rail','A newcomer is unsure which customs are welcoming.','Look at the gathering notice','Ask a resident about local traditions','Offer a place without conditions','Someone feels able to stay.'],
 ['Borrowed Blankets','A travelling group needs bedding before the weather turns.','Check the store ledger','Ask about returned blankets','Organise a shared loan','The lending system stays open for others.'],
 ['Wind in the Signboard','A damaged sign makes the route confusing in gusts.','Read the weathered sign','Consult the local route keeper','Agree a clearer marker','Other travellers find their bearings.']
];
const SECOND=['A Bowl Left Warm','The Missing Measure','Letters on the Fence','The Lampmaker’s Promise','A Sailor’s Keepsake','A Lesson Returned','The Last Clean Cup','An Evening of Thanks','The Keeper’s List','A Note for Tomorrow','Lanterns at the Gate','A Shared Copy','The Unfinished Bench','The Shelter Register','A Promise on the Road'];
const RETURN=['The Neighbour’s Thanks','The Porter Returns','A Garden Meeting','The Lenswright’s Answer','The Harbour Remembers','The Apprentice’s Gift','The Watch’s Welcome','A Messenger Comes Back','A Second Recollection','The Parcel’s Reply','The Step Is Mended','The Letter Is Sent','The Newcomer’s Invitation','Blankets Returned','The Marker Holds'];
export const SOCIAL_QUESTS=[],VENUES={};
const r=(x,y,w,h,kind,extra={})=>({x,y,w,h,kind,...extra});
const contains=(r,x,y)=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h;
const free=(m,x,y)=>x>0&&y>0&&x<m.w-1&&y<m.h-1&&!m.walls.some(o=>contains(o,x,y))&&!m.objects.some(o=>!o.passable&&contains(o,x,y))&&![...m.npcs,...m.portals,...m.inspect].some(o=>o.x===x&&o.y===y);
const npc=(id,x,y,palette,name,patrol=[])=>({id,x,y,palette,name,patrol});
const contact=(map,id)=>({map,id});
const last=(id,label,flag)=>({id,label,flag});
const beat=(who,title,body,options=null)=>({who,title,body,options});
const mk=(id,title,who,region,unlock,offer,steps,reward=2)=>({id,title,region,unlock,offer:{who,body:offer},steps,reward:{memo:reward+' crowns · community thanks',items:[],gold:reward,xp:0},completedText:{}});
const finish=(who,title,body,id)=>beat(who,title,body,[last('confirm','Confirm',id+'-thanks')]);
const near=(s,p)=>s.map===p.map&&Math.abs(s.hero.x-p.x)+Math.abs(s.hero.y-p.y)<=1;
const quiet=s=>!s.menu&&!s.dialog&&!s.battle&&!s.victoryReceipt;
const current=(s)=>{let n=1;for(let i=1;i<15;i++)if(i===1?s.story?.river?.completed:s.story?.['chapter'+i]?.complete)n=i+1;return n};
export function installLivingSocial(maps){
 if(SOCIAL_QUESTS.length)return SOCIAL_QUESTS;
 for(let i=0;i<HUBS.length;i++){
  const id=HUBS[i],m=maps[id],ch=i+1;if(!m)continue;
  const arrival=COACH_HUBS.find(h=>h.id===id),placeFree=(x,y)=>free(m,x,y)&&(!arrival||Math.abs(arrival.x-x)+Math.abs(arrival.y-y)>1);
  // Allocate a real, reachable door and room distinct from the inn. Store all
  // contacts with IDs; no collision on existing buildings, exits or quests.
  const pts=[];for(let y=2;y<m.h-2;y++)for(let x=2;x<m.w-2;x++)if(placeFree(x,y)&&[[0,1],[1,0],[-1,0],[0,-1]].filter(([a,b])=>placeFree(x+a,y+b)).length>=3)pts.push({x,y});
  const anchor=m.npcs[0]||{x:m.w/2,y:m.h/2};
  pts.sort((a,b)=>Math.abs(a.x-anchor.x)+Math.abs(a.y-anchor.y)-Math.abs(b.x-anchor.x)-Math.abs(b.y-anchor.y));
  const door=pts.find(p=>[0,-1,-2].every(dy=>[-1,0,1].every(dx=>placeFree(p.x+dx,p.y+dy)))&&placeFree(p.x,p.y+1));if(!door)continue;
  const room='livingPub'+ch,back='livingPubExit'+ch,enter='livingPubEnter'+ch,table='livingTable'+ch,keeper='livingHost'+ch;
  m.objects.push(r(door.x-1,door.y-2,3,2,'house',{name:PUBS[i].toUpperCase(),variant:'inn',doorX:door.x}));
  m.portals.push({id:enter,x:door.x,y:door.y,to:room,tx:8,ty:11,label:PUBS[i]});
  maps[room]={name:PUBS[i],short:PUBS[i],theme:'inn',indoor:true,livingPub:true,w:17,h:13,walls:[r(0,0,17,1,'wall'),r(0,0,1,13,'wall'),r(16,0,1,13,'wall'),r(0,12,8,1,'wall'),r(9,12,8,1,'wall')],objects:[r(10,2,5,1,'counter'),r(11,1,3,1,'shelf'),r(2,2,1,2,'fireplace'),r(3,3,3,2,'table'),r(2,3,1,1,'stool'),r(6,3,1,1,'stool'),r(11,8,3,2,'table'),r(10,8,1,1,'stool'),r(14,8,1,1,'stool'),r(8,6,2,3,'rug',{passable:true}),r(2,8,2,1,'barrel'),r(14,5,1,1,'shelf'),r(4,8,3,2,'table'),r(4,7,1,1,'stool'),r(7,8,1,1,'stool'),r(3,9,1,1,'stool')],npcs:[npc(keeper,12,3,'nessa',HOSTS[i]),npc('livingPatronA'+ch,9,4,'oren','Traveller',[[9,4],[10,4],[10,5],[8,5],[8,4],[9,4]]),npc('livingPatronB'+ch,3,6,'lark','Regular',[[3,6],[4,6],[5,6],[5,5],[3,6]])],portals:[{id:back,x:8,y:12,to:id,tx:door.x,ty:door.y+1,label:'Return to town'}],inspect:[{id:table,x:5,y:8,label:'Sit at the companions’ table'},{id:'livingMusic'+ch,x:14,y:5,label:'Wind the music box'},{id:'livingNotice'+ch,x:14,y:2,label:'Community notice'}]};
  // Distinct room arrangements and region accents, while preserving the
  // shared entrance and companion table coordinates.
  const pub=maps[room];pub.decorTheme=['greenward','heights','riverlands'][i%3];pub.groundPalette=[['#76533b','#a27b4e','#c59e70','#4e392b'],['#6c5344','#8e795c','#b6a284','#493d35'],['#6e6050','#9d835e','#bca17b','#493c31']][i%3];
  if(i%3===0){pub.objects.push(r(2,10,1,1,'plant'),r(6,1,2,1,'shelf'));}
  else if(i%3===1){pub.objects.push(r(2,10,2,1,'bench'),r(7,2,1,1,'stool'));pub.objects.find(o=>o.kind==='barrel').kind='shelf';}
  else{pub.objects.push(r(2,10,1,1,'barrel'),r(7,2,1,2,'shelf'));pub.objects.find(o=>o.kind==='fireplace').kind='plant';}
  VENUES[room]={ch,name:PUBS[i],map:room,x:5,y:8,table,keeper,host:HOSTS[i],music:'livingMusic'+ch,hub:id};
  const a=m.npcs[0],b=m.npcs.find(n=>n.id!==a.id)||a,who=contact(id,a.id),witness=contact(id,b.id),notice=contact(room,'livingNotice'+ch),host=contact(room,keeper),s=STORIES[i],qid='living-'+ch+'-a',qid2='living-'+ch+'-b';
  SOCIAL_QUESTS.push(mk(qid,s[0],who,m.short,{chapterAtLeast:ch},s[1],[beat(notice,s[2],'The notice gives a practical lead. '+s[1]),beat(witness,s[3],'I can help with that. We should make sure no one is overlooked.'),finish(who,s[4],s[5],qid)],2));
  SOCIAL_QUESTS.push(mk(qid2,SECOND[i],host,m.short,{chapterAtLeast:ch},'A local has asked me to keep a small message until a reliable traveller comes. Would you hear them out?',[beat(witness,'Hear the resident’s request','This is about making sure the next visitor is treated as a person, not a burden. Please take this request seriously.'),beat(notice,'Check the community notice','A handwritten note asks for help with '+s[2].toLowerCase()+'.'),finish(host,'Return with an arrangement','Thank you. I’ll make sure the people here hear the news, and keep the promise for the next traveller.',qid2)],2));
  const qid3='living-'+ch+'-return',mid='livingMessenger'+ch,mp=pts.find(p=>placeFree(p.x,p.y)&&Math.abs(p.x-door.x)+Math.abs(p.y-door.y)<=7)||pts.find(p=>placeFree(p.x,p.y));
  if(mp)m.npcs.push(npc(mid,mp.x,mp.y,'oren','Town messenger'));const returnWho=mp?contact(id,mid):witness;
  SOCIAL_QUESTS.push(mk(qid3,RETURN[i],returnWho,m.short,{chapterAtLeast:Math.min(15,ch+1),complete:[qid],afterQuest:qid,daysAfter:1},'Welcome back! Something changed after your last visit. Would you help us finish what we started?',[beat(who,'See what changed',s[5]),finish(returnWho,'Share the new plan','We’ll remember your help, even when you are travelling far from here.',qid3)],2));
  if(i<8)for(let round=1;round<=3;round++){const qr='living-'+ch+'-round-'+round,prior=round===1?qid3:'living-'+ch+'-round-'+(round-1);SOCIAL_QUESTS.push(mk(qr,'Community rounds · '+round,host,m.short,{chapterAtLeast:Math.min(ch+1,15),complete:[prior],afterQuest:prior,daysAfter:3},'Three days have passed since the last round. Could you check the few households that still need help?',[beat(who,'Check on the neighbours','The essentials are in hand. There are still a few small things to put right.'),finish(host,'Report the round','A modest thank-you for your time. The community keeps the rest.',qr)],2));}
 }
 return SOCIAL_QUESTS;
}
// shared conversations are chapter-gated but missed episodes can be caught up
// in a later tavern; no rewards, story flags or time skip.
const THEMES=[
 ['A road begins','What did you imagine this journey would be, before the first step?','I imagined being able to plan it. The road is teaching me to leave room for surprises.'],
 ['Things carried','What is the smallest thing you keep that matters most?','Something ordinary, from before the road. It reminds me that we are more than our duties.'],
 ['A difficult choice','Have you ever wished you could take back a choice?','Yes. But I have learned to make the next choice with care, instead of living inside the first.'],
 ['The kindness of strangers','Why do people help someone they barely know?','Perhaps because someone helped them once, and the memory has stayed warm.'],
 ['What the tide leaves','A place changes after we pass through. Do we ever really leave it?','Not entirely. There are people who remember us, just as we remember their faces.'],
 ['An honest silence','Sometimes I cannot find the words for what has happened.','Then we can sit without words. That is still being together.'],
 ['A little homesickness','Do you ever miss the sound of a familiar door opening?','More than I say. Home is often made of the tiny noises that nobody thinks to name.'],
 ['Friends on the road','If we had met somewhere ordinary, would we have become friends?','I would hope so. I think I would have noticed that you listen before you speak.'],
 ['Second chances','Do you think a person can change when no one is watching?','That might be the only sort of change that truly lasts.'],
 ['The next horizon','We have walked a long way already. What keeps you moving?','The thought that the road has things left to teach us, and that we can learn them together.'],
 ['The weight of a promise','When does a promise become too heavy?','When you forget that the person who made it deserves care too. Friends can help carry it.'],
 ['The stories we keep','Which parts of our journey will people tell differently?','All of them, probably. We can preserve what matters without insisting on a single perfect account.'],
 ['A place among people','When did another town start to feel like somewhere you belonged?','When someone remembered my name, and asked how I was rather than what I could do.'],
 ['A shared evening','I think the best moments are not always the great victories.','Sometimes it is a cup set down beside you, before you even ask for it.'],
 ['Until the next table','Whatever comes next, let us remember these little evenings.','We will. There is always another table, another story, another chance to listen.']
];
const safe=s=>s.livingSocial===undefined||s.livingSocial&&s.livingSocial.version===1&&Number.isInteger(s.livingSocial.chat)&&s.livingSocial.chat>=0&&s.livingSocial.chat<=15&&Number.isInteger(s.livingSocial.line)&&s.livingSocial.line>=0&&s.livingSocial.line<=3&&s.livingSocial.greeted&&typeof s.livingSocial.greeted==='object'&&!Array.isArray(s.livingSocial.greeted)&&Object.values(s.livingSocial.greeted).every(x=>x===true)&&(!s.livingSocial.approach||HUBS.includes(s.livingSocial.approach.map)&&/^livingMessenger\d+$/.test(s.livingSocial.approach.id)&&['x','y','fromX','fromY'].every(k=>Number.isInteger(s.livingSocial.approach[k]))&&Array.isArray(s.livingSocial.approach.path)&&s.livingSocial.approach.path.length<=12&&s.livingSocial.approach.path.every(p=>Number.isInteger(p.x)&&Number.isInteger(p.y)));
export const livingValid=safe;
const get=s=>s.livingSocial??={version:1,chat:0,line:0,greeted:{}};
export function livingGreeting(s,maps){if(!quiet(s)||!safe(s)||s.livingSocial?.arrival!==s.map)return null;delete s.livingSocial.arrival;const ch=HUBS.indexOf(s.map)+1;if(!ch||current(s)<=ch)return null;const q=SOCIAL_QUESTS.find(q=>q.id==='living-'+ch+'-return');if(!q||s.sideQuests?.records?.[q.id]?.status==='completed')return null;const done=s.sideQuests?.records[q.unlock.afterQuest];if(done?.status!=='completed'||climateDay(s)<(s.sideQuests?.receipts[q.unlock.afterQuest]?.day??1)+1)return null;const st=get(s),key=q.id;if(st.greeted[key])return null;const m=maps?.[s.map],actor=m?.npcs.find(n=>n.id===q.offer.who.id);
 if(m&&actor){
  // Choose a reachable tile immediately adjacent to the hero, never on a
  // portal, prop, established contact or the hero. BFS from original anchor
  // makes the native path genuinely walkable.
  const queue=[{x:actor.x,y:actor.y,path:[]}],seen=new Set([actor.x+','+actor.y]);
  let chosen=null;
  for(let i=0;i<queue.length&&!chosen&&i<1500;i++){let p=queue[i];if(p.path.length>0&&Math.abs(p.x-s.hero.x)+Math.abs(p.y-s.hero.y)===1){chosen=p;break;}for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=p.x+dx,y=p.y+dy,k=x+','+y;if(seen.has(k)||!free(m,x,y)||x===s.hero.x&&y===s.hero.y)continue;seen.add(k);queue.push({x,y,path:[...p.path,{x,y}]});}}
  if(chosen){const path=chosen.path.slice(-12),prev=chosen.path.length>12?chosen.path[chosen.path.length-13]:{x:actor.x,y:actor.y};st.approach={map:s.map,id:actor.id,x:chosen.x,y:chosen.y,fromX:prev.x,fromY:prev.y,path};}
  else {
   // On wide or already-busy streets, a messenger may come from an adjacent
   // side lane rather than crossing the entire region.
   const local=[];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const path=[];for(let d=1;d<=4;d++){const x=s.hero.x+dx*d,y=s.hero.y+dy*d;if(!free(m,x,y))break;path.push({x,y});}if(path.length>=2)local.push(path);}
   const path=local.sort((a,b)=>b.length-a.length)[0];if(path){const from=path.at(-1),goal=path[0];st.approach={map:s.map,id:actor.id,x:goal.x,y:goal.y,fromX:from.x,fromY:from.y,path:path.slice(0,-1).reverse()};}
  }
 }
 st.greeted[key]=true;return {id:key,label:'A familiar face',title:q.title,detail:'A local welcomes you back. An optional conversation awaits.',approach:st.approach?.map===s.map?st.approach:null};}
const approachCache=new WeakMap();
export function livingMap(s,m){const p=s.livingSocial?.approach,vis=m.npcs.filter(n=>{if(!n.id.startsWith('livingMessenger'))return true;const ch=Number(n.id.slice(15)),q=SOCIAL_QUESTS.find(q=>q.id==='living-'+ch+'-return');if(!q)return false;const prior=s.sideQuests?.receipts?.[q.unlock.afterQuest];return current(s)>=q.unlock.chapterAtLeast&&prior&&climateDay(s)>=prior.day+1;});
 const withApproach=p&&p.map===s.map&&vis.some(n=>n.id===p.id);
 if(!withApproach&&vis.length===m.npcs.length)return m;let cache=approachCache.get(m);if(!cache){cache=new Map();approachCache.set(m,cache);}const k=vis.map(n=>n.id).join(',')+(withApproach?':'+p.id+':'+p.x+','+p.y:'');if(!cache.has(k))cache.set(k,{...m,npcs:vis.map(n=>withApproach&&n.id===p.id?{...n,x:p.x,y:p.y,patrol:[]}:n),revision:(m.revision||'')+':social:'+k});return cache.get(k);}
export function livingContact(s,m,id){const p=s.livingSocial?.approach,n=[...m.npcs,...m.inspect].find(x=>x.id===id);return n&&p?.map===s.map&&p.id===id?{...n,x:p.x,y:p.y}:n;}
export function livingAfterVisit(s,from){if(!safe(s)||from===s.map)return;const st=get(s);if(st.approach?.map===from)delete st.approach;if(HUBS.includes(s.map))st.arrival=s.map;else delete st.arrival;}
export function livingInteract(s,id){let v=VENUES[s.map];if(!v||!quiet(s)||!safe(s))return null;if(id===v.table||id===v.keeper||id===v.music){if(id===v.table&&!near(s,v))return false;if(id===v.music&&!near(s,{map:v.map,x:14,y:5}))return false;if(id===v.keeper&&!near(s,{map:v.map,x:12,y:3}))return false;s.livingContact=id;s.menu='livingPub';return true;}return null;}
export function livingAction(s,action){const v=VENUES[s.map];if(!v||s.menu!=='livingPub'||!safe(s))return false;const st=get(s);if(action==='drink'){s.event='You enjoy a quiet cup. No stat changes.';return true;}if(action!=='chat'||s.livingContact!==v.table||s.party.length<2||st.chat>=Math.min(v.ch,current(s)))return false;if(st.line>=2){st.line=0;st.chat++;}else st.line++;return true;}
const esc=x=>String(x).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
export function livingSeating(s){if(s.menu!=='livingPub'||!VENUES[s.map]||s.livingContact!==VENUES[s.map].table)return null;return {hero:{x:4,z:7.1,seated:true},companions:s.party.slice(1,3).map((member,i)=>({id:'companion',x:i?3.05:7.1,z:i?9.05:8.1,pal:member==='Cael Venn'?'cael':member.toLowerCase(),dir:i?'right':'left',walk:false,seated:true}))};}
export function livingPanel(s){let v=VENUES[s.map];if(!v)return '';const st=s.livingSocial||{chat:0,line:0},a=THEMES[st.chat],valid=s.livingContact===v.table&&s.party.length>1&&st.chat<Math.min(v.ch,current(s));let party=s.party.slice(0,3),name=party[1+st.chat%Math.max(1,party.length-1)]||'Companion';const seats=party.map((who,i)=>'<div class="pubSeat"><canvas width="48" height="48" data-portrait="'+esc(i?who.toLowerCase():'cael')+'"></canvas><b>'+esc(who)+'</b><span>Seated</span></div>').join('');return '<section class="pubPanel"><p>'+esc(v.name)+' · '+esc(v.host)+' welcomes you.</p><div class="pubSeats">'+seats+'</div><div class="pubTable">Shared table · warm cups</div><p>Companion evenings · '+st.chat+' / 15</p>'+(valid?'<h3>'+esc(a[0])+'</h3><p>'+esc(st.line===0?name+': '+a[1]:st.line===1?'Cael: '+a[2]:name+': Then let us remember that, wherever we go.')+'</p><button class="bigButton" data-living="chat">'+(st.line===2?'Remember this evening':'Continue conversation')+'</button>':'<p>'+(!party[1]?'Come back with a companion.':'A quiet evening. More stories become available as the journey continues.')+'</p>')+'<button class="bigButton" data-living="drink">Have a drink</button><button class="bigButton" data-living="music">Wind music box</button><button class="bigButton" data-living="stopmusic">Stop music</button></section>';}

// The conversational state is authoritative and persisted by the campaign.
// The UI can advance it, but never manufactures a story flag or reward.
export function livingConversation(s){
 const v=VENUES[s.map];if(!v||s.menu!=='livingPub'||!safe(s))return null;
 const st=s.livingSocial||{chat:0,line:0},party=s.party.slice(0,3),seat=livingSeating(s);
 if(s.livingContact!==v.table)return {kind:s.livingContact===v.music?'music':'bar',name:v.host,anchor:{x:s.livingContact===v.music?14:12,z:s.livingContact===v.music?5:3},text:s.livingContact===v.music?'A little music for the room.':'Welcome, traveller. Take your time.'};
 if(!seat||party.length<2||st.chat>=Math.min(v.ch,current(s)))return {kind:'quiet',name:'Cael',anchor:seat?.hero||{x:4,z:7.1},text:party.length<2?'A quiet table for now. I can return with a companion.':'A quiet evening together. More stories await on the road.'};
 const i=Math.min(2,st.line),n=party.length-1,primary=1+st.chat%n,second=n>1?1+(primary%n):primary,index=i===1?0:i===2?second:primary;
 const text=i===0?THEMES[st.chat][1]:i===1?THEMES[st.chat][2]:'Then let us remember that, wherever we go.';
 return {kind:'chat',episode:st.chat,line:i,name:index===0?'Cael':party[index],text,anchor:index===0?seat.hero:seat.companions[index-1]};
}
