import {futureMountOwned,mountedFuture,selectedFuture,futureOutdoor,futureCanMount,futureSetMounted,futureEnsureMountContext,futureSpeed} from './future-mounts.mjs';
// The Mossback is an earned animal companion, not a party member or inventory item.
// This optional priority quest never participates in main-story guards.
export const MOUNT_SCHEMA=1;
export const MOSSBACK_SPEED=1.45;
export const MOSSBACK_QUEST_ID='mossback';
const CONTACTS=Object.freeze({
 mosskeeper:{map:'briarhill',x:10,y:21},
 mossTrack:{map:'mossfen',x:19,y:21},
 mossRescue:{map:'mossfen',x:37,y:10},
 mossTrust:{map:'briarhill',x:12,y:20}
});
const outdoorIds=new Set(['town','trail','floodVillage','reedMarsh','saltRoad','saltMill','mountainPass','briarhill','mossfen','briarRoad','briarfield','briarPass','briarVale','greenway','briartown','highlandRoad','highmarket','observatory','coastRoad','saltwind','coastReach','solaceRoad','solace','solaceReach','dawnRoad','dawnwatch','dawnReach']);
const indoorRegions=new Set(['asterCave','underworks','briarCave']);
const outdoorThemes=new Set(['town','trail','briarhill','mossfen','field','road','village','mountain','forest','fen','woodland']);
export const mountOwned=s=>s.mount?.stage===5;
export const isMounted=s=>mountOwned(s)&&s.mount.mounted===true;
// Keep legacy Mossback-only predicates for scent trails and the coach network.
export const anyMountOwned=s=>mountOwned(s)||futureMountOwned(s);
export const anyMounted=s=>isMounted(s)||mountedFuture(s);
export const activeMountName=s=>selectedFuture(s)?.name||'Mossback';
export const activeMountId=s=>selectedFuture(s)?.id||'mossback';
const blank=()=>({schema:MOUNT_SCHEMA,stage:0,mounted:false});
const mountState=s=>s.mount??=blank();
export function mossbackValid(s){
 const m=s.mount;if(m===undefined)return true;
 return !!m&&!Array.isArray(m)&&m.schema===MOUNT_SCHEMA&&Number.isInteger(m.stage)&&m.stage>=0&&m.stage<=5&&typeof m.mounted==='boolean'&&(!m.mounted||m.stage===5)&&(!Object.hasOwn(m,'resumeAfterBattle')||typeof m.resumeAfterBattle==='boolean'&&(!m.resumeAfterBattle||m.stage===5));
}
function outdoors(s,map=s.map){
 const future=futureOutdoor(s,map);if(future!==null)return future;
 if(typeof map==='string')return outdoorIds.has(map);
 if(!map||indoorRegions.has(map.region)||map.indoor===true||map.outdoor===false||/cave|vault|interior/i.test((map.region??'')+' '+(map.theme??'')))return false;
 return map.outdoor===true||outdoorThemes.has(map.theme)||outdoorIds.has(s.map);
}
const mustDismount=s=>!!(s.battle||s.victoryReceipt||s.cinema||s.storyCinema||s.storyScene);
// Ordinary outdoor dialogue pauses movement without removing the mount.
const unsafe=s=>mustDismount(s)||!!s.dialog;
export function canMount(s,map=s.map){return selectedFuture(s)?futureCanMount(s,map,outdoors(s,map)):mountOwned(s)&&outdoors(s,map)&&!unsafe(s)&&!s.menu;}
export function setMounted(s,wanted,map=s.map){
 if(typeof wanted!=='boolean')return false;
 if(selectedFuture(s))return futureSetMounted(s,wanted,map,outdoors(s,map));
 if(!mountOwned(s))return false;
 if(wanted&&!canMount(s,map))return false;
 const m=mountState(s);delete m.resumeAfterBattle;if(m.mounted===wanted)return true;
 m.mounted=wanted;s.event=wanted?'Mossback is carrying the party.':'Dismounted safely.';
 return true;
}
export function toggleMount(s,map=s.map){return setMounted(s,!anyMounted(s),map);}
export function ensureMountContext(s,map=s.map){
 if(selectedFuture(s))return futureEnsureMountContext(s,map,outdoors(s,map));
 if(!mountOwned(s))return false;
 const m=s.mount;
 if(!outdoors(s,map)){const changed=m.mounted||!!m.resumeAfterBattle;m.mounted=false;delete m.resumeAfterBattle;return changed;}
 // Keep the rider's intent through battle and the reward screen, never
 // creating a mount for someone who entered combat on foot.
 if(s.battle||s.victoryReceipt){
  if(!m.mounted)return false;
  m.mounted=false;m.resumeAfterBattle=true;return true;
 }
 if(mustDismount(s)){if(!m.mounted)return false;m.mounted=false;return true;}
 if(m.resumeAfterBattle){delete m.resumeAfterBattle;m.mounted=true;return true;}
 return false;
}
// This multiplier should be applied to the real traversal cadence (not only art).
// Integer grid steps and collision remain authoritative in the world engine.
export const mountSpeed=(s,map=s.map)=>mountedFuture(s)?futureSpeed(s,map,outdoors(s,map)):isMounted(s)&&outdoors(s,map)&&!unsafe(s)?MOSSBACK_SPEED:1;
const d=(speaker,lines,end=null,options=null)=>({speaker,portrait:speaker==='Cael'?'cael':speaker==='Mossback'?null:'sera',lines,...(end?{end}:{}),...(options?{options}:{})});
const opt=(id,label)=>({id,label});
export const MOSSBACK_DIALOGS={
 mossOffer:d('Mosskeeper',['The old paddock gate was left open in the storm. My young Mossback followed the scent of marsh reeds and has not returned.','Find its broad hoofprints by the Mossfen track. Don’t chase it; Mossbacks remember fear. Will you help?'],'mossAccept',[opt('accept','Find the missing Mossback'),opt('leave','Not yet')]),
 mossSearch:d('Mosskeeper',['From the western entrance of Mossfen, follow the track east to the narrow bridge. Inspect the muddy hoofprints just north of the bridge.']),
 mossTrackEarly:d('Cael',['Broad prints mark the wet ground. Someone in Briarhill may know what made them.']),
 mossTrackFind:d('Cael',['Four broad hoofprints press into the mud. One deeper impression marks a struggle.','A snagged strand of green fur points toward the northeast bend. The creature must be close.'],'mossTracked'),
 mossTrackAgain:d('Cael',['The trail points to the northeast bend of Mossfen.']),
 mossRescueEarly:d('Cael',['Something rustles behind the brush. The hoofprints are southwest of here, just north of the narrow bridge. Inspect them first.']),
 mossRescueFind:d('Mossback',['A shaggy animal backs into the reeds. A broken branch has caught the harness around its shoulder.','It needs room to see that you mean no harm.'],'mossRescued',[opt('free','Speak softly and untangle the branch'),opt('leave','Give it more space')]),
 mossRescueAgain:d('Cael',['The broken harness lies loose on the ground. The Mossback has found its footing and can follow the path home.']),
 mossReport:d('Mosskeeper',['You found it! I was afraid it would wander into the deeper fen.','Take a little time with it in the paddock. Let it smell your hand, then offer a reed apple. It brings its own trust; no coin can buy that.'],'mossReported'),
 mossTrustEarly:d('Mosskeeper',['The paddock is quiet. I would rather wait until we know our Mossback is safe.']),
 mossTrustFind:d('Cael',['The Mossback noses your palm, then leans forward for the reed apple from the keeper. You stroke its mossy ruff.','It lowers its shoulders and lets you settle the padded riding harness. The keeper smiles: it has chosen the party.'],'mossTrusted',[opt('bond','Accept the Mossback’s trust'),opt('leave','Come back when it is ready')]),
 mossTrustReady:d('Mosskeeper',['Your Mossback is back in the paddock. Approach it and offer the reed apple.']),
 mossTrustRepeat:d('Mosskeeper',['It knows your voice now. Call your Mossback outdoors to ride; dismount before heading inside or into battle.']),
 mossOwned:d('Mosskeeper',['The Mossback has chosen you. It will wait whenever the road becomes unsafe.','When you ride the Mossback, watch for scent marks near the Briarhill paddock and the southern Salt Road. Examine them while mounted, then follow the fresh trace. Any buried supplies are a one-time find.'])
};
const near=(s,id)=>{const c=CONTACTS[id];return c&&s.map===c.map&&Math.abs(s.hero.x-c.x)+Math.abs(s.hero.y-c.y)<=1;};
function dialog(s,id){s.dialog={id,line:0};s.event='Conversation';return true;}
export function mossbackInteraction(s,id){
 if(!Object.hasOwn(CONTACTS,id))return null;
 if(s.menu||s.dialog||s.battle||s.victoryReceipt||!near(s,id))return false;
 const stage=s.mount?.stage??0;
 if(id==='mosskeeper')return dialog(s,stage===0?'mossOffer':stage===3?'mossReport':stage===4?'mossTrustReady':stage===5?'mossOwned':'mossSearch');
 if(id==='mossTrack')return dialog(s,stage===0?'mossTrackEarly':stage===1?'mossTrackFind':'mossTrackAgain');
 if(id==='mossRescue')return dialog(s,stage<2?'mossRescueEarly':stage===2?'mossRescueFind':'mossRescueAgain');
 return dialog(s,stage<4?'mossTrustEarly':stage===4?'mossTrustFind':'mossTrustRepeat');
}
const finishers={
 mossOffer:{from:0,to:1,contact:'mosskeeper',choice:'accept',event:'Priority quest accepted · The Gate Left Open'},
 mossTrackFind:{from:1,to:2,contact:'mossTrack',event:'Found the Mossback’s track. Follow it northeast.'},
 mossRescueFind:{from:2,to:3,contact:'mossRescue',choice:'free',event:'Mossback freed. Return to the keeper in Briarhill.'},
 mossReport:{from:3,to:4,contact:'mosskeeper',event:'Mossback is safely home. Visit the paddock and earn its trust.'},
 mossTrustFind:{from:4,to:5,contact:'mossTrust',choice:'bond',event:'Priority quest complete · Mossback joined you as a riding companion.'}
};
export function mossbackFinishDialogue(s,d,choice,id){
 if(!Object.hasOwn(MOSSBACK_DIALOGS,id))return false;
 const f=finishers[id];if(!f)return true;
 if((s.mount?.stage??0)!==f.from||!near(s,f.contact)||(f.choice&&choice!==f.choice))return true;
 const m=mountState(s);m.stage=f.to;m.mounted=false;s.event=f.event;return true;
}
const steps=[
 ['Inspect the muddy hoofprints just north of Mossfen’s western bridge.','Mossfen'],
 ['Follow the tracks northeast and free the trapped Mossback.','Mossfen'],
 ['Return to the Mosskeeper to report the rescue.','Briarhill'],
 ['Visit the paddock, offer the reed apple and earn its trust.','Briarhill'],
 ['The Mossback trusts you and will carry your party outdoors.','Briarhill']
];
export function mossbackJournal(s){
 const stage=s.mount?.stage??0;if(!stage)return [];
 const [objective,where]=steps[stage-1];
 return [{id:MOSSBACK_QUEST_ID,title:'The Gate Left Open',category:'priority',status:stage===5?'completed':'active',objective,where,step:Math.min(stage,4),total:4,reward:'Mossback · outdoor riding companion'}];
}

// Native scene art uses this descriptor. The inspect marker remains responsible
// for interaction so the animal cannot create a duplicate free interaction.
export function mossbackAnimalEntities(s){
 const stage=s.mount?.stage??0;
 if(s.map==='mossfen'&&stage<3)return [{id:'mossRescue',x:37,z:10,pal:'mossback',animal:true,dir:'down',walk:false,label:'Mossback'}];
 if(s.map==='briarhill'&&stage>=3&&stage<5)return [{id:'mossTrust',x:12,z:20,pal:'mossback',animal:true,dir:'right',walk:false,label:'Mossback'}];
 return [];
}
