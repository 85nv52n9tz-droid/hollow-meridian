// The approved Wayfinder map, wired to earned levels, real mentor paths and
// persisted refinements. No sample levels, fixture state, or preview points.
import {BUILDS,BUILD_RANKS,buildInfo,disciplineAction} from './progression-builds.mjs';
import {DISCIPLINE_PLANS,DISCIPLINE_COST,DISCIPLINE_LEVEL,disciplineEligibility,disciplineBudget,disciplineSpent,disciplineModifiers} from './disciplines.mjs';
import {partyMembers} from './party.mjs';
import {skillInfo} from './skills.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const names={cael:'Cael',iona:'Iona',taran:'Taran'};
const statLabel={attack:'Attack',defence:'Defence',ward:'Ward',guard:'Guard',special:'Special power',heal:'Heal All HP'};
const effects=(o={})=>Object.entries(o).filter(([,v])=>v).map(([k,v])=>'+'+v+' '+statLabel[k]).join(' · ');
const shortEffects=(o={})=>Object.entries(o).filter(([,v])=>v).map(([k,v])=>'+'+v+' '+({special:'Special',heal:'Heal',attack:'ATK',defence:'DEF',ward:'Ward',guard:'Guard'}[k])).join(' ');
const symbols={sword:'M5 17 16 6l3-2-2 5L7 19l-2-2M4 13l6 6M3 21l3-3',shield:'M12 3 20 6v7c0 4-3 7-8 9-5-2-8-5-8-9V6zM12 7v11M8 12h8',lantern:'M8 7h8l2 4v8l-2 2H8l-2-2v-8zM10 7V4h4v3M9 13h6M12 11v6',heart:'M12 20 3.5 11.5C0 6 6 2 12 8c6-6 12 0 8.5 3.5zM8 11h8M12 8v6',spark:'M12 2l2 7 7 3-7 2-2 8-2-8-7-2 7-3zM4 4l3 3M20 4l-3 3',pole:'M4 21 19 6l2 2-15 15M16 3l5 5M6 16l3 3',book:'M3 5h8l1 2 1-2h8v15h-8l-1 2-1-2H3zM12 7v13M6 9h3m6 0h3M6 13h3m6 0h3',compass:'M12 2 22 12 12 22 2 12zM12 5l3 7-3 7-3-7zM5 12h14'};
const svg=icon=>'<svg class="disciplineSigil" viewBox="0 0 24 24" aria-hidden="true"><path d="'+(symbols[icon]||symbols.compass)+'" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" fill="none"/></svg>';
const realStats=p=>Object.fromEntries(Object.keys(statLabel).filter(k=>p[k]).map(k=>[k,p[k]]));
function nodes(id){
 const list=[{id:'root',title:'Foundation',x:170,y:55,icon:'compass',kind:'root',cost:0,gate:1}];
 for(const [i,p] of DISCIPLINE_PLANS[id].entries()){
  const b=i?'right':'left',x=i?259:81,q=BUILDS[id][p.key],real=realStats(q);
  list.push({id:b+'-entry',title:q.name,x,y:135,icon:p.icon,kind:'entry',branch:b,path:p.key,cost:1,gate:5,effect:real,desc:q.desc+' Choose one discipline; the opposite branch closes.'});
  for(const [j,m] of p.minors.entries())list.push({id:b+'-minor'+j,title:m[0],x:i?(j?297:219):(j?121:43),y:225,icon:m[2],kind:'minor'+j,branch:b,path:p.key,cost:DISCIPLINE_COST['minor'+j],gate:DISCIPLINE_LEVEL['minor'+j],effect:m[1],desc:m[3]});
  const c=p.cap;
  list.push({id:b+'-cap',title:c[0],x,y:319,icon:c[2],kind:'cap',branch:b,path:p.key,cost:2,gate:9,effect:c[1],desc:c[3]+' Requires either connected refinement. Buying both minor plaques can delay this one.'});
  list.push({id:b+'-rank2',title:q.name+' II',x,y:410,icon:p.icon,kind:'rank2',branch:b,path:p.key,cost:0,gate:12,effect:real,desc:'Your existing mentor path automatically gains its second rank at level 12. Further ranks remain level-earned. No point cost or capstone prerequisite.'});
 }
 return list;
}
const status=(s,id,n)=>n.kind==='root'?{state:'owned',label:'Existing',detail:'Core skills · no points'}:disciplineEligibility(s,id,n.path,n.kind);
function selectedMember(s,ui){
 const ms=partyMembers(s),m=ms.find(m=>m.id===ui.skillMember)||ms[0];
 if(m&&ui.disciplineMember!==m.id){ui.disciplineMember=m.id;ui.disciplineNode='root';ui.disciplineConfirm=null;}
 return m;
}
function pathBenefits(s,id){
 const active=buildInfo(s,id),q=BUILDS[id][active.path];
 if(!q)return {};
 const result={...disciplineModifiers(s,id)};
 for(const [k,n] of Object.entries(realStats(q)))result[k]=(result[k]||0)+n*active.rank;
 return result;
}
export function disciplinePanel(s,ui={}){
 const m=selectedMember(s,ui);if(!m)return '<p class="tip">Discipline maps appear after a character joins.</p>';
 const id=m.id,ns=nodes(id),lookup=new Map(ns.map(n=>[n.id,n])),active=buildInfo(s,id),k=skillInfo(s,id),left=disciplineBudget(s,id)-disciplineSpent(s,id),n=lookup.get(ui.disciplineNode)||ns[0],w=status(s,id,n);
 const members=partyMembers(s);
 const nav='<nav class="skillMemberTabs" aria-label="Party member disciplines">'+members.map(a=>'<button type="button" data-skill-member="'+esc(a.id)+'" aria-pressed="'+(a.id===id)+'">'+esc(names[a.id]||a.name)+'<small>Lv '+a.level+'</small></button>').join('')+'</nav>';
 const wire=(from,to,outer=false)=>{
  const p=lookup.get(from),q=lookup.get(to),source=status(s,id,p),end=status(s,id,q),owned=source.state==='owned'&&end.state==='owned',eligible=source.state==='owned'&&end.state==='next',klass=owned?'owned':eligible?'eligible':end.state==='blocked'?'blocked':'';
  const x=q.branch==='left'?12:328,d=outer?'M '+p.x+' '+p.y+' C '+x+' '+(p.y+18)+','+x+' '+(q.y-45)+','+q.x+' '+q.y:'M '+p.x+' '+p.y+' C '+p.x+' '+((p.y+q.y)/2)+','+q.x+' '+((p.y+q.y)/2)+','+q.x+' '+q.y;
  return '<path class="disciplineWire '+klass+'" d="'+d+'"/>';
 };
 const lines=['left','right'].flatMap(b=>[wire('root',b+'-entry'),wire(b+'-entry',b+'-minor0'),wire(b+'-entry',b+'-minor1'),wire(b+'-minor0',b+'-cap'),wire(b+'-minor1',b+'-cap'),wire(b+'-entry',b+'-rank2',true)]).join('');
 const tiles=ns.map(nd=>{const st=status(s,id,nd),variant=nd.kind.startsWith('minor')?'minor':nd.kind;
  return '<button type="button" class="disciplineNode '+variant+'" data-discipline-node="'+nd.id+'" data-branch="'+(nd.branch||'core')+'" data-state="'+st.state+'" style="left:'+(nd.x/340*100)+'%;top:'+nd.y+'px" aria-label="'+esc(nd.title+', '+st.label+(nd.effect?', '+effects(nd.effect):''))+'" aria-pressed="'+(n.id===nd.id)+'">'+(st.state==='owned'?'<span class="disciplineMark" aria-hidden="true">✓</span>':st.state==='blocked'?'<span class="disciplineMark" aria-hidden="true">×</span>':'')+svg(nd.icon)+'<strong>'+esc(nd.title)+'</strong><small>'+esc(nd.effect?shortEffects(nd.effect):'Real skill ranks')+'</small><span class="disciplineCost">'+(nd.kind==='root'?'BASE':nd.kind==='rank2'?'AUTO · LV 12':'LV '+nd.gate+' · '+nd.cost+' PT')+'</span></button>';
 }).join('');
 let description=n.kind==='root'?k.specialName+' · Rank '+k.specialRank+(k.healName?' · '+k.healName+' Rank '+k.healRank:'')+'. These existing ranks grow automatically with personal level; no points spent.':effects(n.effect)+'. '+n.desc;
 if(n.kind==='rank2'&&active.path===n.path)description+=' Current rank '+active.rank+'.'+(active.nextLevel?' Next automatic rank at Lv '+active.nextLevel+'.':' Maximum rank.');
 const detail=!active.buildTaught&&!s.story?.chapter3?.complete?'Path training unlocks with story progress.':w.detail;
 const confirm=ui.disciplineConfirm?.member===id&&ui.disciplineConfirm?.node===n.id&&w.state==='next';
 return nav+'<section class="disciplineSheet" aria-label="Wayfinder Disciplines"><div class="skillHero"><canvas width="48" height="48" data-portrait="'+id+'" aria-hidden="true"></canvas><div><b>'+esc(m.name)+'</b><small>Wayfinder Disciplines · Lv '+m.level+'</small></div></div>'+
 '<div class="disciplineBudget"><div><small>POINTS LEFT</small><strong data-discipline-points>'+left+' <span>/ '+disciplineBudget(s,id)+'</span></strong></div><div><b>'+esc(active.path?BUILDS[id][active.path].name:'Choose your discipline')+'</b><small>'+esc(active.path?effects(pathBenefits(s,id)):'Left & right are different paths')+'</small></div></div>'+
 '<p class="disciplineTip">'+(active.buildTaught?'Earn one point every two levels (up to five for this map). The entry is your existing mentor path. Change direction at Mentor Vessa.':'Optional paths become available after mentor training. Your existing skills keep growing automatically.')+'</p>'+
 '<div class="disciplineMap" role="group" aria-label="Connected discipline map"><div class="disciplineMapTitle">THE WAYFINDER DISCIPLINES</div><svg class="disciplineLines" viewBox="0 0 340 462" preserveAspectRatio="none" aria-hidden="true">'+lines+'</svg>'+tiles+'<div class="disciplineFoot">One path · existing ranks continue automatically</div></div>'+
 '<article class="disciplineInspector" data-discipline-inspector><div class="disciplineInspectHead"><div><small>'+esc(n.kind==='root'?'EXISTING PROGRESSION':n.kind==='entry'||n.kind==='rank2'?'CHARACTER PATH':'REFINEMENT')+'</small><h3>'+esc(n.title)+'</h3></div><span data-status="'+w.state+'">'+esc(w.label)+'</span></div><p>'+esc(description)+'</p><small>'+esc(detail)+'</small>'+
 (confirm?'<p class="disciplineConfirm" role="status">Spend '+n.cost+' of '+left+' points? '+(n.kind==='entry'?'The other branch closes until you retrain with Mentor Vessa.':'This refinement stays until you change paths at the mentor.')+'</p><div class="disciplineActions"><button type="button" data-discipline-confirm="yes">Confirm allocation</button><button type="button" data-discipline-confirm="no">Cancel</button></div>':'<div class="disciplineActions"><button type="button" data-discipline-spend="true"'+(w.state!=='next'?' disabled':'')+'>'+esc(w.state==='next'?'Allocate '+n.cost+' point'+(n.cost===1?'':'s'):w.state==='owned'?'Already available':w.label)+'</button><button type="button" data-party-tab="skills">Existing skills</button></div>')+
 '</article></section>';
}
export function disciplineClick(s,ui,b){
 const m=selectedMember(s,ui);if(!m)return false;
 const ns=nodes(m.id),n=ns.find(n=>n.id===ui.disciplineNode)||ns[0];
 if(b.dataset.disciplineNode&&ns.some(n=>n.id===b.dataset.disciplineNode)){
  ui.disciplineNode=b.dataset.disciplineNode;ui.disciplineConfirm=null;return true;
 }
 if(b.dataset.disciplineSpend){
  if(status(s,m.id,n).state==='next')ui.disciplineConfirm={member:m.id,node:n.id};return true;
 }
 if(b.dataset.disciplineConfirm){
  const confirm=ui.disciplineConfirm?.member===m.id&&ui.disciplineConfirm?.node===n.id;
  if(confirm&&b.dataset.disciplineConfirm==='yes')disciplineAction(s,m.id,n.path,n.kind);
  ui.disciplineConfirm=null;return true;
 }
 return false;
}
