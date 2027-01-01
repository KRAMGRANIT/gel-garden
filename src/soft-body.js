// Original standalone 2D position-based soft body. No external dependencies.
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export function signedArea(points) {
  let a = 0;
  for (let i = 0; i < points.length; i++) {
    const p = points[i], q = points[(i + 1) % points.length];
    a += p.x * q.y - p.y * q.x;
  }
  return a / 2;
}
export function createBlob(x, y, radius = 30, count = 24) {
  if (![x, y, radius].every(Number.isFinite) || radius <= 0 || !Number.isInteger(count) || count < 8 || count > 96) {
    throw new RangeError("Finite coordinates, positive radius, and 8–96 perimeter points required");
  }
  const points = Array.from({ length: count }, (_, i) => {
    const angle = i * Math.PI * 2 / count;
    const px = x + radius * Math.cos(angle), py = y + radius * Math.sin(angle);
    return { x: px, y: py, px, py };
  });
  const links = [];
  for (let i = 0; i < count; i++) {
    for (const [offset, stiffness] of [[1, .85], [2, .35], [Math.floor(count / 2), .11]]) {
      const j = (i + offset) % count;
      if (offset === count / 2 && i > j) continue;
      links.push({ i, j, rest: Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y), stiffness });
    }
  }
  return { points, links, area: signedArea(points), radius };
}
export function center(blob) {
  return blob.points.reduce((a,p) => ({x:a.x+p.x/blob.points.length,y:a.y+p.y/blob.points.length}),{x:0,y:0});
}
export function solveDistance(p, q, rest, stiffness) {
  const x = q.x - p.x, y = q.y - p.y, d = Math.hypot(x,y);
  if (d < 1e-8) return;
  const correction = (d-rest)/d * stiffness*.5;
  p.x+=x*correction; p.y+=y*correction; q.x-=x*correction; q.y-=y*correction;
}
function solveArea(blob, strength) {
  const ps=blob.points, n=ps.length;
  let denom=0;
  const gradient = ps.map((_,i)=>{
    const a=ps[(i+n-1)%n], b=ps[(i+1)%n];
    const x=(b.y-a.y)*.5, y=(a.x-b.x)*.5;
    denom+=x*x+y*y;
    return {x,y};
  });
  if(denom<1e-8)return;
  const correction=clamp((signedArea(ps)-blob.area)/denom, -.2,.2)*strength;
  for(let i=0;i<n;i++){ps[i].x-=gradient[i].x*correction; ps[i].y-=gradient[i].y*correction;}
}
export function step(blob, dt, options={}) {
  if(!Number.isFinite(dt)||dt<=0||dt>1/30) throw new RangeError("Use a fixed timestep up to 1/30 s");
  const {ax=0,ay=0,damping=.985,bounds,obstacles=[],target=null,iterations=7}=options;
  if(![ax,ay,damping].every(Number.isFinite)||damping<0||damping>1||!Number.isInteger(iterations)||iterations<1||iterations>30)throw new RangeError("Invalid simulation settings");
  const centroid=center(blob);
  const targetX=target?clamp((target.x-centroid.x)*19,-2200,2200):0;
  const targetY=target?clamp((target.y-centroid.y)*19,-2200,2200):0;
  for(const p of blob.points){
    const vx=(p.x-p.px)*damping, vy=(p.y-p.py)*damping;
    p.px=p.x;p.py=p.y;p.x+=vx+(ax+targetX)*dt*dt;p.y+=vy+(ay+targetY)*dt*dt;
  }
  for(let k=0;k<iterations;k++){
    for(const l of blob.links)solveDistance(blob.points[l.i],blob.points[l.j],l.rest,l.stiffness);
    solveArea(blob,.75);
    for(const p of blob.points){
      for(const ob of obstacles){
        const dx=p.x-ob.x,dy=p.y-ob.y,d=Math.hypot(dx,dy);
        if(d<ob.r){const nx=d>1e-8?dx/d:1,ny=d>1e-8?dy/d:0;p.x=ob.x+nx*ob.r;p.y=ob.y+ny*ob.r;}
      }
      if(bounds){p.x=clamp(p.x,bounds.left,bounds.right);p.y=clamp(p.y,bounds.top,bounds.bottom);}
    }
  }
  return center(blob);
}
export function fixedStepper(tick, {dt=1/120,maxSteps=12}={}){
  if(!Number.isFinite(dt)||dt<=0||!Number.isInteger(maxSteps)||maxSteps<1)throw new RangeError("Invalid fixed-step settings");
  let accumulator=0;
  return elapsed=>{
    if(!Number.isFinite(elapsed)||elapsed<0)return 0;
    accumulator=Math.min(accumulator+elapsed,dt*maxSteps);
    let n=0;
    while(accumulator+1e-10>=dt&&n<maxSteps){tick(dt);accumulator=Math.max(0,accumulator-dt);n++;}
    return n;
  };
}
