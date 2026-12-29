import * as T from 'three';
import {V,TAU,paint,ink,group,box,cylinder,loft,line,oval,softSpot,batch} from './shapes.js';
import {arm,hinge,gripLocal,shoulder,handleAt,poseAt} from './mechanism.mjs';

function palette(){
  return {
    white:paint('#f9f7ed',.40,.09), porcelain:paint('#ebece3',.48,.1),
    dark:paint('#263439',.51,.18), rubber:paint('#14242a',.68,.02),
    rail:paint('#9eafaf',.28,.52), aluminum:paint('#c5cfcb',.35,.42),
    jade:paint('#168979',.5,.1), petrol:paint('#11605d',.55,.05),
    pale:paint('#b0d8c9',.6), inset:paint('#527572',.73),
    orange:paint('#fe7838',.4,.07), peach:paint('#ffc186',.62),
    copper:paint('#cd562a',.54), cyan:ink('#87ffe7'), dot:ink('#f76f32')
  };
}

function deck(scene,c){
  const base=group(scene);
  box(base,c.petrol,0,-.17,.125,4.87,.12,3.71,.057);
  box(base,c.jade,0,-.12,.125,4.99,.087,3.83,.04);
  box(base,c.white,0,-.066,.125,5.03,.13,3.88,.06);
  box(base,c.porcelain,0,-.004,.125,4.92,.013,3.77,.006);
  for(let i=0;i<44;i++){
    const k=i%5===0;
    box(base,k?c.petrol:c.rail,-2.16+i*.1,.004,1.91,k?.016:.011,.009,k?.115:.055);
  }
  for(let x=-2.2;x<2.3;x+=.24) for(let z=-1.5;z<1.81;z+=.24){
    if(x>0 && z<0)continue;
    cylinder(base,c.rail,x,.004,z,.011,.006,.011,8);
  }
  for(let j=0;j<3;j++)box(base,j===1?c.orange:c.porcelain,-2.378+j*.095,-.077,2.068,.054,.026,.009,.004);
  softSpot(base,.1,-.25,.15,7.12,5.8,.27);
  softSpot(base,.02,-.251,.32,7.75,6.5,.13);
  softSpot(base,1,.012,-.78,3.4,2.92,.34);
  softSpot(base,shoulder.x,.011,shoulder.z,1.79,1.71,.44);
  batch(base);
}

function tools(root,c){
  // Objects inside the cabinet stay on the shelf or travel with the drawer.
  const set=group(root,.99,.015,-.72);
  cylinder(set,c.orange,-.33,.27,.116,.223,.53,.238);
  cylinder(set,c.copper,-.33,.534,.116,.231,.072);
  cylinder(set,c.peach,-.33,.579,.116,.211,.022);
  box(set,c.pale,.27,.112,.076,.55,.222,.596,.037);
  box(set,c.petrol,.27,.238,.076,.569,.066,.607,.025);
  box(set,c.white,.26,.135,.373,.227,.059,.015,.005);
  return set;
}

