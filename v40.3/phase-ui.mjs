import {phaseAccess,phaseView,phaseAction} from './world-phase.mjs';
import {clockLight} from './campaign-climate.mjs';
const b=(tide,label,current)=>'<button type="button" class="phaseButton" data-phase-tide="'+tide+'" aria-pressed="'+(current.tide===tide)+'">'+label+'</button>';
export function phasePanel(s){
 if(!phaseAccess(s)||s.story?.chapter4?.complete!==true)return '';
 const p=phaseView(s),options=[b('high','High water',p),b('low','Low water',p)];
 return '<section class="phaseBlock"><h3>Tide crossing</h3><p>Choose the coast’s water level. The upper road always remains open. The game clock determines the light naturally; changing the tide does not advance time, rest, restore health or grow crops.</p><div class="phaseButtons">'+options.join('')+'</div><small>Current: '+(p.tide==='low'?'Low water':'High water')+'</small></section>';
}
// The old phase engine is still the authoritative tide/safety validator.
// Never represent light as an editable input: use the current natural clock.
export function phaseTideAction(s,tide){
 if(s.story?.chapter4?.complete!==true||!['high','low'].includes(tide))return false;
 if(!phaseAction(s,clockLight(s),tide))return false;
 s.event=(tide==='high'?'High water':'Low water')+' · Tide crossing set; clock and rest unchanged.';
 return true;
}
export function installPhaseStyle(doc){if(doc.getElementById('phaseStyle'))return;const s=doc.createElement('style');s.id='phaseStyle';s.textContent='.phaseBlock{margin:10px 0 4px;border:1px solid #88765d;background:#203b3d;padding:10px;border-radius:8px;color:#e9e0c7;min-width:0}.phaseBlock h3{font-size:16px;color:#f0d2a0;margin:0 0 6px}.phaseBlock p{font-size:13px;line-height:1.4;margin:0 0 8px}.phaseButtons{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}.phaseButton{width:100%;min-height:44px;font-size:13px;white-space:normal;line-height:1.2;padding:7px 4px;background:linear-gradient(#52615b,#304445);border:1px solid #8d886b;border-radius:6px;color:#f3e1bb;font-weight:700}.phaseButton[aria-pressed=true]{border:2px solid #efd4a0;background:#677a67;color:#fff0c8}.phaseBlock small{display:block;font-size:12px;color:#bdd7ca;margin-top:6px}';doc.head.append(s);}
