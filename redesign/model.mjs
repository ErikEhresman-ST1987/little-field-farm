export const KEY='little-field-farm-redesign';
export const VERSION=1;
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
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const record=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const int=(n,min=0,max=1e9)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const stamp=n=>int(n,1,8640000000000000);
const counts=(keys,o,max=()=>1e9)=>record(o)&&Object.keys(o).length===keys.length&&keys.every(k=>own(o,k)&&int(o[k],0,max(k)));
export const total=()=>Object.values(EVENT.needs).reduce((a,b)=>a+b,0);
export const contributed=s=>Object.values(s.event.given).reduce((a,b)=>a+b,0);
export function fresh(now=Date.now()){
 const inventory=Object.fromEntries(ids.map(id=>[id,0]));
 const planted=(id)=>({crop:id,plantedAt:Math.max(1,now-CROPS[id].seconds*1000)});
 return {version:VERSION,coins:35,inventory,beds:[planted('wheat'),planted('strawberry'),null,null,null,null],
 event:{id:EVENT.id,start:now,end:now+EVENT.days*86400000,given:Object.fromEntries(Object.keys(EVENT.needs).map(id=>[id,0])),mid:false,complete:false},
 visits:[],harvested:0,sold:0};
}
export function validate(s){
 const e=s?.event, fail=()=>{throw new Error('This is not a valid Little Field Farm redesign save.');};
 if(!record(s)||s.version!==VERSION||!int(s.coins)||!int(s.harvested)||!int(s.sold)||!counts(ids,s.inventory)||!Array.isArray(s.beds)||s.beds.length!==6||
 !s.beds.every(b=>b===null||(record(b)&&own(CROPS,b.crop)&&stamp(b.plantedAt)))||
 !Array.isArray(s.visits)||s.visits.some(id=>!own(RESIDENTS,id))||new Set(s.visits).size!==s.visits.length||
 !record(e)||e.id!==EVENT.id||!stamp(e.start)||!stamp(e.end)||e.end-e.start!==EVENT.days*86400000||
 !counts(Object.keys(EVENT.needs),e.given,id=>EVENT.needs[id])||
 typeof e.mid!=='boolean'||typeof e.complete!=='boolean'||e.mid!==(contributed(s)>=EVENT.middle)||e.complete!==(contributed(s)===total()))fail();
 // Canonical projection rejects incidental properties from imported data.
 return {version:VERSION,coins:s.coins,inventory:Object.fromEntries(ids.map(id=>[id,s.inventory[id]])),beds:s.beds.map(b=>b?{crop:b.crop,plantedAt:b.plantedAt}:null),
 event:{id:e.id,start:e.start,end:e.end,given:{...e.given},mid:e.mid,complete:e.complete},visits:[...s.visits],harvested:s.harvested,sold:s.sold};
}
export function phase(b,now=Date.now()){
 if(!b)return {stage:0,left:0};
 const duration=CROPS[b.crop].seconds*1000, age=Math.max(0,now-b.plantedAt);
 return {stage:age>=duration?3:age>=duration/2?2:1,left:Math.max(0,Math.ceil((duration-age)/1000))};
}
export const eventStatus=(s,now=Date.now())=>s.event.complete?'complete':now>=s.event.end?'ended':'open';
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
  if(!own(CROPS,id)||!int(action.quantity,1)||s.inventory[id]<action.quantity)return reject('Not enough produce in the barn.');
  const q=action.quantity,c=CROPS[id];
  if(type==='sell'){s.inventory[id]-=q;s.coins+=q*c.price;s.sold+=q;return success('Sold '+q+' '+c.name.toLowerCase()+' for '+q*c.price+' coins.');}
  if(eventStatus(s,now)!=='open'||!own(EVENT.needs,id)||q>EVENT.needs[id]-s.event.given[id])return reject('That contribution is no longer needed.');
  s.inventory[id]-=q;s.event.given[id]+=q;
  let reward=q*c.price,extra='';
  if(!s.event.mid&&contributed(s)>=EVENT.middle){s.event.mid=true;reward+=EVENT.midReward;extra=' Halfway bonus earned!';}
  if(!s.event.complete&&contributed(s)===total()){s.event.complete=true;reward+=EVENT.fullReward;extra+=' Welcome Harvest completed!';}
  s.coins+=reward;
  return success('Contributed '+q+' '+c.name.toLowerCase()+' · +'+reward+' coins.'+extra);
 }
 if(type==='visit'){
  if(!own(RESIDENTS,id))return reject('That neighbor is unavailable.');
  if(s.visits.includes(id))return {ok:true,message:'',state:before};
  s.visits.push(id);return success('');
 }
 return reject('Unknown farm action.');
}
export function backup(s,now=Date.now()){return {app:'little-field-farm-redesign',format:1,createdAt:new Date(now).toISOString(),data:validate(s)};}
export function restore(o){if(!record(o)||o.app!=='little-field-farm-redesign'||o.format!==1)throw new Error('Choose a redesign farm backup.');return validate(o.data);}
export function openStore(storage,now=Date.now()){
 let state=null,error='';
 try{const raw=storage.getItem(KEY);if(raw===null){state=fresh(now);storage.setItem(KEY,JSON.stringify(state));}else state=validate(JSON.parse(raw));}
 catch(e){error='Unable to load or save your farm. Restore a backup or explicitly start a new farm.';state=null;}
 return {state,error,save(next){const checked=validate(next);storage.setItem(KEY,JSON.stringify(checked));return checked;}};
}
