import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,validate,migrate,transition,KEY,openStore,backup,restore,CROPS,EVENT,eventStatus,contributed,ITEMS,currentEvent} from './model.mjs';
import {ANIMALS,FACILITIES,RECIPES,BREAKFAST,jobPhase} from './production.mjs';
const T=1800000000000;
const act=(s,a,t=T)=>{const r=transition(s,a,t);assert.ok(r.ok,r.message);return r.state;};
const deny=(s,a,t=T)=>{const before=JSON.stringify(s),r=transition(s,a,t);assert.equal(r.ok,false,r.message);assert.equal(JSON.stringify(s),before);assert.equal(r.state,s);};
function oldSave(){
 const s=fresh(T);delete s.animals;delete s.facilities;delete s.board;s.version=1;s.event={id:EVENT.id,start:T,end:T+EVENT.days*86400000,given:{...EVENT.needs},mid:true,complete:true};
 s.inventory=Object.fromEntries(Object.keys(CROPS).filter(id=>id!=='passionfruit').map(id=>[id,3]));s.coins=260;s.harvested=30;s.sold=8;s.visits=['juliette'];
 s.event.given={...EVENT.needs};s.event.complete=s.event.mid=true;
 return s;
}
test('real v1 shape migrates without reward, inventory, event or bed loss; backups compatible',()=>{
 const old=oldSave(),next=migrate(old);assert.equal(next.version,10);
 for(const k of ['coins','beds','visits','harvested','sold'])assert.deepEqual(next[k],old[k]);
 for(const k of Object.keys(CROPS).filter(id=>id!=='passionfruit'))assert.equal(next.inventory[k],old.inventory[k]);
 assert.equal(next.inventory.eggs,0);assert.deepEqual(next.board.active[0],{...old.event,serial:1});assert.equal(next.board.offer,null);assert.equal(next.animals.chicken.level,1);assert.equal(next.animals.cow.level,0);
 assert.deepEqual(restore({app:'little-field-farm-redesign',format:1,data:old}),next);
 let raw=JSON.stringify(old),writes=0;const store={getItem:()=>raw,setItem:(k,v)=>{assert.equal(k,KEY);raw=v;writes++;}};
 assert.deepEqual(openStore(store,T).state,next);assert.equal(writes,1);assert.deepEqual(openStore(store,T).state,next);assert.equal(writes,1);
 assert.throws(()=>migrate({...old,coins:-1}));assert.throws(()=>migrate({...old,version:99}));
 const original=JSON.stringify(old),bad={getItem:()=>original,setItem:()=>{throw Error('quota');}};assert.equal(openStore(bad,T).state,null);assert.equal(bad.getItem(),original);
});
test('animal feeding consumes once, ready after elapsed time, collect once; upgrades and sale',()=>{
 let s=migrate(oldSave());
 deny(s,{type:'feed',id:'cow'});s=act(s,{type:'buy-animal',id:'cow'});deny(s,{type:'buy-animal',id:'cow'});
 const q=s.inventory.wheat;s=act(s,{type:'feed',id:'cow'});assert.equal(s.inventory.wheat,q-1);
 deny(s,{type:'feed',id:'cow'});deny(s,{type:'upgrade-animal',id:'cow'});deny(s,{type:'collect-animal',id:'cow'},T+89999);
 assert.equal(jobPhase(s.animals.cow.job,T+90000).stage,'ready');
 s=restore(backup(s,T+90000));s=act(s,{type:'collect-animal',id:'cow'},T+90000);assert.equal(s.inventory.milk,2);deny(s,{type:'collect-animal',id:'cow'},T+90000);
 s=act(s,{type:'upgrade-animal',id:'cow'},T+90000);s=act(s,{type:'feed',id:'cow'},T+90001);
 s=act(s,{type:'collect-animal',id:'cow'},T+180001);assert.equal(s.inventory.milk,5);
 s=act(s,{type:'sell',id:'milk',quantity:2});assert.equal(s.inventory.milk,3);
});
test('workshops validate ingredients, recipes, unlock, timestamp, upgrade and collection',()=>{
 let s=migrate(oldSave());deny(s,{type:'produce',id:'creamery',recipe:'cheese'});deny(s,{type:'produce',id:'bakery',recipe:'cheese'});
 s=act(s,{type:'buy-facility',id:'creamery'});deny(s,{type:'produce',id:'creamery',recipe:'cheese'});
 s=act(s,{type:'produce',id:'bakery',recipe:'bread'});assert.equal(s.inventory.wheat,0);deny(s,{type:'produce',id:'bakery',recipe:'bread'});deny(s,{type:'upgrade-facility',id:'bakery'});deny(s,{type:'collect-product',id:'bakery'},T+59999);
 s=restore(backup(s,T+60000));s=act(s,{type:'collect-product',id:'bakery'},T+60000);assert.equal(s.inventory.bread,1);deny(s,{type:'collect-product',id:'bakery'},T+60000);
 s=act(s,{type:'upgrade-facility',id:'bakery'});s=act(s,{type:'harvest',index:0});s=act(s,{type:'produce',id:'bakery',recipe:'bread'});assert.equal(s.facilities.bakery.job.finish-T,45000);
 assert.throws(()=>validate({...s,facilities:{...s.facilities,bakery:{...s.facilities.bakery,job:{...s.facilities.bakery.job,finish:T+1}}}}));
});
test('complete breakfast by growing, feeding, milling and making goods; one-time rewards and preserved welcome',()=>{
 let s=migrate(oldSave()),now=T;
 const a=(type,id,extra={})=>{s=act(s,{type,id,...extra},now)};
 a('buy-animal','cow');a('buy-facility','creamery');a('advance-events');
 for(let i=0;currentEvent(s).id!==BREAKFAST.id&&i<60;i++)a('pass-event',undefined,{eventSerial:currentEvent(s).serial});
 assert.equal(currentEvent(s).id,BREAKFAST.id);const serial=currentEvent(s).serial;
 a('start-event',undefined,{eventSerial:serial});deny(s,{type:'start-event',eventSerial:serial});
 a('harvest',undefined,{index:0});a('harvest',undefined,{index:1});a('plant','dragonfruit',{index:2});a('feed','chicken');a('feed','cow');a('produce','bakery',{recipe:'bread'});
 now+=90000;a('harvest',undefined,{index:2});a('collect-animal','chicken');a('collect-animal','cow');a('collect-product','bakery');
 a('produce','creamery',{recipe:'strawberry-smoothie'});a('plant','wheat',{index:0});now+=45000;a('harvest',undefined,{index:0});a('collect-product','creamery');a('produce','creamery',{recipe:'dragonfruit-smoothie'});a('produce','bakery',{recipe:'bread'});
 now+=60000;a('collect-product','creamery');a('collect-product','bakery');
 const coins=s.coins;for(const [id,quantity] of Object.entries(BREAKFAST.needs))a('give',id,{eventSerial:serial,quantity});
 assert.equal(eventStatus(s,now),'complete');assert.equal(contributed(currentEvent(s)),6);
 const payout=Object.entries(BREAKFAST.needs).reduce((n,[id,q])=>n+ITEMS[id].price*q,0)+BREAKFAST.midReward+BREAKFAST.fullReward;
 assert.equal(s.coins,coins+payout);const {serial:oldSerial,result,...archived}=s.board.history.find(e=>e.id===EVENT.id);assert.deepEqual(archived,oldSave().event);deny(s,{type:'give',id:'eggs',eventSerial:serial,quantity:1},now);
 assert.deepEqual(restore(backup(s,now)),s);
});
test('breakfast expiration optional; textile chain and all recipes have positive value',()=>{
 let s=migrate(oldSave());s=act(s,{type:'advance-events'});let serial=currentEvent(s).serial;s=act(s,{type:'start-event',eventSerial:serial});const end=currentEvent(s).end;assert.equal(eventStatus(s,end),'ended');deny(s,{type:'give',id:'eggs',eventSerial:serial,quantity:1},end);
 s=act(s,{type:'buy-animal',id:'sheep'});s=act(s,{type:'buy-facility',id:'textile'});s=act(s,{type:'feed',id:'sheep'});s=act(s,{type:'collect-animal',id:'sheep'},T+90000);s=act(s,{type:'produce',id:'textile',recipe:'yarn'},T+90000);s=act(s,{type:'collect-product',id:'textile'},T+135000);assert.equal(s.inventory.yarn,1);
 for(const r of Object.values(RECIPES))assert.ok(r.price>Object.entries(r.needs).reduce((n,[id,q])=>n+ITEMS[id].price*q,0),r.name);
});
