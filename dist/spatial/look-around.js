import {smooth,mix} from './timeline.js';

// Resting zones belong to the route. Drag changes orientation only; scroll owns travel.
export const LOOK_ROOMS=[
  {id:'systems',start:.177,rest:.188,leave:.222,end:.239,yaw:24,pitch:9},
  {id:'learning',start:.385,rest:.397,leave:.435,end:.447,yaw:28,pitch:11},
  {id:'craft',start:.593,rest:.603,leave:.625,end:.643,yaw:30,pitch:12},
  {id:'patterns',start:.728,rest:.743,leave:.774,end:.795,yaw:34,pitch:12},
  {id:'meaning',start:.883,rest:.896,leave:.928,end:.944,yaw:36,pitch:14},
];
export const lookRoomAt=p=>LOOK_ROOMS.find(r=>p>=r.start&&p<=r.end);
const bound=(value,limit)=>Math.max(-limit,Math.min(limit,value));

export function createLookAround(canvas,{requestFrame=()=>{},onTap=()=>{}}={}){
  let room=null,enabled=false,reduced=false,gesture=null,lastScroll=-Infinity;
  let desired={yaw:0,pitch:0},view={yaw:0,pitch:0};
  const limit=()=>({yaw:(room?.yaw||0)*Math.PI/180,pitch:(room?.pitch||0)*Math.PI/180});
  const reset=()=>{desired={yaw:0,pitch:0};};
  function release(){
    const previous=gesture;gesture=null;
    if(previous&&canvas.hasPointerCapture?.(previous.id))canvas.releasePointerCapture(previous.id);
    canvas.classList.remove('is-looking');
  }
  function scroll(time){lastScroll=time;enabled=false;reset();release();requestFrame();}
  function update({progress,targetProgress,time,dt,reducedMotion=false,active=true}){
    reduced=reducedMotion;
    const next=active?lookRoomAt(progress):null;
    if(next?.id!==room?.id){reset();release();}
    room=next;
    const envelope=room?smooth(room.start,room.rest,progress)*(1-smooth(room.leave,room.end,progress)):0;
    enabled=!!room&&envelope>.6&&time-lastScroll>220&&Math.abs(progress-targetProgress)<.00012;
    if(!enabled)reset();
    const damping=reduced?1:1-Math.exp(-dt*(gesture?.dragging?12:7));
    view.yaw=mix(view.yaw,desired.yaw*envelope,damping);
    view.pitch=mix(view.pitch,desired.pitch*envelope,damping);
    if(Math.abs(view.yaw-desired.yaw*envelope)<.00005)view.yaw=desired.yaw*envelope;
    if(Math.abs(view.pitch-desired.pitch*envelope)<.00005)view.pitch=desired.pitch*envelope;
    canvas.classList.toggle('can-look',enabled);
    const moving=Math.abs(view.yaw-desired.yaw*envelope)>.00005||Math.abs(view.pitch-desired.pitch*envelope)>.00005;
    return {...view,enabled,room:room?.id,moving,settling:!!room&&!enabled&&time-lastScroll<240};
  }
  function down(e){
    if(!enabled||!e.isPrimary||e.button>0)return;
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,touch:e.pointerType==='touch',dragging:false,blocked:false,start:{...desired}};
  }
  function move(e){
    if(!gesture||e.pointerId!==gesture.id||!enabled||gesture.blocked)return;
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
    if(!gesture.dragging){
      if(Math.hypot(dx,dy)<(gesture.touch?10:5))return;
      // A vertical gesture belongs to the browser for its full duration.
      if(gesture.touch&&Math.abs(dx)<Math.abs(dy)*1.35){gesture.blocked=true;return;}
      gesture.dragging=true;canvas.setPointerCapture?.(e.pointerId);canvas.classList.add('is-looking');
      if(!gesture.touch)canvas.focus({preventScroll:true});
    }
    const range=limit(),rect=canvas.getBoundingClientRect();
    const sensitivity=gesture.touch?.95:.65;
    desired.yaw=bound(gesture.start.yaw-dx/rect.width*sensitivity,range.yaw);
    desired.pitch=bound(gesture.start.pitch-dy/rect.height*.38,range.pitch);
    requestFrame();
  }
  function up(e){
    if(!gesture||e.pointerId!==gesture.id)return;
    const tap=!gesture.dragging&&!gesture.blocked;
    release();if(tap)onTap(e);requestFrame();
  }
  function key(e){
    if(e.key==='Escape'){reset();release();requestFrame();return;}
    if(!enabled)return;
    const range=limit(),step=3*Math.PI/180;
    if(e.key==='ArrowLeft')desired.yaw=bound(desired.yaw+step,range.yaw);
    else if(e.key==='ArrowRight')desired.yaw=bound(desired.yaw-step,range.yaw);
    else if(e.shiftKey&&e.key==='ArrowUp')desired.pitch=bound(desired.pitch+step,range.pitch);
    else if(e.shiftKey&&e.key==='ArrowDown')desired.pitch=bound(desired.pitch-step,range.pitch);
    else return;
    e.preventDefault();requestFrame();
  }
  const cancel=()=>{release();requestFrame();};
  const blur=()=>{reset();release();requestFrame();};
  const listeners=[['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',cancel],['lostpointercapture',cancel],['keydown',key],['blur',blur]];
  listeners.forEach(([type,fn])=>canvas.addEventListener(type,fn));
  return {update,scroll,reset:blur,isDragging:()=>!!gesture?.dragging,isEnabled:()=>enabled,destroy(){listeners.forEach(([type,fn])=>canvas.removeEventListener(type,fn));release();}};
}
