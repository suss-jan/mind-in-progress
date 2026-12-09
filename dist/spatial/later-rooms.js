import * as THREE from '../vendor/three.module.js';
import {V,MATERIALS as M,material,mesh,box,label,tube,roomFrame,passage} from './primitives.js';
import {smooth,mix} from './timeline.js';
import {buildQuietWindow,makeSectionWindow} from './window.js';

export const LEARNING_STAIR=[[5.2,5.4,-38.8],[5.2,6.1,-34],[5.2,7.8,-28.3],[5.1,9.4,-23.8],[4.4,12,-18]];
export const MEASUREMENT_BRIDGE=[[-4.4,12,-18],[-4.4,12.55,-20.5],[-4.4,14,-23.5],[-4.4,15,-25.65]];
export const LIBRARY_STAIR=[[5.2,15.25,-39.2],[5.2,17.3,-34.5],[5.2,20.5,-29.3],[4.4,24,-25.65]];

export function buildLearningStair(interior){
  const stair=passage(interior,LEARNING_STAIR,{name:'Learning to Craft / material stair',width:2.5,style:'rail',mat:M.steel,startEnclosure:.08});
  // The escaping concept line gradually becomes a thread along this open stair.
  tube(interior,LEARNING_STAIR.map(([x,y,z])=>[x-1.13,y+1.25,z]),.022,M.thread);
  return stair;
}

function craft(interior){
  const room=roomFrame(interior,{name:'Craft Atelier',center:[0,12,0],width:14,height:7.6,depth:18,frontDoor:0,backOpenings:[{x:-4.4,width:3.3,height:4.5},{x:4.4,width:3.1,height:4.5}],wallMaterial:M.craftWall,floorMaterial:M.wood});
  label(room,'CRAFT ATELIER',4,.55,[0,5.5,-.15],{sans:true,color:'#716960',rotation:[0,Math.PI,0]});
  const belief=label(room,['Progress does not','have to erase','what came before.'],6.2,2.3,[-1.8,4.4,-.15],{fontSize:175,color:'#534b44',rotation:[0,Math.PI,0]});
  // A long worktable, one paper pattern, and one quiet information layer.
  box(room,[5.7,.18,3.7],[-.9,1.35,-8.6],M.wood);
  for(const x of [-3.4,1.6])for(const z of [-10.1,-7.1])box(room,[.13,1.3,.13],[x,.65,z],M.steel);
  const paper=new THREE.Group();room.add(paper);paper.position.set(-1,1.455,-8.5);paper.rotation.x=-Math.PI/2;
  const outline=new THREE.Shape();outline.moveTo(-1.8,-1.35);outline.lineTo(.78,-1.25);outline.lineTo(1.55,.82);outline.lineTo(.65,1.45);outline.lineTo(-.08,1.15);outline.lineTo(-1.15,1.45);outline.lineTo(-1.5,.65);outline.closePath();
  mesh(new THREE.ExtrudeGeometry(outline,{depth:.017,bevelEnabled:false}),M.paper,paper);
  const points=[[-1.8,-1.35,.03],[.78,-1.25,.03],[1.55,.82,.03],[.65,1.45,.03],[-.08,1.15,.03],[-1.15,1.45,.03],[-1.5,.65,.03],[-1.8,-1.35,.03]];
  tube(paper,points,.012,M.pencil);
  const digital=new THREE.Group();paper.add(digital);digital.position.z=.02;
  const patternLine=tube(digital,[[-1.8,-1.35,0],[-.65,.25,0],[.65,1.45,0],[1.55,.82,0],[.78,-1.25,0],[-.65,.25,0]],.011,M.thread);
  const count=patternLine.mesh.geometry.index.count;patternLine.mesh.geometry.setDrawRange(0,0);
  const markers=[];for(const p of [[-1.8,-1.35,0],[-.65,.25,0],[.65,1.45,0],[1.55,.82,0]]){const node=mesh(new THREE.SphereGeometry(.05,12,8),M.thread,digital,p);markers.push(node);}
  label(room,'Experiment growing here.',3.5,.38,[-.9,1.48,-6.9],{sans:true,color:'#76685b',rotation:[-Math.PI/2,0,0]});
  // Fabric suspended at the side; fine actual folds catch the gallery light.
  const clothGeometry=new THREE.PlaneGeometry(3.2,4.8,24,8),positions=clothGeometry.attributes.position;
  for(let i=0;i<positions.count;i++)positions.setZ(i,Math.sin(positions.getX(i)*9)*.11);clothGeometry.computeVertexNormals();
  const cloth=mesh(clothGeometry,M.cloth,room,[-6.2,3.35,-6]);cloth.rotation.y=Math.PI/2;
  box(room,[.07,.07,4.1],[-6.2,5.82,-6],M.steel);
  return {room,digital,patternLine,count,markers,paper,belief};
}

