import {beforeFiber} from './test-fixtures.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,transition,validate,restore,backup,migrate,legacyItemIds,currentEvent,EVENTS,openStore,KEY} from './model.mjs';
import {TREES,TREE_IDS,ORCHARD_COST,ORCHARD_RECIPES,treePhase,treeYield,TREE_LIFESPAN,RENEWAL_NOTICE,replacementCost,harvestsRemaining} from './orchard.mjs';
import {recipeSeconds} from './production.mjs';
import {canSupply,eligible,TYPES} from './events.mjs';
import {orchardTreeArt,orchardItemArt} from './orchard-art.mjs';
const T=1800000000000;
const act=(s,a,t=T)=>{const r=transition(s,a,t);assert.ok(r.ok,r.message);return r.state;};
const deny=(s,a,t=T)=>{const r=transition(s,a,t);assert.equal(r.ok,false);assert.equal(r.state,s);};
const rich=()=>({...fresh(T),coins:10000});
const full=()=>{let s=act(rich(),{type:'buy-orchard'});for(const id of TREE_IDS)s=act(s,{type:'plant-tree',id});for(const id of ['cow','sheep'])s=act(s,{type:'buy-animal',id});for(const id of ['creamery','textile'])s=act(s,{type:'buy-facility',id});return s;};
test('orchard costs, locked access and independent tree purchase',()=>{
 let s=fresh(T);deny(s,{type:'buy-orchard'});deny(s,{type:'plant-tree',id:'apple'});s=rich();s=act(s,{type:'buy-orchard'});deny(s,{type:'buy-orchard'});
 assert.equal(s.coins,9500);deny({...s,coins:1},{type:'plant-tree',id:'mango'});deny(s,{type:'plant-tree',id:'__proto__'});
 for(const id of [...TREE_IDS].reverse()){s=act(s,{type:'plant-tree',id});deny(s,{type:'plant-tree',id});}
 assert.equal(s.coins,8000);assert.equal(ORCHARD_COST+Object.values(TREES).reduce((n,d)=>n+d.cost,0),2000);
});
test('every species: first harvest twice as long, offline one crop, same planted tree, garden +1',()=>{
 let s=full();for(const [id,d] of Object.entries(TREES)){const first=T+d.seconds*2000;assert.equal(treePhase(s.orchard.trees[id],id,first-1).stage,'establishing');deny(s,{type:'harvest-tree',id},first-1);
 const late=first+7*86400000;assert.equal(treePhase(s.orchard.trees[id],id,late).stage,'ready');s=restore(backup(s,late));s=act(s,{type:'harvest-tree',id},late);assert.equal(s.inventory[id],d.yield);assert.equal(s.orchard.trees[id].first,false);deny(s,{type:'harvest-tree',id},late);assert.equal(treePhase(s.orchard.trees[id],id,late+d.seconds*1000-1).stage,'regrowing');
 s.gardenImproved=true;assert.equal(treeYield(s,id),d.yield+1);s=act(s,{type:'harvest-tree',id},late+d.seconds*1000);assert.equal(s.inventory[id],2*d.yield+1);s.gardenImproved=false;
 }
});
test('all six recipes use harvested orchard ingredients, equipment speed and exact single/double batches',()=>{
 let s=full();for(const f of ['bakery','creamery']){s=act(s,{type:'upgrade-facility',id:f});s=act(s,{type:'expand-facility',id:f});}
 let now=T+300000;for(const [id,r] of Object.entries(ORCHARD_RECIPES)){const tree=Object.keys(r.needs).find(k=>TREES[k]);for(const q of [1,2]){
 while(s.inventory[tree]<r.needs[tree]*q){s=act(s,{type:'harvest-tree',id:tree},now);now+=TREES[tree].seconds*1000;}
 for(const [k,n] of Object.entries(r.needs))if(k!==tree)s.inventory[k]=n*q;
 const before=s.inventory[tree];s=act(s,{type:'produce',id:r.facility,recipe:id,quantity:q},now);assert.equal(s.inventory[tree],before-r.needs[tree]*q);const end=now+recipeSeconds(r,3)*1000;deny(s,{type:'collect-product',id:r.facility},end-1);s=restore(backup(s,now));s=act(s,{type:'collect-product',id:r.facility},end);now=end;assert.equal(s.inventory[id],q===1?1:3);
 }}
});
test('70 configurations: orchard prerequisites checked recursively and full rotation covers all',()=>{
 assert.equal(TYPES.filter(d=>d.type!=='community-picnic').length,14);assert.equal(Object.values(EVENTS).filter(d=>d.type!=='community-picnic'&&!/^craft-(?:[6-9]|10)$/.test(d.id)).length,70);let s=rich();assert.ok(!canSupply(s,'apple'));s=act(s,{type:'buy-orchard'});assert.ok(!canSupply(s,'apple-pie'));s=act(s,{type:'plant-tree',id:'apple'});assert.ok(canSupply(s,'apple-pie'));assert.ok(!canSupply(s,'mango-smoothie'));
 s=full();const seen=new Set(),recent=[];for(let n=0;n<280;n++){const e=currentEvent(s),d=EVENTS[e.id];assert.ok(eligible(s,d)||e.id==='welcome-harvest');assert.ok(!recent.slice(-3).includes(d.type));recent.push(d.type);seen.add(e.id);s=act(s,{type:'pass-event',eventSerial:e.serial});}
 assert.equal(seen.size,70);
});
test('v4 in-progress save migrates without loss; invalid shapes and failed writes protected',()=>{
 let old=rich();old=act(old,{type:'start-event',eventSerial:1});old=act(old,{type:'upgrade-facility',id:'bakery'});old=act(old,{type:'expand-facility',id:'bakery'});old.inventory.wheat=6;old=act(old,{type:'produce',id:'bakery',recipe:'bread',quantity:2});old=beforeFiber(old);old.version=4;delete old.orchard;old.inventory=Object.fromEntries(legacyItemIds.map(id=>[id,old.inventory[id]]));const s=migrate(old);
 assert.equal(s.version,11);assert.equal(s.orchard.owned,false);for(const k of ['coins','board','facilities','animals','beds','visits','harvested','sold'])assert.deepEqual(beforeFiber(s)[k],old[k]);for(const id of legacyItemIds)assert.equal(s.inventory[id],old.inventory[id]);for(const id of [...TREE_IDS,...Object.keys(ORCHARD_RECIPES)])assert.equal(s.inventory[id],0);
 const broken=structuredClone(s);broken.orchard.trees.apple={startedAt:T,first:true};assert.throws(()=>validate(broken));const bytes=JSON.stringify(old),storage={getItem:k=>k===KEY?bytes:null,setItem:()=>{throw Error('quota');}};assert.equal(openStore(storage,T).state,null);
});
test('all orchard artwork distinct and growth stages change',()=>{assert.equal(new Set(TREE_IDS.map(id=>orchardTreeArt(id,'ready'))).size,6);for(const id of TREE_IDS)assert.equal(new Set(['empty','establishing','regrowing','ready'].map(stage=>orchardTreeArt(id,stage))).size,4);assert.equal(new Set([...TREE_IDS,...Object.keys(ORCHARD_RECIPES)].map(orchardItemArt)).size,12);});
test('actual orchard harvest and pie contribute to eligible festival; raw fruit sells once',()=>{
 let s=full();let now=T+300000;
 for(let i=0;i<100&&EVENTS[currentEvent(s).id].needs['apple-pie']!==2;i++)s=act(s,{type:'pass-event',eventSerial:currentEvent(s).serial},now);
 const e=currentEvent(s);assert.equal(EVENTS[e.id].needs['apple-pie'],2);s=act(s,{type:'start-event',eventSerial:e.serial},now);
 for(let i=0;i<3;i++){s=act(s,{type:'harvest-tree',id:'apple'},now);now+=90000;}
 s.inventory.wheat=4;s.inventory.eggs=2;
 for(let i=0;i<2;i++){s=act(s,{type:'produce',id:'bakery',recipe:'apple-pie'},now);now+=90000;s=act(s,{type:'collect-product',id:'bakery'},now);}
 s=act(s,{type:'give',eventSerial:e.serial,id:'apple-pie',quantity:2},now);s=act(s,{type:'give',eventSerial:e.serial,id:'apple',quantity:3},now);assert.equal(currentEvent(s).given.apple,3);assert.equal(currentEvent(s).given['apple-pie'],2);assert.equal(s.inventory.apple,2);
 const coins=s.coins;s=act(s,{type:'sell',id:'apple',quantity:2},now);assert.equal(s.coins,coins+16);deny(s,{type:'sell',id:'apple',quantity:2},now);
});


