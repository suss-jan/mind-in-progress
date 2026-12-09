import * as THREE from '../vendor/three.module.js';
import {box,mesh,material,MATERIALS as M} from './primitives.js';
import {mix} from './timeline.js';

export function makeSectionWindow(mat){
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 vMuseumPosition;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvMuseumPosition=(modelMatrix*vec4(transformed,1.0)).xyz;');
    shader.fragmentShader='varying vec3 vMuseumPosition;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vMuseumPosition.x>10.20 && vMuseumPosition.y>6.49 && vMuseumPosition.y<7.01 && vMuseumPosition.z< -7.58 && vMuseumPosition.z> -8.31) discard;');
  };mat.userData.windowCut=true;mat.customProgramCacheKey=()=> 'museum-window-before-library';return mat;
}

// A small side opening on the existing reading stair; the camera never leaves the mind.
export function buildQuietWindow(interior){
  const group=new THREE.Group();group.name='Daylight before the Library';interior.add(group);
  const stone=material(0xcdd1d5,.96);
  box(group,[.24,.9,5.0],[6.64,20.85,-31.6],stone);
  box(group,[.24,.6,5.0],[6.64,24.1,-31.6],stone);
  for(const z of [-33.35,-29.85])box(group,[.24,2.5,1.5],[6.64,22.55,z],stone);
  box(group,[.42,.08,2.1],[6.55,21.3,-31.6],M.ceramic);
  // Clean exterior daylight, far behind the actual incision through the head shell.
  const daylight=new THREE.MeshBasicMaterial({color:0xe9edf0});
  const sky=box(group,[.1,28,45],[55,22,-32],daylight);sky.castShadow=false;
  const bounce=new THREE.PointLight(0xffffff,.28,2.8,2);bounce.position.set(8.2,22.5,-31.5);group.add(bounce);
  const bird=new THREE.Group();bird.name='A passing bird';group.add(bird);
  const feather=material(0x687077,.92);
  const body=mesh(new THREE.SphereGeometry(.11,12,8),feather,bird);body.scale.set(.7,1,2.4);
  const head=mesh(new THREE.SphereGeometry(.082,10,8),feather,bird,[0,.04,.22]);
  const beak=mesh(new THREE.ConeGeometry(.028,.11,8),feather,bird,[0,.025,.32]);beak.rotation.x=Math.PI/2;
  const wings=[];
  for(const side of [-1,1]){
    const pivot=new THREE.Group();bird.add(pivot);pivot.position.x=side*.07;
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.14,side*.7,.02,-.21,side*.34,-.01,-.22,0,0,.14,side*.34,-.01,-.22,0,0,-.16],3));
    geometry.computeVertexNormals();const wingMaterial=feather.clone();wingMaterial.side=THREE.DoubleSide;
    mesh(geometry,wingMaterial,pivot);wings.push({pivot,side});
  }
  bird.rotation.y=.18;bird.visible=false;
  group.traverse(o=>{if(o.isMesh)o.castShadow=false;});
  return {group,bird,wings,started:null,seen:false};
}

export function animateQuietWindow(window,p,time,reduced){
  // One short real-time crossing, never a looping or scroll-stretched performance.
  if(!window.seen&&!reduced&&p>=.831&&p<.852){window.seen=true;window.started=time;}
  const seconds=window.started===null?-1:(time-window.started)/1000;
  const active=!reduced&&seconds>=0&&seconds<2.15&&p>.817&&p<.867;
  window.bird.visible=active;
  if(active){
    const t=seconds/2.15;
    window.bird.position.set(13.5,22.7+Math.sin(t*Math.PI)*.13,mix(-35.8,-26.6,t));
    for(const {pivot,side} of window.wings)pivot.rotation.z=side*(.1+Math.sin(seconds*8)*.26);
  }
  return active;
}
