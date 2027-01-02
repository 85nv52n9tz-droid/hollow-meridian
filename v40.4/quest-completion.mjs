// UI-only completion receipts. Do not grant rewards or write quest progress.
export function createQuestCompletionTracker(initial){
 const completed=j=>[...(j?.optional??[]),...(j?.priority??[])].filter(q=>q.status==='completed');
 let seen=new Set(completed(initial).map(q=>q.id));
 return {
  scan(j){if(j?.invalid)return [];const fresh=[];for(const q of completed(j)){if(!seen.has(q.id)){seen.add(q.id);fresh.push({id:q.id,title:q.title,reward:q.reward||''});}}return fresh;},
  reset(j){seen=new Set(completed(j).map(q=>q.id))}
 };
}
export function createQuestCompletionToast(doc=document){
 const queue=[];let current=null,currentReceipt=null;
 const key=q=>q.id||[q.label,q.title].join('|');
 function close(){current?.remove();current=null;currentReceipt=null;next()}
 function next(){
  if(current||!queue.length)return;
  currentReceipt=queue.shift();current=doc.createElement('aside');current.className='questCompleteToast';current.setAttribute('role','status');current.setAttribute('aria-live','polite');current.setAttribute('aria-atomic','true');
  const mark=doc.createElement('span');mark.className='questCompleteMark';mark.setAttribute('aria-hidden','true');mark.textContent='✓';
  const text=doc.createElement('div'),label=doc.createElement('small'),title=doc.createElement('strong'),reward=doc.createElement('p');
  function paint(q){label.textContent=q.label||'QUEST COMPLETE';title.textContent=q.title;reward.textContent=q.detail||(q.reward?'Reward · '+q.reward:'Added to your Completed quests.');dismiss.setAttribute('aria-label',q.label==='LEVEL UP'?'Dismiss level update':q.label?'Dismiss field guide update':'Dismiss quest completion')}
  const dismiss=doc.createElement('button');dismiss.type='button';dismiss.textContent='×';dismiss.onclick=e=>{e?.preventDefault();e?.stopPropagation();close()};
  dismiss.addEventListener('pointerdown',e=>e.stopPropagation());dismiss.addEventListener('pointerup',e=>e.stopPropagation());
  paint(currentReceipt);text.append(label,title,reward);current.append(mark,text,dismiss);doc.body.append(current);
  // No timer: the player decides when these instructions/rewards are read.
  current.paintReceipt=paint;
 }
 return {
  enqueue(receipts){
   for(const q of receipts){
    // A later update of the same event replaces its stale text, instead of
    // stockpiling repeated level or skill changes while the player reads.
    if(currentReceipt&&key(currentReceipt)===key(q)){currentReceipt=q;current.paintReceipt(q);continue;}
    const index=queue.findIndex(a=>key(a)===key(q));
    if(index>=0)queue[index]=q;else queue.push(q);
   }
   next()
  },
  clear(){queue.length=0;current?.remove();current=null;currentReceipt=null}
 };
}

// Read-only, session-local objective transitions. The existing quest journal
// remains authoritative; this does not add any quest flags or grant rewards.
const cleanText=x=>String(x??'').trim().replace(/\s+/g,' ');
function thoughtEntry(q,main=false){
 const text=cleanText(main?q.text:q.objective),title=cleanText(q.title),where=cleanText(q.where),status=main?'active':q.status;
 return {id:main?'@main':q.id,title,text,where,status,key:JSON.stringify([status,title,text]),main};
}
function thoughtsSnapshot(main,journal){
 return new Map([thoughtEntry(main,true),...[...(journal?.optional??[]),...(journal?.priority??[])].map(q=>thoughtEntry(q))].map(q=>[q.id,q]));
}
export function createQuestThoughtTracker(main,journal){
 let previous=thoughtsSnapshot(main,journal),shown=new Set([...previous.values()].map(q=>q.id+q.key));
 return {
  scan(main,j){
   const next=thoughtsSnapshot(main,j),fresh=[];
   for(const q of next.values()){
    const prior=previous.get(q.id);
    // Only an accepted/active quest, genuine new objective, or main story
    // change. Newly visible offers and completion receipts are not thoughts.
    if(q.status!=='active'||!q.text||q.key===prior?.key||shown.has(q.id+q.key))continue;
    fresh.push(q);shown.add(q.id+q.key);
   }
   previous=next;
   // The main objective remains useful, but a side-quest interaction's
   // specific direction is more important when both advance together.
   return fresh.sort((a,b)=>Number(a.main)-Number(b.main));
  },
  valid(q){const current=previous.get(q.id);return !!current&&current.status==='active'&&current.key===q.key},
  reset(main,j){previous=thoughtsSnapshot(main,j);shown=new Set([...previous.values()].map(q=>q.id+q.key));}
 };
}

