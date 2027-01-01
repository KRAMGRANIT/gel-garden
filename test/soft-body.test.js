import test from 'node:test';
import assert from 'node:assert/strict';
import {createBlob,signedArea,center,step,fixedStepper,solveDistance} from '../src/soft-body.js';
const near=(a,b,t=.001)=>assert.ok(Math.abs(a-b)<t,`${a} differs from ${b}`);
test('perimeter, symmetric center and positive area',()=>{
 const b=createBlob(200,100,40,24); assert.equal(b.points.length,24);
 near(center(b).x,200);near(center(b).y,100);assert.ok(b.area>4500&&b.area<5100);
});
test('invalid inputs rejected',()=>{assert.throws(()=>createBlob(0,0,0));assert.throws(()=>createBlob(0,0,20,3));assert.throws(()=>step(createBlob(0,0),.1));});
test('distance solver conserves midpoint',()=>{const p={x:0,y:0},q={x:10,y:0};solveDistance(p,q,4,1);near(p.x+q.x,10);near(q.x-p.x,4);});
test('unforced blob stays stable for 10 seconds',()=>{const b=createBlob(100,100);for(let i=0;i<1200;i++)step(b,1/120);near(center(b).x,100,.01);near(signedArea(b.points),b.area,.01);});
test('continuous force moves shape without changing its area materially',()=>{const b=createBlob(100,100);for(let i=0;i<240;i++)step(b,1/120,{ax:80});assert.ok(center(b).x>150);near(signedArea(b.points)/b.area,1,.03);});
test('border collisions bound all points',()=>{const b=createBlob(80,100);const bounds={left:0,right:160,top:0,bottom:180};for(let i=0;i<600;i++)step(b,1/120,{ax:400,ay:500,bounds});for(const p of b.points){assert.ok(p.x<=160&&p.x>=0&&p.y>=0&&p.y<=180);assert.ok(Number.isFinite(p.x+p.y));}});
test('circular obstacle keeps perimeter outside',()=>{const b=createBlob(100,100);const ob={x:155,y:100,r:24};for(let i=0;i<400;i++)step(b,1/120,{ax:400,obstacles:[ob],bounds:{left:0,right:300,top:0,bottom:200}});for(const p of b.points)assert.ok(Math.hypot(p.x-ob.x,p.y-ob.y)>23.99);});
test('target moves centroid and remains finite',()=>{const b=createBlob(64,64);for(let i=0;i<240;i++)step(b,1/120,{target:{x:222,y:120},bounds:{left:0,right:400,top:0,bottom:300}});assert.ok(center(b).x>130);assert.ok(b.points.every(p=>Number.isFinite(p.x+p.y)));});
test('identical simulation inputs yield identical coordinates',()=>{const a=createBlob(100,100),b=createBlob(100,100);for(let i=0;i<100;i++){step(a,1/120,{ax:i});step(b,1/120,{ax:i});}assert.deepEqual(a,b);});
test('fixed step is refresh-rate independent and caps long gaps',()=>{let n=0;const f=fixedStepper(()=>n++);for(let i=0;i<60;i++)f(1/60);assert.equal(n,120);assert.equal(f(100),12);assert.equal(f(-1),0);});
