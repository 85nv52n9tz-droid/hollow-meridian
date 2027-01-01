export const chapterEndings={"end8":{"n":8,"title":"The Inland Passage","receipt":"ch8_main_10","stage":11,"speaker":"Registrar Tess","line":"You have restored the bridge without condemning the people who built it. North along the sheltered road lies the Bellwright Quarter. Ask for a clerk who remembers Dawnwatch.","seconds":9},"end9":{"n":9,"title":"The Bellwright Quarter","receipt":"ch9_main_10","stage":11,"speaker":"Clerk Yara","line":"I can authenticate the copy now. Take the marked account to the Cloth-and-Seals borough. There you will meet someone who understands the office that made this order.","seconds":9},"end10":{"n":10,"title":"The Cloth-and-Seals Borough","receipt":"ch10_main_10","stage":11,"speaker":"Registrar Orla","line":"Our work here is complete. The people we helped have a safer path. You may rest, revisit familiar places and explore the optional expedition.","seconds":9}};
export const companionMemories={"memory9":{"n":9,"kind":"memory","title":"The quiet workshop","receipt":"ch9_r7_interlude","speaker":"Iona","line":"My first repair held only after I admitted I did not know everything. I still remember the little light in that workshop.","seconds":9}};
export const endings={...chapterEndings,...companionMemories};
export const endingIds=Object.keys(chapterEndings);
export const filmIds=Object.keys(endings);
export const endingLabels=Object.fromEntries(filmIds.map(id=>{const e=endings[id];return [id,e.kind==='memory'?e.title+' · '+e.speaker:'Chapter '+e.n+' · '+e.title]}));
export function endingSnapshot(s){
 return Object.fromEntries(filmIds.map(id=>{
 const e=endings[id];if(e.kind==='memory')return [id,s.futureActivities?.memory?.[e.receipt]===true];
 const v=s.story?.['chapter'+e.n];return [id,v?.complete===true&&v.stage===e.stage];
 }));
}
