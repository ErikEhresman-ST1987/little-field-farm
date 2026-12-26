import {FIBER_ITEMS,FIBER_ANIMALS} from './fiber.mjs';
// Project fixtures into the historical pre-R07 shape, not a mislabeled current save.
export function beforeFiber(state){
 const s=structuredClone(state);
 delete s.fiberPasture;
 for(const id of FIBER_ITEMS)if(s.inventory)delete s.inventory[id];
 for(const id of Object.keys(FIBER_ANIMALS))if(s.animals)delete s.animals[id];
 if(s.opportunities){delete s.opportunities.progress.fiber;if(s.opportunities.contract)delete s.opportunities.contract.index;}
 return s;
}
