import * as THREE from '../vendor/three.module.js';
import {cameraPose,openingPose,INNER,mix,smooth} from './timeline.js';

// A closer view of the opening joins the approved room camera without changing its route.
export function setVisitorCamera(camera,{progress=0,elapsed=20,width=1440,height=900,reduced=false,pointer={x:0,y:0},lookAround={yaw:0,pitch:0}}={}){
  const mobile=width<=760,aspect=width/height,opening=openingPose(elapsed,progress,reduced),{align,rise,reveal}=opening;
  const fov=mobile?61:43;
  const distance=Math.max(mix(8.6,10.6,align),10.7/(2*Math.tan(fov*Math.PI/360)*aspect)+1.35);
  const initial=[mix(-3.8,-.5,align),mix(mix(1.05,distance*.39,align),2.8,rise),distance],initialTarget=[-.5,mix(.16,2.22,rise),1.3];
  let sample=progress;
  if(reduced&&progress>.018){const stops=[.07,.19,.26,.34,.415,.46,.61,.75,.90,1];sample=stops.reduce((best,v)=>Math.abs(v-progress)<Math.abs(best-progress)?v:best,stops[0]);}
  const pose=cameraPose(sample),look=new THREE.Vector3(...initialTarget.map((n,i)=>mix(n,pose.target[i],reveal)));
  camera.position.set(...initial.map((n,i)=>mix(n,pose.position[i],reveal)));
  camera.fov=Math.min(87,mix(fov,pose.fov+(mobile?18:0),reveal));camera.aspect=aspect;
  if(!mobile&&progress>.365&&progress<.448){const rest=smooth(.365,.392,progress)*(1-smooth(.427,.448,progress));look.y+=INNER.scale*.75*rest;}
  if(mobile&&progress>.135&&progress<.187){
    const input=smooth(.135,.15,progress)*(1-smooth(.169,.187,progress));
    look.x=mix(look.x,INNER.origin[0]-3.4*INNER.scale,input);
  }
  if(reduced&&progress>.018){camera.position.set(...pose.position);look.set(...pose.target);camera.fov=Math.min(87,pose.fov);}
  if(mobile&&progress>.35&&progress<.448){
    const rest=smooth(.35,.388,progress)*(1-smooth(.427,.448,progress));
    camera.position.z+=INNER.scale*2.6*rest;camera.position.y+=INNER.scale*.2*rest;
    camera.fov=mix(camera.fov,87,rest);
  }
  // Keep the approved exterior response. Interior reading no longer follows a hovering pointer.
  if(!reduced&&progress<.103){camera.position.x+=pointer.x*.12;camera.position.y+=pointer.y*.12*.38;}
  camera.lookAt(look);
  if(progress>.14&&(lookAround.yaw||lookAround.pitch)){
    const orientation=new THREE.Euler().setFromQuaternion(camera.quaternion,'YXZ');
    orientation.y+=lookAround.yaw;orientation.x=Math.max(-1.35,Math.min(1.35,orientation.x+lookAround.pitch));orientation.z=0;
    camera.quaternion.setFromEuler(orientation);
  }
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  return {...opening,sample};
}
