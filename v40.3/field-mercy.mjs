// Negotiation is only valid against the intentionally authored stranded scavenger,
// alone and visibly weakened. No general battle/quest skip.
export function mercyEligible(b){
 const live=b?.foes?.filter(f=>f.hp>0)||[];
 return (b?.region==='futureActivities'&&b.futureMercyReady===true||b?.region==='venture'&&b.ventureId==='quay-rescue')&&live.length===1&&live[0].id==='foe0'&&live[0].hp<=Math.ceil(live[0].maxHp*.4);
}
