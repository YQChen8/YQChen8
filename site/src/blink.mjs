// A blink holds briefly at full closure. Smoothing the ends keeps the
// lash stationary as the lids meet, even on lower refresh rate screens.
export function blinkAt(offset, hold, fall){
  const r=Math.min(1,Math.max(0,(Math.abs(offset)-hold)/fall));
  return 1-r*r*(3-2*r);
}

// Relative shape keys for the leading edge, half close and the closed arc.
// The iris stays fixed while the two lids roll over the curved eye surface.
export function poseLid(weights, closure){
  const t=Math.min(1,Math.max(0,closure));
  weights[0]=t<=.2?t/.2:Math.max(0,(.6-t)/.4);
  weights[1]=Math.max(0,Math.min((t-.2)/.4,(1-t)/.4));
  weights[2]=Math.max(0,(t-.6)/.4);
}
