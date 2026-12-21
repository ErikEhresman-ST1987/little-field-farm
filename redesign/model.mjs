import {ANIMALS,FACILITIES,RECIPES,GOODS,BREAKFAST,freshFacilities,jobPhase} from './production.mjs';
export const KEY='little-field-farm-redesign';
export const VERSION=2;
export const CROPS={
 wheat:{name:'Wheat',cost:1,price:4,seconds:30,yield:3,usage:'Flour, bread & animal feed'},
 strawberry:{name:'Strawberries',cost:2,price:7,seconds:45,yield:3,usage:'Smoothies & preserves'},
 chard:{name:'Rainbow chard',cost:2,price:6,seconds:35,yield:3,usage:'Fresh produce & ingredients'},
 pineapple:{name:'Pineapple',cost:4,price:9,seconds:65,yield:2,usage:'Tropical smoothies'},
 squash:{name:'Summer squash',cost:3,price:8,seconds:50,yield:3,usage:'Cooking & feed'},
 dragonfruit:{name:'Dragon fruit',cost:5,price:12,seconds:80,yield:2,usage:'Specialty smoothies'}
};
export const RESIDENTS={
 gramps:{name:'Gramps',role:'Retired farmer',line:'The farm is yours to enjoy now. Plant a little of what you love, and keep the barn stocked for the neighbors.'},
 juliette:{name:'Juliette Childers',role:'Restaurant owner',line:'The Welcome Harvest is coming! I’d love wheat, strawberries and pineapple for our community table.'},
 andy:{name:'Sheriff Andy Tiller',role:'Sheriff',line:'Good to see the farm looking lively. There’s no rush; everything grows in its own time.'},
 keiko:{name:"Miss Keiko O'Brien",role:'Schoolteacher',line:'My students are curious about dragon fruit. I wonder what other unusual things we could grow here!'},
 felix:{name:'Felix Underwood',role:'General store owner',line:'A little produce at the farm stand goes a long way. Save some for the festival if you like.'}
};
export const EVENT={id:'welcome-harvest',name:'Welcome Harvest',days:4,needs:{wheat:6,strawberry:4,pineapple:2},middle:6,midReward:18,fullReward:40};
export const ids=Object.keys(CROPS);
export const ITEMS={...CROPS,...GOODS};
export const itemIds=Object.keys(ITEMS);
export const EVENTS={[EVENT.id]:EVENT,[BREAKFAST.id]:BREAKFAST};
const eventKey=id=>id===EVENT.id?'event':id===BREAKFAST.id?'breakfast':null;
export const eventRecord=(s,id=EVENT.id)=>s[eventKey(id)];
export const total=(id=EVENT.id)=>Object.values(EVENTS[id].needs).reduce((a,b)=>a+b,0);
export const contributed=(s,id=EVENT.id)=>Object.values(eventRecord(s,id)?.given||{}).reduce((a,b)=>a+b,0);
const newEvent=(def,now)=>({id:def.id,start:now,end:now+def.days*86400000,given:Object.fromEntries(Object.keys(def.needs).map(id=>[id,0])),mid:false,complete:false});
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const record=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const int=(n,min=0,max=1e9)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const stamp=n=>int(n,1,8640000000000000);
const counts=(keys,o,max=()=>1e9)=>record(o)&&Object.keys(o).length===keys.length&&keys.every(k=>own(o,k)&&int(o[k],0,max(k)));

