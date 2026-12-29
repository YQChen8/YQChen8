// The arm has its own renderer. Load it only when its section approaches the viewport.
// A small set of views from the same camera keeps the controls usable without WebGL.
export function connectWorkbench(root, loadModule){
  const find=s=>root.querySelector(s);
  const all=s=>Array.from(root.querySelectorAll(s));
  const frame=find('.arm-stage');
  const canvas=find('canvas');
  const control=find('input');
  const output=find('output');
  const go=find('.arm-go');
  const tabs=all('[data-mechanism]');
  const samples=all('[data-pose]');
  const notes=all('[data-rule]');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const language=()=>document.documentElement.lang==='en'?'en':'zh';
  let mode=root.dataset.kind||'door';
  let view,raf=0,lastSample='',ready=false,closing=false;

  function stop(){
    cancelAnimationFrame(raf);
    raf=0;
  }
  function showSample(pose){
    if(lastSample===pose)return;
    lastSample=pose;
    for(const img of samples){
      const active=img.dataset.pose===pose;
      if(active&&!img.hasAttribute('src'))img.src=img.dataset.src;
      img.hidden=!active;
    }
  }
  function update(amount){
    const value=Math.max(0,Math.min(100,Math.round(amount)));
    control.value=String(value);
    const degrees=mode==='door';
    const unit=degrees?'°':' cm';
    const limit=Number(degrees ? root.dataset.degrees : root.dataset.centimetres);
    const n=(value*limit/100).toFixed(1).replace(/\.0$/,'');
    output.textContent=n+unit;
    const suffix=language()==='en'?(degrees?' degrees':' centimetres'):(degrees?' 度':' 厘米');
    control.setAttribute('aria-valuetext',n+suffix);
    control.style.setProperty('--progress',value+'%');
    if(!raf && (value===0 || value===100))closing=value===100;
    find('[data-action="open"]').hidden=closing;
    find('[data-action="close"]').hidden=!closing;
    if(view)view.draw(mode,value/100);
    else showSample(mode+'-'+20*Math.round(value/20));
  }
  function select(kind){
    stop();
    mode=kind;
    root.dataset.kind=mode;
    for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab.dataset.mechanism===mode));
    for(const note of notes)note.hidden=note.dataset.rule!==mode;
    const door=mode==='door';
    frame.dataset.zh=door?'机械臂抓住柜门把手':'机械臂抓住抽屉把手';
    frame.dataset.en=door?'Robot arm holding a cabinet door handle':'Robot arm holding a drawer handle';
    frame.setAttribute('aria-label',frame.dataset[language()]);
    update(control.valueAsNumber);
  }
  tabs.forEach(tab=>tab.addEventListener('click',()=>select(tab.dataset.mechanism)));
  control.addEventListener('input',()=>{
    stop();
    closing=control.valueAsNumber===100;
    update(control.valueAsNumber);
  });
  control.addEventListener('pointerdown',stop);
  go.addEventListener('click',()=>{
    stop();
    const start=control.valueAsNumber;
    const end=closing?0:100;
    closing=end===100;
    if(!view||reduced.matches){update(end);return}
    const begin=performance.now();
    const duration=500+Math.abs(end-start)*11;
    function tick(now){
      const t=Math.min(1,Math.max(0,(now-begin)/duration));
      const next=Math.round(start+(end-start)*(.5-.5*Math.cos(Math.PI*t)));
      raf=t<1?requestAnimationFrame(tick):0;
      if(next!==control.valueAsNumber||!raf)update(next);
    }
    raf=requestAnimationFrame(tick);
  });

  function fallback(){
    stop();
    view=undefined;
    control.step='20';
    frame.dataset.live='false';
    update(20*Math.round(control.valueAsNumber/20));
  }
  async function activate(){
    if(ready)return;
    ready=true;
    try{
      if(!canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'}))return fallback();
      const {workbench}=await loadModule();
      view=workbench(canvas);
      control.step='1';
      update(control.valueAsNumber);
      frame.dataset.live='true';
    }catch{fallback()}
  }
  canvas.addEventListener('webglcontextlost',fallback);
  reduced.addEventListener('change',()=>{if(reduced.matches)stop()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  const whenNear=new IntersectionObserver(entries=>{
    if(entries.some(entry=>entry.isIntersecting)){
      whenNear.disconnect();
      activate();
    }
  },{rootMargin:'275px'});
  whenNear.observe(root);
  select(mode);
  new MutationObserver(()=>update(control.valueAsNumber)).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  document.addEventListener('html:before-export',({detail:{clone}})=>{
    const panel=clone.querySelector('#embodied');
    panel.querySelector('.arm-stage').removeAttribute('data-live');
    panel.querySelector('input').setAttribute('value',control.value);
    panel.querySelector('input').step='1';
    const pose=mode+'-'+20*Math.round(control.valueAsNumber/20);
    for(const image of panel.querySelectorAll('[data-pose]')){
      const show=image.dataset.pose===pose;
      image.hidden=!show;
      if(image.dataset.src){
        if(show)image.setAttribute('src',image.dataset.src);
        else image.removeAttribute('src');
      }
    }
  });
}
