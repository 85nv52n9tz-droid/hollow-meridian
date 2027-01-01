import {fresh} from './world.mjs';
import {ensureParty,partyMembers,battleView,resolveTurn,finishBattle,awardPartyXP} from './party.mjs';
import {makeFormation} from './battle-formation.mjs';
export function makeIona(){
 const s=fresh();s.party=['Iona'];s.map='chronicle_solo';s.hero.level=1;s.hero.xp=0;s.members=undefined;ensureParty(s);const m=s.members.iona;m.inventory['Honey bun']=4;m.inventory['River tonic']=4;return s;
}
export function soloInfo(s){return partyMembers(s)[0]}
export function startSoloBattle(s,data){if(!s||s.battle||!data)return false;s.battle={name:data.name,enemyId:data.enemyId||'lantern-wisp',region:'chronicle',hp:data.hp,maxHp:data.hp,turn:0,charging:false,log:'Iona faces '+data.name+'.'};makeFormation(s,{power:data.power,charge:data.charge},{deferNight:true});return battleView(s);}
export function soloTurn(s,a,data,expected){
 if(!s?.battle)return null;const v=battleView(s),m=v.members[0];if(!m||v.activeActor!=='iona'||!v.can[a])return null;
 const action=a==='food'&&s.members.iona.inventory['River tonic']?'River tonic':a==='food'?'Honey bun':undefined;
 const result=resolveTurn(s,a,action,'iona',['food','heal'].includes(a)?'iona':v.enemy.id,{power:data.power,charge:data.charge,name:data.name,intent:'Watch the gathering glow.'},expected);
 if(!result)return null;const out=battleView(s);
 if(result==='victory'){finishBattle(s,'victory');awardPartyXP(s,data.xp??8);if(data.reward){s.members.iona.inventory[data.reward]=(s.members.iona.inventory[data.reward]||0)+1}}
 if(result==='defeat'||result==='flee'){finishBattle(s,result);s.members.iona.hp=s.members.iona.maxHp;}
 return {result,before:v,after:out,events:out.lastEvents};
}
export function healIona(s){s.members.iona.hp=s.members.iona.maxHp;}
export function supply(s,qty=2){s.members.iona.inventory['River tonic']=(s.members.iona.inventory['River tonic']||0)+qty;}
