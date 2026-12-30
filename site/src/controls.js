// Use the rendered patrol only while the 3D scene is unavailable.
// Both representations use the same 22-second clock and pause control.
export function connectPatrol(hero){
  const model=hero.querySelector('.model');
  const poster=model.querySelector('.fallback');
  const reel=model.querySelector('.reel');
  const sheets=[...reel.querySelectorAll('[data-frame]')];
  let rig=null, fallback=false, home=true, paused=false, inside=false;
  let elapsed=0, previous=0, raf=0, frame=-1;
  const running=()=>fallback&&home&&!paused&&inside&&!document.hidden;

  function reveal(img){
    if(!fallback||!home||img.hidden)return;
    const ready=img.complete&&img.naturalWidth>0;
    poster.hidden=ready;
    reel.hidden=!ready;
  }
  for(const img of sheets)img.onload=img.onerror=()=>reveal(img);

  function render(){
    if(!fallback||!home){
      reel.hidden=true;
      poster.hidden=!home;
      frame=-1;
      return;
    }
    const n=Math.min(197,Math.floor(elapsed*9));
    if(frame===n)return;
    frame=n;
    const page=Math.floor(n/25), tile=n%25;
    const active=sheets[page];
    for(const img of sheets)img.hidden=img!==active;
    if(!active.src)active.src=active.dataset.src;
    active.style.transform=`translate(${-(tile%5)*20}%,${-Math.floor(tile/5)*20}%)`;
    reveal(active);
    const next=sheets[(page+1)%sheets.length];
    if(!next.src&&tile>=6)next.src=next.dataset.src;
  }
  function tick(now){
    raf=0;
    if(!running())return;
    if(previous)elapsed=(elapsed+Math.max(0,now-previous)/1000)%22;
    previous=now;
    render();
    raf=requestAnimationFrame(tick);
  }
  function resume(){
    previous=0;
    if(raf)cancelAnimationFrame(raf);
    raf=running()?requestAnimationFrame(tick):0;
  }
  function setFallback(value){
    if(fallback===value)return;
    if(value&&rig)elapsed=rig.patrolTime();
    if(!value&&rig)rig.resumePatrol(elapsed);
    fallback=value;
    render();
    resume();
  }
  new IntersectionObserver(([entry])=>{
    inside=entry.isIntersecting;
    resume();
  }).observe(model);
  document.addEventListener('visibilitychange',resume);
  new MutationObserver(()=>{
    if(!rig)return;
    const ready=model.dataset.rendered==='true';
    hero.dataset.interactive=String(ready);
    const canvas=model.querySelector('canvas');
    canvas.tabIndex=ready?0:-1;
    if(ready)canvas.removeAttribute('aria-hidden');
    else canvas.setAttribute('aria-hidden','true');
    setFallback(!ready);
  }).observe(model,{attributes:true,attributeFilter:['data-rendered']});

  return {
    setRenderer(value){
      rig=value;
      setFallback(!rig||model.dataset.rendered!=='true');
    },
    pause(value){paused=value;resume()},
    select(value){home=value;render();resume()}
  };
}
