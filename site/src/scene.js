import * as T from 'three';
import {createModel} from './diorama.js';
import {V} from './shapes.js';
import {blinkAt,poseLid} from './blink.mjs';

// [target x, y, z, visible height, azimuth, elevation] for the four studies.
const overview=[0,1.641,.12,5.455,-.283,.192];
const stops={
  embodied:overview,
  semanticflow:[0,.324,0,4.81,-.324,.649],
  meshbind:[0,1.923,0,4.86,.432,.144],
  'ssf-pan':[0,.439,0,4.8,.717,.511],
  bitrack:[0,.39,0,4.8,-.211,.367]
};
const anchors={
  semanticflow:[-.578,1.346,-.116],meshbind:[1.191,2.636,.483],
  'ssf-pan':[-1.456,.03,1.088],bitrack:[1.083,.042,1.371]
};

export async function stage(host,update=()=>{},staticFrame=false) {
  const canvas=host.querySelector('canvas');
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power',preserveDrawingBuffer:staticFrame});
  const camera=new T.PerspectiveCamera(23,1,.08,66);
  const scene=new T.Scene();
  const hemi=new T.HemisphereLight(0xfff9f6,0xffefe8,1.96);
  const key=new T.DirectionalLight(0xfff2e8,1.49);
  key.position.set(-3.6,6.3,6.1);
  const fill=new T.DirectionalLight(0xe7f3ff,.53);
  fill.position.set(3.2,1.7,3.9);
  const rim=new T.DirectionalLight(0xf9f4ff,1.59);
  rim.position.set(3.8,2.35,-5.2);
  const blue=new T.DirectionalLight(0xd9efff,.93);
  blue.position.set(-4,.5,-3.3);
  scene.add(hemi,key,fill,rim,blue);
  const model=await createModel(scene,canvas.dataset.model);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const focus=V(0,0,0),normal=V(0,0,0);
  let pose=[...overview],goal=[...overview],last=0,raf=0;
  let visible=true,drag=null,inertia=0,stopped=staticFrame,sec=0,studyTime=0,progress=0;
  let width=0,height=0,selected='';
  let gazeX=0,gazeY=0,aimX=0,aimY=0;
  let greet=-10,closeUp=false,magnification=0;
  function look(e) {
    if(e.pointerType==='touch'||drag||selected)return;
    const rect=canvas.getBoundingClientRect();
    aimX=T.MathUtils.clamp((e.clientX-rect.x)/rect.width*2-1,-1,1);
    aimY=T.MathUtils.clamp((e.clientY-rect.y)/rect.height*2-.72,-1,1);
  }
  canvas.addEventListener('pointermove',look);
  canvas.addEventListener('pointerleave',()=>{aimX=0;aimY=0});
  function resize(){
    const bounds=host.getBoundingClientRect();
    if(!bounds.width || !bounds.height)return;
    width=bounds.width;height=bounds.height;
    camera.aspect=width/height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(staticFrame?2:1.75,window.devicePixelRatio || 1));
    renderer.setSize(width,height,false);
    draw(performance.now(),true);
  }
  function draw(t,force=false){
    // The demonstration is foreground content. Reduced motion locks the
    // camera and removes incidental movement while the robot keeps going.
    const playing=!stopped&&!selected;
    const jump=stopped || reduced.matches;
    const elapsed=last?Math.max(0,(t-last)/1000):0;
    const dt=Math.min(.075,elapsed);
    if(last && !force && !drag && dt<.033 && (playing||!jump)&&selected!=='embodied'){request();return}
    last=t;
    if(!drag && !jump && Math.abs(inertia)>.001){
      goal[4]+=inertia*dt;
      inertia*=Math.exp(-5.1*dt);
    }
    const k=jump?1:1-Math.exp(-(drag?23:7.1)*dt);
    let changing=false;
    for(let j=0;j<pose.length;j++){
      pose[j]+=(goal[j]-pose[j])*k;
      if(Math.abs(goal[j]-pose[j])>.0004)changing=true;
    }
    const touring=selected==='embodied';
    if(playing)sec+=elapsed;
    else if(!jump&&!touring)studyTime+=elapsed;
    const idle=selected||reduced.matches?0:Math.sin(sec*2*Math.PI/22)*.029;
    const since=sec-greet;
    model.update(sec,touring?progress:null,studyTime);
    const enlarged=Number(touring&&closeUp);
    magnification+=(enlarged-magnification)*(jump?1:1-Math.exp(-8*dt));
    if(Math.abs(magnification-enlarged)>.0003)changing=true;
    const [x,y,z,heightAtRest,az,el]=pose;
    const point=model.robot.position;
    const span=T.MathUtils.lerp(heightAtRest,2.577,magnification);
    const vertical=span*Math.max(1,.81/camera.aspect);
    const dist=(vertical/2)/Math.tan(camera.fov*Math.PI/360);
    focus.set(x,y,z).lerp(normal.set(point.x,.881,point.z),magnification);
    camera.position.set(Math.sin(az+idle)*Math.cos(el), Math.sin(el), Math.cos(az+idle)*Math.cos(el)).multiplyScalar(dist).add(focus);
    camera.lookAt(focus);
    camera.updateMatrixWorld();
    const follow=jump || selected || drag ? 0 : .24;
    const ease=jump?1:1-Math.exp(-6*dt);
    gazeX+=(aimX*follow-gazeX)*ease;
    gazeY+=(aimY*follow-gazeY)*ease;
    const r=model.head.rotation;
    const original=r.clone();
    // A tap greets the reader on top of the current pose. Never teleport the
    // robot to its parking spot when a greeting arrives partway through a turn.
    const lid=model.eyes[0];
    let weights,shown;
    if(!selected){
      r.x+=gazeY*.081;r.y+=gazeX*.181;
      if(since>=0&&since<1.15){
        const envelope=Math.sin(Math.PI*since/1.15)**2;
        r.x+=.163*envelope*Math.sin(9*since);
        r.z+=.101*envelope;
        const wink=blinkAt(since-.34,.054,.131);
        if(wink>0){
          weights=lid.morphTargetInfluences.slice();shown=lid.visible;
          lid.visible=true;poseLid(lid.morphTargetInfluences,wink);
        }
      }
    }
    renderer.render(scene,camera);
    if(weights){lid.visible=shown;lid.morphTargetInfluences.splice(0,3,...weights)}
    r.copy(original);
    if(!selected){
      const projected={};
      for(const [id,pt] of Object.entries(anchors)){
        normal.set(...pt);
        if(id==='meshbind')normal.add(model.lidar.position);
        normal.project(camera);
        projected[id]=[(normal.x+1)*width/2,(1-normal.y)*height/2];
      }
      update(projected,selected,width,height);
    }
    if(host.dataset.rendered!=='true')host.dataset.rendered='true';
    if(playing||(!jump&&!touring)||changing||Math.abs(inertia)>.001&&!jump)request();
  }
  function request(){
    if(!visible || document.hidden || raf || staticFrame)return;
    raf=requestAnimationFrame(t=>{raf=0;draw(t)});
  }
  function select(id=''){
    const from=selected;
    selected=stops[id]?id:'';
    if(closeUp)setDetail(false);
    if(!selected)magnification=0;
    model.select(selected);
    const shared=(!from||from==='embodied')&&(!selected||selected==='embodied');
    if(from!==selected)last=0;
    if(from!==selected&&!shared){
      if(!staticFrame&&!stopped&&!reduced.matches)canvas.animate?.(
        [{opacity:.04},{opacity:1}],{duration:310,easing:'ease-out'});
      pose=[...(stops[selected] || overview)];
      if(!staticFrame && !stopped && !reduced.matches)pose[4]-=.23;
    }
    goal=[...(stops[selected] || overview)];
    inertia=0;
    const tau=2*Math.PI;
    goal[4]+=Math.round((pose[4]-goal[4])/tau)*tau;
    if(staticFrame||stopped||reduced.matches)draw(performance.now(),true);
    else request();
  }
  function setDetail(value){
    closeUp=!!value;
    host.dataset.detail=String(closeUp);
    host.dispatchEvent(new CustomEvent('robot-view',{detail:closeUp}));
    request();
  }
  function move(d){
    inertia=0;goal[4]+=d;request();
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0)return;
    drag={x:e.clientX,startX:e.clientX,startY:e.clientY,elevation:goal[5],pointer:e.pointerId,t:e.timeStamp};
    inertia=0;
    canvas.setPointerCapture(e.pointerId);
    host.dataset.dragging='true';
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag || e.pointerId!==drag.pointer)return;
    const da=-(e.clientX-drag.x)*5/width;
    inertia=Math.max(-2.7,Math.min(2.7,da/Math.max(.01,(e.timeStamp-drag.t)/1e3)));
    goal[4]+=da;
    if(e.pointerType!=='touch')goal[5]=T.MathUtils.clamp(drag.elevation+(e.clientY-drag.startY)*.002,.055,.78);
    drag.x=e.clientX;drag.t=e.timeStamp;
    request();
  });
  function robotHit(event){
    const rect=canvas.getBoundingClientRect();
    const pointer=new T.Vector2((event.clientX-rect.left)/width*2-1,1-(event.clientY-rect.top)/height*2);
    const ray=new T.Raycaster();
    ray.setFromCamera(pointer,camera);
    const bounds=new T.Box3().setFromObject(model.robot,true).expandByScalar(.038);
    if(!ray.ray.intersectsBox(bounds))return false;
    // Ignore the broad box if the person is in front of the robot after rotation.
    const hit=ray.intersectObjects([model.robot,model.head.parent],true)[0];
    if(!hit)return true;
    for(let node=hit.object;node;node=node.parent)if(node===model.robot)return true;
    return false;
  }
  function release(e) {
    if(!drag || e.pointerId!==drag.pointer)return;
    if(e.timeStamp-drag.t>90)inertia=0;
    if(e.type==='pointerup' && (!selected||selected==='embodied') && Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<5){
      if(selected==='embodied')setDetail(!closeUp);
      else if(robotHit(e))host.dispatchEvent(new CustomEvent('robot-tour'));
      else greet=sec;
      inertia=0;
    }
    drag=null;host.dataset.dragging='false';request();
  }
  for(const event of ['lostpointercapture','pointerup','pointercancel'])canvas.addEventListener(event,release);
  canvas.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-.35:.35)}
    else if(e.key==='Enter'){e.preventDefault();if(selected==='embodied')setDetail(!closeUp);else greet=sec;request()}
    else if(e.key==='Home'){e.preventDefault();select(selected)}
  });
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();visible=false;host.dataset.rendered='false'});
  canvas.addEventListener('webglcontextrestored',()=>{visible=true;resize();request()});
  new ResizeObserver(resize).observe(host);
  new IntersectionObserver(([entry])=>{
    if(visible!==entry.isIntersecting)last=0;
    visible=entry.isIntersecting;if(visible)request();
  }).observe(host);
  function resume(){last=0;request()}
  document.addEventListener('visibilitychange',resume);
  reduced.addEventListener('change',resume);
  resize();request();
  function navigate(value){
    progress=T.MathUtils.clamp(value,0,1);
    if(selected!=='embodied')return;
    if(staticFrame||reduced.matches||stopped)draw(performance.now(),true);
    else request();
  }
  const player={
    select,move,navigate,setDetail,
    pause(value){stopped=value;resume()},
    resumePatrol(elapsed){
      if(elapsed>0)sec=elapsed;
      resume();
    },
    metrics:()=>renderer.info.render
  };
  if(staticFrame)player.sample=t=>{sec=t;draw(performance.now(),true)};
  return player;
}
