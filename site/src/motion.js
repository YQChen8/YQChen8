import * as T from 'three';
import {group,random,oval,cylinder,loft} from './shapes.js';

// The small walker is a procedural sketch. All points are created from
// articulated body segments. No scan, benchmark sample or body model is used.
export function walker(scene) {
  const label=group(scene,1.191,2.218,.483);
  label.rotation.y=1.37;
  const mesh=new T.MeshBasicMaterial({color:'#068e83',transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide});
  const points=new T.PointsMaterial({color:'#067c76',size:.038,transparent:true,depthWrite:false,opacity:.9});
  const accent=points.clone();accent.color.set('#dc5926');
  const dark=mesh.clone();dark.color.set('#076466');dark.opacity=.45;
  const lineInk=new T.MeshBasicMaterial({color:'#15988a',wireframe:true,transparent:true,opacity:.37,depthWrite:false});
  function segment(parent,shape,limb=false) {
    const cloud=new T.Points(shape.geometry,limb?accent:points);
    cloud.position.copy(shape.position);
    cloud.scale.copy(shape.scale);
    parent.add(cloud);
    const wire=new T.Mesh(shape.geometry,lineInk);
    wire.scale.copy(shape.scale);wire.position.copy(shape.position);
    parent.add(wire);
  }
  const waist=group(label,0,.306,0);
  const body=group(waist);
  segment(body,loft(body,mesh,[
    [-.022,0,0],[.004,.064,.052],[.064,.049,.036],[.125,.071,.044],
    [.16,.084,.039],[.185,.042,.03],[.206,.026,.025]
  ],.88,9));
  segment(body,oval(body,dark,0,.243,.016,.048,.06,.053,10));
  const sides=[];
  const joints=new T.MeshBasicMaterial({color:'#ec763e'});
  for(const d of [-1,1]){
    const hip=group(waist,.036*d,0,0),knee=group(hip,0,-.141,0),ankle=group(knee,0,-.139,0);
    const shoulder=group(body,d*.076,.16,0),elbow=group(shoulder,0,-.107,0);
    segment(hip,cylinder(hip,dark,0,-.069,0,.037,.142,.023,7));
    segment(knee,cylinder(knee,mesh,0,-.069,0,.026,.143,.016,7),true);
    oval(ankle,mesh,0,-.011,.018,.024,.017,.044,10);
    segment(shoulder,cylinder(shoulder,mesh,0,-.053,0,.026,.113,.018,6));
    segment(elbow,cylinder(elbow,mesh,0,-.055,0,.019,.119,.011,6),true);
    oval(elbow,joints,0,-.126,0,.018,.021,.018,10);
    oval(knee,joints,0,0,0,.022,.02,.022,10);
    sides.push({d,hip,knee,ankle,shoulder,elbow});
  }
  const laser=new T.MeshBasicMaterial({color:'#1eaa9a',opacity:.12,transparent:true,depthWrite:false});
  const ring=new T.Mesh(new T.RingGeometry(.123,.137,40),laser);
  ring.rotation.x=-Math.PI/2;
  label.add(ring);
  const beam=cylinder(label,laser,0,-.037,0,.119,.078,.061);
  beam.scale.y=1.32;
  return sec=>{
    const phase=1.22+4.83*sec;
    waist.position.y=.306+.009*Math.cos(phase*2);
    waist.rotation.y=.105*Math.sin(phase);
    body.rotation.x=.09;
    body.rotation.y=-.23*Math.sin(phase);
    label.rotation.y=1.37+.14*Math.sin(sec);
    ring.position.y=.32+.294*Math.sin(3.5*sec+.3);
    for(const {d,hip,knee,ankle,shoulder,elbow} of sides){
      const swing=d*Math.sin(phase),lift=Math.max(0,d*Math.cos(phase));
      hip.rotation.x=-.091-.434*swing-.256*lift;
      knee.rotation.x=.211+.679*lift;
      ankle.rotation.x=-hip.rotation.x-knee.rotation.x+.35*lift;
      shoulder.rotation.x=.358*swing+.149;
      shoulder.rotation.z=.146*d;
      elbow.rotation.x=-.382-.416*Math.max(0,-swing);
    }
  };
}

export function trackSamples(scene) {
  const group3=group(scene,.162,.08,1.446);
  group3.rotation.y=.198;group3.scale.setScalar(.87);
  const pts=[],colors=[],rnd=random(82);
  const add=(x,y,z,c)=>{pts.push(x,y,z);colors.push(...new T.Color(c).toArray())};
  for(let i=0;i<940;i++){
    const x=(rnd()-.5)*.73;
    const h=.121+(Math.abs(x+.042)<.221?.095:0);
    const z=(rnd()-.5)*.314;
    if(i%4===0)add(x,h,z,'#138a80');
    else if(i%4===1)add((x>0?.354:-.354),.109*rnd(),z,'#cd6735');
    else add(x,rnd()*h,(z>0?.156:-.156)*(h>.16?.953:1),i%13===0?'#d3552a':'#0b796e');
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const dots=new T.Points(geo,new T.PointsMaterial({vertexColors:true,size:.056,transparent:true,opacity:.87,depthWrite:false}));
  group3.add(dots);
  const boxes=[];
  for(let i=0;i<3;i++){
    const frame=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(.813,.334,.353)),
      new T.LineBasicMaterial({color:i===0?'#0a8e80':'#dd7549',transparent:true,opacity:i===0?.77:.31,depthWrite:false}));
    frame.position.set(-i*.13,.1,0);
    group3.add(frame);boxes.push(frame);
  }
  return sec=>{
    group3.position.x=.162+.041*Math.sin(sec*1.53);
    group3.position.z=1.446-.041*Math.sin(sec*1.53);
    boxes[1].material.opacity=.26+.15*Math.cos(sec*1.53);
    boxes[2].material.opacity=.14+.09*Math.cos(sec*1.53-.55);
  };
}
