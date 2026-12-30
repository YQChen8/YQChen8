import { papers, experience } from './papers.mjs';

const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pair=([zh,en],id='')=>[['zh-CN',zh],['en',en]].map(([code,text])=>
  `<span lang="${code}" class="${code==='en'?'en':'zh'}"${id?' data-edit-id="'+id+'-'+code+'"':''}>${escape(text)}</span>`).join('');
const tx=(zh,en,id)=>pair([zh,en],id);
const glyphs={
  open:'<path d="M5 19 19 5M6 5h13v13"/>',
  down:'<path d="M12 3v17m-7-7 7 7 7-7"/>',
  left:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  right:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  up:'<path d="M12 21V4m-7 7 7-7 7 7"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',
  moon:'<path d="M20 15A9 9 0 0 1 9 3a9.2 9.2 0 1 0 11 12Z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4"/>',
  steps:'<path d="M4 4v16M12 4v16M20 4v16"/><circle cx="4" cy="9" r="2.3" fill="var(--paper)"/><circle cx="12" cy="15" r="2.3" fill="var(--paper)"/><circle cx="20" cy="7" r="2.3" fill="var(--paper)"/>',
  play:'<circle cx="12" cy="12" r="10"/><path stroke="none" fill="currentColor" d="m10 7.5 6.6 4.5-6.6 4.5Z"/>',
  rotate:'<path d="M7.7 7.3C4 8.1 1.5 9.8 1.5 12c0 3 4.7 5.2 10.5 5.2S22.5 15 22.5 12c0-2.1-2.2-3.8-5.8-4.7M5.9 4 9 7.2 5.9 10"/>',
  reset:'<path d="M3.8 10a8.3 8.3 0 1 1 1.4 7M3.8 4v6h6"/>',
  zoom:'<path d="M4 10V4h6m4 0h6v6M4 14v6h6m10-6v6h-6"/>',
  pause:'<path d="M8 5v14M16 5v14"/>',
  resume:'<path d="m7 4 12 8-12 8Z"/>',
  paper:'<path d="M5 3h10l4 4v14H5zM14 3v5h5M8 12h8m-8 4h6"/>',
  movie:'<path d="M2 6h13v12H2zM15 10l7-4v12l-7-4"/>',
  code:'<path d="m7 6-6 6 6 6m10-12 6 6-6 6m-4-15-2 18"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16H3V3h13v1"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  plus:'<path d="M12 4v16m8-8H4"/>',
  pencil:'<path d="m5 15 11-11a2.8 2.8 0 0 1 4 4L9 19l-6 2Zm9-9 4 4"/>'
};
const icon=(k,w=18)=>`<svg class="icon i-${k}" aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${glyphs[k]}</svg>`;
export function logo(n=32) {
  let dots='';
  for(let y=0;y<5;y++)for(let x=0;x<5;x++){
    if((x===0||x===4)&&(y===0||y===4))continue;
    const active=x+y===4;
    dots+=`<circle cx="${4.5+x*6.8}" cy="${4.5+y*6.8}" r="${active?2.95:1.9}" fill="${active?'#d85827':'#087568'}" opacity="${active?1:.49+.11*((x*3+y)%5)}"/>`;
  }
  return `<svg aria-hidden="true" width="${n}" height="${n}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36">${dots}</svg>`;
}
const link=(url,body,cls='')=>`<a href="${escape(url)}"${cls?' class="'+cls+'"':''} target="_blank" rel="noopener noreferrer">${body}</a>`;
const num=i=>String(i+1).padStart(2,'0');
const repo=p=>'https://github.com/'+p.repo;
const uri=p=>p.doi?'https://doi.org/'+p.doi:'https://arxiv.org/abs/'+p.ref;
const article=p=>'https://arxiv.org/html/'+p.ref+'v'+p.version;
const button=(key,cn,en,draw=key)=>`<button type="button" class="tool ${key}" data-zh="${cn}" data-en="${en}" aria-label="${cn}">${draw.split('+').map(x=>icon(x)).join('')}</button>`;

