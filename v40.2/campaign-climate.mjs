import {fatiguePenaltyForAwakeMinutes} from './battle-fatigue.mjs';
// Authoritative campaign time. One real foreground-active second = one game
// minute. No wall-clock timestamps, online/offline catch-up or crop mutation.
export const MINUTES_PER_DAY=1440,DAYS_PER_SEASON=8,SLEEP_MINUTES=480;
export const SEASONS=['spring','summer','autumn','winter'];
export const fatiguePenaltyFor=fatiguePenaltyForAwakeMinutes;
export const fatigueFactor=s=>1-fatiguePenaltyFor(s.worldClimate?.awake??0);
export const freshClimate=()=>({version:1,day:1,minute:0,awake:0,notices:0});
export function climateValid(s){const c=s?.worldClimate;if(c===undefined)return true;return !!c&&c.version===1&&Number.isSafeInteger(c.day)&&c.day>0&&Number.isFinite(c.minute)&&c.minute>=0&&c.minute<MINUTES_PER_DAY&&Number.isFinite(c.awake)&&c.awake>=0&&c.awake<=Number.MAX_SAFE_INTEGER&&Number.isInteger(c.notices)&&c.notices>=0&&c.notices<=3&&(c.lastSleepDay===undefined||Number.isSafeInteger(c.lastSleepDay)&&c.lastSleepDay>=1&&c.lastSleepDay<=c.day);}
export function ensureClimate(s){if(!s.worldClimate){const c=freshClimate();if(s.worldPhase?.light==='night')c.minute=16*60;s.worldClimate=c;}return s.worldClimate;}
export const climateView=s=>s.worldClimate??{...freshClimate(),minute:s.worldPhase?.light==='night'?960:0};
export const clockHour=s=>(6+climateView(s).minute/60)%24;
export const clockLight=s=>{const h=clockHour(s);return h>=19.5||h<6?'night':'day'};
export const climateSeason=(s,length=DAYS_PER_SEASON)=>SEASONS[Math.floor((climateView(s).day-1)/Math.max(1,length))%4];
export const climateDay=s=>climateView(s).day;
export const fatigueLevel=s=>climateView(s).awake>=4320?2:climateView(s).awake>=2880?1:0;
export const fatiguePending=s=>{const c=climateView(s),level=fatigueLevel(s);return level&&!((c.notices>>(level-1))&1)?level:0};
export function dismissFatigue(s){const n=fatiguePending(s);if(!n)return false;ensureClimate(s).notices|=(1<<(n-1));return true;}
export function advanceClimate(s,activeSeconds){if(!Number.isFinite(activeSeconds)||activeSeconds<=0)return false;const c=ensureClimate(s),oldDay=c.day,oldLight=clockLight(s),oldFatigue=fatigueLevel(s);const amount=Math.min(activeSeconds,MINUTES_PER_DAY*1000),next=c.minute+amount,days=Math.floor(next/MINUTES_PER_DAY);c.day=Math.min(Number.MAX_SAFE_INTEGER,c.day+days);c.minute=next%MINUTES_PER_DAY;c.awake=Math.min(Number.MAX_SAFE_INTEGER,c.awake+amount);return c.day!==oldDay||clockLight(s)!==oldLight||fatigueLevel(s)!==oldFatigue;}
// Intentional planning is not sleep: no day count, fatigue change or crop time.
export function chooseClimateLight(s,light){if(!['day','night'].includes(light))return false;const c=ensureClimate(s);if(clockLight(s)!==light)c.minute=(light==='day'?6:16)*60;return true;}
// Rest is an eight-hour interval, never an arbitrary jump to morning.
export const canSleep=s=>climateView(s).lastSleepDay!==climateView(s).day;
const fmt=minute=>{const m=Math.floor(((minute+360)%1440+1440)%1440+1e-7);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
export const climateTime=s=>fmt(climateView(s).minute);
export function sleepWindow(s){const c=climateView(s),next=c.minute+SLEEP_MINUTES;return {from:fmt(c.minute),to:fmt(next),wakeDay:c.day+Math.floor(next/MINUTES_PER_DAY)};}
export const sleepWaitText=s=>'You have already slept this game day. You can sleep again at 06:00 on Day '+(climateView(s).day+1)+'.';
export function sleepClimate(s){if(!canSleep(s)||!climateValid(s))return false;const c=ensureClimate(s),next=c.minute+SLEEP_MINUTES;c.day=Math.min(Number.MAX_SAFE_INTEGER,c.day+Math.floor(next/MINUTES_PER_DAY));c.minute=next%MINUTES_PER_DAY;c.awake=0;c.notices=0;c.lastSleepDay=c.day;return c;}
export const outdoorClimate=m=>!!m&&['town','trail'].includes(m.theme)&&!['underworks','asterCave'].includes(m.region)&&!m.cave&&!m.indoor;
const hash=(n)=>{const v=Math.sin(n*127.1+19.83)*43758.5453;return v-Math.floor(v)};
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const pulse=(x,a,b,r)=>smooth((x-a)/r)*smooth((b-x)/r);
export function campaignWeather(s,m){
 const c=climateView(s),season=climateSeason(s),hr=clockHour(s),rainy=hash(c.day+({spring:0,summer:11,autumn:21,winter:33}[season]));
 const begin=7+5*hash(c.day+81),end=begin+4+5*hash(c.day+69),intensity=(.35+.45*hash(c.day+12))*pulse(hr,begin,end,1.5);
 if(season==='winter'){const age=(c.day-1)%DAYS_PER_SEASON+c.minute/MINUTES_PER_DAY,ramp=Math.min(1,.16+age*.28),snow=(age<3||rainy<.70)?intensity*ramp:0;return {rain:0,snow,cloud:snow*.80};}
 const wet=rainy<(season==='summer'?.25:season==='autumn'?.6:.5),rain=wet?intensity:0;return {rain,snow:0,cloud:rain*.85};
}
// First three days of each subsequent season ease out of the previous season.
// 24 cached three-game-hour art steps avoid expensive per-frame geometry rebuilds.
export function climateArtStep(s){const c=climateView(s),season=climateSeason(s),age=(c.day-1)%DAYS_PER_SEASON+c.minute/MINUTES_PER_DAY;if(c.day<=DAYS_PER_SEASON||age>=3)return {season,next:null,blend:0};const previous=SEASONS[(SEASONS.indexOf(season)+3)%4];return {season:previous,next:season,blend:Math.min(1,Math.floor(age*8)/24)};}
const cache=new WeakMap();export function climateGeometry(m,season,next=null,blend=0){if(!outdoorClimate(m))return m;let variants=cache.get(m);if(!variants){variants=new Map();cache.set(m,variants);}const key=season+':'+(next||'')+':'+blend;if(!variants.has(key))variants.set(key,{...m,climateBase:m,previewSeason:season,nextSeason:next,seasonBlend:blend,revision:(m.revision||'')+':climate:'+key});return variants.get(key);}
