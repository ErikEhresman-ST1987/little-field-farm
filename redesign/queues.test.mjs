import {beforeFiber} from './test-fixtures.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,transition,validate,migrate,backup,restore,openStore,KEY} from './model.mjs';
import {FACILITIES,RECIPES,recipeSeconds,workshopStatus,SLOT_COSTS} from './production.mjs';
const T=1800000000000;
const act=(s,a,t=T)=>{const r=transition(s,a,t);assert.ok(r.ok,r.message);return r.state;};
const deny=(s,a,t=T)=>{const raw=JSON.stringify(s),r=transition(s,a,t);assert.equal(r.ok,false,r.message);assert.equal(r.state,s);assert.equal(JSON.stringify(s),raw);};
const rich=()=>({...fresh(T),coins:10000});
const slot=(id,slot)=>({type:'buy-slot',id,slot});
const make=(id,recipe,quantity=1)=>({type:'produce',id,recipe,quantity});
const collect=id=>({type:'collect-product',id});
const open=(s,id)=>s.facilities[id].level?s:act(s,{type:'buy-facility',id});
const menus={bakery:['bread','pie'],creamery:['cheese','strawberry-smoothie'],textile:['yarn','scarf']};
const supply=(s,recipes)=>{for(const r of recipes)for(const k of Object.keys(RECIPES[r].needs))s.inventory[k]=100;};
test('all three capacity ladders charge 200/350/500 independently; wrong, stale, locked and unaffordable actions do nothing',()=>{
 let s=rich();
 deny(s,slot('creamery',2));deny(s,slot('bakery',3));deny(s,slot('unknown',2));deny(s,slot('bakery','2'));
 for(const id of Object.keys(FACILITIES)){
  s=open(s,id);const others=Object.fromEntries(Object.entries(s.facilities).filter(([k])=>k!==id));
  for(const level of [2,3,4]){
   const cost=SLOT_COSTS[level];s.coins=cost-1;deny(s,slot(id,level));s.coins=cost;s=act(s,slot(id,level));assert.equal(s.coins,0);assert.equal(s.facilities[id].slots,level);deny(s,slot(id,level));
  }
  deny(s,slot(id,5));assert.equal(s.facilities[id].level,1);for(const k of Object.keys(others))assert.deepEqual(s.facilities[k],others[k]);
  s.coins=10000;
 }
});
test('mixed recipes run sequentially in all factories with double batches and exact ingredient deductions; slot freed on finish',()=>{
 for(const [id,recipes] of Object.entries(menus)){
  let s=open(rich(),id);s=act(s,{type:'upgrade-facility',id});s=act(s,{type:'expand-facility',id});
  for(const level of [2,3,4])s=act(s,slot(id,level));
  supply(s,recipes);const initial={...s.inventory};let end=T;
  const expected={};
  for(const [i,r] of [...recipes,...recipes].entries()){
   const q=i%2+1,prev=end;end+=recipeSeconds(RECIPES[r],3)*1000;
   s=act(s,make(id,r,q));const jobs=[s.facilities[id].job,...s.facilities[id].queue];
   assert.deepEqual(jobs[i],{product:r,quantity:q,start:prev,finish:end});
   for(const [k,n] of Object.entries(RECIPES[r].needs))initial[k]-=n*q;
   expected[r]=(expected[r]||0)+q;assert.deepEqual(s.inventory,initial);
  }
  deny(s,make(id,recipes[0]));const firstEnd=s.facilities[id].job.finish;
  deny(s,collect(id),firstEnd-1);assert.equal(workshopStatus(s.facilities[id],firstEnd).pending.length,3);
  assert.equal(workshopStatus(s.facilities[id],firstEnd).ready,1);
  s=act(s,make(id,recipes[0]),firstEnd);
  assert.equal(s.facilities[id].finished[recipes[0]],1);assert.equal(s.facilities[id].queue[2].start,end);
  assert.equal(workshopStatus(s.facilities[id],firstEnd).pending.length,4);
  s=act(s,collect(id),firstEnd);assert.equal(s.inventory[recipes[0]],initial[recipes[0]]+1- (RECIPES[recipes[0]].needs[recipes[0]]||0));
  deny(s,collect(id),firstEnd);
  const before={...s.inventory};s=restore(backup(s,T+86400000));s=act(s,collect(id),T+86400000);
  for(const [r,q] of Object.entries(expected))assert.equal(s.inventory[r],before[r]+q);
  assert.equal(s.facilities[id].job,null);assert.deepEqual(s.facilities[id].queue,[]);assert.deepEqual(s.facilities[id].finished,{});deny(s,collect(id),T+86400000);
 }
});
test('independent workshops, reserved ingredients cannot be spent or borrowed from uncollected output, after idle start uses current time',()=>{
 let s=rich();for(const id of Object.keys(FACILITIES)){s=open(s,id);s=act(s,slot(id,2));}
 s.inventory.wheat=6;s.inventory.milk=2;s.inventory.wool=2;
 s=act(s,make('bakery','bread'));s=act(s,make('bakery','bread'));s=act(s,make('creamery','cheese'));s=act(s,make('textile','yarn'));
 assert.equal(s.inventory.wheat,0);deny(s,{type:'sell',id:'wheat',quantity:1});deny(s,make('bakery','bread'),T+60000);deny(s,make('textile','scarf'),T+999999);
 deny(s,{type:'upgrade-facility',id:'textile'},T+999999);
 const later=T+999999;s.inventory.wool=2;s=act(s,make('textile','yarn'),later);assert.equal(s.facilities.textile.job.start,later);assert.equal(s.facilities.textile.finished.yarn,1);
 deny(s,{type:'upgrade-facility',id:'textile'},later);s=act(s,collect('creamery'),later);assert.equal(s.inventory.cheese,1);assert.equal(workshopStatus(s.facilities.bakery,later).ready,2);assert.equal(workshopStatus(s.facilities.textile,later).ready,1);
});
test('genuine v9 saves preserve active and ready jobs, all other state and backup, migration writes once',()=>{
 let old=rich();old=open(old,'creamery');old=open(old,'textile');old=act(old,{type:'upgrade-facility',id:'bakery'});old=act(old,{type:'expand-facility',id:'bakery'});
 old.inventory.wheat=6;old.inventory.milk=2;old=act(old,make('bakery','bread',2),T);old=act(old,make('creamery','cheese'),T+30000);
 old=beforeFiber(old);old.version=9;old.facilities=Object.fromEntries(Object.entries(old.facilities).map(([id,{level,job}])=>[id,{level,job}]));
 let bytes=JSON.stringify(old),writes=0;const storage={getItem:()=>bytes,setItem:(k,v)=>{assert.equal(k,KEY);bytes=v;writes++;}};
 let s=openStore(storage,T+50000).state;assert.equal(writes,1);assert.equal(s.version,11);
 for(const k of Object.keys(old).filter(k=>!['version','facilities'].includes(k)))assert.deepEqual(beforeFiber(s)[k],old[k]);
 for(const [id,a] of Object.entries(old.facilities))assert.deepEqual(s.facilities[id],{...a,slots:1,queue:[],finished:{}});
 assert.deepEqual(restore({app:'little-field-farm-redesign',format:1,data:old}),s);assert.deepEqual(openStore(storage,T+50000).state,s);assert.equal(writes,1);
 assert.equal(workshopStatus(s.facilities.bakery,T+50000).ready,2);assert.equal(workshopStatus(s.facilities.creamery,T+50000).pending.length,1);
 s=act(s,collect('bakery'),T+50000);assert.equal(s.inventory.bread,2);deny(s,collect('bakery'),T+50000);deny(s,collect('creamery'),T+50000);s=act(s,collect('creamery'),T+90000);assert.equal(s.inventory.cheese,1);
 const corrupt=structuredClone(old);corrupt.facilities.bakery.job.finish++;assert.throws(()=>migrate(corrupt));
 const raw=JSON.stringify(old),fail={getItem:()=>raw,setItem:()=>{throw Error('quota');}};assert.equal(openStore(fail,T).state,null);assert.equal(fail.getItem(),raw);
});
test('queue, slot and collection writes are atomic; invalid persisted queues and locked recipes rejected',()=>{
 let s=rich();s.inventory.wheat=12;s=act(s,slot('bakery',2));s=act(s,make('bakery','bread'));s=act(s,make('bakery','bread'));
 const checks=[a=>a.slots=1,a=>a.queue[0].start++,a=>a.queue[0].finish++,a=>a.queue[0].product='cheese',a=>a.queue[0].quantity=2,a=>a.finished={cheese:1},a=>a.finished={bread:0},a=>a.job=null,a=>delete a.queue,a=>a.finished={'orchard-crumble':1}];
 for(const mutate of checks){const bad=structuredClone(s);mutate(bad.facilities.bakery);assert.throws(()=>validate(bad));}
 deny(s,make('bakery','orchard-crumble'),T+999999);
 let bytes=JSON.stringify(s),fail=false;const storage={getItem:()=>bytes,setItem:(k,v)=>{if(fail)throw Error('quota');bytes=v;}};
 const store=openStore(storage,T);fail=true;
 for(const [a,t] of [[slot('bakery',3),T],[make('bakery','bread'),T+60000],[collect('bakery'),T+60000]]){
  const old=bytes,next=act(store.state,a,t);assert.throws(()=>store.save(next));assert.equal(bytes,old);assert.deepEqual(openStore(storage,t).state,s);
 }
 fail=false;s=store.save(act(s,make('bakery','bread'),T+60000));assert.deepEqual(openStore(storage,T+999999).state,s);
 assert.equal(workshopStatus(s.facilities.bakery,T+999999).ready,3);
});
