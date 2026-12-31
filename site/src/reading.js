import {stride} from './stride.mjs';

const all=(query,base=document)=>Array.from(base.querySelectorAll(query));
const limit=n=>Math.max(0,Math.min(1,n));
const ease='cubic-bezier(.19,.72,.19,1)';

// Only drawings with articulated joints or a changing direction need a
// JavaScript clock. The other illustrations use pausable CSS animations.
function player(svg){
  const glint=svg.querySelector('.glint');
  if(glint){
    let x=805,follow;
    svg.addEventListener('pointermove',event=>{
      const box=svg.getBoundingClientRect();
      follow=limit((event.clientX-box.left)/box.width)*1200;
    },{passive:true});
    svg.addEventListener('pointerleave',()=>{follow=undefined});
    return time=>{
      const target=follow??(600+493*Math.sin(time*.83+.43));
      x+=(target-x)*(follow==null ? .26 : .42);
      glint.setAttribute('transform','translate('+x.toFixed(1)+' 0)');
    };
  }
  const walkers=all('.walker',svg);
  if(walkers.length){
    return seconds=>walkers.forEach((path,i)=>path.setAttribute('d',stride(i*1.45-.95+seconds*4.3)));
  }
  const vehicle=svg.querySelector('.drive');
  if(!vehicle)return;
  const path=svg.querySelector('.route'),length=path.getTotalLength();
  const arms=vehicle.querySelector('.arms');
  return seconds=>{
    const t=(seconds/(arms?6.6:4.8)+.22)%1;
    const distance=length*t;
    const a=path.getPointAtLength(distance);
    const b=path.getPointAtLength(Math.min(distance+1,length));
    const angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
    vehicle.setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${angle})`);
    vehicle.style.opacity=String(limit(Math.min(t,1-t)*9));
    if(arms){
      const fold=limit((66-Math.abs(a.x-137))/38);
      const reach=23-10*fold,bend=19-6*fold;
      arms.setAttribute('d',`M1-10 -5-${bend} 6-${reach}M1 10 -5 ${bend} 6 ${reach}`);
    }
  };
}

export function connectReader(reduced){
  const papers=document.querySelector('#papers');
  const items=all('article',papers);
  const index=papers.querySelector('.paper-index');
  const links=all('a',index);
  const filters=papers.querySelector('.filters');
  const sequences=all('#about ol').map(line=>({line,rows:all('li',line)}));
  const visible=new Set(),clocks=new Map();
  const dialog=document.querySelector('#viewer');
  const enabled=()=>!document.hidden&&!dialog.open&&!reduced.matches&&
    !document.documentElement.hasAttribute('data-paused')&&!document.body.classList.contains('editing');
  const active=new Set();
  let last=0,frame=0,layoutFrame=0;

  function advance(now){
    frame=0;
    if(now-last>=40){
      const dt=last?Math.min(.12,(now-last)/1000):0;
      last=now;
      for(const timer of active){
        timer.elapsed+=dt;
        timer.draw(timer.elapsed);
      }
    }
    if(active.size)frame=requestAnimationFrame(advance);
  }

  function sync(){
    const run=enabled();
    active.clear();
    for(const node of visible){
      node.classList.toggle('playing',run);
      if(run&&clocks.has(node))active.add(clocks.get(node));
    }
    if(active.size&&!frame)frame=requestAnimationFrame(advance);
    if(!active.size){cancelAnimationFrame(frame);frame=0;last=0}
  }
  const playback=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(isIntersecting)visible.add(target);
      else{visible.delete(target);target.classList.remove('playing')}
    }
    sync();
  });
  for(const node of all('.diagram,.frequency,.watch,.landscape')){
    const draw=player(node);
    if(draw)clocks.set(node,{draw,elapsed:0});
    playback.observe(node);
  }
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  dialog.addEventListener('close',sync);
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});

  function tab(){
    const selected=filters.querySelector('[aria-pressed=true]');
    filters.style.setProperty('--left',selected.offsetLeft+'px');
    filters.style.setProperty('--width',selected.offsetWidth+'px');
    filters.classList.add('ready');
  }

  // Measure untransformed positions before updating the ink. The reading
  // line reaches the final entry even when it cannot reach mid-screen.
  function layout(){
    layoutFrame=0;
    const h=innerHeight;
    const end=document.documentElement.scrollHeight-scrollY-h;
    const y=h*(.58+.4*limit(1-end/(h*.36)));
    const rect=papers.getBoundingClientRect();
    const docks=papers.querySelector('.section-head').getBoundingClientRect().bottom< -25&&rect.bottom>105;
    const shown=items.filter(item=>!item.hidden);
    const bounds=items.map(item=>item.getBoundingClientRect());
    const cursor=h*.34;
    let current=items.indexOf(shown[0]);
    for(let i=0;i<items.length;i++){
      if(!items[i].hidden&&bounds[i].top<=cursor)current=i;
    }
    const timelines=sequences.map(({line,rows})=>({
      origin:line.getBoundingClientRect().top+17,
      nodes:rows.map(row=>row.querySelector('.when').getBoundingClientRect().top+11)
    }));
    index.classList.toggle('docked',docks&&shown.length>1);
    links.forEach((link,i)=>{
      if(i===current){
        if(!link.hasAttribute('aria-current'))link.setAttribute('aria-current','location');
        const progress=limit((cursor-bounds[i].top)/bounds[i].height);
        link.style.setProperty('--read',progress.toFixed(3));
      }else if(link.hasAttribute('aria-current')){
        link.removeAttribute('aria-current');link.style.removeProperty('--read');
      }
    });
    timelines.forEach(({origin,nodes},i)=>{
      const {line,rows}=sequences[i];
      const lastSection=!timelines[i+1]||timelines[i+1].nodes[0]>y;
      const filled=Math.max(0,Math.min(y,nodes[nodes.length-1])-origin);
      line.style.setProperty('--filled',filled.toFixed(1)+'px');
      rows.forEach((row,k)=>{
        const reached=y>=nodes[k];
        row.classList.toggle('reached',reached);
        row.classList.toggle('current',lastSection&&reached&&(k===nodes.length-1||y<nodes[k+1]));
      });
    });
  }
  function queue(){if(!layoutFrame)layoutFrame=requestAnimationFrame(layout)}
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue);
  const resize=new ResizeObserver(()=>{tab();queue()});
  for(const el of [papers,filters,...all('[data-filter]'),document.body])resize.observe(el);
  document.fonts.ready.then(()=>{tab();queue()});

  // No default hidden state. Native anchor jumps and the static document
  // always find the complete paper, including the original full figure.
  const entered=new WeakSet();
  const arrival=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting)continue;
      arrival.unobserve(target);
      if(!enabled()||entered.has(target)||target.closest('article:target, #benchmark:target'))continue;
      const reveal=(el,from,delay=0)=>el?.animate?.([from,{opacity:1,transform:'none'}],{
        duration:620,delay,easing:ease,fill:'backwards'
      });
      if(target.matches('.bench-facts')){
        all('dt,strong',target).forEach((stat,i)=>reveal(stat,{opacity:.12,transform:'translateY(15px)'},60*i));
      }else if(target.matches('.paper-figure')){
        reveal(target,{opacity:.3,transform:'translateY(22px) scale(.964)'});
      }else if(target.matches('.publication')){
        const parts=all(':scope > *',target);
        parts.forEach((part,i)=>reveal(part,{opacity:.37,transform:'translateY(15px)'},i*45));
      }else{
        reveal(target,{opacity:.42,transform:'translateY(14px)'});
      }
    }
  },{threshold:.07});
  all('.publication,.paper-figure,.bench-facts,.bench-copy,.movie,.chapter,#about li>div').forEach(el=>arrival.observe(el));

  function changed(animate){
    tab();queue();
    links.forEach((link,i)=>{link.hidden=items[i].hidden});
    if(!animate||!enabled())return;
    items.filter(item=>!item.hidden).forEach((item,i)=>{
      if(item.getBoundingClientRect().top>innerHeight)return;
      all('.publication,.paper-figure',item).forEach(el=>entered.add(el));
      item.animate?.([{opacity:.36,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{
        duration:410,delay:i*55,easing:ease,fill:'backwards'
      });
    });
  }
  return {changed,sync};
}
