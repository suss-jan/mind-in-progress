export const INNER = { origin: [9.25, 3.35, -3.2], scale: .15 };
export const clamp01 = n => Math.max(0, Math.min(1, n));
export const smooth = (a,b,n) => { const t=clamp01((n-a)/(b-a)); return t*t*(3-2*t); };
export const mix = (a,b,t) => a+(b-a)*t;
export const inside = v => v.map((n,i)=>INNER.origin[i]+n*INNER.scale);
const point = (p, position, target, interior=false, fov=45) => ({p,position:interior?inside(position):position,target:interior?inside(target):target,fov});
export const EARLY_END=.48;
const earlyPath = [
  point(0, [15.5,6.3,14], [8.6,4.1,-5.6]),
  point(.055, [12.7,5.4,8.2], [9.1,4.1,-3.6]),
  point(.13, [9.9,4.3,-.2], [9.25,3.83,-3.7]),
  point(.215, [9.28,3.78,-2.72], [9.25,3.77,-4.2], false,52),
  point(.29, [0,2.8,-1.2], [0,3.1,-9],true,64),
  point(.365, [-1,3.15,-3.5], [0,3.3,-10.5],true,65),
  point(.39, [-.8,3.15,-4.15], [.1,3.8,-11.3],true,64),
  point(.46, [-.8,3.15,-4.15], [.1,3.8,-11.3],true,64),
  point(.555, [1.7,2.8,-8.2], [3.8,2.6,-13.1],true,62),
  point(.585, [4.4,2.5,-10.9], [4.4,2.5,-17],true,62),
  point(.615, [4.4,2.4,-13.6], [4.4,2.5,-18.3],true,62),
  point(.65, [4.4,2.65,-18.4], [2.9,4.8,-23.6],true,64),
  point(.69, [2.3,4.8,-22.6], [.5,7.9,-30.5],true,62),
  point(.73, [0,6.9,-25.7], [0,8.5,-34.5],true,59),
  point(.81, [0,7.9,-28.5], [0,9.0,-35.3],true,61),
  point(.865, [0,7.9,-28.5], [0,9.0,-35.3],true,61),
  point(.907, [1.5,7.8,-31.0], [0,8.9,-33],true,66),
  point(.96, [4.8,7.9,-33.6], [.5,8.8,-32.2],true,67),
  point(1, [5,8.2,-35.9], [1.8,8.8,-32.5],true,68),
];
export const CAMERA_PATH=[
  ...earlyPath.map(k=>({...k,p:k.p*EARLY_END})),
  point(.491,[5.2,8.3,-37.8],[5.2,9.3,-32],true,65),
  point(.51,[5.2,8.8,-34.2],[5.2,11,-27],true,64),
  point(.535,[5.2,10.45,-28.4],[5.1,13.5,-21],true,64),
  point(.554,[5.1,12,-24.3],[4.4,14.8,-17],true,64),
  point(.58,[4.4,14.8,-17.5],[.5,14.5,-8],true,63),
  point(.603,[1.4,15,-12.8],[-.5,15.1,-5.5],true,64),
  point(.625,[1.4,15,-12.8],[-.5,15.1,-5.5],true,64),
  point(.634,[-2.9,14.9,-6.7],[-2.4,13.5,-9],true,64),
  point(.65,[-4.4,14.8,-13.5],[-4.4,16,-21],true,65),
  point(.665,[-4.4,14.8,-18.2],[-4.4,17.8,-26.5],true,65),
  point(.695,[-4.4,17.2,-24.1],[-2.2,18.5,-31],true,66),
  point(.71,[-4.4,17.9,-26.3],[0,18.5,-32],true,65),
  point(.743,[-1,18.2,-29.2],[-.5,19.1,-37],true,66),
  point(.772,[-1,18.2,-29.2],[-.5,19.1,-37],true,66),
  point(.787,[1.7,18.4,-33.1],[0,18.7,-37],true,66),
  point(.802,[5,18.2,-38.1],[5,20.2,-33],true,65),
  point(.825,[5.2,20,-34],[5.2,23,-29],true,65),
  point(.838,[4.3,22.25,-31.8],[11.8,22.6,-31.5],true,68),
  point(.848,[4.3,22.25,-31.8],[11.8,22.6,-31.5],true,68),
  point(.86,[5,23.8,-28.5],[4.4,26.7,-23],true,65),
  point(.875,[4.4,26.6,-24.9],[0,26.6,-15],true,62),
  point(.896,[1.3,26.65,-18],[-2.8,26.3,-13.6],true,62),
  point(.922,[1.3,26.65,-18],[-2.8,26.3,-13.6],true,62),
  point(.925,[0,26.4,-10.5],[0,26.6,-3],true,61),
  point(.943,[0,26.3,-3.3],[.8,26.5,3],true,59),
  point(.957,[3.5,26.3,1.3],[0,25.7,-1],true,60),
  point(.978,[11.7,9.5,4],[9,5.4,-5.8],false,52),
  point(1,[15.5,7.4,17.5],[8.5,4.2,-5.8],false,46),
];
// Interpolate in shared world coordinates. Native scroll remains the sole progress source.
export function cameraPose(progress){
  const p=clamp01(progress);let index=0;
  while(index<CAMERA_PATH.length-2&&p>CAMERA_PATH[index+1].p)index++;
  const a=CAMERA_PATH[index],b=CAMERA_PATH[index+1];
  const t=smooth(a.p,b.p,p);
  return {position:a.position.map((n,i)=>mix(n,b.position[i],t)),target:a.target.map((n,i)=>mix(n,b.target[i],t)),fov:mix(a.fov,b.fov,t)};
}
export function openingPose(elapsed,progress=0,reduced=false){
  // The fragments start on the floor, align while lifting, then settle as one object.
  const align=reduced?1:smooth(.85,3.9,elapsed),assembly=reduced?1:smooth(1.1,4.8,elapsed);
  const rise=reduced?1:smooth(2,6.5,elapsed);
  const emoji=reduced?1:smooth(7.35,8.4,elapsed);
  const reveal=reduced?smooth(0,.018,progress):Math.max(smooth(9.2,12,elapsed),smooth(0,.017,progress));
  return {align,assembly,rise,emoji,reveal};
}
export function phaseAt(p){
  const q=p/EARLY_END;
  if(q<.105)return {id:'invitation',label:'THE OUTER WORLD',hint:'There is something inside.',number:'00'};
  if(q<.29)return {id:'systems',label:'CROSSING THE THRESHOLD',hint:'Come a little closer.',number:'01'};
  if(q<.59)return {id:'systems',label:'01 / SYSTEMS LAB',hint:q<.38?'A thought begins.':q<.49?'Reason. Remember. Connect.':q<.555?'A next step takes shape.':'A human still has a say.',number:'01'};
  if(q<.73)return {id:'systems',label:'BETWEEN THOUGHTS',hint:'',number:'01'};
  if(p<.493)return {id:'learning',label:'02 / LEARNING STUDIO',hint:q<.82?'An old way of holding knowledge.':q<.955?'What if the ideas could leave the page?':'The slide becomes the room.',number:'02'};
  if(p<.576)return {id:'learning',label:'FROM KNOWING TO MAKING',hint:'An idea finds a material.',number:'02'};
  if(p<.659)return {id:'craft',label:'03 / CRAFT ATELIER',hint:'Progress can carry something forward.',number:'03'};
  if(p<.708)return {id:'craft',label:'LINES BECOME MEASUREMENTS',hint:'Look for the relationships.',number:'03'};
  if(p<.803)return {id:'patterns',label:'04 / PATTERN OBSERVATORY',hint:'',number:'04'};
  if(p<.872)return {id:'patterns',label:'',hint:'',number:'04'};
  if(p<.947)return {id:'meaning',label:'05 / LIBRARY OF MEANING',hint:'',number:'05'};
  return {id:'commons',label:'ONE MIND. MANY WAYS IN.',hint:'What shall we talk about?',number:'05'};
}
export const ROOM_PROGRESS={invitation:0,beliefs:.029,systems:.2,learning:.414,craft:.607,patterns:.75,meaning:.90};
export const OPENING_DURATION=12.1;
export function workflowProgress(q){
  const keys=[[.325,0],[.365,.125],[.405,.25],[.457,.5],[.517,.75],[.54,.85],[.567,.85],[.586,.955],[.59,1]];
  if(q<=keys[0][0])return 0;if(q>=.59)return 1;
  const i=keys.findIndex((k,index)=>index<keys.length-1&&q<=keys[index+1][0]);
  return mix(keys[i][1],keys[i+1][1],smooth(keys[i][0],keys[i+1][0],q));
}
const TOKEN_ROUTE=[
 [.805*EARLY_END,[-2.6,8.77,-34.29]], [.43,[-2.6,9,-32.2]], [.46,[2.8,9.2,-32.8]],
 [.49,[5.2,8.4,-37.5]],[.52,[5.2,11,-28.5]],[.57,[4.4,14.8,-17.5]],
 [.607,[-1,14,-8.5]],[.648,[-4.4,14.7,-14]],[.69,[-4.4,17,-24]],
 [.735,[-1,18.7,-30]],[.799,[4.8,18.7,-37.5]],[.828,[5.2,21,-32]],
 [.838,[6.5,21.1,-31.5]]
];
export function tokenPosition(p){
 const q=Math.min(TOKEN_ROUTE.at(-1)[0],Math.max(TOKEN_ROUTE[0][0],p));let i=0;
 while(i<TOKEN_ROUTE.length-2&&q>TOKEN_ROUTE[i+1][0])i++;
 const a=TOKEN_ROUTE[i],b=TOKEN_ROUTE[i+1],t=smooth(a[0],b[0],q);
 return a[1].map((v,index)=>mix(v,b[1][index],t));
}