function detail(p,i) {
  return `<div class="close-up" data-paper="${p.id}" hidden>
    <div class="overline"><span class="serial">${num(i)} / 04</span> ${p.venue}</div>
    <h2 id="study-${p.id}">${p.name}</h2>
    <p class="question">${pair(p.question,p.id+'-question')}</p>
    <p class="abstract">${pair(p.summary,p.id+'-intro')}</p>
    <div class="ctas">
      <a class="action" href="#${p.id}">${tx('查看论文与图示','See paper and figure')}${icon('down',16)}</a>
      ${link(repo(p),icon('code')+tx('查看代码','Code'),'quiet')}
    </div>
    <div class="stepper">
      ${button('previous','上一篇论文','Previous paper','left')}
      ${button('next','下一篇论文','Next paper','right')}
      <button class="back" type="button">${icon('close',14)}${tx('返回简介','Back to profile')}</button>
    </div>
  </div>`;
}
function cover(p,i,asset,portable) {
  const canLoad=p.remoteImage&&!portable;
  const image=asset(p.image);
  const credit=p.remoteImage?`<span class="fallback-title">${tx('跟踪示意','Tracking illustration')} · <u>${tx('论文图 1','Paper Fig. 1')}</u></span>`:'';
  return `<figure class="paper-figure ${p.remoteImage?'with-sketch':''}">
    <button type="button" class="zoom-figure" data-source="${p.id}" aria-haspopup="dialog" data-zh="放大 ${p.name} 图示" data-en="Enlarge ${p.name} figure" aria-label="放大 ${p.name} 图示">
      <img src="${image}" loading="lazy" decoding="async" alt="${escape(p.caption[1])}" ${canLoad?'data-original="'+p.remoteImage+'"':''}>
      <span>${icon('zoom',16)}</span>
    </button>
    <figcaption>${link(p.remoteImage?article(p)+'#S1.F1':article(p),
      `${credit}<span class="has-original">Fig. ${p.figure} &nbsp; ${pair(p.caption)}</span>${icon('open',13)}`)}
      ${p.remoteImage?`<small class="has-original">Huang et al. · ${link('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')}</small>`:''}
    </figcaption>
  </figure>`;
}
function paper(p,i,asset,portable) {
  const cite=p.doi?'DOI '+p.doi:'arXiv '+p.ref;
  const extra=p.id==='ssf-pan'?link('https://github.com/YQChen8/SSF-SLAM',tx('SSF-SLAM 定位代码','SSF-SLAM odometry')+icon('open',13)):'';
  return `<article id="${p.id}" data-index="${i}" data-category="${p.doi?'published':'preprint'}">
    <div class="publication">
      <div class="metadata"><span>${num(i)}</span><strong>${p.venue}</strong> <span>${pair(p.role)}</span></div>
      <h3>${link(uri(p),p.name+icon('open',21))}</h3>
      <p class="title" lang="en">${p.title}</p>
      <p class="summary">${pair(p.summary,p.id+'-summary')}</p>
      <div class="pub-links">
        ${link(uri(p),icon('paper',16)+(p.doi?tx('出版页','Publisher'):'arXiv'))}
        ${link('https://arxiv.org/pdf/'+p.ref,'PDF'+icon('open',13))}
        ${link(repo(p),icon('code',16)+(p.id==='bitrack'?tx('合作代码','Team code'):p.id==='ssf-pan'?tx('主代码','Main code'):tx('代码','Code')))}
        ${extra}
      </div>
      <div class="paper-id">
        <span class="ref-info">${p.location}</span>
        <button type="button" class="copy-id" data-identifier="${p.doi||'arXiv:'+p.ref}" title="${cite}">${icon('copy',14)}${tx(p.doi?'复制 DOI':'复制编号',p.doi?'Copy DOI':'Copy ID')}</button>
      </div>
    </div>
    ${cover(p,i,asset,portable)}
    ${p.id==='meshbind'?benchmark(asset):''}
  </article>`;
}

