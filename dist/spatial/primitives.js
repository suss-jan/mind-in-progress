import * as THREE from '../vendor/three.module.js';
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const MATERIALS={};
export function material(color,roughness=.85,metalness=0){return new THREE.MeshStandardMaterial({color,roughness,metalness});}
export function mesh(geometry,mat,parent,position=[0,0,0]){const m=new THREE.Mesh(geometry,mat);m.position.set(...position);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
export function box(parent,size,pos,mat){return mesh(new THREE.BoxGeometry(...size),mat,parent,pos);}
export function label(parent,text,width,height,pos,options={}){
  const canvas=document.createElement('canvas');canvas.width=options.resolution||1024;canvas.height=Math.max(128,Math.round(canvas.width*height/width));
  const ctx=canvas.getContext('2d');if(options.background){ctx.fillStyle=options.background;ctx.fillRect(0,0,canvas.width,canvas.height);}
  const lines=Array.isArray(text)?text:[text];let fontSize=options.fontSize?options.fontSize*canvas.width/(options.resolution||2048):Math.floor(canvas.height/(lines.length*1.3+.2));
  ctx.fillStyle=options.color||'#34383b';ctx.textAlign=options.align||'center';ctx.textBaseline='middle';
  ctx.font=`${options.italic?'italic ':''}${options.weight||400} ${fontSize}px ${options.sans?'Arial, sans-serif':'Georgia, serif'}`;
  const widest=Math.max(...lines.map(line=>ctx.measureText?.(line).width||0));
  fontSize=Math.min(fontSize,canvas.height/(lines.length*(options.lineHeight||1.22)+.15),widest?fontSize*(canvas.width-24)/widest:fontSize);
  ctx.font=`${options.italic?'italic ':''}${options.weight||400} ${fontSize}px ${options.sans?'Arial, sans-serif':'Georgia, serif'}`;
  const lineHeight=fontSize*(options.lineHeight||1.22);const first=(canvas.height-lineHeight*(lines.length-1))/2;
  lines.forEach((line,i)=>ctx.fillText(line,options.align==='left'?8:canvas.width/2,first+i*lineHeight));
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
  const mat=options.lit?new THREE.MeshStandardMaterial({map:texture,color:0xffffff,roughness:.84,alphaTest:.16,side:THREE.DoubleSide}):new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});
  const out=mesh(new THREE.PlaneGeometry(width,height),mat,parent,pos);out.castShadow=!!options.lit;out.receiveShadow=!!options.lit;
  if(options.rotation)out.rotation.set(...options.rotation);out.userData.texture=texture;
  out.userData.textLayout={lines,canvasWidth:canvas.width,canvasHeight:canvas.height,font:ctx.font,fontSize,lineHeight,first,align:options.align||'center',color:options.color||'#34383b',background:options.background||null};
  return out;
}
export function tube(parent,points,radius,mat){const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)),false,'centripetal');const out=mesh(new THREE.TubeGeometry(curve,Math.max(20,points.length*12),radius,7,false),mat,parent);return {mesh:out,curve};}

function wallWithOpenings(parent,width,height,z,openings,mat){
  const sorted=openings.filter(o=>o.width>0).sort((a,b)=>a.x-b.x);let left=-width/2;
  for(const door of sorted){
    const edge=door.x-door.width/2;
    if(edge>left)box(parent,[edge-left,height,.25],[(left+edge)/2,height/2,z],mat);
    if(door.height<height)box(parent,[door.width,height-door.height,.32],[door.x,(height+door.height)/2,z],mat);
    left=door.x+door.width/2;
  }
  if(left<width/2)box(parent,[width/2-left,height,.25],[(left+width/2)/2,height/2,z],mat);
}
export function roomFrame(parent,{name='room',center=[0,0,0],width=14,height=8,depth=17,frontDoor=6,backDoor=2.6,backDoorX=4.4,frontOpenings,backOpenings,wallMaterial=MATERIALS.plaster,floorMaterial=MATERIALS.floor,ceilingWidth=width,ceilingX=0}){
  const group=new THREE.Group();group.name=name;group.position.set(...center);parent.add(group);
  box(group,[width,.18,depth],[0,-.09,-depth/2],floorMaterial);
  box(group,[.25,height,depth],[-width/2-.1,height/2,-depth/2],wallMaterial);
  box(group,[.25,height,depth],[width/2+.1,height/2,-depth/2],wallMaterial);
  if(ceilingWidth)box(group,[ceilingWidth,.2,depth],[ceilingX,height+.1,-depth/2],wallMaterial);
  wallWithOpenings(group,width,height,0,frontOpenings||[{x:0,width:frontDoor,height:height-1.55}],wallMaterial);
  wallWithOpenings(group,width,height,-depth,backOpenings||[{x:backDoorX,width:backDoor,height:3.8}],wallMaterial);
  for(let i=1;i<5;i++)box(group,[width,.004,.016],[0,.009,-i*depth/5],MATERIALS.joint);
  for(let i=-1;i<=1;i++)box(group,[.012,.004,depth],[i*width/3,.011,-depth/2],MATERIALS.joint);
  for(let i=0;i<4;i++){const x=(-.375+i*.25)*width;if(Math.abs(x-ceilingX)<ceilingWidth/2)box(group,[.1,.2,depth],[x,height-.13,-depth/2],wallMaterial);}
  return group;
}

// Architectural ribbon: floor follows a curve, with a different enclosure for each passage.
export function passage(parent,points,{name='passage',width=3.0,height=4.5,style='rail',mat=MATERIALS.plaster,startEnclosure=0,endEnclosure=1,openRange,segments=28}={}){
  const group=new THREE.Group();group.name=name;parent.add(group);
  const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)),false,'centripetal');
  for(let i=0;i<segments;i++){
    const t=i/segments,a=curve.getPoint(t),b=curve.getPoint((i+1)/segments),delta=b.clone().sub(a),middle=a.clone().add(b).multiplyScalar(.5),len=delta.length()+.025;
    const g=new THREE.Group();group.add(g);g.position.copy(middle);g.rotation.y=Math.atan2(-delta.x,-delta.z);
    const floor=box(g,[width,.09,len],[0,-.055,0],MATERIALS.floor);floor.rotation.x=Math.atan2(delta.y,Math.hypot(delta.x,delta.z));
    if(t<startEnclosure||t>endEnclosure||(openRange&&t>=openRange[0]&&t<=openRange[1]))continue;
    if(style==='rail'){
      if(i%3===0)for(const side of [-1,1])box(g,[.055,1.05,.055],[side*width/2,.51,0],mat);
      for(const side of [-1,1])box(g,[.055,.045,len],[side*width/2,1.04,0],mat);
    }else if(style==='ribs'){
      if(i%3===0){for(const side of [-1,1])box(g,[.08,height,.13],[side*width/2,height/2,0],mat);box(g,[width,.08,.13],[0,height,0],mat);}
    }else{
      for(const side of [-1,1])box(g,[.13,height,len],[side*width/2,height/2,0],mat);
      box(g,[width,.12,len],[0,height,0],mat);
    }
  }
  group.traverse(o=>{if(o.isMesh)o.castShadow=false;});
  return {group,curve};
}
