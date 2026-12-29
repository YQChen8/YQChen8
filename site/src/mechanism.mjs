import {Vector3} from 'three';

// A tabletop kinematic illustration. One scene unit represents 10 centimetres.
// Coordinates are y-up. The front of the cabinet faces positive z.
export const hinge = new Vector3(.12, .97, .008);
export const gripLocal = new Vector3(1.415, 0, .212);
export const shoulder = new Vector3(-1.57,.868,1.18);
export const maxAngle = 70;
export const travel = 1.10;
export const arm = [1.98,1.78];
export const toWrist = .575;
const up = new Vector3(0,1,0);
const forward = new Vector3(0,0,1);

export function handleAt(kind, ratio) {
  const u = Math.min(1,Math.max(0,ratio));
  const yaw = kind === 'door' ? -maxAngle*Math.PI/180*u : 0;
  const pivot = hinge.clone();
  if(kind === 'drawer') pivot.z += u*travel;
  const normal = forward.clone().applyAxisAngle(up,yaw);
  const contact = gripLocal.clone().applyAxisAngle(up,yaw).add(pivot);
  const wrist = contact.clone().addScaledVector(normal,toWrist);
  return {yaw,pivot,normal,contact,wrist};
}

// Intersect two link-length spheres in the vertical plane of the wrist.
// The higher solution keeps the elbow above the work surface.
export function poseAt(kind, ratio) {
  const target = handleAt(kind,ratio);
  const delta = target.wrist.clone().sub(shoulder);
  const distance = delta.length();
  const [a,b] = arm;
  if(distance> a+b || distance<=Math.abs(a-b)) throw Error('Handle beyond reach');
  const axis = delta.normalize();
  const rise = up.clone().addScaledVector(axis,-axis.y).normalize();
  const x = (a*a-b*b+distance*distance)/(2*distance);
  const h = Math.sqrt(Math.max(0,a*a-x*x));
  const elbow = shoulder.clone().addScaledVector(axis,x).addScaledVector(rise,h);
  const baseYaw = -Math.atan2(axis.z,axis.x);
  return {...target,elbow,baseYaw};
}
