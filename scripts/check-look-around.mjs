import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {LOOK_ROOMS,createLookAround} from '../dist/spatial/look-around.js';
import {setVisitorCamera} from '../dist/spatial/visitor-camera.js';
import {tokenPosition} from '../dist/spatial/timeline.js';
import {animateQuietWindow} from '../dist/spatial/window.js';

class Canvas extends EventTarget{
  constructor(){super();this.captured=null;this.classes=new Set();this.classList={add:k=>this.classes.add(k),remove:k=>this.classes.delete(k),toggle:(k,on)=>on?this.classes.add(k):this.classes.delete(k)};}
  getBoundingClientRect(){return{width:390,height:844};}
  setPointerCapture(id){this.captured=id;}hasPointerCapture(id){return this.captured===id;}releasePointerCapture(){this.captured=null;}focus(){}
  fire(type,values={}){const e=new Event(type,{cancelable:true});Object.assign(e,{pointerId:1,isPrimary:true,button:0,pointerType:'mouse',clientX:100,clientY:200,...values});this.dispatchEvent(e);return e;}
}
for(const room of LOOK_ROOMS){
  const canvas=new Canvas();let taps=0;
  const control=createLookAround(canvas,{onTap:()=>taps++});
  const p=(room.rest+room.leave)/2;
  const tick=(time,options={})=>control.update({progress:p,targetProgress:p,time,dt:1/60,...options});
  assert.ok(tick(1000).enabled);
  canvas.fire('pointerdown');canvas.fire('pointermove',{clientX:10000,clientY:-10000});
  let state;for(let i=0;i<180;i++)state=tick(1000+i*16.7);
  assert.ok(Math.abs(state.yaw)<=room.yaw*Math.PI/180+.00001);
  assert.ok(Math.abs(state.pitch)<=room.pitch*Math.PI/180+.00001);
  assert.ok(Math.abs(state.yaw)>room.yaw*Math.PI/180*.99);
  canvas.fire('pointerup',{clientX:10000,clientY:-10000});assert.equal(taps,0,'Dragging must never open an exhibit');
  const before=state.yaw;
  control.scroll(4100);state=tick(4116);
  assert.ok(Math.abs(state.yaw)<Math.abs(before)&&Math.abs(state.yaw)>Math.abs(before)*.7,'Scroll should ease back, not snap');
  assert.equal(state.enabled,false);
  for(let i=0;i<180;i++)state=tick(4133+i*16.7);
  assert.equal(state.yaw,0);assert.equal(state.pitch,0);
  // On touch, vertical and predominantly vertical gestures belong to native scrolling.
  canvas.fire('pointerdown',{pointerType:'touch'});
  const vertical=canvas.fire('pointermove',{pointerType:'touch',clientX:109,clientY:250});
  canvas.fire('pointermove',{pointerType:'touch',clientX:280,clientY:300});
  canvas.fire('pointerup',{pointerType:'touch',clientX:280,clientY:300});
  assert.equal(vertical.defaultPrevented,false);assert.equal(tick(7500).yaw,0);assert.equal(taps,0);
  canvas.fire('pointerdown',{pointerType:'touch'});canvas.fire('pointermove',{pointerType:'touch',clientX:190,clientY:210});
  assert.ok(tick(7516).yaw<0,'A horizontal touch drag can look');
  canvas.fire('pointercancel',{pointerType:'touch'});assert.equal(canvas.captured,null);
  canvas.fire('keydown',{key:'Escape'});for(let i=0;i<120;i++)state=tick(7533+i*16.7);assert.equal(state.yaw,0);
  assert.equal(canvas.fire('keydown',{key:'ArrowDown'}).defaultPrevented,false,'Unmodified vertical arrow keys continue scrolling');
  assert.equal(canvas.fire('keydown',{key:'ArrowLeft'}).defaultPrevented,true);
  control.destroy();
}
// The camera is a visitor turning in place, including in portrait view.
for(const [width,height] of [[1440,900],[390,844],[360,780]])for(const r of LOOK_ROOMS){
 const progress=(r.rest+r.leave)/2,camera=new T.PerspectiveCamera(45,1,.004,210);
 setVisitorCamera(camera,{progress,width,height});const position=camera.position.clone();
 setVisitorCamera(camera,{progress,width,height,lookAround:{yaw:r.yaw*Math.PI/180,pitch:r.pitch*Math.PI/180}});
 assert.ok(position.distanceTo(camera.position)<1e-10,'Looking must not translate the camera');
 const orientation=new T.Euler().setFromQuaternion(camera.quaternion,'YXZ');assert.ok(Math.abs(orientation.z)<1e-6,'No roll');
}
const window={bird:{visible:false,position:new T.Vector3()},wings:[],started:null,seen:false};
assert.equal(animateQuietWindow(window,.83,1000,false),false);
assert.equal(animateQuietWindow(window,.842,2000,false),true);
assert.equal(animateQuietWindow(window,.842,4300,false),false);
assert.equal(animateQuietWindow(window,.842,6000,false),false,'A bird must not loop at the window');
const reduced={...window,seen:false,started:null};assert.equal(animateQuietWindow(reduced,.842,2000,true),false);
assert.deepEqual(tokenPosition(.90),tokenPosition(.838),'The thought route ends at the sill, before the Library');
console.log('Passed: five bounded room controls; scroll recentering; native vertical touch/keys; no drag-click; camera stays in place without roll; one quiet bird, reduced-motion omission, and thread termination.');
