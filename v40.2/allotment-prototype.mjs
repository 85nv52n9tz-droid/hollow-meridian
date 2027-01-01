import {FUTURE_CROPS} from './future-economy.mjs';
// Independent, deterministic allotment domain. No real-time clocks and no RPG save reads.
export const CROPS={...FUTURE_CROPS,
 turnip:{name:'Lantern turnip',seed:'Lantern turnip seed',days:2,cost:3,sell:6,colour:'#e0bb82',desc:'A crisp golden root, perfect for a hot broth.'},
 berry:{name:'Emberberry',seed:'Emberberry seed',days:3,cost:5,sell:12,colour:'#e66d71',desc:'A ruby berry native to the flooded banks.'},
 leaf:{name:'Riverleaf',seed:'Riverleaf seed',days:1,cost:2,sell:4,colour:'#8ad394',desc:'Peppery green leaves with a hint of rain.'}
};
export const ORDER={id:'elen-supper',needs:{turnip:2,leaf:1},reward:13};
export const RECIPE={needs:{turnip:1,leaf:1},name:'Hearth broth',heal:12};
export const SAVE_KEY='meridian-allotment-preview-v1';
const createPlot=(id)=>({id,unlocked:id<=4,tilled:false,crop:null,growth:0,watered:false});
export function fresh(){return {version:1,day:1,crowns:18,seeds:{turnip:2,berry:2,leaf:2},pantry:{turnip:0,berry:0,leaf:0,broth:0},plots:Array.from({length:6},(_,i)=>createPlot(i+1)),orderDone:false,expanded:false,harvests:0,totalEarned:0,totalSpent:0,log:'Elen left you seeds and a little patch of land. Make it yours.'};}
export function valid(s){return s?.version===1&&Number.isSafeInteger(s.day)&&s.day>0&&Number.isSafeInteger(s.crowns)&&s.crowns>=0&&s.plots?.length===6&&s.plots.every((p,i)=>p.id===i+1&&(!p.crop||CROPS[p.crop])&&Number.isInteger(p.growth)&&p.growth>=0&&(!p.crop||p.growth<=CROPS[p.crop].days))&&['turnip','berry','leaf'].every(k=>[s.seeds[k],s.pantry[k]].every(n=>Number.isSafeInteger(n)&&n>=0))&&Number.isSafeInteger(s.pantry.broth)&&s.pantry.broth>=0;}
export function load(storage){try{let s=JSON.parse(storage.getItem(SAVE_KEY));if(valid(s))return s;}catch{}return fresh();}
export function save(storage,s){try{storage.setItem(SAVE_KEY,JSON.stringify(s));return true;}catch{return false;}}
const plot=(s,id)=>s.plots.find(p=>p.id===Number(id)&&p.unlocked);
const message=(s,text)=>{s.log=text;return true;};
const need=(s,items)=>Object.entries(items).every(([id,n])=>s.pantry[id]>=n);
const consume=(s,items)=>Object.entries(items).forEach(([id,n])=>s.pantry[id]-=n);
const spend=(s,n)=>{if(s.crowns<n)return false;s.crowns-=n;s.totalSpent+=n;return true;};
const earn=(s,n)=>{s.crowns+=n;s.totalEarned+=n;};
export const ripe=p=>p.crop&&p.growth>=CROPS[p.crop].days;
export function apply(s,op,args={}){
 const {id,crop}=args,p=plot(s,id),c=CROPS[crop];
 if(op==='till'&&p&&!p.tilled&&!p.crop){p.tilled=true;return message(s,'Plot '+p.id+' tilled. Ready for seeds.');}
 if(op==='plant'&&p?.tilled&&!p.crop&&c&&s.seeds[crop]>0){s.seeds[crop]--;Object.assign(p,{crop,growth:0,watered:false});return message(s,'Planted '+c.name+'. Water to begin its growth.');}
 if(op==='water'&&p?.crop&&!ripe(p)&&!p.watered){p.watered=true;return message(s,'Watered '+CROPS[p.crop].name+'. It will grow when you rest.');}
 if(op==='harvest'&&p&&ripe(p)){const k=p.crop;s.pantry[k]++;s.harvests++;Object.assign(p,{crop:null,growth:0,watered:false});return message(s,CROPS[k].name+' harvested into the pantry.');}
 if(op==='rest'){let advanced=0;for(let p of s.plots){if(p.crop&&p.watered&&!ripe(p)){p.growth++;advanced++;}p.watered=false;}s.day++;return message(s,'Day '+s.day+' begins. '+advanced+' plots grew overnight; dry or ripe crops wait safely.');}
 if(op==='buy'&&c&&spend(s,c.cost)){s.seeds[crop]++;return message(s,'Bought '+c.seed+' for '+c.cost+' crowns.');}
 if(op==='sell'&&c&&s.pantry[crop]>0){s.pantry[crop]--;earn(s,c.sell);return message(s,'Sold '+c.name+' for '+c.sell+' crowns.');}
 if(op==='order'&&!s.orderDone&&need(s,ORDER.needs)){consume(s,ORDER.needs);s.orderDone=true;earn(s,ORDER.reward);return message(s,'Elen thanks you! Community supper delivered. +'+ORDER.reward+' crowns.');}
 if(op==='cook'&&need(s,RECIPE.needs)){consume(s,RECIPE.needs);s.pantry.broth++;return message(s,'Cooked Hearth broth. Stored in the pantry for your adventures.');}
 if(op==='expand'&&!s.expanded&&spend(s,16)){s.expanded=true;s.plots.forEach(p=>p.unlocked=true);return message(s,'Two extra plots cleared. The farm is growing!');}
 return false;
}
export function actions(s,id){const p=plot(s,id);if(!p)return [];if(ripe(p))return ['harvest'];if(p.crop)return p.watered?[]:['water'];return p.tilled?['plant']:['till'];}
