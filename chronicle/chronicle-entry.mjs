import {boot} from './chronicle-ui.mjs';
import story from './chronicle-story-private.mjs';
import {readSession,bridge} from './chronicle-session.mjs';
const session=readSession(localStorage,story);
if(!session){
 document.querySelector('#game').replaceChildren();
 const h=document.createElement('h1');h.textContent='Chronicle not open';const p=document.createElement('p');p.textContent='Open this story from Companion Chronicles in your campaign.';const a=document.createElement('a');a.href='../';a.textContent='Return to Hollow Meridian';document.querySelector('#game').append(h,p,a);
}else{
 const guest=bridge(localStorage,story,session);
 if(guest.pending())location.replace('../');else boot(story,guest,session.entry);
}
