import * as THREE from '../vendor/three.module.js';
import {INNER,clamp01,smooth,mix,phaseAt,ROOM_PROGRESS,EARLY_END,OPENING_DURATION,workflowProgress,tokenPosition} from './timeline.js';

import {V,MATERIALS,material,mesh,box,label,tube,roomFrame} from './primitives.js';
import {makeGreeting,animateGreeting} from './typography.js';
import {setVisitorCamera} from './visitor-camera.js';
import {createLookAround} from './look-around.js';
import {createDiscoveries} from './discoveries.js';
import {animateQuietWindow,makeSectionWindow} from './window.js';
import {buildLaterRooms,animateLaterRooms,buildLearningStair} from './later-rooms.js';
function roundedHole(x,y,w,h,r){const p=new THREE.Path();p.moveTo(x+r,y);p.lineTo(x+w-r,y);p.quadraticCurveTo(x+w,y,x+w,y+r);p.lineTo(x+w,y+h-r);p.quadraticCurveTo(x+w,y+h,x+w-r,y+h);p.lineTo(x+r,y+h);p.quadraticCurveTo(x,y+h,x,y+h-r);p.lineTo(x,y+r);p.quadraticCurveTo(x,y,x+r,y);return p;}
function headProfile(){
  const p=new THREE.Shape();p.moveTo(-.72,.25);p.lineTo(1.72,.25);p.bezierCurveTo(1.6,1.5,1.55,2.1,2.08,2.95);p.bezierCurveTo(2.75,4,2.95,5.5,2.7,6.6);p.bezierCurveTo(2.5,7.75,1.55,8.4,.05,8.4);p.bezierCurveTo(-1.45,8.45,-2.45,7.75,-2.62,6.45);p.bezierCurveTo(-2.67,6.05,-2.58,5.72,-2.64,5.4);p.bezierCurveTo(-2.65,5.2,-2.97,4.94,-3.16,4.65);p.quadraticCurveTo(-3.32,4.37,-2.73,4.33);p.lineTo(-2.68,4.1);p.quadraticCurveTo(-2.94,3.98,-2.69,3.85);p.quadraticCurveTo(-2.95,3.67,-2.63,3.57);p.bezierCurveTo(-2.53,3.21,-1.94,3.17,-1.26,3.2);p.bezierCurveTo(-.59,3.24,-.58,2.35,-.67,1.67);p.closePath();
  p.holes.push(roundedHole(-.35,1.9,2.55,5.65,.82));return p;
}

function buildGallery(scene){
  const gallery=new THREE.Group();scene.add(gallery);
  box(gallery,[150,.15,150],[0,-.11,-20],MATERIALS.floor);
  box(gallery,[80,18,.3],[0,8.9,-27],MATERIALS.plaster);
  box(gallery,[.24,10,15],[4.5,4.9,-4.4],MATERIALS.plaster);
  box(gallery,[.3,18,75],[-20,8.9,-7],MATERIALS.plaster);
  for(let i=0;i<6;i++){box(gallery,[.012,.003,70],[-16+i*8,-.031,-18],MATERIALS.joint);box(gallery,[65,.003,.012],[0,-.029,-20+i*10],MATERIALS.joint);}
  box(gallery,[5.3,.42,7.8],[8.5,.16,-6.3],MATERIALS.pedestal);
  const sculpture=mesh(new THREE.ExtrudeGeometry(headProfile(),{depth:6.25,steps:5,bevelEnabled:true,bevelSize:.15,bevelThickness:.15,bevelSegments:5,curveSegments:42}),makeSectionWindow(MATERIALS.head),gallery,[8.5,.36,-9.6]);
  const pos=sculpture.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){const z=pos.getZ(i),t=clamp01(z/6.25);const bulge=.8+.2*Math.sin(Math.PI*t);pos.setX(i,pos.getX(i)*bulge);}
  sculpture.geometry.computeVertexNormals();
  const depthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});sculpture.customDepthMaterial=makeSectionWindow(depthMaterial);
  // The visible upper chambers are the actual rooms used later in the journey.
  label(gallery,['SUSAN LIU','A mind in progress'],1.08,.4,[10.42,.68,-2.92],{sans:true,color:'#6a7075',fontSize:190,align:'left'});
  const {greeting,emoji}=makeGreeting(gallery);
  const sun=new THREE.DirectionalLight(0xffffff,3.4);sun.position.set(-8,15,10);sun.target.position.set(7,1,-4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-17;sun.shadow.camera.right=22;sun.shadow.camera.top=20;sun.shadow.camera.bottom=-14;sun.shadow.camera.near=.5;sun.shadow.camera.far=65;sun.shadow.normalBias=.018;sun.shadow.bias=-.0001;sun.shadow.radius=4;scene.add(sun,sun.target);
  scene.add(new THREE.HemisphereLight(0xf6f8ff,0x8e959e,1.6));
  const fill=new THREE.DirectionalLight(0xe2eaff,1.0);fill.position.set(15,9,-6);scene.add(fill);
  return {gallery,greeting,emoji,sun,sculpture};
}


