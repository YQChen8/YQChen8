import * as T from 'three';
import {createModel} from './diorama.js';
import {V} from './shapes.js';
import {blinkAt,poseLid} from './blink.mjs';

// [target x, y, z, visible height, azimuth, elevation] for the four studies.
const overview=[.03,1.746,0,5.14,.169,.139];
const stops={
  semanticflow:[0,.324,0,4.81,-.324,.649],
  meshbind:[0,1.923,0,4.86,.432,.144],
  'ssf-pan':[0,.439,0,4.8,.717,.511],
  bitrack:[0,.39,0,4.8,-.211,.367]
};
const anchors={
  semanticflow:[-.506,1.346,.402],meshbind:[1.191,2.636,.483],
  'ssf-pan':[-.838,.322,.809],bitrack:[.79,.272,.753]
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
  let visible=true,drag=null,inertia=0,stopped=staticFrame,first=performance.now();
  let width=0,height=0,selected='';
  let gazeX=0,gazeY=0,aimX=0,aimY=0;
  let greet=-10;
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
    const jump=stopped || reduced.matches;
    const dt=Math.min(.075,(t-last)/1000||.016);
    if(!force && !drag && dt<.033 && !jump){request();return}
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
    const sec=jump?0:(t-first)/1000;
    const idle=jump||selected||drag?0:Math.sin(sec*.57)*.041;
    const [x,y,z,span,az,el]=pose;
    const vertical=span*Math.max(1,.81/camera.aspect);
    const dist=(vertical/2)/Math.tan(camera.fov*Math.PI/360);
    focus.set(x,y,z);
    camera.position.set(Math.sin(az+idle)*Math.cos(el), Math.sin(el), Math.cos(az+idle)*Math.cos(el)).multiplyScalar(dist).add(focus);
    camera.lookAt(focus);
    camera.updateMatrixWorld();
    const follow=jump || selected || drag ? 0 : 1;
    const ease=jump?1:1-Math.exp(-6*dt);
    gazeX+=(aimX*follow-gazeX)*ease;
    gazeY+=(aimY*follow-gazeY)*ease;
    const since=sec-greet;
    const nod=jump||since>1.1?0:Math.sin(since*10)*Math.exp(-3.2*since);
    model.head.rotation.set(-.017+.01*Math.sin(sec*1.17)+gazeY*.088+.183*nod,
      .062+Math.sin(sec*.86)*.034+gazeX*.19,.039+.008*Math.sin(sec*1.32));
    const blink=jump?0:blinkAt((sec+1.15)%5.12-.148,.023,.098);
    const wink=jump?0:blinkAt(since-.176,.055,.121);
    for(const lid of model.eyes){
      const closure=lid.name==='leftLid'?Math.max(wink,blink):blink;
      lid.visible=closure>0;
      poseLid(lid.morphTargetInfluences,closure);
    }
    model.update(sec);
    renderer.render(scene,camera);
    if(!selected){
      const projected={};
      for(const [id,pt] of Object.entries(anchors)){
        normal.set(...pt).project(camera);
        projected[id]=[(normal.x+1)*width/2,(1-normal.y)*height/2];
      }
      update(projected,selected,width,height);
    }
    host.dataset.rendered='true';
    if(!jump || changing)request();
  }
  function request(){
    if(!visible || document.hidden || raf || staticFrame)return;
    raf=requestAnimationFrame(t=>{raf=0;draw(t)});
  }
  function select(id=''){
    const from=selected;
    selected=stops[id]?id:'';
    model.select(selected);
    if(from!==selected){
      if(!staticFrame&&!stopped&&!reduced.matches)canvas.animate?.(
        [{opacity:.04},{opacity:1}],{duration:310,easing:'ease-out'});
      pose=[...(stops[selected] || overview)];
      if(!staticFrame && !stopped && !reduced.matches)pose[4]-=.23;
    }
    goal=[...(stops[selected] || overview)];
    inertia=0;
    const tau=2*Math.PI;
    goal[4]+=Math.round((pose[4]-goal[4])/tau)*tau;
    if(staticFrame)draw(performance.now(),true);
    else request();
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
  function release(e) {
    if(!drag || e.pointerId!==drag.pointer)return;
    if(e.timeStamp-drag.t>90)inertia=0;
    if(e.type==='pointerup' && !selected && Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<5){
      greet=(performance.now()-first)/1000;
      inertia=0;
    }
    drag=null;host.dataset.dragging='false';request();
  }
  for(const event of ['lostpointercapture','pointerup','pointercancel'])canvas.addEventListener(event,release);
  canvas.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-.35:.35)}
    else if(e.key==='Enter'){e.preventDefault();greet=(performance.now()-first)/1000;request()}
    else if(e.key==='Home'){e.preventDefault();select(selected)}
  });
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();visible=false;host.dataset.rendered='false'});
  canvas.addEventListener('webglcontextrestored',()=>{visible=true;resize();request()});
  new ResizeObserver(resize).observe(host);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)request()}).observe(host);
  document.addEventListener('visibilitychange',request);
  reduced.addEventListener('change',request);
  resize();request();
  return {select,move,pause(value){stopped=value;request()},metrics:()=>renderer.info.render};
}

export {workbench} from './workbench.js';
