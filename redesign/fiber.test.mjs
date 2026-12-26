import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,transition,validate,migrate,restore,backup,openStore,KEY,ITEMS,EVENTS,currentEvent} from './model.mjs';
import {FIBER_ANIMALS,FIBER_ITEMS,FIBER_RECIPES,FIBER_PASTURE_COST,FIBER_ADVENTURE} from './fiber.mjs';
import {ADVENTURES,WAIT_MS,currentContract,contractReward,itemUnlocked} from './opportunities.mjs';
import {RECIPES,recipeSeconds,workshopStatus} from './production.mjs';
import {canSupply,eligible} from './events.mjs';
import {REQUESTS,currentRequest,requestEligible,requestReward} from './neighbors.mjs';
import {beforeFiber} from './test-fixtures.mjs';
import {zoneLandscape,GRAPH} from './zones.mjs';
import {itemArt} from './art.mjs';
const T=1800000000000;
const act=(s,a,t=T)=>{const r=transition(s,a,t);assert.ok(r.ok,r.message);return r.state;};
const deny=(s,a,t=T)=>{const raw=JSON.stringify(s),r=transition(s,a,t);assert.equal(r.ok,false,r.message);assert.equal(r.state,s);assert.equal(JSON.stringify(s),raw);};
const fill=(s,needs)=>{for(const [id,q] of Object.entries(needs))s.inventory[id]=Math.max(s.inventory[id],q);};
const adv=(s,type='adventure-step')=>({type,id:s.opportunities.active,adventureSerial:s.opportunities.serial,stage:s.opportunities.progress[s.opportunities.active].stage});
const advance=(s,t)=>act(s,{type:'advance-opportunities'},t);
function requests(s,n,t=T){for(let i=0;i<n;i++){fill(s,currentRequest(s,'felix').needs);s=act(s,{type:'deliver-request',id:'felix',requestSerial:s.neighbors.felix.serial},t);s=act(s,{type:'next-request',id:'felix',requestSerial:s.neighbors.felix.serial},t);}return s;}
function partnered(){
 let s=fresh(T);s.coins=10000;
 for(const id of ['cow','sheep'])s=act(s,{type:'buy-animal',id});
 for(const id of ['creamery','textile'])s=act(s,{type:'buy-facility',id});
 s=act(s,{type:'buy-orchard'});for(const id of ['peach','almond'])s=act(s,{type:'plant-tree',id});
 s=requests(s,5);s=advance(s,T);assert.equal(s.opportunities.active,'felix');
 for(const step of ADVENTURES.felix.steps){fill(s,step.needs);s=act(s,adv(s));}
 return s;
}
function offered(){return advance(requests(partnered(),10),T+WAIT_MS);}
function discovered(){let s=offered();assert.equal(s.opportunities.active,'fiber');for(const step of FIBER_ADVENTURE.steps){fill(s,step.needs);s=act(s,adv(s),T+WAIT_MS);}return s;}
function opened(){let s=discovered();s=act(s,{type:'buy-fiber-pasture'},T+WAIT_MS);for(const id of Object.keys(FIBER_ANIMALS))s=act(s,{type:'buy-animal',id},T+WAIT_MS);return s;}
test('Felix second adventure follows existing relationship, shared elapsed/delivery gates, deferral and real wool work; land purchase is separate',()=>{
 let s=partnered();const contract=currentContract(s),board=structuredClone(s.board);
 deny(s,{type:'buy-fiber-pasture'});deny(s,{type:'buy-animal',id:'goat'});deny(s,{type:'produce',id:'textile',recipe:'knitted-hat'});
 assert.equal(advance(s,T+WAIT_MS),s);s=requests(s,9);assert.equal(advance(s,T+WAIT_MS),s);s=requests(s,1);
 assert.equal(advance(s,T+WAIT_MS-1),s);let now=T+WAIT_MS;s=advance(s,now);assert.equal(s.opportunities.active,'fiber');
 deny(s,adv(s),now);s.inventory.wheat=12;
 // Use actual sheep feed/collection and existing textile production for both adventure steps.
 const produce=(recipe,count)=>{for(let i=0;i<count;i++){s=act(s,{type:'produce',id:'textile',recipe},now);now+=recipeSeconds(RECIPES[recipe],1)*1000;s=act(s,{type:'collect-product',id:'textile'},now);}};
 for(let i=0;i<8;i++){s=act(s,{type:'feed',id:'sheep'},now);now+=90000;s=act(s,{type:'collect-animal',id:'sheep'},now);}
 produce('yarn',2);const stale=adv(s);s=act(s,stale,now);assert.equal(s.opportunities.progress.fiber.stage,1);deny(s,stale,now);assert.equal(s.fiberPasture,false);
 s=act(s,adv(s,'defer-adventure'),now);assert.equal(s.opportunities.active,null);assert.equal(s.opportunities.progress.fiber.stage,1);assert.equal(advance(s,now+WAIT_MS),s);
 s=requests(s,10,now);now+=WAIT_MS;s=advance(s,now);assert.equal(s.opportunities.active,'fiber');
 // Stage 2: use four yarn made from remaining wool.
 produce('yarn',4);produce('scarf',2);fill(s,{wheat:4});const last=adv(s);s=restore(backup(s,now));s=act(s,last,now);deny(s,last,now);
 assert.equal(s.opportunities.progress.fiber.done,true);assert.equal(s.fiberPasture,false);assert.deepEqual(currentContract(s),contract);assert.deepEqual(s.board,board);
 assert.ok(itemUnlocked(s,'knitted-hat'));assert.ok(!itemUnlocked(s,'mohair-yarn'));s.coins=FIBER_PASTURE_COST-1;deny(s,{type:'buy-fiber-pasture'},now);s.coins=FIBER_PASTURE_COST;
 s=act(s,{type:'buy-fiber-pasture'},now);assert.equal(s.coins,0);deny(s,{type:'buy-fiber-pasture'},now);assert.equal(s.fiberPasture,true);
});
test('both fiber species use normal care, exact purchases and upgrades, elapsed output holds once, no duplicate collection',()=>{
 let s=discovered();s=act(s,{type:'buy-fiber-pasture'});const now=T+WAIT_MS;
 for(const [id,d] of Object.entries(FIBER_ANIMALS)){
  s.coins=d.cost-1;deny(s,{type:'buy-animal',id},now);s.coins=d.cost;s=act(s,{type:'buy-animal',id},now);assert.equal(s.coins,0);deny(s,{type:'buy-animal',id},now);
  s.inventory[d.feed]=0;deny(s,{type:'feed',id},now);s.inventory[d.feed]=3;
  s=act(s,{type:'feed',id},now);assert.equal(s.inventory[d.feed],2);deny(s,{type:'feed',id},now);deny(s,{type:'collect-animal',id},now+d.seconds*1000-1);
  const later=now+86400000;s=restore(backup(s,later));s=act(s,{type:'collect-animal',id},later);assert.equal(s.inventory[d.goods],2);deny(s,{type:'collect-animal',id},later);
  s.coins=d.upgrade+d.expansion;s=act(s,{type:'upgrade-animal',id},later);s=act(s,{type:'expand-animal',id},later);assert.equal(s.coins,0);s=act(s,{type:'feed',id},later);s=act(s,{type:'collect-animal',id},later+d.seconds*1000);assert.equal(s.inventory[d.goods],6);assert.equal(s.inventory[d.feed],1);
 }
});
test('all five new textile recipes through real fiber harvests and sequential upgraded queue; uncollected stock unavailable',()=>{
 let s=opened(),now=T+WAIT_MS;
 for(const [id,d] of Object.entries(FIBER_ANIMALS)){s.inventory[d.feed]=2;for(let i=0;i<2;i++){s=act(s,{type:'feed',id},now);now+=d.seconds*1000;s=act(s,{type:'collect-animal',id},now);}}
 s.inventory.yarn=2;s=act(s,{type:'upgrade-facility',id:'textile'},now);s=act(s,{type:'expand-facility',id:'textile'},now);
 for(const slot of [2,3,4])s=act(s,{type:'buy-slot',id:'textile',slot},now);
 for(const recipe of ['mohair-yarn','alpaca-yarn','knitted-hat'])s=act(s,{type:'produce',id:'textile',recipe,quantity:2},now);
 deny(s,{type:'produce',id:'textile',recipe:'mohair-sweater'},now);
 assert.equal(s.inventory.mohair,0);assert.equal(s.inventory['alpaca-fleece'],0);assert.equal(workshopStatus(s.facilities.textile,now).pending.length,3);
 now+=86400000;s=restore(backup(s,now));assert.equal(workshopStatus(s.facilities.textile,now).ready,6);s=act(s,{type:'collect-product',id:'textile'},now);
 for(const recipe of ['mohair-sweater','alpaca-blanket'])s=act(s,{type:'produce',id:'textile',recipe},now);
 now+=86400000;s=act(s,{type:'collect-product',id:'textile'},now);assert.equal(s.inventory['mohair-sweater'],1);assert.equal(s.inventory['alpaca-blanket'],1);assert.equal(s.inventory['knitted-hat'],2);
 deny(s,{type:'collect-product',id:'textile'},now);
 for(const r of Object.values(FIBER_RECIPES))assert.ok(r.price>Object.entries(r.needs).reduce((n,[k,q])=>n+ITEMS[k].price*q,0));
 // Rotate to actual craft order and contribute produced items.
 for(let i=0;i<500&&currentEvent(s).id!=='craft-10';i++)s=act(s,{type:'pass-event',eventSerial:currentEvent(s).serial},now);
 assert.equal(currentEvent(s).id,'craft-10');s=act(s,{type:'start-event',eventSerial:currentEvent(s).serial},now);
 for(const id of ['mohair-sweater','alpaca-blanket'])s=act(s,{type:'give',id,quantity:1,eventSerial:currentEvent(s).serial},now);
 assert.equal(currentEvent(s).complete,true);
});
test('five craft variants, four personal requests, and three contract variants eligible only when their supplies are unlocked',()=>{
 let s=partnered();const defs=Object.values(EVENTS).filter(d=>/^craft-(?:[6-9]|10)$/.test(d.id));assert.equal(defs.length,5);assert.ok(defs.every(d=>!eligible(s,d)));
 for(let i=0;i<20;i++){assert.ok(!/Mohair|Alpaca|Handmade hats/.test(currentContract(s).title));s=act(s,{type:'pass-contract',contractSerial:s.opportunities.contract.serial});}
 s=discovered();assert.ok(eligible(s,EVENTS['craft-6']));assert.ok(!eligible(s,EVENTS['craft-7']));assert.ok(requestEligible(s,REQUESTS.felix['handmade-hats'],15));assert.ok(!requestEligible(s,REQUESTS.felix['mohair-shelf'],15));
 s=opened();assert.ok(defs.every(d=>eligible(s,d)));for(const [host,id] of [['felix','handmade-hats'],['felix','mohair-shelf'],['felix','alpaca-home'],['keiko','fiber-samples']])assert.ok(requestEligible(s,REQUESTS[host][id],15));
 const contracts=new Set();for(let i=0;i<11;i++){const d=currentContract(s),serial=s.opportunities.contract.serial;contracts.add(d.title);fill(s,d.needs);const coins=s.coins;s=act(s,{type:'deliver-contract',contractSerial:serial});assert.equal(s.coins-coins,contractReward(d,ITEMS));deny(s,{type:'deliver-contract',contractSerial:serial});}
 assert.equal(contracts.size,11);assert.deepEqual(restore(backup(s,T)),s);
 for(let i=0;i<80&&currentRequest(s,'felix').id!=='mohair-shelf';i++)s=act(s,{type:'pass-request',id:'felix',requestSerial:s.neighbors.felix.serial});
 const r=currentRequest(s,'felix');assert.equal(r.id,'mohair-shelf');fill(s,r.needs);const coins=s.coins;s=act(s,{type:'deliver-request',id:'felix',requestSerial:s.neighbors.felix.serial});assert.equal(s.coins-coins,requestReward(r,ITEMS));
});
test('true v10 migration preserves active production and current contract, inventory, all other state; rejects locked or malformed new data; atomic failed saves',()=>{
 let s=partnered();s=act(s,{type:'pass-contract',contractSerial:s.opportunities.contract.serial});s.inventory.wool=8;s=act(s,{type:'buy-slot',id:'textile',slot:2});s=act(s,{type:'produce',id:'textile',recipe:'yarn'});s=act(s,{type:'produce',id:'textile',recipe:'yarn'});
 const old=beforeFiber(s);old.version=10;const raw=JSON.stringify(old),next=migrate(old);
 assert.equal(next.version,11);assert.deepEqual(beforeFiber(next),{...old,version:11});assert.equal(next.opportunities.contract.index,1);assert.deepEqual(currentContract(next),currentContract(s));assert.ok(FIBER_ITEMS.every(id=>next.inventory[id]===0));
 let bytes=raw,fail=true,writes=0;const storage={getItem:()=>bytes,setItem:(k,v)=>{assert.equal(k,KEY);if(fail)throw Error('quota');bytes=v;writes++;}};
 assert.equal(openStore(storage,T).state,null);assert.equal(bytes,raw);fail=false;assert.deepEqual(openStore(storage,T).state,next);assert.equal(writes,1);assert.deepEqual(openStore(storage,T+999999).state,next);assert.equal(writes,1);
 for(const edit of [v=>v.fiberPasture=true,v=>v.animals.goat.level=1,v=>v.inventory.mohair=1,v=>v.opportunities.progress.fiber.done=true,v=>v.opportunities.contract.index=10]){const bad=structuredClone(next);edit(bad);assert.throws(()=>validate(bad));}
 s=discovered();bytes=JSON.stringify(s);const store=openStore(storage,T);const before=bytes;fail=true;assert.throws(()=>store.save(act(s,{type:'buy-fiber-pasture'})));assert.equal(bytes,before);
});
test('new icons and species visually distinct; owned animals appear only in their paddocks; reciprocal gate',()=>{
 assert.equal(new Set(FIBER_ITEMS.map(itemArt)).size,FIBER_ITEMS.length);
 assert.ok(GRAPH.pasture.includes('fiber-pasture'));assert.deepEqual(GRAPH['fiber-pasture'],['pasture']);
 for(const layout of ['wide','portrait']){const empty=zoneLandscape('fiber-pasture',layout),owned=zoneLandscape('fiber-pasture',layout,{goat:true,alpaca:true});
  assert.ok(!empty.includes('data-art="angora-goat"'));assert.ok(!empty.includes('data-art="alpaca"'));assert.equal((owned.match(/data-art="angora-goat"/g)||[]).length,2);assert.equal((owned.match(/data-art="alpaca"/g)||[]).length,2);}
});
