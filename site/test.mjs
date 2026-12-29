import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import test from 'node:test';
import {Vector3,Box3} from 'three';
import {arm,gripLocal,hinge,maxAngle,poseAt,shoulder,toWrist,travel} from './src/mechanism.mjs';
import {blinkAt, poseLid} from './src/blink.mjs';
import {papers} from './src/papers.mjs';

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
    assert.ok(article.includes(p.title));
    assert.ok(article.includes('assets/' + p.image));
    assert.ok(article.includes('https://arxiv.org/pdf/' + p.ref));
    assert.ok(article.includes('https://github.com/' + p.repo + '"'));
    assert.ok(article.includes(p.doi ? 'https://doi.org/' + p.doi : 'https://arxiv.org/abs/' + p.ref));
    assert.ok(html.includes('data-plate="' + p.id + '"'));
    assert.ok(html.includes('data-choose="' + p.id + '"'));
  }
});

test('SSF-PAN links to the main implementation and its companion odometry experiment', () => {
  const pan = papers.find(p => p.id === 'ssf-pan');
  assert.equal(pan.repo, 'YQChen8/SSF-PAN');
  assert.equal(pan.doi, '10.1109/LRA.2025.3619749');
  assert.ok(articles.get(pan.id).includes('https://github.com/YQChen8/SSF-SLAM"'));
  assert.ok(!articles.has('ssf-slam'));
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

test('The interactive workbench is separate from publications and includes offline poses', () => {
  const panel = html.match(/<section id="embodied"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(panel);
  assert.ok(panel.includes('data-degrees="'+maxAngle+'"'));
  assert.ok(panel.includes('data-centimetres="'+travel*10+'"'));
  assert.equal((panel.match(/data-pose=/g)||[]).length, 12);
  for (const kind of ['door','drawer']) {
    for (let i=0;i<=100;i+=20) {
      const file='assets/arm/'+kind+'-'+i+'.webp';
      assert.ok(panel.includes(file));
      const photo=readFileSync(resolve(docs,file));
      assert.equal(photo.subarray(8,12).toString(),'WEBP');
    }
  }
  const upcoming = panel.match(/<div id="artipan"[^>]*>(.*?)<\/div>/)?.[1];
  assert.match(upcoming, /ArtiPan/);
  assert.doesNotMatch(upcoming, /href|arxiv|DOI/i);
  for (const article of articles.values()) assert.doesNotMatch(article, /ArtiPan/i);
});

const close = (a,b) => assert.ok(Math.abs(a-b)<1e-8, `${a} vs ${b}`);
const up = new Vector3(0,1,0);

test('At every opening the same jaws follow the handle, with two rigid links and a moving wrist', () => {
  const start=hinge.clone().add(gripLocal);
  for (const kind of ['door','drawer']) {
    let previous;
    for (let i=0;i<=200;i++) {
      const t=i/200;
      const {elbow,wrist,contact,normal,yaw,pivot,baseYaw}=poseAt(kind,t);
      close(elbow.distanceTo(shoulder),arm[0]);
      close(elbow.distanceTo(wrist),arm[1]);
      close(wrist.clone().addScaledVector(normal,-toWrist).distanceTo(contact),0);
      close(contact.clone().sub(pivot).applyAxisAngle(up,-yaw).distanceTo(gripLocal),0);
      close(wrist.clone().sub(shoulder).applyAxisAngle(up,-baseYaw).z,0);
      if(kind==='door') {
        close(contact.distanceTo(hinge),gripLocal.length());
        close(normal.angleTo(new Vector3(0,0,1)),t*maxAngle*Math.PI/180);
        close(pivot.distanceTo(hinge),0);
      } else {
        close(contact.x,start.x);
        close(contact.y,start.y);
        close(contact.z-start.z,travel*t);
        close(normal.z,1);
        close(yaw,0);
      }
      if(previous)assert.ok(previous.distanceTo(elbow)<.03);
      previous=elbow;
    }
  }
});

test('Sampled links and joints clear the moving panel, drawer tray, housing and table', () => {
  // Conservative envelopes for the parts in workbench.js, in their own local frames.
  const housing=new Box3(new Vector3(-.008,.12,-1.535),new Vector3(2.03,1.85,-.015));
  const panel=new Box3(new Vector3(.01,-.70,-.081),new Vector3(1.76,.70,.088));
  const tray=new Box3(new Vector3(.15,.26,-1.35),new Vector3(1.86,1.10,0));
  for(const kind of ['door','drawer']) for(let i=0;i<=200;i++){
    const t=i/200;
    const {elbow,wrist,pivot,yaw}=poseAt(kind,t);
    const check=(point,radius)=>{
      const local=point.clone().sub(pivot).applyAxisAngle(up,-yaw);
      assert.ok(point.y>radius);
      assert.ok(housing.distanceToPoint(point)>radius);
      assert.ok(panel.distanceToPoint(local)>radius,kind+' panel at '+t);
      if(kind==='drawer'){
        const offset=point.clone().sub(new Vector3(0,0,t*travel));
        assert.ok(tray.distanceToPoint(offset)>radius);
      }
    };
    check(shoulder,.41);
    check(elbow,.35);
    check(wrist,.24);
    for(let j=0;j<=40;j++){
      check(shoulder.clone().lerp(elbow,j/40),.34);
      check(elbow.clone().lerp(wrist,j/40),.31);
    }
  }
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
