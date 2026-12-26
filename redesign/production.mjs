import {FIBER_ANIMALS,FIBER_RECIPES,FIBER_GOODS} from './fiber.mjs';
import {SPECIAL_RECIPES} from './opportunities.mjs';
import {ORCHARD_RECIPES} from './orchard.mjs';
// Content definitions for the livestock and production expansion. All quantities
// and actions are validated by model.mjs; scene navigation is presentation only.
export const BASE_ANIMALS={
 chicken:{name:'Chickens',feed:'chard',goods:'eggs',seconds:60,yield:2,cost:0,upgrade:45,expansion:250},
 cow:{name:'Cows',feed:'wheat',goods:'milk',seconds:90,yield:2,cost:60,upgrade:65,expansion:250},
 sheep:{name:'Sheep',feed:'wheat',goods:'wool',seconds:90,yield:2,cost:45,upgrade:55,expansion:250}
};
export const ANIMALS={...BASE_ANIMALS,...FIBER_ANIMALS};
export const FACILITIES={
 bakery:{name:'Farm bakery',cost:0,upgrade:60,expansion:350},
 creamery:{name:'Creamery & smoothies',cost:50,upgrade:65,expansion:350},
 textile:{name:'Textile workshop',cost:40,upgrade:50,expansion:300}
};
export const LEGACY_RECIPES={
 bread:{name:'Farm bread',facility:'bakery',needs:{wheat:3},seconds:60,price:23,usage:'Breakfasts & market'},
 pie:{name:'Strawberry pie',facility:'bakery',needs:{wheat:2,strawberry:3,eggs:1,milk:1},seconds:120,price:55,usage:'Special orders & market'},
 cheese:{name:'Farmhouse cheese',facility:'creamery',needs:{milk:2},seconds:60,price:28,usage:'Cooking & market'},
 fritters:{name:'Squash fritters',facility:'bakery',needs:{squash:2,eggs:1,cheese:1},seconds:90,price:62,usage:'Cooking & market'},
 'strawberry-smoothie':{name:'Strawberry smoothie',facility:'creamery',needs:{strawberry:2,milk:1},seconds:45,price:32,usage:'Breakfasts & market'},
 'dragonfruit-smoothie':{name:'Dragon fruit smoothie',facility:'creamery',needs:{dragonfruit:1,milk:1},seconds:60,price:32,usage:'Specialty drinks & market'},
 yarn:{name:'Wool yarn',facility:'textile',needs:{wool:2},seconds:45,price:28,usage:'Textile ingredients'},
 scarf:{name:'Knitted scarf',facility:'textile',needs:{yarn:2},seconds:90,price:72,usage:'Gifts & market'}
};
export const R04_RECIPES={...LEGACY_RECIPES,...ORCHARD_RECIPES};
export const R06_RECIPES={...R04_RECIPES,...SPECIAL_RECIPES};
export const RECIPES={...R06_RECIPES,...FIBER_RECIPES};
export const GOODS={
 eggs:{name:'Eggs',price:7,usage:'Bakery & breakfast'},
 milk:{name:'Milk',price:9,usage:'Creamery, smoothies & bakery'},
 wool:{name:'Wool',price:9,usage:'Textile workshop'},
 ...FIBER_GOODS,
 ...Object.fromEntries(Object.entries(RECIPES).map(([id,r])=>[id,{name:r.name,price:r.price,usage:r.usage}]))
};
export const BREAKFAST={id:'community-breakfast',name:'Community Breakfast',days:4,needs:{eggs:2,bread:2,'strawberry-smoothie':1,'dragonfruit-smoothie':1},middle:3,midReward:30,fullReward:65};
export const freshFacilities=defs=>Object.fromEntries(Object.entries(defs).map(([id,d])=>[id,{level:d.cost===0?1:0,job:null}]));
export function jobPhase(job,now=Date.now()){
 if(!job)return {stage:'idle',left:0};
 const left=Math.max(0,Math.ceil((job.finish-now)/1000));
 return {stage:left?'working':'ready',left};
}

export const animalYield=(def,level)=>def.yield+Math.max(0,level-1);
export const recipeSeconds=(recipe,level)=>Math.ceil(recipe.seconds*(level>=2?.75:1));
export const batchCapacity=level=>level===3?2:1;

// Slots count unfinished jobs; collected output is independent of scheduling.
export const SLOT_COSTS={2:200,3:350,4:500};
export const freshWorkshops=()=>Object.fromEntries(Object.entries(freshFacilities(FACILITIES)).map(([id,a])=>[id,{...a,slots:1,queue:[],finished:{}}]));
export function workshopStatus(a,now=Date.now()){
 const jobs=a.job?[a.job,...a.queue]:[];
 const pending=jobs.filter(j=>j.finish>now),finished={...a.finished};
 for(const j of jobs)if(j.finish<=now)finished[j.product]=(finished[j.product]||0)+j.quantity;
 return {pending,finished,ready:Object.values(finished).reduce((n,q)=>n+q,0)};
}
export function settleWorkshop(a,now){
 const {pending,finished}=workshopStatus(a,now);
 a.job=pending[0]||null;a.queue=pending.slice(1);a.finished=finished;
}