function buildSystems(interior){
  const room=roomFrame(interior,{name:'Systems Lab'});
  label(room,'SYSTEMS LAB',4.6,.65,[-6.845,5.9,-5.8],{sans:true,color:'#676e74',rotation:[0,Math.PI/2,0]});
  const belief=label(room,['Technology becomes','valuable when it'],6.4,1.7,[-.2,5.7,-16.84],{fontSize:175,color:'#41484d'});
  const useful=label(room,'becomes useful.',5.4,.9,[-.2,4.65,-16.8],{italic:true,color:'#566675',fontSize:240});
  const stations=[[-4,0,-6.7],[-1.15,0,-9.2],[1,0,-11.4],[2.75,0,-9.25],[4.4,0,-13.45]];
  const names=['INPUT','REASON','MEMORY','ACTION','HUMAN GATE'];const groups=[];const kinetic=[];
  stations.forEach((position,i)=>{
    const g=new THREE.Group();g.position.set(...position);room.add(g);groups.push(g);
    mesh(new THREE.CylinderGeometry(i===1?1.2:.86,i===1?1.2:.86,.2,48),MATERIALS.pedestal,g,[0,.1,0]);
    label(g,names[i],i===4?2.35:1.8,.35,[0,.51,1.12],{sans:true,color:'#505860',fontSize:300});
  });
  const ring=mesh(new THREE.TorusGeometry(.7,.115,12,56),MATERIALS.ceramic,groups[0],[0,1.7,0]);
  box(groups[0],[.16,1.1,.22],[0,.68,0],MATERIALS.steel);
  const reason=new THREE.Group();groups[1].add(reason);reason.position.y=2.65;
  for(let i=0;i<3;i++){const r=mesh(new THREE.TorusGeometry(.78+i*.07,.065,10,48),i===1?MATERIALS.graphite:MATERIALS.steel,reason);r.rotation.set(i*Math.PI/3,Math.PI/4,i*.7);}
  box(groups[1],[.11,1.75,.11],[0,1.02,0],MATERIALS.steel);
  const memory=[];for(let i=0;i<5;i++){const slab=box(groups[2],[1.55,.105,1.03],[0,2.55+i*.22,0],i%2?MATERIALS.ceramic:MATERIALS.graphite);memory.push(slab);}
  box(groups[2],[.1,2.3,.1],[0,1.35,0],MATERIALS.steel);
  const action=new THREE.Group();action.position.y=1.8;groups[3].add(action);
  for(let i=-1;i<=1;i+=2){box(action,[.12,1.3,.12],[i*.65,0,-.65],MATERIALS.graphite);box(action,[.12,1.3,.12],[i*.65,0,.65],MATERIALS.graphite);box(action,[1.42,.12,.12],[0,i*.65,-.65],MATERIALS.steel);box(action,[1.42,.12,.12],[0,i*.65,.65],MATERIALS.steel);box(action,[.12,.12,1.42],[i*.65,-.65,0],MATERIALS.steel);box(action,[.12,.12,1.42],[i*.65,.65,0],MATERIALS.steel);}
  box(groups[3],[.13,1.0,.13],[0,.69,0],MATERIALS.steel);
  box(groups[4],[.13,2.8,.2],[-.83,1.6,0],MATERIALS.steel);box(groups[4],[.13,2.8,.2],[.83,1.6,0],MATERIALS.steel);box(groups[4],[1.79,.13,.2],[0,3,0],MATERIALS.steel);
  const gate=new THREE.Group();gate.position.set(-.76,2,0);groups[4].add(gate);box(gate,[1.52,1.65,.09],[.76,0,0],MATERIALS.gate);
  label(groups[4],['PAUSE. CONSIDER.','CONTINUE.'],2.5,.62,[0,.85,.65],{sans:true,color:'#68727b',fontSize:175});
  const pathPoints=[[-4,1.7,1],[-4,1.7,-6.7],[-1.15,2.65,-9.2],[-.2,2.9,-10.1],[1,3.35,-11.4],[-.15,2.6,-10.35],[2.75,1.8,-9.25],[4.4,2,-13.45],[4.4,2.4,-17.2]];
  const path=tube(room,pathPoints,.018,MATERIALS.wire);
  const token=mesh(new THREE.SphereGeometry(.135,24,16),MATERIALS.token,room,pathPoints[0]);
  const pointLight=new THREE.PointLight(0xcbddee,.016,.4,2);token.add(pointLight);
  const decision=mesh(new THREE.OctahedronGeometry(.22,0),MATERIALS.graphite,room,[-.2,2.9,-10.1]);
  const light=new THREE.SpotLight(0xffffff,2.1,4.5,Math.PI/3,.8,2);light.position.set(0,7.35,-5.8);light.target.position.set(.5,0,-9);light.castShadow=true;light.shadow.mapSize.set(1024,1024);light.shadow.camera.near=.02;light.shadow.camera.far=5;light.shadow.normalBias=.004;light.shadow.bias=-.0002;interior.add(light,light.target);
  return {room,groups,ring,reason,memory,action,gate,token,decision,path:path.curve,useful,belief};
}

