import {beforeFiber} from './test-fixtures.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,transition,validate,migrate,backup,restore,openStore,KEY,ITEMS,currentEvent,r06ItemIds} from './model.mjs';
import {NEIGHBOR_IDS,REQUESTS,relationship,nextRelationship,requestEligible,requestReady,requestReward,currentRequest,milestoneGift} from './neighbors.mjs';
import {TREE_IDS} from './orchard.mjs';
const T=1800000000000;
const act=(s,a,t=T)=>{const r=transition(s,a,t);assert.ok(r.ok,r.message);return r.state;};
const reject=(s,a,t=T)=>{const before=JSON.stringify(s),r=transition(s,a,t);assert.equal(r.ok,false);assert.equal(r.state,s);assert.equal(JSON.stringify(s),before);};
const command=(s,id,type,t=T)=>act(s,{type,id,requestSerial:s.neighbors[id].serial},t);
const supply=(s,id)=>{for(const [k,q] of Object.entries(currentRequest(s,id).needs))s.inventory[k]=q;return s;};
function mature(){let s=fresh(T);s.coins=10000;for(const id of ['cow','sheep'])s=act(s,{type:'buy-animal',id});for(const id of ['creamery','textile'])s=act(s,{type:'buy-facility',id});s=act(s,{type:'buy-orchard'});for(const id of TREE_IDS)s=act(s,{type:'plant-tree',id});return s;}
test('four independent initial offers, 56 authored orders, known items, all tiers accessible without expansion',()=>{
 const s=fresh(T);assert.equal(Object.keys(s.neighbors).length,4);
 for(const id of NEIGHBOR_IDS){
  assert.equal(Object.values(REQUESTS[id]).filter(d=>!d.adventure&&!Object.keys(d.needs).some(k=>!r06ItemIds.includes(k))).length,14);
  for(const d of Object.values(REQUESTS[id])){for(const [k,q] of Object.entries(d.needs)){assert.ok(ITEMS[k]);assert.ok(Number.isInteger(q)&&q>0);}assert.ok(requestReward(d,ITEMS)>Object.entries(d.needs).reduce((n,[k,q])=>n+ITEMS[k].price*q,0));}
  assert.equal(s.neighbors[id].serial,1);assert.equal(s.neighbors[id].completed,0);assert.ok(requestEligible(s,currentRequest(s,id),0));
  for(const count of [0,5,15,30,60])assert.ok(Object.values(REQUESTS[id]).some(d=>d.at===count&&requestEligible(s,d,count)),id+':'+count);
 }
});
test('actual planting/harvest, atomic whole delivery, no event/sale conflict or stale replay',()=>{
 let s=fresh(T);const id='juliette',serial=s.neighbors[id].serial,board=structuredClone(s.board),others=structuredClone(s.neighbors);
 reject(s,{type:'deliver-request',id,requestSerial:serial});
 s=act(s,{type:'plant',id:'squash',index:2},T);s=act(s,{type:'plant',id:'chard',index:3},T);
 s=act(s,{type:'harvest',index:2},T+50000);reject(s,{type:'deliver-request',id,requestSerial:serial});
 s=act(s,{type:'harvest',index:3},T+50000);assert.ok(requestReady(s,id));const coins=s.coins,reward=requestReward(currentRequest(s,id),ITEMS);
 s=command(s,id,'deliver-request',T+50000);assert.equal(s.coins,coins+reward);assert.equal(s.inventory.squash,0);assert.equal(s.inventory.chard,0);assert.equal(s.neighbors[id].completed,1);assert.equal(s.neighbors[id].delivered,true);assert.ok(s.visits.includes(id));assert.deepEqual(s.board,board);
 for(const k of NEIGHBOR_IDS.filter(k=>k!==id))assert.deepEqual(s.neighbors[k],others[k]);
 s=restore(backup(s,T+50000));reject(s,{type:'deliver-request',id,requestSerial:serial});reject(s,{type:'pass-request',id,requestSerial:serial});s=command(s,id,'next-request');assert.notEqual(s.neighbors[id].serial,serial);reject(s,{type:'deliver-request',id,requestSerial:serial});
});
test('passing rotates an offer freely without cost, loss or timer; locked supply filtered',()=>{
 let s=fresh(T);const id='felix',board=structuredClone(s.board),coins=s.coins,old=structuredClone(s.inventory);
 for(let i=0;i<50;i++){
  const before=s.neighbors[id].offer,serial=s.neighbors[id].serial;s=command(s,id,'pass-request',T+i*86400000);
  assert.notEqual(s.neighbors[id].offer,before);assert.ok(requestEligible(s,currentRequest(s,id),0));assert.equal(s.neighbors[id].serial,serial+1);
  reject(s,{type:'pass-request',id,requestSerial:serial});reject(s,{type:'next-request',id,requestSerial:s.neighbors[id].serial});
 }
 assert.equal(s.neighbors[id].completed,0);assert.equal(s.coins,coins);assert.deepEqual(s.inventory,old);assert.deepEqual(s.board,board);
 reject(s,{type:'pass-request',id:'__proto__',requestSerial:1});
});
test('all relationship thresholds: four residents reach close friend; gifts paid once, full eligible catalog observed, bounded saves',()=>{
 let s=mature();const observed=new Set();for(const id of NEIGHBOR_IDS){
  for(let i=1;i<=100;i++){
   const d=currentRequest(s,id);observed.add(id+':'+d.id);assert.ok(requestEligible(s,d,i-1));let n=s.neighbors[id];supply(s,id);const stock={...s.inventory},reward=requestReward(d,ITEMS),coins=s.coins,serial=n.serial,gift=milestoneGift(id,i);
   s=command(s,id,'deliver-request');assert.equal(s.neighbors[id].completed,i);assert.equal(s.coins,coins+reward);
   for(const k of Object.keys(stock))assert.equal(s.inventory[k],stock[k]-(d.needs[k]||0)+(gift?.id===k?gift.quantity:0),k);
   if(gift){assert.equal(relationship(i).at,i);s=restore(backup(s,T));reject(s,{type:'deliver-request',id,requestSerial:serial});}
   s=command(s,id,'next-request');assert.notEqual(currentRequest(s,id).id,d.id);
  }
  assert.equal(relationship(s.neighbors[id].completed).name,'Close friend');assert.equal(nextRelationship(100),null);
 }
 assert.equal(observed.size,56);assert.ok(JSON.stringify(s.neighbors).length<4000);
 console.log('Neighbor simulation: 400 deliveries, '+observed.size+' distinct configurations across 4 relationships; '+JSON.stringify(s.neighbors).length+' bytes');
});
test('actual orchard harvest supplies Juliette and existing recipes remain available to requests',()=>{
 let s=mature();let id='juliette',n=0;while(currentRequest(s,id).id!=='apple-menu'&&n++<10)s=command(s,id,'pass-request');
 assert.equal(currentRequest(s,id).id,'apple-menu');
 s=act(s,{type:'harvest-tree',id:'apple'},T+180000);s=act(s,{type:'harvest-tree',id:'apple'},T+270000);
 s=act(s,{type:'harvest',index:0},T+270000);s=act(s,{type:'plant',id:'chard',index:2},T+270000);s=act(s,{type:'harvest',index:2},T+305000);s=act(s,{type:'feed',id:'chicken'},T+305000);s=act(s,{type:'collect-animal',id:'chicken'},T+365000);
 assert.ok(requestReady(s,id));s=command(s,id,'deliver-request',T+365000);assert.equal(s.inventory.apple,2);assert.equal(s.inventory.wheat,1);assert.equal(s.inventory.eggs,1);
});
test('schema 5 migration preserves exact farm and current event/jobs/trees/visits, initializes relationships, protects corrupt and quota-failed state',()=>{
 let old=mature();old=act(old,{type:'start-event',eventSerial:currentEvent(old).serial});old=act(old,{type:'visit',id:'felix'});old.inventory.wheat=3;old=act(old,{type:'produce',id:'bakery',recipe:'bread'},T);old=beforeFiber(old);old.version=5;delete old.neighbors;delete old.opportunities;old.inventory=Object.fromEntries(Object.entries(old.inventory).filter(([id])=>!['passionfruit','passionfruit-smoothie','orchard-crumble','peach-tart'].includes(id)));const s=migrate(old);
 assert.equal(s.version,11);for(const k of Object.keys(old).filter(k=>k!=='version'))assert.deepEqual(k==='inventory'?Object.fromEntries(Object.keys(old.inventory).map(id=>[id,s.inventory[id]])):beforeFiber(s)[k],old[k],k);assert.equal(s.neighbors.felix.completed,0);
 assert.deepEqual(restore({app:'little-field-farm-redesign',format:1,data:old}),s);
 for(const edit of [n=>n.juliette.completed=8,n=>n.juliette.offer='unknown',n=>n.juliette.seen['supper-greens']=0,n=>n.andy.serial=0,n=>n.felix.delivered='yes',n=>delete n.keiko]){
  const bad=structuredClone(s);edit(bad.neighbors);assert.throws(()=>validate(bad));
 }
 let bytes=JSON.stringify(old),fail=true,storage={getItem:k=>k===KEY?bytes:null,setItem:(k,v)=>{if(fail)throw Error('quota');bytes=v;}};
 assert.equal(openStore(storage,T).state,null);assert.equal(bytes,JSON.stringify(old));fail=false;
 const store=openStore(storage,T);assert.deepEqual(store.state,s);const before=bytes;fail=true;let ready=structuredClone(s);supply(ready,'juliette');const delivered=command(ready,'juliette','deliver-request');assert.throws(()=>store.save(delivered));assert.equal(bytes,before);
});
test('real workshop goods delivered to a neighbor, shared stock unavailable for subsequent sale',()=>{
 let s=fresh(T);const id='juliette';s=command(s,id,'pass-request');assert.equal(currentRequest(s,id).id,'breakfast-bread');
 s=act(s,{type:'harvest',index:0},T);s=act(s,{type:'produce',id:'bakery',recipe:'bread'},T);
 s=act(s,{type:'plant',id:'chard',index:2},T);s=act(s,{type:'harvest',index:2},T+35000);s=act(s,{type:'feed',id:'chicken'},T+35000);
 s=act(s,{type:'collect-product',id:'bakery'},T+60000);s=act(s,{type:'collect-animal',id:'chicken'},T+95000);
 assert.ok(requestReady(s,id));s=command(s,id,'deliver-request',T+95000);assert.equal(s.inventory.bread,0);assert.equal(s.inventory.eggs,0);reject(s,{type:'sell',id:'bread',quantity:1},T+95000);
});
