import {itemUnlocked,completedAdventure} from './opportunities.mjs';
import {TREES} from './orchard.mjs';
// R02c authored event catalog and bounded rotation. No gameplay clock or storage of its own.
import {ANIMALS,FACILITIES,RECIPES,BREAKFAST} from './production.mjs';
const DAY=86400000;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const int=(v,min=0,max=1e9)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const rec=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const stamp=v=>int(v,1,8640000000000000);
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
export const LEVELS=['Community','Regional','Major festival'];
export const WELCOME={id:'welcome-harvest',name:'Welcome Harvest',days:4,needs:{wheat:6,strawberry:4,pineapple:2},middle:6,midReward:18,fullReward:40};
// Five authored combinations per type; each adds a different planning choice.
// Requirements use actual item IDs, and eligibility follows the complete recipe chain.
const catalog=[
 ['harvest','Harvest Celebration',0,'juliette','Let’s put the colors of the harvest on our community table.',[
  WELCOME.needs,{chard:6,squash:4,strawberry:3},{wheat:6,dragonfruit:2,squash:3},{pineapple:4,strawberry:6,chard:3},{dragonfruit:4,pineapple:2,wheat:3}]],
 ['market','Farmers’ Market Day',0,'felix','The village market needs a colorful selection of fresh produce.',[
  {wheat:6,chard:6,squash:3},{strawberry:6,pineapple:4,dragonfruit:2},{squash:6,dragonfruit:4,chard:3},{wheat:9,strawberry:3,pineapple:2},{chard:3,pineapple:6,squash:6}]],
 ['picnic','School Picnic',0,'keiko','The children are planning a picnic. Could you help fill their baskets?',[
  {strawberry:6,eggs:4,pineapple:2},{bread:2,strawberry:3,eggs:2},{dragonfruit:4,squash:3,eggs:4},{bread:3,pineapple:4,chard:3},{strawberry:6,dragonfruit:2,bread:2}]],
 ['pantry','Neighborhood Pantry',0,'andy','We’re collecting useful farm staples for our neighbors.',[
  {wheat:9,eggs:4,chard:3},{squash:6,eggs:6,strawberry:3},{bread:2,wheat:6,squash:3},{chard:9,eggs:4,pineapple:2},{bread:3,eggs:2,dragonfruit:2}]],
 ['bake','Village Bake Sale',1,'juliette','The bakery stalls need something fresh from your ovens.',[
  {bread:4,eggs:4,strawberry:6},{pie:2,bread:2,strawberry:3},{fritters:2,bread:2,squash:4},{pie:1,fritters:1,bread:3},{bread:3,eggs:6,wheat:6}]],
 ['breakfast','Community Breakfast',1,'juliette','We’re preparing breakfast for our neighbors. Can you help set the table?',[
  BREAKFAST.needs,{eggs:6,bread:3,milk:4},{bread:2,cheese:2,eggs:4},{'strawberry-smoothie':2,bread:2,strawberry:3},{'dragonfruit-smoothie':2,eggs:4,pineapple:4}]],
 ['smoothie','Summer Smoothie Festival',1,'juliette','Let’s make a refreshing selection of fruit drinks for the festival.',[
  {'strawberry-smoothie':3,pineapple:4},{'dragonfruit-smoothie':3,strawberry:6},{'strawberry-smoothie':2,'dragonfruit-smoothie':2},{'dragonfruit-smoothie':2,milk:4,dragonfruit:4},{'strawberry-smoothie':2,bread:2,pineapple:2}]],
 ['cheese','Cheese Festival',1,'felix','Our market stall could use locally made cheese and good things to serve with it.',[
  {cheese:3,milk:4,wheat:6},{cheese:2,bread:3,eggs:4},{cheese:2,fritters:2,squash:4},{cheese:3,strawberry:6,chard:3},{cheese:2,pie:2,milk:2}]],
 ['craft','Country Craft Fair',1,'felix','The makers are setting up their stalls. Bring some wool or finished textiles.',[
  {wool:6,yarn:3},{scarf:2,wool:4},{yarn:4,bread:2},{scarf:1,yarn:3,dragonfruit:2},{scarf:2,eggs:4,wool:2},{'knitted-hat':2,yarn:2},{mohair:4,'mohair-yarn':2},{'mohair-sweater':1,'knitted-hat':2},{'alpaca-fleece':4,'alpaca-yarn':2},{'alpaca-blanket':1,'mohair-sweater':1}]],
 ['county','County Farm Fair',2,'andy','Let’s show visitors what our working farms can produce.',[
  {bread:3,cheese:2,yarn:3},{pie:2,scarf:1,eggs:4},{'dragonfruit-smoothie':3,scarf:1,bread:2},{fritters:2,yarn:3,strawberry:6},{cheese:2,scarf:2,pineapple:4}]],
 ['supper','Community Supper',2,'juliette','The whole village is sharing supper. We’ll need a selection of prepared dishes.',[
  {bread:4,cheese:3,fritters:2},{pie:3,'strawberry-smoothie':2,bread:2},{fritters:3,eggs:6,'dragonfruit-smoothie':2},{cheese:3,pie:2,squash:6},{bread:3,'strawberry-smoothie':3,cheese:2}]],
 ['gala','Harvest Jubilee',2,'keiko','The village celebration needs food, drinks and beautiful handmade decorations.',[
  {scarf:2,pie:2,'strawberry-smoothie':2},{yarn:4,cheese:3,bread:3},{scarf:2,fritters:2,dragonfruit:4},{yarn:3,'dragonfruit-smoothie':3,pie:2},{scarf:1,cheese:3,'strawberry-smoothie':3,eggs:4}]],
 ['orchard-open','Orchard Open House',0,'felix','The neighbors would love to sample the orchard harvest.',[
  {apple:6,wheat:3},{peach:6,strawberry:3},{lemon:6,chard:3},{cherry:6,almond:4},{mango:4,apple:3}]],
 ['orchard-festival','Orchard Fruit Festival',1,'juliette','Let’s prepare fresh orchard treats for our village festival.',[
  {'apple-pie':2,apple:3,bread:2},{'peach-preserves':2,peach:3,lemonade:2},{lemonade:3,'mango-smoothie':2},{'cherry-pie':2,cherry:3,bread:2},{'almond-pastries':2,almond:4,'mango-smoothie':1}]],
 ['community-picnic','Community Picnic',0,'andy','The neighbors are looking forward to another picnic.',[
  {strawberry:8,apple:4,eggs:4},{bread:4,cheese:3},{lemonade:4,apple:6},{bread:3,strawberry:6,eggs:4},{cheese:3,lemonade:3,bread:2}]]
];
export const TYPES=Object.freeze(catalog.map(([type,name,tier,host,line])=>Object.freeze({type,name,tier,host,line})));
export const EVENTS=Object.freeze(Object.fromEntries(catalog.flatMap(([type,name,tier,host,line,variants])=>variants.map((needs,index)=>{
 const legacy=type==='harvest'&&index===0?WELCOME:type==='breakfast'&&index===0?BREAKFAST:null;
 const id=legacy?.id||type+'-'+(index+1);
 const def={id,type,name:legacy?.name||name,tier,host,line,days:legacy?.days||(tier===0?3:4),needs:Object.freeze({...needs}),
  middle:legacy?.middle??Math.ceil(sum(needs)/2),midReward:legacy?.midReward??[18,30,45][tier],fullReward:legacy?.fullReward??[40,65,90][tier]};
 return [id,Object.freeze(def)];
}))));
export const total=id=>sum(EVENTS[id].needs);
export const contributed=e=>e?sum(e.given):0;
export const status=(e,now)=>!e?'available':e.complete?'complete':now>=e.end?'ended':'open';
export const makeEvent=(offer,now)=>({id:offer.id,serial:offer.serial,start:now,end:now+EVENTS[offer.id].days*DAY,given:Object.fromEntries(Object.keys(EVENTS[offer.id].needs).map(id=>[id,0])),mid:false,complete:false});
const producer=Object.fromEntries(Object.entries(ANIMALS).map(([id,d])=>[d.goods,id]));
export function canSupply(s,id,chain=[]){
 if(chain.includes(id)||!itemUnlocked(s,id))return false;
 if(own(TREES,id))return !!s.orchard?.owned&&!!s.orchard.trees[id];
 if(own(producer,id)){const a=producer[id];return s.animals[a]?.level>0&&canSupply(s,ANIMALS[a].feed,[...chain,id]);}
 if(own(RECIPES,id)){const r=RECIPES[id];return s.facilities[r.facility].level>0&&Object.keys(r.needs).every(k=>canSupply(s,k,[...chain,id]));}
 return own(s.inventory,id);
}
export const eligible=(s,def)=>def.id!==WELCOME.id&&(def.type!=='community-picnic'||completedAdventure(s,'andy'))&&Object.keys(def.needs).every(id=>canSupply(s,id));
export const emptyBoard=()=>({active:[],offer:null,history:[],completed:0,expired:0,serial:0,seen:{},recent:[]});
function issue(board,id){
 const serial=++board.serial;
 board.seen[id]=(board.seen[id]||0)+1;
 board.recent=[...board.recent,EVENTS[id].type].slice(-3);
 return {id,serial};
}
export function freshBoard(){const b=emptyBoard();b.offer=issue(b,WELCOME.id);return b;}
export function migrateBoard(records){
 const b=emptyBoard();
 for(const e of records.filter(Boolean)){const offer=issue(b,e.id);b.active.push({...e,serial:offer.serial,given:{...e.given}});}
 return b;
}
export function chooseOffer(s){
 const b=s.board;
 if(b.active.length||b.offer)return false;
 let options=Object.values(EVENTS).filter(def=>eligible(s,def));
 const different=options.filter(def=>!b.recent.includes(def.type));if(different.length)options=different;
 // Least-visited event type first; least-offered eligible variation next.
 const typeCount=type=>Object.entries(b.seen).reduce((n,[id,q])=>n+(EVENTS[id].type===type?q:0),0);
 options.sort((a,d)=>typeCount(a.type)-typeCount(d.type)||(b.seen[a.id]||0)-(b.seen[d.id]||0));
 if(!options.length)throw Error('No eligible event configurations');
 b.offer=issue(b,options[0].id);return true;
}
export function reconcile(s,now){
 const b=s.board;let changed=false;
 b.active=b.active.filter(e=>{
  if(status(e,now)==='open')return true;
  if(e.complete)b.completed++;else b.expired++;
  b.history=[{...e,given:{...e.given},result:e.complete?'complete':'ended'},...b.history].slice(0,12);
  changed=true;return false;
 });
 return chooseOffer(s)||changed;
}
export function validEvent(e,def,withSerial=false){
 if(!rec(e)||!def||e.id!==def.id||!stamp(e.start)||!stamp(e.end)||e.end-e.start!==def.days*DAY||
  (withSerial&&!int(e.serial,1))||!rec(e.given)||Object.keys(e.given).length!==Object.keys(def.needs).length||
  !Object.entries(def.needs).every(([id,q])=>own(e.given,id)&&int(e.given[id],0,q)))return false;
 const n=contributed(e);
 return e.mid===(n>=def.middle)&&e.complete===(n===sum(def.needs));
}
const project=e=>({id:e.id,serial:e.serial,start:e.start,end:e.end,given:{...e.given},mid:e.mid,complete:e.complete});
export function validateBoard(b){
 if(!rec(b)||!Array.isArray(b.active)||b.active.length>2||!Array.isArray(b.history)||b.history.length>12||
  !int(b.completed)||!int(b.expired)||!int(b.serial,1)||!rec(b.seen)||
  !Object.entries(b.seen).every(([id,n])=>own(EVENTS,id)&&int(n,1))||sum(b.seen)!==b.serial||
  !Array.isArray(b.recent)||b.recent.length<1||b.recent.length>3||!b.recent.every(t=>TYPES.some(d=>d.type===t))||
  (b.offer!==null&&(!rec(b.offer)||!own(EVENTS,b.offer.id)||!int(b.offer.serial,1,b.serial)))||
  (b.offer&&b.active.length)||b.completed+b.expired>b.serial||
  !b.active.every(e=>rec(e)&&own(EVENTS,e.id)&&validEvent(e,EVENTS[e.id],true))||
  !b.history.every(e=>rec(e)&&own(EVENTS,e.id)&&validEvent(e,EVENTS[e.id],true)&&e.result===(e.complete?'complete':'ended'))||
  b.history.filter(e=>e.complete).length>b.completed||b.history.filter(e=>!e.complete).length>b.expired)throw Error('Invalid event board.');
 const live=[...b.active,...b.history,...(b.offer?[b.offer]:[])];
 if(new Set(live.map(e=>e.serial)).size!==live.length||!live.every(e=>e.serial<=b.serial&&own(b.seen,e.id))||
  b.active.length+b.completed+b.expired+(b.offer?1:0)>b.serial||
  (b.active.length===2&&!(b.active[0].id===WELCOME.id&&b.active[1].id===BREAKFAST.id)))throw Error('Invalid event instances.');
 return {active:b.active.map(project),offer:b.offer?{id:b.offer.id,serial:b.offer.serial}:null,history:b.history.map(e=>({...project(e),result:e.result})),
  completed:b.completed,expired:b.expired,serial:b.serial,seen:{...b.seen},recent:[...b.recent]};
}
export const currentEvent=(s,serial)=>s.board.active.find(e=>e.serial===serial)||s.board.active[0]||s.board.offer;
export const eventStatus=(s,now,serial)=>s.board.active.length?status(currentEvent(s,serial),now):s.board.offer?'available':'none';
export const eventsWon=s=>s.board.completed+s.board.active.filter(e=>e.complete).length;