function buildCorridor(interior){
  const path=[V(4.4,0,-17),V(4.4,.1,-19),V(3.8,1,-21),V(1.6,3.1,-23),V(0,5,-25.65)];
  const curve=new THREE.CatmullRomCurve3(path,false,'centripetal');
  const channel=new THREE.Group();interior.add(channel);
  for(let i=0;i<28;i++){
    const t=i/28,tn=(i+1)/28,a=curve.getPoint(t),b=curve.getPoint(tn),middle=a.clone().add(b).multiplyScalar(.5),tangent=b.clone().sub(a),length=tangent.length()+.035;
    const g=new THREE.Group();g.position.copy(middle);g.rotation.y=Math.atan2(-tangent.x,-tangent.z);channel.add(g);
    // Shallow physical treads replace the sloping window detour.
    box(g,[3.15,.12,length],[0,tangent.y/2-.06,0],MATERIALS.floor);
    if(tangent.y>.02)box(g,[3.15,tangent.y+.03,.055],[0,0,length/2-.025],MATERIALS.pedestal);
    box(g,[.16,4.6,length],[-1.65,2.18,0],MATERIALS.plaster);
    box(g,[.16,4.6,length],[1.65,2.18,0],MATERIALS.plaster);
    box(g,[3.45,.13,length],[0,4.55,0],MATERIALS.plaster);
    if(i%4===0){box(g,[.12,4.5,.14],[-1.52,2.2,0],MATERIALS.pedestal);box(g,[.12,4.5,.14],[1.52,2.2,0],MATERIALS.pedestal);box(g,[3.15,.12,.14],[0,4.42,0],MATERIALS.pedestal);}
  }
  const tokenPath=new THREE.CatmullRomCurve3([V(4.4,2.4,-17.2),V(3.15,1.4,-19),V(2.65,2.15,-21),V(.45,4.2,-23),V(-1.3,6.25,-26.2)],false,'centripetal');
  tube(channel,tokenPath.points.map(p=>p.toArray()),.009,MATERIALS.wire);
  const edgeLight=new THREE.PointLight(0xffffff,.13,2.1,2);edgeLight.position.set(0,8.1,-26);interior.add(edgeLight);
  return {channel,tokenPath};
}

