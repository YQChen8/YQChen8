import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { buildSync, transformSync } from 'esbuild';
import { body,logo } from './src/view.mjs';
import { papers } from './src/papers.mjs';

const project=dirname(fileURLToPath(import.meta.url));
const docs=resolve(project,process.env.BUILD_PATH || '../docs');
const isFile=process.argv[2]==='--portable';
const asText=path=>readFileSync(path,'utf8');
const hash=data=>createHash('sha256').update(data).digest('hex').slice(0,10);
const mime={webp:'image/webp',glb:'model/gltf-binary',png:'image/png',jpg:'image/jpeg',mp4:'video/mp4',woff2:'font/woff2'};
const asset=name=>{
  const file=resolve(docs,'assets',name);
  if(!existsSync(file))throw Error('Missing asset '+name);
  const src='assets/'+name;
  if(!isFile)return (['researcher.glb','model.png','ssf-pan.png','bitrack.png'].includes(name)||name.startsWith('tour/'))?src+'?v='+hash(readFileSync(file)):src;
  return 'data:'+mime[name.split('.').at(-1)]+';base64,'+readFileSync(file).toString('base64');
};
mkdirSync(docs,{recursive:true});
for(const p of papers){
  if(!/^([a-z0-9-]+)$/.test(p.id) || !p.repo.includes('/') || !p.ref)throw Error('Check '+p.id);
}
const css=transformSync(['style.css','responsive.css','reading.css'].map(f=>asText(resolve(project,'src',f))).join('\n'),
    {loader:'css',minify:true,target:'es2020'}).code;
const inlineCss=css.replace(/assets\/fonts\/([-\w.]+\.woff2)/g,(_,file)=>asset('fonts/'+file));
const js=buildSync({
  absWorkingDir:project,
  entryPoints:['src/app.js'],format:isFile?'iife':'esm',platform:'browser',bundle:true,
  splitting:!isFile,chunkNames:'model-[hash]',outdir:docs,
  minify:true,charset:'utf8',legalComments:'none',target:'es2020',write:false
}).outputFiles;
const main=js.find(f=>f.path.endsWith('/app.js'));
if(!main)throw Error('No browser entry');
if(!isFile){
  // Three.js bundles GLSL in template literals with trailing spaces.
  for(const script of js)writeFileSync(script.path,script.text.replace(/[ \t]+$/gm,''));
  for(const name of readdirSync(docs)){
    if(!/^model-[A-Z0-9]{8}\.js$/.test(name))continue;
    const path=resolve(docs,name);
    if(!js.some(script=>script.path===path))unlinkSync(path);
  }
  writeFileSync(resolve(docs,'style.css'),css);
  writeFileSync(resolve(docs,'favicon.svg'),logo(42));
  writeFileSync(resolve(docs,'.nojekyll'),'');
}
const script=isFile?`<script>${main.text.replace(/<\/script/gi,'<\\/script')}</script>`:
  `<script type="module" src="app.js?v=${hash(main.contents)}"></script>`;
const meta=isFile?`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; media-src data: blob:; script-src 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'unsafe-inline'; font-src data:; base-uri 'none'; object-src 'none'">`:
  `<meta property="og:title" content="Yinqi Chen · 3D vision and embodied AI">
  <meta property="og:description" content="3D vision, embodied AI, autonomous driving and world models. Research papers, implementations and interactive illustrations.">
  <meta property="og:type" content="website"><meta property="og:image" content="https://yqchen8.github.io/YQChen8/assets/model.png">`;
const styles=isFile?'<style>'+inlineCss+'</style>':`<link rel="stylesheet" href="style.css?v=${hash(css)}">`;
const icon=isFile?'data:image/svg+xml,'+encodeURIComponent(logo(42)):'favicon.svg';
const notices=isFile?'\n<!--\n'+asText(resolve(docs,'assets/NOTICE.txt')).replaceAll('--','––')+'\n-->\n':'';
const attrs=isFile?' data-edit-key="yqchen8-research" data-export-name="Yinqi-Chen"':'';
const html=`<!doctype html>
<html lang="zh-CN" data-theme="light"${attrs}>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#fbfbfd">
  <meta name="referrer" content="no-referrer">
  <meta name="description" content="Yinqi Chen 陈胤淇, PhD student at SUSTech. 3D vision, LiDAR scene flow, autonomous driving, world models and embodied AI.">
  ${meta}
  <link rel="icon" href="${icon}">
  <title>陈胤淇 · 三维视觉与具身智能</title>
  ${styles}
</head>
${body(asset,isFile).replace(/^[ \t]+$/gm,'')}
  ${script}${notices}
</body>
</html>\n`;
const target=isFile?resolve(process.argv[3]||'Yinqi-Chen.html'):resolve(docs,'index.html');
writeFileSync(target,html);
console.log('Built',isFile?'offline':'site',Buffer.byteLength(html),'HTML bytes',js.map(f=>[f.path.split('/').at(-1),f.contents.length]));
