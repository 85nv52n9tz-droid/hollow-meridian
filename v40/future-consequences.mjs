// Actual choice-aware settlement aftermath. Existing storyline choices remain
// authoritative; they affect a revisit conversation and a safe physical visual.
// No new affinity rank, XP, rewards, gear or required quest.
import {FUTURE_CHAPTERS} from './future-data.mjs';
const refs=new Map,byN=new Map;
const dirs=[[1,0],[-1,0],[0,1],[0,-1]],hit=(r,x,y)=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h;
const secureKinds=['ledgerDesk','chartDesk','barrel','flowers','bench','garden','lamp'];
export const FUTURE_CONSEQUENCE_DIALOGS={};
// Custom chapter outcome details can be overlaid independently by authors.
const CUSTOM={"8":{"seal_original":{"speaker":"Tess","line":"The original stays in our locked drawer. The bridge can open without exposing a single household.","object":"ledgerDesk"},"copy_route":{"speaker":"Tess","line":"The route copy is on the public desk. Travellers can find their way without knowing whose token it was.","object":"chartDesk"}}};
function endings(c,q,opt,i,custom){
 if(custom?.[opt.id])return [custom[opt.id].line];
 const text=String(opt.label||'the local agreement');
 const secure=/private|seal|consent|protect|unopened|independent|retain/i.test(text);
 const physical=secure?'The original is stored safely. We made a separate public record without the private details.':'We have set the agreed arrangement into practice. The notice in the square records what the people chose.';
 return ['You chose: '+text+'.',physical,'You can return whenever you have more questions. We remember what happened here.'];
}
for(const c of FUTURE_CHAPTERS){const n=c.chapter,choice=[...c.main].reverse().find(b=>b.kind==='choice'&&b.options?.length);
 if(!choice)continue;const hub='ch'+n+'_hub',last=[...c.main].reverse().find(b=>b.contact?.map===hub&&b.kind==='talk')||choice,
 contact=last.contact,m=c.maps[contact?.map];if(!m||contact.map!==hub)continue;
 const options=choice.options;const record={n,c,hub,contact,options};byN.set(n,record);refs.set(contact.id,record);
 options.forEach((o,i)=>{let id='ch'+n+'_choiceAftermath_'+i;
 FUTURE_CONSEQUENCE_DIALOGS[id]={speaker:CUSTOM[n]?.[o.id]?.speaker||contact.label||'Town representative',portrait:'oren',lines:endings(c,choice,o,i,CUSTOM[n])};});
}
export function futureConsequenceInteraction(s,id){
 const r=refs.get(id),v=r&&s.story['chapter'+r.n];if(!r||s.map!==r.hub||!v?.complete||s.dialog||s.menu||s.battle||s.victoryReceipt)return null;
 const p=r.c.maps[r.hub].npcs.find(x=>x.id===id)||r.c.maps[r.hub].inspect.find(x=>x.id===id);if(!p||Math.abs(s.hero.x-p.x)+Math.abs(s.hero.y-p.y)>1)return null;
 const which=r.options.findIndex(o=>o.id===v.choice);if(which<0)return null;s.dialog={id:'ch'+r.n+'_choiceAftermath_'+which,line:0};s.event='Settlement remembers your choice';return true;
}
const projectionCache=new WeakMap();
export function futureConsequenceMap(s,m){
 const n=m.campaignChapter||Number(s.map.match(/^ch(\d+)_hub$/)?.[1]),r=byN.get(n),v=r&&s.story['chapter'+n];
 if(!r||s.map!==r.hub||!v?.complete)return m;
 const index=r.options.findIndex(o=>o.id===v.choice);if(index<0)return m;let cache=projectionCache.get(m);if(!cache){cache=new Map;projectionCache.set(m,cache);}if(cache.has(index))return cache.get(index);
 const kind=CUSTOM[n]?.[r.options[index].id]?.object||secureKinds[(n*3+index*2)%secureKinds.length];
 const center=m.npcs.find(p=>p.id===r.contact.id)||m.inspect.find(p=>p.id===r.contact.id);
 if(!center)return m;let places=[];
 for(let dy=-5;dy<=5;dy++)for(let dx=-5;dx<=5;dx++){let x=center.x+dx,y=center.y+dy;if(Math.abs(dx)+Math.abs(dy)<2||x<=1||y<=1||x>=m.w-2||y>=m.h-2)continue;if([...m.walls,...m.objects].some(o=>hit(o,x,y))||[...m.npcs,...m.inspect,...m.portals].some(o=>Math.abs(o.x-x)+Math.abs(o.y-y)<=1))continue;places.push({x,y,cost:Math.abs(dx)+Math.abs(dy)});}
 places.sort((a,b)=>a.cost-b.cost||a.x-b.x||a.y-b.y);const place=places[0];if(!place)return m;
 const next={...m,objects:[...m.objects,{x:place.x,y:place.y,w:1,h:1,kind,passable:true,variant:index?'gold':'green',choiceAftermath:true}],revision:(m.revision||'')+':choice:'+n+':'+index};
 cache.set(index,next);return next;
}
export const futureConsequenceCoverage=()=>({chapters:byN.size,choices:Object.keys(FUTURE_CONSEQUENCE_DIALOGS).length,handAuthored:Object.entries(CUSTOM).reduce((n,[ch,opts])=>n+Object.keys(opts).filter(id=>byN.get(+ch)?.options.some(o=>o.id===id)).length,0)});
