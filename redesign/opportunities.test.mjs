import {beforeFiber} from './test-fixtures.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,transition,validate,migrate,restore,backup,openStore,ITEMS,CROPS,priorItemIds,EVENTS,KEY} from './model.mjs';
import {ADVENTURES,INTRO_ADVENTURE_IDS,WAIT_MS,SPECIAL_RECIPES,SPECIAL_ITEMS,CONTRACTS,currentContract,contractReward,itemUnlocked,totalDeliveries,opportunityCandidate,fiberDiscoveryStatus,WAIT_DELIVERIES} from './opportunities.mjs';
import {TREE_IDS} from './orchard.mjs';
import {RECIPES,recipeSeconds} from './production.mjs';
import {canSupply,eligible} from './events.mjs';
import {currentRequest,REQUESTS,requestEligible} from './neighbors.mjs';
import {itemArt,plotArt} from './art.mjs';
const T=1800000000000;
const act=(s,a,t=T)=>{const r=transition(s,a,t);assert.ok(r.ok,r.message);return r.state;};
const deny=(s,a,t=T)=>{const before=JSON.stringify(s),r=transition(s,a,t);assert.equal(r.ok,false);assert.equal(r.state,s);assert.equal(JSON.stringify(s),before);};
const supply=(s,needs)=>{for(const [k,q] of Object.entries(needs))s.inventory[k]=Math.max(s.inventory[k],q);return s;};
function deliver(s,id,n,t=T){for(let i=0;i<n;i++){s=supply(s,currentRequest(s,id).needs);s=act(s,{type:'deliver-request',id,requestSerial:s.neighbors[id].serial},t);s=act(s,{type:'next-request',id,requestSerial:s.neighbors[id].serial},t);}return s;}
function mature(){let s=fresh(T);s.coins=10000;for(const id of ['cow','sheep'])s=act(s,{type:'buy-animal',id});for(const id of ['creamery','textile'])s=act(s,{type:'buy-facility',id});s=act(s,{type:'buy-orchard'});for(const id of TREE_IDS)s=act(s,{type:'plant-tree',id});return s;}
const advance=(s,t=T)=>act(s,{type:'advance-opportunities'},t);
const stepAction=(s,type='adventure-step')=>({type,id:s.opportunities.active,adventureSerial:s.opportunities.serial,stage:s.opportunities.progress[s.opportunities.active].stage});
function step(s,t=T){const a=stepAction(s),d=ADVENTURES[a.id].steps[a.stage];s=supply(s,d.needs);return act(s,a,t);}
function offer(id){let s=mature();s=deliver(s,id,5);return advance(s);}
test('five personal deliveries plus all prerequisites, only one offer, fair deferral, both pacing gates and no decay',()=>{
 let s=fresh(T);s=deliver(s,'juliette',5);assert.equal(advance(s).opportunities.active,null);
 s=mature();for(const id of INTRO_ADVENTURE_IDS)s=deliver(s,id,5);s=advance(s);assert.equal(s.opportunities.active,'juliette');assert.equal(advance(s,T+WAIT_MS*10),s);
 s=step(s);assert.equal(s.opportunities.progress.juliette.stage,1);const old=stepAction(s);s=act(s,stepAction(s,'defer-adventure'));assert.equal(s.opportunities.active,null);assert.equal(s.opportunities.progress.juliette.stage,1);
 deny(s,old,T+WAIT_MS);assert.equal(advance(s,T+WAIT_MS).opportunities.active,null);s=deliver(s,'andy',10);assert.equal(advance(s,T+WAIT_MS-1).opportunities.active,null);s=advance(s,T+WAIT_MS);assert.equal(s.opportunities.active,'andy');
 for(const next of ['keiko','felix','andy','juliette']){s=act(s,stepAction(s,'defer-adventure'),T+WAIT_MS*s.opportunities.serial);s=deliver(s,'andy',10);s=advance(s,s.opportunities.last.at+WAIT_MS);assert.equal(s.opportunities.active,next);}
 assert.equal(s.opportunities.progress.juliette.stage,1);assert.ok(itemUnlocked(s,'orchard-crumble',true));assert.equal(canSupply(s,'orchard-crumble'),false);
});
test('mature relationships determine equal-offer priority, preserving shared pacing and full Felix unlock',()=>{
 // Reconstruct the relevant reported progression via valid in-game actions, not an operator backup.
 let s=mature();s=deliver(s,'keiko',5);s=advance(s);assert.equal(s.opportunities.active,'keiko');
 s=step(s);s=step(s);
 for(const [id,n] of [['juliette',5],['andy',22],['keiko',8],['felix',61]])s=deliver(s,id,n);
 const snapshot=structuredClone(s),now=s.opportunities.last.at+WAIT_MS;
 assert.equal(opportunityCandidate(s,now-1,canSupply),null);
 assert.equal(fiberDiscoveryStatus(s,now-1,canSupply).waitMs,1);
 assert.equal(opportunityCandidate(s,now,canSupply),'felix');
 assert.deepEqual(s,snapshot);
 s=restore(backup(s,now));s=advance(s,now);
 assert.equal(s.opportunities.active,'felix');assert.equal(fiberDiscoveryStatus(s,now,canSupply).active,'felix');
 assert.equal(advance(s,now+WAIT_MS*10),s);
 s=step(s,now);s=step(s,now);assert.equal(fiberDiscoveryStatus(s,now,canSupply).id,'fiber');
 assert.equal(fiberDiscoveryStatus(s,now,canSupply).deliveriesNeeded,WAIT_DELIVERIES);
 s=deliver(s,'andy',WAIT_DELIVERIES,now);
 assert.equal(opportunityCandidate(s,now+WAIT_MS-1,canSupply),null);
 assert.equal(opportunityCandidate(s,now+WAIT_MS,canSupply),'fiber');
 s=advance(s,now+WAIT_MS);s=step(s,now+WAIT_MS);s=step(s,now+WAIT_MS);
 assert.ok(fiberDiscoveryStatus(s,now+WAIT_MS,canSupply).done);
 const coins=s.coins;s=act(s,{type:'buy-fiber-pasture'},now+WAIT_MS);
 assert.equal(s.coins,coins-600);assert.ok(s.fiberPasture);assert.deepEqual(restore(backup(s,now)),s);
});
test('fiber guidance reports actual supply, relationship, active adventure and independent pacing blockers',()=>{
 let s=fresh(T),d=fiberDiscoveryStatus(s,T,canSupply);
 assert.equal(d.id,'felix');assert.equal(d.relationshipNeeded,5);assert.ok(d.missingSupplies.includes('yarn'));assert.ok(d.missingSupplies.includes('peach-preserves'));assert.equal(d.active,null);
 s=mature();s=deliver(s,'juliette',5);s=advance(s);
 s=deliver(s,'felix',61);
 d=fiberDiscoveryStatus(s,T,canSupply);assert.equal(d.active,'juliette');assert.equal(d.relationshipNeeded,0);assert.deepEqual(d.missingSupplies,[]);
 s=act(s,stepAction(s,'defer-adventure'),T);
 d=fiberDiscoveryStatus(s,T,canSupply);assert.equal(d.waitMs,WAIT_MS);assert.equal(d.deliveriesNeeded,WAIT_DELIVERIES);
 d=fiberDiscoveryStatus(s,T+WAIT_MS,canSupply);assert.equal(d.waitMs,0);assert.equal(d.deliveriesNeeded,WAIT_DELIVERIES);
 s=deliver(s,'felix',WAIT_DELIVERIES);d=fiberDiscoveryStatus(s,T+WAIT_MS,canSupply);assert.equal(d.deliveriesNeeded,0);assert.equal(d.next,'felix');
});
test('Juliette actual trial batches, gated recurring orders, stale stage protection and permanent unlock',()=>{
 let s=offer('juliette');const before=s.coins;deny(s,stepAction(s));deny(s,{type:'produce',id:'bakery',recipe:'orchard-crumble'});s=step(s);assert.equal(s.coins,before);
 assert.ok(itemUnlocked(s,'orchard-crumble',true));assert.ok(!canSupply(s,'orchard-crumble'));
 assert.ok(!requestEligible(s,REQUESTS.juliette['crumble-menu'],5));
 const old=stepAction(s);let now=T;
 s=act(s,{type:'upgrade-facility',id:'bakery'});s=act(s,{type:'expand-facility',id:'bakery'});
 for(const id of ['orchard-crumble','peach-tart']){const r=RECIPES[id];s=supply(s,Object.fromEntries(Object.entries(r.needs).map(([k,q])=>[k,2*q])));s=act(s,{type:'produce',id:'bakery',recipe:id,quantity:2},now);now+=recipeSeconds(r,3)*1000;s=restore(backup(s,now));s=act(s,{type:'collect-product',id:'bakery'},now);assert.equal(s.inventory[id],2);}
 s=act(s,old,now);assert.ok(s.opportunities.progress.juliette.done);assert.equal(s.inventory['peach-tart'],0);assert.ok(canSupply(s,'orchard-crumble'));assert.ok(requestEligible(s,REQUESTS.juliette['crumble-menu'],5));deny(s,old,now);assert.deepEqual(restore(backup(s,now)),s);
});
test('Keiko actual trial crop planting, offline growth and smoothie production, permanent unlock',()=>{
 let s=offer('keiko');deny(s,{type:'plant',id:'passionfruit',index:2});s=step(s);
 assert.ok(itemUnlocked(s,'passionfruit',true));assert.ok(!canSupply(s,'passionfruit'));s=act(s,{type:'upgrade-garden'});
 for(let i=2;i<6;i++)s=act(s,{type:'plant',id:'passionfruit',index:i});s=restore(backup(s,T+90000));
 deny(s,{type:'harvest',index:2},T+89999);
 for(let i=2;i<6;i++)s=act(s,{type:'harvest',index:i},T+90000);
 assert.equal(s.inventory.passionfruit,12);s.inventory.milk=2;let now=T+90000;
 for(let i=0;i<2;i++){s=act(s,{type:'produce',id:'creamery',recipe:'passionfruit-smoothie'},now);now+=60000;s=act(s,{type:'collect-product',id:'creamery'},now);}
 s=act(s,stepAction(s),now);assert.equal(s.inventory.passionfruit,2);assert.ok(canSupply(s,'passionfruit-smoothie'));assert.ok(requestEligible(s,REQUESTS.keiko['passion-tasting'],5));
});
test('Andy requires explicit picnic celebration, unlocks five community variations and three personal orders',()=>{
 let s=offer('andy');const defs=Object.values(EVENTS).filter(d=>d.type==='community-picnic');assert.equal(defs.length,5);assert.ok(defs.every(d=>!eligible(s,d)));s=step(s);s=step(s);
 assert.ok(!s.opportunities.progress.andy.done);assert.ok(defs.every(d=>!eligible(s,d)));const a=stepAction(s);s=restore(backup(s,T));s=act(s,a);assert.ok(s.opportunities.progress.andy.done);deny(s,a);assert.ok(defs.every(d=>eligible(s,d)));
 const seen=new Set();for(let i=0;i<320;i++){const e=s.board.offer;seen.add(e.id);s=act(s,{type:'pass-event',eventSerial:e.serial});}assert.equal(seen.size,75);
});
test('Felix contract rotation and exact premium, no friendship/pacing increments, no duplicate or shortage',()=>{
 let s=offer('felix');assert.equal(currentContract(s),null);s=step(s);s=step(s);assert.equal(CONTRACTS.length,8);const seen=new Set(),neighbors=structuredClone(s.neighbors),last=structuredClone(s.opportunities.last),count=totalDeliveries(s);
 for(let i=0;i<8;i++){const d=currentContract(s),serial=s.opportunities.contract.serial;seen.add(d.title);const need=Object.keys(d.needs)[0];s.inventory[need]=0;deny(s,{type:'deliver-contract',contractSerial:serial});s=supply(s,d.needs);const coins=s.coins,stock={...s.inventory};s=act(s,{type:'deliver-contract',contractSerial:serial});assert.equal(s.coins-coins,contractReward(d,ITEMS));for(const [k,q] of Object.entries(d.needs))assert.equal(s.inventory[k],stock[k]-q);deny(s,{type:'deliver-contract',contractSerial:serial});}
 assert.equal(seen.size,8);assert.equal(s.opportunities.contract.completed,8);assert.deepEqual(s.neighbors,neighbors);assert.equal(totalDeliveries(s),count);assert.deepEqual(s.opportunities.last,last);
 const coins=s.coins,serial=s.opportunities.contract.serial;s=act(s,{type:'pass-contract',contractSerial:serial});assert.equal(s.coins,coins);assert.equal(s.opportunities.contract.completed,8);assert.deepEqual(restore(backup(s,T)),s);
});
test('R04 schema 6 migration preserves exact data and active jobs/events; invalid or failed save leaves bytes',()=>{
 let s=mature();s=deliver(s,'juliette',5);s=act(s,{type:'start-event',eventSerial:1});s.inventory.wheat=6;s=act(s,{type:'produce',id:'bakery',recipe:'bread'});const old={...beforeFiber(s),version:6,inventory:Object.fromEntries(priorItemIds.map(id=>[id,s.inventory[id]]))};delete old.opportunities;
 s=migrate(old);for(const key of Object.keys(old).filter(k=>!['version','inventory'].includes(k)))assert.deepEqual(beforeFiber(s)[key],old[key],key);for(const id of priorItemIds)assert.equal(s.inventory[id],old.inventory[id]);for(const id of Object.keys(SPECIAL_ITEMS))assert.equal(s.inventory[id],0);
 assert.equal(s.opportunities.active,null);s=advance(s);assert.equal(s.opportunities.active,'juliette');
 const raw=JSON.stringify(old);let bytes=raw,fail=true;const storage={getItem:()=>bytes,setItem:(k,v)=>{if(fail)throw Error('quota');bytes=v;}};
 assert.equal(openStore(storage,T).state,null);assert.equal(bytes,raw);fail=false;const st=openStore(storage,T);assert.equal(st.state.version,11);const before=bytes;fail=true;assert.throws(()=>st.save(step(s)));assert.equal(bytes,before);
 for(const edit of [v=>v.opportunities.progress.juliette.done=true,v=>v.opportunities.serial++,v=>v.opportunities.active='invalid',v=>v.inventory.passionfruit=1,v=>v.opportunities.contract={serial:1,completed:0}]){const bad=structuredClone(s);edit(bad);assert.throws(()=>validate(bad));}
});
test('approved values, positive recipe margins, exactly 12 gated requests, new icons differentiated',()=>{
 assert.deepEqual([CROPS.passionfruit.cost,CROPS.passionfruit.price,CROPS.passionfruit.seconds,CROPS.passionfruit.yield],[5,14,90,2]);
 for(const r of Object.values(SPECIAL_RECIPES))assert.ok(r.price>Object.entries(r.needs).reduce((n,[k,q])=>n+ITEMS[k].price*q,0));
 for(const id of INTRO_ADVENTURE_IDS)assert.equal(Object.values(REQUESTS[id]).filter(d=>d.adventure===id).length,3);
 assert.equal(new Set(Object.keys(SPECIAL_ITEMS).map(itemArt)).size,4);assert.equal(new Set([1,2,3].map(stage=>plotArt('passionfruit',stage))).size,3);
});
test('R05 offline shell installs complete module graph and serves cached navigation/module without network',async()=>{
 const {readFileSync}=await import('node:fs'),{runInNewContext}=await import('node:vm');
 const registered={},cached=new Map(),removed=[],root=new URL('.',import.meta.url);
 const worker=readFileSync(new URL('sw.js',root),'utf8');
 class Req{constructor(url){this.url=url;}}
 const cache={addAll:async reqs=>{for(const r of reqs)cached.set(r.url,r.url==='./'||r.url.endsWith('.png')||r.url.endsWith('.svg')?r.url:readFileSync(new URL(r.url,root),'utf8'));},match:async url=>cached.get(url)};
 const self={registration:{scope:'https://example.test/redesign/'},addEventListener:(n,f)=>registered[n]=f,clients:{claim:async()=>{}},skipWaiting:()=>{}};
 runInNewContext(worker,{self,URL,Request:Req,caches:{open:async()=>cache,keys:async()=>['little-field-farm-redesign-shell-r06-1','unrelated'],delete:async k=>removed.push(k)},fetch:()=>{throw Error('offline');}});
 let pending;registered.install({waitUntil:p=>pending=p});await pending;
 for(const [path,src] of cached){if(path.endsWith('.mjs'))for(const m of src.matchAll(/from ['"](.+?)['"]/g))assert.ok(cached.has(m[1]),m[1]);}
 assert.ok(cached.has('./opportunities.mjs'));registered.activate({waitUntil:p=>pending=p});await pending;assert.deepEqual(removed,['little-field-farm-redesign-shell-r06-1']);
 for(const [pathname,mode,expected] of [['','navigate','R07a preview'],['opportunities.mjs','cors','A Taste of the Orchard']]){
  registered.fetch({request:{method:'GET',mode,url:self.registration.scope+pathname},respondWith:p=>pending=p});assert.ok((await pending).includes(expected));
 }
});