export function fresh(now=Date.now()){
 const inventory=Object.fromEntries(itemIds.map(id=>[id,0]));
 const planted=(id)=>({crop:id,plantedAt:Math.max(1,now-CROPS[id].seconds*1000)});
 return {version:VERSION,coins:35,inventory,beds:[planted('wheat'),planted('strawberry'),null,null,null,null],
 event:newEvent(EVENT,now),breakfast:null,animals:freshFacilities(ANIMALS),facilities:freshFacilities(FACILITIES),
 visits:[],harvested:0,sold:0};
}
function validEvent(e,def){
 const sum=()=>Object.values(e.given).reduce((a,b)=>a+b,0);
 return record(e)&&e.id===def.id&&stamp(e.start)&&stamp(e.end)&&e.end-e.start===def.days*86400000&&
 counts(Object.keys(def.needs),e.given,id=>def.needs[id])&&typeof e.mid==='boolean'&&typeof e.complete==='boolean'&&e.mid===(sum()>=def.middle)&&e.complete===(sum()===total(def.id));
}
const projectedEvent=e=>({id:e.id,start:e.start,end:e.end,given:{...e.given},mid:e.mid,complete:e.complete});
function validStations(o,defs,animal){
 return record(o)&&Object.keys(o).length===Object.keys(defs).length&&Object.entries(defs).every(([id,d])=>{
  const a=o[id];if(!record(a)||!int(a.level,d.cost===0?1:0,2))return false;
  if(a.job===null)return true;
  const j=a.job;if(!a.level||!record(j)||!stamp(j.start)||!stamp(j.finish))return false;
  if(animal&&own(j,"product"))return false;
  const r=animal?d:RECIPES[j.product];
  if(!r||(!animal&&(!own(RECIPES,j.product)||r.facility!==id)))return false;
  const duration=(animal?d.seconds:Math.ceil(r.seconds*(a.level===2?.75:1)))*1000;
  return j.finish-j.start===duration;
 });
}
const projectStations=o=>Object.fromEntries(Object.entries(o).map(([id,a])=>[id,{level:a.level,job:a.job?{start:a.job.start,finish:a.job.finish,...(a.job.product?{product:a.job.product}:{})}:null}]));
function commonValid(s,inventoryIds){
 return record(s)&&int(s.coins)&&int(s.harvested)&&int(s.sold)&&counts(inventoryIds,s.inventory)&&Array.isArray(s.beds)&&s.beds.length===6&&
 s.beds.every(b=>b===null||(record(b)&&own(CROPS,b.crop)&&stamp(b.plantedAt)))&&
 Array.isArray(s.visits)&&s.visits.every(id=>own(RESIDENTS,id))&&new Set(s.visits).size===s.visits.length&&validEvent(s.event,EVENT);
}
export function validate(s){
 if(!record(s)||s.version!==VERSION||!commonValid(s,itemIds)||!(s.breakfast===null||validEvent(s.breakfast,BREAKFAST))||
 !validStations(s.animals,ANIMALS,true)||!validStations(s.facilities,FACILITIES,false))throw new Error('This is not a valid Little Field Farm redesign save.');
 return {version:VERSION,coins:s.coins,inventory:Object.fromEntries(itemIds.map(id=>[id,s.inventory[id]])),beds:s.beds.map(b=>b?{crop:b.crop,plantedAt:b.plantedAt}:null),
 event:projectedEvent(s.event),breakfast:s.breakfast?projectedEvent(s.breakfast):null,animals:projectStations(s.animals),facilities:projectStations(s.facilities),visits:[...s.visits],harvested:s.harvested,sold:s.sold};
}
// Only the redesign's own v1 save is migrated; never read legacy game keys.
// Validate the old schema before adding defaults; no re-awarding old rewards.
export function migrate(s){
 if(s?.version!==1)return validate(s);
 if(!commonValid(s,ids))throw new Error('Invalid version 1 redesign save.');
 return validate({...s,version:VERSION,inventory:{...Object.fromEntries(Object.keys(GOODS).map(id=>[id,0])),...s.inventory},breakfast:null,animals:freshFacilities(ANIMALS),facilities:freshFacilities(FACILITIES)});
}
export function phase(b,now=Date.now()){
 if(!b)return {stage:0,left:0};
 const duration=CROPS[b.crop].seconds*1000, age=Math.max(0,now-b.plantedAt);
 return {stage:age>=duration?3:age>=duration/2?2:1,left:Math.max(0,Math.ceil((duration-age)/1000))};
}
export const eventStatus=(s,now=Date.now(),id=EVENT.id)=>{const e=eventRecord(s,id);return !e?'available':e.complete?'complete':now>=e.end?'ended':'open';};
export function transition(before,action,now=Date.now()){
 const s=validate(before),{type,id,index}=action;
 const reject=message=>({ok:false,message,state:before});
 const success=message=>({ok:true,message,state:validate(s)});
 if(type==='plant'||type==='harvest'){
  if(!int(index,0,s.beds.length-1))return reject('Choose a crop bed.');
  const b=s.beds[index];
  if(type==='plant'){
   if(b||!own(CROPS,id))return reject('Choose an empty bed and seed.');
   if(s.coins<CROPS[id].cost)return reject('Not enough coins for that seed.');
   s.coins-=CROPS[id].cost;s.beds[index]={crop:id,plantedAt:now};
   return success(CROPS[id].name+' planted.');
  }
  if(!b||phase(b,now).stage!==3)return reject('This crop is not ready yet.');
  const c=CROPS[b.crop];s.inventory[b.crop]+=c.yield;s.harvested+=c.yield;s.beds[index]=null;
  return success('Harvested '+c.yield+' '+c.name.toLowerCase()+'. Stored in the barn.');
 }
 if(type==='sell'||type==='give'){
  if(!own(ITEMS,id)||!int(action.quantity,1)||s.inventory[id]<action.quantity)return reject('Not enough goods in the barn.');
  const q=action.quantity,c=ITEMS[id];
  if(type==='sell'){s.inventory[id]-=q;s.coins+=q*c.price;s.sold+=q;return success('Sold '+q+' '+c.name.toLowerCase()+' for '+q*c.price+' coins.');}
  const eventId=action.eventId??EVENT.id;
  if(!own(EVENTS,eventId))return reject('Unknown event.');
  const def=EVENTS[eventId],e=eventRecord(s,eventId);
  if(eventStatus(s,now,eventId)!=='open'||!own(def.needs,id)||q>def.needs[id]-e.given[id])return reject('That contribution is no longer needed.');
  s.inventory[id]-=q;e.given[id]+=q;
  let reward=q*c.price,extra='';
  if(!e.mid&&contributed(s,eventId)>=def.middle){e.mid=true;reward+=def.midReward;extra=' Halfway bonus earned!';}
  if(!e.complete&&contributed(s,eventId)===total(eventId)){e.complete=true;reward+=def.fullReward;extra+=' '+def.name+' completed!';}
  s.coins+=reward;return success('Contributed '+q+' '+c.name.toLowerCase()+' · +'+reward+' coins.'+extra);
 }
 if(type==='start-breakfast'){
  if(s.breakfast)return reject('The breakfast has already been announced.');
  s.breakfast=newEvent(BREAKFAST,now);return success('Community Breakfast preparations started!');
 }
 if(type==='buy-animal'||type==='upgrade-animal'||type==='buy-facility'||type==='upgrade-facility'){
  const animal=type.endsWith('animal'),upgrade=type.startsWith('upgrade'),defs=animal?ANIMALS:FACILITIES,stations=animal?s.animals:s.facilities;
  if(!own(defs,id))return reject('Unknown farm improvement.');
  const d=defs[id],a=stations[id],cost=upgrade?d.upgrade:d.cost;
  if(a.level!==(upgrade?1:0)||a.job)return reject('This improvement is unavailable until the current job is collected.');
  if(s.coins<cost)return reject('Not enough coins for this improvement.');
  s.coins-=cost;a.level++;return success(d.name+(upgrade?' upgraded!':' opened!'));
 }
 if(type==='feed'||type==='collect-animal'){
  if(!own(ANIMALS,id))return reject('Unknown animal.');
  const d=ANIMALS[id],a=s.animals[id];if(!a.level)return reject('Welcome these animals first.');
  if(type==='feed'){
   if(a.job||s.inventory[d.feed]<1)return reject('Feed is unavailable or these animals are already fed.');
   s.inventory[d.feed]--;a.job={start:now,finish:now+d.seconds*1000};return success(d.name+' fed.');
  }
  if(jobPhase(a.job,now).stage!=='ready')return reject('Not ready to collect yet.');
  const q=d.yield+a.level-1;s.inventory[d.goods]+=q;a.job=null;return success('Collected '+q+' '+ITEMS[d.goods].name.toLowerCase()+'. Stored in the barn.');
 }
 if(type==='produce'||type==='collect-product'){
  if(!own(FACILITIES,id))return reject('Unknown workshop.');
  const d=FACILITIES[id],a=s.facilities[id];if(!a.level)return reject('Open this workshop first.');
  if(type==='produce'){
   const recipe=action.recipe;if(!own(RECIPES,recipe)||RECIPES[recipe].facility!==id||a.job)return reject('Choose an available recipe.');
   const r=RECIPES[recipe];if(Object.entries(r.needs).some(([k,q])=>s.inventory[k]<q))return reject('Not enough ingredients in the barn.');
   for(const [k,q] of Object.entries(r.needs))s.inventory[k]-=q;
   a.job={product:recipe,start:now,finish:now+Math.ceil(r.seconds*(a.level===2?.75:1))*1000};
   return success(r.name+' in production.');
  }
  if(jobPhase(a.job,now).stage!=='ready')return reject('This batch is not ready yet.');
  const product=a.job.product;s.inventory[product]++;a.job=null;return success(ITEMS[product].name+' collected. Stored in the barn.');
 }
 if(type==='visit'){
  if(!own(RESIDENTS,id))return reject('That neighbor is unavailable.');
  if(s.visits.includes(id))return {ok:true,message:'',state:before};
  s.visits.push(id);return success('');
 }
 return reject('Unknown farm action.');
}
export function backup(s,now=Date.now()){return {app:'little-field-farm-redesign',format:1,createdAt:new Date(now).toISOString(),data:validate(s)};}
export function restore(o){if(!record(o)||o.app!=='little-field-farm-redesign'||o.format!==1)throw new Error('Choose a redesign farm backup.');return migrate(o.data);}
export function openStore(storage,now=Date.now()){
 let state=null,error='';
 try{const raw=storage.getItem(KEY);if(raw===null){state=fresh(now);storage.setItem(KEY,JSON.stringify(state));}else {const parsed=JSON.parse(raw);state=migrate(parsed);if(parsed.version!==VERSION)storage.setItem(KEY,JSON.stringify(state));}}
 catch(e){error='Unable to load or save your farm. Restore a backup or explicitly start a new farm.';state=null;}
 return {state,error,save(next){const checked=validate(next);storage.setItem(KEY,JSON.stringify(checked));return checked;}};
}