function buildLearning(interior){
  const room=roomFrame(interior,{name:'Learning Studio',center:[0,5,-25.65],width:16,height:9,depth:17,frontOpenings:[{x:0,width:3.35,height:7.45},{x:5.2,width:3.4,height:8.3}],backDoor:0,backDoorX:0});
  label(room,'LEARNING STUDIO',5.8,.7,[-7.845,5.9,-5.6],{sans:true,color:'#687179',rotation:[0,Math.PI/2,0]});
  const board=new THREE.Group();board.position.set(0,3.6,-8.75);room.add(board);
  box(board,[7.5,4.65,.13],[0,0,0],MATERIALS.slide);
  box(board,[7.59,.045,.19],[0,2.345,0],MATERIALS.steel);box(board,[7.59,.045,.19],[0,-2.345,0],MATERIALS.steel);
  box(board,[.045,4.7,.19],[-3.795,0,0],MATERIALS.steel);box(board,[.045,4.7,.19],[3.795,0,0],MATERIALS.steel);
  box(room,[.13,1.5,.12],[0,.7,-8.75],MATERIALS.steel);box(room,[2.6,.12,1.0],[0,.06,-8.75],MATERIALS.graphite);
  const title=label(board,['An introduction to','understanding.'],6.5,1.02,[0,1.22,.091],{sans:true,color:'#232629',fontSize:133,align:'left'});
  label(board,'01 / 84',1,.25,[2.98,-2.07,.091],{sans:true,color:'#82898d',fontSize:235});
  const rows=[];const rowPositions=[[-.4,.17,.102],[-.4,-.57,.102],[-.4,-1.31,.102]];
  ['A concept','A relationship','A pattern'].forEach((text,i)=>{
    const group=new THREE.Group();board.add(group);group.position.set(...rowPositions[i]);
    const dot=mesh(new THREE.SphereGeometry(.045,16,10),MATERIALS.graphite,group,[-2.77,0,.01]);
    const words=label(group,text,4.85,.37,[0,0,.01],{sans:true,color:'#4b5155',fontSize:130,align:'left'});
    rows.push({group,dot,words,start:V(...rowPositions[i])});
  });
  const concept=mesh(new THREE.IcosahedronGeometry(.85,3),MATERIALS.ceramic,rows[0].group,[-2.77,0,0]);concept.scale.setScalar(.001);
  const conceptRing=mesh(new THREE.TorusGeometry(1.12,.025,9,70),MATERIALS.steel,rows[0].group,[-2.77,0,0]);conceptRing.rotation.x=.9;conceptRing.scale.setScalar(.001);
  const diagram=new THREE.Group();rows[1].group.add(diagram);diagram.position.set(-1,0,0);diagram.scale.setScalar(.001);
  const nodes=[[-1.15,-.6,0],[0,1.0,-.65],[1.25,-.2,.55]];
  nodes.forEach((p,i)=>mesh(new THREE.SphereGeometry(i===1?.31:.23,24,16),i===1?MATERIALS.graphite:MATERIALS.ceramic,diagram,p));
  tube(diagram,[nodes[0],nodes[1],nodes[2]],.035,MATERIALS.steel);tube(diagram,[nodes[2],nodes[0]],.022,MATERIALS.steel);
  const chart=new THREE.Group();chart.position.set(1.35,-1.23,.12);board.add(chart);
  const bars=[];[.44,.75,.6,1.03].forEach((h,i)=>{const bar=box(chart,[.27,h,.07],[i*.44,h/2,0],i===2?MATERIALS.graphite:MATERIALS.chart);bars.push({mesh:bar,h});});
  const graphLine=tube(room,[[-2.4,2.3,-8.5],[-4.2,2.1,-9.8],[-2.7,4.5,-12.2],[.6,5.8,-13.4],[4.6,3.6,-14.5]],.021,MATERIALS.steel);
  const lineCount=graphLine.mesh.geometry.index.count;graphLine.mesh.geometry.setDrawRange(0,0);
  const knowledge=label(room,['Knowledge doesn’t','have to stay','inside a slide.'],4.8,2.0,[0,7.05,-8.94],{color:'#41494f',fontSize:190});
  const floorWords=label(room,'What if you could stand inside an explanation?',8.5,.75,[-.5,.016,-11],{italic:true,color:'#767f86',fontSize:135,rotation:[-Math.PI/2,0,0]});
  return {room,board,title,rows,concept,conceptRing,diagram,chart,bars,graphLine,lineCount,knowledge,floorWords};
}

