// Progressive onboarding: always derived from canonical milestones and first
// uses. Existing quest completion toast provides the single notification queue;
// no forced modal, timed gate, currency or progression mutation.
import {knowledgeUnlocked} from './creature-knowledge.mjs';
const began=(s,n)=>!!(s.story?.['chapter'+n]?.stage>=1);
const complete=(s,n)=>n===1?s.story?.river?.completed===true:s.story?.['chapter'+n]?.complete===true;
const joined=(s,name)=>s.party?.includes(name);
const has=s=>s&&Object.keys(s).length>0;
const keys=[
 ['walk','FIELD GUIDE','Find your footing','Tap a floor tile to walk or drag the stick. Tap a person or doorway to approach. Journal shows the next objective.',s=>s.story?.step>=1],
 ['iona','PARTY JOINED','Iona joined','In combat, each traveller takes a turn. Iona’s Ward protects and strikes. She can also reveal hidden magical markings when you find them.',s=>joined(s,'Iona')],
 ['first-combat','FIELD GUIDE','Your first encounter','Check Party to see health and skills. Use Bag or Gear to inspect equipment; each traveller carries their own items.',s=>!!s.encounterDone||s.lastBattle?.outcome==='victory'],
 ['taran','PARTY JOINED','Taran joined','Taran can Guard in battle and shift heavy obstacles in the world. Watch nearby field hints; use Talk / Examine on the object.',s=>joined(s,'Taran')],
 ['roam-v25','FIELD GUIDE','Roaming creatures','Watch the road for visible monsters. Approach or tap one to enter the battle, or give it room and continue travelling. Normal loot still comes from actual victories.',s=>Object.values(s.ecology||{}).some(p=>p?.route)],
 ['fish-v26','FIELD GUIDE','Learn to fish','Meet Bess in Brackenford. Use a rod and bait at a marked water bank, watch the bobber, hook the fish, then hold and release to control tension. Fish can heal, be sold or cooked.',s=>s.story?.river?.stage>=2],
 ['survey-v26','FIELD GUIDE','A cartographer’s route','Meet Surveyor Edda in Brackenford for optional bearings. Discover each actual landmark; your Journal records the route.',s=>s.story?.step>=6],
 ['farmland','FIELD GUIDE','The allotment','Optional growing uses real seeds. Water a planted crop; a paid inn rest advances one growing day. Harvest when ripe.',s=>!!s.farm],
 ['field','FIELD GUIDE','First field discovery','A companion can read, reveal or move special objects. Journal → Memories records the clues; optional passages use real map doors.',s=>has(s.field?.done)],
 ['towns','FIELD GUIDE','Return to familiar places','People remember what you accomplished. Revisit the town to meet returning residents and see the changes.',s=>complete(s,1)],
 ['recovery','FIELD GUIDE','Recover and try again','After a defeat, regroup at a known checkpoint with a small recovery fee. Your story and gear stay intact; rest or prepare before trying again.',s=>(s.recovery?.count||0)>0],
 ['chapter-two','UNLOCKED','Read the enemy’s stance','From this chapter, read armour and surge warnings. Counter, Ward or Guard breaks or protects; use charged moves on an exposed foe. Target healers before they mend allies.',s=>began(s,2)],
 ['restoration-v25','FIELD GUIDE','Hands-on restoration','Eligible forge recipes offer a guided workbench restoration. Follow the material and fitting clues, then collect once; normal upgrades remain available.',s=>began(s,2)],
 ['choices','FIELD GUIDE','Different solutions','You can pursue a repair, agreement or a different real route. Your chosen route is recorded; none is required to finish the main chapter.',s=>has(s.depthWorld?.quests)||!!s.depthWorld?.puzzles?.['depth-bridge']?.known],
 ['plates-v26','FIELD GUIDE','Break a creature’s armour','Some armoured wild creatures let you strike their plates. Every plate strike costs one normal turn. Break it to expose the creature and earn a common material on victory; it is never required.',s=>began(s,3)],
 ['boss-phase','FIELD GUIDE','Changing boss pressure','A strong foe can change its tactics as its health falls. Recheck its stance and upcoming reply instead of repeating the same move. Some foes aim a line surge at a battle rank. Move to an adjacent rank for one turn, or defend or interrupt.',s=>began(s,3)],
 ['creatures','UNLOCKED','Creature notebook','Observe regional foes in real encounters. Journal → Memories records useful patterns and materials you actually discover.',knowledgeUnlocked],
 ['mystery','FIELD GUIDE','A recurring mark','The matching survey marks have their own record. Investigate them when you find them; Journal records clues already seen.',s=>has(s.depthWorld?.clues)],
 ['puzzles','FIELD GUIDE','Open a physical passage','Optional side paths use real mechanisms and clues. Inspect their controls in order; the main road remains open.',s=>Object.values(s.depthWorld?.puzzles||{}).some(p=>p?.known)],
 ['travel-window-v25','FIELD GUIDE','Plan the tide crossing','At eligible camps, inns or tide lookouts, select the coast’s water level. The upper road stays open. The natural clock determines daylight and moonlight; changing tide never advances time, rests, heals or grows crops.',s=>began(s,5)],
 ['shelter-v25','FIELD GUIDE','A growing expedition refuge','At Saltwind, an optional helper quest opens a small travelling refuge. Recruit helpers for familiar paid rest, workshop and camp services; no passive income or forced story gates.',s=>began(s,5)],
 ['camp','UNLOCKED','Trailcraft','At a camp, cook using supplies from your bags, or share a companion memory. Only one battle meal can be active.',s=>s.camping?.unlocked===true],
 ['mount','UNLOCKED','Mossback companion','Ride outdoors where safe. Map → Fast travel offers paid visits to already-discovered towns through the Mosskeeper.',s=>s.mount?.stage===5],
 ['hunt','FIELD GUIDE','Optional hunt discovered','Follow the physical clues in Journal → Optional. Hunt discoveries are local; they never block the main story.',s=>Object.values(s.hunts?.progress||{}).some(n=>n>0)],
 ['mastery-intro','FIELD GUIDE','Weapon mastery introduced','Party → Skills records practice from distinct earned victories. Training still needs the practice mentor; no need to grind repeats.',s=>s.mastery?.introduced===true],
 ['mastery-trained','UNLOCKED','Weapon mastery trained','Your trained weapons can refine existing Specials. Check Party → Skills for marks, rank, and the next milestone.',s=>s.mastery?.training===3],
 ['paths','UNLOCKED','Character paths','Mentor Vessa allows a personal path choice at level 5; rank improves at level 12. Review your choice under Party → Skills.',s=>s.buildDepth?.buildTaught===true],
 ['roads','FIELD GUIDE','People on the road','Some travellers need help. Talk to them and choose a real solution; these events do not repeat or replace the main road.',s=>Object.keys(s.depthWorld?.quests||{}).some(k=>k.startsWith('depth-road-'))],
 ['temper','UNLOCKED','Weapon tempering','At the temperer, spend 3 crowns and an iron scrap to finish an equipped weapon. The effect follows that weapon while owned and equipped.',s=>s.buildDepth?.temperTaught===true],
 ['scent-v26','FIELD GUIDE','Follow Mossback’s scent','After earning Mossback’s trust, find ground traces in visited places. Mount up before examining a scent trail. Caches are one-time optional discoveries.',s=>s.mount?.stage===5],
 ['bond-ready','FIELD GUIDE','Shared practice','At eligible road camps, companions can undertake a short joint lesson. Finish the real field practice to unlock its technique.',s=>complete(s,4)&&s.camping?.unlocked===true],
 ['bond-lantern','UNLOCKED','Lantern Cut','Cael and Iona can spend 100 shared Team charge once per battle when both are living. It does not spend personal charge.',s=>s.bonds?.progress?.['bond-lantern']===3],
 ['bond-guard','UNLOCKED','Ferryman’s Brace','Cael and Taran may now use their joint technique with a full Team charge, once per battle while both are living.',s=>s.bonds?.progress?.['bond-guard']===3],
 ['bond-restorative','UNLOCKED','Harbour Shelter','Iona and Taran can protect the party with a full Team charge. Both companions must be living; once per battle.',s=>s.bonds?.progress?.['bond-restorative']===3],
 ['socket','UNLOCKED','Relic sockets','Lapidary Senn offers reusable stones. One socket per traveller; you can recover a stone and place it elsewhere. Gear displays the effect.',s=>s.buildDepth?.gemIssued===true]
];
const byId=new Map(keys.map(r=>[r[0],r]));
const eligible=s=>keys.filter(r=>r[4](s));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const idle=s=>!s.dialog&&!s.menu&&!s.battle&&!s.victoryReceipt;
export function guideValid(s){const g=s.guide;if(g===undefined)return true;return !!g&&g.version===1&&Object.keys(g).every(k=>['version','seen','migrationPending'].includes(k))&&Array.isArray(g.seen)&&g.seen.every(id=>byId.has(id))&&new Set(g.seen).size===g.seen.length&&typeof g.migrationPending==='boolean';}
export function guideNotices(s){
 if(!guideValid(s))return [];
 if(!s.guide){
   // Older saves already know their earlier systems. Preserve their progress
   // without forcing fifteen retrospective tutorial banners.
   const migrated=s.story?.step>=2;
   s.guide={version:1,seen:migrated?eligible(s).map(r=>r[0]):[],migrationPending:migrated};
 }
 if(!idle(s))return [];
 const g=s.guide;if(g.migrationPending){g.migrationPending=false;return [{id:'guide:welcome',label:'FIELD GUIDE',title:'Your journey continues',detail:'Your progress is preserved. Pause → Field guide lists the systems available so far; Journal records new discoveries.'}]}
 const r=eligible(s).find(r=>!g.seen.includes(r[0]));if(!r)return [];
 g.seen.push(r[0]);return [{id:'guide:'+r[0],label:r[1],title:r[2],detail:r[3]}];
}
const basic='<section class="guideSection"><h3>Explore the world</h3><ul class="journalList"><li>Tap a floor tile or drag the thumbstick to walk. Tap a person or door to approach and interact.</li><li>Talk / Examine uses the closest visible object. Journal shows the current objective; optional quests never block the main route.</li><li>Map shows discovered locations, not undiscovered shortcuts. The game autosaves on this device.</li></ul></section>';
const battle=s=>'<section class="guideSection"><h3>Turns, skills and gear</h3><p>Attack with the active traveller and choose an eligible target. '+(began(s,2)?'Watch armour, exposure and surge warnings; use Counter, Ward or Guard to respond. ':joined(s,'Iona')?'Iona can use Ward to protect herself and deal damage. ':'')+'Each traveller owns their own gear and healing supplies. Use Food when needed, and retreat if the party cannot continue. '+(began(s,2)?'Personal magic and Specials cost full personal charge; Team techniques use shared charge.':'Attacks build charge for later skills.')+'</p><p class="guideMuted">Party → Skills shows the exact charge and next skill milestone. Gear is where you equip owned items. None of the later enhancements are required to explore.</p></section>';
const later='<section class="guideSection"><h3>Optional discovery</h3><p>Speak to residents and examine physical clues. Some problems can be repaired or resolved by talking rather than fighting. Optional paths may open after a real puzzle or companion action. Roadside encounters happen once, and matching survey marks can be recorded across regions.</p><p class="guideMuted">Follow the current main objective in Journal. New optional discoveries appear as you meet them.</p></section>';
export function guidePanel(s){
 const groups=eligible(s).filter(r=>!['walk','first-combat','iona','taran'].includes(r[0]));
 const cards=groups.map(r=>'<article class="guideCard"><small>'+esc(r[1])+'</small><h4>'+esc(r[2])+'</h4><p>'+esc(r[3])+'</p></article>').join('');
 const companions=(joined(s,'Iona')||joined(s,'Taran'))?'<section class="guideSection"><h3>Travel with companions</h3><p>Cael can decipher route sketches.'+(joined(s,'Iona')?' Iona reveals hidden magical markings.':'')+(joined(s,'Taran')?' Taran shifts heavy objects.':'')+' Work with them when a nearby hint appears.</p></section>':'';
 return '<div class="guideShell">'+basic+(joined(s,'Iona')||s.encounterDone?battle(s):'')+companions+(complete(s,1)?later:'')+(cards?'<section class="guideSection"><h3>What you have learned</h3><div class="guideCards">'+cards+'</div></section>':'')+'<p class="tip">Keep following the current story. Later systems will be introduced at their own milestones; they are not needed before then. Return here at any time.</p></div>';
}
