// Browse the figures in the current paper selection. The separate SFB
// comparison retains its own source and caption.
export function connectGallery(viewer,reduced,onOpen){
  const q=s=>viewer.querySelector(s);
  const image=q('.image-box img'),panel=q('.image-box'),toggle=q('.zoom-toggle');
  const caption=q('#focus-caption'),source=q('.view-source');
  const figures=Array.from(document.querySelectorAll('.paper-figure'));
  const cn=()=>document.documentElement.lang==='zh-CN';
  const moving=()=>!reduced.matches&&!document.documentElement.hasAttribute('data-paused');
  let slides=[],index=0,start,shift,drag;
  let moved=false;

  function reset(){
    viewer.classList.remove('expanded');
    toggle.setAttribute('aria-pressed','false');
    panel.removeAttribute('tabindex');
    panel.scrollTo(0,0);
    drag=null;moved=false;
    shift?.cancel();
  }
  function show(next,direction=0){
    reset();
    index=next;
    const slide=slides[index];
    image.src=slide.src;image.alt=slide.text;
    caption.textContent=slide.text;source.href=slide.url;
    q('.gallery').hidden=slides.length===1;
    q('.figure-position').textContent=`${index+1} / ${slides.length}`;
    if(!viewer.open){
      viewer.showModal();
      document.body.classList.add('viewing');
      onOpen();q('.dismiss').focus();
    }
    if(direction&&moving()){
      shift=image.animate?.([{opacity:.33,transform:`translateX(${direction*26}px)`},{opacity:1,transform:'none'}],{duration:285,easing:'ease-out'});
    }
  }
  for(const figure of figures){
    figure.querySelector('.zoom-figure').onclick=()=>{
      const visible=figures.filter(fig=>!fig.closest('article').hidden);
      slides=visible.map(fig=>{
        const link=fig.querySelector('figcaption a');
        const name=fig.closest('article').querySelector('h3').textContent;
        const label=fig.classList.contains('graphical')?(cn()?'图形摘要':'Graphical abstract'):link.innerText;
        return {src:fig.querySelector('img').src,text:name+' · '+label,url:link.href};
      });
      show(visible.indexOf(figure));
    };
  }

  const comparison=document.querySelector('.show-comparison');
  comparison.onclick=()=>{
    slides=[{src:comparison.dataset.image,
      text:cn()?'MeshBind 图 6 · 刚体框与人体网格的运动对比':'MeshBind Fig. 6 · Rigid boxes and mesh-based motion',
      url:'https://arxiv.org/html/2610.12895v1#S5'}];
    show(0);
  };
  function step(by){
    if(slides.length>1)show((index+by+slides.length)%slides.length,by);
  }
  q('.figure-prev').onclick=()=>step(-1);
  q('.figure-next').onclick=()=>step(1);
  q('.dismiss').onclick=()=>viewer.close();
  viewer.addEventListener('close',()=>{
    reset();document.body.classList.remove('viewing');
    image.removeAttribute('src');slides=[];start=null;
  });
  viewer.addEventListener('click',e=>{
    if(e.target!==viewer)return;
    const r=viewer.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close();
  });
  viewer.addEventListener('keydown',e=>{
    if(viewer.classList.contains('expanded')||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();step(e.key==='ArrowLeft'?-1:1);
    }
  });

  // Keep native panning on magnified figures and native page zoom on pinch.
  panel.addEventListener('touchstart',e=>{
    start=e.touches.length===1&&!viewer.classList.contains('expanded')?e.touches[0]:null;
  },{passive:true});
  panel.addEventListener('touchend',e=>{
    if(!start)return;
    const touch=e.changedTouches[0],dx=touch.clientX-start.clientX,dy=touch.clientY-start.clientY;
    if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5)step(dx<0?1:-1);
    start=null;
  },{passive:true});
  panel.addEventListener('touchcancel',()=>{start=null},{passive:true});
  // The browser pans touch input in a magnified image. Support the same
  // gesture with a mouse, keeping a short click available for zooming out.
  image.addEventListener('pointerdown',e=>{
    moved=false;
    if(e.pointerType!=='mouse'||e.button!==0||!viewer.classList.contains('expanded'))return;
    image.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,left:panel.scrollLeft,top:panel.scrollTop};
  });
  image.addEventListener('pointermove',e=>{
    if(!drag||!image.hasPointerCapture(e.pointerId))return;
    const x=drag.x-e.clientX,y=drag.y-e.clientY;
    if(!moved&&Math.hypot(x,y)<4)return;
    moved=true;
    panel.scrollTo(drag.left+x,drag.top+y);
  });
  image.addEventListener('lostpointercapture',()=>{drag=null});
  function zoom(event){
    if(event.currentTarget===image&&moved){moved=false;return}
    const rect=image.getBoundingClientRect();
    const center=event.currentTarget===toggle;
    const x=center ? .5 : (event.clientX-rect.left)/rect.width;
    const y=center ? .5 : (event.clientY-rect.top)/rect.height;
    if(viewer.classList.contains('expanded')){reset();toggle.focus({preventScroll:true});return}
    viewer.classList.add('expanded');
    toggle.setAttribute('aria-pressed','true');
    panel.tabIndex=0;
    if(event.detail===0)panel.focus({preventScroll:true});
    panel.scrollTo(x*image.clientWidth-panel.clientWidth/2,y*image.clientHeight-panel.clientHeight/2);
  }
  toggle.onclick=zoom;image.onclick=zoom;
}
