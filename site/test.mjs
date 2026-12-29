import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import test from 'node:test';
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
