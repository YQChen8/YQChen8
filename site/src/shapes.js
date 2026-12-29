// Small modelling primitives. Units are shared by the model and orbit camera.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const V = (x, y, z) => new T.Vector3(x,y,z);
export const TAU = 2*Math.PI;
export const paint = (color, roughness=.72, metalness=.02) =>
  new T.MeshStandardMaterial({ color, roughness, metalness });
export const ink = color => new T.MeshBasicMaterial({color});

export function group(parent, x=0, y=0, z=0) {
  const o = new T.Group();
  o.position.set(x,y,z);
  parent.add(o);
  return o;
}

function add(root, geom, material, x=0, y=0, z=0) {
  const o = new T.Mesh(geom,material);
  o.position.set(x,y,z);
  root.add(o);
  return o;
}

export function oval(root, mat, x,y,z, width,height,depth, n=20) {
  const o = add(root,new T.SphereGeometry(1,n,Math.max(9,n*2/3|0)),mat,x,y,z);
  o.scale.set(width,height,depth);
  return o;
}

export function box(root, mat, x,y,z, w,h,d,r=0) {
  return add(root,r ? new RoundedBoxGeometry(w,h,d,2,r) : new T.BoxGeometry(w,h,d),mat,x,y,z);
}

export function cylinder(root, mat, x,y,z, r,h, bottom=r, segments=36) {
  return add(root,new T.CylinderGeometry(r,bottom,h,segments),mat,x,y,z);
}

export function line(root, mat, controls, r=.008, steps=16, round=false) {
  const curve=new T.CatmullRomCurve3(controls.map(p=>V(...p)));
  const o=add(root,new T.TubeGeometry(curve,steps,r,7,false),mat);
  if (round) for (const p of [controls[0],controls.at(-1)]) oval(root,mat,...p,r,r,r,10);
  return o;
}

// A sequence of horizontal, softly squared elliptical sections, bottom to top.
// Each row is [height, x radius, depth radius, center z, center x].
export function loft(root, mat, rows, power=1, steps=40) {
  const pos=[], ids=[];
  const pow = a=>Math.sign(a)*Math.pow(Math.abs(a),power);
  rows.forEach(([y,rx,rz,z=0,x=0],j)=>{
    for (let i=0;i<steps;i++) {
      const a=TAU*i/steps;
      pos.push(x+rx*pow(Math.sin(a)),y,z+rz*pow(Math.cos(a)));
      if(!j)continue;
      const a0=(j-1)*steps+i,a1=(j-1)*steps+(i+1)%steps;
      ids.push(a0,a1,a0+steps,a0+steps,a1,a1+steps);
    }
  });
  return surface(root,mat,pos,ids);
}

function surface(root, mat, vertices, indices) {
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return add(root,g,mat);
}

export function softSpot(root, x,y,z,w,d,opacity=.22, color='#1C2E32') {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);
  for(const [t,a] of [[0,1],[.19,.84],[.5,.39],[.85,.06],[1,0]]) {
    grad.addColorStop(t,'rgba(255,255,255,'+a+')');
  }
  ctx.fillStyle=grad;
  ctx.fillRect(0,0,128,128);
  const map=new T.CanvasTexture(canvas);
  const material=new T.MeshBasicMaterial({color,map,opacity,transparent:true,depthWrite:false});
  const o=add(root,new T.PlaneGeometry(w,d),material,x,y,z);
  o.rotation.x=-Math.PI/2;
  return o;
}

export function random(seed) {
  return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
}

// Combine static parts by material to keep the orbit smooth on mobile GPUs.
export function batch(root) {
  const batches=new Map(),parts=[];
  root.updateWorldMatrix(true,true);
  const inv=root.matrixWorld.clone().invert();
  root.traverse(o=>{
    if(!o.isMesh || o.material.transparent)return;
    const key=o.material;
    if(!batches.has(key))batches.set(key,[]);
    const g=o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.deleteAttribute('uv');
    g.clearGroups();
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
    batches.get(key).push(g);
    parts.push(o);
  });
  for(const o of parts){o.removeFromParent();o.geometry.dispose()}
  for(const [mat,geometries] of batches){
    add(root,mergeGeometries(geometries,false),mat);
    geometries.forEach(g=>g.dispose());
  }
}
