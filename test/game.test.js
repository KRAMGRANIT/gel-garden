import test from 'node:test';
import assert from 'node:assert/strict';
test('actual demo entry: pointer input, complete level, restart, keyboard, event cancellation',async()=>{
 class Element{
  constructor(){this.handlers={};this.textContent='';}
  addEventListener(n,fn){(this.handlers[n]??=[]).push(fn);}
  fire(n,extra={}){const e={button:0,preventDefault(){},pointerId:1,...extra};for(const fn of this.handlers[n]??[])fn(e);}
  focus(){}setPointerCapture(){}getBoundingClientRect(){return {left:0,top:0,width:720,height:460};}
  getContext(){const gradient={addColorStop(){}};return new Proxy({createRadialGradient(){return gradient;}},{get(o,k){if(k in o)return o[k];return ()=>{};}});}
 }
 const canvas=new Element(),score=new Element(),status=new Element(),reset=new Element();
 const doc=new Element();doc.hidden=false;doc.querySelector=s=>({'#garden':canvas,'#score':score,'#status':status,'#reset':reset})[s];
 globalThis.document=doc;globalThis.window=new Element();globalThis.matchMedia=()=>({matches:true});let frame;
 globalThis.requestAnimationFrame=fn=>{frame=fn;};
 let t=performance.now();
 await import('../src/game.js');
 function run(n){for(let i=0;i<n;i++){t+=1000/120;frame(t);}}
 assert.equal(score.textContent,'0 / 8');canvas.fire('pointerdown',{clientX:104,clientY:75});
 for(const [x,y] of [[104,75],[322,105],[458,105],[458,167],[642,75],[650,272],[645,385],[461,387],[252,379],[93,242]]){
  canvas.fire('pointermove',{clientX:x,clientY:y});run(190);
 }
 assert.equal(score.textContent,'8 / 8');assert.equal(status.textContent,'Garden complete!');
 canvas.fire('pointerup');reset.fire('click');assert.equal(score.textContent,'0 / 8');
 canvas.fire('keydown',{key:'ArrowUp'});run(110);window.fire('keyup',{key:'ArrowUp'});
 canvas.fire('pointerdown',{clientX:104,clientY:75});run(190);assert.ok(Number(score.textContent.split('/')[0])>=1);
 canvas.fire('pointercancel');canvas.fire('pointerdown',{clientX:322,clientY:105});run(190);assert.ok(Number(score.textContent.split('/')[0])>=2);
 doc.hidden=true;doc.fire('visibilitychange');doc.hidden=false;reset.fire('click');assert.equal(score.textContent,'0 / 8');
});
