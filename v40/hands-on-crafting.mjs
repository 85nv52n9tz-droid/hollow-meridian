import {craftEligible,craftBase,recipesFor,saltTradeAction,tradeLocation} from './salt-trade.mjs';
import {partyMembers} from './party.mjs';
const PLANS={
 blade:{name:'Salt Mill · Edge restoration',stages:[
  {name:'Inspect the edge',hint:'The existing blade is still sound. Remove the chipped edge before adding new metal.',choices:[['dress','Dress the old edge','Remove only the damaged surface'],['coat','Coat the damaged edge','Cover the chips with new metal']],right:'dress',next:'A clean bevel is ready for the repair.'},
  {name:'Fit the reinforcement',hint:'Iron scrap is structural; use the silt crystal later to finish the edge.',choices:[['iron','Fit iron reinforcement','Support the blade where the old edge was dressed'],['crystal','Fit silt crystal first','Set the delicate mineral under the hammer']],right:'iron',next:'The iron sits in the fitted bevel.'},
  {name:'Temper the blade',hint:'The repaired edge needs an even finish before the crystal is seated.',choices:[['even','Temper evenly','Heat, settle and cool the reinforcement'],['rush','Seat crystal while hot','Risk an uneven fit']],right:'even',next:'A steady temper; the blade is ready to finish.'},
  {name:'Finish the edge',hint:'The silt crystal gives the saltforged edge its final finish.',choices:[['crystal','Seat the silt crystal','Work it into the prepared edge'],['skip','Leave the seat empty','The recipe would be incomplete']],right:'crystal',next:'The complete Saltforged blade is ready to collect.'}
 ]},
 amber:{name:'Coastal forge · Lantern restoration',stages:[
  {name:'Open the lantern head',hint:'The frame can be reused. Open its bezel rather than breaking the existing staff.',choices:[['open','Lift the bezel','Inspect the lens seat and frame'],['strike','Strike the frame','Remove the lens by force']],right:'open',next:'The original frame and seat are exposed.'},
  {name:'Prepare the housing',hint:'River glass makes the fitted liner; the quartz shard belongs in the focus seat.',choices:[['glass','Fit the glass liner','Shape the protective rim first'],['quartz','Set quartz against the frame','Skip the glass support']],right:'glass',next:'The lens housing is secure.'},
  {name:'Set the focus',hint:'Seat the quartz in the lined housing without forcing the rim.',choices:[['seat','Seat the quartz shard','Align the focus in the centre'],['rim','Press quartz against the rim','Leave the focus off-centre']],right:'seat',next:'The quartz sits square in the prepared lens.'},
  {name:'Close and test',hint:'Close the original bezel and check a steady glow.',choices:[['test','Close and check the glow','Inspect the finished lantern'],['leave','Leave the bezel open','The assembly is not complete']],right:'test',next:'The Amber lantern staff is ready to collect.'}
 ]}
};
export const handsOnPlan=(s,id)=>Object.hasOwn(PLANS,id)&&Object.hasOwn(recipesFor(s),id)&&((id==='blade'&&tradeLocation(s)?.tier>=2)||(id==='amber'&&tradeLocation(s)?.tier>=5))?PLANS[id]:null;
const ctx=(s)=>s.menu==='saltTrade'&&s.saltTradeTab==='forge'&&!!tradeLocation(s)&&!s.battle&&!s.dialog&&!s.victoryReceipt;
let serial=0;
export function beginHandsOn(s,id,member){
 const plan=handsOnPlan(s,id),m=partyMembers(s).find(p=>p.id===member),r=recipesFor(s)[id];
 if(!ctx(s)||!plan||!m||!craftEligible(s,id,member))return null;
 return {nonce:String(++serial),id,member,map:s.map,base:craftBase(r,m),stage:0,feedback:'',result:null,active:true};
}
export function sameHandsOn(s,session){
 return !!session&&session.active&&ctx(s)&&s.map===session.map&&!!handsOnPlan(s,session.id)&&session.member!==undefined;
}
export function handsOnAction(s,session,op,nonce,value,stage){
 if(!sameHandsOn(s,session)||nonce!==session.nonce||String(session.stage)!==String(stage))return false;
 const plan=handsOnPlan(s,session.id);
 if(op==='cancel'){session.active=false;return true;}
 if(session.result)return false;
 if(op==='choice'&&session.stage<plan.stages.length){
  const step=plan.stages[session.stage];if(!step.choices.some(c=>c[0]===value))return false;
  if(value!==step.right){session.feedback='Try the other approach. Nothing has been spent.';return true;}
  session.stage++;session.feedback=step.next;return true;
 }
 if(op==='claim'&&session.stage===plan.stages.length){
  const r=recipesFor(s)[session.id],m=partyMembers(s).find(p=>p.id===session.member);
  if(!m||craftBase(r,m)!==session.base||!craftEligible(s,session.id,session.member)){session.feedback='Your materials or original item changed. Cancel and inspect the forge inventory again.';return true;}
  // Mark consumed before call and keep the canonical existing transaction as the sole source of inventory changes.
  if(!saltTradeAction(s,'craft',{id:session.id,member:session.member})){session.feedback='The workshop cannot complete this recipe. No items were spent.';return true;}
  session.result={output:r.output,cost:r.cost,materials:Object.entries(r.materials),name:m.name};session.feedback='';return true;
 }
 return false;
}
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function scene(id,stage,done){
 const blade=id==='blade', hot=stage===2||stage===3, assembled=stage>=2;
 const work=blade?`<g transform="translate(151 96) rotate(-12)"><path d="M-94 4 H-75 L-72 -8 H-66 V8 H-73 L-75 4H-94Z" fill="#684a35"/><path d="M-67 -8H-53V10H-67Z" fill="#bd9859" stroke="#1c232c" stroke-width="2"/><path class="craft-metal ${hot?'heated':''}" d="M-52 -7 L63 -7 L91 0 L63 8 L-52 8Z" fill="${hot?'#e9a65c':'#7d96aa'}" stroke="#253443" stroke-width="2"/><path d="M-49 -2H62L81 0L63 3H-49Z" fill="#d5e6eb" opacity=".8"/>${assembled?'<path d="M-35 5H63L81 1L63 8H-35Z" fill="#bcc6c2"/>':''}${stage>=4||done?'<path d="M-47 -3L-39 -8L-31 -3L-39 2Z" fill="#92dbe6" stroke="#d8f5fb"/>':''}</g>`:`<g transform="translate(151 100) rotate(-13)"><rect x="-91" y="-5" width="142" height="10" rx="3" fill="#8e6142" stroke="#312b2a" stroke-width="2"/><path d="M32 -9H51L62 -20L78 -20L89 0L78 20H62L51 9H32Z" fill="#b18b52" stroke="#252b35" stroke-width="3"/>${stage>=2?'<path d="M62 -15H77L84 0L77 15H62L56 0Z" fill="#7b9bb1"/>':''}${stage>=3?'<ellipse cx="70" cy="0" rx="9" ry="14" fill="#f8bd63" class="craft-lens"/>':'<path d="M62 -11H77L82 0L77 11H62Z" fill="#222d39"/>'}${stage<4?'<path d="M57 -26H79L86 -22" stroke="#d6aa63" stroke-width="4" fill="none"/>':''}</g>`;
 return `<svg class="craftScene" role="img" aria-label="${blade?'Blade':'Lantern staff'} on a workshop bench at stage ${Math.min(4,stage+1)}" viewBox="0 0 302 158" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="forgeGlow"><stop stop-color="#e48b44" stop-opacity=".3"/><stop offset="1" stop-color="#14233d" stop-opacity="0"/></radialGradient><linearGradient id="forgeWall" x2="0" y2="1"><stop stop-color="#172840"/><stop offset="1" stop-color="#334252"/></linearGradient></defs><rect width="302" height="158" fill="url(#forgeWall)"/><path d="M0 22H302M0 51H302M40 0V22M134 22V51M224 0V22M260 22V51" stroke="#50606d" opacity=".4"/><circle cx="151" cy="74" r="100" fill="url(#forgeGlow)"/><path d="M0 58H302L294 148H8Z" fill="#665041" stroke="#262a31" stroke-width="3"/><path d="M5 76H296M4 105H297M7 133H295" stroke="#967452" stroke-width="2"/><path d="M20 145H283" stroke="#2c2b30" stroke-width="5"/><path d="M75 88H226L214 111H87Z" fill="#273442" stroke="#122131" stroke-width="3"/><path d="M99 112H203L210 129H92Z" fill="#25313e"/><path d="M16 63H41L53 77H28Z" fill="#c69e5b"/><path d="M248 61L276 68L271 79L242 73Z" fill="#7b9ba6" stroke="#263b48"/><path d="M27 119H76" stroke="#ac8060" stroke-width="7"/><rect x="20" y="110" width="29" height="15" rx="3" fill="#4f6676"/>${work}${hot&&!done?'<g class="craftSparks" fill="#ffd59a"><circle cx="127" cy="75" r="2"/><circle cx="180" cy="69" r="1.5"/><circle cx="206" cy="81" r="2"/><path d="M150 62v-5M197 68l5 -4M112 80l-4 -4" stroke="#ffc96b" stroke-width="2"/></g>':''}</svg>`;
}
export function handsOnPanel(s,session){
 const p=handsOnPlan(s,session.id),r=recipesFor(s)[session.id],done=!!session.result,step=p.stages[session.stage],attrs=op=>'data-craft-op="'+op+'" data-craft-token="'+session.nonce+'" data-craft-stage="'+session.stage+'"';
 let out='<section class="handsOnCraft"><button class="craftBack" '+attrs('cancel')+'>‹ Back to ordinary forge</button><h3>'+esc(p.name)+'</h3><p class="craftCost">'+esc(session.base)+' → '+esc(r.output)+'</p>'+scene(session.id,session.stage,done)+'<div class="craftStages" aria-label="Restoration progress">'+p.stages.map((t,i)=>'<span class="'+(session.stage>i?'done':session.stage===i?'current':'')+'">'+(i+1)+'</span>').join('')+'</div>';
 if(done)return out+'<article class="craftReceipt"><h3>Restoration complete</h3><p>'+esc(r.output)+' restored for '+esc(session.result.name)+'. The ordinary item and stats are unchanged.</p><p>'+session.result.cost+' crowns · '+session.result.materials.map(([k,v])=>v+' × '+esc(k)).join(' · ')+'</p><p>Collected and saved through the ordinary forge.</p></article></section>';
 out+='<p class="craftCost">Nothing spent until collection. '+r.cost+' crowns · '+Object.entries(r.materials).map(([k,v])=>v+' × '+esc(k)).join(' · ')+'</p><div role="status" class="craftFeedback">'+esc(session.feedback||'')+'</div>';
 if(step)out+='<h4>'+esc(step.name)+'</h4><p>'+esc(step.hint)+'</p><div class="craftChoices">'+step.choices.map(([v,label,desc])=>'<button '+attrs('choice')+' data-craft-value="'+v+'"><strong>'+esc(label)+'</strong><small>'+esc(desc)+'</small></button>').join('')+'</div>';
 else out+='<h4>Collect your restored equipment</h4><p>Same guaranteed result and recipe as the ordinary forge. Confirm to spend the listed materials and crowns once.</p><button class="craftCollect" '+attrs('claim')+'>Collect · '+r.cost+' crowns</button>';
 return out+'</section>';
}
