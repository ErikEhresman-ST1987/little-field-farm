import {KEY,CROPS,RESIDENTS,EVENT,ids,openStore,transition,phase,eventStatus,contributed,total,backup,restore,fresh} from './model.mjs';
import {landscape,SCENES,plotArt,itemArt,portrait} from './art.mjs';
const $=id=>document.getElementById(id);
const byArea={crops:'Kitchen garden',stand:'Farm stand',barn:'Storage barn',arrival:'Arrival & neighbors',event:'Event board',house:'Farmhouse'};
let store,state,area=null,selected=0,person='juliette',lastEvent='',timer=null;
let layout=null,returnTarget=null;
const portraitQuery=matchMedia('(orientation: portrait)');
const dialog=$('context');
const time=()=>Date.now();
const text=(id,value)=>{$(id).textContent=value;};
const tell=(message,error=false)=>{
 const active=dialog.open?'panel-feedback':'feedback',other=dialog.open?'feedback':'panel-feedback';
 text(active,message);text(other,'');$(active).classList.toggle('error',error);
};
const when=seconds=>seconds>=60?Math.floor(seconds/60)+'m '+seconds%60+'s':seconds+'s';
const eventTime=()=>{const hours=Math.ceil(Math.max(0,state.event.end-time())/3600000);return hours>24?Math.floor(hours/24)+'d '+hours%24+'h':hours+'h';};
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
  if(action.type==='plant'||action.type==='harvest')closePanel();
  tell(result.message);render();return true;
 }catch(e){tell('Unable to complete this action. Your saved farm is unchanged.',true);console.error(e);return false;}
}
function areaTo(next,trigger){
 if(!state||!byArea[next])return;
 area=next;returnTarget=trigger?.dataset.area?{area:trigger.dataset.area}:{bed:selected};
 tell('');renderPanel();updatePlots();
 if(!dialog.open){
  dialog.showModal();
  $('panel-body').scrollTop=0;updatePlots();
 }
 tell('');
}
function focusFarm(){
 if(!returnTarget)return;
 const target=returnTarget.area?document.querySelector('.hotspot[data-area="'+returnTarget.area+'"]'):document.querySelector('.plot[data-index="'+returnTarget.bed+'"]');
 target?.focus({preventScroll:true});returnTarget=null;
}
function closePanel(){
 area=null;
 if(dialog.open)dialog.close();
 text('panel-feedback','');updatePlots();focusFarm();
}
dialog.addEventListener('cancel',event=>{event.preventDefault();closePanel();});
dialog.addEventListener('click',event=>{if(event.target===dialog)closePanel();});
function pick(index,trigger){
 selected=index;areaTo('crops',trigger);
}
function rectStyle(p,sc){return 'left:'+p.x/sc.w*100+'%;top:'+p.y/sc.h*100+'%;width:'+p.w/sc.w*100+'%;height:'+p.h/sc.h*100+'%';}
function initScene(){
 const next=portraitQuery.matches?'portrait':'wide';
 if(next===layout)return;
 layout=next;const sc=SCENES[layout];
 $('farm').dataset.layout=layout;
 $('landscape').innerHTML=landscape(layout);
 $('plots').innerHTML=sc.plots.map((p,i)=>`<button class="plot" data-action="bed" data-index="${i}" style="${rectStyle(p,sc)}"><span class="plot-label"></span></button>`).join('');
 $('map-actions').innerHTML=sc.hotspots.map(p=>`<button class="hotspot" data-area="${p.id}" aria-label="${p.label}" aria-haspopup="dialog" style="${rectStyle(p,sc)}"><span>${p.label}</span></button>`).join('');
 updatePlots();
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
 if(!b)controls=`<div class="status-strip"><strong>Plant bed ${selected+1}</strong><span>Choose a seed</span></div><div class="seed-grid">${ids.map(id=>{const c=CROPS[id];return `<button class="seed" data-action="plant" data-id="${id}" ${state.coins<c.cost?'disabled':''}>${itemArt(id)}<span><strong>${c.name}</strong><span class="sub">${c.cost} coins · ${when(c.seconds)} · yields ${c.yield}</span><span class="sub">${c.usage}</span></span></button>`;}).join('')}</div>`;
 else controls=`<div class="status-strip"><div><strong>${CROPS[b.crop].name} · Bed ${selected+1}</strong><span class="sub" id="selected-time">${p.stage===3?'Ready to harvest':when(p.left)+' until harvest'}</span></div>${button('Harvest '+CROPS[b.crop].yield,'harvest','', 'primary',p.stage!==3)}</div>`;
 return controls;
}
function standPanel(){
 const list=ids.map(id=>{const c=CROPS[id],q=state.inventory[id];return `<div class="rowline">${itemArt(id)}<div><strong>${c.name}</strong><span class="sub">${q} in barn · ${c.price} coins each</span></div><div class="actions">${button('Sell 1','sell',`data-id="${id}" data-q="1"`,'outline',q<1)}${button('Sell all','sell',`data-id="${id}" data-q="${q}"`,'primary',q<1)}</div></div>`;}).join('');
 return '<p>Sell produce for coins, or keep some for an event.</p>'+list;
}
function barnPanel(){
 const count=Object.values(state.inventory).reduce((a,b)=>a+b,0);
 return `<p>${count} items stored. All farm areas share this inventory.</p>`+ids.map(id=>`<div class="rowline">${itemArt(id)}<div><strong>${CROPS[id].name}</strong><span class="sub">${CROPS[id].usage}</span></div><strong>${state.inventory[id]}</strong></div>`).join('');
}
function arrivalPanel(){
 return `<p>Stop by and say hello.</p><div class="neighbor-grid">${Object.entries(RESIDENTS).filter(([id])=>id!=='gramps').map(([id,n])=>`<button class="resident" data-action="visit" data-id="${id}" aria-pressed="${person===id}">${portrait(id)}<span><strong>${n.name}</strong><span class="sub">${n.role}${state.visits.includes(id)?' · Met':''}</span></span></button>`).join('')}</div>
 <div class="dialogue">${portrait(person)}<div><strong>${RESIDENTS[person].name}</strong><p>${RESIDENTS[person].line}</p></div></div>`;
}
function eventsPanel(){
 const status=eventStatus(state,time()),n=contributed(state),t=total();
 return `<div class="dialogue">${portrait('juliette')}<div><strong>Juliette Childers</strong><p>${status==='complete'?'What a lovely harvest table! Thank you for making our welcome celebration special.':status==='ended'?'Thank you for making time for the farm. There will be plenty of other reasons to celebrate.':'Let’s share a little of your harvest at our welcome celebration.'}</p></div></div>
 <div class="status-strip"><div><strong>${EVENT.name}</strong><span class="sub" id="event-time">${status==='open'?eventTime()+' left':status==='complete'?'Completed · harvest ribbon earned':'Event ended · no penalty'}</span></div><strong>${n}/${t} contributed</strong></div><div class="progress" role="progressbar" aria-label="Harvest contributions" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${t}"><span style="width:${n/t*100}%"></span></div>
 <p>Each contribution pays the farm stand price. Halfway bonus: ${EVENT.midReward} coins${state.event.mid?' · earned':''}. Completion bonus: ${EVENT.fullReward} coins${state.event.complete?' · earned':''}.</p>`+
 Object.entries(EVENT.needs).map(([id,need])=>{const given=state.event.given[id],remain=need-given,q=Math.min(remain,state.inventory[id]),disabled=status!=='open'||q===0;return `<div class="rowline">${itemArt(id)}<div><strong>${CROPS[id].name}</strong><span class="sub">${given}/${need} delivered · ${state.inventory[id]} in barn</span></div><div class="actions">${button('Give 1','give',`data-id="${id}" data-q="1"`,'outline',disabled)}${button('Give '+q,'give',`data-id="${id}" data-q="${q}"`,'primary',disabled||q===1)}</div></div>`;}).join('');
}
function housePanel(){
 return `<div class="dialogue">${portrait('gramps')}<div><strong>Gramps</strong><p>${RESIDENTS.gramps.line}</p></div></div><div class="house-summary"><div class="stat"><span class="sub">Harvested</span><strong>${state.harvested}</strong></div><div class="stat"><span class="sub">Sold</span><strong>${state.sold}</strong></div><div class="stat"><span class="sub">Events won</span><strong>${state.event.complete?1:0}</strong></div></div>
 <p>Your farm is saved automatically on this device. Keep a JSON backup if you want to move it or recover your progress.</p><div class="button-row">${button('Save backup','export')}${button('Restore backup','import','','outline')}${button('Check for updates','update','','outline')}</div>`;
}
const panels={crops:cropPanel,stand:standPanel,barn:barnPanel,arrival:arrivalPanel,event:eventsPanel,house:housePanel};
function renderPanel(){
 if(!state||!area)return;
 text('panel-title',area==='crops'?'Bed '+(selected+1):byArea[area]);
 text('panel-meta',area==='event'?(eventStatus(state,time())==='open'?'Optional festival':'Welcome Harvest'):'');
 $('panel-body').innerHTML=panels[area]();
 lastEvent=eventStatus(state,time());
}
function render(){text('coins',state.coins);updatePlots();if(dialog.open)renderPanel();}
function tick(){
 if(!state||document.hidden)return;
 updatePlots();
 if(dialog.open&&area==='crops'){
  const b=state.beds[selected],p=phase(b,time()),h=document.querySelector('[data-action=harvest]');
  if(b&&h){h.disabled=p.stage!==3;text('selected-time',p.stage===3?'Ready to harvest':when(p.left)+' until harvest');}
 }
 if(dialog.open&&area==='event'){
  const status=eventStatus(state,time());
  if(status!==lastEvent)renderPanel();
  else if(status==='open')text('event-time',eventTime()+' left');
 }
}
function recover(message){
 closePanel();state=null;$('recovery').hidden=false;$('farm').hidden=true;
 $('recovery').innerHTML='<h2>Farm save needs attention</h2><p></p><div class="button-row">'+button('Restore backup','import')+button('Start a new farm','reset','','outline')+'</div>';
 $('recovery').querySelector('p').textContent=message;text('save-status','Save not loaded');
}
function go(){
 $('recovery').hidden=true;$('farm').hidden=false;
 text('save-status','Saved on this device');$('save-status').classList.remove('error');render();startClock();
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
  if(save(next)){closePanel();go();tell('Backup restored.');}
 }catch(err){tell(err instanceof SyntaxError?'The backup is not valid JSON.':err.message,true);}
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.area){areaTo(b.dataset.area,b);return;}
 const {action,id,index,q}=b.dataset;if(!action)return;
 if(action==='close'){closePanel();return;}
 if(action==='import'){$('restore').click();return;}
 if(action==='reset'){
  if(confirm('Start a fresh redesign farm? This replaces its unreadable save.')){if(save(fresh(time()))){go();tell('A fresh farm is ready.');}}return;
 }
 if(!state)return;
 if(action==='bed'){const i=Number(index);if(Number.isInteger(i)&&i>=0&&i<6){if(b.classList.contains('plot')&&phase(state.beds[i],time()).stage===3){selected=i;act({type:'harvest',index:i});}else pick(i,b);}return;}
 if(action==='visit'){person=id;act({type:'visit',id});return;}
 if(action==='plant'||action==='harvest'){act({type:action,id,index:selected});return;}
 if(action==='sell'||action==='give'){act({type:action,id,quantity:Number(q)});return;}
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
