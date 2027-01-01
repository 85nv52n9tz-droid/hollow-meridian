// Optional map-making and Mossback scent trails. All progress is persistent;
// physical proximity and chapter gates are checked both on entry and finish.
import {mountOwned,isMounted} from './mossback.mjs';
import {memberInventory} from './party.mjs';
const site=(id,map,x,y,label,kind='slate')=>({id,map,x,y,label,kind});
const keeper=site('survey-keeper','floodVillage',12,13,'Surveyor Edda','npc');
const bearings=[
 site('survey-ferry-bearing','floodVillage',16,14,'Old flood-height stone','slate'),
 site('survey-salt-bearing','saltRoad',22,43,'Weathered milepost','sign'),
 site('survey-hill-bearing','briarhill',21,20,'Ridge sightline stone','slate')
];
const trails={
 hill:{name:'The keeper’s trail tin',where:'Briarhill',reward:{'Riverleaf seed':1,'Honey bun':1},sites:[site('scent-hill-start','briarhill',15,20,'Mossback scent · hedgerow','hoofprints'),site('scent-hill-follow','briarhill',21,24,'Fresh scent · fallen branch','hoofprints'),site('scent-hill-cache','briarhill',27,27,'Buried trail tin','barrel')],hint:'The Mossback noses along the lower paddock hedge.',follow:'It catches a trace of oiled leather farther east, below the old boundary walk.',cache:'The animal stops by a patch of disturbed soil on the southeast grass. A battered tin is beneath the surface.'},
 road:{name:'The salt-road provision cache',where:'Salt Road',reward:{'River glass':1,'River tonic':1},sites:[site('scent-road-start','saltRoad',20,42,'Mossback scent · verge','hoofprints'),site('scent-road-follow','saltRoad',25,43,'Fresh scent · roadside stones','hoofprints'),site('scent-road-cache','saltRoad',28,41,'Buried provision cache','barrel')],hint:'The Mossback catches a scent on the southern road verge, near an old sign.',follow:'A line of shallow scuffs leads east along the open path.',cache:'Near the last roadside stones, the Mossback pauses above a tucked-away waterproof sack.'}
};
const contacts=new Map([[keeper.id,{site:keeper,type:'keeper'}],...bearings.map((s,i)=>[s.id,{site:s,type:'bearing',i}]),...Object.entries(trails).flatMap(([key,t])=>t.sites.map((s,i)=>[s.id,{site:s,type:'scent',key,i}]))]);
const cart=s=>s.surveyTrails?.cart||0, progress=(s,k)=>s.surveyTrails?.scents?.[k]||0;
const state=s=>s.surveyTrails??={version:1,cart:0,scents:{}};
const open=(s,i)=>i===0?(s.story?.step>=6):i===1?(!!s.story.river?.completed&&s.story.chapter2?.stage>=1):!!s.story.chapter2?.complete&&s.story.chapter3?.stage>=1;
const visited=(s,m)=>s.map===m||s.story?.visited?.includes(m);
const visible=(s,e)=>{
 if(e.type==='keeper')return open(s,0);
 if(e.type==='bearing')return cart(s)>=e.i+1&&open(s,e.i);
 if(!mountOwned(s)||!s.story?.visited?.includes(e.site.map))return false;
 return e.i===0||progress(s,e.key)>=e.i;
};
const here=(s,e)=>e&&visible(s,e)&&s.map===e.site.map&&Math.abs(s.hero.x-e.site.x)+Math.abs(s.hero.y-e.site.y)<=1;
const free=s=>!s.menu&&!s.dialog&&!s.battle&&!s.victoryReceipt;
const D=(speaker,portrait,lines,options=null)=>({speaker,portrait,lines,...(options?{options}:{})});
const accept=(label)=>[{id:'accept',label},{id:'leave',label:'Not now'}];
export const SURVEY_DIALOGS={
 'survey-offer':D('Edda','sera',['The flood changed the safe routes, and the old map is no longer trustworthy. I need a real cartographer, not someone copying a ledger.','First, inspect the flood-height stone east of my stall. Later, if your journey takes you along Salt Road and through Briarhill, record their old bearings. This is entirely optional.'],accept('Sketch the three bearings')),
 'survey-progress':D('Edda','sera',['Follow the next known bearing in your Journal. Some routes are still beyond the journey you have opened; there is no hurry.']),
 'survey-report':D('Edda','sera',['Three real landmarks, each checked on foot. Your notes identify the flood height, the southern track and the dry ridge. I can mark a reliable route for the local travellers.','Take two crowns and a few provisions for the next journey. The marks stay in your route notes.'],accept('Hand over the finished survey')),
 'survey-done':D('Edda','sera',['I have your survey in my ledger. The notes stay in your Journal; the road is yours to explore.']),
 'survey-out-of-order':D('Cael','cael',['This mark belongs to the next leg of Edda’s survey. Check your current bearing first.']),
 'survey-foot':D('Cael','cael',['Mossback could follow this scent. Mount your companion outdoors, then examine the trail again.']),
 'survey-spent':D('Cael','cael',['We have already recorded this clue or recovered this cache. Nothing remains to collect.'])
};
const descriptions=[
 ['The etched line sits just above the repaired riverbank. It tells me where the flood reached, and which crossing remains above water.','I record the height and the road direction in Edda’s route notes.'],
 ['The weathered milepost points along the southern approach. Its worn inscription confirms a dry track between the old road and the mill.','A second bearing makes the survey useful beyond Brackenford.'],
 ['From this low ridge stone I can align the hill boundary with the valley road. The dry ridge offers an important point of reference in wet weather.','The third bearing completes the route survey. Return to Edda when convenient.']
];
bearings.forEach((b,i)=>SURVEY_DIALOGS['survey-bearing-'+i]=D('Cael','cael',descriptions[i],accept('Record this bearing')));
for(const [key,t] of Object.entries(trails)){
 SURVEY_DIALOGS['scent-'+key+'-0']=D('Cael','cael',[t.hint,'Let the Mossback follow the scent, then examine the next trace on the physical path.'],accept('Follow the scent'));
 SURVEY_DIALOGS['scent-'+key+'-1']=D('Cael','cael',[t.follow,'The Journal now points to the likely resting place; walk there and inspect the cache.'],accept('Record the fresh trace'));
 SURVEY_DIALOGS['scent-'+key+'-2']=D('Cael','cael',[t.cache,'Recover the modest supplies? This is a one-time discovery, not a renewable source.'],accept('Recover the buried supplies'));
}
const begin=(s,id)=>{s.dialog={id,line:0};s.event='Conversation';return true};
export function surveyInteraction(s,id){
 const e=contacts.get(id);if(!e)return null;
 if(!free(s)||!here(s,e))return false;
 if(e.type==='keeper')return begin(s,cart(s)===0?'survey-offer':cart(s)===4?'survey-report':cart(s)===5?'survey-done':'survey-progress');
 if(e.type==='bearing')return begin(s,cart(s)>e.i+1?'survey-spent':cart(s)===e.i+1?'survey-bearing-'+e.i:'survey-out-of-order');
 if(progress(s,e.key)>e.i)return begin(s,'survey-spent');
 if(!mountOwned(s)||e.i<2&&!isMounted(s))return begin(s,'survey-foot');
 return begin(s,'scent-'+e.key+'-'+e.i);
}
const grant=(s,items,crowns=0)=>{
 const bag=memberInventory(s,'cael');if(!bag||!Number.isSafeInteger(s.hero.gold)||!Number.isSafeInteger(s.hero.gold+crowns)||Object.entries(items).some(([k,n])=>!Number.isSafeInteger((bag[k]||0)+n)))return false;
 for(const [id,n] of Object.entries(items))bag[id]=(bag[id]||0)+n;s.hero.gold+=crowns;return true;
};
export function surveyFinish(s,d,choice,id){
 if(!Object.hasOwn(SURVEY_DIALOGS,id))return false;
 if(choice!=='accept'||s.menu||s.battle||s.victoryReceipt)return true;
 if(id==='survey-offer'&&cart(s)===0&&here(s,contacts.get(keeper.id))){state(s).cart=1;s.event='Optional survey accepted · Three Bearings';return true}
 if(id==='survey-report'&&cart(s)===4&&here(s,contacts.get(keeper.id))&&grant(s,{'Honey bun':1},2)){state(s).cart=5;s.event='Three Bearings complete · 2 crowns and Honey bun';return true}
 let b=/^survey-bearing-([0-2])$/.exec(id);if(b){let i=Number(b[1]);if(cart(s)===i+1&&here(s,contacts.get(bearings[i].id))){state(s).cart=i+2;s.event='Bearing recorded · '+bearings[i].label;}return true}
 let p=/^scent-(hill|road)-([0-2])$/.exec(id);if(p){let key=p[1],i=Number(p[2]),t=trails[key];if(progress(s,key)===i&&here(s,contacts.get(t.sites[i].id))&&mountOwned(s)&&(i===2||isMounted(s))&&(i!==2||grant(s,t.reward))){state(s).scents[key]=i+1;s.event=i===2?'Mossback cache recovered · '+Object.entries(t.reward).map(([k,n])=>n+' '+k).join(' · '):'Mossback scent recorded · '+t.name;}return true}
 return true;
}
export function surveyValid(s){
 let z=s.surveyTrails;if(z===undefined)return true;
 return !!z&&!Array.isArray(z)&&z.version===1&&Number.isInteger(z.cart)&&z.cart>=0&&z.cart<=5&&!!z.scents&&typeof z.scents==='object'&&!Array.isArray(z.scents)&&Object.entries(z.scents).every(([k,n])=>Object.hasOwn(trails,k)&&Number.isInteger(n)&&n>=1&&n<=3&&mountOwned(s));
}
const cache=new WeakMap();
export function surveyMap(s,m){
 const entries=[...contacts.values()].filter(e=>e.site.map===s.map&&visible(s,e));if(!entries.length)return m;
 let key=entries.map(e=>e.site.id+(e.type==='bearing'?(cart(s)>e.i+1?'!':''):e.type==='scent'?(progress(s,e.key)>e.i?'!':''):'')).join(',');
 let c=cache.get(m);if(!c){c=new Map;cache.set(m,c)}if(c.has(key))return c.get(key);
 let npcs=[...m.npcs],inspect=[...m.inspect],objects=[...m.objects];
 for(const e of entries){const {site:p}=e;
  if(e.type==='keeper'){npcs.push({id:p.id,x:p.x,y:p.y,name:p.label,palette:'sera',patrol:[]});continue;}
  const recorded=e.type==='bearing'?cart(s)>e.i+1:progress(s,e.key)>e.i;
  inspect.push({id:p.id,x:p.x,y:p.y,label:recorded?(e.type==='scent'&&e.i===2?'Recovered cache':'Recorded · '+p.label):p.label});
  objects.push({x:p.x,y:p.y,w:1,h:1,kind:e.type==='scent'&&e.i===2&&recorded?'hoofprints':p.kind,passable:true});
 }
 const o={...m,npcs,inspect,objects,revision:(m.revision||'')+':survey:'+key};c.set(key,o);return o;
}
const nextCart=s=>cart(s)>=1&&cart(s)<=3?bearings[cart(s)-1]:keeper;
export function surveyJournal(s){
 let out=[];const n=cart(s);if(!n&&open(s,0)&&visited(s,keeper.map))out.push({id:'survey-three-bearings',title:'Three Bearings',category:'optional',status:'available',objective:'Meet Surveyor Edda in Brackenford.',where:'Brackenford',step:0,total:4,reward:'Recorded route notes'});
 if(n){let p=nextCart(s);out.push({id:'survey-three-bearings',title:'Three Bearings',category:'optional',status:n===5?'completed':'active',objective:n===5?'Survey completed: flood height, southern route, dry ridge.':n===4?'Return to Surveyor Edda with all three bearings.':open(s,n-1)?'Inspect '+p.label+'.':'Continue your main journey until the next route opens.',where:n===5||n===4?'Brackenford':n===1?'Brackenford':n===2?'Salt Road':'Briarhill',step:Math.min(n,4),total:4,reward:'2 crowns · Honey bun · recorded route notes'});}
 for(const [k,t] of Object.entries(trails)){let n=progress(s,k);if(!n)continue;out.push({id:'mossback-scent-'+k,title:t.name,status:n===3?'completed':'active',objective:n===3?'Recovered and recorded the one-time cache.':n===1?'With Mossback mounted, examine the next scent trace.':'Find and physically recover the buried supplies.',where:t.where,step:n,total:3,reward:Object.entries(t.reward).map(([k,v])=>v+' × '+k).join(' · ')});}
 return out;
}
export function surveyTargets(s,id){
 if(id==='survey-three-bearings'&&cart(s)===0&&open(s,0)&&visited(s,keeper.map))return [{map:keeper.map,id:keeper.id}];
 if(id==='survey-three-bearings'&&cart(s)>0&&cart(s)<5){const p=nextCart(s);return (cart(s)===4||open(s,cart(s)-1))&&visited(s,p.map)?[{map:p.map,id:p.id}]:[];}
 let k=id?.replace('mossback-scent-','');if(Object.hasOwn(trails,k)&&progress(s,k)>0&&progress(s,k)<3){const p=trails[k].sites[progress(s,k)];return [{map:p.map,id:p.id}];}
 return [];
}
