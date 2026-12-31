// Small, original method illustrations. No dataset samples or paper pixels
// are used to draw them. Every SVG also has a complete, static initial pose.
import {stride} from './stride.mjs';

const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const point=(x,y,r=1.3,opacity=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" opacity="${opacity}" stroke="none"/>`;
const sky=content=>`<svg class="diagram" aria-hidden="true" viewBox="0 0 176 84" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">${content}</svg>`;

function flow(){
  // A deterministic cloud for each of the two different motion vectors.
  const group=(x,y,sign)=>`<g transform="translate(${x} ${y}) rotate(-21) scale(${sign} 1)" class="${sign===1?'warm':'cool'}">
    <g class="returns-flow">
      ${many(48,i=>point(Math.round(19*Math.sin(i*13.9)*Math.sin(i)),Math.round(21*Math.cos(2.37*i)*Math.cos(i*4.38)),.9+i%3*.25,.2+i%5*.13))}
    </g>
    ${many(5,i=>`<g transform="translate(${-i%2*6} ${i*7-14})">
      <path d="M0 0H${31+i%3*4}m-4 -3 4 3-4 3" stroke-width="1.6"/>
      <circle class="return" r="2.2" stroke="none" fill="currentColor" style="--delay:-${i*.25}s"/>
    </g>`)}
  </g>`;
  return sky(`<g stroke-dasharray=".6 5.8" opacity=".22" stroke-width="1.5">
    ${many(8,i=>`<path transform="translate(0 ${i*7})" d="M4 19C70 66 99 -24 172 12"/>`)}
  </g>${group(59,51,-1)}${group(115,32,1)}`);
}

function mesh(){
  return sky(`<g opacity=".22" stroke-dasharray=".5 4">
    ${many(4,i=>`<path d="M7 ${67+i*4}h162"/>`)}
  </g>
  ${many(3,i=>`<path class="walker${i===2?' warm':''}" transform="translate(${35+52*i} 0)"
    opacity="${i===0?.48:1}" stroke-width="1.45" fill="currentColor" fill-opacity=".06" d="${stride(i*1.45-.95)}"/>`)}
  <path class="binding-returns" d="M52 31h21M101 31h21M53 42h19M102 42h19" stroke-width="2.3" opacity=".55" stroke-dasharray=".1 5"/>
  `);
}

function navigation(){
  const car=`<rect x="-10" y="-5.6" width="20" height="11.2" rx="3.5" fill="var(--paper)" stroke-width="1.6"/>
    <path d="M-6-4H6L4-2H-4ZM-6 4H6L4 2H-4ZM-6-4V4L-4 2V-2ZM6-4V4L4 2V-2Z" fill="currentColor" stroke-width=".7"/>`;
  return sky(`<g transform="rotate(-12 88 42)">
    <path d="M3 18H173M3 66H173" stroke-width="1.3" opacity=".35"/>
    <path d="M3 42H173" stroke-dasharray="5 7" opacity=".37"/>
    <path d="M3 55H35C64 55 51 29 84 29H105C138 29 122 55 153 55H173" class="route" stroke-width="2" stroke-dasharray="3 4"/>
    <g class="warm" transform="translate(91 55)">${car}<ellipse rx="18" ry="8.7" stroke-dasharray="1 3"/></g>
    <g class="drive" transform="translate(42 54) rotate(-12)">
      <path d="M14 -8Q19 0 14 8M18 -11Q25 0 18 11" opacity=".65"/>
      ${car}
    </g>
  </g>`);
}

function tracking(){
  const cuboid=`<path d="M-16-4 -4-10H16L5-4ZM-16-4V7H5L16 1V-10M5-4V7" fill="currentColor" fill-opacity=".13" stroke-width="1.5"/>`;
  return sky(`<path d="M8 60L167 10M8 74L167 24" stroke-width="1.2" opacity=".18" stroke-dasharray="2 5"/>
    <path d="M14 65L161 18" opacity=".37" stroke-width="2" stroke-dasharray=".8 5"/>
    <path d="M80 19L95 14V61L80 66Z" stroke="var(--muted)" fill="var(--muted)" opacity=".15"/>
    <path d="M18 64 88 42" class="rejoin" pathLength="1" stroke-width="2.4"/>
    <path d="M161 18 88 42" class="rejoin warm" pathLength="1" stroke-width="2.4"/>
    <g transform="translate(26 61)">${cuboid}</g>
    <g transform="translate(149 22)" class="warm">${cuboid}</g>
    <g class="forward">${cuboid}</g><g class="backward warm">${cuboid}</g>
    <g class="joined" transform="translate(88 42)">${cuboid}</g>
    <circle class="matched" cx="88" cy="42" r="15" opacity="0" stroke-width="1.2"/>`);
}

export function sketch(id){
  return {semanticflow:flow,meshbind:mesh,'ssf-pan':navigation,bitrack:tracking}[id]();
}

// Overhead illustration of the swept area through a narrow passage.
export function clearance(){
  return `<svg class="diagram passage" aria-hidden="true" viewBox="0 0 268 132" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
    <defs><pattern id="floor-points" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="1" fill="currentColor" opacity=".22" stroke="none"/></pattern></defs>
    <rect x="2" y="7" width="264" height="118" fill="url(#floor-points)" stroke="none"/>
    <path d="M10 101H54Q82 101 91 77T124 53H165Q189 54 202 73T233 91H253" stroke-width="30" opacity=".075"/>
    <path d="M10 101H54Q82 101 91 77T124 53H165Q189 54 202 73T233 91H253" class="route" stroke-width="1.7" stroke-dasharray="3 5"/>
    <g class="warm" stroke-width="1.6" fill="currentColor" fill-opacity=".11">
      <rect x="128" y="8" width="19" height="26" rx="3"/><rect x="128" y="72" width="19" height="49" rx="3"/>
      <circle cx="27" cy="43" r="12"/><rect x="210" y="18" rx="3" width="38" height="21"/>
    </g>
    <g transform="translate(252 91)">${point(0,0,4)}<circle r="9"/></g>
    <g class="drive" transform="translate(78 93) rotate(-38)">
      <path d="M8 0 48-27Q63 0 48 27Z" stroke="none" fill="currentColor" opacity=".12"/>
      <path d="M25-13Q32 0 25 13M36-19Q46 0 36 19M47-25Q60 0 47 25" opacity=".53" stroke-dasharray=".5 4" stroke-width="2"/>
      <circle r="14" fill="var(--paper)" stroke-width="1.7"/>
      <path d="M-5 -10L10 0 -5 10Z" fill="currentColor" stroke="none"/>
      <path class="arms" d="M1-11 -4-20 7-24M1 11 -4 20 7 24" stroke-width="5.5"/>
    </g>
  </svg>`;
}

export function layers(){
  // Sections of a sampled surface, with a vertical return through the layers.
  const grid=many(9,i=>`<path d="M${i*8} 0v64M0 ${i*8}h64"/>`);
  return `<svg class="diagram layers" aria-hidden="true" viewBox="0 0 268 132" fill="none" stroke="currentColor" stroke-linejoin="round">
    ${many(3,i=>`<g transform="translate(128 ${52-i*22})">
      <g class="slice" style="--sheet:${i}">
        <g transform="matrix(1.5 .56 -1.5 .56 0 0)">
          <rect width="64" height="64" fill="var(--paper)" fill-opacity=".83" stroke-width="1.25"/>
          <rect width="64" height="64" fill="currentColor" fill-opacity=".06" stroke="none"/>
          <g opacity=".31" stroke-width=".6">${grid}</g>
          <path d="M9 52Q4 26 26 31T40 19T57 5" class="contour" stroke-width="1.7"/>
          <g class="warm">${point(26,31,2.8)}${point(57,5,2)}</g>
        </g>
      </g></g>`)}
    <path d="M120.5 40V90M206 42V90" stroke-dasharray="2 4" class="warm" stroke-width="1.4"/>
  </svg>`;
}

// Nine highlighted returns per two thousand represent the reported 0.45%.
// This is a normalized frequency diagram, not the spatial distribution.
export function frequency(){
  return `<svg class="frequency" aria-hidden="true" viewBox="0 0 500 100">
    <defs>
      <pattern id="point-grid" width="5" height="5" patternUnits="userSpaceOnUse">
        <circle cx="2.5" cy="2.5" r="1.27" fill="#9eddd2"/>
      </pattern>
      <linearGradient id="rake"><stop stop-color="#b7fff0" stop-opacity="0"/><stop offset=".83" stop-color="#b7fff0"/><stop offset="1" stop-color="#b7fff0" stop-opacity="0"/></linearGradient>
      <mask id="samples-grid"><rect width="500" height="100" fill="url(#point-grid)"/></mask>
    </defs>
    <rect width="500" height="100" fill="url(#point-grid)" opacity=".38"/>
    <g mask="url(#samples-grid)"><rect class="sweep-grid" width="153" height="100" fill="url(#rake)"/></g>
    <g fill="#ffad70">${many(9,i=>`<circle cx="${397.5+(i%3)*5}" cy="${42.5+Math.floor(i/3)*5}" r="1.9"/>`)}</g>
    <circle cx="402.5" cy="47.5" r="17" stroke="#ffad70" stroke-width="1.5" fill="none"/>
  </svg>`;
}

// A continuous field of returns at the end of the page. Non-scaling
// strokes keep individual samples round even on a narrow screen.
export function landscape(){
  const lines=many(17,i=>{
    const y=21+4*i;
    const rise=68-5*i;
    return `<path vector-effect="non-scaling-stroke" d="M0 ${y+17}C151 ${y-rise} 258 ${y+53} 405 ${y+32}S624 ${y-rise*.82} 788 ${y+7}S1026 ${y+48} 1200 ${y+11}"/>`;
  });
  return `<svg class="landscape" aria-hidden="true" viewBox="0 0 1200 126" preserveAspectRatio="none">
    <defs>
      <linearGradient id="edge-fade">
        <stop stop-color="white" stop-opacity="0"/><stop offset=".13" stop-color="white"/>
        <stop offset=".87" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="return-light">
        <stop stop-color="var(--jade)" stop-opacity="0"/><stop offset=".4" stop-color="var(--jade)"/>
        <stop offset=".49" stop-color="var(--hot)"/><stop offset=".53" stop-color="var(--hot)"/>
        <stop offset=".64" stop-color="var(--jade)"/><stop offset="1" stop-color="var(--jade)" stop-opacity="0"/>
      </linearGradient>
      <mask id="rolling-samples" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="126">
        <g fill="none" stroke="url(#edge-fade)" stroke-linecap="round" stroke-width="2.1" stroke-dasharray=".1 6.4">${lines}</g>
      </mask>
    </defs>
    <g mask="url(#rolling-samples)">
      <rect width="1200" height="126" fill="var(--jade)" opacity=".23"/>
      <rect class="glint" x="-180" width="360" height="126" fill="url(#return-light)" transform="translate(805 0)"/>
    </g>
  </svg>`;
}
