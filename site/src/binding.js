import * as T from 'three';
import {V,group,paint,ink,line,loft,oval,cylinder} from './shapes.js';

// A tiny, original articulated mesh. A highlighted triangle carries a sample
// using fixed barycentric coordinates as the limb swings across the scan.
export function walkingMesh(parent) {
  const space=group(parent);
  const wash=paint('#6bc4b2',.54);
  const deep=paint('#329688',.6);
  const wire=new T.MeshBasicMaterial({color:'#076458',transparent:true,opacity:.47,wireframe:true});
  const sample=new T.PointsMaterial({color:'#114945',size:.047,transparent:true,opacity:.69});
  const hot=ink('#f85618'),amber=ink('#ff9d3a');
  const joint=paint('#269b8a');
  function bind(segment,triangle) {
    const g=segment.geometry;
    const [a,b,c]=[0,1,2].map(i=>V().fromBufferAttribute(g.attributes.position,g.index.getX(triangle*3+i)));
    const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    const center=V().addScaledVector(a,.28).addScaledVector(b,.37).addScaledVector(c,.35);
    const tip=center.clone().addScaledVector(n,.022);
    const face=[a,b,c].map(p=>p.clone().addScaledVector(n,.0015));
    const patch=new T.Mesh(new T.BufferGeometry().setFromPoints(face),amber);
    segment.add(patch);
    line(segment,hot,[center.toArray(),tip.toArray()],.00136,2);
    for(const vertex of face)oval(segment,hot,...vertex.toArray(),.0025,.0025,.0025,9);
    oval(segment,hot,...tip.toArray(),.006,.006,.006,13);
  }
  function bodyMesh(node,material,rows,n=11,triangle=-1){
    const surface=loft(node,material,rows,.927,n);
    surface.add(new T.Mesh(surface.geometry,wire),new T.Points(surface.geometry,sample));
    if(triangle>=0)bind(surface,triangle);
    return surface;
  }
  const pelvis=group(space,0,.309,0),chest=group(pelvis);
  bodyMesh(chest,wash,[
    [-.018,.032,.033],[.009,.061,.049],[.033,.058,.042],
    [.058,.049,.039],[.095,.062,.052,.004],[.128,.071,.058,.001],
    [.155,.079,.048],[.169,.073,.041],[.181,.044,.031],[.193,.024,.023],
    [.21,.022,.022,.003]
  ],14,142);
  const neck=group(chest,0,.205,.003);
  bodyMesh(neck,deep,[[-.014,.013,.016,.022],[0,.031,.036,.01],
    [.012,.036,.04,.006],[.037,.039,.045,.002],[.055,.036,.042,-.003],
    [.069,.03,.037,-.004],[.078,.018,.026,-.007],[.081,0,0,-.006]],12);
  oval(neck,deep,0,.021,.044,.007,.008,.01,9);
  for(const s of [-1,1])oval(neck,deep,s*.038,.023,.003,.004,.009,.006,9);
  const rig=[];
  for(const sign of [-1,1]){
    const hip=group(pelvis,.034*sign,.004,0);
    const knee=group(hip,0,-.144,0);
    const ankle=group(knee,0,-.139,0);
    const shoulder=group(chest,sign*.072,.153,0);
    const elbow=group(shoulder,0,-.106,0);
    const wrist=group(elbow,0,-.091,0);
    bodyMesh(hip,deep,[[-.146,.019,.02],[-.113,.023,.024],[-.079,.028,.032,-.002],
      [-.044,.032,.036],[0,.034,.045],[.016,.023,.023]],10,sign===1?44:-1);
    oval(knee,joint,0,0,0,.02,.021,.02,11);
    bodyMesh(knee,wash,[[-.142,.012,.016],[-.12,.013,.016],[-.091,.015,.018,-.002],
      [-.056,.022,.024,-.005],[-.032,.021,.023,-.004],[0,.019,.019]],10,sign===1?46:80);
    bodyMesh(ankle,deep,[[-.022,.019,.043,.018],[-.016,.02,.044,.018],[-.006,.016,.035,.011],
      [.002,.014,.022,.005],[.008,.012,.015]],10);
    oval(shoulder,joint,0,0,0,.022,.025,.022,11);
    bodyMesh(shoulder,deep,[[-.109,.014,.014],[-.076,.016,.02],[-.043,.019,.023],
      [-.019,.022,.024],[.004,.022,.022],[.017,.015,.015]],9);
    oval(elbow,joint,0,0,0,.014,.014,.015,10);
    bodyMesh(elbow,wash,[[-.092,.01,.012],[-.056,.013,.014],
      [-.027,.017,.019],[0,.014,.015]],9,sign===1?20:18);
    bodyMesh(wrist,deep,[[-.045,.004,.007,.002],[-.035,.009,.015,.003],
      [-.014,.011,.016],[.004,.009,.011]],8);
    oval(wrist,deep,-sign*.005,-.014,.015,.006,.014,.006,8);
    rig.push({sign,hip,knee,ankle,shoulder,elbow,wrist});
  }
  const arc=new T.Mesh(new T.RingGeometry(.153,.157,64),new T.MeshBasicMaterial({
    color:'#1acfb6',transparent:true,opacity:.5,side:T.DoubleSide
  }));
  arc.rotation.x=-Math.PI/2;space.add(arc);
  const rays=new T.MeshBasicMaterial({color:'#38caba',transparent:true,opacity:.108,depthWrite:false,side:T.DoubleSide});
  const beam=cylinder(space,rays,0,-.014,0,.105,.046,.026);
  return t=>{
    const phase=1.235+4.57*t;
    space.rotation.y=1.398+.05*Math.sin(t*.5);
    pelvis.rotation.y=.105*Math.sin(phase);
    chest.rotation.x=.055;
    chest.rotation.y=-.247*Math.sin(phase);
    neck.rotation.x=-.057+.031*Math.sin(phase*2);
    let height=0;
    for(const {sign,hip,knee,ankle,shoulder,elbow,wrist} of rig){
      const swing=sign*Math.sin(phase),lift=Math.max(0,sign*Math.cos(phase));
      hip.rotation.x=-.096-.455*swing-.29*lift;
      knee.rotation.x=.19+.767*lift;
      ankle.rotation.x=-hip.rotation.x-knee.rotation.x+.31*lift;
      const y=.144*Math.cos(hip.rotation.x)+.139*Math.cos(hip.rotation.x+knee.rotation.x);
      height=Math.max(height,y+.022+.018*Math.sin(.31*lift));
      shoulder.rotation.x=.535*swing+.19;
      shoulder.rotation.z=.162*sign;
      elbow.rotation.x=-.49-.283*Math.max(0,-swing);
      wrist.rotation.x=.085*Math.sin(phase);
    }
    pelvis.position.y=height;
    arc.position.y=.29+.29*Math.sin(2.8*t-.39);
    beam.scale.y=.91+.09*Math.sin(phase);
  };
}
