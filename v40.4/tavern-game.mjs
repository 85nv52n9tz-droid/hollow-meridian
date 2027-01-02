import {futureActivitiesFor} from './future-activity-registry.mjs';
import {FUTURE_CHAPTERS} from './future-data.mjs';
// Signal Weave: original 4x4 strategy, played at physical tavern tables.
// Copper player links north to south; rival links west to east.
const futureTaverns=Object.fromEntries(FUTURE_CHAPTERS.flatMap(c=>(futureActivitiesFor(c).tabletop||[]).map(q=>[q.table.id,{...q.table,name:q.npcRival,title:q.table.label,chapter:c.chapter,style:1+c.chapter%3,recordOnly:true}])));
export const TAVERNS=Object.freeze({...futureTaverns,'weave-lantern':{map:'inn',x:6,y:6,name:'Oren',title:'Lantern Inn',chapter:0,style:1},'weave-briar':{map:'briarlodge',x:8,y:7,name:'Briarwatch keeper',title:'Briarwatch Lodge',chapter:3,style:2},'weave-high':{map:'highlodge',x:8,y:7,name:'Highmarket courier',title:'Highmarket Lodge',chapter:4,style:3}});
const size=4,indices=Array.from({length:16},(_,i)=>i),near=(a,b)=>Math.abs(a%4-b%4)+Math.abs(Math.floor(a/4)-Math.floor(b/4))===1;
const adjacent=i=>indices.filter(j=>near(i,j));
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const int=(n,min=0,max=1e6)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const nearContact=(s,p)=>s.map===p.map&&Math.abs(s.hero.x-p.x)+Math.abs(s.hero.y-p.y)<=1;
const reached=(s,p)=>p.chapter===0?s.story.step>=1:p.recordOnly?!!s.story['chapter'+(p.chapter-1)]?.complete: s.story['chapter'+p.chapter]?.stage>=1;
const starts=p=>indices.filter(i=>p===1?i<4:i%4===0),end=(p,i)=>p===1?i>=12:i%4===3;
export function connects(b,p){
 const q=starts(p).filter(i=>b[i]===p),seen=new Set(q);
 for(let i=0;i<q.length;i++){const j=q[i];if(end(p,j))return true;for(const k of adjacent(j))if(!seen.has(k)&&b[k]===p){seen.add(k);q.push(k)}}
 return false;
}
// Shortest path in remaining open squares, own stones cost zero; rival stones
// block that path. AI is deterministic, with separate styles by venue.
function cost(b,p){
 const d=Array(16).fill(99),done=new Set(),enemy=3-p;
 for(const i of starts(p))if(b[i]!==enemy)d[i]=b[i]===p?0:1;
 for(let n=0;n<16;n++){let j=-1;for(const i of indices)if(!done.has(i)&&(j<0||d[i]<d[j]))j=i;if(j<0||d[j]===99)break;if(end(p,j))return d[j];done.add(j);for(const k of adjacent(j))if(b[k]!==enemy)d[k]=Math.min(d[k],d[j]+(b[k]===p?0:1))}
 return 99;
}
function rivalMove(b,style){
 const empty=indices.filter(i=>!b[i]);if(!empty.length)return null;
 for(const i of empty){const q=b.slice();q[i]=2;if(connects(q,2))return i}
 const threats=empty.filter(i=>{const q=b.slice();q[i]=1;return connects(q,1)});
 const round=b.filter(x=>x===1).length;
 // Friendly opponents begin by anchoring their own edge instead of opening
 // with a perfect denial move. Later turns use their distinct route strategies.
 if(round===1){const opening=style===1?[15,12,3,0]:style===2?[0,12,3,15]:[12,15,0,3];return opening.find(i=>!b[i])??empty[0]}
 if(round===2){const opening=style===1?[0,3,12,15]:style===2?[15,3,12,0]:[3,0,15,12];return opening.find(i=>!b[i])??empty[0]}
 if(threats.length&&((style===1&&round>=6)||(style===2&&round%2===0)||(style===3&&cost(b,2)>2)))return threats[0];
 const score=i=>{const q=b.slice();q[i]=2;const a=cost(q,2),c=cost(q,1);return -a*(style===1?7:5)+Math.min(c,6)*(style===1?.4:style===2?2:1)+(i%4>0&&i%4<3&&i>=4&&i<12?.55:0)+style*((i*7)%13)*.006};
 return empty.map(i=>[i,score(i)]).sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];
}
const fresh=()=>({version:1,serial:0,records:{},game:null});
export function tavernValid(s){const t=s.tavern;if(t===undefined)return true;if(!t||t.version!==1||!int(t.serial)||!t.records||Array.isArray(t.records))return false;
 if(!Object.entries(t.records).every(([k,r])=>own(TAVERNS,k)&&r&&['win','lose','draw'].every(n=>int(r[n]))&&typeof r.prized==='boolean'&&r.prized===(r.win>0)))return false;
 const g=t.game;if(g===null)return true;if(!g||!own(TAVERNS,g.venue)||!Array.isArray(g.board)||g.board.length!==16||!g.board.every(x=>[0,1,2].includes(x))||!int(g.id,1)||g.id!==t.serial||!int(g.turn,0,8)||!int(g.anchor,0,3)||g.board[g.anchor]!==1||!['active','win','lose','draw'].includes(g.result))return false;
 const a=g.board.filter(x=>x===1).length,b=g.board.filter(x=>x===2).length,w1=connects(g.board,1),w2=connects(g.board,2);
 return a===g.turn+1&&[g.turn,g.turn-1].includes(b)&&!(w1&&w2)&&(g.result==='active'?!w1&&!w2&&b===g.turn&&g.board.includes(0):g.result==='win'?w1&&!w2&&b===g.turn-1:g.result==='lose'?w2&&!w1&&b===g.turn:!w1&&!w2&&!g.board.includes(0));
}
export const tavernView=s=>s.tavern||fresh();
export function installTaverns(MAPS){
 for(const [id,p] of Object.entries(TAVERNS)){const m=MAPS[p.map];if(!m||p.recordOnly)continue;m.inspect.push({id,x:p.x,y:p.y,label:'Signal Weave · '+p.name});m.objects.push({x:p.x,y:p.y,w:1,h:1,kind:'episodeProp',detail:'game',tone:'plain',passable:true});}
}
export function tavernInteraction(s,id){if(!own(TAVERNS,id))return null;const p=TAVERNS[id];if(!nearContact(s,p)||s.dialog||s.menu||s.battle||s.victoryReceipt||!tavernValid(s))return false;if(!reached(s,p)){s.event='The board is closed for now.';return true} s.weaveContact=id;s.menu='signalWeave';return true;}
const context=s=>s.menu==='signalWeave'&&!s.dialog&&!s.battle&&!s.victoryReceipt&&own(TAVERNS,s.weaveContact)&&nearContact(s,TAVERNS[s.weaveContact])&&reached(s,TAVERNS[s.weaveContact]);
function endGame(s,t,g,result){
 g.result=result;const r=t.records[g.venue]??={win:0,lose:0,draw:0,prized:false};r[result]++;
 if(result==='win'&&!r.prized){r.prized=true;if(TAVERNS[g.venue].recordOnly){s.event='First win · local title recorded. No wager or payout.';return;}s.inventory['Honey bun']=(s.inventory['Honey bun']||0)+1;s.event='First win · '+TAVERNS[g.venue].name+' offers a honey bun. No wager.'}
 else s.event=result==='win'?'You connected north to south.':result==='lose'?'The rival completed their east–west route.':'Draw · neither route joined.';
}
export function tavernAction(s,op,{cell,nonce,turn}={}){
 if(!context(s)||!tavernValid(s))return false;const t=s.tavern??=fresh();
 if(op==='new'){
  if(t.game?.result==='active'&&t.game.venue===s.weaveContact)return false;
  t.serial++;const anchor=[1,2,0][TAVERNS[s.weaveContact].style-1],board=Array(16).fill(0);board[anchor]=1;t.game={id:t.serial,venue:s.weaveContact,board,anchor,turn:0,result:'active'};s.event='The house offers copper a northern opening marker.';return true;
 }
 if(op==='abandon'){if(t.game?.result!=='active'||t.game.venue!==s.weaveContact)return false;t.game=null;s.event='Board cleared. No wager or reward.';return true}
 const g=t.game;if(op!=='place'||!g||g.venue!==s.weaveContact||g.result!=='active'||Number(nonce)!==g.id||Number(turn)!==g.turn||!int(Number(cell),0,15)||g.board[Number(cell)])return false;
 g.board[Number(cell)]=1;g.turn++;
 if(connects(g.board,1)){endGame(s,t,g,'win');return true}
 const reply=rivalMove(g.board,TAVERNS[g.venue].style);if(reply!==null)g.board[reply]=2;
 if(connects(g.board,2))endGame(s,t,g,'lose');else if(!g.board.includes(0))endGame(s,t,g,'draw');else s.event='Your turn · link the north and south edges.';
 return true;
}
export function tavernClose(s){delete s.weaveContact}
