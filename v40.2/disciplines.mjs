// A visual and mechanical extension of the already-earned Mentor Vessa paths.
// The mentor path IS the entry node: it is never duplicated in the modifier sum.
// Points are computed from actual personal level, not a separate saved currency.
import {earnedLevel} from './party-levels.mjs';
export const DISCIPLINE_PLANS=Object.freeze({
 cael:[{key:'edge',icon:'sword',tag:'Pressure',minors:[['Blade Focus',{attack:1},'sword','A modest edge on every weapon attack.'],['Steady Advance',{defence:1},'shield','Trade raw damage for a little extra protection.']],cap:['Dawn Edge',{special:1},'spark','Strengthens your charged Dawn Cleave.']},{key:'counter',icon:'shield',tag:'Defence',minors:[['Firm Stance',{defence:1},'shield','Slightly improves defence against incoming hits.'],['Quick Return',{guard:1},'sword','Improves your defensive counter strength.']],cap:['Measured Counter',{guard:1},'shield','A further modest reward for guarding and countering.']}],
 iona:[{key:'healer',icon:'heart',tag:'Recovery',minors:[['Warm Light',{heal:1},'heart','Heal All restores one extra HP to each living ally.'],['Quiet Ward',{ward:1},'shield','Makes your protective ward a little stronger.']],cap:['Restoring Flame',{heal:1},'lantern','Heals each living ally slightly more when using Heal All.']},{key:'elemental',icon:'lantern',tag:'Magic',minors:[['Bright Lens',{special:1},'spark','Adds a little damage to Lantern Rain.'],['Warding Glyph',{ward:1},'book','Strengthens Ward and its related magic.']],cap:['Arc Lantern',{special:1},'lantern','Further refines your charged area attack.']}],
 taran:[{key:'protector',icon:'shield',tag:'Protection',minors:[['River Brace',{defence:1},'shield','Adds a modest defensive benefit against enemies.'],['Anchor Guard',{guard:1},'pole','Improves your protective guard.']],cap:['Hold the Line',{guard:1},'shield','A little extra guard strength for defensive pole actions.']},{key:'breaker',icon:'pole',tag:'Power',minors:[['Driving Pole',{attack:1},'pole','Adds one point of attack power.'],['Stone Strike',{special:1},'spark','Increases charged Fault Line damage slightly.']],cap:['Breaking Wave',{special:1},'spark','Further refines Fault Line against groups.']}]
});
export const DISCIPLINE_COST=Object.freeze({minor0:1,minor1:1,cap:2});
export const DISCIPLINE_LEVEL=Object.freeze({minor0:7,minor1:7,cap:9});
export const disciplineBudget=(s,id)=>Math.min(5,Math.floor(earnedLevel(s,id)/2));
export const disciplineAllocation=(s,id)=>s.buildDepth?.disciplines?.[id]??[];
export const disciplineSpent=(s,id)=>Number(!!s.buildDepth?.paths?.[id])+disciplineAllocation(s,id).reduce((n,k)=>n+(DISCIPLINE_COST[k]||0),0);
export function disciplineValid(s,b){
 const d=b.disciplines;
 if(d===undefined)return true; // legacy saves: existing mentor selection remains the entry
 if(!d||typeof d!=='object'||Array.isArray(d))return false;
 for(const [id,allocated] of Object.entries(d)){
  if(!Object.hasOwn(DISCIPLINE_PLANS,id)||!b.buildTaught||!DISCIPLINE_PLANS[id].some(p=>p.key===b.paths[id])||!Array.isArray(allocated)||allocated.length>3||new Set(allocated).size!==allocated.length)return false;
  if(!allocated.every(k=>Object.hasOwn(DISCIPLINE_COST,k)&&earnedLevel(s,id)>=DISCIPLINE_LEVEL[k]))return false;
  if(allocated.includes('cap')&&!allocated.some(k=>k==='minor0'||k==='minor1'))return false;
  if(disciplineSpent(s,id)>disciplineBudget(s,id))return false;
 }
 return true;
}
export function disciplineModifiers(s,id){
 const p=DISCIPLINE_PLANS[id]?.find(p=>p.key===s.buildDepth?.paths?.[id]);
 const out={};if(!p)return out;
 for(const k of disciplineAllocation(s,id)){
  const effect=(k==='cap'?p.cap:p.minors[k==='minor0'?0:1])?.[1];
  for(const [stat,n] of Object.entries(effect??{}))out[stat]=(out[stat]||0)+n;
 }
 return out;
}
export function disciplineEligibility(s,id,path,node){
 const active=s.buildDepth?.paths?.[id],level=earnedLevel(s,id),allocated=disciplineAllocation(s,id),budget=disciplineBudget(s,id),points=budget-disciplineSpent(s,id);
 if(!s.buildDepth?.buildTaught)return {state:'locked',label:'Mentor needed',detail:'Learn from Mentor Vessa at Highmarket Forge after Chapter III.'};
 if(active&&active!==path)return {state:'blocked',label:'Other discipline',detail:'Return to Mentor Vessa to change direction and refund your refinements.'};
 if(node==='entry'){
  if(active===path)return {state:'owned',label:'Allocated',detail:'Existing rank-one path · counts as one point'};
  if(level<5)return {state:'locked',label:'Lv 5',detail:'Requires character level 5'};
  return {state:points>=1?'next':'locked',label:points>=1?'Available':'Not enough points',detail:'One point · closes the other discipline'};
 }
 if(node==='rank2')return active===path&&level>=12?{state:'owned',label:'Automatic',detail:'Rank II earned automatically at character level 12'}:{state:'locked',label:'Auto at Lv 12',detail:'Choose this discipline; no point cost for Rank II'};
 if(!Object.hasOwn(DISCIPLINE_COST,node))return {state:'locked',label:'Unavailable',detail:''};
 if(active===path&&allocated.includes(node))return {state:'owned',label:'Allocated',detail:'Spent '+DISCIPLINE_COST[node]+' point'+(DISCIPLINE_COST[node]===1?'':'s')};
 if(level<DISCIPLINE_LEVEL[node])return {state:'locked',label:'Lv '+DISCIPLINE_LEVEL[node],detail:'Requires character level '+DISCIPLINE_LEVEL[node]};
 if(active!==path)return {state:'locked',label:'Path needed',detail:'Allocate the connected entry first.'};
 if(node==='cap'&&!allocated.some(k=>k==='minor0'||k==='minor1'))return {state:'locked',label:'Prerequisite',detail:'Allocate either connected level-7 refinement first.'};
 const cost=DISCIPLINE_COST[node];if(points<cost)return {state:'locked',label:'Not enough points',detail:'Needs '+cost+' points; '+points+' available'};
 return {state:'next',label:'Available',detail:'Costs '+cost+' point'+(cost===1?'':'s')+' · Lv '+DISCIPLINE_LEVEL[node]};
}
