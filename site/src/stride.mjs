// Orthographic projection of a linked figure. The stance foot fixes the
// height of the pelvis. Arms and legs swing in opposite directions.
const {sin,cos,round}=Math;
const coord=([x,y])=>round(10*x)/10+' '+round(10*y)/10;
function limb(a,b,w,r){
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
  function side([x,y],s){return coord([x+s*sin(angle),y-s*cos(angle)])}
  return `M${side(a,w)}L${side(b,r)} ${side(b,-r)} ${side(a,-w)}Z M${side(a,w)}L${side(b,-r)}`;
}
export function stride(phase){
  const step=(p,length,angle)=>[p[0]+length*sin(angle),p[1]+length*cos(angle)];
  const sides=[-1,1].map(sign=>{
    const swing=sign*sin(phase),up=Math.max(0,sign*cos(phase));
    const hip=.08+.45*swing+.27*up,knee=hip-.16-.85*up;
    return {sign,swing,up,hip,knee,span:15.3*cos(hip)+15*cos(knee)};
  });
  const y=73-Math.max(...sides.map(side=>side.span));
  const shoulder=[2,y-18.5],pelvis=[0,y];
  let d=limb(pelvis,shoulder,4.5,6);
  d+=`M2 ${round(10*(y-19))/10}v-3m-4-8 5-3 4 3 -1 6 -4 2 -4-3Z m0 0 4 8 5-8`;
  for(const {sign,swing,up,hip,knee} of sides){
    const root=[sign*1.35,y],joint=step(root,15.3,hip),heel=step(joint,15,knee);
    const toe=[heel[0]+5.7,heel[1]+1.55+up*1.3];
    const arm=[shoulder[0]-sign*2,shoulder[1]];
    const elbow=step(arm,11.7,-.52*swing-.14);
    const wrist=step(elbow,12.2,-.55*swing+.43);
    d+=limb(root,joint,3.35,2.2)+limb(joint,heel,2.6,1.36)+limb(heel,toe,1.72,1.15);
    d+=limb(arm,elbow,2.1,1.62)+limb(elbow,wrist,1.68,1.1);
  }
  return d;
}
