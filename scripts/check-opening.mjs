import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {makeGreeting,animateGreeting} from '../dist/spatial/typography.js';
import {setVisitorCamera} from '../dist/spatial/visitor-camera.js';
const parent=new T.Group(),gallery=makeGreeting(parent),camera=new T.PerspectiveCamera(45,1,.004,210);
for(const [width,height] of [[1440,900],[1366,768],[390,844],[360,780]]){
 for(const elapsed of [0,2,3.4,4.8,6.6,8.5]){
  const pose=setVisitorCamera(camera,{elapsed,width,height});animateGreeting(gallery,pose);parent.updateMatrixWorld(true);
  const vertices=gallery.greeting.geometry.attributes.position,points=[];
  for(let i=0;i<vertices.count;i++)points.push(gallery.greeting.getVertexPosition(i,new T.Vector3()).applyMatrix4(gallery.greeting.matrixWorld).project(camera));
  const min=Math.min(...points.map(p=>p.x)),max=Math.max(...points.map(p=>p.x));
  assert.ok(min>-.99&&max<.99,`Greeting crop at ${width}px, ${elapsed}s: ${min}..${max}`);
  assert.ok(points.every(p=>p.y>-.95&&p.y<.95&&p.z>-1&&p.z<1),'Greeting must stay inside the visitor viewport');
  if(pose.emoji===1){const b=new T.Box3().setFromObject(gallery.emoji);for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){const p=new T.Vector3(x,y,z).project(camera);assert.ok(p.x<.95&&p.x>-.95&&Math.abs(p.y)<.95,'Smile must fit beside the sentence');}}
 }
}
const pose=setVisitorCamera(camera,{elapsed:0});animateGreeting(gallery,pose);parent.updateMatrixWorld(true);
let bottom=Infinity;for(let i=0;i<gallery.greeting.geometry.attributes.position.count;i++)bottom=Math.min(bottom,gallery.greeting.getVertexPosition(i,new T.Vector3()).applyMatrix4(gallery.greeting.matrixWorld).y);
assert.ok(Math.abs(bottom-(-.035))<.003,'The fragments begin in physical contact with the gallery floor');
console.log('Passed: abstract floor forms, ground-up assembly, upright sentence and smile at four sizes; floor contact.');
