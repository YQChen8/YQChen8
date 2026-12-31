import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import test from 'node:test';
import {AnimationMixer,LoopOnce,Vector3,Box3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {blinkAt, poseLid} from './src/blink.mjs';
import {papers} from './src/papers.mjs';
import {stride} from './src/stride.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const docs = resolve(root, process.env.BUILD_PATH || '../docs');
const html = readFileSync(resolve(docs, 'index.html'), 'utf8');
const sections = [...html.matchAll(/<article id="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)];
const articles = new Map(sections.map(([,id,body]) => [id,body]));

test('Each publication has one section, a study, a figure, a paper and its code', () => {
  assert.equal(sections.length, papers.length);
  assert.equal(articles.size, papers.length);
  for (const p of papers) {
    const article = articles.get(p.id);
    assert.ok(article, p.id);
    const title=article.match(/<p class="title"[^>]*>(.*?)<\/p>/)[1];
    assert.equal(title.replace(/<\/?span>/g,''),p.title);
    assert.doesNotMatch(title.replace(/<span>.*?<\/span>/g,''),/[a-z]-[a-z]/i);
    assert.ok(article.includes('assets/' + p.image));
    assert.ok(article.includes('https://arxiv.org/pdf/' + p.ref));
    assert.ok(article.includes('https://github.com/' + p.repo + '"'));
    assert.ok(article.includes(p.doi ? 'https://doi.org/' + p.doi : 'https://arxiv.org/abs/' + p.ref));
    assert.ok(html.includes('data-plate="' + p.id + '"'));
    assert.ok(html.includes('data-choose="' + p.id + '"'));
  }
});

test('Inference weights and the annotation editor belong to the corresponding papers', () => {
  for (const [id,path] of [['semanticflow','SemanticFlow/releases/tag/av2-v2-e17'],['meshbind','SF-Studio']]) {
    const url='https://github.com/YQChen8/'+path;
    assert.ok(articles.get(id).includes(url+'"'));
    assert.equal(sections.filter(([,slug,text])=>slug!==id && text.includes(url)).length,0);
  }
});

test('SSF-PAN links to the main implementation and its companion odometry experiment', () => {
  const pan = papers.find(p => p.id === 'ssf-pan');
  assert.equal(pan.repo, 'YQChen8/SSF-PAN');
  assert.equal(pan.doi, '10.1109/LRA.2025.3619749');
  assert.ok(articles.get(pan.id).includes('https://github.com/YQChen8/SSF-SLAM"'));
  assert.ok(!articles.has('ssf-slam'));
});

test('SFB belongs to MeshBind and appears before the next publication',()=>{
  const section=articles.get('meshbind');
  assert.match(section,/id="benchmark"[\s\S]*?src="assets\/benchmark-tour\.mp4"/);
  assert.equal((html.match(/id="benchmark"/g)||[]).length,1);
  assert.equal((html.match(/<video\b/g)||[]).length,1);
  assert.ok(section.indexOf('class="paper-figure')<section.indexOf('id="benchmark"'));
  assert.ok(html.indexOf('id="benchmark"')<html.indexOf('<article id="ssf-pan"'));
  assert.doesNotMatch(html,/href="#benchmark"|SFB 视频|SFB video/i);
  assert.equal((html.match(/class="watch"/g)||[]).length,1);
});

test('SSF-PAN and BiTrack use the local graphical abstracts at their original resolution',()=>{
  assert.doesNotMatch(html,/data-original=|with-sketch|\/intro\.png/);
  assert.equal((html.match(/class="paper-figure graphical"/g)||[]).length,2);
  for(const [id,width,height] of [['ssf-pan',2914,1612],['bitrack',1903,1066]]){
    const section=articles.get(id);
    const figure=section.match(/<figure[\s\S]*?<\/figure>/)[0];
    assert.match(figure,/图形摘要/);
    assert.match(figure,/Graphical abstract/);
    assert.doesNotMatch(figure,/Fig\.\s*\d/);
    assert.ok(figure.includes('src="assets/'+id+'.png?v='));
    assert.ok(figure.includes('width="'+width+'" height="'+height+'"'));
    const abstract=readFileSync(resolve(docs,'assets/'+id+'.png'));
    assert.deepEqual([abstract.readUInt32BE(16),abstract.readUInt32BE(20)],[width,height]);
  }
});

test('The introduction groups four research areas and points to papers',()=>{
  const bio=html.match(/<div class="bio">[\s\S]*?<\/div>\s*<\/div>\s*<div class="signature"/)[0];
  for (const area of ['3D Vision','Embodied AI','Autonomous Driving','World Models'])assert.ok(bio.includes(area));
  assert.match(html,/class="ctas">\s*<a href="#papers"[^>]*>[\s\S]*?<\/a>\s*<\/div>/);
});

test('Page anchors, scripts, font URLs and local media resolve', () => {
  const css = readFileSync(resolve(docs, 'style.css'), 'utf8');
  const js = readFileSync(resolve(docs, 'app.js'), 'utf8');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const [,id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(id), id);
  for (const [,file] of (html + css + js).matchAll(/(?:["'(])((?:assets\/[\w./-]+|(?:\.\/)?model-\w+\.js|app\.js|style\.css|favicon\.svg))(?=["')?])/g)) {
    assert.ok(existsSync(resolve(docs, file)), file);
  }
  assert.match(js, /model-\w+\.js/);
  assert.ok(html.includes('id="benchmark"'));
  const model = readFileSync(resolve(docs, 'assets/researcher.glb'));
  assert.equal(model.subarray(0,4).toString(), 'glTF');
  assert.equal(model.readUInt32LE(4), 2);
  assert.equal(model.readUInt32LE(8), model.length);
});

test('The homepage and robot links share one automatic scene without a separate player', () => {
  const hero=html.match(/<section class="hero"[\s\S]*?<\/section>/)[0];
  assert.equal((html.match(/<canvas\b/g)||[]).length,1);
  assert.equal((hero.match(/data-choose="/g)||[]).length,4);
  assert.equal((hero.match(/data-frame="/g)||[]).length,8);
  assert.match(hero,/class="specimen" id="embodied"/);
  assert.match(hero,/class="tool motion"/);
  assert.doesNotMatch(hero,/data-cue=|type="range"|aria-controls="navigation"|class="nav-story"|class="tour-launch"|class="detail-camera"/);
  assert.doesNotMatch(html,/href="#embodied"/);
  for(const f of ['0','1','2','3','4','5','6','7','clearance']){
    const webp=readFileSync(resolve(docs,'assets/tour/'+f+'.webp'));
    assert.equal(webp.subarray(8,12).toString(),'WEBP');
  }
});

const bytes=readFileSync(resolve(docs,'assets/researcher.glb'));
const raw=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length);
const doc=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString());
test('Researcher, plinth and wheeled robot are children of a single self-contained scene',()=>{
  assert.equal(doc.scenes.length,1);
  assert.equal(doc.scenes[0].nodes.length,1);
  const root=doc.nodes[doc.scenes[0].nodes[0]];
  assert.deepEqual(root.children.map(n=>doc.nodes[n].name).sort(),['Crossing','Plinth','Scout','body']);
  assert.ok(doc.buffers.every(b=>!b.uri));
  assert.ok(!doc.images&&!doc.textures);
  const clips=Object.fromEntries(doc.animations.map(c=>[c.name,c]));
  assert.deepEqual(Object.keys(clips).sort(),['Idle','Navigation','Patrol','Wave']);
  const targets=new Set(clips.Navigation.channels.map(c=>doc.nodes[c.target.node].name));
  for(const id of ['head','leftLid','rightLid','Scout','Lift','Chest','Visor','LeftArm','RightArm','LeftElbow','RightElbow','Coat','sensor'])
    assert.ok(targets.has(id),id);
  for(const wheel of ['LeftFront','LeftRear','RightFront','RightRear']){
    assert.ok(targets.has('Steer'+wheel));
    assert.ok(targets.has('Drive'+wheel));
  }
});

test('The animated robot bends under the bar, then rises across from its starting point',async()=>{
  const {scene,animations}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(raw,'');
  const model=n=>scene.getObjectByName(n);
  const nav=animations.find(a=>a.name==='Navigation');
  assert.equal(nav.duration,11);
  const mixer=new AnimationMixer(scene);
  const action=mixer.clipAction(nav);
  action.setLoop(LoopOnce,1);action.clampWhenFinished=true;
  action.play();action.paused=true;
  const at=t=>{
    action.time=t;mixer.update(0);scene.updateMatrixWorld(true);
    return {centre:model('Scout').getWorldPosition(new Vector3()),
      height:new Box3().setFromObject(model('Visor'),true).max.y,
      lift:model('Lift').scale.y,gaze:model('head').rotation.y};
  };
  const start=at(0),toward=at(2),around=at(4.35),under=at(6),end=at(11);
  assert.ok(start.centre.x>1&&end.centre.x< -1);
  assert.ok(around.centre.z>1.47&&under.centre.z>1.1);
  assert.ok(under.height<1.56&&under.lift<.25);
  assert.ok(end.height>under.height+.16&&start.height>under.height+.16);
  assert.ok(toward.gaze>.25&&end.gaze<-.25);
  const back=at(6);
  assert.ok(back.centre.distanceTo(under.centre)<1e-5);
  assert.ok(Math.abs(under.height-back.height)<1e-5);
});

const close = (a,b) => assert.ok(Math.abs(a-b)<1e-8, `${a} vs ${b}`);

test('The homepage loop keeps the person and robot in sync in both directions',async()=>{
  const {scene,animations}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(raw,'');
  const at=n=>scene.getObjectByName(n);
  const mixer=new AnimationMixer(scene);
  const loop=animations.find(a=>a.name==='Patrol');
  assert.equal(loop.duration,22);
  const action=mixer.clipAction(loop).setLoop(LoopOnce,1);
  action.paused=true;action.clampWhenFinished=true;action.play();
  const sample=t=>{
    action.time=t;mixer.update(0);scene.updateMatrixWorld(true);
    return {
      x:at('Scout').position.x,y:at('sensor').position.y,turn:at('head').rotation.y,
      lid:at('leftLid').morphTargetInfluences[2],lift:at('Lift').scale.y,
      pose:doc.nodes.flatMap(({name})=>at(name).matrixWorld.elements)
    };
  };
  const first=sample(0),launch=sample(.59),bend=sample(6.05),greet=sample(10.42);
  const reverse=sample(14.94),last=sample(22);
  assert.ok(at('Scout').scale.x>=1.3);
  assert.ok(first.x>1&&greet.x< -1&&last.x>1);
  assert.ok(launch.y-first.y>.12&&greet.y-first.y>.12);
  assert.ok(launch.turn>.24&&greet.turn<-.25&&greet.lid>.9);
  assert.ok(bend.lift<.23&&reverse.lift<.23);
  assert.ok(first.pose.every((v,i)=>Math.abs(v-last.pose[i])<.00001));
});

test('Each independent eyelid has three compatible shapes and a smooth close', () => {
  const raw=readFileSync(resolve(docs,'assets/researcher.glb'));
  const gltf=JSON.parse(raw.subarray(20,20+raw.readUInt32LE(12)).toString());
  for(const side of ['left','right']){
    const eye=gltf.nodes.find(node=>node.name===side+'Eye');
    const lid=gltf.nodes.find(node=>node.name===side+'Lid');
    assert.ok(eye.children.includes(gltf.nodes.indexOf(lid)));
    const mesh=gltf.meshes[lid.mesh];
    assert.deepEqual(mesh.weights,[0,0,0]);
    const part=mesh.primitives[0];
    assert.equal(part.targets.length,3);
    for(const key of ['POSITION','NORMAL'])for(const shape of part.targets){
      assert.equal(gltf.accessors[shape[key]].count,gltf.accessors[part.attributes[key]].count);
    }
  }
  const weights=[0,0,0];
  for(let i=0;i<=100;i++){
    const t=i/100;
    poseLid(weights,t);
    assert.ok(weights.every(v=>v>=0&&v<=1));
    assert.ok(weights.reduce((n,v)=>n+v,0)<=1+1e-8);
    close(.2*weights[0]+.6*weights[1]+weights[2],t);
  }
  for(const [hold,fall] of [[.023,.098],[.055,.121]]){
    assert.equal(blinkAt(0,hold,fall),1);
    assert.equal(blinkAt(-hold,hold,fall),1);
    assert.equal(blinkAt(hold+fall+.005,hold,fall),0);
    close(blinkAt(hold+fall/2,hold,fall),.5);
  }
});

test('Keep the selected industry and education entries below the papers in both languages', () => {
  const industry = html.match(/<section id="industry"[\s\S]*?<\/section>/)[0];
  const education = html.match(/<section id="education"[\s\S]*?<\/section>/)[0];
  assert.ok(html.indexOf('id="bitrack"') < html.indexOf('id="industry"'));
  assert.ok(html.indexOf('id="industry"') < html.indexOf('id="education"'));
  const entries = section => [...section.matchAll(/<li id="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(entries(industry), ['robotics', 'huawei']);
  for (const item of ['某具身智能公司', '感知', '激光雷达导航避障', '肢体姿态', '手肘', 'LiDAR', 'elbow',
    '华为技术有限公司', '云核心', 'Java', 'Dongguan', 'intern', '2019 年 7–10 月', 'Jul – Oct 2019'])
    assert.ok(industry.includes(item), item);
  assert.deepEqual(entries(education), ['phd', 'lab', 'bachelors']);
  for (const item of ['博士在读', 'PhD student', '实验室工程师', 'Laboratory engineer', '学士', 'Bachelor'])
    assert.ok(education.includes(item), item);
  const ids=[...html.matchAll(/data-edit-id="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size, ids.length);
});

test('Decorative motion reuses the paper anchors without extra canvases or controls',()=>{
  const guide=html.match(/<div class="guide"[^>]*>[\s\S]*?<\/div>/)?.[0];
  assert.match(guide,/aria-hidden="true"/);
  assert.match(guide,/mask="url\(#samples\)"/);
  assert.match(guide,/class="orbit"/);
  const lines=[...html.matchAll(/<g data-leader="([^"]+)">([\s\S]*?)<\/g>/g)];
  assert.deepEqual(lines.map(([,id])=>id),papers.map(p=>p.id));
  for(const [,,group] of lines){
    assert.equal((group.match(/<path/g)||[]).length,2);
    assert.match(group,/class="signal" pathLength="1"/);
  }
  const css=readFileSync(resolve(docs,'style.css'),'utf8');
  assert.match(css,/prefers-reduced-motion:\s*no-preference/);
  assert.match(css,/animation-play-state:paused/);
});

test('The floating paper index and original figures follow the publication order',()=>{
  const index=html.match(/<div class="paper-index"[\s\S]*?<\/div>/)?.[0];
  assert.deepEqual([...index.matchAll(/href="#([^"]+)"/g)].map(([,id])=>id),papers.map(p=>p.id));
  const drawings=['returns-flow','walker','drive','rejoin'];
  for(const [i,p] of papers.entries()){
    const article=articles.get(p.id);
    const figure=article.match(/<figure class="paper-figure[\s\S]*?<\/figure>/)[0];
    assert.ok(figure.includes(`width="${p.width}" height="${p.height}"`));
    assert.equal(figure.match(/<img /g).length,1);
    assert.doesNotMatch(figure,/class="diagram"/);
    assert.match(article,/<svg class="diagram" aria-hidden="true"/);
    assert.ok(article.includes('class="'+drawings[i]+'"'));
  }
});

test('The MeshBind illustration has a continuous, periodic walking cycle',()=>{
  const poses=new Set();
  for(let i=0;i<48;i++){
    const t=i*Math.PI/24;
    const path=stride(t);
    assert.equal(path,stride(t+Math.PI*2));
    assert.doesNotMatch(path,/NaN|undefined|Infinity/);
    poses.add(path);
  }
  assert.equal(poses.size,48);
  assert.equal((articles.get('meshbind').match(/class="walker/g)||[]).length,3);
});

test('The SFB diagram highlights exactly 0.45 percent of a normalized point grid',()=>{
  const diagram=articles.get('meshbind').match(/<svg class="frequency"[\s\S]*?<\/svg>/)[0];
  const [,w,h]=diagram.match(/viewBox="0 0 (\d+) (\d+)"/).map(Number);
  const [,dx,dy]=diagram.match(/id="point-grid" width="(\d+)" height="(\d+)"/).map(Number);
  const centers=[...diagram.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="1.9"/g)];
  assert.equal(new Set(centers.map(([,x,y])=>x+','+y)).size,9);
  for(const [,x,y] of centers){
    assert.ok(+x>0&&+x<w&&+y>0&&+y<h);
    assert.equal(x%dx,dx/2);
    assert.equal(y%dy,dy/2);
  }
  assert.equal(centers.length*100/((w/dx)*(h/dy)),.45);
});

test('The paper illustrations are optional and share one figure viewer',()=>{
  assert.equal((html.match(/<dialog /g)||[]).length,1);
  for(const cls of ['tool figure-next','tool figure-prev','zoom-toggle','tool reading-motion']){
    assert.ok(html.includes(`class="${cls}"`),cls);
  }
  assert.match(html,/class="figure-position" aria-live="polite"/);
  for(const cls of ['diagram passage','diagram layers','landscape']){
    assert.ok(html.includes(`class="${cls}" aria-hidden="true"`));
  }
});
