// Overlay two illustrative ranges on the miniature. Every coordinate below
// belongs to the drawing. The route comes from the GLB's animated base.
import * as T from 'three';
import {V} from './shapes.js';
export function sensing(root,robot,travel){
  const head=robot.getObjectByName('Visor');
  const guide=new T.BufferGeometry();
  const pts=[];
  for(let i=0;i<travel.values.length;i+=3){
    const x=travel.values[i],z=travel.values[i+2];
    if(!pts.length||Math.hypot(x-pts[pts.length-1].x,z-pts[pts.length-1].z)>.021)pts.push(V(x,.025,z));
  }
  const route=new T.CatmullRomCurve3(pts);
  const ptsOnRoute=route.getSpacedPoints(122);
  guide.setFromPoints(ptsOnRoute);
  const wire=new T.Line(guide,new T.LineBasicMaterial({color:0x138278,transparent:true,opacity:.75}));
  const traveled=new T.Line(guide.clone(),new T.LineBasicMaterial({color:0xf07937}));
  const pulse=new T.Mesh(new T.SphereGeometry(.044,12,9),new T.MeshBasicMaterial({color:0x058174}));
  const rays=new T.BufferGeometry();
  const pos=new T.BufferAttribute(new Float32Array(6*5),3);
  rays.setAttribute('position',pos);
  const beams=new T.LineSegments(rays,new T.LineBasicMaterial({color:0x087f78,transparent:true,opacity:.5,depthWrite:false}));
  beams.frustumCulled=false;
  const scatter=new T.BufferGeometry();
  const hits=new T.BufferAttribute(new Float32Array(3*36),3);
  scatter.setAttribute('position',hits);
  const returns=new T.Points(scatter,new T.PointsMaterial({color:0x088779,size:.082,transparent:true,opacity:.92}));
  returns.frustumCulled=false;
  root.add(wire,traveled,pulse,beams,returns);
  const start=V(0,0,0);
  const fade=T.MathUtils.smoothstep;
  const axis=V(0,0,0);
  return t=>{
    const rate=fade(t,.77,1.27);
    const index=Math.min(travel.times.length-1,Math.round(t*24));
    let nearest=0,best=Infinity;
    axis.fromArray(travel.values,index*3);
    for(let i=0;i<=122;i++){
      const sq=axis.distanceToSquared(ptsOnRoute[i]);
      if(sq<best){nearest=i;best=sq}
    }
    wire.geometry.setDrawRange(nearest,123-nearest);
    wire.material.opacity=rate*.67;
    traveled.geometry.setDrawRange(0,nearest+1);
    pulse.visible=t>.9&&t<8.85;
    pulse.position.copy(ptsOnRoute[Math.min(122,nearest+16)]);
    const lower=t<3.18;
    const power=lower?fade(t,.91,1.42)*(1-fade(t,2.41,3.08)):
      fade(t,3.18,3.79)*(1-fade(t,5.06,5.58));
    beams.visible=returns.visible=power>.005;
    if(!beams.visible)return;
    beams.material.opacity=power*.52;
    returns.material.opacity=power*.93;
    if(lower){
      start.set(0,.224,.268);
      robot.localToWorld(start);
    }else{
      start.set(0,.363,.052);
      head.localToWorld(start);
    }
    for(let i=0;i<36;i++){
      const a=i/35;
      const s=(a-.5)*2;
      if(lower){
        const y=.082+(i%3)*.064+.022*Math.sin(t*5.3);
        const r=.169-.271*y;
        hits.setXYZ(i,.518+r*Math.cos(s*1.526),y,.936+r*Math.sin(s*1.526));
      }else hits.setXYZ(i,-.38,1.211+.038*Math.sin(t*6.16+i*.43),.664+1.187*a);
    }
    for(let i=0;i<5;i++){
      pos.setXYZ(i*2,start.x,start.y,start.z);
      pos.copyAt(i*2+1,hits,i*8+1);
    }
    pos.needsUpdate=hits.needsUpdate=true;
  };
}