function cabinet(scene,c){
  const shell=group(scene), white=c.white;
  const centre=1.005;
  const rear=-.775;
  const side=(x)=>box(shell,white,x,.976,rear,.128,1.68,1.484,.024);
  for(const x of [.239,1.772])for(const z of [-1.315,-.205]){
    cylinder(shell,c.dark,x,.076,z,.087,.155,.09);
    cylinder(shell,c.rail,x,.145,z,.096,.053,.096);
  }
  box(shell,c.inset,centre,.963,-1.448,1.875,1.60,.086,.023);
  side(.058);
  side(1.952);
  box(shell,c.porcelain,centre,.186,rear,2.016,.128,1.503,.032);
  box(shell,c.white,centre,1.754,rear,2.025,.135,1.516,.034);
  box(shell,c.pale,centre,1.831,rear,1.94,.037,1.417,.018);
  for(let k=0;k<6;k++)box(shell,c.inset,2.018,1.513,-1.27+k*.102,.013,.219,.047,.006);
  box(shell,c.jade,2.021,.565,-.333,.011,.035,.18,.004);
  box(shell,c.orange,2.022,.499,-.302,.011,.035,.12,.004);
  // Fixed shelf for the hinged example and a sliding tray for the prismatic one.
  const fixed=group(scene);
  const moving=group(scene);
  const tray=group(moving,-hinge.x,-hinge.y,-hinge.z);
  box(fixed,c.porcelain,centre,.882,-.789,1.771,.066,1.282,.013);
  tools(fixed,c).position.y=.92;
  for (const y of [.396,1.546]){
    cylinder(fixed,c.rail,hinge.x,y,.008,.049,.205);
    cylinder(fixed,c.dark,hinge.x,y,.008,.053,.044);
  }
  box(tray,c.white,centre,.317,-.677,1.672,.092,1.313,.025);
  for(const s of [-1,1]){
    box(tray,c.pale,centre+s*.784,.702,-.674,.077,.786,1.322,.022);
    box(tray,c.inset,centre+s*.826,.545,-.67,.029,.127,1.202,.013);
    box(tray,c.aluminum,centre+s*.844,.55,-.64,.014,.071,1.097,.005);
  }
  box(tray,c.pale,centre,.688,-1.302,1.595,.774,.066,.02);
  tools(tray,c).position.y=.366;
  const panel=group(moving);
  box(panel,c.petrol,.885,0,-.027,1.746,1.393,.108,.036);
  box(panel,c.jade,.885,0,.029,1.736,1.386,.048,.021);
  // A recessed label pocket and a contrasting loop the jaws can hold.
  box(panel,c.petrol,.364,.42,.055,.437,.153,.042,.016);
  box(panel,c.porcelain,.364,.42,.078,.357,.096,.01,.004);
  for(let i=0;i<3;i++)box(panel,c.rail,.252+.055*i,.422,.085,.024,.047,.005);
  for(const sign of [-1,1]){
    cylinder(panel,c.dark,gripLocal.x,sign*.307,.085,.066,.074).rotation.x=Math.PI/2;
    cylinder(panel,c.orange,gripLocal.x,sign*.307,.153,.049,.132).rotation.x=Math.PI/2;
    oval(panel,c.orange,gripLocal.x,sign*.307,gripLocal.z,.05,.052,.05,16);
  }
  cylinder(panel,c.orange,gripLocal.x,0,gripLocal.z,.05,.614);
  for(const y of [-.187,.187])cylinder(panel,c.copper,gripLocal.x,y,gripLocal.z,.052,.019);
  batch(shell);batch(fixed);batch(tray);batch(panel);
  return (kind,pose)=>{
    fixed.visible=kind==='door';
    tray.visible=!fixed.visible;
    moving.position.copy(pose.pivot);
    moving.rotation.y=pose.yaw;
  };
}

function joint(parent,c,r,accent){
  const hub=group(parent);
  const part=(mat,z,rad,d)=>{cylinder(hub,mat,0,0,z,rad,d).rotation.x=Math.PI/2};
  part(c.dark,0,r*.94,r*1.59);
  part(c.porcelain,0,r,r*1.295);
  for(const s of [-1,1]){
    part(c.rubber,s*.698*r,.817*r,.165*r);
    part(c.aluminum,s*.8*r,.74*r,.064*r);
    part(accent,s*.854*r,.668*r,.112*r);
    part(c.white,s*.917*r,.40*r,.037*r);
    part(c.dark,s*.963*r,.266*r,.07*r);
    part(c.rail,s*1.005*r,.13*r,.04*r);
    for(let i=0;i<6;i++){
      const a=i*TAU/6;
      cylinder(hub,c.rubber,r*.548*Math.sin(a),r*.548*Math.cos(a),s*.913*r,.019,.018,.019,8).rotation.x=Math.PI/2;
    }
  }
  batch(hub);
  return hub;
}
function link(scene,c,length,width,reverse){
  const bone=group(scene);
  const body=group(bone);
  body.rotation.z=-Math.PI/2;
  const a=width,b=width*.78,L=length;
  loft(body,c.white,[[.025,.42*a,.54*a],[.11,a*.87,a*.91],[.29,a,a],
    [.38,a*.93,a*.88],[L-.36,b,b],[L-.23,b*1.13,b*1.06],[L-.1,b*.96,b*.88],[L-.02,.08,.085]],.75);
  for(const y of [.376,L-.374]){
    const m=y>L/2?b:a*.92;
    cylinder(body,y>L/2?c.rail:c.petrol,0,y,0,m*1.033,.061,m*1.035);
    cylinder(body,c.dark,0,y-.046,0,m*1.018,.021,m*1.03);
  }
  for(const sign of [-1,1]){
    box(body,c.rail,0,L*.494,sign*(a*.822),a*.75,L*.448,.031,.014).rotation.x=-sign*.02;
    box(body,c.petrol,0,L*.487,sign*(a*.864),a*.417,L*.347,.03,.014).rotation.x=-sign*.019;
    for(let k=0;k<3;k++)box(body,k===1?c.orange:c.rail,-a*.162+k*.036,L*.74,sign*.791*a,.018,.076,.026,.007);
  }
  const s=reverse?-1:1;
  line(body,c.dark,[[.11*s,.17,-.044],[(a+.083)*s,.397,-.061],[(a+.094)*s,L*.57,-.064],[(a+.05)*s,L-.35,-.048],[.063*s,L-.144,-.036]],.03,25,true);
  batch(bone);
  return bone;
}

