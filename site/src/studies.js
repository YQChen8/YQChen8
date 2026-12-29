import * as T from 'three';
import {V,TAU,group,oval,box,cylinder,line,paint,ink,random,batch,softSpot} from './shapes.js';
import {walkingMesh} from './binding.js';

// Illustrations made from synthetic geometry. No recorded point clouds,
// annotations, predictions or benchmark code are used in any of these views.
const jade='#078577',rust='#e76424',cream='#f3f1e7';
const palette={road:paint('#769594'),milk:paint(cream),curb:paint('#dae4df'),jade:paint(jade),rust:paint(rust),ink:paint('#1a4147')};

function bounds(root,w,h,d,color,width=.007,dashed=false){
  const ink=new T.MeshBasicMaterial({color});
  const frame=group(root);
  for(const s of [-1,1])for(const t of [-1,1]){
    const r=width;
    const a=[0,h*.5*s,d*.5*t],b=[w*.5*s,0,d*.5*t],c=[w*.5*s,h*.5*t,0];
    box(frame,ink,...a,w,r,r);
    if(dashed)for(let i=-2;i<=2;i++)box(frame,ink,b[0],i*h*.205,b[2],r,h*.095,r);
    else box(frame,ink,...b,r,h,r);
    box(frame,ink,...c,r,r,d);
  }
  batch(frame);return frame;
}
function arrow(root,from,to,color,diam=.014){
  const begin=V(...from),end=V(...to);
  const vec=end.clone().sub(begin),len=vec.length();
  const a=group(root,...begin.toArray());
  a.quaternion.setFromUnitVectors(V(0,1,0),vec.normalize());
  const tip=Math.min(len*.38,diam*5.8);
  cylinder(a,color,0,(len-tip)/2,0,diam*.62,len-tip,diam*.62,7);
  cylinder(a,color,0,len-tip/2,0,0,tip,diam*1.96,9);
}
function disk(root,radius=1.91){
  const base=group(root);
  const {curb,jade,milk,ink}=palette;
  cylinder(base,ink,0,-.203,0,radius*.92,.1,radius*.88,80);
  cylinder(base,curb,0,-.123,0,radius,.144,radius*.97,80);
  cylinder(base,jade,0,-.088,0,radius+.002,.031,radius+.002,80);
  cylinder(base,milk,0,-.036,0,radius,.071,radius,80);
  for(let i=0;i<48;i++){
    const f=group(base);f.rotation.y=TAU*i/48;
    box(f,i%12===0?palette.rust:palette.curb,0,.006,radius-.071,.013,.012,i%12===0?.141:.069);
  }
  softSpot(base,0,-.258,0,radius*3,radius*2.72,.45);
  batch(base);
}
function road(root){
  disk(root);
  const base=group(root),{road,milk,curb}=palette;
  cylinder(base,road,0,.012,0,1.784,.025,1.784,90);
  for(let i=-5;i<=5;i++)box(base,milk,.302*i,.031,0,.159,.006,.027);
  for(let d of [-1,1]){
    box(base,milk,0,.031,d*.947,2.944,.007,.024);
    box(base,curb,0,.073,d*1.08,2.689,.107,.17,.034);
    for(let i=-6;i<=6;i++)box(base,d*i%3===0?milk:palette.ink,.198*i,.082,d*1.002,.178,.066,.033,.006);
  }
  batch(base);
}
function canopy(root,x,z,s=1) {
  const tree=group(root,x,0,z);
  tree.scale.setScalar(s);
  cylinder(tree,palette.ink,0,.282,0,.035,.474,.046,10);
  oval(tree,paint('#378d7b'),0,.625,0,.199,.322,.196,16);
  oval(tree,paint('#62aa90'),-.083,.533,.037,.166,.178,.166,16);
  softSpot(tree,.06,.033,0,.79,.52,.33);
}
function building(root,x,z,w,h,deep,hue) {
  const tower=group(root,x,.017,z);
  const stone=paint(hue),pane=paint('#568884');
  box(tower,stone,0,h*.5,0,w,h,deep,.025);
  box(tower,palette.milk,0,h,0,w+.03,.041,deep+.03,.011);
  const cols=Math.max(2,Math.floor(w/.157));
  for(let i=0;i<cols;i++){
    const a=(i-(cols-1)/2)*w/(cols+.1);
    for(let y=h-.154;y>.14;y-=.199)box(tower,pane,a,y,deep*.5,.065,.109,.013,.004);
  }
  softSpot(tower,0,.019,0,w*1.81,deep*1.84,.32);
}
function carScene(root,makeCar,x,z,angle,size=1,green=false) {
  const vehicle=makeCar(root,green);
  vehicle.scale.setScalar(size);
  vehicle.position.set(x,.04,z);
  vehicle.rotation.y=angle;
  batch(vehicle);
  return vehicle;
}
function traceCar(root,colour,seed,density=.85) {
  const pos=[],colors=[],rnd=random(seed),a=new T.Color(colour);
  const emit=(x,y,z,light)=>{
    pos.push(x+(rnd()-.5)*.013,y+(rnd()-.5)*.013,z+(rnd()-.5)*.013);
    colors.push(...a.clone().multiplyScalar(light*(.65+rnd()*.68)).toArray());
  };
  // Sampling horizontal rings gives the car the rhythm of a rotating scanner.
  for(let i=0;i<=23;i++){
    const y=.142+i*.028,roof=Math.max(0,(y-.426)/.36);
    const size=roof ? .634-.289*roof : .847-.025*Math.cos(i*.6);
    const w=.377-.082*roof;
    const n=(214-77*roof)*density;
    for(let j=0;j<n;j++){
      const a=j*TAU/n;
      const p=x=>Math.sign(x)*Math.pow(Math.abs(x),.38);
      emit(p(Math.sin(a))*size-.072*roof,y,p(Math.cos(a))*w,roof?.61:1);
    }
  }
  for(let i=0;i<680*density;i++)emit((rnd()-.5)*.674-.066,.802,(rnd()-.5)*.495,1.07);
  for(let side of [-1,1])for(let end of [-1,1]){
    for(let i=0;i<280*density;i++){
      const a=rnd()*TAU,r=.107+.062*rnd();
      emit(end*.518+Math.cos(a)*r,.189+Math.sin(a)*r,(.338+.057*rnd())*side,.366);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const layer=new T.Points(geometry,new T.PointsMaterial({vertexColors:true,size:.068,opacity:.95,transparent:true}));
  root.add(layer);
  return layer;
}
function flow(root){
  disk(root,1.96);
  const base=group(root);
  cylinder(base,paint('#bbcdc7'),0,.012,0,1.802,.025,1.802,72);
  for(let i=-6;i<=6;i++){
    const span=2*Math.sqrt(1.788**2-(i*.256)**2);
    box(base,palette.curb,i*.256,.026,0,.004,.004,span);
    box(base,palette.curb,0,.026,i*.256,span,.004,.004);
  }
  batch(base);
  const motions=[];
  for(let side of [-1,1]){
    const x=-side*.14,z=.713*side,colour=side<0?rust:jade;
    const trace=group(root,x,.012,z);
    if(side<0)trace.rotation.y=Math.PI;
    traceCar(trace,colour,215+side);
    const previous=traceCar(trace,colour,6+side,.33);
    previous.position.x=-.497;
    previous.material.opacity=.23;
    previous.material.size=.039;
    softSpot(trace,0,.026,0,2.44,1.21,.32);
    const arrows=group(trace),material=ink(colour);
    for(const sign of [-1,1])for(const y of [.29,.56]){
      const z=sign*(y>.4?.34:.405);
      const start=y>.4?.454:.772;
      arrow(arrows,[start,y,z],[start+.54,y,z],material,.021);
    }
    for(const x of [-.32,.062])arrow(arrows,[x,.901,0],[x+.309,.901,0],material,.021);
    batch(arrows);motions.push({trace,x});
  }
  return time=>{for(const {trace,x} of motions)trace.position.x=x+Math.cos(trace.rotation.y)*.21*Math.sin(1.55*time)};
}

function binding(root,sensor) {
  const source=sensor.clone(true);
  // Offset from the original palm pivot, measured in the scaled model.
  source.position.set(-.3797,.231,.625);source.scale.setScalar(2.93);
  root.add(source);
  softSpot(root,0,-.003,0,2.83,2.38,.47);
  const foot=group(root,0,1.209,0);
  foot.scale.setScalar(4.52);
  const animate=walkingMesh(foot);
  const base=group(root);
  for(let i=0;i<48;i++){
    const mark=group(base);
    mark.rotation.y=TAU*i/48;
    box(mark,i%12?palette.curb:palette.rust,0,.011,1.037,.012,.012,i%12?.075:.144);
  }
  batch(base);
  return t=>animate(t*.661);
}

function navigation(root,makeCar){
  road(root);
  const buildings=group(root);
  building(buildings,-.671,-1.311,.57,.966,.374,'#d2ded8');
  building(buildings,-.154,-1.417,.42,1.257,.448,'#b1d1cb');
  building(buildings,.436,-1.341,.649,.746,.401,'#dbe4da');
  canopy(buildings,-1.071,-1.189,.86);canopy(buildings,.931,-1.181,.97);
  canopy(buildings,1.16,1.055,.68);canopy(buildings,.764,1.343,.54);
  for(let i=0;i<7;i++)box(buildings,palette.milk,1.103,.031,.226+.089*i,.38,.006,.047);
  batch(buildings);
  carScene(root,makeCar,-.047,-.478,Math.PI,.85,true);
  const ego=carScene(root,makeCar,-.601,.48,0,1.13);
  const stripe=group(root);
  for(let i=0;i<4;i++)arrow(stripe,[.024+i*.255,.049,.489],[.221+i*.255,.049,.489],palette.jade,.029);
  batch(stripe);
  const fan=group(ego,-.083,.526,0);
  const tint=new T.MeshBasicMaterial({color:'#4de8d7',transparent:true,opacity:.226,side:T.DoubleSide,depthWrite:false});
  const sweep=new T.Mesh(new T.CircleGeometry(1.062,48,0,.772),tint);
  sweep.rotation.x=-Math.PI/2;
  fan.add(sweep);
  const edge=ink('#34d3c7');
  line(fan,edge,[[0,0,0],[1.08,0,0]],.008,2);
  const highlight=bounds(root,.973,.533,.56,rust,.011);
  highlight.position.set(-.047,.308,-.478);
  return sec=>{fan.rotation.y=2.7*sec+.31;ego.position.x=-.601+.144*Math.sin(sec*1.74)};
}

function tracking(root,makeCar){
  road(root);
  const skyline=group(root);
  canopy(skyline,-1.052,-1.227,.82);canopy(skyline,-.65,-1.345,1.12);
  building(skyline,.35,-1.343,.74,.97,.438,'#b0d1c9');
  building(skyline,-.172,-1.302,.34,.619,.34,'#dce8df');
  box(skyline,palette.curb,0,.572,.711,.636,1.051,.296,.04);
  box(skyline,palette.ink,0,1.103,.711,.643,.082,.311,.03);
  box(skyline,palette.milk,0,.777,.868,.415,.358,.02,.006);
  for(let i=0;i<4;i++)box(skyline,palette.rust,0,.688+i*.065,.885,.318,.024,.02,.006);
  softSpot(skyline,0,.042,.69,1.428,.758,.45);
  batch(skyline);
  const car=carScene(root,makeCar,.73,-.127,0,.857);
  const trace=bounds(root,1,.553,.546,jade,.013);
  const paths=group(root);
  for(let side of [-1,1]){
    const frame=bounds(root,.978,.551,.527,side===-1?jade:rust,.009,true);
    frame.position.set(side*1.075,.311,-.127);
    const cloud=traceCar(root,side===-1?jade:rust,356+side,.48);
    cloud.position.set(side*1.075,.048,-.127);
    cloud.scale.setScalar(.488);
    cloud.material.opacity=.321;
    for(let i=0;i<2;i++)arrow(paths,[side*(.948-.377*i),.819,-.127],[side*(.642-.377*i),.819,-.127],side===-1?palette.jade:palette.rust,.022);
  }
  batch(paths);
  return time=>{
    const x=1.077*Math.sin(time*1.223+.504);
    trace.position.set(x,.319,-.127);
    car.position.x=x;
  };
}

// Instantiate a study on its first visit. Rendering a paper hides the larger
// portrait mesh. Switching back reuses the same buffers and camera controls.
export function studies(scene,makeCar,sensor){
  const all=new Map();
  const factories={semanticflow:flow,meshbind:root=>binding(root,sensor),'ssf-pan':navigation,bitrack:tracking};
  let current;
  return {
    select(id){
      if(current)current.root.visible=false;
      if(!id){current=null;return}
      if(!all.has(id)){
        const root=group(scene);
        all.set(id,{root,tick:factories[id](root,makeCar)});
      }
      current=all.get(id);
      current.root.visible=true;
    },
    update(sec){current?.tick(sec)}
  };
}
