import {connectPatrol} from './controls.js';
import {connectReader} from './reading.js';
import {connectGallery} from './gallery.js';

const root=document.documentElement;
const one=(q,base=document)=>base.querySelector(q);
const all=(q,base=document)=>Array.from(base.querySelectorAll(q));
const cn=()=>root.lang==='zh-CN';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const dark=matchMedia('(prefers-color-scheme: dark)');
const pref=k=>{try{return localStorage.getItem('yqc-papers:'+k)}catch{return null}};
function remember(k,value){try{localStorage.setItem('yqc-papers:'+k,value)}catch{}}
const url=new URL(location.href);
const langBtn=one('.lang'),hero=one('.hero'),model=one('.model');
const ids=all('.tag').map(b=>b.dataset.choose);
const viewer=one('#viewer'), notice=one('#notice');
const canvas=one('.model canvas');
const originalLabel={zh:canvas.dataset.zh,en:canvas.dataset.en};
const patrol=connectPatrol(hero);
let stage, reader, current='', paused=false, timer;
let theme=pref('theme');
function tell(msg){
  notice.textContent=msg;clearTimeout(timer);
  timer=setTimeout(()=>{notice.textContent=''},2200);
}
function setLang(lang){
  root.lang=lang==='en'?'en':'zh-CN';
  document.title=cn()?'陈胤淇 · 三维视觉与具身智能':'Yinqi Chen · 3D Vision & Embodied AI';
  langBtn.textContent=cn()?'EN':'中文';
  langBtn.setAttribute('aria-label',cn()?'Switch to English':'切换到中文');
  langBtn.lang=cn()?'en':'zh-CN';
  all('[data-zh][data-en]').forEach(el=>el.setAttribute('aria-label',el.dataset[cn()?'zh':'en']));
  motionLabel();
  one('video').setAttribute('aria-label',cn()?'SUScape-Flow 基准平台演示':'SUScape-Flow Benchmark tour');
}
function setMode(){
  root.dataset.theme=theme|| (dark.matches?'dark':'light');
  one('meta[name="theme-color"]').content=root.dataset.theme==='dark'?'#141719':'#fbfbfd';
  one('.theme').setAttribute('aria-pressed',String(root.dataset.theme==='dark'));
}
langBtn.onclick=()=>{setLang(cn()?'en':'zh-CN');remember('lang',root.lang)};
one('.theme').onclick=()=>{theme=root.dataset.theme==='dark'?'light':'dark';setMode();remember('theme',theme)};
dark.addEventListener('change',setMode);
setLang(url.searchParams.get('lang') || pref('lang') || (root.hasAttribute('data-edit-key')?root.lang:/^zh/i.test(navigator.language)?'zh-CN':'en'));
setMode();

function choose(id,focus=false){
  if(!ids.includes(id))id='';
  current=id;
  hero.dataset.focus=current;
  const title=one('[data-paper="'+id+'"] h2')?.textContent;
  canvas.dataset.zh=title?title+' 三维原理示意。左右方向键旋转，Home 键复位。':originalLabel.zh;
  canvas.dataset.en=title?title+' illustration. Use arrow keys to rotate and Home to reset.':originalLabel.en;
  canvas.setAttribute('aria-label',canvas.dataset[cn()?'zh':'en']);
  for(const el of all('.plate'))el.hidden=el.dataset.plate!==current;
  one('.bio').hidden=!!current;
  hero.setAttribute('aria-labelledby',id?'study-'+id:'name');
  all('.close-up').forEach(el=>{el.hidden=el.dataset.paper!==current});
  all('[data-choose]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.choose===current)));
  if(!id)still();
  patrol.select(!id);
  stage?.select(id);
  if(focus){
    const target=one(current?'.close-up:not([hidden]) h2':'.bio h1');
    target.tabIndex=-1;
    target.focus({preventScroll:true});
  }
  if(current && hero.getBoundingClientRect().top< -56)hero.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
}
all('.tag').forEach(el=>el.onclick=e=>choose(current===el.dataset.choose?'':el.dataset.choose,e.detail===0));
all('.back').forEach(el=>el.onclick=e=>choose('',e.detail===0));
all('.next,.previous').forEach(el=>el.onclick=e=>{
  const step=el.classList.contains('next')?1:-1;
  choose(ids[(ids.indexOf(current)+ids.length+step)%ids.length],e.detail===0);
});
one('.reset').onclick=()=>choose('');
function motionLabel(){
  root.toggleAttribute('data-paused',paused);
  for(const el of all('.motion,.reading-motion')){
    el.setAttribute('aria-label',paused?(cn()?'继续动画':'Resume motion'):(cn()?'暂停动画':'Pause motion'));
    el.setAttribute('aria-pressed',String(paused));
  }
  reader?.sync();
}
for(const button of all('.motion,.reading-motion')){
  button.onclick=()=>{paused=!paused;stage?.pause(paused);patrol.pause(paused);motionLabel()};
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && current && !viewer.open && !document.body.classList.contains('editing'))choose('',true);
});

