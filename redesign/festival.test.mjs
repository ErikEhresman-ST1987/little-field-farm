import {beforeFiber} from './test-fixtures.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,transition,validate,migrate,restore,backup,openStore,ITEMS,KEY,currentEvent} from './model.mjs';
import {FESTIVAL_PREP,EXHIBITS,freshFestival} from './festival.mjs';
import {ADVENTURES,WAIT_MS,WAIT_DELIVERIES} from './opportunities.mjs';
import {currentRequest} from './neighbors.mjs';
import {festivalArt} from './art.mjs';
import {treePhase} from './orchard.mjs';
const T=1800000000000;
const act=(s,a,t=T)=>{const r=transition(s,a,t);assert.ok(r.ok,r.message);return r.state;};
const deny=(s,a,t=T)=>{const raw=JSON.stringify(s),r=transition(s,a,t);assert.equal(r.ok,false);assert.equal(r.state,s);assert.equal(JSON.stringify(s),raw);};
const fill=(s,needs)=>{for(const [id,q] of Object.entries(needs))s.inventory[id]=Math.max(s.inventory[id],q);return s;};
function deliver(s,id,n,t=T){for(let i=0;i<n;i++){fill(s,currentRequest(s,id).needs);s=act(s,{type:'deliver-request',id,requestSerial:s.neighbors[id].serial},t);s=act(s,{type:'next-request',id,requestSerial:s.neighbors[id].serial},t);}return s;}
const advance=(s,t=T)=>act(s,{type:'advance-opportunities'},t);
const action=(s,type,id)=>({type,id,stage:s.festival.stage,festivalSerial:s.festival.offers});
function afterPicnic(){
 let s=fresh(T);s.coins=5000;s=act(s,{type:'buy-animal',id:'cow'});s=act(s,{type:'buy-facility',id:'creamery'});s=act(s,{type:'buy-orchard'});
 for(const id of ['apple','lemon'])s=act(s,{type:'plant-tree',id});
 s=deliver(s,'andy',5);s=advance(s);assert.equal(s.opportunities.active,'andy');assert.equal(s.festival.active,false);
 for(const [stage,step] of ADVENTURES.andy.steps.entries()){fill(s,step.needs);s=act(s,{type:'adventure-step',id:'andy',stage,adventureSerial:s.opportunities.serial});}
 return s;
}
function offered(){return advance(deliver(afterPicnic(),'andy',WAIT_DELIVERIES),T+WAIT_MS);}
test('one shared discovery slot, prerequisite picnic and both unchanged R05 gates',()=>{
 let s=fresh(T);assert.equal(advance(s,T+WAIT_MS*100),s);
 s=afterPicnic();assert.equal(advance(s,T+WAIT_MS),s);s=deliver(s,'andy',WAIT_DELIVERIES);
 assert.equal(advance(s,T+WAIT_MS-1),s);s=advance(s,T+WAIT_MS);assert.equal(s.festival.active,true);assert.equal(s.opportunities.active,null);
 s=deliver(s,'juliette',5,T+WAIT_MS);assert.equal(advance(s,T+10*WAIT_MS),s);
 assert.deepEqual(restore(backup(s,T)),s);
});
test('real orchard harvest and production prepare festival; exhibit choice and permanent award, no duplicate payout',()=>{
 let s=offered(),now=T+WAIT_MS;const a=action(s,'festival-accept');s=act(s,a,now);deny(s,a,now);
 for(const id of ['apple','lemon']){assert.equal(treePhase(s.orchard.trees[id],id,now).stage,'ready');s=act(s,{type:'harvest-tree',id},now);}
 // Use actual repeated harvests to acquire sufficient apples and lemons.
 while(s.inventory.apple<4||s.inventory.lemon<6){now+=300000;for(const id of ['apple','lemon'])if(treePhase(s.orchard.trees[id],id,now).stage==='ready')s=act(s,{type:'harvest-tree',id},now);}
 s.inventory.wheat=9;s=act(s,{type:'upgrade-facility',id:'bakery'},now);s=act(s,{type:'expand-facility',id:'bakery'},now);
 s=act(s,{type:'produce',id:'bakery',recipe:'bread',quantity:2},now);now+=60000;s=act(s,{type:'collect-product',id:'bakery'},now);
 s=act(s,{type:'produce',id:'bakery',recipe:'bread'},now);now+=60000;s=act(s,{type:'collect-product',id:'bakery'},now);
 for(let i=0;i<2;i++){s=act(s,{type:'produce',id:'creamery',recipe:'lemonade'},now);now+=45000;s=act(s,{type:'collect-product',id:'creamery'},now);}
 const prep=action(s,'festival-prepare'),coins=s.coins,stock={...s.inventory},board=structuredClone(s.board),neighbors=structuredClone(s.neighbors);
 s=act(s,prep,now);assert.equal(s.festival.stage,2);assert.equal(s.coins-coins,Object.entries(FESTIVAL_PREP).reduce((n,[k,q])=>n+ITEMS[k].price*q,0));for(const [k,q] of Object.entries(FESTIVAL_PREP))assert.equal(s.inventory[k],stock[k]-q);
 deny(s,prep,now);deny(s,action(s,'festival-finish'),now);assert.deepEqual(s.board,board);assert.deepEqual(s.neighbors,neighbors);
 for(const [id,d] of Object.entries(EXHIBITS)){
  let f=structuredClone(s);f.inventory[id]=0;deny(f,action(f,'festival-exhibit',id),now);
  // Acquire real exhibit crops using the ordinary garden.
  for(let i=2;i<5;i++)f=act(f,{type:'plant',id,index:i},now);
  for(let i=2;i<5;i++)f=act(f,{type:'harvest',index:i},now+90000);
  const c=f.coins,q=f.inventory[id],exhibit=action(f,'festival-exhibit',id);
  f=act(f,exhibit,now+90000);assert.equal(f.inventory[id],q-d.quantity);assert.equal(f.coins-c,ITEMS[id].price*d.quantity);
  deny(f,exhibit,now+90000);f=restore(backup(f,now+90000));const reward=action(f,'festival-finish');f=act(f,reward,now+90000);
  assert.deepEqual(f.festival,{stage:4,active:false,offers:1,exhibit:id});deny(f,reward,now+90000);assert.equal(f.coins,c+ITEMS[id].price*d.quantity);
  assert.deepEqual(restore(backup(f,now+90000)),f);assert.equal(advance(f,now+WAIT_MS*100),f);
 }
});
test('defer preserves preparations and exhibit, gives other adventures room, rejects stale offers',()=>{
 let s=offered(),now=T+WAIT_MS;s=act(s,action(s,'festival-accept'),now);fill(s,FESTIVAL_PREP);s=act(s,action(s,'festival-prepare'),now);
 const old=action(s,'festival-exhibit','wheat');s=act(s,action(s,'festival-defer'),now);assert.equal(s.festival.stage,2);deny(s,old,now);
 s=act(s,{type:'plant-tree',id:'peach'},now);s=deliver(s,'juliette',5,now);s=deliver(s,'andy',5,now);now+=WAIT_MS;s=advance(s,now);
 assert.equal(s.opportunities.active,'juliette');assert.equal(s.festival.active,false);
 s=act(s,{type:'defer-adventure',id:'juliette',stage:0,adventureSerial:s.opportunities.serial},now);
 s=deliver(s,'andy',10,now);now+=WAIT_MS;s=advance(s,now);assert.equal(s.festival.active,true);assert.equal(s.festival.offers,2);deny(s,old,now);
 fill(s,{wheat:6});s=act(s,action(s,'festival-exhibit','wheat'),now);s=act(s,action(s,'festival-defer'),now);assert.equal(s.festival.exhibit,'wheat');
 // Juliette has been offered less often and can be selected again.
 s=deliver(s,'andy',10,now);now+=WAIT_MS;s=advance(s,now);assert.equal(s.opportunities.active,'juliette');
 s=act(s,{type:'defer-adventure',id:'juliette',stage:0,adventureSerial:s.opportunities.serial},now);
 s=deliver(s,'andy',10,now);now+=WAIT_MS;s=advance(s,now);assert.equal(s.festival.stage,3);assert.equal(s.festival.active,true);assert.equal(s.festival.exhibit,'wheat');
});
test('version 7 migration preserves adventure history, inventory, job, board, existing backup and failed write',()=>{
 let s=afterPicnic();s=act(s,{type:'start-event',eventSerial:currentEvent(s).serial});s.inventory.wheat=3;s=act(s,{type:'produce',id:'bakery',recipe:'bread'});
 const old=beforeFiber(s);old.version=7;delete old.festival;
 const next=migrate(old);assert.equal(next.version,11);assert.deepEqual(next.festival,freshFestival());for(const k of Object.keys(old).filter(k=>k!=='version'))assert.deepEqual(beforeFiber(next)[k],old[k]);
 assert.deepEqual(restore({app:'little-field-farm-redesign',format:1,data:old}),next);
 let raw=JSON.stringify(old),fail=true;const storage={getItem:k=>k===KEY?raw:null,setItem:(k,v)=>{if(fail)throw Error('quota');raw=v;}};
 assert.equal(openStore(storage,T).state,null);assert.deepEqual(JSON.parse(raw),old);fail=false;assert.deepEqual(openStore(storage,T).state,next);
 for(const edit of [v=>v.festival.stage=5,v=>v.festival.active=true,v=>v.festival.exhibit='unknown',v=>v.festival.offers=-1]){const bad=structuredClone(next);edit(bad);assert.throws(()=>validate(bad));}
});
test('festival art deterministic and all exhibit variations differ; no unwanted calendar references',()=>{
 const views=[null,...Object.keys(EXHIBITS)].map(festivalArt);assert.equal(new Set(views).size,4);assert.equal(views[0],festivalArt());assert.match(views[0],/Farm exhibits/);
 for(const view of views){assert.doesNotMatch(view,/christmas|easter|thanksgiving|birthday|holiday|religio/i);assert.match(view,/viewBox="0 0 620 315"/);}
});


