import {beforeFiber} from './test-fixtures.mjs';
import {legacyItemIds} from './model.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,migrate,validate,transition,backup,restore,openStore,KEY,CROPS,cropYield,GARDEN_UPGRADE_COST,currentEvent,ITEMS,EVENT} from './model.mjs';
import {BASE_ANIMALS,FACILITIES,R06_RECIPES,recipeSeconds} from './production.mjs';
const T=1800000000000;
const act=(s,a,t=T)=>{const r=transition(s,a,t);assert.ok(r.ok,r.message);return r.state;};
const deny=(s,a,t=T)=>{const raw=JSON.stringify(s),r=transition(s,a,t);assert.equal(r.ok,false,r.message);assert.equal(r.state,s);assert.equal(JSON.stringify(s),raw);};
const rich=()=>({...fresh(T),coins:10000});
function tier2(s,kind,id){if(!s[kind==='animal'?'animals':'facilities'][id].level)s=act(s,{type:'buy-'+kind,id});return act(s,{type:'upgrade-'+kind,id});}
test('garden costs exactly 200 once; applies to all six crops including already planted beds',()=>{
 let s=fresh(T);deny(s,{type:'upgrade-garden'});s.coins=GARDEN_UPGRADE_COST;
 s=act(s,{type:'upgrade-garden'});assert.equal(s.coins,0);deny(s,{type:'upgrade-garden'});assert.equal(s.gardenImproved,true);
 for(const [i,id] of Object.keys(CROPS).filter(id=>id!=='passionfruit').entries()){s.beds[i]={crop:id,plantedAt:T-CROPS[id].seconds*1000};assert.equal(cropYield(s,id),CROPS[id].yield+1);s=act(s,{type:'harvest',index:i});assert.equal(s.inventory[id],CROPS[id].yield+1);}
 assert.equal(s.harvested,22);assert.deepEqual(restore(backup(s,T)),s);assert.throws(()=>validate({...s,gardenImproved:1}));
});
test('all livestock expansions cost 250 once, require tier 2, retain feed and time, yield four',()=>{
 for(const [id,d] of Object.entries(BASE_ANIMALS)){
  let s=rich();deny(s,{type:'expand-animal',id});s=tier2(s,'animal',id);s.inventory[d.feed]=3;
  s=act(s,{type:'feed',id});deny(s,{type:'expand-animal',id});s=act(s,{type:'collect-animal',id},T+d.seconds*1000);assert.equal(s.inventory[d.goods],3);
  s.coins=249;deny(s,{type:'expand-animal',id});s.coins=250;s=act(s,{type:'expand-animal',id});assert.equal(s.coins,0);deny(s,{type:'expand-animal',id});deny(s,{type:'upgrade-animal',id});
  const now=T+d.seconds*1000;s=act(s,{type:'feed',id},now);assert.equal(s.inventory[d.feed],1);assert.equal(s.animals[id].job.finish,now+d.seconds*1000);deny(s,{type:'collect-animal',id},now+d.seconds*1000-1);
  s=restore(backup(s,now));s=act(s,{type:'collect-animal',id},now+d.seconds*1000);assert.equal(s.inventory[d.goods],7);deny(s,{type:'collect-animal',id});
 }
});
test('workshop expansion prices and prerequisites; every recipe accepts 1 or 2 batches with exact ingredients, same timer and one collection',()=>{
 for(const [id,f] of Object.entries(FACILITIES)){
  let s=rich();deny(s,{type:'expand-facility',id});s=tier2(s,'facility',id);
  const [recipe,r]=Object.entries(R06_RECIPES).find(([,r])=>r.facility===id);for(const [k,n] of Object.entries(r.needs))s.inventory[k]=2*n;
  deny(s,{type:'produce',id,recipe,quantity:2});s=act(s,{type:'produce',id,recipe,quantity:1});deny(s,{type:'expand-facility',id});s=act(s,{type:'collect-product',id},T+recipeSeconds(r,2)*1000);
  s.coins=f.expansion-1;deny(s,{type:'expand-facility',id});s.coins=f.expansion;s=act(s,{type:'expand-facility',id});assert.equal(s.coins,0);deny(s,{type:'expand-facility',id});deny(s,{type:'upgrade-facility',id});
  for(const [recipe,r] of Object.entries(R06_RECIPES).filter(([key,r])=>r.facility===id&&!['orchard-crumble','peach-tart','passionfruit-smoothie'].includes(key))){
   for(const quantity of [1,2]){
    for(const [k,n] of Object.entries(r.needs))s.inventory[k]=n*quantity;
    for(const bad of [0,3,-1,1.5,'2',null])deny(s,{type:'produce',id,recipe,quantity:bad});
    const first=Object.keys(r.needs)[0];s.inventory[first]--;deny(s,{type:'produce',id,recipe,quantity});s.inventory[first]++;
    const prev=s.inventory[recipe];s=act(s,{type:'produce',id,recipe,quantity});assert.equal(s.facilities[id].job.quantity,quantity);
    for(const k of Object.keys(r.needs))assert.equal(s.inventory[k],0);
    const end=T+recipeSeconds(r,2)*1000;assert.equal(s.facilities[id].job.finish,end);deny(s,{type:'produce',id,recipe,quantity});deny(s,{type:'collect-product',id},end-1);
    s=restore(backup(s,T));s=act(s,{type:'collect-product',id},end);assert.equal(s.inventory[recipe],prev+quantity);deny(s,{type:'collect-product',id},end);
   }
  }
 }
});
test('v3 migration preserves exact board, crop, inventory, coins, animal and single-batch job timestamps; invalid data and quota protected',()=>{
 let old=rich();old=act(old,{type:'start-event',eventSerial:currentEvent(old).serial});old=act(old,{type:'harvest',index:0});old=act(old,{type:'give',eventSerial:1,id:'wheat',quantity:1});old=tier2(old,'facility','bakery');old.inventory.wheat=3;old.inventory.chard=1;old=act(old,{type:'feed',id:'chicken'});old=act(old,{type:'produce',id:'bakery',recipe:'bread'});old=beforeFiber(old);old.version=3;delete old.orchard;old.inventory=Object.fromEntries(legacyItemIds.map(id=>[id,old.inventory[id]]));delete old.gardenImproved;delete old.facilities.bakery.job.quantity;
 const raw=JSON.stringify(old);let stored=raw,writes=0;
 const store={getItem:()=>stored,setItem:(k,v)=>{assert.equal(k,KEY);stored=v;writes++;}};
 let s=openStore(store,T).state;assert.equal(writes,1);assert.equal(s.version,11);assert.equal(s.gardenImproved,false);
 for(const key of ['coins','inventory','beds','board','animals','visits','harvested','sold'])assert.deepEqual(key==='inventory'?Object.fromEntries(legacyItemIds.map(id=>[id,s.inventory[id]])):beforeFiber(s)[key],old[key]);
 assert.deepEqual(s.facilities.bakery.job,{...old.facilities.bakery.job,quantity:1});
 assert.deepEqual(openStore(store,T).state,s);assert.equal(writes,1);assert.deepEqual(restore({app:'little-field-farm-redesign',format:1,data:old}),s);
 const invalid=structuredClone(old);invalid.facilities.bakery.level=3;assert.throws(()=>migrate(invalid));invalid.facilities.bakery.level=2;invalid.facilities.bakery.job.finish++;assert.throws(()=>migrate(invalid));
 const fail={getItem:()=>raw,setItem:()=>{throw Error('quota');}};assert.equal(openStore(fail,T).state,null);assert.equal(fail.getItem(),raw);
 const bad=structuredClone(s);bad.facilities.bakery.job.quantity=2;assert.throws(()=>validate(bad));
 s=act(s,{type:'collect-product',id:'bakery'},T+45000);assert.equal(s.inventory.bread,1);deny(s,{type:'collect-product',id:'bakery'},T+45000);
});
test('new upgrades cost 1950 total; upgraded harvest and goods contribute to existing event with unchanged rewards',()=>{
 let s=rich();for(const id of Object.keys(BASE_ANIMALS))s=tier2(s,'animal',id);for(const id of Object.keys(FACILITIES))s=tier2(s,'facility',id);const coins=s.coins;
 s=act(s,{type:'upgrade-garden'});for(const id of Object.keys(BASE_ANIMALS))s=act(s,{type:'expand-animal',id});for(const id of Object.keys(FACILITIES))s=act(s,{type:'expand-facility',id});assert.equal(coins-s.coins,1950);
 s=act(s,{type:'start-event',eventSerial:1});s=act(s,{type:'harvest',index:0});s=act(s,{type:'harvest',index:1});s=act(s,{type:'plant',index:0,id:'wheat'});s=act(s,{type:'plant',index:2,id:'pineapple'});s=act(s,{type:'harvest',index:0},T+65000);s=act(s,{type:'harvest',index:2},T+65000);
 const before=s.coins;for(const [id,quantity] of Object.entries(EVENT.needs))s=act(s,{type:'give',id,quantity,eventSerial:1},T+65000);
 assert.equal(s.coins-before,Object.entries(EVENT.needs).reduce((n,[id,q])=>n+q*ITEMS[id].price,0)+EVENT.midReward+EVENT.fullReward);
 assert.equal(currentEvent(s).complete,true);
});
test('expanded bakery supplies an actual Community Breakfast contribution with one double batch',()=>{
 let s=rich();s=act(s,{type:'buy-animal',id:'cow'});s=act(s,{type:'buy-facility',id:'creamery'});s=tier2(s,'facility','bakery');s=act(s,{type:'expand-facility',id:'bakery'});
 for(let i=0;currentEvent(s).id!=='community-breakfast'&&i<60;i++)s=act(s,{type:'pass-event',eventSerial:currentEvent(s).serial});
 assert.equal(currentEvent(s).id,'community-breakfast');
 const serial=currentEvent(s).serial;s=act(s,{type:'start-event',eventSerial:serial});
 s=act(s,{type:'harvest',index:0});s=act(s,{type:'plant',id:'wheat',index:0});
 s=act(s,{type:'harvest',index:0},T+30000);s=act(s,{type:'produce',id:'bakery',recipe:'bread',quantity:2},T+30000);
 s=act(s,{type:'collect-product',id:'bakery'},T+75000);assert.equal(s.inventory.bread,2);
 const coins=s.coins;s=act(s,{type:'give',id:'bread',quantity:2,eventSerial:serial},T+75000);assert.equal(s.inventory.bread,0);assert.equal(currentEvent(s).given.bread,2);assert.equal(s.coins-coins,46);
});
