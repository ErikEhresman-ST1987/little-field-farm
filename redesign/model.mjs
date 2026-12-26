import {FIBER_ANIMALS,FIBER_ITEMS,FIBER_PASTURE_COST} from './fiber.mjs';
import {FESTIVAL_PREP,EXHIBITS,freshFestival,validateFestival} from './festival.mjs';
import {ADVENTURES,SPECIAL_ITEMS,itemUnlocked,freshOpportunities,offerOpportunity,finishWindow,hasGoods,currentContract,contractReward,validateOpportunities,completedAdventure,nextContract,contractEligible,INTRO_ADVENTURE_IDS,CONTRACTS} from './opportunities.mjs';
import {NEIGHBOR_IDS,freshNeighbors,validateNeighbors,currentRequest,requestReady,requestReward,nextOffer,milestoneGift,relationship} from './neighbors.mjs';
import {ORCHARD_COST,TREES,TREE_IDS,ORCHARD_RECIPES,freshOrchard,treePhase,treeYield,TREE_LIFESPAN,RENEWAL_NOTICE,replacementCost,harvestsRemaining} from './orchard.mjs';
import {ANIMALS,BASE_ANIMALS,FACILITIES,RECIPES,R06_RECIPES,R04_RECIPES,LEGACY_RECIPES,GOODS,BREAKFAST,freshFacilities,jobPhase,animalYield,recipeSeconds,batchCapacity,SLOT_COSTS,freshWorkshops,settleWorkshop} from './production.mjs';
import {WELCOME,EVENTS,total,contributed,status,makeEvent,freshBoard,migrateBoard,chooseOffer,reconcile,validEvent,validateBoard,eligible,canSupply,currentEvent,eventStatus,eventsWon} from './events.mjs';
export {EVENTS,total,contributed,currentEvent,eventStatus,eventsWon};
export const KEY='little-field-farm-redesign';
export const VERSION=11;
export const GARDEN_UPGRADE_COST=200;
export const cropYield=(state,id)=>CROPS[id].yield+(state.gardenImproved?1:0);
export const CROPS={
 wheat:{name:'Wheat',cost:1,price:4,seconds:30,yield:3,usage:'Flour, bread & animal feed'},
 strawberry:{name:'Strawberries',cost:2,price:7,seconds:45,yield:3,usage:'Smoothies & preserves'},
 chard:{name:'Rainbow chard',cost:2,price:6,seconds:35,yield:3,usage:'Fresh produce & ingredients'},
 pineapple:{name:'Pineapple',cost:4,price:9,seconds:65,yield:2,usage:'Tropical smoothies'},
 squash:{name:'Summer squash',cost:3,price:8,seconds:50,yield:3,usage:'Cooking & feed'},
 dragonfruit:{name:'Dragon fruit',cost:5,price:12,seconds:80,yield:2,usage:'Specialty smoothies'},
 passionfruit:{name:'Passion fruit',cost:5,price:14,seconds:90,yield:2,usage:'Tropical smoothies & school requests'}
};
export const RESIDENTS={
 gramps:{name:'Gramps',role:'Retired farmer',line:'The farm is yours to enjoy now. Plant a little of what you love, and keep the barn stocked for the neighbors.'},
 juliette:{name:'Juliette Childers',role:'Restaurant owner',line:'The Welcome Harvest is coming! I’d love wheat, strawberries and pineapple for our community table.'},
 andy:{name:'Sheriff Andy Tiller',role:'Sheriff',line:'Good to see the farm looking lively. There’s no rush; everything grows in its own time.'},
 keiko:{name:"Miss Keiko O'Brien",role:'Schoolteacher',line:'My students are curious about dragon fruit. I wonder what other unusual things we could grow here!'},
 felix:{name:'Felix Underwood',role:'General store owner',line:'A little produce at the farm stand goes a long way. Save some for the festival if you like.'}
};
export const EVENT=WELCOME;
export const ids=Object.keys(CROPS);
export const ITEMS={...CROPS,...TREES,...GOODS};
export const itemIds=Object.keys(ITEMS);
export const r06ItemIds=itemIds.filter(id=>!FIBER_ITEMS.includes(id));
export const priorItemIds=r06ItemIds.filter(id=>!Object.hasOwn(SPECIAL_ITEMS,id));
export const priorCropIds=ids.filter(id=>!Object.hasOwn(SPECIAL_ITEMS,id));
export const legacyItemIds=priorItemIds.filter(id=>!Object.hasOwn(TREES,id)&&!Object.hasOwn(ORCHARD_RECIPES,id));
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const record=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const int=(n,min=0,max=1e9)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const stamp=n=>int(n,1,8640000000000000);
const counts=(keys,o,max=()=>1e9)=>record(o)&&Object.keys(o).length===keys.length&&keys.every(k=>own(o,k)&&int(o[k],0,max(k)));