export function buildMindWorld(){
  MATERIALS.floor=material(0xdde1e5,.88);MATERIALS.plaster=material(0xf0f1f3,.9);MATERIALS.head=material(0xe8ebed,.78);MATERIALS.pedestal=material(0xdce0e4,.86);
  MATERIALS.graphite=material(0x343b43,.55,.16);MATERIALS.steel=material(0x85909a,.39,.24);MATERIALS.ceramic=material(0xeff1f2,.4,.02);MATERIALS.joint=material(0xc5cbd1,.95);
  MATERIALS.wire=material(0x849099,.6,.15);MATERIALS.gate=material(0x68747d,.43,.12);MATERIALS.slide=material(0xffffff,.92);MATERIALS.chart=material(0xa0abb5,.55,.05);
  MATERIALS.token=new THREE.MeshStandardMaterial({color:0x3c566c,emissive:0x7e9ab0,emissiveIntensity:.28,roughness:.25,metalness:.3});
  const scene=new THREE.Scene();scene.background=new THREE.Color(0xeceef0);scene.fog=new THREE.Fog(0xeceef0,42,110);
  const gallery=buildGallery(scene);
  const interior=new THREE.Group();interior.position.set(...INNER.origin);interior.scale.setScalar(INNER.scale);scene.add(interior);
  const systems=buildSystems(interior),corridor=buildCorridor(interior),learning=buildLearning(interior);
  const later=buildLaterRooms(interior);
  const learningStair=buildLearningStair(interior);
  scene.updateMatrixWorld(true);
  return {scene,gallery,interior,systems,corridor,learning,later,learningStair};
}

