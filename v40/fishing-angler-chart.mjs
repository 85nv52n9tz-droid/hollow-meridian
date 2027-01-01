// Live angler chart. Every point and rank is read from fishing.mjs;
// preview-only XP, chapter stepping and reset controls are deliberately absent.
import {anglerView,ANGLER_SKILLS} from './fishing.mjs';
const BRANCHES=[
{name:'Handling',sub:'The line',color:'#79c2c5',ids:['steady','endurance']},
{name:'Discovery',sub:'The waters',color:'#add390',ids:['lurecraft','baitcare']},
{name:'Trading',sub:'The market',color:'#e8b677',ids:['marketcraft','fishtrade']}
];
const descriptions={
steady:['Wider window','Keep the marker safely within moving capture windows.'],
endurance:['More time','More time to land a fish and faster capture-window alignment.'],
lurecraft:['Rare odds','Shift common catch odds toward rare finds, within each regional rarity cap.'],
baitcare:['Save bait','Chance to retain bait on a genuine cast, without changing rod wear.'],
marketcraft:['Bait discount','Lower bait prices by one crown per rank, subject to the regional discount and price floor.'],
fishtrade:['Sale bonus','Earn more crowns when selling your catches, up to the species value cap.']
};
const SKILLS=ANGLER_SKILLS.map(k=>({...k,short:descriptions[k.id][0],desc:descriptions[k.id][1]}));
const threshold=level=>(level-1)*15+(level-1)*(level-2)*3;
const chosen=new WeakMap(),gate=[1,1,20,50,80];
function skillStatus(a,id,rank){const current=a.ranks[id];if(rank<=current)return 'earned';if(rank>a.rankCap)return 'locked';return rank===current+1?'available':'prereq'}
const symbols={
root:'<path d="M12 2l3.2 6.8L22 12l-6.8 3.2L12 22l-3.2-6.8L2 12l6.8-3.2L12 2Z" stroke="currentColor" fill="none" stroke-width="1.5"/><circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="1.5"/>',
steady:'<path d="M3 21L18 4m-4 4 3 3m-2-2 3 3M18 4q4 5 1 10l-2 4m-2-2v2q0 2 2 2t2-2"/><circle cx="17" cy="11" r="1.4"/>',
endurance:'<circle cx="12" cy="12" r="8"/><path d="M12 4V2m0 10 4-3m-4 3v4M6 5 4 3m14 2 2-2"/><circle cx="12" cy="12" r="1"/>',
lurecraft:'<path d="M3 12q5-7 12-3l4-4v14l-4-4q-7 4-12-3Zm1 0h10"/><circle cx="8" cy="11" r="1"/><path d="M17 2v4m-2-2h4"/>',
baitcare:'<path d="M5 4q-2 6 5 6t4 5q-2 5-7 3M16 4q0-3 3-2t1 5l-3 4"/><circle cx="6" cy="19" r="2"/><path d="M3 15l2 1m5-3 2 1m1-5 2 1"/>',
marketcraft:'<path d="M5 9h14l-1 11H6L5 9Zm4 0V6a3 3 0 0 1 6 0v3"/><path d="M9 15h6m-3-3v6"/>',
fishtrade:'<circle cx="12" cy="12" r="8"/><path d="M8 12q3-4 6-1l3-2v6l-3-2q-3 3-6-1Zm4-9v2m0 14v2"/>'
};
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+symbols[id]+'</svg>';
const branchOf=id=>BRANCHES.find(b=>b.ids.includes(id));
const early=r=>Math.min(2,r),late=r=>Math.max(0,r-2),f=n=>Number.isInteger(n)?String(n):n.toFixed(1);
function benefit(id,r){if(id==='steady')return '+'+f(early(r)*2.5+late(r)*1.5)+' percentage points to safe-zone width';if(id==='endurance')return '+'+(early(r)*3+late(r))+'s time · +'+(early(r)*7+late(r)*3)+'% alignment speed';if(id==='lurecraft')return '+'+(early(r)*2+late(r))+' percentage points rare odds (capped)';if(id==='baitcare')return (early(r)*15+late(r)*5)+'% bait conservation chance';if(id==='marketcraft')return 'Up to '+r+' C off bait (price floor 1 C)';return 'Up to +'+r+' C per fish (species cap)'}

