import {FIBER_ADVENTURE,FIBER_ITEMS,FIBER_REQUIREMENTS} from './fiber.mjs';
import {festivalEligible} from './festival.mjs';
// R05: bounded character adventures. Model owns transactions and persistence.
export const SPECIAL_ITEMS={passionfruit:'keiko','passionfruit-smoothie':'keiko','orchard-crumble':'juliette','peach-tart':'juliette'};
export const SPECIAL_RECIPES={
 'orchard-crumble':{name:'Orchard fruit crumble',facility:'bakery',needs:{apple:2,peach:2,wheat:2},seconds:90,price:56,usage:'Juliette’s specialty desserts'},
 'peach-tart':{name:'Peach tart',facility:'bakery',needs:{peach:2,wheat:2,eggs:1},seconds:90,price:45,usage:'Juliette’s specialty desserts'},
 'passionfruit-smoothie':{name:'Passion fruit smoothie',facility:'creamery',needs:{passionfruit:2,milk:1},seconds:60,price:48,usage:'Keiko’s tropical discovery'}
};
export const ADVENTURES={
 juliette:{title:'A Taste of the Orchard',intro:'Your orchard has inspired a new dessert menu. Would you help me develop two recipes?',steps:[
  {title:'Gather orchard ingredients',needs:{apple:6,peach:6,wheat:4},line:'Bring a basket of orchard fruit and wheat.'},
  {title:'Bake the trial desserts',needs:{'orchard-crumble':2,'peach-tart':2},line:'The trial recipes are in your bakery. Let’s taste two of each.'}],
  reward:'Orchard fruit crumble and peach tart recipes, plus three dessert requests.',ending:'These desserts deserve a permanent place on our menu!'},
 andy:{title:'The Community Picnic',intro:'Let’s give the neighbors a day to enjoy together. Will you help me put on a picnic?',steps:[
  {title:'Fill the picnic baskets',needs:{strawberry:8,apple:6,eggs:6},line:'We’ll start with fruit and eggs for the picnic baskets.'},
  {title:'Prepare the picnic table',needs:{bread:4,cheese:3,lemonade:3},line:'Now for fresh bread, cheese and something refreshing.'},
  {title:'Celebrate with the neighbors',needs:{},line:'The baskets are filled, the tables are set, and everyone is gathering. Come join us!'}],
  reward:'Community Picnic accomplishment, five new community order variations and three personal requests.',ending:'What a lovely afternoon! The neighbors are already asking about another picnic.'},
 keiko:{title:'Seeds of Discovery',intro:'My class has discovered passion fruit! Let’s grow some together and share what we learn.',steps:[
  {title:'Collect familiar tropical fruit',needs:{dragonfruit:4,pineapple:4,strawberry:6},line:'Bring samples for our introductory fruit lesson.'},
  {title:'Grow and taste passion fruit',needs:{passionfruit:6,'passionfruit-smoothie':2},line:'Trial seeds are in your garden and the smoothie recipe is in your creamery. Bring fruit and two smoothies.'}],
  reward:'Passion fruit seeds, passion fruit smoothies and three school requests.',ending:'The class loved our experiment! Keep growing passion fruit on your farm.'},
 felix:{title:"The Merchant’s Partnership",intro:'Your farm could supply a few of my specialty customers. Shall we try a partnership?',steps:[
  {title:'Stock the specialty shelves',needs:{'peach-preserves':3,cheese:3,yarn:3},line:'Let’s show customers our local preserves, cheese and yarn.'},
  {title:'Fill the first shipment',needs:{bread:4,'almond-pastries':2,scarf:2},line:'Our customers are interested! Prepare a shipment of these finished goods.'}],
  reward:'Eight rotating commercial contracts at a 25% premium and three personal requests.',ending:'The shipment was a success! I’ll keep specialty contracts available for you.'}
};
export const INTRO_ADVENTURE_IDS=Object.keys(ADVENTURES);
ADVENTURES.fiber=FIBER_ADVENTURE;
export const ADVENTURE_IDS=Object.keys(ADVENTURES);
export const adventureHost=id=>id==='fiber'?'felix':id;
const threshold=id=>id==='fiber'?15:5;
export const WAIT_MS=3600000, WAIT_DELIVERIES=10;
export const CONTRACTS=[
 {title:'Bakery shipment',needs:{bread:5,'almond-pastries':2}},
 {title:'Dairy counter',needs:{cheese:5,milk:4}},
 {title:'Textile shipment',needs:{scarf:2,yarn:4}},
 {title:'Preserves shipment',needs:{'peach-preserves':4,peach:6}},
 {title:'Farm produce boxes',needs:{wheat:8,strawberry:6,squash:6}},
 {title:'Pantry shipment',needs:{bread:4,eggs:6,cheese:2}},
 {title:'Orchard specialty boxes',needs:{almond:6,peach:6,'almond-pastries':2}},
 {title:'Market assortment',needs:{'peach-preserves':2,scarf:1,cheese:3}}
];
export const FIBER_CONTRACTS=[
 {title:'Handmade hats',needs:{'knitted-hat':2,yarn:2}},
 {title:'Mohair clothing shipment',needs:{'mohair-sweater':2,'mohair-yarn':1}},
 {title:'Alpaca home goods shipment',needs:{'alpaca-blanket':2,'alpaca-yarn':1}}
];
const ALL_CONTRACTS=[...CONTRACTS,...FIBER_CONTRACTS];
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const rec=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const int=(v,min=0,max=1e9)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
export const totalDeliveries=s=>INTRO_ADVENTURE_IDS.reduce((n,id)=>n+s.neighbors[id].completed,0);
export const completedAdventure=(s,id)=>s.opportunities?.progress[id]?.done===true;
export const itemUnlocked=(s,id,trial=false)=>FIBER_ITEMS.includes(id)?completedAdventure(s,'fiber')&&(!FIBER_REQUIREMENTS[id]||!!s.animals?.[FIBER_REQUIREMENTS[id]]?.level):!own(SPECIAL_ITEMS,id)||completedAdventure(s,SPECIAL_ITEMS[id])||(trial&&s.opportunities?.progress[SPECIAL_ITEMS[id]]?.stage>=1);
export const freshOpportunities=()=>({active:null,serial:0,last:null,progress:Object.fromEntries(ADVENTURE_IDS.map(id=>[id,{stage:0,done:false,offers:0}])),contract:null});
// Both the scheduler and contextual guidance use these exact requirements.
function adventureRequirements(s,id,canSupply){
 const missingSupplies=[...new Set(ADVENTURES[id].steps.flatMap(step=>Object.keys(step.needs)))].filter(k=>SPECIAL_ITEMS[k]!==id&&!canSupply(s,k));
 if(id==='keiko'&&(!canSupply(s,'milk')||!s.facilities.creamery.level))missingSupplies.push('passionfruit-smoothie');
 return {relationshipNeeded:Math.max(0,threshold(id)-s.neighbors[adventureHost(id)].completed),
  prerequisite:id==='fiber'&&!completedAdventure(s,'felix')?'felix':null,missingSupplies};
}
function discoveryWindow(s,now){
 const last=s.opportunities.last;
 return {active:s.festival?.active?'festival':s.opportunities.active,
  waitMs:last?Math.max(0,last.at+WAIT_MS-now):0,
  deliveriesNeeded:last?Math.max(0,last.deliveries+WAIT_DELIVERIES-totalDeliveries(s)):0};
}
export function opportunityCandidate(s,now,canSupply){
 const o=s.opportunities,w=discoveryWindow(s,now);
 if(w.active||w.waitMs||w.deliveriesNeeded)return null;
 const options=ADVENTURE_IDS.filter(id=>{
  if(o.progress[id].done)return false;
  const r=adventureRequirements(s,id,canSupply);
  return !r.relationshipNeeded&&!r.prerequisite&&!r.missingSupplies.length;
 });
 // Least-offered stays primary to prevent starvation after deferral; stronger
 // relationships win equal offer counts, then the authored order breaks ties.
 const next=options.sort((a,b)=>o.progress[a].offers-o.progress[b].offers||
  s.neighbors[adventureHost(b)].completed-s.neighbors[adventureHost(a)].completed)[0];
 // Preserve the festival's existing equal-offer priority and shared gate.
 if(festivalEligible(s,canSupply)&&(!next||s.festival.offers<=o.progress[next].offers))return 'festival';
 return next||null;
}
export function fiberDiscoveryStatus(s,now,canSupply){
 const id=completedAdventure(s,'felix')?'fiber':'felix';
 return {id,done:completedAdventure(s,'fiber'),...adventureRequirements(s,id,canSupply),
  ...discoveryWindow(s,now),next:opportunityCandidate(s,now,canSupply)};
}
export function offerOpportunity(s,now,canSupply){
 const id=opportunityCandidate(s,now,canSupply);if(!id)return false;
 if(id==='festival'){s.festival.active=true;s.festival.offers++;return true;}
 const o=s.opportunities;o.active=id;o.serial++;o.progress[id].offers++;return true;
}
export function finishWindow(s,now){s.opportunities.active=null;s.opportunities.last={at:now,deliveries:totalDeliveries(s)};}
export const hasGoods=(s,needs)=>Object.entries(needs).every(([k,q])=>s.inventory[k]>=q);
export const contractReward=(c,items)=>Math.ceil(Object.entries(c.needs).reduce((n,[k,q])=>n+items[k].price*q,0)*1.25);
export const currentContract=s=>s.opportunities?.contract?ALL_CONTRACTS[s.opportunities.contract.index??((s.opportunities.contract.serial-1)%CONTRACTS.length)]:null;
export function nextContract(s,canSupply){
 const c=s.opportunities.contract;
 do{c.index=(c.index+1)%ALL_CONTRACTS.length;}while(c.index>=CONTRACTS.length&&!Object.keys(ALL_CONTRACTS[c.index].needs).every(k=>canSupply(s,k)));
 c.serial++;
}
export const contractEligible=(s,canSupply)=>!s.opportunities.contract||s.opportunities.contract.index<CONTRACTS.length||Object.keys(currentContract(s).needs).every(k=>canSupply(s,k));

