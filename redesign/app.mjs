import {FIBER_PASTURE_COST,FIBER_ANIMALS} from './fiber.mjs';
import {FESTIVAL_PREP,EXHIBITS} from './festival.mjs';
import {ADVENTURES,itemUnlocked,opportunityCandidate,hasGoods,currentContract,contractReward,completedAdventure,adventureHost,fiberDiscoveryStatus} from './opportunities.mjs';
import {NEIGHBOR_IDS,currentRequest,requestReady,requestReward,relationship,nextRelationship,milestoneGift,thanks} from './neighbors.mjs';
import {ORCHARD_COST,TREES,TREE_IDS,ORCHARD_RECIPES,treePhase,treeYield,TREE_LIFESPAN,RENEWAL_NOTICE,replacementCost,harvestsRemaining} from './orchard.mjs';
import {orchardTreeArt} from './orchard-art.mjs';
import {KEY,CROPS,ITEMS,itemIds,EVENTS,currentEvent,RESIDENTS,eventsWon,ids,openStore,transition,phase,eventStatus,contributed,total,backup,restore,fresh,cropYield,GARDEN_UPGRADE_COST} from './model.mjs';
import {landscape,SCENES,plotArt,itemArt,portrait,festivalArt} from './art.mjs';
import {ZONES,canTravel,zoneLandscape} from './zones.mjs';
import {ANIMALS,FACILITIES,RECIPES,jobPhase,animalYield,recipeSeconds,batchCapacity,SLOT_COSTS,workshopStatus} from './production.mjs';
import {LEVELS,canSupply} from './events.mjs';
const $=id=>document.getElementById(id);
const byArea={crops:'Kitchen garden',stand:'Farm stand',barn:'Storage barn',arrival:'Arrival & neighbors',festival:'Harvest Festival',event:'Event board',house:'Farmhouse','orchard-land':'Orchard land','fiber-land':'Fiber Pasture',...Object.fromEntries(Object.entries(TREES).map(([id,d])=>[id,d.tree])),...Object.fromEntries(Object.entries({...ANIMALS,...FACILITIES}).map(([id,d])=>[id,d.name]))};
let store,state,area=null,selected=0,person='juliette',lastEvent='',timer=null;
let layout=null,returnTarget=null,zone='home',sceneSignature='',legacyChoice=null;
const zoneNames={home:'Home Farm',pasture:'Livestock farm',workshops:'Production yard',orchard:'Orchard','fiber-pasture':'Fiber Pasture'};
const portraitQuery=matchMedia('(orientation: portrait)');
const dialog=$('context');
const time=()=>Date.now();
const text=(id,value)=>{$(id).textContent=value;};
const tell=(message,error=false)=>{
 const active=dialog.open?'panel-feedback':'feedback',other=dialog.open?'feedback':'panel-feedback';
 text(active,message);text(other,'');$(active).classList.toggle('error',error);
};
const when=seconds=>seconds>=60?Math.floor(seconds/60)+'m '+seconds%60+'s':seconds+'s';
const eventTime=()=>{const hours=Math.ceil(Math.max(0,currentEvent(state,legacyChoice).end-time())/3600000);return hours>24?Math.floor(hours/24)+'d '+hours%24+'h':hours+'h';};
const button=(label,action,attrs='',cls='primary',disabled=false)=>`<button class="${cls}" data-action="${action}" ${attrs}${disabled?' disabled':''}>${label}</button>`;
function save(next){
 try{state=store.save(next);text('save-status','Saved on this device');$('save-status').classList.remove('error');return true;}
 catch(e){text('save-status','Save failed · retry');$('save-status').classList.add('error');tell('Could not save. Your last saved farm is unchanged; try again or export a backup.',true);return false;}
}
function act(action){
 if(!state)return false;
 try{
  const result=transition(state,action,time());
  if(!result.ok){tell(result.message,true);return false;}
  if(result.state!==state&&!save(result.state))return false;
  if(['plant','harvest','plant-tree','harvest-tree','replace-tree'].includes(action.type))closePanel();
  tell(result.message);syncOpportunities();render();return true;
 }catch(e){tell('Unable to complete this action. Your saved farm is unchanged.',true);console.error(e);return false;}
}
function areaTo(next,trigger){
 if(!state||!byArea[next])return;
 if(next==='event'){syncEvents();legacyChoice=null;}area=next;returnTarget=trigger?.dataset.area?{area:trigger.dataset.area}:trigger?.dataset.destination?{destination:trigger.dataset.destination}:{bed:selected};
 tell('');renderPanel();updatePlots();
 if(!dialog.open){
  dialog.showModal();
  $('panel-body').scrollTop=0;updatePlots();
 }
 tell('');
}
function focusFarm(){
 if(!returnTarget)return;
 const target=returnTarget.area?document.querySelector('.hotspot[data-area="'+returnTarget.area+'"]'):returnTarget.destination?document.querySelector('.hotspot[data-destination="'+returnTarget.destination+'"]'):document.querySelector('.plot[data-index="'+returnTarget.bed+'"]');
 target?.focus({preventScroll:true});returnTarget=null;
}
function syncOpportunities(){
 if(!state||!opportunityCandidate(state,time(),canSupply))return false;
 const result=transition(state,{type:'advance-opportunities'},time());
 return result.ok&&result.state!==state&&save(result.state);
}
function syncEvents(){
 if(!state)return;
 const result=transition(state,{type:'advance-events'},time());
 if(result.ok&&result.state!==state)save(result.state);
}
function closePanel(){
 if(area==='event'&&state)syncEvents();
 area=null;
 if(dialog.open)dialog.close();
 text('panel-feedback','');updatePlots();updateMap();focusFarm();
}
dialog.addEventListener('cancel',event=>{event.preventDefault();closePanel();});
dialog.addEventListener('click',event=>{if(event.target===dialog)closePanel();});
function pick(index,trigger){
 selected=index;areaTo('crops',trigger);
}
function rectStyle(p,sc){return 'left:'+p.x/sc.w*100+'%;top:'+p.y/sc.h*100+'%;width:'+p.w/sc.w*100+'%;height:'+p.h/sc.h*100+'%';}
// G06: cosmetic randomness only; no save state or new interval.
function startSquirrel(previous=null){
 const routes=[...$('landscape').querySelectorAll('[data-squirrel-route]')];
 if(!routes.length)return;
 const choices=routes.filter(el=>el!==previous);
 const next=choices[Math.floor(Math.random()*choices.length)]||routes[0];
 next.style.setProperty('--g06-wait',(previous?20+Math.random()*40:3+Math.random()*5)+'s');
 next.classList.add('g06-active');
}
$('landscape').addEventListener('animationend',e=>{
 if(e.animationName!=='g06-visit'||!e.target.matches('[data-squirrel-route]'))return;
 e.target.classList.remove('g06-active');startSquirrel(e.target);
});
function initScene(){
 const next=portraitQuery.matches?'portrait':'wide';
 const sig=zone+':'+next+':'+((zone==='pasture'||zone==='fiber-pasture')&&state?Object.values(state.animals).map(a=>!!a.level).join(''):'');
 if(sig===sceneSignature)return;
 sceneSignature=sig;layout=next;
 const sc=zone==='home'?SCENES[layout]:ZONES[zone][layout];
 $('farm').dataset.layout=layout;$('farm').dataset.zone=zone;$('farm').setAttribute('aria-label',zoneNames[zone]+' map');
 $('zone-name').textContent=zoneNames[zone];
 $('landscape').innerHTML=zone==='home'?landscape(layout):zoneLandscape(zone,layout,Object.fromEntries(Object.entries(state?.animals||{}).map(([id,a])=>[id,a.level>0])));
 startSquirrel();
 $('plots').innerHTML=sc.plots.map((p,i)=>`<button class="plot" data-action="bed" data-index="${i}" style="${rectStyle(p,sc)}"><span class="plot-label"></span></button>`).join('');
 $('map-actions').innerHTML=sc.hotspots.map(p=>{const route=canTravel(zone,p.id);return `<button class="hotspot" ${route?'data-route="true" data-destination="'+p.id+'"':'data-area="'+p.id+'" aria-haspopup="dialog"'} aria-label="${p.label}" style="${rectStyle(p,sc)}"><span><span class="hot-name">${p.label}</span><span class="map-status" hidden></span></span></button>`;}).join('');
 updatePlots();updateMap();
}
function travel(to){
 if(!state||!canTravel(zone,to))return;
 if(to==='fiber-pasture'&&!state.fiberPasture){areaTo('fiber-land',document.querySelector('[data-destination="fiber-pasture"]'));return;}
 if(to==='orchard'&&!state.orchard.owned){areaTo('orchard-land',document.querySelector('[data-destination="orchard"]'));return;}
 const previous=zone;closePanel();zone=to;initScene();tell('');window.scrollTo(0,0);
 const back=document.querySelector('[data-destination="'+previous+'"]');
 back?.focus({preventScroll:true});
}
function updateMap(){
 if(!state)return;
 const fiberGate=document.querySelector('.hotspot[data-destination="fiber-pasture"]');if(fiberGate){const label=state.fiberPasture?'':completedAdventure(state,'fiber')?'Buy · '+FIBER_PASTURE_COST:'Ask Felix';const status=fiberGate.querySelector('.map-status');status.textContent=label;status.hidden=!label;fiberGate.setAttribute('aria-label','Fiber Pasture'+(label?', '+label:''));}
 const gate=document.querySelector('.hotspot[data-destination="orchard"]');if(gate){const label=state.orchard.owned?'':'Buy land · '+ORCHARD_COST;const status=gate.querySelector('.map-status');status.textContent=label;status.hidden=!label;gate.setAttribute('aria-label','Orchard'+(label?', '+label:''));}
 document.querySelectorAll('.hotspot[data-area]').forEach(el=>{
  const id=el.dataset.area,a=state.animals[id]||state.facilities[id],status=el.querySelector('.map-status');
  let label='';
  if(TREES[id]){const tree=state.orchard.trees[id],p=treePhase(tree,id,time()),left=tree?harvestsRemaining(tree):0;
   label=p.stage==='empty'?'Plant · '+TREES[id].cost:p.stage==='retired'?'Renew · '+replacementCost(id):(p.stage==='ready'?'Harvest':when(p.left))+' · '+left+' left';
   el.dataset.ready=String(p.stage==='ready');el.dataset.locked=String(p.stage==='empty');el.dataset.renewal=String(!!tree&&left<=RENEWAL_NOTICE);
   const artStage=p.stage==='retired'?'regrowing':p.stage;
   if(el.dataset.art!==artStage){el.querySelector('svg')?.remove();el.insertAdjacentHTML('afterbegin',orchardTreeArt(id,artStage));el.dataset.art=artStage;}}
  if(FACILITIES[id]){
   const now=time(),w=workshopStatus(a,now),p=jobPhase(w.pending[0],now);
   const art=$('landscape').querySelector(`[data-art="workshop-${id}"]`);
   if(art){const working=String(a.level>0&&w.pending.length>0);if(art.dataset.working!==working)art.dataset.working=working;}
   label=!a.level?'Unlock':w.ready?'Collect '+w.ready:p.stage==='working'?when(p.left)+' · '+w.pending.length+'/'+a.slots:'Make goods';
   el.dataset.ready=String(w.ready>0);el.dataset.locked=String(!a.level);
  }else if(a){const p=jobPhase(a.job,time());label=!a.level?'Unlock':p.stage==='ready'?'Collect':p.stage==='working'?when(p.left):id in ANIMALS?'Feed':'Make goods';
   el.dataset.ready=String(p.stage==='ready');el.dataset.locked=String(!a.level);}
  else if(id==='event'&&eventStatus(state,time())!=='open')label='New event';
  else if(id==='arrival'){const ready=NEIGHBOR_IDS.filter(k=>requestReady(state,k)).length,open=NEIGHBOR_IDS.filter(k=>!state.neighbors[k].delivered).length;label=state.festival.active?'Harvest Festival':state.opportunities.active?'Special opportunity':ready?ready+' ready':open?open+' requests':'Visit';el.dataset.ready=String(ready>0||!!state.opportunities.active||state.festival.active);}
  status.textContent=label;status.hidden=!label;
  const title=byArea[id]||el.querySelector('.hot-name').textContent;el.setAttribute('aria-label',title+(label?', '+label:''));
 });
}
if(portraitQuery.addEventListener)portraitQuery.addEventListener('change',initScene);
else portraitQuery.addListener(initScene);
function updatePlots(){
 if(!state)return;
 let ready=0;
 document.querySelectorAll('.plot').forEach((el,i)=>{
  const b=state.beds[i],p=phase(b,time());if(p.stage===3)ready++;
  const key=(b?.crop||'empty')+':'+p.stage;
  if(el.dataset.art!==key){el.querySelector('svg')?.remove();el.insertAdjacentHTML('afterbegin',plotArt(b?.crop,p.stage));el.dataset.art=key;}
  el.dataset.stage=p.stage;
  el.classList.toggle('selected',dialog.open&&area==='crops'&&i===selected);
  const label=!b?'Plant':p.stage===3?'Harvest':when(p.left);
  el.querySelector('.plot-label').textContent=label;
  el.setAttribute('aria-label','Bed '+(i+1)+': '+(b?CROPS[b.crop].name+', '+(p.stage===3?'ready to harvest':label):'empty, plant'));
 });
 text('ready-count',ready?ready+' ready to harvest':'');
}
function cropPanel(){
 const b=state.beds[selected],p=phase(b,time());
 let controls;
 if(!b)controls=`<div class="status-strip"><strong>Plant bed ${selected+1}</strong><span>Choose a seed</span></div><div class="seed-grid">${ids.filter(id=>itemUnlocked(state,id,true)).map(id=>{const c=CROPS[id];return `<button class="seed" data-action="plant" data-id="${id}" ${state.coins<c.cost?'disabled':''}>${itemArt(id)}<span><strong>${c.name}</strong><span class="sub">${c.cost} coins · ${when(c.seconds)} · yields ${cropYield(state,id)}</span><span class="sub">${c.usage}</span></span></button>`;}).join('')}</div>`;
 else controls=`<div class="status-strip"><div><strong>${CROPS[b.crop].name} · Bed ${selected+1}</strong><span class="sub" id="selected-time">${p.stage===3?'Ready to harvest':when(p.left)+' until harvest'}</span></div>${button('Harvest '+cropYield(state,b.crop),'harvest','', 'primary',p.stage!==3)}</div>`;
 return controls;
}
function stockRows(selling){
 const groups=[['Crops',ids.filter(id=>itemUnlocked(state,id,true))],['Animal goods',Object.values(ANIMALS).map(a=>a.goods).filter(id=>itemUnlocked(state,id,true))],...(state.orchard.owned?[['Orchard produce',TREE_IDS.filter(id=>state.orchard.trees[id])]]:[]),['Prepared goods',Object.keys(RECIPES).filter(id=>itemUnlocked(state,id,true)&&(!ORCHARD_RECIPES[id]||Object.keys(RECIPES[id].needs).every(k=>!TREES[k]||state.orchard.trees[k])))]];
 return groups.filter(([,keys])=>keys.length).map(([heading,keys])=>`<div class="inventory-heading">${heading}</div>`+keys.map(id=>{
  const c=ITEMS[id],q=state.inventory[id];
  return `<div class="rowline">${itemArt(id)}<div><strong>${c.name}</strong><span class="sub">${selling?q+' in barn · '+c.price+' coins each':c.usage}</span></div>${selling?`<div class="actions">${button('Sell 1','sell',`data-id="${id}" data-q="1"`,'outline',q<1)}${button('Sell all','sell',`data-id="${id}" data-q="${q}"`,'primary',q<1)}</div>`:`<strong>${q}</strong>`}</div>`;
 }).join('')).join('');
}
function standPanel(){return '<p>Sell produce and finished goods, or save them for recipes and events.</p>'+stockRows(true);}
function barnPanel(){const count=Object.values(state.inventory).reduce((a,b)=>a+b,0);return `<p>${count} items stored. All farm areas share this inventory.</p>`+stockRows(false);}
function goodsNeeded(needs){
 return Object.entries(needs).map(([id,q])=>`<div class="rowline">${itemArt(id)}<div><strong>${ITEMS[id].name}</strong><span class="sub">${state.inventory[id]} in barn</span></div><strong class="request-count" data-ready="${state.inventory[id]>=q}">${Math.min(state.inventory[id],q)}/${q}</strong></div>`).join('');
}
function adventurePanel(id){
 const o=state.opportunities,p=o.progress[id],d=ADVENTURES[id];
 let html='';
 if(o.active===id){
  const step=d.steps[p.stage],attrs=`data-id="${id}" data-adventure="${o.serial}" data-stage="${p.stage}"`,celebrate=!Object.keys(step.needs).length;
  html=`<section class="request-order adventure"><span class="sub">Special opportunity · Step ${p.stage+1} of ${d.steps.length}</span><h3>${d.title}</h3><p>${p.stage===0?d.intro:step.line}</p><strong>${step.title}</strong>${goodsNeeded(step.needs)}<p class="sub">Reward: ${d.reward} ${celebrate?'':'Goods are contributed toward the adventure, not sold.'}</p><div class="button-row">${button(celebrate?'Join the picnic':'Contribute goods','adventure-step',attrs,'primary',!hasGoods(state,step.needs))}${button('Defer for now','defer-adventure',attrs,'outline')}</div><span class="sub">No deadline. Deferring preserves progress.</span></section>`;
 }else if(p.done){html=`<div class="status-strip"><div><strong>✓ ${d.title}</strong><span class="sub">${d.ending}</span><span class="sub">${d.reward}</span></div></div>`;}
 else if(p.offers){html=`<div class="status-strip"><div><strong>${d.title} · Deferred</strong><span class="sub">Progress saved. This opportunity can return after more personal deliveries and time.</span></div></div>`;}
 return html;
}
function opportunityPanel(){
 const o=state.opportunities;let html=adventurePanel(person)+(person==='felix'?adventurePanel('fiber'):'');
 if(person==='felix'&&o.contract){
  const c=currentContract(state),attrs=`data-contract="${o.contract.serial}"`;
  html+=`<section class="request-order adventure"><span class="sub">Commercial contract · ${o.contract.completed} completed</span><div class="friendship-heading"><strong>${c.title}</strong><strong>${contractReward(c,ITEMS)} coins</strong></div>${goodsNeeded(c.needs)}<div class="button-row">${button('Deliver shipment','deliver-contract',attrs,'primary',!hasGoods(state,c.needs))}${button('Pass contract','pass-contract',attrs,'outline')}</div><span class="sub">Optional · no deadline · 25% above stand value. Separate from friendship.</span></section>`;
 }
 return html;
}
function arrivalPanel(){
 const n=state.neighbors[person],d=currentRequest(state,person),level=relationship(n.completed),next=nextRelationship(n.completed),gift=n.delivered&&milestoneGift(person,n.completed);
 const reward=requestReward(d,ITEMS),attrs=`data-id="${person}" data-request="${n.serial}"`;
 const residents=NEIGHBOR_IDS.map(id=>{const r=RESIDENTS[id],entry=state.neighbors[id],status=id==='andy'&&state.festival.active?'Harvest Festival':adventureHost(state.opportunities.active)===id?'Special opportunity':entry.delivered?'Delivered':requestReady(state,id)?'Ready to deliver':'Request available';
  return `<button class="resident" data-action="visit" data-id="${id}" aria-pressed="${person===id}">${portrait(id)}<span><strong>${r.name}</strong><span class="sub">${r.role}</span><span class="request-status" data-ready="${status==='Ready to deliver'}">${status}</span></span></button>`;
 }).join('');
 const progress=next?`<div class="progress" role="progressbar" aria-label="Relationship progression" aria-valuemin="0" aria-valuemax="${next.at-level.at}" aria-valuenow="${n.completed-level.at}"><span style="width:${(n.completed-level.at)/(next.at-level.at)*100}%"></span></div><span class="sub">${next.at-n.completed} more to ${next.name}</span>`:'<span class="sub">Your friendship is flourishing.</span>';
 const relationshipCard=`<div class="friendship"><div class="friendship-heading"><strong>${level.name}</strong><span>${n.completed} requests completed</span></div>${progress}</div>`;
 const rows=Object.entries(d.needs).map(([id,needed])=>`<div class="rowline">${itemArt(id)}<div><strong>${ITEMS[id].name}</strong><span class="sub">${state.inventory[id]} in barn</span></div><strong class="request-count" data-ready="${state.inventory[id]>=needed}">${Math.min(state.inventory[id],needed)}/${needed}${state.inventory[id]>=needed?' ✓':''}</strong></div>`).join('');
 const order=n.delivered?`<div class="status-strip"><div><strong>${d.title} · Delivered</strong><span class="sub">+${reward} coins received${gift?' · Gift: '+gift.quantity+' '+ITEMS[gift.id].name.toLowerCase():''}</span></div></div>${button('Next request','next-request',attrs)}`:
  `<div class="request-order"><div class="friendship-heading"><strong>${d.title}</strong><strong>${reward} coins</strong></div>${rows}<div class="button-row">${button('Deliver order','deliver-request',attrs,'primary',!requestReady(state,person))}${button('Pass for now','pass-request',attrs,'outline')}</div><span class="sub">No deadline. Delivery uses the listed goods from your barn.</span></div>`;
 return `<div class="neighbor-grid">${residents}</div>${state.festival.active?`<div class="status-strip festival-invite"><div><strong>Harvest Festival</strong><span class="sub">${['Andy has news','Gather supplies','The exhibition is open','Your exhibit is ready'][state.festival.stage]}</span></div>${button('Open festival','open-festival')}</div>`:''}<div class="dialogue">${portrait(person)}<div><strong>${RESIDENTS[person].name}</strong><p>${n.delivered?thanks[person]:d.line}</p></div></div>${relationshipCard}${opportunityPanel()}${person==='andy'&&!state.festival.active&&state.festival.offers&&state.festival.stage<4?'<div class="status-strip"><div><strong>Harvest Festival · Deferred</strong><span class="sub">Progress saved. Andy will invite you again after more personal deliveries and time.</span></div></div>':''}${order}`;
}
function festivalPanel(){
 const f=state.festival,attrs=`data-festival="${f.offers}" data-stage="${f.stage}"`;
 const speak=(id,line)=>`<div class="dialogue">${portrait(id)}<div><strong>${RESIDENTS[id].name}</strong><p>${line}</p></div></div>`;
 const defer=button('Defer for now','festival-defer',attrs,'outline');
 if(f.stage===4)return festivalArt(f.exhibit)+speak('andy','Your contribution made the agricultural exhibition a success.')+festivalAward()+button('Back to neighbors','festival-back','','outline');
 if(!f.active)return '<p>Your festival progress is saved. Andy will invite you again after more personal requests and time.</p>';
 const end=`<div class="button-row">${button('Back to neighbors','festival-back','','outline')}${defer}</div><p class="sub">Optional · no deadline · progress is saved.</p>`;
 if(f.stage===0)return speak('andy','The picnic went so well that we are organizing an agricultural exhibition. Would you help prepare a Harvest Festival to showcase local farming?')+
 '<p>Help stock the refreshments, then bring your own produce display to the festival. Your farm will earn an Agricultural Exhibitor ribbon.</p>'+button('Help prepare','festival-accept',attrs)+end;
 if(f.stage===1)return speak('juliette','I will arrange the refreshments while Andy sets up the exhibit tables. Can you supply these goods?')+goodsNeeded(FESTIVAL_PREP)+
 '<p class="sub">Your supplies are purchased at the usual farm stand prices.</p>'+button('Deliver supplies','festival-prepare',attrs,'primary',!hasGoods(state,FESTIVAL_PREP))+end;
 if(f.stage===2)return festivalArt()+speak('andy','Welcome to the exhibition! The neighbors have brought their best produce. Choose one crop to showcase at your own table.')+
 `<div class="festival-exhibits">${Object.entries(EXHIBITS).map(([id,d])=>`<section class="request-order"><strong>${d.title}</strong>${goodsNeeded({[id]:d.quantity})}${button('Display '+ITEMS[id].name.toLowerCase(),'festival-exhibit',attrs+' data-id="'+id+'"','primary',state.inventory[id]<d.quantity)}</section>`).join('')}</div><p class="sub">The exhibit produce is purchased at stand value. All three choices earn the same ribbon.</p>`+end;
 return festivalArt(f.exhibit)+speak({wheat:'felix',strawberry:'juliette',squash:'keiko'}[f.exhibit],EXHIBITS[f.exhibit].feedback)+speak('andy','Thank you for sharing your farm’s work. We would like to recognize you as an Agricultural Exhibitor!')+button('Accept exhibitor ribbon','festival-finish',attrs)+end;
}
function festivalAward(){
 return `<div class="status-strip festival-award"><svg viewBox="0 0 44 54" aria-hidden="true"><path d="M13 29 7 51l14-6 5 6 5-22" fill="#447e99"/><circle cx="22" cy="20" r="17" fill="#e8bd63" stroke="#a47732" stroke-width="2"/><circle cx="22" cy="20" r="12" fill="#f4dc9b"/><path d="M22 10v20m0-15-5-4m5 9-6-4m6 8 6-5m-6-4 5-4" fill="none" stroke="#956b35" stroke-width="2" stroke-linecap="round"/></svg><div><strong>Agricultural Exhibitor</strong><span class="sub">Harvest Festival · ${EXHIBITS[state.festival.exhibit].title}</span></div></div>`;
}
function eventHistory(){
 const b=state.board;
 if(!b.history.length)return '';
 return `<details class="event-history"><summary>Event history · ${eventsWon(state)} ribbons</summary>
 <p class="sub">${b.completed} completed · ${b.expired} ended · last ${b.history.length} shown</p>
 ${b.history.map(e=>`<div class="history-row"><strong>${EVENTS[e.id].name}</strong><span class="sub">${e.complete?'Ribbon earned':'Ended · no penalty'} · ${contributed(e)}/${total(e.id)} contributed</span></div>`).join('')}</details>`;
}
function eventsPanel(){
 const e=currentEvent(state,legacyChoice),status=eventStatus(state,time(),legacyChoice);
 if(!e)return '<p>A new opportunity is being prepared. Reopen the board to check again.</p>'+eventHistory();
 const def=EVENTS[e.id],n=state.board.active.length?contributed(e):0,t=total(e.id);
 const line=status==='complete'?'Thank you for making our community gathering special! Your ribbon and rewards are earned.':
 status==='ended'?'Thank you for what you shared. There will be other reasons to celebrate.':def.line;
 const legacyTabs=state.board.active.length===2?`<div class="button-row legacy-events">${state.board.active.map(a=>`<button class="outline" data-action="choose-legacy-event" data-event="${a.serial}" aria-pressed="${a.serial===e.serial}">${EVENTS[a.id].name}</button>`).join('')}</div><p class="sub">Both existing preparations are preserved; future events appear one at a time.</p>`:'';
 const intro=legacyTabs+`<div class="dialogue">${portrait(def.host)}<div><strong>${RESIDENTS[def.host].name}</strong><p>${line}</p></div></div>`;
 const attrs=`data-event="${e.serial}"`;
 const title=`<div class="status-strip"><div><strong>${def.name}</strong><span class="sub">${LEVELS[def.tier]} · ${status==='available'?def.days+'-day preparation · optional':status==='open'?'<span id="event-time">'+eventTime()+' left</span>':status==='complete'?'Completed · ribbon earned':'Event ended · no penalty'}</span></div>${status==='available'?'':`<strong>${n}/${t} contributed</strong>`}</div>`;
 const rewards=`<p>Each contribution pays the farm stand price. Halfway bonus: ${def.midReward} coins${e.mid?' · earned':''}. Completion bonus: ${def.fullReward} coins${e.complete?' · earned':''}.</p>`;
 if(status==='complete'||status==='ended')return intro+title+rewards+'<p>Close the board to archive this event and reveal the next opportunity.</p>'+eventHistory();
 const progress=status==='open'?`<div class="progress" role="progressbar" aria-label="Event contributions" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${t}"><span style="width:${n/t*100}%"></span></div>`:'';
 const rows=Object.entries(def.needs).map(([id,need])=>{
  const given=e.given?.[id]||0,remain=need-given,q=Math.min(remain,state.inventory[id]);
  return `<div class="rowline">${itemArt(id)}<div><strong>${ITEMS[id].name}</strong><span class="sub">${status==='available'?need+' requested':given+'/'+need+' delivered'} · ${state.inventory[id]} in barn</span></div>${status==='available'?'':`<div class="actions">${remain===0?'<span class="sub">Delivered ✓</span>':button('Give 1','give',`data-id="${id}" data-q="1" ${attrs}`,'outline',q===0)+(q>1?button('Give '+q,'give',`data-id="${id}" data-q="${q}" ${attrs}`,'primary'): '')}</div>`}</div>`;
 }).join('');
 const controls=status==='available'?'<p>Start when you’re ready. The timer begins only when you accept.</p><div class="button-row">'+button('Start preparation','start-event',attrs)+button('Pass for now','pass-event',attrs,'outline')+'</div>':'';
 return intro+title+progress+rewards+rows+controls+eventHistory();
}
function animalPanel(){
 const d=ANIMALS[area],a=state.animals[area],p=jobPhase(a.job,time()),q=animalYield(d,a.level);
 if(!a.level)return `<p>Welcome ${d.name.toLowerCase()} to the pasture and turn ${ITEMS[d.feed].name.toLowerCase()} into ${ITEMS[d.goods].name.toLowerCase()}.</p>${button('Welcome '+d.name.toLowerCase()+' · '+d.cost+' coins','buy-animal',`data-id="${area}"`,'primary',state.coins<d.cost)}`;
 return `<div class="status-strip"><div><strong>${q} ${ITEMS[d.goods].name.toLowerCase()} per feeding</strong><span class="sub" id="job-time">${p.stage==='working'?when(p.left)+' until ready':p.stage==='ready'?'Ready to collect':'Ready to feed'}</span></div>${p.stage==='idle'?button('Feed 1 '+ITEMS[d.feed].name,'feed',`data-id="${area}"`,'primary',state.inventory[d.feed]<1):button((FIBER_ANIMALS[area]?'Shear · collect ':'Collect ')+q,'collect-animal',`data-id="${area}"`,'primary',p.stage!=='ready')}</div><p>${state.inventory[d.feed]} ${ITEMS[d.feed].name.toLowerCase()} in barn. One feeding produces goods in ${when(d.seconds)}; no feeding penalties.</p><p>${state.inventory[d.goods]} ${ITEMS[d.goods].name.toLowerCase()} stored.</p>${a.level===1?button('Improve shelter · '+d.upgrade+' coins','upgrade-animal',`data-id="${area}"`,'outline',!!a.job||state.coins<d.upgrade)+'<p>Improvement yields one extra item each feeding.</p>':a.level===2?button('Expand shelter · '+d.expansion+' coins','expand-animal',`data-id="${area}"`,'outline',!!a.job||state.coins<d.expansion)+'<p>Produces 4 items per feeding, with the same feed and time.</p>':'<p>Shelter expanded · 4 items per feeding.</p>'}`;
}
function facilityPanel(){
 const f=FACILITIES[area],a=state.facilities[area],w=workshopStatus(a,time()),capacity=batchCapacity(a.level),full=w.pending.length>=a.slots,busy=!!a.job||w.ready>0;
 if(!a.level)return `<p>Open this workshop to turn farm ingredients into valuable goods.</p>${button('Open workshop · '+f.cost+' coins','buy-facility',`data-id="${area}"`,'primary',state.coins<f.cost)}`;
 const active='<div class="status-strip"><div><strong>Production slots: '+w.pending.length+' / '+a.slots+'</strong><span class="sub">'+(full?'Queue full':(a.slots-w.pending.length)+' available')+'</span></div></div>'+
   w.pending.map((j,i)=>`<div class="rowline">${itemArt(j.product)}<div><strong>${j.quantity} × ${ITEMS[j.product].name}</strong><span class="sub"${i===0?' id="job-time"':''}>${i===0?'In production · '+when(jobPhase(j,time()).left)+' until ready':'Queued · position '+(i+1)}</span></div></div>`).join('')+
   (w.ready?`<div class="status-strip"><div><strong>Ready to collect</strong>${Object.entries(w.finished).map(([id,q])=>`<span class="sub">${q} × ${ITEMS[id].name}</span>`).join('')}</div>${button('Collect '+w.ready,'collect-product',`data-id="${area}"`,'primary')}</div>`:'')+
   '<p class="sub">Orders run in sequence, even while you are away. Collect finished goods to use them from the barn.</p>';
 const slotUpgrade=a.slots<4?button('Buy slot '+(a.slots+1)+' · '+SLOT_COSTS[a.slots+1]+' coins','buy-slot',`data-id="${area}" data-slot="${a.slots+1}"`,'outline',state.coins<SLOT_COSTS[a.slots+1]):'<p class="sub">All four production slots unlocked.</p>';
 const list=Object.entries(RECIPES).filter(([id,r])=>r.facility===area&&itemUnlocked(state,id,true)&&(!ORCHARD_RECIPES[id]||Object.keys(r.needs).every(k=>!TREES[k]||state.orchard.trees[k]))).map(([id,r])=>{
  const enough=q=>Object.entries(r.needs).every(([k,n])=>state.inventory[k]>=n*q);
  const requirements=Object.entries(r.needs).map(([k,n])=>{const stock=state.inventory[k]||0;return `<span class="recipe-ingredient" data-short="${stock<n}" aria-label="${ITEMS[k].name}: ${n} required, ${stock} in stock${stock<n?', insufficient':''}">${itemArt(k)}<span class="ingredient-name">${ITEMS[k].name}</span><span class="ingredient-quantity"><b>${n}</b><span class="ingredient-stock">/${stock}</span></span></span>`;}).join('');
  const attrs=`data-id="${area}" data-recipe="${id}"`;
  const controls=button(w.pending.length?(capacity===2?'Queue 1':'Queue'):(capacity===2?'Make 1':'Make'),'produce',attrs+' data-q="1"','primary',full||!enough(1))+(capacity===2?button(w.pending.length?'Queue 2':'Make 2','produce',attrs+' data-q="2"','outline',full||!enough(2)):'');
  return `<div class="rowline recipe-row">${itemArt(id)}<div class="recipe-details"><strong>${r.name}</strong><div class="recipe-ingredients">${requirements}</div><span class="sub">${when(recipeSeconds(r,a.level))} · ${r.price} coins each</span></div><div class="actions">${controls}</div></div>`;
 }).join('');
 const upgrade=a.level===1?button('Improve equipment · '+f.upgrade+' coins','upgrade-facility',`data-id="${area}"`,'outline',busy||state.coins<f.upgrade)+'<p>25% shorter production times.</p>':a.level===2?button('Expand equipment · '+f.expansion+' coins','expand-facility',`data-id="${area}"`,'outline',busy||state.coins<f.expansion)+'<p>Make 1 or 2 batches at once, using ingredients for each batch.</p>':'<p>Expanded equipment · 2 batches in the same improved production time.</p>';
 return active+slotUpgrade+'<div class="recipe-list"><p class="recipe-key">Per batch · Required / In stock'+(capacity===2?' · Make 2 uses twice the ingredients':'')+'</p>'+list+'</div>'+upgrade;
}
function fiberGuidance(){
 const d=fiberDiscoveryStatus(state,time(),canSupply),title=ADVENTURES[d.id].title;
 const name=id=>id==='festival'?'Harvest Festival':ADVENTURES[id].title;
 if(d.active===d.id)return 'Felix has an invitation ready: '+title+'. Visit Arrival & neighbors on the Home Farm to continue.';
 const lines=[d.id==='felix'?'First complete '+title+' with Felix.':'Next: '+title+' with Felix.'];
 if(d.relationshipNeeded)lines.push('Complete '+d.relationshipNeeded+' more personal request'+(d.relationshipNeeded===1?'':'s')+' for Felix.');
 if(d.missingSupplies.length)lines.push('Make these goods available through your farm and workshops: '+d.missingSupplies.map(id=>ITEMS[id].name).join(', ')+'. You do not need them in stock to receive the invitation.');
 if(d.active)lines.push('Another opportunity is open: '+name(d.active)+'. Complete or defer it to make room for the next invitation.');
 else {
  if(d.waitMs)lines.push('Next discovery window in about '+Math.ceil(d.waitMs/60000)+' minute'+(d.waitMs>60000?'s':'')+'.');
  if(d.deliveriesNeeded)lines.push('Complete '+d.deliveriesNeeded+' more personal request'+(d.deliveriesNeeded===1?'':'s')+' with any neighbor.');
  if(d.next&&d.next!==d.id)lines.push('The next invitation is '+name(d.next)+'.');
  if(d.next===d.id)lines.push('Felix is ready to invite you. Visit Arrival & neighbors.');
 }
 return lines.join(' ');
}
function fiberLandPanel(){
 if(state.fiberPasture)return '<p>Your specialty livestock are ready to welcome.</p><button class="primary" data-destination="fiber-pasture">Enter Fiber Pasture</button>';
 if(!completedAdventure(state,'fiber'))return '<p>Complete Felix’s Threads of the Pasture adventure to unlock this land.</p><div class="status-strip"><p id="fiber-guidance">'+fiberGuidance()+'</p></div>';
 return '<p>Felix has arranged access to a quiet pasture for Angora goats and alpacas. Buy the land once, then welcome each group separately.</p>'+button('Buy pasture · '+FIBER_PASTURE_COST+' coins','buy-fiber-pasture','','primary',state.coins<FIBER_PASTURE_COST);
}
function orchardLandPanel(){
 return state.orchard.owned?'<p>Your orchard is ready. Choose which trees to plant.</p><button class="primary" data-destination="orchard">Enter orchard</button>':'<p>Open a new farm area with six fruit and nut tree locations. Buy each tree separately, in any order. Each tree produces 30 harvests before renewal.</p>'+button('Buy orchard · '+ORCHARD_COST+' coins','buy-orchard','','primary',state.coins<ORCHARD_COST);
}
function treePanel(){
 const id=area,d=TREES[id],tree=state.orchard.trees[id],p=treePhase(tree,id,time()),q=treeYield(state,id),cost=replacementCost(id);
 const intro='<div class="status-strip">'+itemArt(id)+'<div><strong>'+d.tree+'</strong><span class="sub">Yields '+q+' '+d.name.toLowerCase()+' · '+d.price+' coins each</span></div></div><p>'+d.usage+'. First harvest in '+when(d.seconds*2)+', then regrows every '+when(d.seconds)+'.</p>';
 if(p.stage==='empty')return intro+'<p>30 productive harvests per tree. No watering or aging while away.</p>'+button('Plant · '+d.cost+' coins','plant-tree','data-id="'+id+'"','primary',state.coins<d.cost);
 const left=harvestsRemaining(tree),life='<p><strong>'+left+' of '+TREE_LIFESPAN+' harvests remaining</strong></p>';
 if(p.stage==='retired')return intro+life+'<p>Your tree has completed its productive life. Recovered wood value offsets the price of a new tree.</p><div class="status-strip"><div>New tree: '+d.cost+' coins<br>Recovered wood: −'+(d.cost-cost)+' coins</div><strong>Net: '+cost+' coins</strong></div>'+button('Replace tree · '+cost+' coins','replace-tree','data-id="'+id+'"','primary',state.coins<cost)+(state.coins<cost?'<p class="sub">Not enough coins yet. Replace whenever you are ready.</p>':'')+'<p class="sub">The new tree starts with 30 harvests and its usual first growth period.</p>';
 return intro+life+(left<=RENEWAL_NOTICE?'<p class="renewal-notice">Renewal approaching · replacement costs '+cost+' coins.</p>':'')+'<p id="tree-time">'+(p.stage==='ready'?'Ready to harvest':when(p.left)+' until harvest')+'</p>'+button('Harvest '+q,'harvest-tree','data-id="'+id+'"','primary',p.stage!=='ready');
}
function housePanel(){
 return `<div class="dialogue">${portrait('gramps')}<div><strong>Gramps</strong><p>${RESIDENTS.gramps.line}</p></div></div><div class="house-summary"><div class="stat"><span class="sub">Harvested</span><strong>${state.harvested}</strong></div><div class="stat"><span class="sub">Sold</span><strong>${state.sold}</strong></div><div class="stat"><span class="sub">Events won</span><strong>${eventsWon(state)}</strong></div></div>
 <div class="status-strip"><div><strong>Garden tools</strong><span class="sub">${state.gardenImproved?'Improved · +1 item per harvest':'Improve for +1 item from every harvest.'}</span></div>${state.gardenImproved?'':button('Improve · '+GARDEN_UPGRADE_COST+' coins','upgrade-garden','','outline',state.coins<GARDEN_UPGRADE_COST)}</div>
 ${state.festival.stage===4?festivalAward():''}<p>Your farm is saved automatically on this device. Keep a JSON backup if you want to move it or recover your progress.</p><div class="button-row">${button('Save backup','export')}${button('Restore backup','import','','outline')}${button('Check for updates','update','','outline')}</div>`;
}
const panels={crops:cropPanel,stand:standPanel,barn:barnPanel,arrival:arrivalPanel,festival:festivalPanel,event:eventsPanel,house:housePanel,'orchard-land':orchardLandPanel,'fiber-land':fiberLandPanel,...Object.fromEntries(TREE_IDS.map(id=>[id,treePanel])),...Object.fromEntries(Object.keys(ANIMALS).map(id=>[id,animalPanel])),...Object.fromEntries(Object.keys(FACILITIES).map(id=>[id,facilityPanel]))};
function renderPanel(){
 if(!state||!area)return;
 text('panel-title',area==='crops'?'Bed '+(selected+1):byArea[area]);
 text('panel-meta',area==='event'?'Optional community events':'');
 $('panel-body').innerHTML=panels[area]();
 if(FACILITIES[area])$('panel-body').dataset.queueReady=workshopStatus(state.facilities[area],time()).ready;
 lastEvent=area==='event'?eventStatus(state,time(),legacyChoice):'';
}
function render(){text('coins',state.coins);initScene();updatePlots();updateMap();if(dialog.open)renderPanel();}
function tick(){
 if(!state||document.hidden)return;
 if(syncOpportunities()&&dialog.open&&area==='arrival')renderPanel();
 if(dialog.open&&area==='fiber-land'){const el=$('fiber-guidance');if(el){const next=fiberGuidance();if(el.textContent!==next)el.textContent=next;}}
 updatePlots();updateMap();
 if(dialog.open&&area==='crops'){
  const b=state.beds[selected],p=phase(b,time()),h=document.querySelector('[data-action=harvest]');
  if(b&&h){h.disabled=p.stage!==3;text('selected-time',p.stage===3?'Ready to harvest':when(p.left)+' until harvest');}
 }
 if(dialog.open&&area==='event'){
  const status=eventStatus(state,time(),legacyChoice);
  if(status!==lastEvent)renderPanel();
  else if(status==='open')text('event-time',eventTime()+' left');
 }
 if(dialog.open&&TREES[area]){const p=treePhase(state.orchard.trees[area],area,time()),el=$('tree-time'),b=$('panel-body').querySelector('[data-action=harvest-tree]');if(el&&b){el.textContent=p.stage==='ready'?'Ready to harvest':when(p.left)+' until harvest';b.disabled=p.stage!=='ready';}}
 if(dialog.open&&FACILITIES[area]){
  const w=workshopStatus(state.facilities[area],time()),body=$('panel-body');
  if(Number(body.dataset.queueReady)!==w.ready)renderPanel();
  else if(w.pending.length&&$('job-time'))text('job-time','In production · '+when(jobPhase(w.pending[0],time()).left)+' until ready');
 }
 if(dialog.open&&ANIMALS[area]){const a=state.animals[area],p=jobPhase(a.job,time()),el=$('job-time');if(el&&a.job){const collect=$('panel-body').querySelector('[data-action^=collect]');if(p.stage==='ready'&&collect?.disabled)renderPanel();else if(p.stage==='working')el.textContent=when(p.left)+' until ready';}}
}
function recover(message){
 closePanel();state=null;$('recovery').hidden=false;$('farm').hidden=true;
 $('recovery').innerHTML='<h2>Farm save needs attention</h2><p></p><div class="button-row">'+button('Restore backup','import')+button('Start a new farm','reset','','outline')+'</div>';
 $('recovery').querySelector('p').textContent=message;text('save-status','Save not loaded');
}
function go(){
 $('recovery').hidden=true;$('farm').hidden=false;
 text('save-status','Saved on this device');$('save-status').classList.remove('error');syncEvents();syncOpportunities();render();startClock();
}
function startClock(){clearInterval(timer);if(!document.hidden&&state)timer=setInterval(tick,1000);}
function exportFile(){
 const blob=new Blob([JSON.stringify(backup(state),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='little-field-farm-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);tell('Backup exported.');
}
$('restore').addEventListener('change',async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{
  if(file.size>2*1024*1024)throw new Error('Backup file is too large.');
  const raw=await file.text(),next=restore(JSON.parse(raw));
  if(!confirm('Replace the current redesign farm with this backup?'))return;
  if(save(next)){closePanel();zone='home';go();tell('Backup restored.');}
 }catch(err){tell(err instanceof SyntaxError?'The backup is not valid JSON.':err.message,true);}
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.destination){travel(b.dataset.destination);return;}
 if(b.dataset.area){const id=b.dataset.area;if(state&&TREES[id]&&treePhase(state.orchard.trees[id],id,time()).stage==='ready')act({type:'harvest-tree',id});else areaTo(id,b);return;}
 const {action,id,index,q}=b.dataset;if(!action)return;
 if(action==='close'){closePanel();return;}
 if(action==='import'){$('restore').click();return;}
 if(action==='reset'){
  if(confirm('Start a fresh redesign farm? This replaces its unreadable save.')){if(save(fresh(time()))){go();tell('A fresh farm is ready.');}}return;
 }
 if(!state)return;
 if(action==='bed'){const i=Number(index);if(Number.isInteger(i)&&i>=0&&i<6){if(b.classList.contains('plot')&&phase(state.beds[i],time()).stage===3){selected=i;act({type:'harvest',index:i});}else pick(i,b);}return;}
 if(action==='open-festival'){if(state.festival.active){area='festival';tell('');renderPanel();$('panel-body').scrollTop=0;}return;}
 if(action==='festival-back'){area='arrival';person='andy';tell('');renderPanel();return;}
 if(action.startsWith('festival-')){if(act({type:action,id,festivalSerial:Number(b.dataset.festival),stage:Number(b.dataset.stage)})){if(action==='festival-defer'){area='arrival';person='andy';renderPanel();}else $('panel-body').scrollTop=0;}return;}
 if(action==='visit'){person=id;act({type:'visit',id});return;}
 if(['adventure-step','defer-adventure'].includes(action)){act({type:action,id,adventureSerial:Number(b.dataset.adventure),stage:Number(b.dataset.stage)});return;}
 if(['deliver-contract','pass-contract'].includes(action)){act({type:action,contractSerial:Number(b.dataset.contract)});return;}
 if(['deliver-request','pass-request','next-request'].includes(action)){act({type:action,id,requestSerial:Number(b.dataset.request)});return;}
 if(action==='plant'||action==='harvest'){act({type:action,id,index:selected});return;}
 if(action==='sell'||action==='give'){act({type:action,id,quantity:Number(q),eventSerial:Number(b.dataset.event)});return;}
 if(action==='choose-legacy-event'){const serial=Number(b.dataset.event);if(state.board.active.length===2&&state.board.active.some(x=>x.serial===serial)){legacyChoice=serial;tell('');renderPanel();}return;}
 if(action==='start-event'||action==='pass-event'){act({type:action,eventSerial:Number(b.dataset.event)});return;}
 if(['buy-fiber-pasture','buy-orchard','plant-tree','harvest-tree','replace-tree','upgrade-garden','buy-animal','upgrade-animal','expand-animal','buy-facility','upgrade-facility','expand-facility','feed','collect-animal','produce','collect-product','buy-slot'].includes(action)){act({type:action,id,recipe:b.dataset.recipe,quantity:q===undefined?undefined:Number(q),slot:Number(b.dataset.slot)});return;}
 if(action==='export'){exportFile();return;}
 if(action==='update'){checkUpdate();return;}
});
async function checkUpdate(){
 if(!('serviceWorker' in navigator)){tell('Reload the page to check for updates.');return;}
 try{const reg=await navigator.serviceWorker.getRegistration();if(!reg){tell('Offline service is not active yet. Reload while connected.');return;}
 await reg.update();if(reg.waiting){reg.waiting.postMessage({type:'ACTIVATE'});tell('Applying update…');}else if(reg.installing){tell('Downloading update. Check again in a moment.');}else{tell('Already using the latest available farm.');}}
 catch(e){tell('Unable to check for updates. Your farm remains available.',true);}
}
document.addEventListener('visibilitychange',()=>{document.body.dataset.suspended=String(document.hidden);startClock();if(!document.hidden)tick();});
window.addEventListener('storage',e=>{if(e.key===KEY){location.reload();}});
try{
 initScene();
 // Wrapper defers potentially throwing localStorage property access to the store's error path.
 store=openStore({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)});
 state=store.state;if(state)go();else recover(store.error);
}catch(e){recover('The farm could not start. Try reloading while connected.');console.error(e);}
if('serviceWorker' in navigator){
 let controlled=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(controlled)location.reload();controlled=true;});
 navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(e=>{console.warn('Offline registration failed',e);text('save-status','Saved locally · offline setup failed');});
}
