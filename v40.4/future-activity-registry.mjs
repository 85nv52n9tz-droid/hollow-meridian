import {FUTURE_MAPS,FUTURE_BY_NUMBER} from './future-data.mjs';
import {ACTIVITY_DATA,ACTIVITY_MAP_PATCH,ACTIVITY_NEW_MAPS} from './future-activity-static.mjs';
for(const [id,p]of Object.entries(ACTIVITY_MAP_PATCH)){
 const m=FUTURE_MAPS[id];if(!m)throw Error('Missing activity host '+id);
 m.inspect.push(...p.inspect);m.objects.push(...p.objects);m.portals.push(...p.portals);
}
for(const [id,m]of Object.entries(ACTIVITY_NEW_MAPS)){
 if(FUTURE_MAPS[id])throw Error('Duplicate waterway map '+id);
 FUTURE_MAPS[id]=m;FUTURE_BY_NUMBER[m.campaignChapter].maps[id]=m;
}
export const futureActivitiesFor=c=>c.futureTwelve||ACTIVITY_DATA[c.chapter]||{};
