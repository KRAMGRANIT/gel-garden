import {createBlob,center,step,fixedStepper} from './soft-body.js';
const canvas=document.querySelector('#garden'),ctx=canvas.getContext('2d');
const score=document.querySelector('#score'),status=document.querySelector('#status');
const W=720,H=460,bounds={left:15,right:705,top:15,bottom:445};
const rocks=[{x:205,y:150,r:42},{x:374,y:270,r:48},{x:550,y:137,r:40},{x:572,y:350,r:29},{x:130,y:345,r:30}];
const seeds0=[[104,75],[322,105],[458,167],[642,75],[650,272],[461,387],[252,379],[93,242]];
let blob,seeds,won=false,target=null,pointer=null;
const keys=new Set();
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function reset(){blob=createBlob(78,170,29,28);seeds=seeds0.map(([x,y])=>({x,y,found:false}));won=false;target=null;pointer=null;keys.clear();score.textContent='0 / 8';status.textContent='Explore the garden';}
reset();
document.querySelector('#reset').addEventListener('click',()=>{reset();canvas.focus({preventScroll:true});});
const moves=['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'];
canvas.addEventListener('keydown',e=>{const key=e.key.toLowerCase();if(moves.includes(key)){e.preventDefault();keys.add(key);target=null;}});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
canvas.addEventListener('blur',()=>{keys.clear();target=null;pointer=null;});
document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();target=null;pointer=null;}});
function point(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};}
canvas.addEventListener('pointerdown',e=>{if(pointer!==null||e.button!==0)return;canvas.focus({preventScroll:true});pointer=e.pointerId;canvas.setPointerCapture(e.pointerId);target=point(e);});
canvas.addEventListener('pointermove',e=>{if(pointer===e.pointerId)target=point(e);});
for(const kind of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(kind,e=>{if(pointer===e.pointerId){pointer=null;target=null;}});
function tick(dt){
 const ax=Number(keys.has('arrowright')||keys.has('d'))-Number(keys.has('arrowleft')||keys.has('a'));
 const ay=Number(keys.has('arrowdown')||keys.has('s'))-Number(keys.has('arrowup')||keys.has('w'));
 const len=Math.max(1,Math.hypot(ax,ay));
 const c=step(blob,dt,{ax:ax/len*1450,ay:ay/len*1450,damping:.96,target,bounds,obstacles:rocks});
 let changed=false;for(const seed of seeds){if(!seed.found&&Math.hypot(c.x-seed.x,c.y-seed.y)<blob.radius+7){seed.found=true;changed=true;}}
 if(changed){const count=seeds.filter(s=>s.found).length;score.textContent=count+' / 8';if(count===8&&!won){won=true;status.textContent='Garden complete!';}else status.textContent='Keep exploring';}
}
function shape(points){
 const n=points.length;ctx.beginPath();const first=points[0],last=points[n-1];ctx.moveTo((first.x+last.x)/2,(first.y+last.y)/2);
 for(let i=0;i<n;i++){const p=points[i],q=points[(i+1)%n];ctx.quadraticCurveTo(p.x,p.y,(p.x+q.x)/2,(p.y+q.y)/2);}ctx.closePath();
}
function draw(t){
 const bg=ctx.createRadialGradient(240,80,1,350,230,500);bg.addColorStop(0,'#375c5e');bg.addColorStop(.5,'#23414a');bg.addColorStop(1,'#13262f');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='#d2fff00b';ctx.lineWidth=1;for(let x=20;x<W;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}for(let y=20;y<H;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
 for(const ob of rocks){ctx.save();ctx.shadowColor='#07171990';ctx.shadowBlur=16;ctx.shadowOffsetY=10;const g=ctx.createRadialGradient(ob.x-ob.r*.3,ob.y-ob.r*.4,2,ob.x,ob.y,ob.r);g.addColorStop(0,'#8baca9');g.addColorStop(.4,'#4d7375');g.addColorStop(1,'#1a3440');ctx.fillStyle=g;ctx.beginPath();ctx.arc(ob.x,ob.y,ob.r,0,Math.PI*2);ctx.fill();ctx.restore();}
 for(let i=0;i<seeds.length;i++){const s=seeds[i];if(s.found)continue;let r=7.5+(reduce.matches?0:Math.sin(t*.003+i)*1.1);const g=ctx.createRadialGradient(s.x-2,s.y-3,1,s.x,s.y,r+1);g.addColorStop(0,'#fff8d2');g.addColorStop(.45,'#ffe18e');g.addColorStop(1,'#c68139');ctx.save();ctx.shadowColor='#f8cc79bb';ctx.shadowBlur=16;ctx.fillStyle=g;ctx.beginPath();ctx.arc(s.x,s.y,r,0,Math.PI*2);ctx.fill();ctx.restore();}
 const c=center(blob),r=blob.radius;
 ctx.save();ctx.shadowColor='#0008';ctx.shadowBlur=15;ctx.shadowOffsetY=8;shape(blob.points);
 const gel=ctx.createRadialGradient(c.x-r*.37,c.y-r*.43,1,c.x,c.y,r*1.3);gel.addColorStop(0,'#d7fff4');gel.addColorStop(.22,'#95f2d7');gel.addColorStop(.65,'#3db6aa');gel.addColorStop(.9,'#247a8d');gel.addColorStop(1,'#193e64');ctx.fillStyle=gel;ctx.fill();ctx.restore();
 ctx.save();shape(blob.points);ctx.clip();const gloss=ctx.createRadialGradient(c.x-r*.32,c.y-r*.49,0,c.x-r*.32,c.y-r*.49,r*.68);gloss.addColorStop(0,'#ffffffc0');gloss.addColorStop(1,'#ffffff00');ctx.fillStyle=gloss;ctx.fillRect(c.x-r*2,c.y-r*2,r*4,r*4);ctx.restore();
 shape(blob.points);ctx.strokeStyle='#b9ffe742';ctx.lineWidth=1.5;ctx.stroke();
 if(won){ctx.fillStyle='#0b202bb8';ctx.fillRect(0,0,W,H);ctx.fillStyle='#effef8';ctx.textAlign='center';ctx.font='bold 36px system-ui';ctx.fillText('Garden complete!',W/2,H/2);ctx.font='17px system-ui';ctx.fillText('Restart to explore again',W/2,H/2+38);}
}
const advance=fixedStepper(tick);let last=performance.now();
function frame(t){advance((t-last)/1000);last=t;draw(t);requestAnimationFrame(frame);}
requestAnimationFrame(frame);
