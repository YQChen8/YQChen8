import {connectNavigation} from './controls.js';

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
const tour=connectNavigation(hero,reduced);
let stage, current='', paused=false, timer;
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
  const demo=id==='embodied';
  if(!demo&&!ids.includes(id))id='';
  if(current==='embodied'&&!demo&&location.hash==='#embodied'){
    try{history.replaceState(history.state,'',location.href.split('#')[0])}catch{}
  }
  current=id;
  hero.dataset.focus=current;
  const title=one('[data-paper="'+id+'"] h2')?.textContent;
  canvas.dataset.zh=demo?'轮式人形机器人和研究员的避障动画。回车切换近景，方向键旋转，Home 复位，Esc 返回。':title?title+' 三维原理示意。左右方向键旋转，Home 键复位。':originalLabel.zh;
  canvas.dataset.en=demo?'A wheeled humanoid navigates beside the researcher. Enter toggles the close-up, arrow keys rotate, Home resets, Escape exits.':title?title+' illustration. Use arrow keys to rotate and Home to reset.':originalLabel.en;
  canvas.setAttribute('aria-label',canvas.dataset[cn()?'zh':'en']);
  for(const el of all('.plate'))el.hidden=el.dataset.plate!==current;
  one('.bio').hidden=!!current;
  one('.tags').hidden=demo;
  one('.model-control').hidden=demo;
  one('.tour-launch').hidden=!!current;
  hero.setAttribute('aria-labelledby',demo?'navigation-title':id?'study-'+id:'name');
  all('.close-up').forEach(el=>{el.hidden=el.dataset.paper!==current});
  all('[data-choose]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.choose===current)));
  if(!id)still();
  tour.select(demo,paused);
  stage?.select(id);
  if(focus){
    const target=one(demo?'.nav-story h2':current?'.close-up:not([hidden]) h2':'.bio h1');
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
function enterTour(focus){
  if(location.hash!=='#embodied'){
    try{history.pushState(null,'','#embodied')}catch{}
  }
  choose('embodied',focus);
}
one('.tour-launch').onclick=e=>enterTour(e.detail===0);
model.addEventListener('robot-tour',()=>enterTour(false));
function motionLabel(){
  const el=one('.motion');
  el.setAttribute('aria-label',paused?(cn()?'继续动画':'Resume motion'):(cn()?'暂停动画':'Pause motion'));
  el.setAttribute('aria-pressed',String(paused));
}
one('.motion').onclick=()=>{paused=!paused;stage?.pause(paused);tour.pauseHome(paused);motionLabel()};
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && current && !viewer.open && !document.body.classList.contains('editing'))choose('',true);
});