export function validateOpportunities(s){
 const o=s.opportunities;
 if(!rec(o)||!int(o.serial)||!rec(o.progress)||Object.keys(o.progress).length!==ADVENTURE_IDS.length||
  !(o.active===null||ADVENTURE_IDS.includes(o.active))||
  !(o.last===null||rec(o.last)&&int(o.last.at,1,8640000000000000)&&int(o.last.deliveries,5,totalDeliveries(s))))throw Error('Invalid adventure state.');
 const progress=Object.fromEntries(ADVENTURE_IDS.map(id=>{
  const p=o.progress[id],count=ADVENTURES[id].steps.length;
  if(!rec(p)||!int(p.stage,0,count)||typeof p.done!=='boolean'||p.done!==(p.stage===count)||!int(p.offers,0,o.serial)||
   (p.stage>0&&!p.offers)||(p.offers>0&&s.neighbors[adventureHost(id)].completed<threshold(id)))throw Error('Invalid adventure progress.');
  return [id,{stage:p.stage,done:p.done,offers:p.offers}];
 }));
 if(progress.fiber.offers&&!progress.felix.done)throw Error('Invalid fiber adventure prerequisite.');
 if(Object.values(progress).reduce((n,p)=>n+p.offers,0)!==o.serial||
  (o.active!==null&&(!progress[o.active].offers||progress[o.active].done))||
  (o.serial===0&&(o.active!==null||o.last!==null))||
  (o.serial>0&&o.active===null&&!o.last)||
  (o.serial>1&&!o.last))throw Error('Invalid adventure offer.');
 const c=o.contract;
 if(progress.felix.done?(!rec(c)||!int(c.serial,1)||!int(c.completed,0,c.serial-1)||!int(c.index,0,ALL_CONTRACTS.length-1)):c!==null)throw Error('Invalid commercial contract.');
 return {active:o.active,serial:o.serial,last:o.last?{at:o.last.at,deliveries:o.last.deliveries}:null,progress,contract:c?{serial:c.serial,completed:c.completed,index:c.index}:null};
}
