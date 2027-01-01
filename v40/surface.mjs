// Decode once before building the first geometry cache. Each material is
// painted into the local coordinates of a mesh, never the screen.
const surfaces={}
if(typeof Image!=='undefined'){
 const manifest=await fetch('./environment/manifest.json').then(r=>r.json()).catch(()=>({}))
 await Promise.all(Object.entries({...manifest.materials,...manifest.props}).map(async ([name,path])=>{
 const img=new Image();img.src='./environment/'+(path.path||path)
 try{await img.decode();surfaces[name]=img}catch{}
 }))
}
export function stamp(c,key,x,y,w,h){
 if(!surfaces[key])return false
 c.drawImage(surfaces[key],x,y,w,h);return true
}
export function tile(c,key,w,h,size=48,opacity=1){
 if(!surfaces[key])return false
 c.save();c.globalAlpha=opacity;c.imageSmoothingEnabled=false
 for(let y=0;y<h;y+=size)for(let x=0;x<w;x+=size)c.drawImage(surfaces[key],x,y,size,size)
 c.restore();return true
}
export function paving(c,key,x,y,size){
 const im=surfaces[key]
 if(!im)return false
 c.imageSmoothingEnabled=false;c.drawImage(im,x/size%4*32,y/size%4*32,32,32,x,y,size,size);return true
}