function introduction(asset){
  return `<section class="hero" aria-labelledby="name" id="intro">
    <span id="embodied" aria-hidden="true"></span>
    <div class="copy">
      <div class="bio">
        <div class="overline fields" lang="en"><div><span>3D Vision <i>/</i> Embodied AI</span><span>Autonomous Driving <i>/</i> World Models</span></div></div>
        <div class="signature"><h1 id="name">${tx('陈胤淇','Yinqi Chen','bio-heading')}</h1><span class="alternate">${tx('Yinqi Chen','陈胤淇','bio-second')}</span></div>
        <p class="position">${tx('南方科技大学计算机科学与工程系博士生','PhD student in Computer Science at SUSTech','bio-position')}</p>
        <p class="statement">${tx('我研究自动驾驶中的三维场景流与世界模型，关注车辆和行人如何运动。我也在探索轮式人形机器人的融合导航与全身避障。','I study 3D scene flow and world models for autonomous driving, with a focus on how vehicles and pedestrians move. I also explore sensor fusion and whole-body obstacle avoidance for wheeled humanoids.','bio-intro')}</p>
        <div class="ctas">
          <a href="#papers" class="action">${tx('阅读论文','Explore papers')}${icon('down',16)}</a>

        </div>
      </div>
      ${papers.map(detail).join('\n')}
      ${navigation()}
    </div>
    <div class="specimen">
      <div class="object">
        <div class="guide" aria-hidden="true"><div></div></div>
        <div class="model">
          <img class="fallback plate" data-plate="" src="${asset('model.png')}" width="1300" height="1220" alt="${escape('Yinqi Chen holding a LiDAR sensor, with a miniature wheeled robot and car beside him')}">
          ${papers.map(p=>`<img class="plate" data-plate="${p.id}" src="${asset(p.id+'-study.webp')}" alt="${p.name} · synthetic 3D illustration" width="1300" height="1220" loading="lazy" hidden>`).join('')}
          <img class="plate navigation-still" data-plate="embodied" src="${asset('tour/clearance.webp')}" loading="lazy" alt="The researcher watches a wheeled robot lower its torso to pass under a bar." width="1300" height="1220" hidden>
          <div class="reel" hidden role="img" aria-label="轮式机器人绕开锥桶，收臂降低上身通过限高杆" data-zh="轮式机器人绕开锥桶，收臂降低上身通过限高杆" data-en="A wheeled robot goes around a cone, folds its arms and lowers its torso to pass under a bar.">
            ${[0,1,2,3,4,5,6,7].map(n=>`<img alt="" data-frame="${n}" data-src="${asset('tour/'+n+'.webp')}" width="2600" height="2440" hidden>`).join('')}
          </div>
          <canvas data-model="${asset('researcher.glb')}" tabindex="0" role="img" aria-label="可旋转的研究员模型" data-zh="研究员和轮式人形机器人。自动演示避障。点机器人查看分解动作，方向键旋转，回车打招呼，Home 复位。" data-en="Researcher with a wheeled humanoid. The robot navigates automatically. Select it to inspect each movement. Use arrow keys to rotate, Enter to wave and Home to reset."></canvas>
        </div>
        <button type="button" class="detail-camera" aria-pressed="false" hidden>${icon('zoom',15)}<span class="near">${tx('近看','Follow')}</span><span class="wide" hidden>${tx('全景','Full view')}</span></button>
        <svg class="leaders" aria-hidden="true" width="100%" height="100%">${papers.map(p=>`<g data-leader="${p.id}"><path/><circle r="4.4"/></g>`).join('')}</svg>
        <div class="tags">${papers.map((p,i)=>`<button type="button" class="tag tag-${p.id}" data-choose="${p.id}" aria-pressed="false"><span>${num(i)}</span>${p.name}</button>`).join('')}</div>
      </div>
      <div class="model-control">
        <button class="tour-launch" aria-controls="navigation" type="button">${icon('steps',18)}${tx('动作分解','Step through')}</button>
        <span class="rotate-hint">${icon('rotate',20)}${tx('拖动旋转','Drag to rotate')}</span>
        <span class="study-hint">${icon('rotate',20)}${tx('原理示意 · 使用合成数据','Illustration · synthetic data')}</span>
        <span class="flat-hint">${tx('点标签读论文','Select a paper')}</span>
        ${button('reset','复位视角','Reset view') +button('motion','暂停动画','Pause motion','pause+resume')}
      </div>
      <div class="playback" hidden>
        <button class="tour-go" type="button" aria-controls="tour-time">
          <span data-action="play">${icon('play',20)}${tx('播放','Play')}</span>
          <span data-action="pause" hidden>${icon('pause',19)}${tx('暂停','Pause')}</span>
          <span data-action="again" hidden>${icon('reset',18)}${tx('重播','Replay')}</span>
        </button>
        <input type="range" id="tour-time" min="0" max="1100" value="0" step="1" aria-label="动画进度" data-zh="动画进度" data-en="Animation time">
        <output for="tour-time" aria-live="off">0:00 / 0:11</output>
        ${button('recenter','复位视角','Reset view','rotate')}
      </div>
    </div>
  </section>`;
}

