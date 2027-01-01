import {FUTURE_ECOLOGY_POOLS,FUTURE_ECOLOGY_BOUNDS} from './future-wild-data.mjs';
// Optional visible encounters. Existing wild-encounters owns every encounter
// roll, battle, reward, rare collection flag, and quiet window. Ecology owns
// only safe world-space placement, a persisted target, and avoidance.
const POOLS=Object.freeze({...FUTURE_ECOLOGY_POOLS,reedMarsh:['marsh-stalker','mire-sprite'],saltRoad:['salt-wisp','salt-mite']});
const BOUNDS=Object.freeze({...FUTURE_ECOLOGY_BOUNDS,reedMarsh:[32,20],saltRoad:[72,52]});
export const ECOLOGY_MAPS=new Set(Object.keys(POOLS));
export const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const hit=(r,x,y)=>x>=r.x&&y>=r.y&&x<r.x+r.w&&y<r.y+r.h;
const contacts=m=>[...m.npcs,...m.portals,...m.inspect];
const free=(m,p)=>p.x>0&&p.y>=(m.short==='Reed Marsh'?9:1)&&p.x<m.w-1&&p.y<m.h-1&&
 !m.walls.some(r=>hit(r,p.x,p.y))&&!m.objects.some(r=>!r.passable&&hit(r,p.x,p.y));
const safe=(m,p)=>free(m,p)&&!contacts(m).some(n=>distance(n,p)<=2);
const adjacent=({x,y})=>[{x:x+1,y},{x,y:y+1},{x:x-1,y},{x,y:y-1}];
const point=(p,z)=>p&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>0&&p.y>=(z==='reedMarsh'?9:1)&&p.x<BOUNDS[z][0]-1&&p.y<BOUNDS[z][1]-1;
export function pendingValid(s){
 const e=s.ecology;if(e===undefined)return true;
 return !!e&&typeof e==='object'&&!Array.isArray(e)&&Object.entries(e).every(([z,p])=>{
  if(!ECOLOGY_MAPS.has(z)||!p||!POOLS[z].includes(p.id)||!s.wild?.zones?.[z]||s.wild.zones[z].last!==p.id||
    ![0,1].includes(p.index)||!Number.isInteger(p.steps)||p.steps<0||p.steps>2)return false;
  return p.route===null?p.index===0&&p.steps===0: Array.isArray(p.route)&&p.route.length===2&&p.route.every(q=>point(q,z))&&distance(...p.route)===1;
 });
}
// Traverse actual projected collision data, from current walkable tile. A spawn
// must have a nearby reachable patrol pair, never materialize behind a wall.
function placement(m,h){
 const q=[{x:h.x,y:h.y,n:0}],seen=new Set([h.x+','+h.y]),choices=[];
 for(let i=0;i<q.length;i++){
  const {x,y,n}=q[i],a={x,y};
  if(n>=3&&n<=7&&distance(a,h)>=3&&distance(a,h)<=5&&safe(m,a)){
   for(const b of adjacent(a))if(safe(m,b)&&distance(b,h)>=3&&distance(b,h)<=6)choices.push({route:[a,b],cost:n+distance(a,h)*.2});
  }
  if(n>=7)continue;
  for(const b of adjacent(a)){const k=b.x+','+b.y;if(!seen.has(k)&&free(m,b)&&!contacts(m).some(p=>distance(p,b)===0)){seen.add(k);q.push({...b,n:n+1});}}
 }
 // Prefer a short reachable path alongside the route, without extra RNG.
 choices.sort((a,b)=>a.cost-b.cost);return choices[0]?.route??null;
}
export function spawnVisible(s,m,id){
 if(!ECOLOGY_MAPS.has(s.map))return false;
 const p={id,route:placement(m,s.hero),index:0,steps:0};(s.ecology??={})[s.map]=p;
 if(p.route)s.event='A creature patrols ahead. You can approach it or walk around.';
 // A narrow or busy path defers placement, preserving this exact encounter roll.
 return true;
}
export function visibleState(s){const p=s.ecology?.[s.map];if(!p?.route)return null;const at=p.route[p.index],d=distance(at,s.hero);return {...p,...at,alert:d<=2};}
function clearVisible(s){if(s.ecology)delete s.ecology[s.map];}
export function advanceVisible(s,m,begin,eligible){
 const p=s.ecology?.[s.map];if(!p)return false;
 if(p.route&&!p.route.every(a=>safe(m,a))){p.route=null;p.index=0;p.steps=0;}
 if(!p.route){if(eligible){p.route=placement(m,s.hero);if(p.route)s.event='A creature patrols ahead. Approach or avoid.';}return true;}
 let at=p.route[p.index],d=distance(at,s.hero);
 if(d>8){clearVisible(s);s.event='You slipped past without a fight.';return true;}
 if(!eligible)return true;
 if(d<=1){clearVisible(s);begin(p.id);return true;}
 if(d<=2){s.event='The creature notices you. Approach or give it room.';return true;}
 p.steps=(p.steps+1)%3;
 if(!p.steps){p.index=1-p.index;at=p.route[p.index];if(distance(at,s.hero)<=1){clearVisible(s);begin(p.id)}}
 return true;
}
// Patrol changed only by valid traversed steps (not elapsed real time); visual
// smoothing is presentation-only. Standing still cannot initiate combat.
export function createEcologyLife(){
 let previous=null;
 return (s,t,snap=false)=>{
  const p=visibleState(s);if(!p){previous=null;return []}
  const k=s.map+':'+p.id+':'+p.route[0].x+':'+p.route[0].y,dt=previous?Math.min(.12,Math.max(0,t-previous.t)):0;
  if(!previous||previous.k!==k||snap)previous={k,x:p.x,y:p.y,t,dir:'right',stride:0};
  const dx=p.x-previous.x,dy=p.y-previous.y,length=Math.hypot(dx,dy);
  // Only animate a gait while the actual persisted patrol position changes.
  // Smooth at a constant movement speed, not continuous bobbing in place.
  const walking=length>.012&&!p.alert,travel=Math.min(length,dt*3.6);
  if(walking&&length>0){previous.dir=dx-dy<0?'left':'right';previous.x+=dx/length*travel;previous.y+=dy/length*travel;previous.stride+=travel*4;}
  else{previous.x=p.x;previous.y=p.y;if(p.alert){const face=s.hero.x-p.x-(s.hero.y-p.y);if(Math.abs(face)>.05)previous.dir=face<0?'left':'right';}}
  previous.t=t;
  return [{id:'ecology-monster',kind:'ecology',pal:p.id,monster:p.id,x:previous.x,z:previous.y,walk:walking,dir:previous.dir,stride:previous.stride,label:p.alert?'Alert!':'Patrolling'}];
 };
}