function getSelection(s,a){const prior=chosen.get(s);return prior?{id:prior.id,rank:prior.rank||Math.min(5,a.ranks[prior.id]+1)}:{id:'steady',rank:Math.min(5,a.ranks.steady+1)}}
function graph(a,selected){
 const x=[60,180,300],ys=[155,250];let lines='<path d="M180 54 V66 C180 75 60 69 60 85 M180 66 V85 M180 66 C180 75 300 69 300 85" fill="none" stroke="#bba979" stroke-width="1.6" stroke-linecap="round"/>';
 let nodes='<div class="root-node" aria-label="Angler root">'+icon('root')+'</div>';
 BRANCHES.forEach((b,i)=>{
 const cx=x[i],color=b.color;
 lines+='<path d="M'+cx+' 96 L'+cx+' 130 M'+cx+' 96 Q'+(cx+38)+' 104 '+(cx+38)+' 135 V215 Q'+(cx+38)+' 222 '+cx+' 226" fill="none" stroke="'+color+'" stroke-width="1.4" opacity=".75" stroke-linecap="round"/><circle cx="'+cx+'" cy="96" r="3" fill="'+color+'"/>';
 nodes+='<div class="branch-label" style="left:'+(cx/3.6)+'%;--branch:'+color+'">'+b.name+'<small>'+b.sub+'</small></div>';
 b.ids.forEach((id,j)=>{const k=SKILLS.find(k=>k.id===id),r=a.ranks[id];nodes+='<button type="button" class="skill-node" data-angler-select="'+id+'" data-state="'+(r?'earned':'available')+'" aria-pressed="'+(id===selected)+'" aria-label="'+k.name+', rank '+r+' of '+a.rankCap+'" style="left:'+(cx/3.6)+'%;top:'+(ys[j]/3.1)+'%;--branch:'+color+'"><span class="medallion">'+icon(id)+'</span><span class="skill-name">'+k.name+'</span><span class="node-short">'+k.short+'</span><span class="beads">'+Array.from({length:5},(_,k)=>'<i class="'+(k<r?'earned':k<a.rankCap?'available':'locked')+'"></i>').join('')+'</span></button>'})
 });
 return '<svg class="graph-lines" viewBox="0 0 360 310" preserveAspectRatio="none" aria-hidden="true">'+lines+'</svg>'+nodes;
}
function detail(a,selected,rank){
 const k=SKILLS.find(k=>k.id===selected),b=branchOf(selected),owned=a.ranks[selected],cap=a.rankCap,st=skillStatus(a,selected,rank),eligible=st==='available'&&a.points>0;
 const reason=st==='earned'?'Already learned.':st==='locked'?'Unlocks in Chapter '+gate[rank-1]+'.':st==='prereq'?'First learn rank '+(rank-1)+'.':a.points<1?'Earn another angler level to gain a point.':'Requires '+(rank===1?'no earlier rank':'rank '+(rank-1))+', 1 point.';
 return '<section class="detail" style="--branch:'+b.color+'" aria-label="Skill details"><div class="detail-head"><div class="detail-icon">'+icon(selected)+'</div><div><div class="detail-kicker">'+b.name.toUpperCase()+' · RANK '+owned+' / '+cap+'</div><h2>'+k.name+'</h2></div></div><p class="detail-desc">'+k.desc+'</p><div class="rank-track" aria-label="Connected ranks">'+Array.from({length:5},(_,i)=>{const n=i+1,x=skillStatus(a,selected,n);return '<button type="button" class="rank-node" data-angler-rank="'+n+'" data-state="'+x+'" aria-pressed="'+(n===rank)+'" aria-label="Rank '+n+', '+x+'"><span class="rank-orb">'+(x==='earned'?'✓':n)+'</span><small>'+(x==='earned'?'Learned':x==='locked'?'Ch '+gate[i]:x==='available'?'1 point':'Prior rank')+'</small></button>'}).join('')+'</div><div class="effect"><span>Current · '+benefit(selected,owned)+'</span><b>Rank '+rank+' · '+benefit(selected,rank)+'</b><div class="reason">'+reason+'</div></div><button type="button" class="learn fishBtn" data-fish="skill" data-fish-id="'+selected+'" '+(!eligible?'disabled':'')+'>'+(st==='earned'?'Rank learned':st==='locked'?'Chapter '+gate[rank-1]+' required':st==='prereq'?'Prior rank required':a.points<1?'No points available':'Learn rank '+rank+' · 1 point')+'</button></section>';
}
export function anglerChartHTML(s){
 const a=anglerView(s),{id,rank}=getSelection(s,a),lv=a.level,progress=lv===100?100:(a.xp-threshold(lv))/(threshold(lv+1)-threshold(lv))*100;
 return '<section class="fishAnglerChart"><header class="angerMast"><div class="chart-title"><span>ANGLER’S CHART</span><span>Follow the line. Master the water.</span></div></header><section class="progress" aria-label="Angler progress"><div><small>ANGLER LEVEL</small><strong id="anglerChartLevel">'+lv+'</strong></div><div class="xp"><div><small>EXPERIENCE</small><b>'+ (lv===100?'Master angler':a.next+' XP to level '+(lv+1)) +'</b></div><div class="xp-track"><i style="width:'+Math.max(0,Math.min(100,progress))+'%"></i></div></div><div><small>POINTS</small><strong id="anglerChartPoints">'+a.points+'</strong></div></section><section class="chart" aria-label="Branched angling skill chart"><div class="chart-title"><span>THREE DISCIPLINES</span><span>Rank cap · '+a.rankCap+'</span></div><div class="graph">'+graph(a,id)+'</div><div class="legend"><span><i class="earned"></i> Learned</span><span><i class="available"></i> Available</span><span><i class="locked"></i> Locked</span></div></section>'+detail(a,id,rank)+'<p class="fishTip">Each genuine catch earns angler experience. Spend these points on fishing skills, not combat upgrades.</p></section>';
}
export function bindAnglerChart(panel,s){
 const chart=panel.querySelector('.fishAnglerChart');if(!chart)return;
 chart.addEventListener('click',e=>{
  const node=e.target.closest('[data-angler-select],[data-angler-rank]');
  if(node){e.preventDefault();e.stopPropagation();const a=anglerView(s),current=getSelection(s,a);const id=node.dataset.anglerSelect||current.id,rank=node.dataset.anglerRank?Number(node.dataset.anglerRank):Math.min(5,a.ranks[id]+1);chosen.set(s,{id,rank});const parent=chart.parentElement;chart.outerHTML=anglerChartHTML(s);bindAnglerChart(parent,s);parent.querySelector(node.dataset.anglerSelect?'[data-angler-select="'+id+'"]':'[data-angler-rank="'+rank+'"]')?.focus({preventScroll:true});return}
  const learn=e.target.closest('[data-fish="skill"]');if(learn&&!learn.disabled)chosen.set(s,{id:learn.dataset.fishId,rank:0});
 });
}
