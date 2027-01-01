import {appearanceURL} from './wardrobe.mjs';
import {bondMove} from './bonding.mjs';
import {installFieldClarity,actionCue,selectedTargetNote} from './field-clarity.mjs';
import {RANK_LABEL} from './positioning.mjs';
import {levelRequirement,isUniqueFind} from './weapon-levels.mjs';
import {gainText} from './level-progress-ui.mjs';
import {createFramePacer,QUALITY,DEFAULT_SETTINGS} from './settings.mjs'
import {sign} from './insignia.mjs'
import {itemArt} from './art-bridge.mjs'
import {ledger,receipt,lootRecipientLabel} from './spoils.mjs'
import {skillInfo} from './skills.mjs';
import {createMoonfall,eventMode,eventTiming} from './moonfall-renderer.mjs';
const names={negotiate:'Negotiate',fracture:'Strike plate',strike:'Attack',counter:'Counter',stagger:'Interrupted',ward:'Ward',taranGuard:'Guard',magic:'Magic',special:'Special',heal:'Heal all',food:'Item',team:'Team Strike',flee:'Flee',reposition:'Reposition',charge:'Gathering power',surge:'Surge'};
const escape=str=>String(str??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const bar=(n,max=100,kind='hp')=>'<i class="mf-'+kind+'"><u style="width:'+Math.max(0,Math.min(100,(n||0)/Math.max(1,max)*100))+'%"></u></i>';
const safeAppearanceURL=(...args)=>{try{return appearanceURL(...args)}catch{return null}};
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const artNames=['cael','iona','taran','glass-keeper','glass-wisp','glass-mite','road-raider','mire-sprite'];
const fallbackArt=id=>/wisp/i.test(id)?'glass-wisp':/mite/i.test(id)?'glass-mite':/raider|stalker|duelist/i.test(id)?'road-raider':/sprite|reed/i.test(id)?'mire-sprite':'glass-keeper';
const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href=new URL('./moonfall.css',import.meta.url).href;document.head.append(sheet);installFieldClarity(document);
export function encounter(root,G,save,done,getSettings=()=>DEFAULT_SETTINGS){
 const pacer=createFramePacer(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let s,v,id,rig,canvas,busy=false,event=null,start=0,clock=null,raf,food=false,positionMenu=false,targetId=null,impact=false,stageState=null,commandSlots=[];
 const low=()=>reduced.matches||getSettings().reducedEffects;
 const ownView=(raw)=>{if(!raw)return null;let view=JSON.parse(JSON.stringify(raw));view.enemies=(view.enemies?.length?view.enemies:[{id:'foe0',...view.enemy,role:'Lead',enemyId:id,art:fallbackArt(id)}]).map((n,i)=>({...n,id:n.id??('foe'+i),art:artNames.includes(n.art)?n.art:fallbackArt(n.enemyId??id)}));view.enemy=view.enemies.find(e=>e.id===(view.enemy?.id||targetId))||view.enemies.find(e=>e.hp>0)||view.enemies[0];return view};
 const find=id=>id==='enemy'?v.enemies.find(e=>e.hp>0)||v.enemies[0]:[...v.members,...v.enemies].find(m=>m.id===id);
 const who=k=>find(k)?.name||'Encounter';
 const selected=()=>v.enemies.find(e=>e.id===targetId&&e.hp>0)||v.enemies.find(e=>e.hp>0)||v.enemies[0];
 const actionName=e=>e?.action?.startsWith('bond-')?(e.effects?.[0]||'Joint technique'):e?.action==='special'?(find(e.actor)?.specialName||names.special):e?.action==='heal'?(find(e.actor)?.healName||names.heal):names[e?.action]||'Action';
 function results(){
 cancelAnimationFrame(raf);busy=true;root.hidden=false
 const escape=str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
 const r=s.victoryReceipt
 const row=(label,value,tier='')=>'<li'+(tier?' class="loot-tier-'+tier+'"':'')+'><span>'+label+'</span><b>'+escape(value)+'</b></li>'
 root.innerHTML='<section class="rewards" role="dialog" aria-modal="true" aria-labelledby="won"><div class="feast">'+
 G.partyMembers(s).map((m,i)=>'<img style="--i:'+i+'" alt="'+m.name+'" src="'+(m.id==='cael'&&safeAppearanceURL('battle',true)||'artpack/battlers/'+m.id+'-action.png')+'">').join('')+
 '</div><div class="glass"><small>ENCOUNTER COMPLETE</small><h2 id="won">Victory</h2><p>'+escape(r.name)+' defeated</p><ul>'+
 (r.coins?row('Crowns','+'+r.coins):'')+
 (Array.isArray(r.members)&&r.members.length?r.members.map(m=>row(escape(m.name)+' · XP','+'+m.xp+' XP')+(m.to>m.from?row(escape(m.name)+' · Lv '+m.from+' → '+m.to,gainText(m.gains)):'')).join(''):(r.xp?row('Experience','+'+r.xp+' XP'):'')+(r.to>r.from?row('Cael · Level up',Number(r.from)+' → '+Number(r.to)):''))+
 r.loot.map(([id,n],i)=>{const gear=G.EQUIPMENT[id],tier=gear?.rarity,rare=['Rare','Epic','Legendary'].includes(tier);return row('<canvas data-loot="'+escape(id)+'"></canvas>'+escape(id)+(rare?'<small class="lootBadge">'+tier+(isUniqueFind(id)?' unique find':' find')+(levelRequirement(id)>1?' · Lv '+levelRequirement(id):'')+'</small>':''),'×'+n+' · '+lootRecipientLabel(r,i,G.partyMembers(s)),rare?tier.toLowerCase():'')}).join('')+
 '</ul><button id="returnWorld">'+sign('advance')+'Continue</button></div></section>'
 for(const el of root.querySelectorAll('[data-loot]'))itemArt(el,el.dataset.loot,()=>{})
 const back=root.querySelector('#returnWorld')
 back.focus()
 back.onclick=()=>{if(!s.victoryReceipt)return;delete s.victoryReceipt;busy=false;stageState=null;root.hidden=true;root.replaceChildren();save();done()}
 }

 function show(state){
 if(busy||stageState===state&&root.querySelector('.moonfall'))return;s=state;stageState=state;
 if(s.victoryReceipt){results();return}
 id=s.battle?.enemyId||'shade';v=ownView(G.battleView(s));if(!v)return;
 targetId=selected()?.id;food=false;positionMenu=false;root.hidden=false;
 // Reserve a stable slot for every currently unlocked command that could be
 // available within this encounter. Turn state decides which of those slots
 // has an active command, not how many rows the entire battle view occupies.
 const learned=[...new Set(v.members.flatMap(m=>bondMove(s,m.id).map(b=>b.action)))];
 commandSlots=[...(s.battle?.region==='venture'&&s.battle.ventureId==='quay-rescue'?['negotiate']:[]),'strike',...(v.enemies.some(f=>f.armour)?['fracture']:[]),'role','magic','food','special',...(v.members.some(m=>m.id==='iona')?['heal']:[]),'team',...learned,...(v.position?['moveMenu']:[]),'flee'];
 root.innerHTML='<div class="moonfall mf-steady" role="region" aria-label="Turn-based encounter"><header><span class="mf-title">Moonfall Reach</span><span class="mf-count"></span><span class="mf-round"></span></header><div class="mf-order" aria-label="Turn order"></div><div class="mf-position" hidden></div><section class="mf-stage"><canvas width="720" height="840"></canvas><div class="mf-label" role="status"></div></section><div class="mf-targets" aria-label="Select enemy"></div><div class="mf-party"></div><div class="mf-footer" role="status"></div><nav class="mf-commands" aria-label="Battle commands"></nav></div>';
 if(s.battle?.region==='wild'&&['reedMarsh','saltRoad'].includes(s.map))root.querySelector('.mf-title').textContent=G.MAPS[s.map]?.short||'Field encounter';
 if(s.battle?.seasonAtStart||s.battle?.phaseAtStart==='night'){const title=root.querySelector('.mf-title'),season=s.battle.seasonAtStart,phase=s.battle.phaseAtStart==='night'?' · Moonlight':'';title.textContent=title.textContent+(season?' · '+season[0].toUpperCase()+season.slice(1):'')+phase;title.title=season?'Season and time of encounter fixed until battle ends.':'Night-strengthened foes';}
 if(s.battle?.fatiguePenalty){const flag=document.createElement('div');flag.className='mf-fatigue';flag.setAttribute('role','status');flag.textContent='Fatigue · −'+Math.round(s.battle.fatiguePenalty*100)+'% attack · Rest at an inn';flag.style.cssText='text-align:center;color:#ffd9a1;background:#472d37;padding:3px 8px;font-size:11px;border-radius:4px';root.querySelector('.mf-order').before(flag);}
 const columns=commandSlots.length>8?5:4,stageStyle=root.querySelector('.moonfall').style;stageStyle.setProperty('--mf-cols',columns);stageStyle.setProperty('--mf-rows',Math.ceil(commandSlots.length/columns));
 canvas=root.querySelector('canvas');let factor=QUALITY[getSettings().quality]?.factor??1;canvas.width=Math.round(360*factor);canvas.height=Math.round(420*factor);
 try{rig=createMoonfall(canvas)}catch(error){console.warn('Battle scene unavailable; commands remain available.',error);rig=null}
 pacer.reset();paintFailureLogged=false;canvas.onclick=e=>{if(busy)return;let choice=rig?.pick(e.clientX,e.clientY);if(choice){targetId=choice;panel()}};
 // Combat rules are already available; artwork download is never a command lock.
 busy=false;panel();cancelAnimationFrame(raf);
 // Never run the first drawing inside the input/setup path.
 raf=requestAnimationFrame(paint);
 Promise.resolve(rig?.ready).catch(()=>{});
 }
 function panel(){
 const stage=root.querySelector('.moonfall');if(!stage||!v)return;
 const m=v.members.find(m=>m.id===v.activeActor)||v.members.find(m=>m.hp>0)||v.members[0];if(!m)return;
 const target=selected();if(target)targetId=target.id;const pos=v.position;
 const meal=G.availableFood(s,m.id),stock=meal?(G.memberInventory(s,m.id)?.[meal]||0):0;
 const next=typeof v.nextEnemy==='string'?find(v.nextEnemy):v.nextEnemy;
 const active=event?event.actor:v.activeActor;
 stage.querySelector('.mf-count').textContent=v.enemies.some(n=>n.role==='Boss')?'Boss encounter':v.enemies.filter(n=>n.hp>0).length+' / '+v.enemies.length+' foes';
 const positionPanel=stage.querySelector('.mf-position');positionPanel.hidden=!pos;stage.classList.toggle('has-ranks',!!pos);
 if(pos){const aim=pos.aim;positionPanel.innerHTML='<b>'+escape(RANK_LABEL[pos.ranks[m.id]]||'Mid')+'</b><span>'+escape(aim?'Line aimed at '+RANK_LABEL[aim]:'Front +1 attack · Cover −2 attack / hit')+'</span><small>'+escape(pos.threatens?'MOVE / GUARD':pos.threat?'RANK CLEAR':aim?'NEXT LINE':'POSITION')+'</small>';positionPanel.classList.toggle('danger',!!pos.threatens);}
 stage.querySelector('.mf-round').textContent='R '+(v.round??1);
 stage.querySelector('.mf-order').innerHTML='<b>◆ '+escape(who(active))+'</b> <span>›</span> '+escape(event?'Resolving':next?.name||'Enemy reply');
 stage.querySelector('.mf-label').innerHTML=event?(escape(event.type==='victory'?'Victory':event.type==='defeat'?'Fallen':event.type==='flee'?'Retreat':who(event.actor)+(event.partner?' & '+who(event.partner):'')+' · '+actionName(event))+'<small>'+escape(event.effects?.join(' · ')||'')+'</small>'):(escape(target?.role||'Enemy')+' · '+escape(target?.name)+'　'+(target?.hp??0)+'/'+(target?.maxHp??0)+' HP<small>'+escape([target?.stance&&target.stance!=='normal'?({surge:'Surge incoming',armour:'Armoured',exposed:'Exposed'}[target.stance]||target.stance):null,target?.armour?(target.armour.broken?'Plate broken':'Plate '+target.armour.remaining+'/'+target.armour.max):null,next?.name?'Next reply · '+next.name+(next?.stance&&next.stance!=='normal'?' · '+next.stance:''):null].filter(Boolean).join(' · ')||'Tap an enemy to aim')+'</small>');
 stage.classList.toggle('has-armour',v.enemies.some(n=>n.armour));
 stage.querySelector('.mf-targets').innerHTML=v.enemies.map(n=>'<button type="button" data-aim="'+escape(n.id)+'" class="'+(n.id===targetId?'on':'')+'" '+(busy||n.hp<=0?'disabled':'')+' aria-label="Target '+escape(n.name)+(n.armour?' · '+(n.armour.broken?'plate broken':'plate '+n.armour.remaining+' of '+n.armour.max):'')+'" aria-pressed="'+(n.id===targetId)+'">'+(['Lead','Boss'].includes(n.role)?'★ ':'')+escape(n.role||'Foe')+(next?.id===n.id?' <span class="fcNext" title="Next reply">◆</span>':'')+'<small>'+n.hp+'/'+n.maxHp+'</small>'+(n.armour?'<small class="mf-shell '+(n.armour.broken?'broken':'')+'">'+(n.armour.broken?'Broken':'Plate '+n.armour.remaining+'/'+n.armour.max)+'</small>':'')+'</button>').join('');
 stage.querySelector('.mf-party').innerHTML=v.members.map(n=>'<article class="'+(n.id===active?'on ':'')+(n.hp<=0?'down':'')+'"><img alt="" src="'+(n.id==='cael'&&safeAppearanceURL('portrait')||'moonfall/'+escape(n.id)+'-square.png')+'"><span>'+escape(n.name)+'</span><small>'+(pos?escape(RANK_LABEL[pos.ranks[n.id]]||'Mid')+' · ':'')+n.hp+' / '+n.maxHp+' HP</small>'+bar(n.hp,n.maxHp)+'<small>Charge '+n.gauge+'/'+(n.gaugeMax||100)+'</small>'+bar(n.gauge,n.gaugeMax||100,'charge')+'</article>').join('');
 const footer=stage.querySelector('.mf-footer'),baseFooter=(v.protectedTarget?('Traveller '+v.protectedTarget.hp+'/'+v.protectedTarget.maxHp+' · shelter '+v.protectedTarget.turns+'/'+v.protectedTarget.goal+' · '):'')+'Resonance '+v.teamGauge+'/'+(v.teamMax||100);
 const footerDetail=food?'Choose an item recipient':positionMenu?'Choose an adjacent rank. Moving consumes this turn; no charge.':event?'Action resolving':skillInfo(s,m.id)?.masteryBonus?'Honed +'+skillInfo(s,m.id).masteryBonus+' special':'';
 footer.innerHTML=escape(baseFooter)+(footerDetail?' · '+escape(footerDetail):'')+(!food&&!positionMenu&&!event?selectedTargetNote(s,v,target):'');
 const command=(key,label,detail,disabled=false,aimId='',fullDetail=detail)=>{const cue=!disabled&&!busy&&!event&&!food&&!positionMenu?actionCue(s,v,target,key):'',visibleCue=key==='fracture'?'':cue;return '<button data-turn="'+v.turn+'" data-key="'+key+'" data-target="'+escape(aimId)+'" title="'+escape([label,fullDetail,cue].filter(Boolean).join(' · '))+'" '+(busy||disabled?'disabled':'')+'>'+escape(label)+'<small>'+escape(detail)+'</small>'+(visibleCue?'<small class="fcCue'+(/blunts|risk|surges/.test(visibleCue)?' fcRisk':'')+'">'+escape(visibleCue)+'</small>':'')+'</button>'};
 const role={cael:'counter',iona:'ward',taran:'taranGuard'}[m.id],skill=skillInfo(s,m.id),cg=m.chargeGain||skill?.chargeRates||{},charge=m.gauge??0;
 const commands={
  strike:command('strike','Attack','+'+(cg.strike??0)+' charge',!v.can.strike),
  role:role?command(role,names[role],'+'+(cg[role]??0)+' charge',!v.can[role]):'',
  magic:command('magic','Magic',charge+'/100',!v.can.magic),
  food:command('food','Item',(meal||'None')+' ×'+stock,!v.can.food),
  special:command('special',m.specialName||'Special',m.specialUnlocked?'R'+(m.skillRank||skill?.specialRank||1)+' · '+charge+'/'+(m.specialCost||100)+(skill?.masteryBonus?' · H+'+skill.masteryBonus:''):'Lv '+(skill?.specialUnlock||2)+' unlock',!v.can.special),
  team:command('team','Team Strike',v.teamGauge+'/'+(v.teamMax||100),!v.can.team),
  flee:command('flee','Flee','Retreat',!v.can.flee)
 };
 if(v.can.negotiate)commands.negotiate=command('negotiate','Negotiate','Offer safe withdrawal',false);
 if(target?.armour?.targetable)commands.fracture=command('fracture','Strike plate','Turn · '+target.armour.remaining+' left',!v.can.fracture);
 if(m.id==='iona')commands.heal=command('heal',skill?.healName||'Heal all',m.healUnlocked?'R'+(skill?.healRank||1)+' · '+charge+'/'+(m.healCost||100):'Lv '+(skill?.healUnlock||3)+' unlock',!v.can.heal);
 if(pos)commands.moveMenu=command('moveMenu','Move','Uses turn',!v.can.reposition);
 for(const b of v.bondMoves||[]){const detail=b.ready?'100 team charge':b.reason,short=({"Both partners must be conscious.":'Both conscious needed',"Already used this encounter.":'Used this encounter',"Neither partner needs healing.":'No healing needed',"Wait for a partner’s turn.":'Partner’s turn'})[detail]||detail;commands[b.action]=command(b.action,b.name,short,!b.ready,'',detail);}
 const blank='<span class="mf-slot-empty" aria-hidden="true"></span>';
 let slots=food?[...v.members.map(n=>command('eat',n.name,n.hp+'/'+n.maxHp,!n.hp||n.hp===n.maxHp,n.id)),command('back','Back','Cancel')]:positionMenu?[...(pos?.options||[]).map(r=>command('reposition',RANK_LABEL[r],'Move here',false,r)),command('back','Back','Cancel')]:commandSlots.map(k=>commands[k]||blank);
 stage.querySelector('.mf-commands').innerHTML=slots.join('');
 }
 function applyEvent(ev,actor){
 const hits=Array.isArray(ev.hits)&&ev.hits.length?ev.hits:[ev];
 for(const h of hits){let target=find(h.target);if(target)target.hp=Math.max(0,Math.min(target.maxHp,target.hp+(h.heal||0)-(h.damage||0)))}
 if(ev.armour){const f=find(ev.armour.target);if(f?.armour){f.armour.remaining=ev.armour.remaining;f.armour.broken=ev.armour.broken;f.armour.targetable=!ev.armour.broken;}}
 if(ev.position&&v.position)v.position.ranks[ev.actor]=ev.position.to;if(v.position&&ev.aim){if(ev.action==='charge')v.position.aim=ev.aim;else if(ev.action==='surge')v.position.aim=null;}
 if(ev.type==='player'){let m=v.members.find(m=>m.id===actor);if(m&&ev.gauge!=null)m.gauge=ev.gauge;if(ev.teamGauge!=null)v.teamGauge=ev.teamGauge}
 }
 root.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b||busy||b.disabled||!s?.battle)return;
 if(b.dataset.aim){targetId=b.dataset.aim;panel();return}
 if(+b.dataset.turn!==v.turn)return;const k=b.dataset.key;
 if(k==='food'||k==='moveMenu'||k==='back'){food=k==='food';positionMenu=k==='moveMenu';panel();return}
 const actor=v.activeActor,before=ledger(s),name=v.enemies.find(n=>n.role==='Boss'||n.role==='Lead')?.name||v.enemy?.name||'Enemy';
 const cmd=k==='eat'?'food':k,target=k==='eat'||k==='reposition'?b.dataset.target:targetId;
 if(!G.battleAction(s,cmd,k==='eat'?G.availableFood(s,actor):null,actor,target,v.turn))return;
 busy=true;food=false;positionMenu=false;let raw=G.battleView(s),next=ownView(raw);if(!s.battle&&raw?.outcome==='victory')s.victoryReceipt=receipt(before,s,name+(v.enemies.length>1?' formation':''));
 try{save();for(const ev of raw?.lastEvents||[]){
 event=ev;impact=false;const n=find(ev.actor),a=artNames.indexOf(n?.art||ev.actor);clock=eventTiming(ev,low(),a>=0?a:0);start=performance.now();panel();
 await wait(clock.impact);applyEvent(ev,actor);impact=true;panel();
 await wait(clock.total-clock.impact);
 }}catch(error){console.warn('Battle animation skipped; action already saved.',error);}
 busy=false;event=null;impact=false;v=next;
 if(s.victoryReceipt){results();return}
 if(s.battle){panel();return}
 cancelAnimationFrame(raf);stageState=null;root.hidden=true;root.replaceChildren();done();
 });
 let paintFailureLogged=false;
 function paint(now){
 if(!root.querySelector('.moonfall')||!rig||!v)return;
 const settings=getSettings();if(!pacer.due(now,settings.fps)){raf=requestAnimationFrame(paint);return}
 try{rig.draw(now,{v,event,animationStart:start,duration:clock?.total||2200,low:low(),targetId,impact,victory:event?.type==='victory'});}
 catch(error){if(!paintFailureLogged){paintFailureLogged=true;console.warn('Battle scene drawing failed; commands remain available.',error);}try{rig.fallback?.(v,targetId)}catch{}}
 raf=requestAnimationFrame(paint)
 }
 return {show,get busy(){return busy}}
}
