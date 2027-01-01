// Authorized companion memories only.
export const EPISODE_LINES={"ch9_r7_interlude":{"speaker":"Iona","portrait":"iona","lines":["There’s a quiet workshop near the next trail. I want to see it before we move on. I used to work in a place just like it.","When I was an apprentice, I tried to mend a cracked instrument by pretending it had never been broken. The repair finally held when I admitted it needed a new piece.","Let me write down what the instrument can tell us, and what it cannot. Good care starts with admitting when I don't know.","Thank you for coming. Next time I sound too certain, you can remind me of that tiny workshop."]}};
const SPEAKERS={cael:'Cael',iona:'Iona',taran:'Taran'};
const VOICE={
cael:['I want to compare the ground here with my own maps.','A line means something different when you stand where it was drawn.','I am adding a note, not claiming the land for myself.','Thank you for walking with me. I will leave room in the map for what we still do not know.'],
iona:['I want to look at this place with a healer’s eyes. Let me lead for a little while.','A place can hold traces of ordinary lives as well as important records.','I will write down what we can observe, and ask before deciding what it means.','I am glad we slowed down. The next person we meet deserves that same patience.'],
taran:['Let me check the way through. Not every useful path is the one the signs point to.','The real test of a safe route is whether someone weaker than me can travel it.','I want to remember how people actually cross this ground, not only how it looks on paper.','We have enough space to walk beside each other. Thanks for letting me take the lead.']
};
export function companionEpisode(q,i,maps){
 const direct=EPISODE_LINES[q.id];if(direct)return {speaker:direct.speaker,portrait:direct.portrait,line:direct.lines[i]};
 const speaker=SPEAKERS[q.actor]||'Cael',voice=VOICE[q.actor]||VOICE.cael,point=[q.launch,...q.steps,q.reunion][i],location=maps[point?.map]?.short||'this place';
 // Do not expose q.context: it can refer to a later chapter-main resolution.
 // Actual route landmarks personalize the existing episode without changing its progression.
 const line=i===0?location+'. '+voice[0]:i===1?location+': '+voice[1]:i===2?location+'. '+voice[2]:voice[3];
 return {speaker,portrait:q.actor||'cael',line};
}
