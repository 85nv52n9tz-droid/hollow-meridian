// Optional, companion-specific exploration. State is independent of main story;
// the original world remains available, and claims are permanent.
import {grantLoot} from './loot-routing.mjs';
const R=(x,y,w,h,kind,more={})=>({x,y,w,h,kind,...more});
const I=(id,x,y,label)=>({id,x,y,label});
const P=(id,x,y,to,tx,ty,label,more={})=>({id,x,y,to,tx,ty,label,...more});
const D=(speaker,portrait,lines,end=null,options=null)=>({speaker,portrait,lines,...(end?{end}:{}),...(options?{options}:{})});
const options=[{id:'inspect',label:'Use field ability'},{id:'leave',label:'Not now'}];
export const FIELD_SITES=[
 {id:'field-ink',chapter:1,map:'archive',x:3,y:9,kind:'chartDesk',member:'Cael',title:'A cartographer’s second hand',label:'Folded survey sketch',hint:'Cael · an unfamiliar map symbol',line:'The shorelines are dated tomorrow, again. Here is a correction in Mira’s hand: a map should indicate where somebody stood, not whether someone was supposed to exist.',memory:'Mira corrected maps to record people, not erase them.',loot:'River glass'},
 {id:'field-lantern-mark',chapter:1,map:'trail',x:6,y:5,kind:'slate',member:'Iona',title:'A light between stones',label:'Faintly luminous slate',hint:'Iona · a faint magical resonance',line:'I can feel a second inscription beneath the weathered marks. It was a lantern signal for travellers whom the archive stopped recognising.',memory:'The old river path carried a silent welcome for erased travellers.',loot:'Quartz shard'},
 {id:'field-ferry-store',chapter:1,map:'floodVillage',x:23,y:25,kind:'barrel',member:'Taran',title:'The ferry’s forgotten store',label:'Heavy sealed crate',hint:'Taran · a heavy object may move',line:'This crate rests in an old runner groove. If I shift it to the right, the trapdoor beneath will open.',memory:'Taran once supplied a ferry that did not appear in the official harbour ledger.',secret:'fieldFerryStore',room:'Ferry store beneath Brackenford',park:[24,25],loot:'River tonic'},
 {id:'field-salt-wayline',chapter:2,map:'saltRoad',x:25,y:45,kind:'rock',member:'Taran',title:'A road beneath the road',label:'Loose survey boulder',hint:'Taran · loose survey stone',line:'See the scrape along the ground? This boulder can slide aside. There is an old survey shelter underneath.',memory:'A Salt Road surveyor kept a duplicate list of crossing workers.',secret:'fieldSaltShelter',room:'The old survey shelter',park:[25,46],loot:'Iron scrap'},
 {id:'field-green-chart',chapter:3,map:'greenway',x:35,y:19,kind:'chartDesk',member:'Cael',title:'The names along Greenward',label:'Surveyor’s route sketch',hint:'Cael · a hand-drawn route sketch',line:'The little markings show where ferry workers planted new trees. Their routes vanished from the official chart, but the trees and their names survive.',memory:'Greenward’s vanished ferrymen planted markers in living trees.',loot:'River glass'},
 {id:'field-glass-echo',chapter:4,map:'observatory',x:10,y:19,kind:'slate',member:'Iona',title:'Echoes in the observatory',label:'Dormant prism seal',hint:'Iona · a hidden prism seal',line:'Two spells overlap here. One concealed the doorway; the other preserved what was inside. Let me lift the concealment without breaking the witness seal.',memory:'Iona recognises a seal her mentor taught her to use for protecting testimony, before the Order misused it.',secret:'fieldGlassAnnex',room:'The hidden lens annex',loot:'Quartz shard'},
 {id:'field-coast-dock',chapter:5,map:'coastReach',x:28,y:14,kind:'barrel',member:'Taran',title:'Cargo that never sailed',label:'Heavy harbour cargo',hint:'Taran · cargo on skids',line:'These boxes cover a spare locker. Help me shift them safely; someone has scratched a name into the wood.',memory:'The Mercy’s crew kept the names of unrecorded passengers on a private locker list.',secret:'fieldCoastLocker',room:'Saltwind’s hidden cargo locker',park:[29,14],loot:'River tonic'},
 {id:'field-solace-map',chapter:6,map:'solaceReach',x:33,y:14,kind:'chartDesk',member:'Cael',title:'One harbour, two maps',label:'Two overlapping harbour charts',hint:'Cael · two maps disagree',line:'Both drafts show the same quay, but one deletes the names of the dockworkers. Someone deliberately moved the survey marks between ledgers.',memory:'Solace’s two charts recorded the same workers differently during the repeated dawn.',loot:'Iron scrap'},
 {id:'field-dawn-echo',chapter:7,map:'dawnBeacon',x:18,y:22,kind:'slate',member:'Iona',title:'Voices beneath the seal',label:'Weathered witness seal',hint:'Iona · the witness seal is singing',line:'The true seal is still intact. The Council’s alteration sits outside it. I can open a small witness alcove without exposing its names.',memory:'The first witness seal was designed to preserve voluntary testimony, not to own the witnesses.',secret:'fieldDawnAlcove',room:'A sheltered witness alcove',loot:'Quartz shard'},
 {id:'field-dawn-bearing',chapter:7,map:'dawnRoad',x:17,y:31,kind:'chartDesk',member:'Cael',title:'An inland direction',label:'Folded inland bearing',hint:'Cael · a concealed bearing',line:'Here is the road Mira intended to take inland. This copied mark does not tell us where she is, only that she intended to follow the witnesses safely.',memory:'The inland route follows witnesses rather than the Council’s official roads.',loot:'River glass'}
];
const byId=id=>FIELD_SITES.find(d=>d.id===id||d.id+'-cache'===id);
const earned=(s,d)=>d.member==='Cael'||s.party?.includes(d.member);
const done=(s,id)=>!!s.field?.done?.[id];
const claimed=(s,d)=>done(s,d.secret?d.id+'-cache':d.id);
const fresh=()=>({version:1,done:{}});
const get=s=>s.field??=fresh();
const secretCount=FIELD_SITES.filter(d=>d.secret).length;
const installed=new WeakSet(),mapsCache=new WeakMap();
const speaker=d=>d.member,portrait=d=>d.member.toLowerCase();
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shell=(w,h)=>[R(0,0,w,1,'wall'),R(0,h-1,w,1,'wall'),R(0,1,1,h-2,'wall'),R(w-1,1,1,h-2,'wall')];
export const FIELD_DIALOGS={};
for(const d of FIELD_SITES){
 FIELD_DIALOGS[d.id+'-offer']=D(speaker(d),portrait(d),[d.line,d.secret?'Shall we open the hidden passage? It has nothing to do with our main route.':'Shall we record the clue for our own notes?'],d.id+'-use',options);
 FIELD_DIALOGS[d.id+'-locked']=D('Cael','cael',[d.member==='Taran'?'This is too heavy to shift alone. I should return with somebody strong enough.':'There is something strange here, but I cannot read it yet.']);
 FIELD_DIALOGS[d.id+'-done']=D('Cael','cael',[claimed({field:{done:{[d.id]:true}}},d)?d.memory:'We opened this passage. The hidden room awaits.']);
 FIELD_DIALOGS[d.id+'-memory']=D(speaker(d),portrait(d),[d.memory,'There is a small useful supply tucked beneath the old record.'],d.id+'-claim');
 FIELD_DIALOGS[d.id+'-empty']=D('Cael','cael',[d.memory,'We have already taken the supplies.']);
}
export function installFieldMaps(MAPS){
 if(installed.has(MAPS))return;installed.add(MAPS);
 for(const [i,d] of FIELD_SITES.entries()){
  const m=MAPS[d.map];if(!m)throw Error('Field map missing '+d.map);
  d.where=m.short;
  m.objects.push(R(d.x,d.y,1,1,d.kind,{fieldId:d.id}));
  m.inspect.push(I(d.id,d.x,d.y,d.label));
  if(d.secret){
   m.portals.push(P(d.id+'-entry',d.x,d.y,d.secret,6,9,d.room,{fieldRequires:d.id}));
   let w=13+(i%3),h=12;const objects=[R(2,1,2,2,'shelf'),R(w-4,2,2,2,'barrel'),R(2,6,2,2,'crystals'),R(6,2,1,1,'ledgerDesk'),R(5,6,3,2,'rug',{passable:true}),R(w-3,7,1,1,'lamp')];
   if(d.member==='Taran')objects.push(R(9,5,2,2,'barrel'));else objects.push(R(9,5,2,2,'glassObelisk'));
   MAPS[d.secret]={name:d.room,short:d.room,w,h,theme:'archive',region:'asterCave',floor:(i%3)+1,tone:d.member==='Taran'?[.98,.93,.83]:[.84,1.05,1.16],groundPalette:d.member==='Taran'?['#6a5b4d','#8a7964','#c4ad8d','#4b423d']:['#3e5764','#597980','#9cc4c4','#263b44'],walls:shell(w,h),objects,npcs:[],portals:[P(d.id+'-exit',6,10,d.map,d.x,d.y,d.map==='floodVillage'?'Brackenford':m.short,{fieldReturn:d.id})],inspect:[I(d.id+'-cache',6,2,'Open witness record and cache')],fieldChapter:d.chapter,indoor:true};
  }
 }
}
export const fieldPortalVisible=(s,p)=>!p.fieldRequires||done(s,p.fieldRequires);
export function fieldPortalGuard(s,p){if(p.fieldRequires&&!done(s,p.fieldRequires))return false;return null;}
// Pure saved-state geometry; the original map is never mutated by actions.
// Revisions are cached by map object and permanent field-open bit mask.
export function fieldMap(s,m){
 const sites=FIELD_SITES.filter(d=>d.map===s.map),opened=sites.filter(d=>done(s,d.id)&&d.secret);
 if(!opened.length&&!m.portals.some(p=>p.fieldRequires))return m;
 let key=opened.map(d=>d.id).join('|');let cache=mapsCache.get(m);if(!cache){cache=new Map();mapsCache.set(m,cache)}if(cache.has(key))return cache.get(key);
 const set=new Set(opened.map(d=>d.id)),objects=m.objects.filter(o=>!set.has(o.fieldId));
 for(const d of opened)if(d.park)objects.push(R(...d.park,1,1,d.kind,{fieldMoved:d.id}));
 const p={...m,objects,inspect:m.inspect.filter(a=>!set.has(a.id)),portals:m.portals.filter(a=>fieldPortalVisible(s,a)),revision:(m.revision||'')+':field:'+key};
 cache.set(key,p);return p;
}
export function fieldHint(s){if(s.dialog||s.menu||s.battle||s.victoryReceipt)return '';const t=FIELD_SITES.filter(d=>d.map===s.map&&earned(s,d)&&!done(s,d.id)).sort((a,b)=>Math.abs(s.hero.x-a.x)+Math.abs(s.hero.y-a.y)-Math.abs(s.hero.x-b.x)-Math.abs(s.hero.y-b.y))[0];return t&&Math.abs(s.hero.x-t.x)+Math.abs(s.hero.y-t.y)<=4?t.hint:'';}
const begin=(s,id)=>{s.dialog={id,line:0};s.event='Field discovery';return true};
export function fieldInteraction(s,id){
 const d=byId(id);if(!d)return null;
 // Only authentic current-map adjacent interaction; callers cannot invoke a
 // hidden reward through an unrelated NPC or arbitrary id.
 const cache=id.endsWith('-cache'),site=cache?d.secret:d.map,x=cache?6:d.x,y=cache?2:d.y;
 if(s.map!==site||Math.abs(s.hero.x-x)+Math.abs(s.hero.y-y)>1)return false;
 if(cache){if(!done(s,d.id))return false;return begin(s,claimed(s,d)?d.id+'-empty':d.id+'-memory');}
 if(!earned(s,d))return begin(s,d.id+'-locked');
 return begin(s,done(s,d.id)?d.id+'-done':d.id+'-offer');
}
export function fieldFinish(s,d,choice,id){
 const site=FIELD_SITES.find(x=>d.end===x.id+'-use'||d.end===x.id+'-claim');if(!site)return false;
 const f=get(s);
 if(d.end===site.id+'-use'){
  if(choice!=='inspect'||!earned(s,site)||done(s,site.id)||s.map!==site.map||Math.abs(s.hero.x-site.x)+Math.abs(s.hero.y-site.y)>1)return true;
  f.done[site.id]=true;if(!site.secret)grantLoot(s,site.loot);s.event=site.secret?'Hidden passage opened · '+site.room:'Field memory recorded · '+site.loot;return true;
 }
 if(!done(s,site.id)||claimed(s,site)||s.map!==site.secret||Math.abs(s.hero.x-6)+Math.abs(s.hero.y-2)>1)return true;
 f.done[site.id+'-cache']=true;grantLoot(s,site.loot,2);s.event='Field memory and supplies recovered · '+site.loot+' ×2';return true;
}
export function fieldValid(s){
 const f=s.field;if(f===undefined)return true;if(!f||f.version!==1||!f.done||Array.isArray(f.done)||Object.keys(f).some(k=>!['version','done'].includes(k)))return false;
 return Object.entries(f.done).every(([id,v])=>{const d=byId(id);return v===true&&d&&(id===d.id||d.secret&&id===d.id+'-cache'&&f.done[d.id]===true)});
}
export function fieldJournal(s){
 const visited=new Set([...(s.story?.visited||[]),s.map]);return FIELD_SITES.filter(d=>earned(s,d)&&visited.has(d.map)).map(d=>{
 const c=claimed(s,d),open=done(s,d.id),target=open&&d.secret?d.room:d.map;
 return {id:d.id,title:d.title,status:c?'completed':open?'active':'available',objective:c?d.memory:open?'Explore the opened passage and read the witness record inside.':'Bring '+d.member+' to the '+d.label.toLowerCase()+' and examine it.',where:open&&d.secret?d.room:(d.where||d.map),step:c?2:open?2:0,total:d.secret?2:1,reward:(d.secret?'Field memory · '+d.loot+' ×2':'Field memory · '+d.loot)};
 });
}
export function fieldTargets(s,id){const d=FIELD_SITES.find(x=>x.id===id);return !d?[]:done(s,d.id)&&d.secret?[{map:d.secret,id:d.id+'-cache'}]:[{map:d.map,id:d.id}];}
export function fieldMemories(s){return FIELD_SITES.filter(d=>claimed(s,d)).map(d=>({id:d.id,title:d.title,text:d.memory}));}
export function fieldMemoryPanel(s){
 const m=fieldMemories(s);return '<h3>Field memories</h3><p class="sqIntro">Clues your companions have discovered while exploring.</p>'+(m.length?m.map(d=>'<article class="sqCard"><h3>'+esc(d.title)+'</h3><p>'+esc(d.text)+'</p></article>').join(''):'<p class="tip">No field discoveries yet. Explore unusual markings, maps and heavy objects with your companions.</p>');
}
export function fieldAbilityPanel(s){
 return '<article class="storyQuestCard"><small>FIELD ABILITIES</small><h4>Explore with the party</h4><p>'+['Cael — decipher physical maps and route sketches.','Iona — reveal hidden magic and protected markings.','Taran — shift heavy obstacles and uncover passages.'].map((r,i)=>'<b>'+esc(r)+'</b>'+(i&&!s.party?.includes(i===1?'Iona':'Taran')?' · not recruited':' · available')).join('<br>')+'</p><p>These discoveries are optional. A contextual hint appears nearby; tap the object or Examine to use the ability.</p></article>';
}

