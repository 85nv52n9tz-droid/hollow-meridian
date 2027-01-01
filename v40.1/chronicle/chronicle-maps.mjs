import {MAPS,PALETTES} from './world.mjs';
export const P=(id,x,y,to,tx,ty,label)=>({id,x,y,to,tx,ty,label});
export const R=(x,y,w,h,kind,extra={})=>({x,y,w,h,kind,...extra});
export const N=(id,x,y,palette,name)=>({id,x,y,palette,name,patrol:[]});
export const I=(id,x,y,label)=>({id,x,y,label});
const cloned=(key,extras={})=>({...structuredClone(MAPS[key]),...extras});
const bounds=(w,h,north=0,south=0,inside=false)=>{const type=inside?'wall':'hedge';return [R(0,0,north||w,1,type),...(north?[R(north+1,0,w-north-1,1,type)]:[]),R(0,0,1,h,type),R(w-1,0,1,h,type),R(0,h-1,south||w,1,type),...(south?[R(south+1,h-1,w-south-1,1,type)]:[])]};
export function roadMap(id,name,w=24,h=20,objects=[],npcs=[],inspect=[],portals=[],extras={}){
 let north=portals.find(p=>p.y===0)?.x||0,south=portals.find(p=>p.y===h-1)?.x||0;
 return {id,name,short:name,w,h,theme:'trail',walls:bounds(w,h,north,south),objects,npcs,inspect,portals,roads:[R(9,0,6,h,'path'),R(2,8,w-4,5,'path')],...extras};
}
export function chamber(id,name,w,h,objects,npcs=[],inspect=[],portals=[],extras={}){
 return {id,name,short:name,w,h,theme:'archive',walls:bounds(w,h,portals.find(p=>p.y===0)?.x||0,portals.find(p=>p.y===h-1)?.x||0,true),objects,npcs,inspect,portals,...extras};
}
PALETTES.youngIona={...PALETTES.iona,coat:'#8878a8',hi:'#c6b7dd',shadow:'#514667'};
PALETTES.chronicleCourier={...PALETTES.oren,coat:'#264b68',hi:'#7fb7cd',trim:'#e9bd7d'};
PALETTES.apprentice={...PALETTES.lark,coat:'#678b7f',hi:'#b0d1b6'};
PALETTES.keeper={...PALETTES.nessa,coat:'#62828d',hi:'#94c0c3',trim:'#e7c087'};
PALETTES.riverchild={...PALETTES.lark,hair:'#6f4834',hairHi:'#b48059',coat:'#e1b76e',hi:'#f1d89d'};
PALETTES.scribe={...PALETTES.ada,coat:'#a38c67',hi:'#e0cda3'};
export const teaserMaps={
 farewell:roadMap('farewell','Chapter VIII · Wayfarers’ overlook',24,20,
 [R(2,3,4,4,'trees'),R(17,2,4,3,'trees'),R(2,15,3,3,'trees'),R(18,14,4,3,'trees'),R(15,6,2,2,'rock'),R(7,8,1,1,'lamp'),R(16,11,2,1,'bench'),R(5,12,3,1,'flowers'),R(11,2,2,1,'sign')],[],[],[P('roadNorth',12,0,'courierRoad',12,16,'Northern road')],{tone:[.96,1.02,1.05]}),
 courierRoad:roadMap('courierRoad','Chapter IX · Northern road',26,21,
 [R(2,2,4,4,'trees'),R(19,2,4,4,'trees'),R(17,15,4,3,'trees'),R(2,15,4,3,'trees'),R(6,5,2,2,'rock'),R(18,8,2,2,'rock'),R(7,10,1,1,'lamp'),R(15,11,1,1,'sign'),R(5,17,2,1,'flowers')],[],
 [I('roadMarker',15,11,'Survey marker')],[],{tone:[.93,1.02,1.08]}),
 meridian:cloned('town',{id:'meridian',name:'Meridian · Lantern Quarter',short:'Lantern Quarter',
 portals:[P('archiveDoor',26,9,'presentArchive',7,10,'City Archive')],npcs:[N('townsman',12,13,'lark','Lark'),N('bread',9,15,'milo','Milo'),N('townswoman',22,15,'oren','Oren')],inspect:[]}),
 presentArchive:cloned('archive',{id:'presentArchive',name:'City Archive · Iona’s rooms',short:'City Archive',
 npcs:[],portals:[P('exit',7,12,'meridian',26,10,'Lantern Quarter')],inspect:[I('nameLedger',6,6,'Name ledger')]}),
 pastRoom:cloned('room',{id:'pastRoom',name:'The archivist’s room · years earlier',short:'Iona’s room',
 walls:bounds(13,10,6,0,true),
 objects:[R(2,2,2,3,'bed'),R(7,1,3,2,'wardrobe'),R(1,1,1,1,'window'),R(4,1,2,1,'window'),R(9,4,2,1,'desk'),R(1,5,1,2,'shelf'),R(3,6,4,2,'rug',{passable:true}),R(10,7,1,1,'plant'),R(8,5,1,1,'stool')],npcs:[],
 portals:[P('northRoom',6,0,'oldQuarter',17,21,'Lantern Quarter · Earlier years')],inspect:[I('wakeDesk',9,4,'Apprentice’s notebook')]}),
};
export const roomStart={x:3,y:5,dir:'down'};
