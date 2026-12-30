// Both renderers follow the same timeline. The WebP sheets are only fetched
// when the browser cannot draw the 3D scene, or temporarily loses its context.
export function connectNavigation(hero,reduced){
  const get=s=>hero.querySelector(s);
  const all=s=>[...hero.querySelectorAll(s)];
  const playback=get('.playback'),range=get('#tour-time'),readout=get('.playback output');
  const reel=get('.reel'),sheets=all('[data-frame]'),play=get('.tour-go');
  const cues=all('[data-cue]'),notes=all('.phase-note p');
  const seconds=11;
  let rig,ready=false,enabled=false,running=false,inside=false,previous=0,raf=0,time=0,lastIndex=-1;
  let fallback=false,home=true,held=false,elapsedHome=0,frameShown=-1;
  const automatic=()=>home&&fallback&&!held;
  const ticking=()=>enabled?running:automatic();
  const resting=get('.fallback');
  const poster=get('.navigation-still');
  const revealSheet=img=>{
    if(!fallback||img.hidden||(!enabled&&!home))return;
    const waiting=img.naturalWidth===0;
    poster.hidden=!enabled||!waiting;
    resting.hidden=!home||!waiting;
    reel.hidden=waiting;
  };
  for(const sheet of sheets)sheet.onload=sheet.onerror=()=>revealSheet(sheet);
  const label=n=>'0:'+String(Math.floor(n)).padStart(2,'0');
  const opening=()=>time/seconds;
  function queue(){
    if(raf||!inside||!ready||!ticking()||document.hidden)return;
    raf=requestAnimationFrame(timeStamp=>{
      raf=0;
      if(!inside||!ticking()||document.hidden)return;
      // Respect wall time on slow renderers. Visibility and pause handlers
      // reset the timestamp, so time spent off screen is never included.
      const elapsed=previous===0?0:Math.max(0,(timeStamp-previous)/1000);
      previous=timeStamp;
      if(enabled)seek(time+elapsed);
      else{
        elapsedHome=(elapsedHome+elapsed)%22;
        fallbackFrame();
      }
      queue();
    });
  }
  function loop(value){
    running=value;previous=0;
    if(!value&&raf){cancelAnimationFrame(raf);raf=0}
    const action=value?'pause':time>=seconds?'again':'play';
    for(const el of play.children)el.hidden=el.dataset.action!==action;
    queue();
  }
  function fallbackFrame(){
    const frame=enabled?Math.round(opening()*99):Math.floor(elapsedHome*9);
    if(frame===frameShown)return;
    frameShown=frame;
    const page=Math.floor(frame/25);
    const active=sheets[page];
    const tile=frame%25;
    for(const img of sheets)img.hidden=img!==active;
    if(!active.src)active.src=active.dataset.src;
    if(active.complete)revealSheet(active);
    else{poster.hidden=!enabled;resting.hidden=!home;reel.hidden=true}
    active.style.transform=`translate(${-(tile%5)*20}%,${-Math.floor(tile/5)*20}%)`;
    const next=sheets[(page+1)%sheets.length];
    if(next&&!next.src&&tile>=6&&(!enabled||page<3))next.src=next.dataset.src;
  }
  function render(){
    if(!ready)return;
    if(fallback&&(enabled||home))fallbackFrame();
    else{
      reel.hidden=true;poster.hidden=true;
      resting.hidden=!home;
      if(enabled&&rig)rig.navigate(opening());
    }
  }
  function seek(t){
    time=Math.min(seconds,Math.max(t,0));
    range.value=String(Math.round(time*100));
    range.style.setProperty('--progress',100*opening()+'%');
    const text=label(time)+' / 0:11';
    if(readout.textContent!==text)readout.textContent=text;
    range.setAttribute('aria-valuetext',text);
    const current=time<3.42?0:time<7.95?1:2;
    if(lastIndex!==current){
      lastIndex=current;
      cues.forEach((item,i)=>{
        item.setAttribute('aria-pressed',String(current===i));
        notes[i].hidden=i!==current;
      });
    }
    if(time===seconds||!running)loop(false);
    render();
  }
  function scrub(value){
    loop(false);seek(value);
  }
  range.oninput=()=>scrub(range.valueAsNumber/100);
  play.onclick=()=>{
    if(time>=seconds)seek(0);
    loop(!running);
  };
  for(const el of cues)el.onclick=()=>scrub(Number(el.dataset.cue));
  get('.recenter').onclick=()=>{rig?.select('embodied');render()};
  const observe=new IntersectionObserver(([entry])=>{
    inside=entry.isIntersecting;previous=0;queue();
  });
  observe.observe(get('.model'));
  document.addEventListener('visibilitychange',()=>{previous=0;queue()});
  reduced.addEventListener('change',()=>{
    if(reduced.matches)loop(false);
    frameShown=-1;previous=0;render();queue();
  });
  const model=get('.model'),angle=get('.detail-camera');
  angle.onclick=()=>rig?.setDetail(angle.getAttribute('aria-pressed')!=='true');
  model.addEventListener('robot-view',event=>{
    angle.setAttribute('aria-pressed',String(event.detail));
    get('.near').hidden=event.detail;
    get('.wide').hidden=!event.detail;
  });
  const loaded=new MutationObserver(()=>{
    if(!ready)return;
    const next=!rig||model.dataset.rendered!=='true';
    if(fallback===next)return;
    fallback=next;frameShown=-1;previous=0;render();queue();
  });
  loaded.observe(model,{attributes:true,attributeFilter:['data-rendered']});
  return {
    setRenderer(value){
      rig=value;ready=true;
      fallback=!value;
      if(rig&&home&&elapsedHome>0)rig.resumePatrol(elapsedHome);
      previous=0;
      render();queue();
    },
    pauseHome(value){
      held=value;previous=0;queue();
    },
    select(value,paused=false){
      enabled=value;home=hero.dataset.focus==='';held=paused;frameShown=-1;
      playback.hidden=!value;
      angle.hidden=!value;
      get('.nav-story').hidden=!value;
      reel.hidden=true;
      loop(false);
      if(!value){render();queue();return}
      const hold=reduced.matches||paused;
      seek(hold?5.95:0);
      if(!hold)loop(true);
    },
    stop(){loop(false)}
  };
}
