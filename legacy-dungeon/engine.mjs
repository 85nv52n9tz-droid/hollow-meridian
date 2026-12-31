export const ITEMS={
 sabre:{name:"Surveyor's blade",type:'weapon',power:3,desc:'A worn blade used to cut wild briars.',color:'#bac4d2',icon:'sword'},
 lantern:{name:'Brass lantern',type:'charm',power:1,desc:'Extends sight by one tile.',color:'#ffcb80',icon:'lantern'},
 coat:{name:'Threadbare coat',type:'armour',power:1,desc:'Reduces incoming damage by one.',color:'#94a7bc',icon:'coat'},
 axe:{name:'Sootsteel axe',type:'weapon',power:6,desc:'A heavy axe from the buried foundry.',color:'#c6b1e1',icon:'sword'},
 mail:{name:'Bellwarden mail',type:'armour',power:3,desc:'Old ceremonial armour. Reduces incoming damage by three.',color:'#e7cd99',icon:'coat'},
 shard:{name:'Lumen medallion',type:'charm',power:2,desc:'Expands sight and gives +1 magic damage.',color:'#8fe6cc',icon:'lantern'},
 tonic:{name:'Red tincture',type:'consumable',desc:'Restores 12 HP. Using it spends a turn.',color:'#e87984',icon:'potion'},
 ether:{name:'Moonwater',type:'consumable',desc:'Restores 5 Focus. Using it spends a turn.',color:'#9c9fe8',icon:'potion'},
 biscuit:{name:'Saltbread',type:'consumable',desc:'Restores 6 HP and 1 Focus.',color:'#deb98a',icon:'bread'},
 key:{name:'Echo key',type:'quest',desc:'Opens the stair into the Chapel of Names.',color:'#ffdb85',icon:'key'},
 fragment:{name:'A stolen name',type:'quest',desc:'A fragment of the memory engraved on the Ninth Bell.',color:'#6fbfd7',icon:'book'},
 sigil:{name:'Seal of passage',type:'quest',desc:'Proof that the Warden no longer guards the bell.',color:'#c0cbe9',icon:'key'}
};
const LAYOUTS=[
 [
'#################',
'#S...#.....#...C#',
'#....#.....#....#',
'#.##.+..N..+....#',
'#....#.....#....#',
'###.####.####+###',
'#.......E....T..#',
'#.####.#####.####',
'#...E..#...#....#',
'#..C...+...+.E..#',
'#......#...#..K.#',
'#......#...#...D#',
'#################'],
 [
'#################',
'#S....#....#...C#',
'#.....+....+....#',
'#..####..E.#....#',
'#.....#....###.##',
'#.E...###.##....#',
'#......+..#...T.#',
'####.###.##.#####',
'#C...#...E.....##',
'#....+.........##',
'#....#...B...N.D#',
'#....#.........##',
'#################']
];
const cfg=[{name:'The Undertunnels',chapter:'Chapter I — Beneath the Quiet',loot:['axe','mail'],enemies:['rat','guard','rat'],dialogue:'scribe'},
{name:'Chapel of Names',chapter:'Chapter I — The Ninth Bell',loot:['shard','tonic'],enemies:['guard','wisp','guard'],dialogue:'bell'}];
export const W=17,H=13;
export const ENEMIES={
 rat:{name:'Ash skitter',hp:10,power:3,xp:6,coin:5,kind:'beast'},
 guard:{name:'Hollow sentry',hp:16,power:5,xp:10,coin:9,kind:'armoured'},
 wisp:{name:'Vow wraith',hp:12,power:4,xp:8,coin:8,kind:'spirit'},
 boss:{name:'The Tollkeeper',hp:32,power:7,xp:20,coin:25,kind:'warden'}
};
export const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const pos=(x,y)=>({x,y});
const at=(f,x,y)=>f.map[y]?.[x]??'#';
const directions=[[0,-1],[-1,0],[1,0],[0,1]];
const copy=o=>JSON.parse(JSON.stringify(o));
export function makeFloor(i){
 const c=cfg[i], f={id:i,name:c.name,chapter:c.chapter,map:LAYOUTS[i].map(s=>[...s]),start:null,stair:null,entities:[],opened:[],seen:[],dialogue:c.dialogue};
 let e=0,l=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  let t=f.map[y][x];if(t==='S')f.start=pos(x,y);else if(t==='D')f.stair=pos(x,y);
  else if(t==='C')f.entities.push({id:'chest'+l,type:'chest',item:c.loot[l++]||'tonic',x,y});
  else if(t==='K')f.entities.push({id:'key',type:'loot',item:'key',x,y});
  else if(t==='T')f.entities.push({id:'supply',type:'supply',item:'tonic',x,y});
  else if(t==='N')f.entities.push({id:c.dialogue,type:'npc',x,y});
  else if(t==='E'||t==='B'){let kind=t==='B'?'boss':c.enemies[e++]||'rat',d=ENEMIES[kind];f.entities.push({id:kind+'-'+x+'-'+y,...d,type:'enemy',kind,x,y,maxHp:d.hp});}
 }
 return f;
}
export function fresh(){return {version:1,floor:0,floors:[makeFloor(0),makeFloor(1)],hero:{x:1,y:1,hp:38,maxHp:38,mp:8,maxMp:8,level:1,xp:0,gold:0,equip:{weapon:'sabre',armour:'coat',charm:'lantern'},inventory:{sabre:1,coat:1,lantern:1,tonic:2,ether:1,biscuit:1}},turn:0,story:{started:false,met:false,choice:null,ending:null,heardBell:false},log:['The lantern is lit. Follow the passage.'],status:'intro',dialog:null};}
export const current=s=>s.floors[s.floor];
export const count=(s,id)=>s.hero.inventory[id]||0;
export const living=f=>f.entities.filter(e=>e.type==='enemy'&&e.hp>0);
export const walkable=(f,x,y)=>at(f,x,y)!=='#';
export const attackPower=s=>ITEMS[s.hero.equip.weapon].power+Math.floor((s.hero.level-1)*1.5)+(s.story.choice==='vow'?1:0);
export const armour=s=>ITEMS[s.hero.equip.armour].power;
export function msg(s,line){s.log.unshift(line);s.log=s.log.slice(0,16);}
function give(s,id,n=1){s.hero.inventory[id]=count(s,id)+n;}
function used(s,id){if(count(s,id)>1)s.hero.inventory[id]--;else delete s.hero.inventory[id];}
function xp(s,v){const h=s.hero;h.xp+=v;while(h.xp>=h.level*16){h.xp-=h.level*16;h.level++;h.maxHp+=5;h.hp=Math.min(h.maxHp,h.hp+7);h.maxMp++;h.mp=Math.min(h.maxMp,h.mp+2);msg(s,'Level '+h.level+'! Vitality and Focus increased.');}}
export function lit(s,x,y){
 const f=current(s),h=s.hero,r=4+ITEMS[h.equip.charm].power;
 if(Math.hypot(x-h.x,y-h.y)>r+.3)return false;
 let dx=Math.abs(x-h.x),dy=Math.abs(y-h.y),sx=h.x<x?1:-1,sy=h.y<y?1:-1,err=dx-dy,xx=h.x,yy=h.y;
 for(let k=0;k<30;k++){if(xx===x&&yy===y)return true;if(!(xx===h.x&&yy===h.y)&&at(f,xx,yy)==='#')return false;let e=2*err;if(e>-dy){err-=dy;xx+=sx}if(e<dx){err+=dx;yy+=sy}}
 return false;
}
export function reveal(s){const f=current(s),set=new Set(f.seen);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(lit(s,x,y))set.add(y*W+x);f.seen=[...set];}
function entityAt(f,x,y){return f.entities.find(e=>e.x===x&&e.y===y&&!e.done&&(e.type!=='enemy'||e.hp>0));}
function damage(s,e,n,source){e.hp=Math.max(0,e.hp-n);msg(s,source+' hits '+e.name+' for '+n+'.');if(!e.hp){const h=s.hero;h.gold+=e.coin;xp(s,e.xp);msg(s,e.name+' falls. +'+e.coin+' crowns.');if(e.kind==='boss'){give(s,'sigil');give(s,'fragment');msg(s,'You recovered the Tollkeeper’s seal and a stolen name.');}else if(e.kind==='wisp')give(s,'ether');else if(e.kind==='guard')give(s,'biscuit');}}
function blockedEnemy(f,x,y,e){return f.entities.some(a=>a!==e&&a.x===x&&a.y===y&&!a.done&&(a.type!=='enemy'||a.hp>0));}
export function route(f,from,to,opts={}){
 let q=[{...from,path:[]}],seen=new Set([from.x+','+from.y]);while(q.length){let a=q.shift();if(a.x===to.x&&a.y===to.y)return a.path;
  for(const [dx,dy] of directions){let x=a.x+dx,y=a.y+dy,key=x+','+y;if(seen.has(key)||!walkable(f,x,y)||opts.seenOnly&&!f.seen.includes(y*W+x))continue;if(opts.blocker?.(x,y)&&!(x===to.x&&y===to.y))continue;seen.add(key);q.push({x,y,path:[...a.path,{x,y}]});}
 }return null;
}
function endTurn(s,{guard=false}={}){
 s.turn++;const f=current(s),h=s.hero;for(let e of living(f)){
  if(dist(e,h)===1){let n=Math.max(1,e.power-armour(s)-(guard?3:0));if(e.kind==='boss'&&s.turn%3===0){n+=2;msg(s,'The Tollkeeper rings a shattering pulse!');}h.hp=Math.max(0,h.hp-n);msg(s,e.name+' strikes for '+n+'.');if(!h.hp){s.status='dead';msg(s,'The lantern goes dark.');break;}}
  else if(dist(e,h)<=(e.kind==='boss'?7:5)&&lit(s,e.x,e.y)){
   let p=route(f,e,h,{blocker:(x,y)=>blockedEnemy(f,x,y,e)});if(p?.length&&dist(p[0],h)>0){let p0=p[0];if(!blockedEnemy(f,p0.x,p0.y,e)){e.x=p0.x;e.y=p0.y;}}
  }
 }
 if(s.turn%9===0&&h.mp<h.maxMp)h.mp++;reveal(s);
}
function interact(s,e){
 if(e.type==='npc'){
  if(e.id==='scribe'){
   if(!s.story.met){s.dialog='scribe';s.status='dialog';return true;}msg(s,'Iona: The bell stole the dead from the ledger. Find the Echo key.');return false;
  }else if(e.id==='bell'){
   if(!count(s,'sigil')){msg(s,'A whisper: Only when the Tollkeeper sleeps can we speak.');return false;}
   s.dialog='bell';s.story.heardBell=true;s.status='dialog';return true;
  }
 }else if(e.type==='chest'||e.type==='loot'||e.type==='supply'){
  give(s,e.item);if(e.type==='chest'){give(s,'tonic');s.hero.gold+=4;}if(e.type==='supply'){give(s,'biscuit');give(s,'ether');}e.done=true;msg(s,'Recovered '+ITEMS[e.item].name+(e.type==='chest'?' and supplies.':'.'));return false;
 }
 return false;
}
export function step(s,dx,dy){
 if(s.status!=='play'||Math.abs(dx)+Math.abs(dy)!==1)return false;
 const f=current(s),h=s.hero,x=h.x+dx,y=h.y+dy;if(!walkable(f,x,y)){msg(s,'Cold stone bars the way.');return false;}
 let e=entityAt(f,x,y);
 if(e?.type==='enemy'){damage(s,e,attackPower(s),'Blade');endTurn(s);return true;}
 if(e?.type==='npc'){interact(s,e);return true;}
 h.x=x;h.y=y;
 if(e)interact(s,e);
 if(at(f,x,y)==='+') {f.map[y][x]='.';msg(s,'You open an iron gate.');}
 if(x===f.stair.x&&y===f.stair.y){
  if(s.floor===0){if(!count(s,'key'))msg(s,'The stair is locked. Find the Echo key.');else{s.status='dialog';s.dialog='stair';reveal(s);return true;}}
  else if(!count(s,'sigil'))msg(s,'The Ninth Bell is still guarded.');else if(!s.story.heardBell){s.status='dialog';s.dialog='bell';s.story.heardBell=true;reveal(s);return true;}
 }
 endTurn(s);return true;
}
export function action(s,a,id){
 if(s.status!=='play')return false;const h=s.hero,f=current(s);
 if(a==='guard'){msg(s,'You brace your guard.');endTurn(s,{guard:true});return true;}
 if(a==='skill'){
  if(h.mp<3){msg(s,'Lantern burst needs 3 Focus.');return false;}
  let target=living(f).filter(e=>dist(h,e)<=3&&lit(s,e.x,e.y)).sort((a,b)=>dist(h,a)-dist(h,b))[0];if(!target){msg(s,'No visible enemy in range (3 tiles).');return false;}
  h.mp-=3;damage(s,target,attackPower(s)+4+(h.equip.charm==='shard'?1:0),'Lantern burst');endTurn(s);return true;
 }
 if(a==='use'){
  if(!count(s,id)||ITEMS[id]?.type!=='consumable')return false;
  if(id==='tonic')h.hp=Math.min(h.maxHp,h.hp+12);if(id==='biscuit'){h.hp=Math.min(h.maxHp,h.hp+6);h.mp=Math.min(h.maxMp,h.mp+1);}if(id==='ether')h.mp=Math.min(h.maxMp,h.mp+5);used(s,id);msg(s,'Used '+ITEMS[id].name+'.');endTurn(s);return true;
 }
 if(a==='equip'){
  if(!count(s,id))return false;const item=ITEMS[id];if(!['weapon','armour','charm'].includes(item.type))return false;h.equip[item.type]=id;msg(s,'Equipped '+item.name+'.');reveal(s);return true;
 }
 return false;
}
export const STORY={
 intro:{who:'The Cartographer',title:'A city that forgot its dead',body:'At midnight the bells of Meridian always ring eight times. Tonight, there was a ninth. Your sister’s name vanished from every record. Only a charcoal map of the sealed undertunnels remains — drawn in your own handwriting, dated tomorrow.',options:[['start','Take the lantern']]},
 scribe:{who:'Iona · Archivist',title:'A ledger written in absence',body:'“I saw your sister’s name rise through the stone like smoke. The Council has been paying the buried bell in memories, not gold. I can bind your oath to the lantern, or save its ember for healing. Which do you trust?”',options:[['vow','Bind the oath · +1 attack'],['mercy','Keep the ember · +2 tinctures']]},
 stair:{who:'Iona · Archivist',title:'The chapel below',body:'The Echo key turns. Behind the iron door, a stair winds beneath the archive. A low voice speaks your name from the darkness. You were here before. Why can’t you remember?',options:[['descend','Descend into the chapel'],['stay','Search this floor longer']]},
 bell:{who:'The Ninth Bell',title:'The price of a name',body:'The Tollkeeper is silent. You hear your sister — and thousands of strangers. “The Council keeps the city above dry by feeding our memories into the seal. Break it and we are free, but the river rises. Keep it and you can bargain for her name alone.”',options:[['free','Break the seal · free the names'],['bargain','Keep the seal · recover her name']]},
 dead:{who:'The lantern',title:'Lost in the undertunnels',body:'The city still needs a map. Return to the chapter’s beginning and try a different route or equipment.',options:[['restart','Retry chapter']]},
 ending:{who:'Chapter I complete',title:'A bell falls silent',body:'The next chapter begins at the River Gate. Your decision will shape who follows you — and which streets survive.',options:[['restart','Start another chapter run']]}
};
export function choose(s,id){
 if(s.status==='intro'&&id==='start'){s.status='play';s.story.started=true;reveal(s);return true;}
 if(s.status==='dialog'&&s.dialog==='scribe'&&['vow','mercy'].includes(id)){s.story.met=true;s.story.choice=id;if(id==='mercy')give(s,'tonic',2);msg(s,id==='vow'?'The lantern remembers your oath. +1 attack.':'Iona gives you two tinctures.');s.dialog=null;s.status='play';return true;}
 if(s.status==='dialog'&&s.dialog==='stair'){if(id==='descend'&&count(s,'key')){s.floor=1;s.hero.x=current(s).start.x;s.hero.y=current(s).start.y;msg(s,'Chapter I: Chapel of Names. Find the Tollkeeper.');s.status='play';s.dialog=null;reveal(s);return true;}if(id==='stay'){s.status='play';s.dialog=null;return true;}}
 if(s.status==='dialog'&&s.dialog==='bell'&&count(s,'sigil')&&['free','bargain'].includes(id)){s.story.ending=id;s.status='ending';s.dialog=null;msg(s,id==='free'?'You free the names. The river begins to rise.':'You recover the name. The seal still feeds.');return true;}
 return false;
}
export function storyScreen(s){if(s.status==='play')return null;const d=STORY[s.status==='dialog'?s.dialog:s.status];if(!d)return null;if(s.status==='ending')return {...d,body:(s.story.ending==='free'?'You freed the trapped names. Above, thunder rolls toward the river gate.':'You recovered your sister’s name, but a thousand voices fall silent. Above, the Council will pay for another night.')+' '+d.body};return d;}
export function objective(s){if(s.status==='ending')return 'Chapter complete';if(s.floor===0){if(!s.story.met)return 'Find Iona in the archive';if(!count(s,'key'))return 'Recover the Echo key';return 'Open the eastern stair';}if(!count(s,'sigil'))return 'Defeat the Tollkeeper';return 'Choose the fate of the Ninth Bell';}
export function validate(s){return s?.version===1&&Array.isArray(s.floors)&&s.floors.length===2&&s.hero&&Number.isFinite(s.hero.hp)&&s.hero.inventory&&['intro','play','dialog','dead','ending'].includes(s.status)&&s.floor>=0&&s.floor<=1;}
export function saveCopy(s){return copy(s);}