function armature(scene,c){
  const fixed=group(scene,shoulder.x,0,shoulder.z);
  cylinder(fixed,c.dark,0,.071,0,.539,.133,.558,72);
  cylinder(fixed,c.rail,0,.142,0,.52,.062,.54,72);
  cylinder(fixed,c.petrol,0,.193,0,.419,.115,.445,64);
  cylinder(fixed,c.cyan,0,.24,0,.421,.025,.425,64);
  for(let k=0;k<10;k++){
    cylinder(fixed,c.dark,.475*Math.cos(TAU*k/10),.186,.475*Math.sin(TAU*k/10),.03,.035,.033,6);
  }
  batch(fixed);
  const base=group(scene,shoulder.x,0,shoulder.z);
  loft(base,c.white,[[.258,.415,.415],[.303,.422,.422],[.381,.41,.41],[.5,.349,.349],[.71,.291,.292],[.865,.285,.295],[.90,.13,.11]],1,52);
  cylinder(base,c.orange,0,.331,0,.419,.043,.422,64);
  box(base,c.dark,0,.482,.352,.253,.11,.075,.035);
  for(const x of [-.067,0,.067])oval(base,x<0?c.orange:c.cyan,x,.475,.395,.017,.017,.012,10);
  batch(base);
  const links=[link(scene,c,arm[0],.207,false),link(scene,c,arm[1],.174,true)];
  const hubs=[joint(scene,c,.329,c.jade),joint(scene,c,.277,c.orange),joint(scene,c,.191,c.jade)];
  const grip=group(scene);
  const collar=(mat,z,r,l)=>{cylinder(grip,mat,0,0,z,r,l).rotation.x=Math.PI/2};
  collar(c.rubber,.461,.132,.173);
  collar(c.aluminum,.437,.144,.087);
  collar(c.orange,.391,.134,.034);
  box(grip,c.dark,0,0,.309,.426,.238,.151,.039);
  box(grip,c.aluminum,0,0,.224,.382,.188,.056,.023);
  box(grip,c.petrol,0,.123,.313,.229,.019,.076,.008);
  box(grip,c.cyan,0,.133,.313,.167,.004,.026,.002);
  for(const s of [-1,1]){
    box(grip,c.dark,s*.141,0,.126,.072,.147,.221,.021);
    box(grip,c.rubber,s*.094,0,.004,.087,.164,.133,.017);
    for(let k=-2;k<=2;k++)box(grip,c.rail,s*.14,k*.026,-.016,.015,.01,.064,.004);
  }
  batch(grip);
  return pose=>{
    const {baseYaw,elbow,wrist,yaw,contact}=pose;
    base.rotation.y=baseYaw;
    const pivots=[shoulder,elbow,wrist];
    for(let i=0;i<hubs.length;i++){
      hubs[i].position.copy(pivots[i]);
      hubs[i].rotation.y=baseYaw;
      if(i===2)continue;
      const d=pivots[i+1].clone().sub(pivots[i]);
      links[i].rotation.set(0,baseYaw,Math.atan2(d.y,Math.hypot(d.x,d.z)),'YXZ');
      links[i].position.copy(pivots[i]);
    }
    grip.position.copy(contact);
    grip.rotation.y=yaw;
  };
}

