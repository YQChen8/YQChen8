import {walker,trackSamples} from './motion.js';
import * as T from 'three';
import {group,box,line,cylinder,loft,paint,ink,TAU,softSpot,random,batch} from './shapes.js';
import {researcher} from './figure.js';
import {studies} from './studies.js';

function car(parent,green=false) {
  const car=group(parent,-.734,.007,.801);
  car.rotation.y=.49;
  const lacquer=paint(green?'#108579':'#eb662a',.38,.12),roof=paint(green?'#6fbbb0':'#ff8d4b',.44),rubber=paint('#1e3039',.61);
  const glass=paint('#173e4a',.28,.26),trim=paint('#f4f4e5'),light=ink('#fffbd6'),red=ink('#fe5241');
  box(car,lacquer,0,.203,0,.99,.221,.443,.098);
  box(car,rubber,0,.126,0,.993,.053,.402,.025);
  loft(car,glass,[
    [.284,0,0],[.294,.364,.203,0,-.02],[.418,.214,.165,0,-.064],
    [.435,.183,.153,0,-.064],[.436,0,0]
  ],.43,28);
  box(car,roof,-.058,.433,0,.427,.032,.327,.015);
  for(const d of [-1,1]){
    box(car,lacquer,-.051,.365,d*.183,.024,.147,.017,.006).rotation.x=-d*.258;
    box(car,lacquer,.239,.31,d*.23,.084,.038,.049,.014);
    box(car,light,.487,.224,d*.135,.025,.052,.083,.012);
    box(car,red,-.487,.222,d*.14,.025,.059,.077,.01);
    for(const side of [-1,1]){
      const hub=group(car,side*.306,.116,d*.205);
      hub.rotation.x=d*Math.PI/2;
      cylinder(hub,rubber,0,0,0,.111,.074);
      cylinder(hub,trim,0,.038,0,.068,.009);
      cylinder(hub,rubber,0,.044,0,.038,.009);
      cylinder(hub,roof,0,.05,0,.017,.006);
    }
  }
  for(const d of [-1,1]){
    box(car,roof,-.05,.259,.217*d,.044,.011,.008,.004);
    box(car,roof,.174,.259,.217*d,.044,.011,.008,.004);
    box(car,rubber,.069,.209,.222*d,.004,.107,.002);
    box(car,rubber,0,.158,.222*d,.352,.021,.007,.003);
    for(const side of [-1,1]){
      const hub=group(car,side*.306,.116,d*.205);
      hub.rotation.x=d*Math.PI/2;
      for(let j=0;j<6;j++){
        const a=TAU*j/6,spoke=group(hub);spoke.rotation.y=a;
        box(spoke,rubber,0,.045,.055,.017,.005,.022,.002);
      }
    }
  }
  cylinder(car,trim,-.083,.473,0,.063,.057);
  cylinder(car,glass,-.083,.482,0,.065,.017);
  box(car,glass,.498,.167,0,.009,.033,.182,.004);
  softSpot(car,0,.002,0,1.42,.771,.52);
  return car;
}

function plinth(root) {
  const cork=paint('#dce7df',.76),ivory=paint('#faf6e5'),slate=paint('#406069'),brass=paint('#cb6639');
  const asphalt=paint('#9eb8b4'),mint=paint('#09776e'),white=paint('#f4f5e6');
  cylinder(root,slate,0,-.18,0,1.32,.078,1.282,80);
  cylinder(root,cork,0,-.105,0,1.5,.122,1.448,84);
  cylinder(root,mint,0,-.058,0,1.504,.032,1.504,84);
  cylinder(root,ivory,0,-.022,0,1.501,.039,1.501,84);
  cylinder(root,asphalt,0,-.001,0,1.403,.004,1.403,84);
  cylinder(root,cork,0,.002,0,.758,.007,.782,80);
  const arc=(r,from,to,color,width)=>{
    const xy=Array.from({length:16},(_,i)=>{const a=from+(to-from)*i/15;return [r*Math.sin(a),.006,r*Math.cos(a)]});
    line(root,color,xy,width,24);
  };
  for(let i=0;i<29;i++)arc(1.067,i*TAU/29,(i+.5)*TAU/29,white,.011);
  for(let i=0;i<6;i++)arc(1.365,i*TAU/6,(i+1)*TAU/6,white,.01);
  for(let i=0;i<5;i++){
    const mark=group(root);
    mark.rotation.y=.89+i*.084;
    box(mark,white,0,.006,1.077,.055,.01,.388);
  }
  for(let i=0;i<36;i++){
    const p=group(root);
    p.rotation.y=i*TAU/36;
    box(p,i%9===0?brass:ivory,0,-.094,1.493,.008,.036,.007);
  }
  for(const d of [-1,1])softSpot(root,d*.377,.012,.095,1.078,1.272,.66);
  softSpot(root,0,.008,0,2.49,2.01,.36);
  softSpot(root,0,-.225,0,4.1,3.88,.4);
  softSpot(root,.17,-.226,-.02,5.2,4.4,.14);
}

function returns(root) {
  // Simulated LiDAR traces with two acquisition times and a small track box.
  const rnd=random(138),points=[],colors=[];
  const emit=(x,y,z,color)=>{points.push(x,y,z);colors.push(...new T.Color(color).toArray())};
  for(let i=0;i<690;i++){
    const a=rnd()*4.4+1.12,r=.94+rnd()*.65;
    const x=Math.sin(a)*r, z=Math.cos(a)*r;
    const h=(.035+.078*(i%6)+.011*rnd())*(1.1-.37*z);
    emit(x,h,z,i%11===0?'#e27343':i%2===0?'#5e9d97':'#1e7773');
  }
  for(let i=0;i<158;i++){
    const t=rnd()*TAU,k=i%2,r=.129+k*.059+.007*rnd();
    emit(1.191+r*Math.sin(t),2.21+k*.037,.483+r*.83*Math.cos(t),i%17===0?'#d35b2f':'#138f89');
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const traces=new T.Points(geometry,new T.PointsMaterial({
    size:.044,sizeAttenuation:true,transparent:true,depthWrite:false,vertexColors:true,opacity:.89
  }));
  root.add(traces);
  const corners=new T.EdgesGeometry(new T.BoxGeometry(1.12,.57,.547));
  const frame=new T.LineSegments(corners,new T.LineBasicMaterial({
    color:'#d3622f',transparent:true,opacity:.74,depthWrite:false
  }));
  frame.position.set(-.734,.31,.801);
  frame.rotation.y=.49;
  root.add(frame);
  return traces;
}

export async function createModel(scene,source) {
  const portrait=group(scene);
  const base=group(portrait);
  plinth(base);
  car(base);
  batch(base);
  const cloud=returns(base);
  const figure=await researcher(source);
  figure.scene.position.y=.015;
  portrait.add(figure.scene);
  const display=studies(scene,car,figure.scene.getObjectByName('sensor'));
  const walk=walker(portrait),track=trackSamples(portrait);
  return {
    head:figure.head,eyes:figure.eyes,
    select(id){
      portrait.visible=!id;
      display.select(id);
    },
    update(sec){
      if(!portrait.visible){display.update(sec);return}
      cloud.material.opacity=.84+.105*Math.sin(sec*1.8);
      walk(sec);track(sec);
    }
  };
}
