// Orchard definitions and timestamp-based harvest stages. No state writes here.
export const ORCHARD_COST=500;
export const TREES={
 apple:{name:'Apples',tree:'Apple tree',cost:180,seconds:90,yield:3,price:8,usage:'Apple pie & market'},
 peach:{name:'Peaches',tree:'Peach tree',cost:225,seconds:100,yield:3,price:9,usage:'Preserves & market'},
 lemon:{name:'Lemons',tree:'Lemon tree',cost:195,seconds:90,yield:3,price:8,usage:'Lemonade & market'},
 cherry:{name:'Cherries',tree:'Cherry tree',cost:270,seconds:120,yield:3,price:10,usage:'Cherry pie & market'},
 mango:{name:'Mangoes',tree:'Mango tree',cost:330,seconds:150,yield:2,price:12,usage:'Smoothies & market'},
 almond:{name:'Almonds',tree:'Almond tree',cost:300,seconds:150,yield:2,price:10,usage:'Pastries & market'}
};
export const TREE_IDS=Object.keys(TREES);
export const TREE_LIFESPAN=30;
export const RENEWAL_NOTICE=5;
// Whole-coin economy: round the half-price net cost down, in the player's favor.
export const replacementCost=id=>Math.floor(TREES[id].cost/2);
export const harvestsRemaining=tree=>TREE_LIFESPAN-tree.harvests;
export const ORCHARD_RECIPES={
 'apple-pie':{name:'Apple pie',facility:'bakery',needs:{apple:2,wheat:2,eggs:1},seconds:90,price:45,usage:'Orchard festivals & market'},
 'peach-preserves':{name:'Peach preserves',facility:'bakery',needs:{peach:3},seconds:60,price:38,usage:'Orchard festivals & market'},
 lemonade:{name:'Lemonade',facility:'creamery',needs:{lemon:3},seconds:45,price:34,usage:'Orchard festivals & market'},
 'cherry-pie':{name:'Cherry pie',facility:'bakery',needs:{cherry:2,wheat:2,eggs:1},seconds:90,price:49,usage:'Orchard festivals & market'},
 'mango-smoothie':{name:'Mango smoothie',facility:'creamery',needs:{mango:2,milk:1},seconds:60,price:45,usage:'Orchard festivals & market'},
 'almond-pastries':{name:'Almond pastries',facility:'bakery',needs:{almond:2,wheat:2,milk:1},seconds:90,price:50,usage:'Orchard festivals & market'}
};
export const freshOrchard=()=>({owned:false,trees:Object.fromEntries(TREE_IDS.map(id=>[id,null]))});
export const treeYield=(s,id)=>TREES[id].yield+(s.gardenImproved?1:0);
export function treePhase(tree,id,now){
 if(!tree)return {stage:'empty',left:0};
 if(tree.harvests===TREE_LIFESPAN)return {stage:'retired',left:0};
 const left=Math.max(0,Math.ceil((tree.startedAt+TREES[id].seconds*(tree.first?2:1)*1000-now)/1000));
 return {stage:left?(tree.first?'establishing':'regrowing'):'ready',left};
}
