// Device-local campaign storage. Every destructive choice reads current bytes
// immediately, refuses a stale snapshot, and archives exact valid bytes first.
export const CAMPAIGN_KEY='hollow-meridian-story-v02';
export const CHOICE_KEY='hollow-meridian-v23-choice';
export const BACKUP_KEY='hollow-meridian-v23-previous-campaign';
const read=(storage,key)=>{try{return {ok:true,raw:storage.getItem(key)??null}}catch{return {ok:false,raw:null}}};
const parse=(raw,valid)=>{try{const v=JSON.parse(raw||'null');return valid(v)?v:null}catch{return null}};
const write=(storage,key,raw)=>{try{storage.setItem(key,raw);return storage.getItem(key)===raw}catch{return false}};
const fail=(reason,conflict=false)=>({ok:false,reason,conflict});
const stale=()=>fail('A different session changed this campaign. Your newer save is safe. Reload the game before choosing again.',true);
const readFailure=()=>fail('The current campaign could not be read safely. Nothing has been reset. Reload and try again.',true);
const same=(storage,key,expected)=>{const r=read(storage,key);return r.ok&&r.raw===expected};
const backupKeys=Array.from({length:100},(_,i)=>i?BACKUP_KEY+'-'+i:BACKUP_KEY);
// Labels only: never alter archived bytes to derive a progress summary.
// The world resolver is supplied by the campaign UI, so legacy archives
// and future packs use exactly the same chapter semantics as the story HUD.
function archiveChapter(s,resolver){
 if(typeof resolver==='function'){try{const n=resolver(s);if(Number.isInteger(n)&&n>=0&&n<=100)return n}catch{}}
 for(let n=100;n>=2;n--)if(s.story?.['chapter'+n]?.stage||s.story?.['chapter'+n]?.complete)return n;
 return s.story?.river?.arrived||s.story?.river?.completed||s.story?.arrived?1:0;
}
export function campaignBackups(storage,valid,chapterResolver=null){
 const items=[];
 for(let i=0;i<backupKeys.length;i++){
  const key=backupKeys[i],r=read(storage,key);if(!r.ok)return {ok:false,items:[],reason:'The backup list could not be read safely.'};
  if(r.raw==null)continue;const s=parse(r.raw,valid);if(s)items.push({key,index:i,raw:r.raw,level:s.hero.level,gold:s.hero.gold,map:s.map,chapter:archiveChapter(s,chapterResolver)});
 }
 return {ok:true,items:items.reverse()};
}
const archive=(storage,raw,valid)=>{
 if(!parse(raw,valid))return false;
 // Preserve the original and every displaced distinct campaign. Do not
 // treat a read exception as an empty slot. Duplicate archives are safe.
 let free=null;
 for(const key of backupKeys){
  const r=read(storage,key);if(!r.ok)return false;
  if(r.raw===raw)return true;if(r.raw===null&&free===null)free=key;
 }
 return free!==null&&same(storage,free,null)&&write(storage,free,raw);
};
export function campaignChoice(storage,valid){
 const current=read(storage,CAMPAIGN_KEY),choice=read(storage,CHOICE_KEY),backup=read(storage,BACKUP_KEY),raw=current.raw,old=parse(raw,valid),readError=!current.ok||!choice.ok;
 return {raw,old,readError,unreadable:readError||raw!==null&&!old,needsChoice:readError||raw!==null&&!old||!!old&&!choice.raw,hasBackup:backup.ok&&(!!parse(backup.raw,valid)||campaignBackups(storage,valid).items.length>0)};
}
function currentExpected(storage,valid,options={}){
 const r=read(storage,CAMPAIGN_KEY);if(!r.ok)return readFailure();
 if(Object.hasOwn(options,'raw')&&r.raw!==options.raw)return stale();
 const s=parse(r.raw,valid);if(r.raw!==null&&!s)return fail('Your existing save could not be read or backed up safely.',true);
 return {ok:true,raw:r.raw,state:s};
}
// Safe ordinary autosave: never overwrite bytes advanced by another session.
export function saveCampaign(storage,expectedRaw,newRaw){
 const r=read(storage,CAMPAIGN_KEY);if(!r.ok)return readFailure();
 if(r.raw!==expectedRaw)return stale();
 if(newRaw===expectedRaw)return {ok:true,raw:newRaw};
 if(!write(storage,CAMPAIGN_KEY,newRaw))return fail('Progress could not be saved. Your previous save is preserved; reload before continuing.',true);
 return {ok:true,raw:newRaw};
}
export function keepCampaign(storage,valid,options={}){
 const cur=currentExpected(storage,valid,options);if(!cur.ok)return cur;if(!cur.state)return fail('The previous campaign could not be opened.');
 if(!same(storage,CAMPAIGN_KEY,cur.raw))return stale();
 if(!write(storage,CHOICE_KEY,'continue'))return fail('The choice could not be saved. Nothing has been reset.');
 if(!same(storage,CAMPAIGN_KEY,cur.raw))return stale();
 return {ok:true,state:cur.state,raw:cur.raw};
}
function changeCampaign(storage,cur,newRaw,newState,choiceValue){
 // Commit the acknowledgement first; failure cannot change campaign bytes.
 // Restore the prior acknowledgement if the subsequent campaign write fails.
 const ch=read(storage,CHOICE_KEY);if(!ch.ok)return readFailure();
 if(!same(storage,CAMPAIGN_KEY,cur.raw))return stale();
 if(!write(storage,CHOICE_KEY,choiceValue))return fail('The choice could not be saved. Your previous campaign is preserved.');
 if(!same(storage,CAMPAIGN_KEY,cur.raw))return stale();
 const result=saveCampaign(storage,cur.raw,newRaw);
 if(!result.ok){
  if(result.conflict&&same(storage,CAMPAIGN_KEY,cur.raw)){try{if(ch.raw===null)storage.removeItem(CHOICE_KEY);else write(storage,CHOICE_KEY,ch.raw)}catch{}}
  return result;
 }
 return {ok:true,state:newState,raw:newRaw};
}
export function startCampaign(storage,valid,fresh,options={}){
 const cur=currentExpected(storage,valid,options);if(!cur.ok)return cur;
 if(cur.state&&!archive(storage,cur.raw,valid))return fail('The current campaign could not be backed up safely. It has not been reset.');
 const s=fresh(),newRaw=JSON.stringify(s);if(!valid(s))return fail('The new campaign is invalid.');
 return changeCampaign(storage,cur,newRaw,s,'fresh');
}
export function restoreCampaign(storage,valid,options={}){
 const cur=currentExpected(storage,valid,options);if(!cur.ok)return cur;
 const key=options.backupKey??BACKUP_KEY;if(!backupKeys.includes(key))return fail('No readable campaign backup was selected.');
 const old=read(storage,key);if(!old.ok)return readFailure();
 if(Object.hasOwn(options,'backupRaw')&&old.raw!==options.backupRaw)return stale();
 const previous=parse(old.raw,valid);if(!previous)return fail('No readable previous campaign backup exists.');
 if(cur.state&&cur.raw!==old.raw&&!archive(storage,cur.raw,valid))return fail('Could not archive your current campaign. Nothing was changed.');
 if(!same(storage,key,old.raw))return stale();
 return changeCampaign(storage,cur,old.raw,previous,'restored');
}
