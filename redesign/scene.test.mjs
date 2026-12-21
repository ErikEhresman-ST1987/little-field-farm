import test from 'node:test';
import assert from 'node:assert/strict';
import {SCENES,landscape,plotArt} from './art.mjs';
const hit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
for(const [name,sc] of Object.entries(SCENES)){
 test(name+' scene stable action IDs and geometry',()=>{
  assert.equal(sc.plots.length,6);
  assert.deepEqual(sc.hotspots.map(h=>h.id).sort(),['arrival','barn','event','house','stand']);
  for(const r of [...sc.plots,...sc.hotspots]){
   assert.ok(r.x>=0&&r.y>=0&&r.w>0&&r.h>0&&r.x+r.w<=sc.w&&r.y+r.h<=sc.h);
  }
  for(const [i,p] of sc.plots.entries()){
   assert.ok(sc.plots.every((q,j)=>i===j||!hit(p,q)));
   assert.ok(sc.hotspots.every(q=>!hit(p,q)));
  }
  for(const [i,p] of sc.hotspots.entries())for(const q of sc.hotspots.slice(i+1)){
   if(hit(p,q))assert.equal(p.id+':'+q.id,'barn:event');
  }
  assert.ok(landscape(name).includes('viewBox="0 0 '+sc.w+' '+sc.h+'"'));
 });
 test(name+' targets at representative minimum width',()=>{
  const width=name==='portrait'?300:480;
  for(const r of [...sc.plots,...sc.hotspots]){
   assert.ok(Math.min(r.w,r.h)*width/sc.w>=44,r.label||'bed');
  }
 });
}
