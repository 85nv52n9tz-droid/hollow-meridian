// Small authored-world-compatible local routines. Logical quest anchors stay fixed:
// a traveller returns to their usual spot before contact, so interaction routes,
// saves, quest checks and story gates retain exactly the existing semantics.
const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const key=(p)=>p.x+','+p.y;
function hash(s){let n=2166136261;for(const c of s){n^=c.charCodeAt(0);n=Math.imul(n,16777619)}return n>>>0}
// NPC presentations are deterministic and keyed to the person, not the tile,
 // save, patrol step or reused palette. A recurring named contact retains its look.
const title=/^(warden|steward|archivist|weaver|gardener|shepherd|lenswright|postmaster|smith|mentor|miner|harbourmaster|sailmaker|temperer|pilot|keeper|mediator|merchant|dockworker|clockmaker|fisher|witness|lapidary|trainer|curator|custodian|engineer|guide|clerk|captain|builder|breeder|coordinator|councilor|courier|copyist|delegate|dialwright|diver|dyemaker|ecologist|elder|farmer|forewoman|forager|guardian|host|mason|mayor|mechanic|medic|messenger|pathfinder|postwright|printwright|ranger|registrar|reviewer|scribe|sheltermaster|speaker|storybinder|storyteller|surveyor|teacher|tiler|waykeeper|weatherkeeper|boatwright|climber)$/i;
export function npcNameTag(n){
 const name=String(n.name||n.label||'Traveller').trim(),words=name.split(/\s+/),first=words[0].replace(/[,;:]$/,'');
 if(words[0].endsWith(','))return first;
 if(n.futureCivilian)return first;
 if(words.length<=1)return name;
 if(words[0]==='The')return words.slice(1).join(' ');
 if(title.test(first)&&/^[\p{Lu}]/u.test(words[1]))return words[1].replace(/[,;:]$/,'');
 if(words.length>=3&&/^[\p{Lu}]/u.test(words.at(-1))&&title.test(words.at(-2)))return words.at(-1).replace(/[,;:]$/,'');
 if(words[1]==='the'||words[1]==='of'||words.every(w=>/^[\p{Lu}]/u.test(w)))return words[0];
 // Untitled townsfolk have no personal name in the story. Do not invent one.
 return name;
}
export function npcAppearance(n){
 const name=String(n.name||''),tag=npcNameTag(n),hasName=tag!==name||!name.includes(' ');
 const identity=(!n.futureCivilian&&hasName?name+'|'+(n.palette||''):n.id+'|'+name).toLowerCase();
 // Preserve the protagonists before they join. The party never passes an NPC look.
 const canonical=['Cael Venn','Iona','Taran'].includes(name);
 return {key:identity,seed:hash(identity),canonical,futureCivilian:!!n.futureCivilian,role:(name+' '+(n.role||'')).toLowerCase(),child:/(?:child|youngster)/i.test(name)||/^(Nim|Pip|Kit|Lark|Wren)$/.test(name)};
}
function facing(dx,dy){
 const u=.778*dx-.629*dy,v=.63*(.629*dx+.778*dy)
 return Math.abs(u)>Math.abs(v)*1.12?(u<0?'left':'right'):(v<0?'up':'down')
}
export function planNPCRoutes(mapId,m,blocked){
 const outdoor=['town','trail'].includes(m.theme)||m.livingPub===true;
 const reserved=new Set(m.npcs.map(key)),avoid=[...m.portals,...m.inspect];
 return m.npcs.map(n=>{
  const anchor={x:n.x,y:n.y},path=[anchor],seed=hash(mapId+'/'+n.id);
  if(!outdoor||blocked(mapId,n.x,n.y))return {id:n.id,path,seed};
  // Reserve disjoint walk corridors. Keep the doors, quest pickups and other
  // NPC conversation spots free even where multiple routines overlap in time.
  const legal=p=>!blocked(mapId,p.x,p.y)&&!reserved.has(key(p))&&
   !path.some(q=>key(q)===key(p))&&!avoid.some(q=>distance(q,p)<1.1)&&
   !m.npcs.some(q=>q.id!==n.id&&distance(q,p)<1.5);
  // Prefer the first valid authored patrol segment, then choose a distinct
  // deterministic route from clear cardinal neighbouring tiles.
  for(let i=0;i<2;i++){
   const prev=path.at(-1),authored=(n.patrol||[]).map(([x,y])=>({x,y})).filter(p=>distance(prev,p)===1);
   const rotate=(seed+i*3)%4,candidates=[...authored,...dirs.map((_,j)=>dirs[(j+rotate)%4]).map(([dx,dy])=>({x:prev.x+dx,y:prev.y+dy}))];
   const p=candidates.find(legal);if(!p)break;
   path.push(p);reserved.add(key(p));
  }
  return {id:n.id,path,seed};
 })
}
export function createNPCLife(){
 let current=null,geometry=null,actors=[],lastTime=null;
 // Drive motion by elapsed time instead of frame count, with a capped step
 // after backgrounding. Planned path is a line of contiguous legal segments.
 return function update(mapId,m,{x,y},time,{blocked,focus=null,dialog=false,snap=false}={}){
  if(current!==mapId||geometry!==m||snap){
   current=mapId;geometry=m;lastTime=time;
   actors=planNPCRoutes(mapId,m,blocked).map(r=>({...r,pos:0,destination:0,wait:1+(r.seed%39)/10,dir:'down',serial:0}))
  }
  const dt=Math.min(.15,Math.max(0,time-(lastTime??time)));lastTime=time;
  const player={x,y};
  return m.npcs.map((n,i)=>{
   const a=actors[i];const end=a.path.length-1,anchor=a.path[0];
   // At most two grid units from the canonical spot. At the player's maximum
   // 5.9 tiles/s movement, two nested radii let the NPC walk back before contact.
   const range=distance(anchor,player),near=range<=4.5||focus===n.id||dialog,limit=range<=8?Math.min(end,1):end;
   if(near){a.destination=0;a.wait=1.8+(a.seed%13)/10}
   else if(a.destination>limit){a.destination=limit;a.wait=1.6}
   else if(a.pos===a.destination){
    a.wait-=dt;
    if(a.wait<=0&&limit){a.destination=a.pos===0?limit:0;a.wait=1.4+((a.seed+37*++a.serial)%37)/10}
   }
   const prev=a.pos,rate=near||a.pos>limit?2.5:1.05+(a.seed%8)/20
   if(a.pos<a.destination)a.pos=Math.min(a.destination,a.pos+rate*dt)
   else if(a.pos>a.destination)a.pos=Math.max(a.destination,a.pos-rate*dt)
   const walking=Math.abs(a.pos-prev)>.00001;
   const segment=Math.min(Math.floor(a.pos),Math.max(0,end-1)),p=a.path[segment],q=a.path[Math.min(segment+1,end)],f=a.pos-segment;
   if(walking){
    const j=Math.min(Math.floor(Math.min(prev,a.pos)),Math.max(0,end-1)),from=a.path[j],to=a.path[Math.min(j+1,end)],d=Math.sign(a.pos-prev);
    a.dir=facing((to.x-from.x)*d,(to.y-from.y)*d)
   }
   return {...n,x:p.x+(q.x-p.x)*f,z:p.y+(q.y-p.y)*f,pal:n.name==='Taran'?'taran':n.palette,dir:a.dir,walk:walking,npcLook:npcAppearance(n),npcName:dialog?'':npcNameTag(n)}
  })
 }
}