const tagNodes=all('.tag').map(btn=>{
  const group=one('[data-leader="'+btn.dataset.choose+'"]');
  return {btn,id:btn.dataset.choose,dot:one('circle',group),path:one('path',group)};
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
  tagNodes.forEach(({id,dot,path},i)=>{
    const [x,y]=points[id].map(Math.round);
    const start=tagBounds[i];
    const gap=Math.max(2,Math.min(23,Math.abs(start.x-x)*.32));
    const elbow=start.right?start.x-gap:start.x+gap;
    const d=`M${start.x} ${start.y} L${elbow} ${start.y} L${x} ${y}`;
    if(path.getAttribute('d')!==d){
      path.setAttribute('d',d);dot.setAttribute('cx',x);dot.setAttribute('cy',y);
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
    tour.setRenderer(null);
  },1350);
  try{
    if(!canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'}))throw Error('Static illustrations');
    const {stage:init}=await import('./scene.js');
    stage=await init(model,project);
    if(current)stage.select(current);
    if(paused)stage.pause(true);
    hero.dataset.interactive='true';
    tour.setRenderer(stage);
  } catch {
    hero.dataset.interactive='false';
    model.dataset.rendered='false';
    canvas.tabIndex=-1;
    canvas.setAttribute('aria-hidden','true');
    tour.setRenderer(null);
  }finally{clearTimeout(waiting);delete hero.dataset.waiting}
}
load3D();


function filter(flag,announce=true) {
  const articles=all('#papers article');
  for(const b of all('[data-filter]'))b.setAttribute('aria-pressed',String(b.dataset.filter===flag));
  for(const a of articles)a.hidden=flag!=='all'&&a.dataset.category!==flag;
  if(one('#meshbind').hidden)one('#benchmark video').pause();
  const n=articles.filter(a=>!a.hidden).length;
  if(announce)tell(cn()?`显示 ${n} 篇论文`:`${n} ${n===1?'paper':'papers'} shown`);
}
all('[data-filter]').forEach(b=>b.onclick=()=>filter(b.dataset.filter));
function reveal(hash){
  const id=hash.replace(/^#/,'');
  const restore=id==='benchmark'&&one('#meshbind').hidden;
  if(ids.includes(id)||restore)filter('all',false);
  if(restore)one('#benchmark').scrollIntoView({block:'start',behavior:'instant'});
  if(id==='embodied'){
    if(current!=='embodied')choose('embodied');
  }else if(current==='embodied'||id==='top')choose('');
}
all('a[href^="#"]').forEach(a=>a.addEventListener('click',event=>{
  if(a.hash!=='#embodied'){reveal(a.hash);return}
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  enterTour(event.detail===0);
  if(hero.getBoundingClientRect().top< -5)hero.scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
}));
window.addEventListener('hashchange',()=>reveal(location.hash));
filter('all',false);
choose(location.hash==='#embodied'?'embodied':'');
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
    tell(ok?(cn()?'已复制 '+id:'Copied '+id):id);
  };
}
function showFigure(src,caption,href) {
  const img=one('.image-box img');
  img.src=src;img.alt=caption;one('#focus-caption').textContent=caption;
  one('.view-source').href=href;
  viewer.classList.remove('expanded');
  viewer.showModal();
  document.body.classList.add('viewing');
  one('.dismiss').focus();
}
for(const btn of all('.zoom-figure')){
  btn.onclick=()=>{
    const fig=btn.closest('figure'),name=one('h3',fig.closest('article')).textContent;
    const src=one('img',fig).src;
    const label=one('figcaption a',fig).innerText;
    showFigure(src,name+' · '+label,one('figcaption a',fig).href);
  };
}
one('.show-comparison').onclick=()=>showFigure(one('.show-comparison').dataset.image,
  cn()?'MeshBind 图 6 · 刚体框与人体网格的运动对比':'MeshBind Fig. 6 · Rigid boxes and mesh-based motion','https://arxiv.org/html/2610.12895v1#S5');
one('.dismiss').onclick=()=>viewer.close();
viewer.addEventListener('close',()=>{document.body.classList.remove('viewing');one('.image-box img').removeAttribute('src')});
viewer.addEventListener('click',e=>{
  if(e.target!==viewer)return;
  const r=viewer.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close();
});
function zoom(){viewer.classList.toggle('expanded')}
one('.zoom-toggle').onclick=zoom;
one('.image-box img').onclick=zoom;

const player=one('.player'),video=one('video');
one('.watch').onclick=async ()=>{
  try{await video.play()}catch{player.classList.add('started');video.focus()}
};
video.addEventListener('play',()=>player.classList.add('started'));
video.addEventListener('ended',()=>player.classList.remove('started'));
for(const img of all('[data-original]')){
  // Keep the illustrated tracking example if the external figure is unavailable.
  const io=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return;
    io.disconnect();
    const original=new Image();
    original.referrerPolicy='no-referrer';
    original.onload=()=>{
      if(original.naturalWidth<60)return;
      img.src=img.dataset.original;
      img.closest('figure').classList.remove('with-sketch');
    };
    original.src=img.dataset.original;
  },{rootMargin:'250px'});
  io.observe(img);
}
one('.edit')?.addEventListener('click',()=>window.HtmlTools?.setActive(!window.HtmlTools.active));
document.addEventListener('html:before-export',({detail:{clone}})=>{
  clone.querySelector('#viewer').removeAttribute('open');
  clone.querySelector('#viewer img').removeAttribute('src');
  clone.querySelector('body').classList.remove('viewing');
  clone.querySelector('.player').classList.remove('started');
  clone.querySelector('.model').removeAttribute('data-rendered');
  clone.querySelector('.model').removeAttribute('data-detail');
  clone.querySelector('.hero').removeAttribute('data-interactive');
  const section=clone.querySelector('.hero');
  section.dataset.focus='';
  section.setAttribute('aria-labelledby','name');
  for(const item of section.querySelectorAll('.nav-story,.playback,.reel,.close-up,.plate,.detail-camera'))item.hidden=true;
  for(const item of section.querySelectorAll('.fallback,.bio,.model-control,.tags,.tour-launch'))item.hidden=false;
  for(const item of section.querySelectorAll('.reel img'))item.removeAttribute('src');
  section.querySelector('.detail-camera').setAttribute('aria-pressed','false');
  section.querySelector('.near').hidden=false;
  section.querySelector('.wide').hidden=true;
  const display=section.querySelector('canvas');
  display.dataset.zh=originalLabel.zh;
  display.dataset.en=originalLabel.en;
  display.tabIndex=0;display.removeAttribute('aria-hidden');
  clone.querySelector('#notice').textContent='';
});
