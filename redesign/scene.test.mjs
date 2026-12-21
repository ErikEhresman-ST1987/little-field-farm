import test from 'node:test';
import assert from 'node:assert/strict';
import {SCENES,landscape,plotArt} from './art.mjs';
const hit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
for(const [name,sc] of Object.entries(SCENES)){
 test(name+' scene stable action IDs and geometry',()=>{
  assert.equal(sc.plots.length,6);
  assert.deepEqual(sc.hotspots.map(h=>h.id).sort(),['arrival','barn','event','house','pasture','stand']);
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

import {ZONES,GRAPH,canTravel,zoneLandscape} from './zones.mjs';
test('zone graph is reciprocal, no shortcuts, no dead ends',()=>{
 assert.deepEqual(GRAPH.home,['pasture']);
 assert.equal(canTravel('home','workshops'),false);
 for(const [from,links] of Object.entries(GRAPH))for(const to of links)assert.ok(canTravel(to,from));
});
for(const [zone,layouts] of Object.entries(ZONES))for(const [name,sc] of Object.entries(layouts))test(zone+' '+name+' stable navigable targets',()=>{
 assert.equal(sc.plots.length,0);const width=name==='portrait'?300:480;
 for(const [i,r] of sc.hotspots.entries()){
  assert.ok(r.x>=0&&r.y>=0&&r.x+r.w<=sc.w&&r.y+r.h<=sc.h);
  assert.ok(Math.min(r.w,r.h)*width/sc.w>=44);
  assert.ok(sc.hotspots.every((q,j)=>i===j||!hit(r,q)));
 }
 assert.deepEqual(sc.hotspots.filter(r=>canTravel(zone,r.id)).map(r=>r.id).sort(),[...GRAPH[zone]].sort());
 assert.ok(zoneLandscape(zone,name,{chicken:true,cow:true,sheep:true}).includes('viewBox="0 0 '+sc.w+' '+sc.h+'"'));
});

// Native art remains independent of gameplay; order matters for SVG occlusion.
for(const name of ['wide','portrait']){
 test(name+' pasture shelters and fences have consistent depth and ownership',()=>{
  const owned=Object.freeze({chicken:true,cow:true,sheep:true});
  const svg=zoneLandscape('pasture',name,owned);
  for(const [id,art] of [['chicken','chicken-coop'],['cow','dairy-barn'],['sheep','sheep-shelter']]){
   const section=svg.split('data-art="paddock-'+id+'"')[1].split('data-art="paddock-')[0];
   const layers=['rear-fence','shelter','animals','front-fence'].map(layer=>section.indexOf('data-layer="'+layer+'"'));
   assert.ok(layers.every((pos,i)=>pos>=0&&(i===0||pos>layers[i-1])));
   assert.ok(section.includes('data-art="'+art+'"'));
  }
  assert.equal((svg.match(/data-art="sheep-face"/g)||[]).length,2);
  assert.ok(!zoneLandscape('pasture',name,{chicken:true,cow:true}).includes('data-art="sheep-face"'));
  assert.equal(zoneLandscape('pasture',name,owned),svg);
 });
 test(name+' workshops have independent deterministic building art',()=>{
  const svg=zoneLandscape('workshops',name);
  for(const id of ['bakery','creamery','textile']){
   assert.equal((svg.match(new RegExp('data-art="'+id+'-building"','g'))||[]).length,1);
  }
  assert.ok(svg.includes('BAKERY')&&svg.includes('CREAMERY')&&svg.includes('WEAVING'));
  assert.equal(zoneLandscape('workshops',name),svg);
 });
}