export function animateMindExhibits({systems,corridor,learning,later},progress){
  const q=progress/EARLY_END;
  const work=workflowProgress(q);
  const workCurve=systems.path.getPoint(work);
  if(q<.59){systems.token.position.copy(workCurve);}
  else if(q<.73){systems.token.position.copy(corridor.tokenPath.getPoint(smooth(.59,.73,q)));}
  else if(q<.805){systems.token.position.copy(V(-1.3,6.25,-26.2).lerp(V(-2.6,8.77,-34.29),smooth(.73,.805,q)));}
  else{systems.token.position.set(...tokenPosition(progress));}
  // The point belongs to the installation; later it becomes a short, quiet trace.
  systems.token.visible=progress<.493;
  systems.token.scale.setScalar(q<.59?1:q<.73?.55:.72);
  systems.reason.rotation.set(work*.45,work*1.15,.12+work*.25);
  systems.ring.rotation.y=work*.22;
  systems.decision.rotation.y=work*Math.PI/2;
  systems.memory.forEach((slab,i)=>{const consult=smooth(.41,.465,q)*(1-smooth(.49,.54,q));slab.position.x=consult*(i-2)*.16;slab.position.y=2.55+i*.22+consult*i*.075;});
  systems.action.rotation.set(.12+work*.12,work*.6,work*.12);
  systems.gate.rotation.y=-smooth(.548,.569,q)*Math.PI*.48;
  systems.useful.position.y=4.65;
  const release=smooth(.823,1.005,q),a=smooth(.82,.915,q),b=smooth(.87,.97,q),c=smooth(.925,1.008,q);
  const row0=learning.rows[0],row1=learning.rows[1],row2=learning.rows[2];
  row0.group.position.copy(row0.start).lerp(V(.05,.04,2.1),a);row0.group.rotation.set(a*.12,a*-.48,a*.06);
  row0.words.material.opacity=1-smooth(.12,.62,a);row0.dot.scale.setScalar(1-smooth(.08,.6,a));
  learning.concept.scale.setScalar(Math.max(.001,smooth(.1,.92,a)));learning.concept.rotation.set(a*.4,a*.5,0);
  learning.conceptRing.scale.setScalar(Math.max(.001,smooth(.24,.95,a)));
  row1.group.position.copy(row1.start).lerp(V(3.8,1.3,1.7),b);row1.group.rotation.y=-b*.2;
  row1.words.material.opacity=1-smooth(.12,.55,b);row1.dot.scale.setScalar(1-smooth(.1,.45,b));learning.diagram.scale.setScalar(Math.max(.001,smooth(.1,.9,b)));learning.diagram.rotation.set(b*.14,b*.56,0);
  row2.group.position.copy(row2.start).lerp(V(-2.1,-1.35,1.2),c);row2.words.material.opacity=1-smooth(.1,.7,c);row2.dot.scale.setScalar(1-c);
  learning.chart.position.set(mix(1.35,3.6,c),mix(-1.23,-1.7,c),mix(.12,1.6,c));learning.chart.rotation.y=-c*.38;
  learning.bars.forEach(({mesh,h},i)=>{mesh.scale.set(1+c*.7,1+c*.7,1+c*10);mesh.position.set(i*.44*(1+c*.7),h/2*(1+c*.7),0);});
  learning.title.material.opacity=1-release*.92;
  learning.graphLine.mesh.geometry.setDrawRange(0,Math.floor(learning.lineCount*c/3)*3);
  animateLaterRooms(later,progress);
}