const tagNodes=all('.tag').map(btn=>{
  const group=one('[data-leader="'+btn.dataset.choose+'"]');
  return {btn,id:btn.dataset.choose,dot:one('circle',group),path:one('path',group),signal:one('.signal',group)};
});
let tagBounds=[];
function layoutLeaders(){
  const rect=one('.object').getBoundingClientRect();
  tagBounds=tagNodes.map(({btn})=>{
    const b=btn.getBoundingClientRect(),right=b.x-rect.x>rect.width/2;
    return {x:(right?b.left:b.right)-rect.x,y:(b.top+b.bottom)/2-rect.y,right};
  });
}
function project(points,selected){
  if(selected)return;
  tagNodes.forEach(({id,dot,path,signal},i)=>{
    const [x,y]=points[id].map(Math.round);
    const start=tagBounds[i];
    const gap=Math.max(2,Math.min(23,Math.abs(start.x-x)*.32));
    const elbow=start.right?start.x-gap:start.x+gap;
    const d=`M${start.x} ${start.y} L${elbow} ${start.y} L${x} ${y}`;
    if(path.getAttribute('d')!==d){
      path.setAttribute('d',d);signal.setAttribute('d',d);
      dot.setAttribute('cx',x);dot.setAttribute('cy',y);
    }
  });
}
function still(){
  const {width:w,height:h}=one('.object').getBoundingClientRect();
  const scale=Math.min(w/650,h/610);
  const initial=[[256,336],[438,187],[189,527],[487,508]];
  layoutLeaders();
  project(Object.fromEntries(ids.map((id,i)=>[id,[w/2+scale*(initial[i][0]-325),h/2+scale*(initial[i][1]-305)]])),'');
}
still();
new ResizeObserver(still).observe(one('.object'));
document.fonts.ready.then(still);
async function load3D(){
  // A slow WebGL download must not leave the opening pose on screen.
  // On fast connections the extra images are never requested.
  const waiting=setTimeout(()=>{
    hero.dataset.waiting='true';
    patrol.setRenderer(null);
  },1350);
  try{
    if(!canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'}))throw Error('Static illustrations');
    const {stage:init}=await import('./scene.js');
    stage=await init(model,project);
    if(current)stage.select(current);
    if(paused)stage.pause(true);
    hero.dataset.interactive='true';
    patrol.setRenderer(stage);
  } catch {
    hero.dataset.interactive='false';
    model.dataset.rendered='false';
    canvas.tabIndex=-1;
    canvas.setAttribute('aria-hidden','true');
    patrol.setRenderer(null);
  }finally{clearTimeout(waiting);delete hero.dataset.waiting}
}
load3D();

// Keep the decorative sweep and pulses in step with the patrol controls,
// including while WebGL is loading or the rendered fallback is playing.
let onscreen=true;
function syncDecoration(){
  root.toggleAttribute('data-idle',!onscreen||document.hidden||viewer.open);
}
new IntersectionObserver(([entry])=>{
  onscreen=entry.isIntersecting;
  syncDecoration();
}).observe(hero);
document.addEventListener('visibilitychange',syncDecoration);
viewer.addEventListener('close',syncDecoration);

reader=connectReader(reduced);
connectGallery(viewer,reduced,syncDecoration);

function filter(flag,announce=true) {
  const articles=all('#papers article');
  for(const b of all('[data-filter]'))b.setAttribute('aria-pressed',String(b.dataset.filter===flag));
  for(const a of articles)a.hidden=flag!=='all'&&a.dataset.category!==flag;
  if(one('#meshbind').hidden)one('#benchmark video').pause();
  const n=articles.filter(a=>!a.hidden).length;
  reader.changed(announce);
  if(announce)tell(cn()?`显示 ${n} 篇论文`:`${n} ${n===1?'paper':'papers'} shown`);
}
all('[data-filter]').forEach(b=>b.onclick=()=>filter(b.dataset.filter));
function reveal(hash){
  const id=hash.replace(/^#/,'');
  const restore=id==='benchmark'&&one('#meshbind').hidden;
  if(restore||(ids.includes(id)&&document.getElementById(id).hidden))filter('all',false);
  if(restore)one('#benchmark').scrollIntoView({block:'start',behavior:'instant'});
  if((id==='embodied'||id==='top')&&current)choose('');
}
all('a[href^="#"]').forEach(a=>a.addEventListener('click',event=>{
  if(!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey)reveal(a.hash);
}));
window.addEventListener('hashchange',()=>reveal(location.hash));
filter('all',false);
choose('');
for(const btn of all('[data-identifier]')){
  btn.onclick=async ()=>{
    const id=btn.dataset.identifier;
    let ok=false;
    try{await navigator.clipboard.writeText(id);ok=true}
    catch{
      const tmp=document.createElement('textarea');tmp.value=id;tmp.className='clipboard';
      document.body.append(tmp);tmp.select();
      try{ok=document.execCommand('copy')}catch{}
      tmp.remove();btn.focus({preventScroll:true});
    }
    if(ok){
      btn.classList.add('copied');
      setTimeout(()=>btn.classList.remove('copied'),1750);
    }
    tell(ok?(cn()?'已复制 '+id:'Copied '+id):id);
  };
}
const player=one('.player'),video=one('video');
function started(playing){
  // Before the first play, show a single control on the unshaded poster.
  video.controls=playing;
  player.classList.toggle('started',playing);
}
started(false);
one('.watch').onclick=async e=>{
  const keyboard=e.detail===0;
  started(true);
  try{await video.play();if(keyboard)video.focus({preventScroll:true})}
  catch{video.focus({preventScroll:true})}
};
video.addEventListener('play',()=>started(true));
video.addEventListener('ended',()=>started(false));
one('.edit')?.addEventListener('click',()=>window.HtmlTools?.setActive(!window.HtmlTools.active));
document.addEventListener('html:before-export',({detail:{clone}})=>{
  const page=clone.querySelector('html')||clone;
  page.removeAttribute('data-idle');
  page.removeAttribute('data-paused');
  for(const el of clone.querySelectorAll('.playing,.reached,.current,.copied,.docked,.ready')){
    el.classList.remove('playing','reached','current','copied','docked','ready');
  }
  for(const el of clone.querySelectorAll('#papers article,.paper-index a')){
    el.hidden=false;el.removeAttribute('aria-current');el.style.removeProperty('--read');
  }
  for(const el of clone.querySelectorAll('[data-filter]'))el.setAttribute('aria-pressed',String(el.dataset.filter==='all'));
  clone.querySelector('.filters').removeAttribute('style');
  clone.querySelector('#viewer').removeAttribute('open');
  clone.querySelector('#viewer').classList.remove('expanded');
  clone.querySelector('#viewer img').removeAttribute('src');
  clone.querySelector('.image-box').removeAttribute('tabindex');
  clone.querySelector('.zoom-toggle').setAttribute('aria-pressed','false');
  clone.querySelector('body').classList.remove('viewing');
  clone.querySelector('.player').classList.remove('started');
  clone.querySelector('video').controls=true;
  clone.querySelector('.model').removeAttribute('data-rendered');
  clone.querySelector('.hero').removeAttribute('data-interactive');
  const section=clone.querySelector('.hero');
  section.dataset.focus='';
  section.setAttribute('aria-labelledby','name');
  for(const item of section.querySelectorAll('.reel,.close-up,.plate'))item.hidden=true;
  for(const item of section.querySelectorAll('.fallback,.bio,.model-control,.tags'))item.hidden=false;
  for(const item of section.querySelectorAll('.reel img'))item.removeAttribute('src');
  const display=section.querySelector('canvas');
  display.dataset.zh=originalLabel.zh;
  display.dataset.en=originalLabel.en;
  display.tabIndex=0;display.removeAttribute('aria-hidden');
  clone.querySelector('#notice').textContent='';
});