test('R06 schema 8 migration grants a full allowance, preserves award, farm state, existing timers and backup',()=>{
 let s=offered(),now=T+WAIT_MS;s=act(s,action(s,'festival-accept'),now);fill(s,FESTIVAL_PREP);s=act(s,action(s,'festival-prepare'),now);fill(s,{wheat:6});s=act(s,action(s,'festival-exhibit','wheat'),now);s=act(s,action(s,'festival-finish'),now);
 s=act(s,{type:'harvest-tree',id:'apple'},now);s=act(s,{type:'plant-tree',id:'peach'},now);s=act(s,{type:'start-event',eventSerial:currentEvent(s).serial},now);fill(s,{wheat:3});s=act(s,{type:'produce',id:'bakery',recipe:'bread'},now);
 const old=beforeFiber(s);old.version=8;for(const tree of Object.values(old.orchard.trees))if(tree)delete tree.harvests;
 const next=migrate(old);assert.equal(next.version,11);for(const k of Object.keys(old).filter(k=>!['version','orchard'].includes(k)))assert.deepEqual(beforeFiber(next)[k],old[k],k);
 for(const [id,tree] of Object.entries(old.orchard.trees)){assert.deepEqual(next.orchard.trees[id],tree?{...tree,harvests:0}:null);if(tree)assert.deepEqual(treePhase(next.orchard.trees[id],id,now),treePhase(tree,id,now));}
 assert.deepEqual(next.festival,{stage:4,active:false,offers:1,exhibit:'wheat'});
 assert.deepEqual(restore({app:'little-field-farm-redesign',format:1,data:old}),next);
 let raw=JSON.stringify(old),fail=true;const storage={getItem:k=>k===KEY?raw:null,setItem:(k,v)=>{if(fail)throw Error('quota');raw=v;}};
 assert.equal(openStore(storage,now).state,null);assert.deepEqual(JSON.parse(raw),old);fail=false;assert.deepEqual(openStore(storage,now).state,next);assert.deepEqual(openStore(storage,now+86400000).state,next);
});
