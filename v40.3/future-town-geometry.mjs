// Private-only physical settlement buildings. Existing doors retain their exact
// coordinates. Houses are committed only if the actual town graph still reaches
// every previously reachable interaction and arrival. Decorative objects render
// on separate safe sites and do not consume path access.
import {FUTURE_CHAPTERS} from './future-data.mjs';
const D=[[1,0],[-1,0],[0,1],[0,-1]];
const inside=(r,x,y)=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h;
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const pt=(x,y)=>x+','+y;
export function installFutureTownArchitecture(MAPS){
 const inbound=new Map;for(const [id,m] of Object.entries(MAPS))for(const p of m.portals||[]){if(!inbound.has(p.to))inbound.set(p.to,[]);inbound.get(p.to).push({x:p.tx,y:p.ty,exact:true});}
 const results=[];
 for(const c of FUTURE_CHAPTERS){
  const id='ch'+c.chapter+'_hub',m=MAPS[id];if(!m)continue;
  const contact=[...(m.inspect||[]),...(m.npcs||[])].map(p=>({...p,exact:false})),doors=(m.portals||[]).map(p=>({...p,exact:true})),arrivals=inbound.get(id)||[],checks=[...contact,...doors,...arrivals];
  const closed=(x,y,extra=null)=>x<=0||y<=0||x>=m.w-1||y>=m.h-1||(m.walls||[]).some(r=>inside(r,x,y))||(m.objects||[]).some(r=>!r.passable&&inside(r,x,y))||(m.npcs||[]).some(p=>p.x===x&&p.y===y)||(extra&&inside(extra,x,y));
  const actualStarts=arrivals.filter(p=>!closed(p.x,p.y));if(!actualStarts.length)continue;
  const flood=(start,extra=null)=>{let seen=new Set([pt(start.x,start.y)]),q=[[start.x,start.y]];for(let i=0;i<q.length;i++){let [x,y]=q[i];if((x!==start.x||y!==start.y)&&doors.some(p=>p.x===x&&p.y===y))continue;for(const [dx,dy] of D){let a=x+dx,b=y+dy,k=pt(a,b);if(!seen.has(k)&&!closed(a,b,extra)){seen.add(k);q.push([a,b]);}}}return seen;};
  const checkSeen=(f,p)=>p.exact?f.has(pt(p.x,p.y))||D.some(([a,b])=>f.has(pt(p.x+a,p.y+b))):D.some(([a,b])=>f.has(pt(p.x+a,p.y+b)))||f.has(pt(p.x,p.y));
  let audits=[...new Map(actualStarts.map(p=>[pt(p.x,p.y),p])).values()].map(start=>{const f=flood(start);return {start,required:checks.filter(p=>checkSeen(f,p))};});
  const good=r=>r.x>=2&&r.y>=2&&r.x+r.w<=m.w-2&&r.y+r.h<=m.h-2&&![...m.walls,...m.objects].some(o=>overlap(r,o))&&!checks.some(p=>inside(r,p.x,p.y))&&audits.every(x=>{const f=flood(x.start,r);return x.required.every(p=>checkSeen(f,p));});
  const built=[];
  const service=m.portals.filter(p=>/(inn|tavern|forge|workshop)$/.test(p.to||''));
  for(const p of service){if(m.objects.some(r=>r.kind==='house'&&r.doorX===p.x&&r.y+r.h===p.y))continue;
   outer:for(let w of [6,5,4,3])for(let h of [4,3,2])for(let left of [Math.floor(w/2),1,w-2,0]){let r={x:p.x-left,y:p.y-h,w,h,kind:'house',variant:/forge|workshop/.test(p.to)?'bakery':'inn',name:p.label,doorX:p.x,futureArchitecture:true};if(good(r)){m.objects.push(r);built.push({door:p.id,x:r.x,y:r.y,w,h});break outer;}}
  }
  let houses=m.objects.filter(r=>r.kind==='house').length;
  if(houses<4){let candidates=[];for(let y=3;y<m.h-6;y+=2)for(let x=3;x<m.w-6;x+=3){let r={x,y,w:4+(c.chapter+x)%3,h:3+(c.chapter+y)%2,kind:'house',variant:(x+y+c.chapter)%3===0?'archive':'inn',name:(x+y)%2?'Local hall':'Market shelter',doorX:x+2,futureArchitecture:true};candidates.push(r);}
   candidates.sort((a,b)=>Math.abs(a.x-m.w/2)+Math.abs(a.y-m.h/2)-(Math.abs(b.x-m.w/2)+Math.abs(b.y-m.h/2)));
   for(const r of candidates){if(houses>=4)break;if(good(r)){m.objects.push(r);built.push({x:r.x,y:r.y,w:r.w,h:r.h});houses++;}}
  }
  // Planters / trees / lamps occupy small aesthetic sites away from doors.
  const chosen=[];for(let y=3;y<m.h-3;y+=3)for(let x=3;x<m.w-3;x+=3){if(chosen.length>=8)break;const k=['flowers','lamp','trees','bench','garden'][(x+y+c.chapter)%5],r={x,y,w:1,h:1,kind:k,passable:true,futureArchitecture:true};if(!closed(x,y)&&!checks.some(p=>Math.abs(p.x-x)+Math.abs(p.y-y)<3)&&!m.objects.some(o=>inside(o,x,y))){m.objects.push(r);chosen.push(r);}}
  results.push({chapter:c.chapter,structures:built.length,serviceDoors:built.filter(a=>a.door).length,decor:chosen.length,verifiedContacts:checks.length});
 }
 return results;
}
