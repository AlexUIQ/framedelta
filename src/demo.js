// Deterministic fictional captures, not measured performance.
export function demo(candidate, trial=0) {
  let state=8247 + Number(candidate) + trial * 49157;
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/2**32);
  return 'frametime_ms\n'+Array.from({length:2200},(_,i)=>{
    const base=(candidate?5.8:5.4) + random() * 1.65 + Math.max(0,Math.sin(i/125));
    const hitch=i<130 ? (candidate?6:9)*random() : random()<(candidate?.013:.044) ? 18+random()*54 : 0;
    return (base+hitch).toFixed(3);
  }).join('\n')+'\n';
}
