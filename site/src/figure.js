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
  const {scene}=await loader.parseAsync(data,'');
  const head=scene.getObjectByName('head');
  const eyes=['leftEye','rightEye'].map(name=>{
    const root=scene.getObjectByName(name);
    return {root,y0:root.position.y};
  });
  // Soft contact shadows are baked into the vertex colours. The narrow
  // striped highlights on the receiver should still move with the camera.
  return {scene,head,eyes};
}
