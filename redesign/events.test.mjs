import {beforeFiber} from './test-fixtures.mjs';
import {legacyItemIds} from './model.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,migrate,validate,transition,currentEvent,eventStatus,eventsWon,EVENT,EVENTS,ITEMS,backup,restore,openStore,KEY} from './model.mjs';
import {ANIMALS,FACILITIES,BREAKFAST} from './production.mjs';
import {TYPES,eligible,canSupply,contributed,total} from './events.mjs';
const T=1800000000000,day=86400000;
const act=(s,a,t=T)=>{const r=transition(s,a,t);assert.ok(r.ok,r.message);return r.state;};
const deny=(s,a,t=T)=>{const initial=JSON.stringify(s);const r=transition(s,a,t);assert.equal(r.ok,false,r.message);assert.equal(r.state,s);assert.equal(JSON.stringify(s),initial);};
const command=(s,type,t=T)=>act(s,{type,eventSerial:currentEvent(s).serial},t);
const mature=()=>{let s=fresh(T);s.coins=10000;for(const id of ['cow','sheep'])s=act(s,{type:'buy-animal',id});for(const id of ['creamery','textile'])s=act(s,{type:'buy-facility',id});return s;};
const supply=(s,needs)=>{for(const [id,q] of Object.entries(needs))s.inventory[id]=q;return s;};
function finish(s,t=T){
 const e=currentEvent(s);assert.equal(eventStatus(s,t),'open');
 const def=EVENTS[e.id];supply(s,def.needs);let coins=s.coins;
 for(const [id,quantity] of Object.entries(def.needs))s=act(s,{type:'give',eventSerial:e.serial,id,quantity},t);
 assert.equal(s.coins-coins,Object.entries(def.needs).reduce((n,[id,q])=>n+ITEMS[id].price*q,0)+def.midReward+def.fullReward);
 assert.equal(eventStatus(s,t),'complete');return s;
}
test('12 distinct event types, 60 authored requests, three complexity tiers, known goods and viable full-farm chains',()=>{
 const types=TYPES.filter(d=>!d.type.startsWith('orchard-')&&d.type!=='community-picnic');const defs=Object.values(EVENTS).filter(d=>!d.type.startsWith('orchard-')&&d.type!=='community-picnic'&&!/^craft-(?:[6-9]|10)$/.test(d.id));assert.equal(types.length,12);assert.equal(defs.length,60);assert.deepEqual([...new Set(defs.map(d=>d.tier))],[0,1,2]);
 const s=mature();
 for(const type of types){
  const options=defs.filter(d=>d.type===type.type);
  assert.equal(options.length,5);
  assert.equal(new Set(options.map(d=>JSON.stringify(Object.entries(d.needs).sort()))).size,5);
 }
 for(const d of defs){assert.ok([3,4].includes(d.days));assert.ok(d.middle>0&&d.middle<total(d.id));assert.ok(Object.entries(d.needs).every(([id,q])=>ITEMS[id]&&Number.isInteger(q)&&q>0&&canSupply(s,id)));assert.ok(d.id===EVENT.id||eligible(s,d));}
});
test('initial offer does not expire, start is optional and stale UI actions cannot start or pay a new instance',()=>{
 let s=fresh(T);const initial=currentEvent(s);const future=T+90*day;
 assert.equal(eventStatus(s,future),'available');assert.equal(act(s,{type:'advance-events'},future),s);
 deny(s,{type:'give',eventSerial:initial.serial,id:'wheat',quantity:1},future);
 const old=s;s=command(s,'pass-event',future);assert.equal(eventStatus(s,future),'available');assert.notEqual(currentEvent(s).serial,initial.serial);assert.equal(s.coins,old.coins);assert.deepEqual(s.inventory,old.inventory);
 deny(s,{type:'start-event',eventSerial:initial.serial},future);s=command(s,'start-event',future);
 assert.equal(currentEvent(s).end-future,EVENTS[currentEvent(s).id].days*day);deny(s,{type:'start-event',eventSerial:currentEvent(s).serial},future);
});
test('complete, archive, persist and reveal exactly one new offer without re-awarding; expiry retains partial rewards',()=>{
 let s=command(fresh(T),'start-event');s=finish(s);const e=currentEvent(s);assert.equal(eventsWon(s),1);
 s=restore(backup(s,T));deny(s,{type:'give',eventSerial:e.serial,id:'wheat',quantity:1});
 const coins=s.coins;s=act(s,{type:'advance-events'});assert.equal(s.coins,coins);assert.equal(s.board.active.length,0);assert.equal(s.board.history[0].id,e.id);assert.equal(s.board.history[0].result,'complete');assert.equal(eventsWon(s),1);
 assert.equal(act(s,{type:'advance-events'}),s);
 s=command(s,'start-event');const next=currentEvent(s);const def=EVENTS[next.id];const item=Object.keys(def.needs)[0];s.inventory[item]=def.needs[item];
 s=act(s,{type:'give',eventSerial:next.serial,id:item,quantity:1});const frozen=structuredClone(s);s=act(s,{type:'advance-events'},next.end);
 assert.equal(s.board.expired,1);assert.equal(s.coins,frozen.coins);assert.deepEqual(s.inventory,frozen.inventory);assert.equal(s.board.history[0].given[item],1);assert.equal(s.board.history[0].result,'ended');
 assert.equal(s.board.active.length,0);assert.ok(s.board.offer);assert.equal(eventsWon(s),1);deny(s,{type:'give',eventSerial:next.serial,id:item,quantity:1},next.end);
});
test('eligible rotation checks recursive prerequisites rather than only workshop or animal unlock',()=>{
 let s=fresh(T);
 const seen=new Set();
 for(let i=0;i<48;i++){
  const e=currentEvent(s),def=EVENTS[e.id];
  if(i)assert.ok(eligible(s,def));assert.ok(Object.keys(def.needs).every(id=>canSupply(s,id)));seen.add(e.id);
  s=command(s,'pass-event');
 }
 assert.ok(seen.size>=15);
 s.coins=200;s=act(s,{type:'buy-facility',id:'creamery'});
 assert.ok(!canSupply(s,'cheese'));assert.ok(!canSupply(s,'pie'));assert.ok(!canSupply(s,'fritters'));assert.ok(!canSupply(s,'strawberry-smoothie'));
 s=act(s,{type:'buy-animal',id:'cow'});assert.ok(canSupply(s,'cheese'));assert.ok(canSupply(s,'fritters'));
 s=act(s,{type:'buy-facility',id:'textile'});assert.ok(!canSupply(s,'yarn'));s=act(s,{type:'buy-animal',id:'sheep'});assert.ok(canSupply(s,'scarf'));
});
test('long-run rotation covers all 60 configurations, no recent type repetitions, bounded history and save size',()=>{
 let s=mature();const types=[],defs=new Set(),tiers=new Set();let now=T;
 for(let i=0;i<180;i++){
  const e=currentEvent(s),def=EVENTS[e.id];assert.ok(!types.slice(-3).includes(def.type),def.type);types.push(def.type);defs.add(def.id);tiers.add(def.tier);
  assert.equal(s.board.active.length,0);s=command(s,'start-event',now);s=finish(s,now);s=act(s,{type:'advance-events'},now);
  assert.equal(s.board.history.length,Math.min(i+1,12));assert.equal(eventsWon(s),i+1);
  if(i%12===0)s=restore(backup(s,now));now+=1000;
 }
 assert.equal(defs.size,60);assert.equal(tiers.size,3);assert.equal(s.board.completed,180);assert.ok(JSON.stringify(s).length<18000);
 console.log('180-event mature-farm rotation: '+defs.size+' configurations; 12 history records; '+JSON.stringify(s).length+' save bytes');
});
function oldV2(){
 const {board,orchard,...s}=beforeFiber(mature());s.inventory=Object.fromEntries(legacyItemIds.map(id=>[id,s.inventory[id]]));
 const old=(d,given)=>({id:d.id,start:T,end:T+d.days*day,given,mid:Object.values(given).reduce((a,b)=>a+b,0)>=d.middle,complete:Object.entries(d.needs).every(([id,q])=>given[id]===q)});
 return {...s,version:2,event:old(EVENT,{wheat:6,strawberry:1,pineapple:0}),breakfast:old(BREAKFAST,{eggs:2,bread:1,'strawberry-smoothie':0,'dragonfruit-smoothie':0})};
}
test('v2 migration preserves overlapping active events, jobs, rewards, inventory and original timestamps; no new event until both settle',()=>{
 const old=oldV2();old.animals.cow.job={start:T,finish:T+90000};old.facilities.bakery.job={start:T,finish:T+60000,product:'bread'};old.visits=['juliette'];old.harvested=22;old.sold=10;
 let s=migrate(old);assert.equal(s.version,11);for(const k of ['coins','inventory','beds','animals','visits','harvested','sold'])assert.deepEqual(k==='inventory'?Object.fromEntries(legacyItemIds.map(id=>[id,s.inventory[id]])):beforeFiber(s)[k],old[k]);
 assert.deepEqual(s.facilities,{...old.facilities,bakery:{...old.facilities.bakery,job:{...old.facilities.bakery.job,quantity:1}}});
 assert.equal(s.board.active.length,2);assert.deepEqual(s.board.active[0],{...old.event,serial:1});assert.deepEqual(s.board.active[1],{...old.breakfast,serial:2});assert.equal(s.board.offer,null);
 const both=structuredClone(s);both.inventory['strawberry-smoothie']=1;const partial=act(both,{type:'give',eventSerial:2,id:'strawberry-smoothie',quantity:1});assert.equal(currentEvent(partial,2).given['strawberry-smoothie'],1);assert.equal(eventStatus(partial,T,2),'open');
 const coins=s.coins;s.inventory.strawberry=3;s.inventory.pineapple=2;s=act(s,{type:'give',eventSerial:1,id:'strawberry',quantity:3});s=act(s,{type:'give',eventSerial:1,id:'pineapple',quantity:2});assert.equal(s.coins-coins,3*7+2*9+40);
 s=act(s,{type:'advance-events'});assert.equal(s.board.active.length,1);assert.deepEqual(currentEvent(s),{...old.breakfast,serial:2});assert.equal(s.board.offer,null);
 s=act(s,{type:'advance-events'},T+4*day);assert.equal(s.board.expired,1);assert.equal(s.board.completed,1);assert.ok(s.board.offer);
});
test('v2 completed records archive without duplicate payout; invalid records and failed migration writes protect old bytes',()=>{
 const old=oldV2();old.event={...old.event,given:{...EVENT.needs},mid:true,complete:true};old.breakfast={...old.breakfast,given:{...BREAKFAST.needs},mid:true,complete:true};
 let raw=JSON.stringify(old),writes=0;const storage={getItem:()=>raw,setItem:(k,v)=>{assert.equal(k,KEY);raw=v;writes++;}};
 let s=openStore(storage,T).state;assert.equal(writes,1);assert.equal(eventsWon(s),2);assert.equal(s.coins,old.coins);
 s=act(s,{type:'advance-events'});assert.equal(s.board.completed,2);assert.equal(s.coins,old.coins);assert.equal(s.board.history.length,2);
 const fail={getItem:()=>JSON.stringify(old),setItem:()=>{throw Error('quota');}};assert.equal(openStore(fail,T).state,null);
 assert.throws(()=>migrate({...old,breakfast:{...old.breakfast,mid:false}}));
 assert.throws(()=>validate({...s,board:{...s.board,completed:9999}}));
 assert.throws(()=>validate({...s,board:{...s.board,offer:{id:'__proto__',serial:4}}}));
 assert.throws(()=>validate({...s,board:{...s.board,history:[s.board.history[0],s.board.history[0]]}}));
});