function patterns(interior){
  const room=roomFrame(interior,{name:'Pattern Observatory',center:[0,15,-25.65],width:16,height:8,depth:17,frontOpenings:[{x:-4.4,width:3.4,height:5.2},{x:4.4,width:3.4,height:8}],backDoor:0,wallMaterial:M.obsidian,floorMaterial:M.obsidian,ceilingWidth:11,ceilingX:-2.5});
  label(room,'PATTERN OBSERVATORY',7,.55,[-.7,6.75,-16.82],{sans:true,color:'#afb9c5',fontSize:115});
  const belief=label(room,['Patterns become visible','inside complexity.'],8.5,1.55,[-.7,5.2,-16.8],{color:'#dee3e6',fontSize:175});
  const field=new THREE.Group();room.add(field);field.position.set(-.5,3.3,-8.4);
  const traces=[];
  for(let row=0;row<13;row++){
    const pts=[];for(let i=0;i<42;i++){const x=i/41*9-4.5;pts.push(V(x,Math.sin(i*1.67+row*2.4)*.67+Math.cos(i*.38+row)*.35,(row-6)*.43));}
    const geo=new THREE.BufferGeometry().setFromPoints(pts);
    const mat=new THREE.LineBasicMaterial({color:row===6?0xc8d3db:0x748999,transparent:true,opacity:row===6?.9:.47});
    const line=new THREE.Line(geo,mat);field.add(line);traces.push({line,row,noise:pts.map(p=>p.y)});
  }
  label(room,'Still figuring this out.',4.5,.45,[-1.2,.028,-12.6],{italic:true,color:'#9ba5ad',rotation:[-Math.PI/2,0,0]});
  // A low continuous observation rail supplies foreground depth without a dashboard.
  tube(room,[[-6.6,.85,-3],[-6.6,.85,-9],[-4.8,.85,-14.8],[1.2,.85,-14.8]],.035,M.steel);
  return {room,field,traces,belief};
}