export function thoughtLine(q){
 let text;
 if(/^Continue the main story until /i.test(q.text)){
  text=q.text.replace(/^Continue the main story until /i,'I’ll continue the main story until ');
 }else if(/^Continue the journey until /i.test(q.text)){
  text=q.text.replace(/^Continue the journey until /i,'I’ll continue the journey until ');
 }else{
  // Keep the exact action words and named places. Other authored objectives
  // can be full sentences (rather than a verb), so preserve them verbatim.
  const verb=/^(Visit|Meet|Speak|Ask|Find|Go|Take|Read|Open|Examine|Inspect|Collect|Return|Travel|Follow|Complete|Use|Board|Leave|Reach|Search|Challenge|Descend|Gather|Check|Bring|Defeat|Deliver|Talk|Recover|Choose|Explore|Continue)\b/;
  text=verb.test(q.text)?'I should '+q.text[0].toLowerCase()+q.text.slice(1).replace(/[.!?]$/,'')+'.':'Next: '+q.text;
 }
 const where=cleanText(q.where);
 // Some future quests separate an actor from their location. Preserve the
 // specific authored destination without repeating it or exposing a hidden one.
 if(where&&!/^(Later in (?:your|the) journey|Remembered|Unknown|Not yet discovered|Anywhere|Current location)$/i.test(where)&&!text.toLowerCase().includes(where.toLowerCase()))text+=' · '+where;
 return text;
}
export function createQuestThoughtBubble(parent,tracker,doc=document){
 const root=doc.createElement('aside'),label=doc.createElement('small'),title=doc.createElement('strong'),line=doc.createElement('p'),dismiss=doc.createElement('button'),mark=doc.createElement('span');
 root.id='questThought';root.hidden=true;root.setAttribute('role','status');root.setAttribute('aria-live','polite');root.setAttribute('aria-atomic','true');label.textContent='CAEL · NEXT STEP';
 dismiss.type='button';dismiss.className='questThoughtDismiss';dismiss.setAttribute('aria-label','Dismiss quest hint');mark.setAttribute('aria-hidden','true');mark.textContent='×';dismiss.append(mark);
 root.append(label,title,line,dismiss);parent.append(root);
 let queue=[],current=null;
 const clear=()=>{root.hidden=true;root.style.removeProperty('left');root.style.removeProperty('top');current=null};
 // Only this small button accepts pointer input; the bubble body still lets
 // players tap the world beneath it. It does not change campaign/save state.
 for(const event of ['pointerdown','pointerup'])dismiss.addEventListener(event,e=>e.stopPropagation());
 dismiss.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();clear()});
 return {
  enqueue(items){
   queue=queue.filter(tracker.valid);
   if(current&&!tracker.valid(current))clear();
   // Keep at most the newest still-relevant notice for each quest. Unlike an
   // arbitrary queue cap, this never drops an unread valid objective.
   for(const item of items){
    if(current?.id===item.id&&current.key===item.key)continue;
    queue=queue.filter(x=>x.id!==item.id);queue.push(item);
   }
  },
  tick(now,blocked,anchor){
   queue=queue.filter(tracker.valid);
   if(current&&!tracker.valid(current))clear();
   if(blocked||!anchor){root.hidden=true;return}
   if(!current&&queue.length){
    current=queue.shift();title.textContent=current.title;line.textContent=thoughtLine(current);
   }
   if(!current)return;
   const w=Math.max(0,parent.clientWidth),h=Math.max(0,parent.clientHeight);
   if(w<1||h<1){root.hidden=true;return}
   root.hidden=false;
   const rw=Math.min(root.offsetWidth,w-20),rh=root.offsetHeight;
   root.style.left=Math.max(rw/2+10,Math.min(w-rw/2-10,anchor.x))+'px';
   root.style.top=Math.max(Math.min(h-160,anchor.y),rh+60)+'px';
  },
  reset(){queue=[];clear()}
 };
}