export function fresh(now=Date.now()){
 const inventory=Object.fromEntries(itemIds.map(id=>[id,0]));
 const planted=(id)=>({crop:id,plantedAt:Math.max(1,now-CROPS[id].seconds*1000)});
 const s={version:VERSION,coins:35,inventory,beds:[planted('wheat'),planted('strawberry'),null,null,null,null],
 gardenImproved:false,fiberPasture:false,orchard:freshOrchard(),board:freshBoard(),animals:freshFacilities(ANIMALS),facilities:freshWorkshops(),
 visits:[],harvested:0,sold:0,opportunities:freshOpportunities(),festival:freshFestival()};
 s.neighbors=freshNeighbors(s);return s;
}
function validStations(o,defs,animal,version=VERSION){
 const legacy=version<4,recipes=version<5?LEGACY_RECIPES:version<7?R04_RECIPES:version<11?R06_RECIPES:RECIPES;
 return record(o)&&Object.keys(o).length===Object.keys(defs).length&&Object.entries(defs).every(([id,d])=>{
  const a=o[id];if(!record(a)||!int(a.level,d.cost===0?1:0,legacy?2:3))return false;
  const current=!animal&&version>=10;
  if(current){
   if(!int(a.slots,1,4)||(!a.level&&a.slots!==1)||!Array.isArray(a.queue)||a.queue.length>=a.slots||(!a.job&&a.queue.length)||!record(a.finished))return false;
   if(Object.entries(a.finished).some(([k,q])=>!own(recipes,k)||recipes[k].facility!==id||!int(q,1)||!a.level))return false;
  }
  const validJob=j=>{
  if(j===null)return true;
  if(!a.level||!record(j)||!stamp(j.start)||!stamp(j.finish))return false;
  if(animal&&(own(j,"product")||own(j,"quantity")))return false;
  if(!animal&&(legacy?own(j,"quantity"):!int(j.quantity,1,batchCapacity(a.level))))return false;
  const r=animal?d:recipes[j.product];
  if(!r||(!animal&&(!own(recipes,j.product)||r.facility!==id)))return false;
  const duration=(animal?d.seconds:recipeSeconds(r,a.level))*1000;
  return j.finish-j.start===duration;
  };
  if(!validJob(a.job))return false;
  if(current){
   if(!Array.from(a.queue).every(j=>j!==null&&validJob(j)))return false;
   const jobs=a.job?[a.job,...a.queue]:[];
   if(jobs.some((j,i)=>i>0&&j.start!==jobs[i-1].finish))return false;
   const totals={...a.finished};for(const j of jobs){totals[j.product]=(totals[j.product]||0)+j.quantity;if(!int(totals[j.product],1))return false;}
  }
  return true;
 });
}
const projectJob=j=>({start:j.start,finish:j.finish,product:j.product,quantity:j.quantity});
const projectWorkshops=o=>Object.fromEntries(Object.entries(o).map(([id,a])=>[id,{level:a.level,job:a.job?projectJob(a.job):null,slots:a.slots,queue:a.queue.map(projectJob),finished:{...a.finished}}]));
const projectStations=o=>Object.fromEntries(Object.entries(o).map(([id,a])=>[id,{level:a.level,job:a.job?{start:a.job.start,finish:a.job.finish,...(a.job.product?{product:a.job.product,quantity:a.job.quantity}:{})}:null}]));
function commonValid(s,inventoryIds,cropIds=ids){
 return record(s)&&int(s.coins)&&int(s.harvested)&&int(s.sold)&&counts(inventoryIds,s.inventory)&&Array.isArray(s.beds)&&s.beds.length===6&&
 s.beds.every(b=>b===null||(record(b)&&cropIds.includes(b.crop)&&stamp(b.plantedAt)))&&
 Array.isArray(s.visits)&&s.visits.every(id=>own(RESIDENTS,id))&&new Set(s.visits).size===s.visits.length;
}
function validOrchard(o,version){
 return record(o)&&typeof o.owned==='boolean'&&record(o.trees)&&Object.keys(o.trees).length===TREE_IDS.length&&TREE_IDS.every(id=>own(o.trees,id)&&(o.trees[id]===null||(o.owned&&record(o.trees[id])&&stamp(o.trees[id].startedAt)&&typeof o.trees[id].first==='boolean'&&(version<9||(int(o.trees[id].harvests,0,TREE_LIFESPAN)&&(!o.trees[id].first||o.trees[id].harvests===0))))));
}
function validFarm(s,version=VERSION){
 return commonValid(s,version<5?legacyItemIds:version<7?priorItemIds:version<11?r06ItemIds:itemIds,version<7?priorCropIds:ids)&&(version<4||typeof s.gardenImproved==="boolean")&&(version<5||validOrchard(s.orchard,version))&&validStations(s.animals,version<11?BASE_ANIMALS:ANIMALS,true,version)&&validStations(s.facilities,FACILITIES,false,version)&&(version<11||typeof s.fiberPasture==="boolean");
}
const projectOrchard=o=>({owned:o.owned,trees:Object.fromEntries(TREE_IDS.map(id=>[id,o.trees[id]?{startedAt:o.trees[id].startedAt,first:o.trees[id].first,harvests:o.trees[id].harvests}:null]))});
export function validate(s){
 if(!record(s)||s.version!==VERSION||!validFarm(s))throw new Error('This is not a valid Little Field Farm redesign save.');
 const opportunities=validateOpportunities(s),festival=validateFestival(s);
 if(s.fiberPasture&&!completedAdventure(s,'fiber')||Object.keys(FIBER_ANIMALS).some(id=>s.animals[id].level&&!s.fiberPasture)||!contractEligible(s,canSupply))throw Error('Invalid fiber pasture or contract.');

 const board=validateBoard(s.board),neighbors=validateNeighbors(s);
 if([...board.active,...board.history,...(board.offer?[board.offer]:[])].some(e=>EVENTS[e.id].type==='community-picnic'&&!completedAdventure(s,'andy'))||Object.keys(board.seen).some(id=>EVENTS[id].type==='community-picnic'&&!completedAdventure(s,'andy'))||board.recent.includes('community-picnic')&&!completedAdventure(s,'andy'))throw Error('Locked picnic orders.');
 for(const id of [...Object.keys(SPECIAL_ITEMS),...FIBER_ITEMS])if(!itemUnlocked(s,id,true)&&(s.inventory[id]||s.beds.some(b=>b?.crop===id)||Object.values(s.facilities).some(a=>a.job?.product===id||a.queue.some(j=>j.product===id)||a.finished[id])))throw Error('Locked specialty goods.');
 if(Object.keys(board.seen).some(id=>/^craft-(?:[6-9]|10)$/.test(id)&&!eligible(s,EVENTS[id])))throw Error('Locked fiber orders.');
 if(board.offer&&board.offer.id!==EVENT.id&&!eligible(s,EVENTS[board.offer.id]))throw new Error('Ineligible event opportunity.');
 return {version:VERSION,gardenImproved:s.gardenImproved,fiberPasture:s.fiberPasture,orchard:projectOrchard(s.orchard),coins:s.coins,inventory:Object.fromEntries(itemIds.map(id=>[id,s.inventory[id]])),beds:s.beds.map(b=>b?{crop:b.crop,plantedAt:b.plantedAt}:null),
 board,neighbors,opportunities,festival,animals:projectStations(s.animals),facilities:projectWorkshops(s.facilities),visits:[...s.visits],harvested:s.harvested,sold:s.sold};
}
// Only redesign saves migrate. Validate historical shapes before projecting event records.
export function migrate(s){
 if(s?.version===1){
  if(!commonValid(s,priorCropIds,priorCropIds)||!validEvent(s.event,EVENT))throw new Error('Invalid version 1 redesign save.');
  s={...s,version:2,inventory:{...Object.fromEntries(legacyItemIds.filter(id=>!priorCropIds.includes(id)).map(id=>[id,0])),...s.inventory},breakfast:null,animals:freshFacilities(BASE_ANIMALS),facilities:freshFacilities(FACILITIES)};
 }
 if(s?.version===2){
  if(!validFarm(s,s.version)||!validEvent(s.event,EVENT)||!(s.breakfast===null||validEvent(s.breakfast,BREAKFAST)))throw new Error('Invalid version 2 redesign save.');
  const {event,breakfast,...farm}=s;
  s={...farm,version:3,board:migrateBoard([event,breakfast])};
 }
 if(s?.version===3){
  if(!validFarm(s,s.version))throw new Error('Invalid version 3 redesign save.');
  s={...s,version:4,gardenImproved:false,facilities:Object.fromEntries(Object.entries(s.facilities).map(([id,a])=>[id,{level:a.level,job:a.job?{...a.job,quantity:1}:null}]))};
 }
 if(s?.version===4){
  if(!validFarm(s,4))throw new Error('Invalid version 4 redesign save.');
  const board=validateBoard(s.board);
  if([board.offer,...board.active,...board.history].filter(Boolean).some(e=>(EVENTS[e.id].type.startsWith('orchard-')||EVENTS[e.id].type==='community-picnic'))||Object.keys(board.seen).some(id=>(EVENTS[id].type.startsWith('orchard-')||EVENTS[id].type==='community-picnic'))||board.recent.some(type=>type.startsWith('orchard-')||type==='community-picnic'))throw new Error('Invalid previous event board.');
  s={...s,version:5,orchard:freshOrchard(),inventory:{...Object.fromEntries(priorItemIds.map(id=>[id,0])),...s.inventory},board};
 }
 if(s?.version===5){
  if(!validFarm(s,5))throw new Error('Invalid version 5 redesign save.');
  const board=validateBoard(s.board);
  s={...s,version:6,board,neighbors:freshNeighbors(s)};
 }
 if(s?.version===6){
  if(!validFarm(s,6))throw new Error('Invalid version 6 redesign save.');
  const board=validateBoard(s.board);
  if(Object.keys(board.seen).some(id=>EVENTS[id].type==='community-picnic')||board.recent.includes('community-picnic'))throw Error('Invalid previous event board.');
  const neighbors=validateNeighbors({...s,opportunities:undefined});
  s={...s,version:7,board,neighbors,inventory:{...s.inventory,...Object.fromEntries(Object.keys(SPECIAL_ITEMS).map(id=>[id,0]))},opportunities:{...freshOpportunities(),progress:Object.fromEntries(INTRO_ADVENTURE_IDS.map(id=>[id,{stage:0,done:false,offers:0}]))}};
 }
 if(s?.version===7){
  if(!validFarm(s,7))throw Error('Invalid version 7 redesign save.');
  s={...s,version:8,festival:freshFestival()};
 }
 if(s?.version===8){
  if(!validFarm(s,8))throw Error('Invalid version 8 redesign save.');
  // Previous releases never tracked lifetime harvests. Grant every planted tree
  // a full allowance, preserving its current growth stage and timestamp.
  s={...s,version:9,orchard:{owned:s.orchard.owned,trees:Object.fromEntries(TREE_IDS.map(id=>[id,s.orchard.trees[id]?{...s.orchard.trees[id],harvests:0}:null]))}};
 }
 if(s?.version===9){
  if(!validFarm(s,9))throw Error('Invalid version 9 redesign save.');
  s={...s,version:10,facilities:Object.fromEntries(Object.entries(s.facilities).map(([id,a])=>[id,{level:a.level,job:a.job,slots:1,queue:[],finished:{}}]))};
 }
 if(s?.version===10){
  if(!validFarm(s,10))throw Error('Invalid version 10 redesign save.');
  const o=s.opportunities;
  if(!record(o)||!record(o.progress)||Object.keys(o.progress).length!==INTRO_ADVENTURE_IDS.length||!INTRO_ADVENTURE_IDS.every(id=>own(o.progress,id))||o.active==='fiber')throw Error('Invalid previous adventure state.');
  if(o.contract!==null&&(!record(o.contract)||!int(o.contract.serial,1)||!int(o.contract.completed,0,o.contract.serial-1)))throw Error('Invalid previous commercial contract.');
  const contract=o.contract===null?null:{...o.contract,index:(o.contract.serial-1)%CONTRACTS.length};
  s={...s,version:VERSION,fiberPasture:false,inventory:{...s.inventory,...Object.fromEntries(FIBER_ITEMS.map(id=>[id,0]))},animals:{...s.animals,...freshFacilities(FIBER_ANIMALS)},opportunities:{...o,contract,progress:{...o.progress,fiber:{stage:0,done:false,offers:0}}}};
 }
 return validate(s);
}
export function phase(b,now=Date.now()){
 if(!b)return {stage:0,left:0};
 const duration=CROPS[b.crop].seconds*1000, age=Math.max(0,now-b.plantedAt);
 return {stage:age>=duration?3:age>=duration/2?2:1,left:Math.max(0,Math.ceil((duration-age)/1000))};
}
export function transition(before,action,now=Date.now()){
 const s=validate(before),{type,id,index}=action;
 const reject=message=>({ok:false,message,state:before});
 const success=message=>({ok:true,message,state:validate(s)});
 if(type==='plant'||type==='harvest'){
  if(!int(index,0,s.beds.length-1))return reject('Choose a crop bed.');
  const b=s.beds[index];
  if(type==='plant'){
   if(b||!own(CROPS,id)||!itemUnlocked(s,id,true))return reject('Choose an empty bed and seed.');
   if(s.coins<CROPS[id].cost)return reject('Not enough coins for that seed.');
   s.coins-=CROPS[id].cost;s.beds[index]={crop:id,plantedAt:now};
   return success(CROPS[id].name+' planted.');
  }
  if(!b||phase(b,now).stage!==3)return reject('This crop is not ready yet.');
  const c=CROPS[b.crop],q=cropYield(s,b.crop);s.inventory[b.crop]+=q;s.harvested+=q;s.beds[index]=null;
  return success('Harvested '+q+' '+c.name.toLowerCase()+'. Stored in the barn.');
 }
 if(type==='buy-fiber-pasture'){
  if(!completedAdventure(s,'fiber')||s.fiberPasture)return reject('Fiber pasture is not available for purchase.');
  if(s.coins<FIBER_PASTURE_COST)return reject('Not enough coins for the pasture.');
  s.coins-=FIBER_PASTURE_COST;s.fiberPasture=true;return success('Fiber pasture opened! Welcome your new animals whenever you are ready.');
 }
 if(type==='buy-orchard'){
  if(s.orchard.owned)return reject('The orchard is already yours.');
  if(s.coins<ORCHARD_COST)return reject('Not enough coins for the orchard.');
  s.coins-=ORCHARD_COST;s.orchard.owned=true;return success('Orchard opened! Choose a tree to plant.');
 }
 if(type==='plant-tree'||type==='harvest-tree'||type==='replace-tree'){
  if(!s.orchard.owned||!own(TREES,id))return reject('Choose a tree in your orchard.');
  const d=TREES[id],tree=s.orchard.trees[id];
  if(type==='plant-tree'){
   if(tree)return reject('This tree is already planted.');
   if(s.coins<d.cost)return reject('Not enough coins for this tree.');
   s.coins-=d.cost;s.orchard.trees[id]={startedAt:now,first:true,harvests:0};return success(d.tree+' planted!');
  }
  if(type==='replace-tree'){
   if(treePhase(tree,id,now).stage!=='retired')return reject('This tree still has productive harvests.');
   const cost=replacementCost(id);if(s.coins<cost)return reject('Not enough coins to replace this tree.');
   s.coins-=cost;s.orchard.trees[id]={startedAt:now,first:true,harvests:0};return success(d.tree+' replaced! Recovered wood helped pay for the new tree.');
  }
  if(treePhase(tree,id,now).stage==='retired')return reject('This tree is ready for replacement.');
  if(treePhase(tree,id,now).stage!=='ready')return reject('This tree is not ready to harvest.');
  const q=treeYield(s,id);s.inventory[id]+=q;s.harvested+=q;s.orchard.trees[id]={startedAt:now,first:false,harvests:tree.harvests+1};
  const left=harvestsRemaining(s.orchard.trees[id]);return success('Harvested '+q+' '+d.name.toLowerCase()+'. Stored in the barn.'+(left===0?' Final harvest — ready for replacement.':left<=RENEWAL_NOTICE?' '+left+' harvest'+(left===1?'':'s')+' remaining.':''));
 }
 if(type==='sell'||type==='give'){
  if(!own(ITEMS,id)||!int(action.quantity,1)||s.inventory[id]<action.quantity)return reject('Not enough goods in the barn.');
  const q=action.quantity,c=ITEMS[id];
  if(type==='sell'){s.inventory[id]-=q;s.coins+=q*c.price;s.sold+=q;return success('Sold '+q+' '+c.name.toLowerCase()+' for '+q*c.price+' coins.');}
  const e=s.board.active.find(e=>e.serial===action.eventSerial);
  if(!e)return reject('This event is no longer featured.');
  const def=EVENTS[e.id];
  if(status(e,now)!=='open'||!own(def.needs,id)||q>def.needs[id]-e.given[id])return reject('That contribution is no longer needed.');
  s.inventory[id]-=q;e.given[id]+=q;
  let reward=q*c.price,extra='';
  if(!e.mid&&contributed(e)>=def.middle){e.mid=true;reward+=def.midReward;extra=' Halfway bonus earned!';}
  if(!e.complete&&contributed(e)===total(e.id)){e.complete=true;reward+=def.fullReward;extra+=' '+def.name+' completed!';}
  s.coins+=reward;return success('Contributed '+q+' '+c.name.toLowerCase()+' · +'+reward+' coins.'+extra);
 }
 if(type==='advance-events'){
  return reconcile(s,now)?success(''):{ok:true,message:'',state:before};
 }
 if(type==='start-event'||type==='pass-event'){
  const offer=s.board.offer;
  if(s.board.active.length||!offer||offer.serial!==action.eventSerial)return reject('This opportunity is no longer available.');
  if(type==='start-event'){
   if(offer.id!==EVENT.id&&!eligible(s,EVENTS[offer.id]))return reject('Your farm cannot yet supply this event.');
   s.board.active.push(makeEvent(offer,now));s.board.offer=null;
   return success(EVENTS[offer.id].name+' preparations started!');
  }
  s.board.offer=null;chooseOffer(s);return success('A different opportunity is available.');
 }
 if(type==='upgrade-garden'){
  if(s.gardenImproved)return reject('Garden tools are already improved.');
  if(s.coins<GARDEN_UPGRADE_COST)return reject('Not enough coins for improved garden tools.');
  s.coins-=GARDEN_UPGRADE_COST;s.gardenImproved=true;return success('Garden tools improved! Every harvest yields one extra item.');
 }
 if(['buy-animal','upgrade-animal','expand-animal','buy-facility','upgrade-facility','expand-facility'].includes(type)){
  const animal=type.endsWith('animal'),upgrade=type.startsWith('upgrade'),expand=type.startsWith('expand'),defs=animal?ANIMALS:FACILITIES,stations=animal?s.animals:s.facilities;
  if(!own(defs,id))return reject('Unknown farm improvement.');
  if(animal&&own(FIBER_ANIMALS,id)&&!s.fiberPasture)return reject('Open Fiber Pasture first.');
  const d=defs[id],a=stations[id],cost=expand?d.expansion:upgrade?d.upgrade:d.cost;
  if(a.level!==(expand?2:upgrade?1:0)||a.job||(!animal&&Object.keys(a.finished).length))return reject('This improvement is unavailable until the current job is collected.');
  if(s.coins<cost)return reject('Not enough coins for this improvement.');
  s.coins-=cost;a.level++;return success(d.name+(expand?' expanded!':upgrade?' upgraded!':' opened!'));
 }
 if(type==='feed'||type==='collect-animal'){
  if(!own(ANIMALS,id))return reject('Unknown animal.');
  const d=ANIMALS[id],a=s.animals[id];if(!a.level)return reject('Welcome these animals first.');
  if(type==='feed'){
   if(a.job||s.inventory[d.feed]<1)return reject('Feed is unavailable or these animals are already fed.');
   s.inventory[d.feed]--;a.job={start:now,finish:now+d.seconds*1000};return success(d.name+' fed.');
  }
  if(jobPhase(a.job,now).stage!=='ready')return reject('Not ready to collect yet.');
  const q=animalYield(d,a.level);s.inventory[d.goods]+=q;a.job=null;return success('Collected '+q+' '+ITEMS[d.goods].name.toLowerCase()+'. Stored in the barn.');
 }
 if(type==='buy-slot'){
  if(!own(FACILITIES,id))return reject('Unknown workshop.');
  const a=s.facilities[id],slot=action.slot;
  if(!a.level||slot!==a.slots+1||!own(SLOT_COSTS,slot))return reject('This production slot is unavailable.');
  const cost=SLOT_COSTS[slot];if(s.coins<cost)return reject('Not enough coins for this production slot.');
  s.coins-=cost;a.slots=slot;return success('Production capacity increased to '+slot+' slots!');
 }
 if(type==='produce'||type==='collect-product'){
  if(!own(FACILITIES,id))return reject('Unknown workshop.');
  const a=s.facilities[id];if(!a.level)return reject('Open this workshop first.');
  settleWorkshop(a,now);
  if(type==='produce'){
   const recipe=action.recipe;if(!own(RECIPES,recipe)||RECIPES[recipe].facility!==id||!itemUnlocked(s,recipe,true))return reject('Choose an available recipe.');
   if((a.job?1+a.queue.length:0)>=a.slots)return reject('All production slots are occupied.');
   const r=RECIPES[recipe],quantity=action.quantity===undefined?1:action.quantity;
   if(!int(quantity,1,batchCapacity(a.level)))return reject('Choose an available batch quantity.');
   if(Object.entries(r.needs).some(([k,q])=>s.inventory[k]<q*quantity))return reject('Not enough ingredients in the barn.');
   const reserved=(a.finished[recipe]||0)+[a.job,...a.queue].filter(j=>j?.product===recipe).reduce((n,j)=>n+j.quantity,0);
   if(!int(reserved+quantity,1))return reject('Collect finished goods before queuing more.');
   for(const [k,q] of Object.entries(r.needs))s.inventory[k]-=q*quantity;
   const start=a.queue[a.queue.length-1]?.finish??a.job?.finish??now;
   const job={product:recipe,quantity,start,finish:start+recipeSeconds(r,a.level)*1000};
   if(a.job)a.queue.push(job);else a.job=job;
   return success(r.name+' × '+quantity+(a.job===job?' in production.':' added to the queue.'));
  }
  if(!Object.keys(a.finished).length)return reject('No batches are ready to collect yet.');
  if(Object.entries(a.finished).some(([id,q])=>!int(s.inventory[id]+q)))return reject('Not enough room in the barn.');
  const names=Object.entries(a.finished).map(([id,q])=>{s.inventory[id]+=q;return q+' × '+ITEMS[id].name;});
  a.finished={};return success('Collected '+names.join(', ')+'. Stored in the barn.');
 }
 if(['deliver-request','pass-request','next-request'].includes(type)){
  if(!NEIGHBOR_IDS.includes(id))return reject('Choose a neighbor.');
  const n=s.neighbors[id];
  if(n.serial!==action.requestSerial)return reject('This request is no longer current.');
  if(type==='next-request'||type==='pass-request'){
   if(n.delivered!==(type==='next-request'))return reject('This request is no longer available.');
   nextOffer(s,id,n);return success('A different personal request is available.');
  }
  if(n.delivered||!requestReady(s,id))return reject('This request is complete or the barn needs more goods.');
  const d=currentRequest(s,id),reward=requestReward(d,ITEMS);
  for(const [k,q] of Object.entries(d.needs))s.inventory[k]-=q;
  s.coins+=reward;n.completed++;n.delivered=true;
  if(!s.visits.includes(id))s.visits.push(id);
  const gift=milestoneGift(id,n.completed);
  if(gift)s.inventory[gift.id]+=gift.quantity;
  return success('Delivered '+d.title.toLowerCase()+' · +'+reward+' coins.'+(gift?' '+relationship(n.completed).name+'! Gift: '+gift.quantity+' '+ITEMS[gift.id].name.toLowerCase()+'.':''));
 }
 if(type==='advance-opportunities'){
  return offerOpportunity(s,now,canSupply)?success(''):{ok:true,message:'',state:before};
 }
 if(['festival-accept','festival-prepare','festival-exhibit','festival-finish','festival-defer'].includes(type)){
  const f=s.festival;
  if(!f.active||action.festivalSerial!==f.offers||action.stage!==f.stage)return reject('This festival opportunity is no longer current.');
  if(type==='festival-defer'){f.active=false;finishWindow(s,now);return success('Festival deferred. Your preparations and exhibit are saved.');}
  if(type==='festival-accept'&&f.stage===0){f.stage=1;return success('Festival preparations started!');}
  if(type==='festival-prepare'&&f.stage===1){
   if(!hasGoods(s,FESTIVAL_PREP))return reject('Gather the listed supplies first.');
   for(const [k,q] of Object.entries(FESTIVAL_PREP)){s.inventory[k]-=q;s.coins+=ITEMS[k].price*q;}
   f.stage=2;return success('The stalls and tables are ready. Come to the Harvest Festival!');
  }
  if(type==='festival-exhibit'&&f.stage===2&&own(EXHIBITS,id)){
   const d=EXHIBITS[id];if(s.inventory[id]<d.quantity)return reject('Gather the produce for your exhibit first.');
   s.inventory[id]-=d.quantity;s.coins+=ITEMS[id].price*d.quantity;f.exhibit=id;f.stage=3;return success(d.title+' is on display!');
  }
  if(type==='festival-finish'&&f.stage===3){
   f.stage=4;f.active=false;finishWindow(s,now);return success('Harvest Festival completed! Your Agricultural Exhibitor ribbon is displayed at the farmhouse.');
  }
  return reject('Choose the current festival activity.');
 }
 if(type==='adventure-step'||type==='defer-adventure'){
  const o=s.opportunities,p=o.progress[id],d=ADVENTURES[id];
  if(o.active!==id||!p||o.serial!==action.adventureSerial||p.stage!==action.stage)return reject('This opportunity is no longer current.');
  if(type==='defer-adventure'){finishWindow(s,now);return success('Opportunity deferred. Your progress is saved.');}
  const step=d.steps[p.stage];if(!step||!hasGoods(s,step.needs))return reject('Gather the listed goods first.');
  for(const [k,q] of Object.entries(step.needs))s.inventory[k]-=q;
  p.stage++;
  if(p.stage===d.steps.length){p.done=true;finishWindow(s,now);if(id==='felix')o.contract={serial:1,completed:0,index:0};return success(d.title+' completed! '+d.reward);}
  return success(id==='juliette'?'Trial dessert recipes are available in the bakery.':id==='keiko'?'Trial passion fruit seeds and smoothie recipe are available.':'Preparations updated!');
 }
 if(type==='deliver-contract'||type==='pass-contract'){
  const c=s.opportunities.contract,d=currentContract(s);
  if(!c||c.serial!==action.contractSerial||!d)return reject('This contract is no longer current.');
  if(type==='deliver-contract'){
   if(!hasGoods(s,d.needs))return reject('Gather the listed goods first.');
   for(const [k,q] of Object.entries(d.needs))s.inventory[k]-=q;
   const reward=contractReward(d,ITEMS);s.coins+=reward;c.completed++;nextContract(s,canSupply);
   return success('Commercial contract delivered · +'+reward+' coins.');
  }
  nextContract(s,canSupply);return success('A different commercial contract is available.');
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
