// Device-local presentation only; no game save or party references.
export const SETTINGS_KEY='hollow-meridian-device-settings-v1';
export const DEFAULT_SETTINGS=Object.freeze({quality:'balanced',fps:60,followers:true,reducedEffects:false});
export const QUALITY=Object.freeze({
 eco:Object.freeze({factor:.75,label:'Eco',description:'Lighter rendering · fewer light effects'}),
 balanced:Object.freeze({factor:1,label:'Balanced',description:'Original detail and effects'}),
 ultra:Object.freeze({factor:1.25,label:'Ultra',description:'Sharper rendering · original effects'})
});
export function normalizeSettings(raw){
 return {quality:Object.hasOwn(QUALITY,raw?.quality)?raw.quality:DEFAULT_SETTINGS.quality,
 fps:[30,60].includes(raw?.fps)?raw.fps:DEFAULT_SETTINGS.fps,
 followers:typeof raw?.followers==='boolean'?raw.followers:DEFAULT_SETTINGS.followers,
 reducedEffects:typeof raw?.reducedEffects==='boolean'?raw.reducedEffects:DEFAULT_SETTINGS.reducedEffects}
}
export function loadSettings(storage){try{return normalizeSettings(JSON.parse(storage.getItem(SETTINGS_KEY)||'null'))}catch{return normalizeSettings(null)}}
export function updateSettings(current,change,storage){
 const next=normalizeSettings({...current,...change});
 try{storage.setItem(SETTINGS_KEY,JSON.stringify(next))}catch{}
 return next
}
export function backingScale(width,height,quality='balanced'){
 return Math.min(1.5,1050/Math.max(1,width,height))*QUALITY[quality].factor;
}
export function renderPolicy(settings){
 return {renderFactor:QUALITY[settings.quality].factor,ambientEffects:!settings.reducedEffects&&settings.quality!=='eco',
 showFollowers:settings.followers,reduceMotion:settings.reducedEffects}
}
// Pacing controls draws only. Wall-clock/RAF simulation and event time are
// deliberately independent. Carry deadline across refresh quantisation.
export function createFramePacer(){
 let last=-Infinity,next=-Infinity,previous=0;
 return {reset(){next=last=-Infinity;previous=0},
  due(now,target){
   const interval=1000/target;
   if(previous!==target||now<last||now-last>500){next=now;previous=target}
   if(now+.75<next)return false;
   last=now;next+=interval;
   if(next<=now+.75)next=now+interval;
   return true
  }};
}
const button=(key,value,label,on,description='')=>'<button type="button" class="settings-choice" data-setting="'+key+'" data-value="'+value+'" aria-pressed="'+on+'"><b>'+label+'</b>'+(description?'<small>'+description+'</small>':'')+'</button>';
export function settingsBody(s){
 const choices=Object.entries(QUALITY).map(([k,q])=>button('quality',k,q.label,k===s.quality,q.description)).join('');
 return '<div class="settings-ui"><p class="settings-intro">Adjust how the game looks and runs on this device. Your adventure is unchanged.</p>'+
 '<fieldset><legend>Graphics detail</legend><div class="settings-grid three">'+choices+'</div></fieldset>'+
 '<fieldset><legend>Frame rate target</legend><div class="settings-grid">'+[30,60].map(f=>button('fps',f,f+' FPS',f===s.fps)).join('')+'</div><p>Actual performance depends on your device. Movement and battles run at the same speed.</p></fieldset>'+
 '<fieldset><legend>Exploration party</legend><div class="settings-grid">'+[true,false].map(v=>button('followers',v,v?'Show followers':'Hide followers',s.followers===v)).join('')+'</div><p>Hiding followers is visual only. Recruited allies remain in your party and battles.</p></fieldset>'+
 '<fieldset><legend>Visual effects</legend><div class="settings-grid">'+[false,true].map(v=>button('reducedEffects',v,v?'Reduced':'Full',s.reducedEffects===v)).join('')+'</div><p>Reduce moving water, weather, ambient lights and combat flourishes. Clear action cues remain.</p></fieldset>'+
 '<button type="button" class="bigButton settings-reset" id="settingsDefaults">Restore defaults</button><p class="settings-saved" role="status">Saved on this device</p></div>'
}
export function settingChange(button){
 if(button.id==='settingsDefaults')return DEFAULT_SETTINGS;
 const {setting:key,value}=button.dataset;
 if(!Object.hasOwn(DEFAULT_SETTINGS,key))return null;
 return {[key]:key==='fps'?Number(value):key==='followers'||key==='reducedEffects'?value==='true':value};
}
