import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {setVisitorCamera} from '../dist/spatial/visitor-camera.js';
import {animateQuietWindow} from '../dist/spatial/window.js';
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){},measureText(text){return{width:text.length*parseFloat(this.font.match(/([\d.]+)px/)[1])*.56};}})})};
const {buildMindWorld,animateMindExhibits}=await import('../dist/spatial/world.js');
const world=buildMindWorld(),camera=new T.PerspectiveCamera(45,1,.004,210),ray=new T.Raycaster();
const solids=[];world.scene.traverse(o=>{if(o.isMesh&&!o.userData.texture)solids.push(o);});
const isCut=hit=>hit.object.material.userData.windowCut&&hit.point.x>10.20&&hit.point.y>6.49&&hit.point.y<7.01&&hit.point.z< -7.58&&hit.point.z> -8.31;
for(const [width,height] of [[1440,900],[1366,768],[390,844],[360,780]]){
 for(const [name,progress,label] of [['systems',.21,world.systems.belief],['useful',.21,world.systems.useful],['learning',.407,world.learning.knowledge],['craft',.607,world.later.craft.belief],['patterns',.75,world.later.patterns.belief],['library',.905,world.later.library.belief]]){
  setVisitorCamera(camera,{progress,width,height});animateMindExhibits(world,progress);world.scene.updateMatrixWorld(true);
  const {width:w,height:h}=label.geometry.parameters;
  for(const x of [-w/2,w/2])for(const y of [-h/2,h/2]){
   const p=label.localToWorld(new T.Vector3(x,y,0)).project(camera);
   assert.ok(p.x>-.94&&p.x<.94&&p.y>-.85&&p.y<.87&&p.z>-1&&p.z<1,`${name} must fit ${width}×${height}: ${p.toArray()}`);
  }
  // Check actual foreground occlusion, not just projected bounding boxes.
  for(const u of [-.4,0,.4])for(const v of [-.4,0,.4]){
   const target=label.localToWorld(new T.Vector3(u*w,v*h,0)),delta=target.clone().sub(camera.position);
   ray.set(camera.position,delta.clone().normalize());ray.far=delta.length()-.0001;
   assert.equal(ray.intersectObjects(solids,false).filter(hit=>!isCut(hit)).length,0,`${name} is hidden at ${width}×${height}`);
  }
  const distance=camera.position.distanceTo(label.getWorldPosition(new T.Vector3()));
  const apparentFont=label.userData.textLayout.fontSize/1024*w*.15*height/(2*Math.tan(camera.fov*Math.PI/360)*distance);
  assert.ok(apparentFont>16,`${name} text is too small at ${width}×${height}`);
 }
}
// The window is seen through physical wall/head incisions; no scene fade is involved.
setVisitorCamera(camera,{progress:.844,width:390,height:844});
animateQuietWindow(world.later.window,.844,1000,false);animateQuietWindow(world.later.window,.844,1980,false);world.scene.updateMatrixWorld(true);
const bird=world.later.window.bird.getWorldPosition(new T.Vector3()),delta=bird.clone().sub(camera.position);
ray.set(camera.position,delta.clone().normalize());ray.far=delta.length()-.06;
const blocks=ray.intersectObjects(solids,false).filter(hit=>!isCut(hit)&&!world.later.window.bird.children.includes(hit.object));
assert.equal(blocks.length,0,'The bird must be visible through the actual window');
const screen=bird.clone().project(camera);assert.ok(Math.abs(screen.x)<.8&&Math.abs(screen.y)<.8,'The bird should pass within the portrait window');
console.log('Passed: five default room beliefs at four viewports; readable projected size, safe bounds and foreground visibility; daylight and bird visible through the window.');
