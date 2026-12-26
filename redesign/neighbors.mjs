import {completedAdventure} from './opportunities.mjs';
// Persistent personal orders. Existing farm state owns all inventory, rewards and storage.
import {canSupply} from './events.mjs';
export const NEIGHBOR_IDS=['juliette','andy','keiko','felix'];
export const RELATIONSHIPS=[
 {at:0,name:'Acquaintance'},{at:5,name:'Friendly neighbor'},{at:15,name:'Friend'},{at:30,name:'Trusted friend'},{at:60,name:'Close friend'}
];
export const relationship=count=>RELATIONSHIPS.reduce((level,r)=>count>=r.at?r:level,RELATIONSHIPS[0]);
export const nextRelationship=count=>RELATIONSHIPS.find(r=>r.at>count)||null;
// Stable order IDs; an authored alternative is selected from eligible, least-offered requests.
const catalog={
 juliette:[
 ['supper-greens',0,'Fresh supper ingredients','I’m making a fresh vegetable supper. Could you bring me some squash and chard?',{squash:3,chard:3}],
 ['breakfast-bread',0,'Breakfast basket','A few guests are coming for breakfast. Some bread and eggs would be lovely.',{bread:1,eggs:2}],
 ['dessert-fruit',0,'Dessert fruit','I’d like to serve fresh fruit with dessert. What do you have growing?',{strawberry:3,pineapple:2}],
 ['apple-menu',0,'Apple pie ingredients','I’m adding apple pie to our lunch menu. Could you bring me a few ingredients?',{apple:4,wheat:2,eggs:1}],
 ['smoothie-special',5,'Smoothie special','Let’s try a fresh smoothie special at the restaurant.',{'strawberry-smoothie':1,'dragonfruit-smoothie':1}],
 ['garden-lunch',5,'Garden lunch','The lunch crowd is hungry for fresh garden vegetables.',{squash:5,wheat:4}],
 ['orchard-dessert',5,'Orchard desserts','Your orchard fruit would make a lovely dessert selection.',{'apple-pie':1,'peach-preserves':1}],
 ['brunch-menu',15,'Brunch menu','I’m planning a brunch menu with some local favorites.',{bread:2,eggs:4}],
 ['fritter-special',15,'Fritter special','Could you make some squash fritters for our specials board?',{fritters:2}],
 ['tropical-dessert',15,'Tropical dessert','I’d love some mango smoothies and fresh pineapple.',{'mango-smoothie':2,pineapple:2}],
 ['restaurant-pantry',30,'Restaurant pantry','You’ve become my favorite supplier! Let’s fill the pantry.',{wheat:8,chard:4,eggs:4}],
 ['pie-counter',30,'Pie counter','A selection of your pies would make the counter irresistible.',{'apple-pie':1,'cherry-pie':1,pie:1}],
 ['house-special',60,'House special','Let’s put your farm’s name on today’s menu!',{bread:3,squash:6,strawberry:4}],
 ['orchard-table',60,'Orchard table','Your orchard deserves a whole table of its own.',{'almond-pastries':2,lemonade:2}],
 ],
 andy:[
 ['morning-eggs',0,'Morning provisions','I’m stocking up for a long morning at the office. A few eggs and some fruit would help.',{eggs:2,strawberry:3}],
 ['patrol-lunch',0,'Patrol lunch','I could use a good lunch to take along today.',{bread:1,squash:3}],
 ['pantry-staples',0,'Pantry staples','I’m putting together a few pantry staples for a neighbor.',{wheat:4,chard:3}],
 ['apple-break',0,'Apple break','A few fresh apples make a fine snack on a busy day.',{apple:3}],
 ['picnic-bread',5,'Picnic lunch','I promised to bring lunch for a few volunteers.',{bread:2,eggs:2}],
 ['refreshments',5,'Office refreshments','Some cold lemonade would be just the thing at the office.',{lemonade:2}],
 ['warm-supper',5,'Warm supper','A couple of fresh squash and some chard will make a good supper.',{squash:4,chard:4}],
 ['volunteer-basket',15,'Volunteer basket','I’m putting together baskets for the volunteer crew.',{bread:2,strawberry:4,eggs:3}],
 ['cheese-lunch',15,'Cheese lunch','Your bread and cheese make a fine lunch for the crew.',{bread:2,cheese:2}],
 ['cherry-treat',15,'Cherry treat','I promised a little treat for the folks at the office.',{'cherry-pie':1,cherry:3}],
 ['neighborhood-staples',30,'Neighborhood staples','Could you help me stock the neighborhood pantry?',{wheat:8,eggs:4,squash:4}],
 ['office-treats',30,'Office treats','We’ve got a busy day ahead. Some pastries and lemonade would be welcome.',{'almond-pastries':2,lemonade:1}],
 ['community-lunch',60,'Community lunch','Thanks for always helping out. Let’s make a hearty lunch for our volunteers.',{bread:3,eggs:6,pineapple:3}],
 ['orchard-refreshments',60,'Orchard refreshments','The crew would love something special from your orchard.',{'mango-smoothie':2,'peach-preserves':2}],
 ],
 keiko:[
 ['fruit-lesson',0,'Fruit lesson','My class is learning about unusual fruits. Could you bring a few examples?',{dragonfruit:2,pineapple:2}],
 ['garden-lesson',0,'Garden lesson','We’re looking at the colors and textures of vegetables today.',{chard:3,squash:3}],
 ['snack-basket',0,'Class snack basket','A little fruit and bread would make our class snack extra special.',{strawberry:3,bread:1}],
 ['orchard-lesson',0,'Orchard lesson','The children are curious about how fruit grows on trees.',{peach:3}],
 ['school-break',5,'School break','Could you bring a few snacks for our outdoor break?',{eggs:2,strawberry:4}],
 ['craft-materials',5,'Craft materials','We’re practicing simple weaving with wool yarn.',{yarn:2}],
 ['fruit-tasting',5,'Fruit tasting','I’d like the class to compare sweet and tart fruit.',{apple:3,lemon:3}],
 ['class-picnic',15,'Class picnic','The children have earned a picnic lunch.',{bread:2,pineapple:3,strawberry:3}],
 ['smoothie-class',15,'Smoothie class','We’re exploring different fruit flavors in the classroom.',{'dragonfruit-smoothie':2}],
 ['almond-lesson',15,'Almond lesson','We’re learning the difference between fruit and nuts.',{almond:3,mango:2}],
 ['school-garden',30,'School garden','A basket of fruits and vegetables will help with our garden lesson.',{dragonfruit:4,chard:6,squash:4}],
 ['fiber-samples',15,'Fiber samples','The class would love to compare the soft fibers.',{mohair:2,'alpaca-fleece':2}],
 ['textile-lesson',30,'Textile lesson','Our craft class is ready for a new weaving project.',{yarn:3,scarf:1}],
 ['school-celebration',60,'School celebration','Let’s celebrate our class projects with a lovely snack table.',{bread:3,strawberry:6,dragonfruit:3}],
 ['orchard-snacks',60,'Orchard snacks','Your orchard goods would make a wonderful classroom tasting.',{'almond-pastries':1,'peach-preserves':2,lemonade:1}],
 ],
 felix:[
 ['produce-counter',0,'Produce counter','I’m refreshing the produce counter. A few vegetables would be splendid.',{wheat:4,squash:3}],
 ['fruit-display',0,'Fruit display','I’d love some colorful fruit for the shop window.',{strawberry:3,dragonfruit:2}],
 ['shelf-staples',0,'Shelf staples','Fresh bread and eggs are always popular in my store.',{bread:1,eggs:2}],
 ['orchard-display',0,'Orchard display','Your orchard produce would look lovely at the front of the shop.',{apple:3,peach:3}],
 ['market-stock',5,'Market stock','I’m restocking the pantry shelf this morning.',{wheat:6,chard:4}],
 ['dairy-display',5,'Dairy display','Can you supply a little fresh cheese for the store?',{cheese:2}],
 ['preserve-shelf',5,'Preserve shelf','I have a spot reserved for your peach preserves.',{'peach-preserves':2}],
 ['produce-crate',15,'Produce crate','I’d like a varied crate of fresh produce for my regular customers.',{pineapple:4,dragonfruit:3,squash:4}],
 ['wool-shelf',15,'Wool shelf','Local yarn is selling well. Could you replenish the shelf?',{yarn:3}],
 ['orchard-crate',15,'Orchard crate','I’d like a crate of fruit from your orchard.',{cherry:4,lemon:3}],
 ['weekly-stock',30,'Weekly stock','You can help me keep the whole produce counter stocked.',{wheat:8,strawberry:6,chard:4}],
 ['handmade-hats',15,'Handmade hats','My customers have been asking for your knitted hats.',{'knitted-hat':2}],
 ['mohair-shelf',15,'Mohair shelf','There is a place for your soft mohair yarn and sweaters.',{'mohair-yarn':1,'mohair-sweater':1}],
 ['alpaca-home',15,'Alpaca home goods','A soft woven blanket would make a lovely display.',{'alpaca-blanket':1,'alpaca-yarn':1}],
 ['craft-display',30,'Craft display','I have customers asking for your knitted scarves.',{scarf:2,yarn:2}],
 ['farm-supplier',60,'Farm supplier','Your farm has become a regular part of my store. Let’s restock the staples.',{bread:3,eggs:6,dragonfruit:4}],
 ['specialty-shelf',60,'Specialty shelf','I’d love a display of your specialty orchard goods.',{'almond-pastries':2,'peach-preserves':2,'cherry-pie':1}],
 ]
};
const specialCatalog={
 juliette:[
 ['crumble-menu',5,'Orchard crumble menu','Our guests loved the crumble.',{'orchard-crumble':2}],
 ['tart-counter',5,'Peach tart counter','Let’s fill the dessert counter.',{'peach-tart':2}],
 ['dessert-selection',5,'Dessert selection','A little of each specialty would be wonderful.',{'orchard-crumble':1,'peach-tart':1}]],
 andy:[
 ['picnic-baskets',5,'Picnic baskets','The volunteers want another picnic.',{apple:4,strawberry:4}],
 ['picnic-table',5,'Picnic table','Could we set out bread and cheese?',{bread:2,cheese:2}],
 ['picnic-drinks',5,'Picnic refreshments','Let’s bring some cold lemonade.',{lemonade:3,eggs:3}]],
 keiko:[
 ['passion-lesson',5,'Passion fruit lesson','The class would love more fruit.',{passionfruit:4}],
 ['passion-tasting',5,'Tropical tasting','Let’s share our new smoothie.',{'passionfruit-smoothie':2}],
 ['passion-basket',5,'Discovery basket','A colorful basket for the class!',{passionfruit:3,dragonfruit:2,strawberry:3}]],
 felix:[
 ['partnership-shelf',5,'Partnership shelf','Our specialty shelf needs replenishing.',{'peach-preserves':2,cheese:2}],
 ['partnership-bakery',5,'Partnership bakery','Fresh baked goods for regular customers.',{bread:2,'almond-pastries':1}],
 ['partnership-textiles',5,'Partnership textiles','Our customers love your textiles.',{scarf:1,yarn:2}]]
};
export const REQUESTS=Object.fromEntries(NEIGHBOR_IDS.map(id=>[id,Object.fromEntries([...catalog[id],...specialCatalog[id]].map(([key,at,title,line,needs])=>[key,{id:key,at,title,line,needs,...(specialCatalog[id].some(row=>row[0]===key)?{adventure:id}:{})}]))]));
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const rec=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const int=(n,min=0,max=1e9)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
export const requestEligible=(s,def,count)=>!!def&&count>=def.at&&(!def.adventure||completedAdventure(s,def.adventure))&&Object.keys(def.needs).every(k=>canSupply(s,k));
export function currentRequest(s,id){return REQUESTS[id]?.[s.neighbors[id]?.offer];}
export function requestReady(s,id){const n=s.neighbors[id],d=currentRequest(s,id);return !!d&&!n.delivered&&Object.entries(d.needs).every(([k,q])=>s.inventory[k]>=q);}
export function requestReward(def,items){const value=Object.entries(def.needs).reduce((n,[k,q])=>n+items[k].price*q,0);return value+Math.ceil(value*.15)+3;}
const giftItems={juliette:'eggs',andy:'wheat',keiko:'strawberry',felix:'chard'};
export function milestoneGift(id,count){const index=RELATIONSHIPS.findIndex(r=>r.at===count);return index>0?{id:giftItems[id],quantity:index+1}:null;}
export const thanks={
 juliette:'Thank you! I’ll put these to good use in the kitchen.',
 andy:'Much appreciated. You always come through for the neighbors.',
 keiko:'Thank you! The children will be delighted.',
 felix:'Wonderful! My customers will be pleased.'
};
export function nextOffer(s,id,n){
 const options=Object.values(REQUESTS[id]).filter(d=>requestEligible(s,d,n.completed)&&d.id!==n.offer).sort((a,b)=>(n.seen[a.id]||0)-(n.seen[b.id]||0)||b.at-a.at);
 const d=options[0];if(!d)throw new Error('No eligible neighbor request.');
 n.offer=d.id;n.serial++;n.delivered=false;n.seen[d.id]=(n.seen[d.id]||0)+1;
}
export function freshNeighbors(s){
 return Object.fromEntries(NEIGHBOR_IDS.map(id=>{
  const n={completed:0,serial:0,offer:null,delivered:false,seen:{}};nextOffer(s,id,n);return [id,n];
 }));
}
export function validateNeighbors(s){
 const all=s.neighbors;
 if(!rec(all)||Object.keys(all).length!==NEIGHBOR_IDS.length)throw new Error('Invalid neighbor progress.');
 return Object.fromEntries(NEIGHBOR_IDS.map(id=>{
  const n=all[id],defs=REQUESTS[id];
  if(!own(all,id)||!rec(n)||!int(n.serial,1)||!int(n.completed,0,n.serial-(n.delivered?0:1))||typeof n.delivered!=='boolean'||!own(defs,n.offer)||!rec(n.seen)||Object.keys(n.seen).some(k=>!own(defs,k)||!int(n.seen[k],1,n.serial)||!requestEligible(s,defs[k],n.completed))||n.seen[n.offer]===undefined||Object.values(n.seen).reduce((a,b)=>a+b,0)!==n.serial)throw new Error('Invalid neighbor request.');
  return [id,{completed:n.completed,serial:n.serial,offer:n.offer,delivered:n.delivered,seen:{...n.seen}}];
 }));
}
