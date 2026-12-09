import * as THREE from '../vendor/three.module.js';

// Reuse existing exhibits. A shared ray checks foreground occlusion before any response.
export function createDiscoveries({scene,camera,canvas,systems,learning,later,onOpen}){
  const entries=[
    [systems.reason,'workflows'],[systems.groups[2],'memory'],
    [learning.concept,'quantum'],[learning.chart,'accounting'],
    [later.craft.paper,'tailoring'],[later.patterns.field,'data'],
    [later.library.note,'reading'],[later.library.desk,'questions'],
  ];
  const objects=[];
  for(const [root,key] of entries){
    root.userData.exhibit=key;
    root.traverse(o=>{
      if(!o.isMesh&&!o.isLine)return;
      o.material=o.material.clone();o.userData.restColor=o.material.color.clone();objects.push(o);
    });
  }
  const solids=[];scene.traverse(o=>{if(o.isMesh||o.isLine)solids.push(o);});
  const ray=new THREE.Raycaster();ray.params.Line.threshold=.013;
  let hover=null,focus=null;
  function rootFor(object){while(object){if(object.userData.exhibit)return object;object=object.parent;}return null;}
  function pick(point){
    scene.updateMatrixWorld(true);ray.setFromCamera(point,camera);
    for(const hit of ray.intersectObjects(solids,false)){
      let visible=hit.object;while(visible&&visible.visible)visible=visible.parent;if(visible)continue;
      if(hit.object.material.opacity<.12)continue;
      const root=rootFor(hit.object);if(root)return root;
      if(!hit.object.userData.texture)return null;
    }
    return null;
  }
  const pointFor=e=>{const r=canvas.getBoundingClientRect();return new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);};
  function move(e,enabled,dragging){hover=enabled&&!dragging&&e.pointerType!=='touch'?pick(pointFor(e)):null;canvas.classList.toggle('over-exhibit',!!hover);}
  function update(enabled){
    focus=enabled?pick(new THREE.Vector2(0,0)):null;
    if(!enabled){hover=null;canvas.classList.remove('over-exhibit');}
    for(const o of objects){const root=rootFor(o),response=root&&(root===hover||root===focus);o.material.color.copy(o.userData.restColor);if(response)o.material.color.lerp(new THREE.Color(0xffffff),root===hover?.09:.035);}
  }
  return {move,update,leave(){hover=null;canvas.classList.remove('over-exhibit');},tap(e){const root=pick(pointFor(e));if(root)onOpen?.(root.userData.exhibit,canvas);},openFocused(){if(focus)onOpen?.(focus.userData.exhibit,canvas);}};
}