function library(interior){
  const room=roomFrame(interior,{name:'Library of Meaning',center:[0,24,-3],width:14,height:6,depth:22.65,frontDoor:4,backDoor:3.4,backDoorX:4.4,wallMaterial:M.libraryWall,floorMaterial:M.libraryFloor});
  label(room,'LIBRARY OF MEANING',5.5,.5,[-6.83,4.5,-12],{sans:true,color:'#aaa198',rotation:[0,Math.PI/2,0]});
  // Shelves are quiet blockouts. Curated passages will be added later.
  for(const side of [-1,1]){
    for(let tier=0;tier<4;tier++){
      const y=.7+tier*1.08;box(room,[.83,.075,12],[side*6.35,y,-10],M.shelf);
      for(let i=0;i<13;i++){
        if((i+tier)%5===0)continue;
        const z=-15.5+i*.85,h=.44+((i*7+tier*3)%5)*.07;
        const book=box(room,[.51,h,.15+(i%3)*.045],[side*6.35,y+h/2+.04,z],(i+tier)%3===0?M.paper:M.book);
        book.rotation.x=((i%4)-1.5)*.04;
      }
    }
  }
  const desk=box(room,[4.1,.16,2.1],[-2.6,1.1,-11],M.shelf);
  box(room,[.3,1.1,1.5],[-4, .5,-11],M.shelf);box(room,[.3,1.1,1.5],[-1.2,.5,-11],M.shelf);
  const note=label(room,['Notes coming later.','','What have you been','thinking about?'],3.55,1.7,[-2.6,2.05,-10.95],{fontSize:130,color:'#58514b',background:'#e1ded6',rotation:[.55,Math.PI,0]});
  // One resting page replaces the floating pages. Freedom supplies the interaction here.
  const page=box(room,[.82,.018,1.14],[-3.7,1.2,-11],M.paper);page.rotation.y=.15;
  // A single doorway frames daylight from the gallery at the end of the route.
  label(room,'Still figuring this out.',4,.5,[-6.83,3.6,-11],{italic:true,color:'#bdb3a6',rotation:[0,Math.PI/2,0]});
  return {room,note,desk,belief:note};
}

export function buildLaterRooms(interior){
  M.craftWall=material(0xd9d5cc,.98);M.wood=material(0xa18d76,.89);M.paper=material(0xe9e5db,.95);M.pencil=material(0x5d5b59,.9);M.thread=material(0x9e7161,.7);
  M.cloth=material(0x76706a,1);M.cloth.side=THREE.DoubleSide;
  M.obsidian=makeSectionWindow(material(0x202933,.96));M.silver=new THREE.MeshBasicMaterial({color:0xd8e0e5});
  M.libraryWall=material(0x534c48,.96);M.libraryFloor=material(0x625a51,.9);M.shelf=material(0x6b5d50,.89);M.book=material(0x9f9586,.92);
  const craftRoom=craft(interior),patternRoom=patterns(interior),libraryRoom=library(interior);
  const bridge=passage(interior,MEASUREMENT_BRIDGE,{name:'Craft to Patterns / measurement bridge',width:3.2,height:4.5,style:'ribs',mat:M.steel,segments:18});
  for(let i=0;i<16;i++){const t=i/15,p=bridge.curve.getPoint(t);box(interior,[i%4===0?.8:.38,.015,.035],[p.x-.9,p.y+.035,p.z],M.pencil);}
  tube(interior,MEASUREMENT_BRIDGE.map(([x,y,z])=>[x+.9,y+1.4,z]),.016,M.thread);
  const stair=passage(interior,LIBRARY_STAIR,{name:'Patterns to Library / reading stair',width:2.5,height:4.4,style:'ribs',mat:M.libraryWall,openRange:[.36,.89],segments:24});
  const window=buildQuietWindow(interior);
  for(const room of [craftRoom.room,patternRoom.room,libraryRoom.room])room.traverse(o=>{if(o.isMesh&&o.geometry.type==='BoxGeometry')o.castShadow=false;});
  return {craft:craftRoom,patterns:patternRoom,library:libraryRoom,bridge,stair,window};
}

export function animateLaterRooms(later,p){
  const digitize=smooth(.585,.641,p);
  later.craft.digital.position.z=.02+digitize*.8;
  later.craft.patternLine.mesh.geometry.setDrawRange(0,Math.floor(later.craft.count*digitize/3)*3);
  later.craft.markers.forEach(m=>m.scale.setScalar(Math.max(.001,digitize)));
  const structure=smooth(.712,.785,p);
  for(const {line,row,noise} of later.patterns.traces){
    const a=line.geometry.attributes.position;
    for(let i=0;i<a.count;i++){const coherent=Math.sin(i/41*Math.PI*2.25+row*.12)*(.28+row*.04);a.setY(i,mix(noise[i],coherent,structure));}
    a.needsUpdate=true;
  }
}
