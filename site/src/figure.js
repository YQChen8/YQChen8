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
  if(!robot||!head||!eyes.every(Boolean)||!['Navigation','Patrol','Wave','Idle'].every(k=>clips.has(k)))
    throw Error('Incomplete character and robot scene');
  // One clock keeps the gaze, eyelids, wheels and torso in sync.
  const clip=clips.get('Patrol');
  const action=mixer.clipAction(clip).setLoop(LoopOnce,1);
  action.clampWhenFinished=true;
  action.paused=true;
  action.play();
  function pose(sec){
    action.time=sec%clip.duration;
    mixer.update(0);
    for(const eye of eyes)eye.visible=eye.morphTargetInfluences.some(w=>w>.00001);
  }
  const travel=clips.get('Navigation').tracks.find(t=>t.name==='Scout.position');
  return {scene,head,eyes,robot,pose,travel,sensor:find('sensor')};
}
