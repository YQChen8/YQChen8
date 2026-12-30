import {AnimationMixer,LoopOnce} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';

// The portfolio file embeds the same GLB as the live site, so opening it
// from disk requires no network access or file URL permissions.
export async function researcher(source) {
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  let data;
  if(source.startsWith('data:')){
    const binary=atob(source.slice(source.indexOf(',')+1));
    data=new Uint8Array(binary.length);
    for(let i=0;i<data.length;i++)data[i]=binary.charCodeAt(i);
    data=data.buffer;
  }else{
    const response=await fetch(source);
    if(!response.ok)throw Error('Character could not be loaded');
    data=await response.arrayBuffer();
  }
  const {scene,animations}=await loader.parseAsync(data,'');
  const find=name=>scene.getObjectByName(name);
  const head=find('head'),robot=find('Scout');
  const eyes=['leftLid','rightLid'].map(find);
  const mixer=new AnimationMixer(scene);
  const clips=new Map(animations.map(a=>[a.name,a]));
  if(!robot||!head||!eyes.every(Boolean)||!['Navigation','Wave','Idle'].every(k=>clips.has(k)))
    throw Error('Incomplete character and robot scene');
  let action;
  // A single time controls the person's gaze, both eyelids, the steering,
  // the telescopic torso and the crossing. Scrubbing never starts a second clock.
  function sample(name,time){
    const clip=clips.get(name);
    if(action?.getClip()!==clip){
      action?.stop();
      action=mixer.clipAction(clip).setLoop(LoopOnce,1);
      action.clampWhenFinished=true;
      action.paused=true;
      action.play();
    }
    action.time=time;
    mixer.update(0);
    for(const eye of eyes)eye.visible=eye.morphTargetInfluences.some(w=>w>.00001);
  }
  function pose(sec,since,progress){
    if(progress!==null)sample('Navigation',progress*clips.get('Navigation').duration);
    else if(since>=0&&since<clips.get('Wave').duration)sample('Wave',since);
    else sample('Idle',sec%clips.get('Idle').duration);
  }
  const travel=clips.get('Navigation').tracks.find(t=>t.name==='Scout.position');
  return {scene,head,eyes,robot,pose,travel};
}
