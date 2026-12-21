// Connected farm scenes. All paths are explicit, reciprocal, free to traverse.
import {sceneDefs,tree,bush,fence,house,barn,gateArt} from './art.mjs';
import {ANIMALS,FACILITIES} from './production.mjs';
const hot=(id,label,x,y,w,h)=>({id,label,x,y,w,h});
export const GRAPH={home:['pasture'],pasture:['home','workshops'],workshops:['pasture']};
export const canTravel=(from,to)=>GRAPH[from]?.includes(to)===true;
const layout=(portrait,objects,gates)=>({w:portrait?600:1000,h:portrait?880:650,plots:[],hotspots:[...objects,...gates]});
const objects=(defs,portrait)=>Object.entries(defs).map(([id,d],i)=>portrait?hot(id,d.name,32,100+i*213,536,197):hot(id,d.name,30+i*325,140,290,345));
const gates=(portrait,home)=>portrait?[hot(home?'home':'pasture',home?'Home Farm':'Pasture',35,756,200,112),...(home?[hot('workshops','Workshops',365,756,200,112)]:[])]:[hot(home?'home':'pasture',home?'Home Farm':'Pasture',42,508,178,130),...(home?[hot('workshops','Workshops',780,508,178,130)]:[])];
export const ZONES=Object.fromEntries(['pasture','workshops'].map(zone=>[zone,Object.fromEntries(['wide','portrait'].map(name=>{const p=name==='portrait';return [name,layout(p,objects(zone==='pasture'?ANIMALS:FACILITIES,p),gates(p,zone==='pasture'))]}))]));
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
function animal(id,x,y,scale=1,flip=1){
 const shapes={
 chicken:'<path d="M-20-12l-14-18 9-2 15 15" fill="#e5c092" stroke="#88654b" stroke-width="2"/><ellipse cy="-13" rx="21" ry="15" fill="#fff1d8" stroke="#997654" stroke-width="2"/><ellipse cx="13" cy="-28" rx="11" ry="12" fill="#fff1d8" stroke="#997654" stroke-width="2"/><path d="M7-39q-6-12 1-10l5 7 5-9 3 12" fill="#bd5e4b"/><path d="M23-29l12 4-12 4Z" fill="#dda74b" stroke="#a97732"/><circle cx="17" cy="-30" r="2" fill="#4c4133"/><path d="M-10-18q13-8 17 1-9 13-17 2" fill="#e4d5b4"/><path d="M-5-1v8m12-8v8m-5 0h10M-10 7h10" stroke="#bb8548" stroke-width="2.5"/>',
 cow:'<path d="M-40-25l-6 23h9l8-22m44-2 3 24h9l4-23" fill="#ede0cc" stroke="#705b4b" stroke-width="2"/><path d="M-42-44q-10 6-10 20" stroke="#765644" stroke-width="3" fill="none"/><rect x="-43" y="-61" width="76" height="42" rx="17" fill="#f5e8ce" stroke="#776550" stroke-width="2"/><path d="M-35-59q18-9 22 8t-13 28q-20-8-9-36M4-61q27 0 27 25-14 7-25-5Z" fill="#78604d"/><path d="M16-50q4-17 23-17t18 18l-3 21H22Z" fill="#f5e8ce" stroke="#776550" stroke-width="2"/><path d="M19-60l-11-9q-5 10 9 16M51-61l11-9q7 13-8 17" fill="#98775f" stroke="#775b4b"/><ellipse cx="39" cy="-29" rx="18" ry="10" fill="#d9a7a0" stroke="#a77770"/><circle cx="27" cy="-50" r="2.5" fill="#463c32"/><circle cx="46" cy="-50" r="2.5" fill="#463c32"/><circle cx="33" cy="-29" r="2" fill="#966d69"/><circle cx="45" cy="-29" r="2" fill="#966d69"/>',
 sheep:'<path d="M-26-25l-1 24h7l6-23m25 0 5 24h7l1-25" fill="#695b50" stroke="#4d4538" stroke-width="2"/><g fill="#f9f1de" stroke="#adab95" stroke-width="1.5"><circle cx="-31" cy="-33" r="16"/><circle cx="-25" cy="-47" r="16"/><circle cx="-6" cy="-53" r="18"/><circle cx="13" cy="-48" r="18"/><circle cx="26" cy="-35" r="16"/><circle cx="4" cy="-34" r="25"/><circle cx="-19" cy="-30" r="18"/></g><ellipse cx="34" cy="-38" rx="16" ry="20" fill="#6d6052" stroke="#50463a" stroke-width="2"/><path d="M24-48l-14-8 2 12 12 4m19-7 14-8-2 12-12 4" fill="#826f5e"/><circle cx="30" cy="-41" r="2.5" fill="#f6e5ce"/><circle cx="43" cy="-41" r="2.5" fill="#f6e5ce"/><path d="M33-30l4 3 5-3" fill="none" stroke="#e4ccaa" stroke-width="2"/>'
 };
 return `<g transform="translate(${x} ${y}) scale(${scale*flip} ${scale})"><ellipse cy="3" rx="${id==='chicken'?24:48}" ry="7" fill="#445c39" opacity=".24"/><g class="animal-bob">${shapes[id]}</g></g>`;
}
function pen(id,h,owned,portrait){
 // Pen and structure are based on the same logical bounds as their hit target.
 const w=portrait?536:290,q=portrait?197:345;
 const inner=portrait?`<g transform="translate(20 26) scale(.7)">${barn(12,4,.66)}</g>`:`<g transform="translate(67 16) scale(.84)">${barn(0,0,.72)}</g>`;
 const positions=portrait?[[260,133,1.15,1],[388,145,.86,-1],[470,110,.74,1]]:[[78,245,1,1],[198,273,.88,-1],[142,206,.72,1]];
 return `<g transform="translate(${h.x} ${h.y})"><rect x="3" y="4" width="${w-6}" height="${q-14}" rx="22" fill="#698e51" opacity=".6"/><rect x="10" y="9" width="${w-20}" height="${q-24}" rx="19" fill="#a5be7e" stroke="#d9ce95" stroke-width="2"/><rect x="14" y="13" width="${w-28}" height="${q-32}" rx="17" fill="url(#lf-grass)"/>${inner}${fence(12,6,Math.floor((w-25)/20),.77)}${fence(12,q-40,Math.floor((w-25)/20),.77)}<path d="M12 22V${q-24}M${w-12} 22V${q-24}" stroke="#b99c6c" stroke-width="5"/><g transform="translate(${portrait?180:43} ${portrait?136:280})"><path d="M-28-7h56l-6 19h-44Z" fill="#a77e50" stroke="#735a42" stroke-width="2"/><ellipse cy="-7" rx="28" ry="6" fill="#d7bc74"/><path d="M-19-6l9-7m1 7 11-8m4 7 8-6" stroke="#f5d987" stroke-width="2"/></g>${owned?positions.slice(0,id==='chicken'?3:2).map(([x,y,s,f])=>animal(id,x,y,s,f)).join(''):`<path d="M${w*.52} ${q*.61}h48v31h-48Z" fill="#e5d3a9" stroke="#96724c" stroke-width="2"/><path d="M${w*.52+9} ${q*.61+11}h30m-30 8h20" stroke="#ae9068" stroke-width="2"/>`}</g>`;
}
function workshop(id,h,portrait){
 const palette={bakery:['#e0b87d','#a96645'],creamery:['#b1d0c4','#688f8e'],textile:['#d8bfce','#91778e']}[id];
 const x=portrait?28:17,y=portrait?12:47,k=portrait?.75:1;
 // Purpose-distinct silhouettes and signs, same material palette/lighting as Home Farm.
 const sign=id==='bakery'?'<path d="M-17 3q-4-14 12-17 19-3 23 8l-2 10Z" fill="#efc578" stroke="#94663b" stroke-width="2"/><path d="M-9-9l5 6m4-9 5 6" stroke="#fff0b4" stroke-width="2"/>':id==='creamery'?'<path d="M-11-15h22L7 12H-7Z" fill="#d796aa" stroke="#527a77" stroke-width="2"/><path d="M0-15l5-10h6" stroke="#527a77" stroke-width="3" fill="none"/>':'<circle r="15" fill="#ad809c" stroke="#6d586c" stroke-width="2"/><path d="M-10-9q18 2 16 20M-13 0q15 9 22-2" stroke="#efcedc" fill="none" stroke-width="2"/>';
 return `<g transform="translate(${h.x} ${h.y})"><rect x="4" y="4" width="${h.w-8}" height="${h.h-12}" rx="20" fill="#a0bb80" stroke="#e2d7a7" stroke-width="2"/><path d="M${portrait?235:128} ${portrait?148:230}v${portrait?45:102}" stroke="#d9c498" stroke-width="43"/><g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="125" cy="211" rx="122" ry="18" fill="#42613c" opacity=".25"/><path d="M12 74h218l22 23v102H12Z" fill="${palette[0]}" stroke="#81674b" stroke-width="3"/><path d="M228 74l24 23v102h-24Z" fill="#9c9678" opacity=".65"/><path d="M4 79L125 5 246 79H4Z" fill="${palette[1]}" stroke="#70544b" stroke-width="4"/><path d="M18 75L125 15 230 75" fill="none" stroke="#ead9bc" stroke-width="4" opacity=".55"/>${id==='bakery'?'<path d="M171 32V-6h25v51" fill="#b47960" stroke="#805342" stroke-width="3"/>':id==='creamery'?'<path d="M109 14V-4h32v18" fill="#e8e7cd" stroke="#718b87" stroke-width="3"/>':''}<rect x="31" y="103" width="47" height="50" rx="3" fill="#6e9d99" stroke="#f4e3c1" stroke-width="5"/><path d="M54 104v48m-22-25h45" stroke="#f4e3c1" stroke-width="3"/><rect x="176" y="103" width="37" height="44" fill="#6e9d99" stroke="#f4e3c1" stroke-width="5"/><path d="M194 104v43" stroke="#f4e3c1" stroke-width="3"/><path d="M95 198v-56a27 27 0 0154 0v56" fill="#6c6c55" stroke="#ead7b1" stroke-width="6"/><circle cx="137" cy="166" r="3" fill="#e4bf67"/><rect x="92" y="53" width="66" height="45" rx="6" fill="#f5e5c3" stroke="#91704f" stroke-width="2"/><g transform="translate(125 75)">${sign}</g></g>${portrait?`<g transform="translate(356 99)"><ellipse cy="22" rx="65" ry="10" fill="#48633c" opacity=".24"/><path d="M-55 0h110v12H-55Z" fill="#b88c5d" stroke="#86603d" stroke-width="2"/><path d="M-45 12v25m90-25v25" stroke="#8d6c49" stroke-width="7"/><g transform="translate(0 -22) scale(1.5)">${sign}</g></g>`:''}${id==='creamery'?bush(h.w-28,h.h-78,.6):fence(portrait?330:20,h.h-40,portrait?6:3,.7)}</g>`;
}
export function zoneLandscape(zone,layoutName,owned={}){
 const sc=ZONES[zone][layoutName],w=sc.w,h=sc.h,p=layoutName==='portrait';
 return `<svg class="scene" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" aria-hidden="true">${sceneDefs}
 <rect width="${w}" height="${h}" fill="url(#lf-sky)"/><circle cx="${w*.84}" cy="43" r="37" fill="#fff4cb" opacity=".8"/>
 <g class="cloud" fill="#fff9df" opacity=".78"><path d="M15 49q24-21 47-8q6-24 36-22q27-1 34 22q29-10 45 9q-10 17-37 17H39q-23 0-24-18Z"/></g>
 <path d="M0 135Q${w*.2} 10 ${w*.4} 92T${w*.75} 80T${w} 90V${h}H0Z" fill="#a6b8a1"/>
 <path d="M0 165Q${w*.2} 60 ${w*.45} 135T${w} 122V${h}H0Z" fill="url(#lf-field)"/><rect y="130" width="${w}" height="${h-130}" fill="url(#lf-grass)"/>
 ${repeat(p?9:14,i=>tree(i*(p?78:78),p?98:145,.44+(i%3)*.12))}
 <path d="M0 ${p?742:520}Q${w*.5} ${p?710:486} ${w} ${p?742:520}" fill="none" stroke="#dfc99b" stroke-width="${p?46:61}" stroke-linecap="round"/>
 ${sc.hotspots.map(r=>r.id==='home'||r.id==='pasture'||r.id==='workshops'?gateArt(r.x,r.y,r.w,r.h,r.id==='workshops'?0:180):zone==='pasture'?pen(r.id,r,owned[r.id],p):workshop(r.id,r,p)).join('')}
 ${p?bush(w/2,h-27,.8):[bush(340,h-32,.9),bush(665,h-28,.8)].join('')}
 </svg>`;
}