function navigation(){
  return `<div class="nav-story" id="navigation" hidden>
    <div class="overline">EMBODIED AI &nbsp; / &nbsp; ${tx('动画示意','Illustration')}</div>
    <h2 id="navigation-title">${tx('轮式人形机器人','Wheeled humanoid','embodied-heading')}</h2>
    <p class="navigation-intro">${tx('轮子能过去，头和手呢？机器人把地面和高处的障碍信息结合起来，同时规划底盘路线和上身姿态。','Can the head and arms clear a path that fits the wheels? Combining observations at different heights lets the robot plan its route and posture together.','embodied-intro')}</p>
    <div class="chapters" role="group" aria-label="分段查看" data-zh="分段查看" data-en="Jump to a movement">
      <button type="button" data-cue="1.85"><small>01</small>${tx('绕开锥桶','Steer around')}</button>
      <button type="button" data-cue="5.95"><small>02</small>${tx('收臂降身','Duck under')}</button>
      <button type="button" data-cue="10.24"><small>03</small>${tx('起身挥手','Rise and wave')}</button>
    </div>
    <div class="phase-note" aria-live="polite" aria-atomic="true">
      <p>${tx('前方出现锥桶。四个车轮分别调整方向，沿弧线绕开它。','The base detects the cone. Each wheel steers independently as the robot curves around it.','embodied-steer')}</p>
      <p hidden>${tx('头顶的传感器发现横杆。机器人收拢双臂，降低躯干，从杆下通过。','A low bar blocks the space above the wheels. The robot tucks its arms in and lowers its torso to pass underneath.','embodied-duck')}</p>
      <p hidden>${tx('通过横杆后，机器人直起身子，转身向研究员挥手。','Once clear of the bar, the robot rises, turns and waves to the researcher.','embodied-wave')}</p>
    </div>
    <button type="button" class="back">${icon('left',16)}${tx('返回简介','Back to profile')}</button>
  </div>`;
}
function benchmark(asset){
  return `<section class="benchmark" id="benchmark" aria-labelledby="bench-title">
    <div class="bench-copy">
      <div class="overline">MESHBIND &nbsp; / &nbsp; SFB</div>
      <h4 class="bench-heading" id="bench-title">SUScape-Flow<br><em>Benchmark</em></h4>
      <p>${tx('非刚性目标只占测试集有效点的 0.45%。平均误差很容易掩盖手和脚的运动偏差。为此，我们分别统计刚性、半刚性和非刚性三组的端点误差。','Non-rigid objects account for just 0.45% of valid test points. To make errors on moving limbs visible, we report endpoint error separately for rigid, semi-rigid and non-rigid motion.','bench-description')}</p>
      <dl>${[['1,059','段序列','sequences'],['41,196','帧','frames'],['2 Hz','采样频率','sampling rate']].map(([n,zh,en])=>`<div><dt>${n}</dt><dd>${tx(zh,en)}</dd></div>`).join('')}</dl>
      <div class="bench-links">${link('https://arxiv.org/html/2610.12895v1#S5',tx('评测协议','Protocol')+icon('open',15))}
        <button class="show-comparison" data-image="${asset('pedestrian-flow.jpg')}" type="button" aria-haspopup="dialog">${tx('运动对比图','Flow comparison')}${icon('zoom',15)}</button>
      </div>
    </div>
    <figure class="movie">
      <div class="player">
        <video controls playsinline preload="none" poster="${asset('benchmark-preview.jpg')}" src="${asset('benchmark-tour.mp4')}" aria-describedby="tour-caption"></video>
        <button class="watch" type="button" aria-label="播放演示" data-zh="播放 31 秒演示" data-en="Play 31-second demo">${icon('resume',28)}</button>
      </div>
      <figcaption id="tour-caption">${tx('31 秒无声演示 · 排行榜、训练曲线和点云中的行人网格','31 s · Silent tour of the leaderboard, training curves and pedestrian meshes in LiDAR scans','bench-tour')}</figcaption>
    </figure>
  </section>`;
}
export function body(asset,portable) {
  const nav=`<nav data-zh="主导航" data-en="Main navigation" aria-label="主导航">
      <a href="#papers">${tx('论文','Papers')}</a>

      <a href="#embodied">${tx('具身智能','Embodied AI')}</a>
      <a href="#about">${tx('经历','Background')}</a>
      ${link('https://github.com/YQChen8','GitHub'+icon('open',14))}
    </nav>`;
  return `<body id="top"><a class="skip" href="#papers">${tx('跳到论文','Skip to papers')}</a>
    <div class="wrap">
      <header>
        <a class="mark" href="#top">${logo(30)}<span>YQChen8</span></a>
        ${nav}
        <div class="options"><button type="button" class="lang" aria-label="Switch to English">EN</button>${button('theme','切换深色模式','Change theme','moon+sun')}</div>
      </header>
      <main>
        ${introduction(asset)}
        <section id="papers" aria-labelledby="papers-title">
          <div class="section-head">
            <h2 id="papers-title">${tx('代表论文','Selected papers','papers-title')}</h2>
            <div class="filters" role="group" aria-label="筛选论文" data-zh="筛选论文" data-en="Filter papers">
              ${[['all','全部','All'],['published','已发表','Published'],['preprint','预印本','Preprint']].map(([k,z,e],i)=>`<button type="button" data-filter="${k}" aria-pressed="${i===0}">${tx(z,e)}</button>`).join('')}
            </div>
          </div>
          ${papers.map((p,i)=>paper(p,i,asset,portable)).join('\n')}
        </section>
        <section id="about" aria-labelledby="about-title">
          <h2 id="about-title">${tx('教育与经历','Background','about-title')}</h2>
          <ol>${experience.map((entry,i)=>`<li><span class="when">${Array.isArray(entry.time)?pair(entry.time):entry.time+(!entry.time.endsWith('–')?'':' '+tx('至今','present'))}</span>
            <div><h3>${pair(entry.title,'about-'+i+'-title')}</h3>${entry.text?' <p>'+pair(entry.text,'about-'+i+'-text')+'</p>':''}</div></li>`).join('')}</ol>
        </section>
      </main>
      <footer><span>Yinqi Chen &nbsp; · &nbsp; SUSTech</span>
        <div>${portable?button('edit','编辑文字','Edit text','pencil'):link('assets/NOTICE.txt',tx('鸣谢','Credits'))}
          ${link('https://github.com/YQChen8','GitHub'+icon('open',14))}
          <a href="#top">${tx('回到顶部','Top')} ${icon('up',14)}</a>
        </div>
      </footer>
    </div>
    <dialog id="viewer" aria-labelledby="focus-caption">
      <div class="viewer-head"><span id="focus-caption"></span><button class="zoom-toggle" type="button" title="Zoom" aria-label="放大或缩小" data-en="Toggle zoom" data-zh="放大或缩小">${icon('zoom')}</button>${button('dismiss','关闭','Close','close')}</div>
      <div class="image-box"><img alt=""></div><a class="view-source" target="_blank" rel="noopener noreferrer">${tx('查看论文原文','Open full text')} ${icon('open',15)}</a>
    </dialog>
    <div id="notice" role="status"></div>`;
}
