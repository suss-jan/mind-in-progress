import * as THREE from '../vendor/three.module.js';
import {FontLoader} from '../vendor/addons/FontLoader.js';
import fontData from './fonts/greeting.js';
import {mesh,material,tube} from './primitives.js';
import {mix} from './timeline.js';

// Split the real extruded glyph surfaces into horizontal fragments. The fragments
// retain their final vertices; one GPU morph aligns them into a single sentence.
function clip(poly,y,above){
  const out=[];
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],ai=above?a.p.y>=y:a.p.y<=y,bi=above?b.p.y>=y:b.p.y<=y;
    if(ai)out.push(a);
    if(ai!==bi){const t=(y-a.p.y)/(b.p.y-a.p.y);out.push({p:a.p.clone().lerp(b.p,t),n:a.n.clone().lerp(b.n,t).normalize()});}
  }
  return out;
}
function sentenceGeometry(){
  const font=new FontLoader().parse(fontData),pieces=[];
  ['Hi, shall we','have a chat?'].forEach((line,row)=>{
    let x=0;
    for(const char of line){
      if(char!==' '){
        const g=new THREE.ExtrudeGeometry(font.generateShapes(char,1),{depth:.055,bevelEnabled:true,bevelThickness:.006,bevelSize:.004,bevelSegments:2,steps:1,curveSegments:7});
        g.computeBoundingBox();const y=(g.boundingBox.min.y+g.boundingBox.max.y)/2;
        const p=g.attributes.position,n=g.attributes.normal;
        for(const above of [false,true]){
          const vertices=[];
          for(let i=0;i<p.count;i+=3){
            const polygon=clip([0,1,2].map(k=>({p:new THREE.Vector3().fromBufferAttribute(p,i+k),n:new THREE.Vector3().fromBufferAttribute(n,i+k)})),y,above);
            for(let j=1;j<polygon.length-1;j++)for(const v of [polygon[0],polygon[j],polygon[j+1]])vertices.push({p:v.p.clone().add(new THREE.Vector3(x,-row*1.48,0)),n:v.n});
          }
          if(vertices.length)pieces.push(vertices);
        }
        g.dispose();
      }
      x+=(fontData.glyphs[char]?.ha||400)/fontData.resolution;
    }
  });
  const bounds=new THREE.Box3();pieces.forEach(piece=>piece.forEach(v=>bounds.expandByPoint(v.p)));
  const center=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3()),s=7.7/size.x;
  const position=[],normal=[],abstract=[],abstractNormal=[];
  pieces.forEach((piece,index)=>{
    const fragmentBounds=new THREE.Box3();
    piece.forEach(v=>{v.p.sub(center);v.p.x*=s;v.p.y*=s;v.p.z+=.035;fragmentBounds.expandByPoint(v.p);});
    const c=fragmentBounds.getCenter(new THREE.Vector3());
    const angle=(index%5===0?Math.PI/2:index%3===0?-Math.PI/2:0);
    const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),angle);
    const origin=new THREE.Vector3(-3.1+(index%9)*.73,((index*7)%5-2)*.38,.035+(index%3)*.002);
    piece.forEach(v=>{
      position.push(...v.p);normal.push(...v.n);
      const a=v.p.clone().sub(c);a.x*=index%3===0?.5:1.15;a.y*=index%4===0?1.8:.32;
      a.applyQuaternion(q).add(origin);abstract.push(...a);abstractNormal.push(...v.n.clone().applyQuaternion(q));
    });
  });
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3));geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normal,3));
  geometry.morphAttributes.position=[new THREE.Float32BufferAttribute(abstract,3)];geometry.morphAttributes.normal=[new THREE.Float32BufferAttribute(abstractNormal,3)];
  geometry.computeBoundingBox();geometry.computeBoundingSphere();geometry.userData.fragmentCount=pieces.length;
  return geometry;
}
function smilingSculpture(parent){
  const emoji=new THREE.Group();parent.add(emoji);emoji.name='A small porcelain smile';
  const white=material(0xf4f5f6,.28,.02),ink=material(0x202428,.65),teeth=material(0xffffff,.45);
  const body=mesh(new THREE.SphereGeometry(.43,40,24),white,emoji);body.scale.z=.58;
  // Closed smiling eyes follow the curved face, with genuine relief.
  for(const side of [-1,1]){
    const pts=[];for(let i=0;i<=10;i++){const x=side*.16+(i/10-.5)*.19,y=.09+Math.sin(i/10*Math.PI)*.075,z=.43*.58*Math.sqrt(Math.max(.1,1-(x*x+y*y)/(.43*.43)))+.014;pts.push([x,y,z]);}
    tube(emoji,pts,.019,ink);
  }
  const smile=new THREE.Shape();smile.moveTo(-.24,-.055);smile.quadraticCurveTo(0,-.11,.24,-.055);smile.quadraticCurveTo(.18,-.285,0,-.29);smile.quadraticCurveTo(-.18,-.285,-.24,-.055);
  mesh(new THREE.ExtrudeGeometry(smile,{depth:.022,bevelEnabled:true,bevelSize:.007,bevelThickness:.007,bevelSegments:2,curveSegments:16}),ink,emoji,[0,0,.21]);
  const grin=new THREE.Shape();grin.moveTo(-.2,-.084);grin.quadraticCurveTo(0,-.124,.2,-.084);grin.lineTo(.165,-.149);grin.quadraticCurveTo(0,-.18,-.165,-.149);grin.closePath();
  mesh(new THREE.ExtrudeGeometry(grin,{depth:.013,bevelEnabled:false,curveSegments:12}),teeth,emoji,[0,0,.239]);
  emoji.visible=false;return emoji;
}
export function makeGreeting(parent){
  const greeting=mesh(sentenceGeometry(),material(0x23272b,.68,.06),parent);
  greeting.name='Fragments align into one sentence';greeting.morphTargetInfluences[0]=1;
  greeting.position.set(-.5,-.0365,2.1);greeting.rotation.x=-Math.PI/2;
  return {greeting,emoji:smilingSculpture(parent)};
}
export function animateGreeting(gallery,{assembly,rise,emoji}){
  gallery.greeting.morphTargetInfluences[0]=1-assembly;
  gallery.greeting.position.set(-.5,mix(-.0365,2.62,rise),mix(2.1,1.35,rise));
  gallery.greeting.rotation.set(mix(-Math.PI/2,0,rise),0,0);
  gallery.emoji.visible=emoji>0;
  // A single hop; a small, damped settling arc. No scale/squash animation.
  const hop=emoji<.78?Math.sin(Math.PI*emoji/.78)*.63:Math.sin(Math.PI*(emoji-.78)/.22)*.055;
  gallery.emoji.position.set(mix(5.1,3.88,emoji),mix(.395,1.85,Math.min(1,emoji/.78))+hop,1.48);
  gallery.emoji.rotation.set((1-emoji)*.22,(1-emoji)*-.48,(1-emoji)*-.34);
}