test('all six trees deliver exactly 30 full harvests and atomic half-price renewal; no age while away',()=>{
 let s=full();s=act(s,{type:'upgrade-garden'});const protectedFields=['board','neighbors','opportunities','festival','facilities','animals','gardenImproved'],baseline=structuredClone(s);
 const originalCoins=s.coins;let now=T+300000;
 for(const [id,d] of Object.entries(TREES)){
  const before=s.inventory[id],count=s.harvested,price=replacementCost(id);deny(s,{type:'replace-tree',id},now);
  for(let n=1;n<=TREE_LIFESPAN;n++){
   now+=n===26?30*86400000:d.seconds*2000;
   assert.equal(harvestsRemaining(s.orchard.trees[id]),31-n);
   assert.equal(treePhase(s.orchard.trees[id],id,now).stage,'ready');
   const r=transition(s,{type:'harvest-tree',id},now);assert.ok(r.ok,r.message);s=r.state;
   assert.equal(s.inventory[id],before+n*(d.yield+1));assert.equal(s.harvested,count+n*(d.yield+1));assert.equal(s.orchard.trees[id].harvests,n);
   if(n===TREE_LIFESPAN-RENEWAL_NOTICE)assert.match(r.message,/5 harvests remaining/);
   if(n===TREE_LIFESPAN)assert.match(r.message,/Final harvest/);
   deny(s,{type:'harvest-tree',id},now);
   if(n<TREE_LIFESPAN)deny(s,{type:'replace-tree',id},now);
  }
  now+=365*86400000;assert.equal(treePhase(s.orchard.trees[id],id,now).stage,'retired');
  assert.ok(canSupply(s,id));const recipe=Object.keys(ORCHARD_RECIPES).find(k=>id in ORCHARD_RECIPES[k].needs);assert.ok(canSupply(s,recipe));
  const stock=structuredClone(s.inventory),coins=s.coins;
  s=restore(backup(s,now));deny(s,{type:'harvest-tree',id},now);deny(s,{type:'plant-tree',id},now);deny({...s,coins:price-1},{type:'replace-tree',id},now);
  s=act(s,{type:'replace-tree',id},now);assert.equal(s.coins,coins-price);assert.deepEqual(s.inventory,stock);
  assert.deepEqual(s.orchard.trees[id],{startedAt:now,first:true,harvests:0});assert.ok(canSupply(s,id));assert.ok(canSupply(s,recipe));
  deny(s,{type:'replace-tree',id},now);deny(s,{type:'harvest-tree',id},now+d.seconds*2000-1);
  assert.equal(treePhase(s.orchard.trees[id],id,now+d.seconds*2000).stage,'ready');
  for(const k of protectedFields)assert.deepEqual(s[k],baseline[k]);
 }
 assert.equal(originalCoins-s.coins,749);assert.deepEqual(TREE_IDS.map(replacementCost),[90,112,97,135,165,150]);
});
test('renewal saves atomically, validates harvest count and preserves retired tree on failed write',()=>{
 let s=full();s.orchard.trees.apple={startedAt:T,first:false,harvests:30};const raw=JSON.stringify(s);let bytes=raw,fail=true;
 const storage={getItem:k=>k===KEY?bytes:null,setItem:(k,v)=>{if(fail)throw Error('quota');bytes=v;}};
 const store=openStore(storage,T),next=act(store.state,{type:'replace-tree',id:'apple'},T+100);
 assert.throws(()=>store.save(next));assert.equal(bytes,raw);assert.equal(store.state.orchard.trees.apple.harvests,30);
 fail=false;store.save(next);assert.deepEqual(openStore(storage,T+100).state,next);
 for(const harvests of [-1,31,.5,undefined,'30']){const bad=structuredClone(next);bad.orchard.trees.apple.harvests=harvests;assert.throws(()=>validate(bad));}
 const bad=structuredClone(next);bad.orchard.trees.apple.harvests=1;assert.throws(()=>validate(bad));
 deny(s,{type:'replace-tree',id:'__proto__'},T);
});