function guide(scene,c){
  const states={};
  for(const kind of ['drawer','door']){
    const marks=group(scene);
    const path=[];
    for(let j=0;j<=26;j++){
      const contact=handleAt(kind,j/26).contact;
      path.push([contact.x,.031,contact.z]);
      if(j%2===0){
        const size=j%26===0?.049:.024;
        cylinder(marks,c.orange,contact.x,.033,contact.z,size,.011,size,18);
      }
    }
    line(marks,c.copper,path,.007,50);
    if(kind==='door'){
      cylinder(marks,c.petrol,hinge.x,.021,hinge.z,.073,.019);
      cylinder(marks,c.orange,hinge.x,.034,hinge.z,.037,.029);
    }
    batch(marks);
    states[kind]=marks;
  }
  const follower=group(scene);
  cylinder(follower,c.copper,0,.052,0,.09,.022);
  cylinder(follower,c.peach,0,.068,0,.067,.01);
  const shadow=softSpot(scene,0,.009,0,.852,.541,.24);
  return (kind,pose)=>{
    for(const id of Object.keys(states))states[id].visible=id===kind;
    follower.position.set(pose.contact.x,0,pose.contact.z);
    shadow.position.set(pose.wrist.x,.012,pose.wrist.z);
  };
}

export function workbench(canvas, snapshots=false) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power',preserveDrawingBuffer:snapshots});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.VSMShadowMap;
  const scene=new T.Scene(), c=palette();
  const camera=new T.OrthographicCamera(-3,3,2,-2,.01,50);
  const target=V(0,.815,.195);
  const light=new T.DirectionalLight(0xfff6ea,1.72);
  light.position.set(2.9,7.5,4.2);
  light.castShadow=true;
  light.shadow.mapSize.set(1024,1024);
  Object.assign(light.shadow.camera,{left:-3.55,right:3.55,top:3.55,bottom:-3.55,near:.1,far:17});
  light.shadow.radius=5;
  light.shadow.blurSamples=8;
  light.shadow.normalBias=.013;
  light.shadow.bias=-.00019;
  const fill=new T.DirectionalLight(0xdaecff,.79);
  fill.position.set(-3.8,2.5,1.8);
  const rim=new T.DirectionalLight(0xffead6,.83);
  rim.position.set(.5,3.8,-4);
  scene.add(new T.HemisphereLight(0xfffefa,0xcbe0e0,1.68),light,fill,rim);
  deck(scene,c);
  const moveCabinet=cabinet(scene,c),moveArm=armature(scene,c),trace=guide(scene,c);
  scene.traverse(o=>{
    if(!o.isMesh||o.material.transparent)return;
    o.castShadow=true;
    o.receiveShadow=true;
  });
  let kind='drawer',ratio=.60;
  function draw(mode=kind,u=ratio){
    kind=mode;ratio=u;
    const pose=poseAt(kind,ratio);
    moveCabinet(kind,pose);
    moveArm(pose);
    trace(kind,pose);
    renderer.render(scene,camera);
    canvas.dataset.position=String(Math.round(u*100));
    canvas.dataset.mode=mode;
  }
  function resize(){
    const {width,height}=canvas.getBoundingClientRect();
    if(width<1 || height<1)return;
    const aspect=width/height;
    const span=Math.max(6.55,4.52*aspect);
    camera.top=span/aspect/2;
    camera.bottom=-camera.top;
    camera.right=span/2;camera.left=-camera.right;
    camera.position.set(4.85,4.49,9.85).add(target);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(2,devicePixelRatio));
    renderer.setSize(width,height,false);
    draw();
  }
  resize();
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  return {draw, counts:()=>renderer.info.render};
}