export function createSpatialSequence({onReady=()=>{},onPhase=()=>{},onExhibit=()=>{}}={}){
  const section=document.getElementById('spatial-sequence'),canvas=document.getElementById('spatial-canvas');
  const reducedQuery=matchMedia('(prefers-reduced-motion: reduce)');let reduced=reducedQuery.matches;
  const mobile=()=>window.innerWidth<=760;
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
  renderer.setClearColor(0xeceef0,1);
  const {scene,gallery,systems,corridor,learning,later}=buildMindWorld();
  const camera=new THREE.PerspectiveCamera(45,1,.004,210);
  let progress=0,targetProgress=0,startTime=performance.now(),lastFrame=0,raf=0,active=true,paused=false,shadowProgress=-1,phase='';
  let pointer={x:0,y:0},softPointer={x:0,y:0};let destroyed=false;let end=1;
  const instruction=document.getElementById('spatial-instruction'),caption=document.getElementById('spatial-caption');
  const detail=document.getElementById('spatial-detail');
  const lookHint=document.getElementById('spatial-look-hint');
  const discoveries=createDiscoveries({scene,camera,canvas,systems,learning,later,onOpen:onExhibit});
  const freeLook=createLookAround(canvas,{requestFrame,onTap:e=>discoveries.tap(e)});
  let lookState={enabled:false,yaw:0,pitch:0},lookHintSeen=false,hintUntil=0;
  const thoughtGeometry=new THREE.BufferGeometry().setFromPoints(Array.from({length:10},()=>V(0,0,0)));
  const thoughtTrace=new THREE.Line(thoughtGeometry,new THREE.LineBasicMaterial({color:0xaebbc4,transparent:true,opacity:.68}));
  systems.room.add(thoughtTrace);thoughtTrace.frustumCulled=false;

  function refresh(){
    if(destroyed)return;
    const rect=section.getBoundingClientRect();end=Math.max(1,section.offsetHeight-window.innerHeight);
    targetProgress=clamp01((window.scrollY-section.offsetTop)/end);
    active=rect.bottom>0&&rect.top<window.innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile()?1.15:1.5));renderer.setSize(window.innerWidth,window.innerHeight,false);camera.aspect=window.innerWidth/window.innerHeight;camera.updateProjectionMatrix();
    lookHint.textContent=mobile()?'Drag sideways to look':'Drag to look around';
    const shadowSize=mobile()?1024:2048;
    if(gallery.sun.shadow.mapSize.x!==shadowSize){gallery.sun.shadow.mapSize.set(shadowSize,shadowSize);gallery.sun.shadow.map?.dispose();gallery.sun.shadow.map=null;}
    renderer.shadowMap.needsUpdate=true;requestFrame();
  }
  function scroll(){if(destroyed)return;targetProgress=clamp01((window.scrollY-section.offsetTop)/end);active=window.scrollY<section.offsetTop+section.offsetHeight;freeLook.scroll(performance.now());requestFrame();}
  function requestFrame(){if(!raf&&!destroyed&&!document.hidden)raf=requestAnimationFrame(frame);}
  function animateExhibits(){
    animateMindExhibits({systems,corridor,learning,later},progress);
    thoughtTrace.visible=progress>=.493&&progress<.839;
    const trace=thoughtGeometry.attributes.position;
    for(let i=0;i<trace.count;i++)trace.setXYZ(i,...tokenPosition(progress-(1-i/(trace.count-1))*.003));
    trace.needsUpdate=true;thoughtTrace.material.opacity=.68*(1-smooth(.836,.839,progress));
  }
  function frame(time){
    raf=0;if(destroyed||document.hidden||paused)return;
    const dt=Math.min(.06,Math.max(.001,(time-(lastFrame||time-16))/1000));lastFrame=time;
    const alpha=reduced?1:1-Math.exp(-dt*17);
    progress=mix(progress,targetProgress,alpha);if(Math.abs(progress-targetProgress)<.000015)progress=targetProgress;
    softPointer.x=mix(softPointer.x,pointer.x,alpha);softPointer.y=mix(softPointer.y,pointer.y,alpha);
    const elapsed=(time-startTime)/1000;
    lookState=freeLook.update({progress,targetProgress,time,dt,reducedMotion:reduced,active:active&&!paused});
    const opening=setVisitorCamera(camera,{progress,elapsed,width:window.innerWidth,height:window.innerHeight,reduced,pointer:softPointer,lookAround:lookState});
    animateGreeting(gallery,opening);
    animateExhibits();
    const birdMoving=animateQuietWindow(later.window,progress,time,reduced);
    discoveries.update(lookState.enabled);
    if(lookState.enabled&&!lookHintSeen){lookHintSeen=true;hintUntil=time+3200;}
    lookHint.hidden=!(lookState.enabled&&time<hintUntil&&!freeLook.isDragging());
    if(elapsed<8.5||Math.abs(progress-shadowProgress)>.005){renderer.shadowMap.needsUpdate=true;shadowProgress=progress;}
    const now=phaseAt(progress);const phaseName=elapsed<9.2&&progress<.002?'AN INVITATION':now.label;
    if(phaseName!==phase){phase=phaseName;caption.textContent=phaseName;onPhase(now);}
    instruction.replaceChildren(document.createTextNode(elapsed<OPENING_DURATION&&progress<.002?'Scroll to come closer':now.hint));
    document.body.classList.toggle('spatial-awake',elapsed>8.7||progress>.012);
    document.body.classList.toggle('spatial-away',progress>.018);
    document.body.classList.toggle('spatial-active',window.scrollY<section.offsetTop+end);
    document.body.classList.toggle('spatial-commons',window.scrollY>=section.offsetTop+end);
    document.body.classList.toggle('spatial-dark',progress>.706&&progress<.944&&!(progress>.831&&progress<.853));
    detail.hidden=!lookState.enabled;
    const detailKeys={systems:'workflows',learning:'quantum',craft:'tailoring',patterns:'data',meaning:'reading'};
    if(lookState.enabled){detail.dataset.exhibit=detailKeys[lookState.room];detail.setAttribute('aria-label',`Open notes from ${now.label.replace(/^\d+ \/ /,'')}`);}
    canvas.dataset.phase=phaseName;canvas.dataset.progress=progress.toFixed(4);
    renderer.render(scene,camera);
    const moving=Math.abs(progress-targetProgress)>.000015||Math.abs(softPointer.x-pointer.x)>.0005||Math.abs(softPointer.y-pointer.y)>.0005;
    if(active&&(elapsed<OPENING_DURATION||moving||lookState.moving||lookState.settling||birdMoving||(lookState.enabled&&time<hintUntil)))requestFrame();
  }
  function pointerMove(event){if(event.pointerType==='touch')return;discoveries.move(event,lookState.enabled,freeLook.isDragging());if(progress<.103&&!reduced)pointer={x:(event.clientX/window.innerWidth-.5)*2,y:(.5-event.clientY/window.innerHeight)*2};requestFrame();}
  function pointerLeave(){pointer={x:0,y:0};discoveries.leave();requestFrame();}
  function replay(){window.scrollTo({top:section.offsetTop,behavior:'instant'});progress=0;targetProgress=0;startTime=performance.now();shadowProgress=-1;freeLook.reset();lookHintSeen=false;later.window.seen=false;later.window.started=null;requestFrame();}
  function mediaChange(){reduced=reducedQuery.matches;freeLook.reset();requestFrame();}
  function inspectKey(e){if(e.key==='Enter'&&lookState.enabled){e.preventDefault();discoveries.openFocused();}}
  function visibility(){if(!document.hidden){lastFrame=0;requestFrame();}}
  function contextLost(event){event.preventDefault();destroyed=true;cancelAnimationFrame(raf);raf=0;document.documentElement.classList.remove('spatial-ready');document.body.classList.remove('spatial-active','spatial-awake','spatial-away','spatial-commons','spatial-dark');section.hidden=true;onReady();}
  canvas.addEventListener('webglcontextlost',contextLost);
  canvas.addEventListener('keydown',inspectKey);
  window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',refresh,{passive:true});canvas.addEventListener('pointermove',pointerMove,{passive:true});canvas.addEventListener('pointerleave',pointerLeave);document.addEventListener('visibilitychange',visibility);reducedQuery.addEventListener('change',mediaChange);
  document.getElementById('spatial-replay').addEventListener('click',replay);
  section.hidden=false;document.documentElement.classList.add('spatial-ready');document.body.classList.add('spatial-active');refresh();onReady();
  return {
    isActive:()=>!section.hidden&&window.scrollY<section.offsetTop+end,
    phase:()=>phaseAt(progress),
    scrollTo(id){if(destroyed||section.hidden||!(id in ROOM_PROGRESS))return false;const p=ROOM_PROGRESS[id];window.scrollTo({top:section.offsetTop+p*end,behavior:reduced?'instant':'smooth'});return true;},
    render:requestFrame,
    pause(value){paused=value;if(paused)freeLook.reset();if(!paused)requestFrame();},
    destroy(){destroyed=true;cancelAnimationFrame(raf);freeLook.destroy();window.removeEventListener('scroll',scroll);window.removeEventListener('resize',refresh);canvas.removeEventListener('pointermove',pointerMove);canvas.removeEventListener('pointerleave',pointerLeave);canvas.removeEventListener('keydown',inspectKey);document.removeEventListener('visibilitychange',visibility);reducedQuery.removeEventListener('change',mediaChange);renderer.dispose();},
  };
}
