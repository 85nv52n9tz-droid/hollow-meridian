// Pure temporary effects. One shared meal; consumed on every concluded battle,
// including retreat and defeat. No stacking, wall-clock reset, or save-key changes.
export const CAMP_RECIPES=Object.freeze({
  'trail-stew':Object.freeze({name:'Lantern trail stew',needs:Object.freeze({'Hearth broth':1,'Lantern turnip':1}),heal:7,description:'Restore up to 7 HP to each injured, conscious companion now. No effect on fallen allies.'}),
  'river-toast':Object.freeze({name:'Riverleaf honey toast',needs:Object.freeze({'Honey bun':1,'Riverleaf':1}),battles:2,defence:1,description:'All companions gain +1 Defence for the next 2 encounters.'}),
  'ember-skillet':Object.freeze({name:'Emberroot skillet',needs:Object.freeze({'Lantern turnip':1,'Emberberry':1}),battles:1,attack:2,description:'All companions gain +2 Attack in the next encounter.'}),
  'berry-tea':Object.freeze({name:'Emberberry tea',needs:Object.freeze({'Emberberry':1,'Honey bun':1}),battles:1,charge:8,description:'Earn +8 extra personal skill charge on charge-earning actions in the next encounter.'})
});
const validMeal=m=>m&&Object.hasOwn(CAMP_RECIPES,m.id)&&CAMP_RECIPES[m.id].battles>0&&Number.isInteger(m.remaining)&&m.remaining>=1&&m.remaining<=CAMP_RECIPES[m.id].battles;
export function campMeal(s){return validMeal(s?.camping?.meal)?s.camping.meal:null;}
export function campModifiers(s){let m=campMeal(s),r=m?CAMP_RECIPES[m.id]:null,f=s.futureField?.meal;return {attack:r?.attack||(f?.stat==='attack'?f.amount:0),defence:r?.defence||(f?.stat==='defence'?f.amount:0),charge:r?.charge||(f?.stat==='charge'?f.amount:0),ward:f?.stat==='ward'?f.amount:0,guard:f?.stat==='guard'?f.amount:0};}
export function campBattleEnded(s,outcome){const m=campMeal(s);if(!['victory','defeat','flee'].includes(outcome))return false;const f=s.futureField?.meal;if(f&&--f.remaining<=0)s.futureField.meal=null;if(!m)return !!f;if(--m.remaining===0)s.camping.meal=null;return true;}
export function campMealValid(m){return m===null||validMeal(m);}
