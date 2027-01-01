// Connected farm scenes. All paths are explicit, reciprocal, free to traverse.
import {sceneDefs,tree,bush,fence,barn,gateArt,squirrelTree} from './art.mjs';
import {TREES} from './orchard.mjs';
import {FIBER_ANIMALS} from './fiber.mjs';
import {BASE_ANIMALS,FACILITIES} from './production.mjs';
const hot=(id,label,x,y,w,h)=>({id,label,x,y,w,h});
export const GRAPH={home:['pasture'],pasture:['home','workshops','fiber-pasture'],workshops:['pasture','orchard'],orchard:['workshops'],'fiber-pasture':['pasture']};
export const canTravel=(from,to)=>GRAPH[from]?.includes(to)===true;
const layout=(portrait,objects,gates)=>({w:portrait?600:1000,h:portrait?880:650,plots:[],hotspots:[...objects,...gates]});
const objects=(defs,portrait)=>Object.entries(defs).map(([id,d],i)=>portrait?hot(id,d.name,32,100+i*213,536,197):hot(id,d.name,30+i*325,140,290,345));
const gates=(p,zone)=>GRAPH[zone].map((id,i)=>hot(id,{home:'Home Farm',pasture:'Pasture',workshops:'Workshops',orchard:'Orchard','fiber-pasture':'Fiber Pasture'}[id],p?(i===2?245:i?365:35):(i===2?411:i?780:42),p?756:508,p?(i===2?110:200):178,p?112:130));
const treePlots=p=>Object.entries(TREES).map(([id,d],i)=>p?hot(id,d.tree,35+(i%2)*285,130+Math.floor(i/2)*199,245,177):hot(id,d.tree,75+(i%3)*300,140+Math.floor(i/3)*176,250,165));
export const ZONES=Object.fromEntries(['pasture','workshops','orchard','fiber-pasture'].map(zone=>[zone,Object.fromEntries(['wide','portrait'].map(name=>{const p=name==='portrait';return [name,layout(p,zone==='orchard'?treePlots(p):zone==='fiber-pasture'?Object.entries(FIBER_ANIMALS).map(([id,d],i)=>p?hot(id,d.name,32,125+i*295,536,197):hot(id,d.name,170+i*370,140,290,345)):objects(zone==='pasture'?BASE_ANIMALS:FACILITIES,p),gates(p,zone))]}))]));
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
function animal(id,x,y,scale=1,flip=1){
 const shapes={
 goat:'<g data-art="angora-goat"><path d="M-33-25l-3 27h8l6-26m32 0 6 26h8l-1-29" fill="#ae9479" stroke="#715b49" stroke-width="2"/><path d="M-36-41l-11-14 2 18" fill="#f2e5cf" stroke="#9b8671" stroke-width="2"/><path d="M-40-50Q-24-70 8-59Q36-61 36-34L26-15 14-24 4-14-8-25-19-16-30-27-40-22Z" fill="#fff0d9" stroke="#aa957a" stroke-width="2"/><path d="M-30-48q9 13 2 22m14-30q11 12 4 30m15-30q10 10 4 30m12-26q7 10 1 17" stroke="#d1baa1" stroke-width="2.5" fill="none" stroke-linecap="round"/><g class="g03-joint g03-goat" style="transform-origin:27px -43px"><path d="M22-52Q21-74 34-77Q48-76 52-56L49-36 35-31 25-43Z" fill="#ead7bd" stroke="#9b8671" stroke-width="2"/><path d="M28-75q-9-16-4-21 9 6 13 18M43-75q10-17 15-14-1 9-7 19" fill="#a38c71" stroke="#685947" stroke-width="2"/><path d="M25-66q-18-8-17 2 8 10 19 7m20-8q15-5 15 3-8 9-12 7" fill="#d7b99b" stroke="#9b8671" stroke-width="1.6"/><path d="M39-34l-2 13 10-13" fill="#f6ead3" stroke="#aa957a"/><circle cx="41" cy="-61" r="2.4" fill="#4f4339"/><ellipse cx="48" cy="-42" rx="5" ry="3" fill="#b0947d"/></g></g>',
 alpaca:'<g data-art="alpaca"><path d="M-31-25l-1 28h8l6-25m30-1 5 26h8l1-30" fill="#b58465" stroke="#715943" stroke-width="2"/><path d="M-37-41q-14-13-13 1l13 12" fill="#caa37e" stroke="#906b4c" stroke-width="2"/><path d="M-40-50q8-13 23-13h31q15 5 21 21l-7 19q-22 10-50 3-22-5-18-30Z" fill="#d5ad85" stroke="#9f7956" stroke-width="2"/><g class="g03-joint g03-alpaca" style="transform-origin:25px -43px"><path d="M15-43Q12-78 23-96Q27-108 41-103Q50-99 50-86L44-42Z" fill="#e1bd98" stroke="#9f7956" stroke-width="2"/><path d="M26-99l-4-19q7-9 11 13m9 3 9-16q9 3-1 20" fill="#d8ad87" stroke="#976f52" stroke-width="2"/><path d="M23-100q-5-11 5-12 6-4 12 3 10-2 13 9l-5 10-6-7-7 5-6-5Z" fill="#eed4b2" stroke="#a7815d"/><ellipse cx="45" cy="-82" rx="10" ry="7" fill="#ead0ac" stroke="#a7815d"/><circle cx="41" cy="-94" r="2.5" fill="#4f4339"/><path d="M46-83l5 2-2 3" fill="none" stroke="#8d6952" stroke-width="1.6" stroke-linecap="round"/></g><path d="M-28-49q7 6 2 13m12-20q8 7 3 16m12-13q8 9 2 16m27-44q5 6 1 14" fill="none" stroke="#b88e69" stroke-width="2" stroke-linecap="round"/></g>',

 chicken:'<path d="M-20-12l-14-18 9-2 15 15" fill="#e5c092" stroke="#88654b" stroke-width="2"/><ellipse cy="-13" rx="21" ry="15" fill="#fff1d8" stroke="#997654" stroke-width="2"/><g class="g03-joint g03-peck" style="transform-origin:5px -18px"><ellipse cx="13" cy="-28" rx="11" ry="12" fill="#fff1d8" stroke="#997654" stroke-width="2"/><path d="M7-39q-6-12 1-10l5 7 5-9 3 12" fill="#bd5e4b"/><path d="M23-29l12 4-12 4Z" fill="#dda74b" stroke="#a97732"/><circle cx="17" cy="-30" r="2" fill="#4c4133"/></g><path d="M-10-18q13-8 17 1-9 13-17 2" fill="#e4d5b4"/><path d="M-5-1v8m12-8v8m-5 0h10M-10 7h10" stroke="#bb8548" stroke-width="2.5"/>',
 cow:'<path d="M-40-25l-6 23h9l8-22m44-2 3 24h9l4-23" fill="#ede0cc" stroke="#705b4b" stroke-width="2"/><g class="g03-joint g03-tail" style="transform-origin:-42px -44px"><path d="M-42-44q-10 6-10 20" stroke="#765644" stroke-width="3" fill="none"/></g><rect x="-43" y="-61" width="76" height="42" rx="17" fill="#f5e8ce" stroke="#776550" stroke-width="2"/><path d="M-35-59q18-9 22 8t-13 28q-20-8-9-36M4-61q27 0 27 25-14 7-25-5Z" fill="#78604d"/><g class="g03-joint g03-cow" style="transform-origin:22px -48px"><path d="M16-50q4-17 23-17t18 18l-3 21H22Z" fill="#f5e8ce" stroke="#776550" stroke-width="2"/><path d="M19-60l-11-9q-5 10 9 16M51-61l11-9q7 13-8 17" fill="#98775f" stroke="#775b4b"/><ellipse cx="39" cy="-29" rx="18" ry="10" fill="#d9a7a0" stroke="#a77770"/><circle cx="27" cy="-50" r="2.5" fill="#463c32"/><circle cx="46" cy="-50" r="2.5" fill="#463c32"/><circle cx="33" cy="-29" r="2" fill="#966d69"/><circle cx="45" cy="-29" r="2" fill="#966d69"/></g>',
 sheep:'<path d="M-26-25l-1 24h7l6-23m25 0 5 24h7l1-25" fill="#695b50" stroke="#4d4538" stroke-width="2"/><g fill="#f9f1de" stroke="#adab95" stroke-width="1.5"><circle cx="-31" cy="-33" r="16"/><circle cx="-25" cy="-47" r="16"/><circle cx="-6" cy="-53" r="18"/><circle cx="13" cy="-48" r="18"/><circle cx="26" cy="-35" r="16"/><circle cx="4" cy="-34" r="25"/><circle cx="-19" cy="-30" r="18"/></g><g data-art="sheep-face" class="g03-joint g03-sheep" style="transform-origin:24px -42px"><path d="M24-45Q12-52 12-41q0 10 13 9m18-13q13-7 14 4 0 9-13 9" fill="#ad9176" stroke="#776651" stroke-width="1.7" stroke-linecap="round"/><path d="M20-44Q19-61 36-61 53-59 51-42L48-29Q35-15 24-29Z" fill="#dfc7a9" stroke="#8c755b" stroke-width="1.8"/><path d="M22-49q-9-10 2-15 3-7 12-2 10-7 15 1 9 7 0 16-3-7-8-4-7 4-12-2-4 6-9 6Z" fill="#f9f1de" stroke="#adab95" stroke-width="1.3"/><ellipse cx="36" cy="-29" rx="11" ry="7" fill="#ecdac3"/><ellipse cx="28" cy="-42" rx="2.3" ry="2.7" fill="#4f4339"/><ellipse cx="43" cy="-42" rx="2.3" ry="2.7" fill="#4f4339"/><path d="M32-31q4-3 8 0l-4 4Z" fill="#9c7864"/><path d="M36-27v3m-4 0q4 3 8 0" fill="none" stroke="#9c7864" stroke-width="1.3" stroke-linecap="round"/></g>'
 };
 return `<g transform="translate(${x} ${y}) scale(${scale*flip} ${scale})"><ellipse cy="3" rx="${id==='chicken'?24:48}" ry="7" fill="#445c39" opacity=".24"/><g class="g03-animal" style="--g03-period:${8+(x%5)*1.1}s;--g03-phase:${-(y%7)*.9}s">${shapes[id]}</g></g>`;
}
// Small authored reusable components: common materials, not identical whole buildings.
const shadow=(x,y,rx,ry=10)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#435d3b" opacity=".23"/>`;
const boards=(x,y,w,h,n=9)=>repeat(n,i=>`<path d="M${x+(i+1)*w/(n+1)} ${y}v${h}" fill="none" stroke="#76533f" stroke-width="1" opacity=".29"/>`);
const glass=(x,y,w,h,trim='#eddbb5')=>`<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#769b98" stroke="${trim}" stroke-width="4"/><path d="M${x+w/2} ${y+1}v${h-2}M${x+1} ${y+h/2}h${w-2}" stroke="${trim}" stroke-width="2.5"/><path d="M${x+4} ${y+5}l${w-8} 0-${w-8} ${h-10}Z" fill="#e1efdf" opacity=".22"/></g>`;
const crate=(x,y,w=35,h=22)=>`<g transform="translate(${x} ${y})"><path d="M0 0h${w}v${h}H0Z" fill="#b38c61" stroke="#795b3c" stroke-width="1.6"/><path d="M2 5h${w-4}m-${w-4} 6h${w-4}m-${w-4} 6h${w-4}" stroke="#d7b487" stroke-width="2"/><path d="M2 1v${h-2}m${w-4} 0v-${h-2}" stroke="#765739" stroke-width="2.5"/></g>`;
const hay=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">${shadow(20,25,24,5)}<rect width="40" height="24" rx="7" fill="#d6ae57" stroke="#a38445" stroke-width="1.7"/><path d="M3 5l35 1M3 11l34 2M5 19l29-1" stroke="#efd38a" stroke-width="2"/><path d="M10 0v24M29 0v24" stroke="#ad8540" stroke-width="2.5"/></g>`;
const shingles=(x,y,w,n=4)=>repeat(n,i=>`<path d="M${x+i*4} ${y+i*10}h${w-i*8}" stroke="#7b5042" opacity=".25" stroke-width="1.6"/>`);
function coop(){
 return `<g data-art="chicken-coop">${shadow(100,140,94,12)}
 <path d="M34 104v32m89-32v32m39-32v32" stroke="#836245" stroke-width="8" stroke-linecap="round"/>
 <path d="M28 45h126l24 17v50H28Z" fill="#d9bc83" stroke="#896744" stroke-width="2.4"/><path d="M154 45l24 17v50h-24Z" fill="#b59565"/>${boards(28,53,126,57)}
 <path d="M29 47L83 9l83 38Z" fill="#e2c791" stroke="#896744" stroke-width="2"/><path d="M83 15v30M49 36h90" stroke="#b99969" stroke-width="1.5"/><path d="M16 48L83 2l83 21 27 30-34-3L84 16 31 54Z" fill="#a9664c" stroke="#765043" stroke-width="2.6"/><path d="M83 2l83 21 27 30-34-3L84 16Z" fill="#8c5543"/><path d="M32 42L84 8l71 33" fill="none" stroke="#e2a27b" stroke-width="3"/>
 <rect x="49" y="68" width="39" height="44" rx="3" fill="#63543c" stroke="#eee1b5" stroke-width="3"/><path d="M53 110h31l-22 30H31Z" fill="#b58a53" stroke="#7e6241" stroke-width="2"/><path d="M51 118h28m-35 8h29m-36 8h29" stroke="#e4c18a" stroke-width="2.6"/>
 ${glass(108,63,27,28)}<path d="M139 90h44l10 13v12h-54Z" fill="#b98c5c" stroke="#806343" stroke-width="2"/><path d="M136 90l25-12 31 12-9 6h-44Z" fill="#9c674f" stroke="#805742" stroke-width="2"/>
 ${hay(118,119,.65)}</g>`;
}
function sheepShelter(){
 return `<g data-art="sheep-shelter">${shadow(110,136,106,11)}
 <path d="M19 48l155-17 29 24v69H19Z" fill="#a1845b" stroke="#775d42" stroke-width="2"/><path d="M20 61H177v62H20Z" fill="#766345"/>${boards(21,62,155,60,12)}
 <path d="M177 38l26 17v69h-26Z" fill="#92754e" stroke="#70563c" stroke-width="2"/>
 <path d="M15 39L176 9l41 29-13 11-174 15L5 51Z" fill="#777d5f" stroke="#545c4d" stroke-width="2.5"/><path d="M15 39L176 9l41 29-174 30L5 51Z" fill="#899276"/><path d="M35 39L176 15m-127 35 142-25" stroke="#c2c5a3" stroke-width="2" opacity=".8"/>
 <path d="M27 58v71m62-78v77m87-87v87" stroke="#78563b" stroke-width="9" stroke-linecap="round"/><path d="M29 58v71m62-78v77m85-87v87" stroke="#c1a47a" stroke-width="3"/>
 <path d="M28 66l28-16m32 9L65 48m24 12 28-16m59 8-29-15" stroke="#92754f" stroke-width="5"/>
 <path d="M27 116q73-13 150-4l10 17H22Z" fill="#d6b775" opacity=".7"/>${hay(126,98,.8)}${hay(147,112,.7)}</g>`;
}
function shelter(id,portrait){
 if(id==='cow')return `<g data-art="dairy-barn">${portrait?barn(20,26,.56):barn(55,49,.67)}${portrait?hay(153,130,.7):hay(218,154,.75)}</g>`;
 const fn=id==='chicken'?coop:sheepShelter;
 return `<g transform="translate(${portrait?24:44} ${portrait?25:47}) scale(${portrait?.78:.93})">${fn()}</g>`;
}
function pen(id,h,owned,portrait){
 const w=h.w,q=h.h;
 const positions=portrait?[[265,135,1.05,1],[390,146,.9,-1],[472,114,.74,1]]:[[78,245,1,1],[198,273,.88,-1],[142,206,.72,1]];
 const posts=Math.floor((w-25)/20),mid=Math.floor(posts/2),tail=posts-mid-2;
 return `<g transform="translate(${h.x} ${h.y})" data-art="paddock-${id}">
 <path d="M7 16Q${w*.45} 4 ${w-9} 16L${w-5} ${q-24}Q${w*.5} ${q-8} 7 ${q-22}Z" fill="#a5be7e" stroke="#879f60" stroke-width="1.7"/>
 <path d="M14 28Q${w*.45} 9 ${w-16} 24L${w-12} ${q-28}Q${w*.5} ${q-17} 14 ${q-28}Z" fill="url(#lf-grass)"/>
 <path d="M25 ${q*.63}Q${w*.41} ${q*.51} ${w*.72} ${q*.72}T${w-25} ${q*.82}" fill="none" stroke="#c4c48c" stroke-width="13" opacity=".45"/>
 <g data-layer="rear-fence">${fence(12,4,posts,.77)}<path d="M12 24V${q-29}M${w-12} 24V${q-29}" stroke="#b99c6c" stroke-width="5"/><path d="M12 24V${q-29}M${w-12} 24V${q-29}" stroke="#dfc69a" stroke-width="1.8"/></g>
 <g data-layer="shelter">${shelter(id,portrait)}</g>
 <g data-layer="animals">${owned?positions.slice(0,id==='chicken'?3:2).map(([x,y,s,f])=>animal(id,x,y,s,f)).join(''):`<g transform="translate(${w*.63} ${q*.64})"><path d="M-23-15h46v23h-46Z" fill="#e5d3a9" stroke="#96724c" stroke-width="2"/><path d="M0 8v14m-16-28h32m-32 7h22" stroke="#ae9068" stroke-width="2"/></g>`}</g>
 <g transform="translate(${portrait?190:43} ${portrait?140:280})">${shadow(0,11,29,5)}<path d="M-28-7h56l-6 19h-44Z" fill="#a77e50" stroke="#735a42" stroke-width="2"/><ellipse cy="-7" rx="28" ry="6" fill="#d7bc74"/><path d="M-19-6l9-7m1 7 11-8m4 7 8-6" stroke="#f5d987" stroke-width="2"/></g>
 <g data-layer="front-fence">${fence(12,q-36,mid,.77)}${fence(12+(mid+2)*26*.77,q-36,tail,.77)}<path d="M${12+mid*26*.77} ${q-28}h40v16h-40Z" fill="#c39c69" stroke="#8b6c47" stroke-width="1.5"/><path d="M${12+mid*26*.77} ${q-28}l40 16" stroke="#ecd0a0" stroke-width="2"/></g></g>`;
}
const loaf=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-13 3q-5-12 7-15 15-5 20 6l-2 9Z" fill="#dba85b" stroke="#986a3b" stroke-width="1.3"/><path d="M-7-8l4 5m1-6 4 5m1-5 4 5" stroke="#fff0bb" stroke-width="1.6" stroke-linecap="round"/></g>`;
function brick(x,y,w,h){
 return `<g opacity=".35">${repeat(Math.floor(h/9),i=>`<path d="M${x} ${y+i*9}h${w}" stroke="#e5b695" stroke-width="1.5"/>${repeat(Math.floor(w/22),j=>`<path d="M${x+5+j*22+(i%2)*8} ${y+i*9}v9" stroke="#e5b695" stroke-width="1.3"/>`) }`)}</g>`;
}
const awning=(x,y,w,a,b)=>{
 const count=10,top=w/count,bottom=(w+20)/count;
 return `<g transform="translate(${x} ${y})">${repeat(count,i=>{
  const left=-10+i*bottom,color=i%2?b:a;
  return `<path d="M${i*top} 0h${top}L${left+bottom} 23H${left}Z" fill="${color}"/><path d="M${left} 23h${bottom}v6q${-bottom/2} 7 ${-bottom} 0Z" fill="${color}"/>`;
 })}<path d="M-10 23L0 0h${w}l10 23" fill="none" stroke="#8d7356" stroke-width="1.4"/></g>`;
};
function bakery(){
 return `<g data-art="bakery-building">${shadow(134,192,119,12)}
 <path d="M23 66h184l29 21v102H23Z" fill="#bc8465" stroke="#815b46" stroke-width="2.5"/><path d="M207 66l29 21v102h-29Z" fill="#9c7057"/>
 ${brick(27,73,176,113)}<path d="M28 184h175v5H28" fill="#87654a"/>
 <path d="M165 37V-2h28v54" fill="#af785c" stroke="#805644" stroke-width="2.5"/><path d="M161-3h37v8h-37Z" fill="#ca9270" stroke="#805644"/><g transform="translate(179 -5)">${repeat(3,i=>`<circle class="g05-smoke" cx="0" cy="-4" r="6" style="animation-delay:${-i*2.5}s" fill="#f8f2df" opacity="0"/>`)}</g>
 <path d="M95 12h95l49 59H95Z" fill="#a45c47"/><path d="M10 71L95 12h95l49 59-32 1-35-43H96L35 77Z" fill="#a25845" stroke="#75493c" stroke-width="3"/><path d="M95 12h95l49 59-32 1-35-43H96Z" fill="#8f4f43"/>${shingles(104,19,69,4)}
 <path d="M27 70L95 12l84 58Z" fill="#e1c99f" stroke="#906e4e" stroke-width="2"/><path d="M32 70h142M95 20v48M55 51h79" stroke="#99764d" stroke-width="2"/>
 <rect x="66" y="44" width="58" height="22" rx="3" fill="#f3dfae" stroke="#936c46" stroke-width="1.4"/><text x="95" y="59" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="12" fill="#6d4833">BAKERY</text>
 <path d="M150 184v-58a22 22 0 0144 0v58Z" fill="#775943" stroke="#e6cfaa" stroke-width="4"/><path d="M157 184v-56m11-13v69m11-69v69" stroke="#967356" stroke-width="2"/><circle cx="183" cy="151" r="2.6" fill="#e7c27a"/>
 <rect x="35" y="103" width="101" height="60" rx="3" fill="#6e7160" stroke="#e9d3ab" stroke-width="4"/><path d="M38 132h95M85 106v54" stroke="#e5c89e" stroke-width="2"/>${awning(39,83,92,'#c47759','#fff0c9')}
 ${loaf(51,140,.7)}${loaf(75,143,.7)}${loaf(98,140,.75)}${loaf(121,143,.62)}<path d="M32 161h109v8H32Z" fill="#9e7650" stroke="#74593d"/>
 ${crate(17,170,35,21)}${loaf(29,169,.72)}${loaf(43,168,.65)}
 <path d="M202 171h18l4 16h-26Z" fill="#977349" stroke="#6b543d"/><path d="M204 167l-6-10m12 10v-14m5 16 6-9" stroke="#7d945c" stroke-width="3" stroke-linecap="round"/>
 </g>`;
}
function churn(x,y,k=1){return `<g transform="translate(${x} ${y}) scale(${k})">${shadow(11,34,13,3)}<path d="M4 5h15l3 7v19q-11 6-22 0V12Z" fill="#b4c4ba" stroke="#69847e" stroke-width="1.5"/><ellipse cx="11.5" cy="5" rx="9" ry="3" fill="#dce4d3" stroke="#69847e"/><path d="M1 14h20M1 28h20" stroke="#dce4d3" stroke-width="2"/><path d="M7 4V0h10v4" stroke="#69847e" stroke-width="1.5" fill="none"/></g>`;}
const fruit=(x,y,color)=>`<circle cx="${x}" cy="${y}" r="4.5" fill="${color}" stroke="#98744d" stroke-width=".65"/>`;
function creamery(){
 return `<g data-art="creamery-building">${shadow(129,192,119,12)}
 <path d="M15 72h166l23 20v96H15Z" fill="#f2e1b8" stroke="#9b8863" stroke-width="2.3"/><path d="M181 72l23 20v96h-23Z" fill="#d1c4a0"/>
 <path d="M40 25h130l44 50H6Z" fill="#689896"/><path d="M6 73L40 25h130l44 50h-32l-25-37H44L22 78Z" fill="#689896" stroke="#4e7777" stroke-width="2.5"/><path d="M40 25h130l44 50h-32l-25-37H44Z" fill="#527f81"/><path d="M46 32h117m-125 12h136m-143 12h153" stroke="#a3c2b6" stroke-width="1.5" opacity=".7"/>
 <path d="M21 82h153" stroke="#faf1d1" stroke-width="4"/><rect x="27" y="93" width="140" height="27" rx="4" fill="#719a8b" stroke="#4e7772" stroke-width="1.5"/><text x="97" y="111" text-anchor="middle" font-family="Georgia,serif" font-size="13" font-weight="bold" fill="#fff4d4">CREAMERY</text>
 <rect x="30" y="130" width="130" height="42" rx="2" fill="#557a70" stroke="#e2d5af" stroke-width="3"/><path d="M35 138h120M94 131v39" stroke="#a3b6a0" stroke-width="2"/>
 ${awning(29,119,137,'#79a39a','#fff2cc')}<path d="M24 170h146v9H24Z" fill="#bc9161" stroke="#876647" stroke-width="1.5"/>
 <g transform="translate(110 166)"><path d="M-7-22H7L4 0h-8Z" fill="#d78ba5" stroke="#896b76" stroke-width="1.3"/><path d="M0-22l3-8h5" stroke="#f1e5c4" stroke-width="2" fill="none"/></g>
 <g transform="translate(136 166)"><path d="M-7-22H7L4 0h-8Z" fill="#e5bf6c" stroke="#9b8957" stroke-width="1.3"/><path d="M0-22l3-8h5" stroke="#f1e5c4" stroke-width="2" fill="none"/></g>
 <path d="M193 91h41l13 15v81h-54Z" fill="#d8d4ad" stroke="#9b8863" stroke-width="2"/><path d="M185 92l21-28 35 14 14 18h-19l-21-17-17 17Z" fill="#789d97" stroke="#4e7777" stroke-width="2"/>${glass(210,117,25,32)}<g transform="translate(214 86)"><circle r="12" fill="#d6dfce" stroke="#607b70" stroke-width="2"/><g class="g05-wheel" style="transform-origin:0px 0px"><path d="M0-9Q9-10 4-2L0 0Q10 9 2 5L0 0Q-9 10-5 2L0 0Q-10-9-2-5Z" fill="#6d9187"/><circle r="2.5" fill="#45695f"/></g></g>
 ${churn(211,155,.95)}${churn(184,164,.82)}
 ${crate(22,175,48,20)}${repeat(7,i=>fruit(27+i*6,174-i%2*3,i%2?'#d98170':'#d9b459'))}
 ${crate(75,181,39,16)}${repeat(5,i=>fruit(79+i*7,181-i%2*4,i%2?'#d9b459':'#88a260'))}
 </g>`;
}
function yarn(x,y,c){return `<g transform="translate(${x} ${y})"><circle r="8.5" fill="${c}" stroke="#8f7667" stroke-width="1"/><path d="M-6-5q11 1 11 10m-12-4q7 6 13 0" stroke="#f2d7bd" stroke-width="1.1" fill="none" opacity=".8"/></g>`;}
function textile(){
 return `<g data-art="textile-building">${shadow(128,191,118,12)}
 <path d="M23 69h201l24 20v99H23Z" fill="#d6bb91" stroke="#81684a" stroke-width="2.5"/><path d="M224 69l24 20v99h-24Z" fill="#b49b77"/>
 <path d="M59 8h128l50 64H17Z" fill="#7c8274"/><path d="M17 72L59 8h128l50 64h-30l-40-44H63L42 76Z" fill="#7c8274" stroke="#515f56" stroke-width="3"/><path d="M59 8h128l50 64h-30l-40-44H63Z" fill="#626f66"/><path d="M68 15h108m-100 10h109m-98 12h109" stroke="#b3b1a0" stroke-width="1.5" opacity=".7"/>
 <path d="M30 73L59 8l64 62Z" fill="#dac4a0" stroke="#825f44" stroke-width="2"/><path d="M59 12v60M38 55h69" stroke="#8e6c4a" stroke-width="4"/>
 <path d="M24 79h200M25 185h199M32 77v106m48-106v106m72-106v106m66-106v106" stroke="#916c4b" stroke-width="6"/><path d="M32 79l39 31M151 82l-31 33m97-34-32 25" stroke="#a4825e" stroke-width="3"/>
 <rect x="88" y="47" width="91" height="24" rx="3" fill="#f1e0bb" stroke="#8a6e4f" stroke-width="1.5"/><text x="133" y="63" text-anchor="middle" font-family="Georgia,serif" font-size="11" font-weight="bold" fill="#6a5948">WEAVING</text>
 ${glass(39,93,32,43)}<g transform="translate(55 115)"><circle r="12" fill="#d4b48a" stroke="#78583d" stroke-width="2"/><g class="g05-wheel" style="transform-origin:0px 0px"><path d="M-10 0H10M0-10V10M-7-7L7 7M-7 7L7-7" stroke="#78583d" stroke-width="2"/><circle r="3" fill="#78583d"/></g></g>${glass(160,92,48,52)}
 <path d="M87 184v-67h58v67Z" fill="#6f624d" stroke="#e1c7a0" stroke-width="4"/><path d="M94 116v68m12-68v68m12-68v68m12-68v68" stroke="#967a57" stroke-width="1.8"/>
 <path d="M159 90h57" stroke="#9d7b54" stroke-width="4"/>${repeat(3,i=>`<g transform="translate(${161+i*17} 92)"><path d="M0 0h15v49l-4 4-4-4-4 4-3-4Z" fill="${['#b9838f','#789f9c','#d6ad6c'][i]}" stroke="#866d5b" stroke-width="1.2"/><path d="M2 8h11M2 17h11M2 36h11" stroke="#f0d5ad" stroke-width="2" opacity=".85"/></g>`)}
 <path d="M34 158h41v27H34Z" fill="#ac8356" stroke="#775b3e" stroke-width="2"/><path d="M35 164h39m-39 6h39m-39 6h39" stroke="#d5b687" stroke-width="2"/>${yarn(43,157,'#aa849d')}${yarn(57,154,'#d6b374')}${yarn(70,159,'#84a7a1')}
 <path d="M178 171h38l-5 15h-28Z" fill="#bd9767" stroke="#816745"/><path d="M181 175h31m-29 5h27" stroke="#e5cc99" stroke-width="1.5"/>${yarn(188,169,'#f0dec1')}${yarn(204,169,'#e4cbb0')}
 </g>`;
}
function workshop(id,h,portrait){
 const fn={bakery,creamery,textile}[id];
 const x=portrait?29:16,y=portrait?15:55,k=portrait?.82:1;
 const w=h.w,q=h.h;
 return `<g transform="translate(${h.x} ${h.y})" data-art="workshop-${id}" data-working="false">
 <path d="M8 ${q*.58}Q${w*.18} ${q*.29} ${w*.66} ${q*.45}T${w-9} ${q*.67}L${w-5} ${q*.83}Q${w*.5} ${q*.96} 7 ${q*.83}Z" fill="#aabf85" opacity=".85"/>
 <path d="M${portrait?122:140} ${portrait?157:245}v${portrait?40:94}" stroke="#d9c498" stroke-width="${portrait?34:47}" stroke-linecap="round"/>
 <g transform="translate(${x} ${y}) scale(${k})">${fn()}</g>
 ${portrait?`<g transform="translate(350 119)">${shadow(0,32,71,8)}<path d="M-61-2h122v12H-61Z" fill="#b89062" stroke="#8a6947" stroke-width="2"/><path d="M-50 10v25m100-25v25" stroke="#8a6947" stroke-width="6"/>${id==='bakery'?loaf(-37,-4,1.35)+loaf(-8,-4,1.3)+loaf(24,-3,1.2):id==='creamery'?churn(-38,-37,1)+crate(-2,-22,46,19)+repeat(5,i=>fruit(3+i*8,-24,i%2?'#d48075':'#dfbc63')):yarn(-32,-10,'#a980aa')+yarn(-10,-10,'#dbb779')+yarn(16,-10,'#7caaa4')+yarn(40,-10,'#efd4c1')}</g>`:''}
 ${bush(portrait?w-22:26,q-38,.43)}${bush(w-30,q-42,.48)}</g>`;
}
const orchardPlot=r=>`<g data-art="orchard-plot" transform="translate(${r.x} ${r.y})"><path d="M12 25Q${r.w/2} 0 ${r.w-12} 25L${r.w-4} ${r.h-18}Q${r.w/2} ${r.h+4} 4 ${r.h-18}Z" fill="#a9bc81" stroke="#94ab70" stroke-width="1.5"/><ellipse cx="${r.w/2}" cy="${r.h-16}" rx="${r.w*.4}" ry="15" fill="#b5a27a" opacity=".45"/></g>`;
export function zoneLandscape(zone,layoutName,owned={}){
 const sc=ZONES[zone][layoutName],w=sc.w,h=sc.h,p=layoutName==='portrait';
 return `<svg class="scene" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" aria-hidden="true">${sceneDefs}
 <rect width="${w}" height="${h}" fill="url(#lf-sky)"/><circle cx="${w*.84}" cy="43" r="37" fill="#fff4cb" opacity=".8"/>
 <g class="cloud" fill="#fff9df" opacity=".78"><path d="M15 49q24-21 47-8q6-24 36-22q27-1 34 22q29-10 45 9q-10 17-37 17H39q-23 0-24-18Z"/></g>
 <path d="M0 135Q${w*.2} 10 ${w*.4} 92T${w*.75} 80T${w} 90V${h}H0Z" fill="#a6b8a1"/>
 <path d="M0 165Q${w*.2} 60 ${w*.45} 135T${w} 122V${h}H0Z" fill="url(#lf-field)"/><rect y="130" width="${w}" height="${h-130}" fill="url(#lf-grass)"/>
 ${repeat(p?9:14,i=>{const x=i*78+Math.sin(i*2.1)*9,y=(p?98:145)+Math.cos(i*1.5)*8,s=.43+(i%4)*.095;return (p?[1,3,5,6]:[1,4,7,10,12]).includes(i)?squirrelTree(x,y,s,i%2?1:-1,zone+'-'+i):tree(x,y,s);})}
 <path d="M0 ${p?742:520}Q${w*.5} ${p?710:486} ${w} ${p?742:520}" fill="none" stroke="#dfc99b" stroke-width="${p?46:61}" stroke-linecap="round"/>
 ${zone==='orchard'?'<g fill="none" stroke="#ddc697" stroke-width="14" opacity=".8">'+(p?'<path d="M300 138V748"/>':'<path d="M350 140V517M650 140V517M70 310H930"/>')+'</g>':''}
 ${sc.hotspots.map(r=>canTravel(zone,r.id)?gateArt(r.x,r.y,r.w,r.h,GRAPH[zone].indexOf(r.id)===1?0:180):zone==='orchard'?orchardPlot(r):(zone==='pasture'||zone==='fiber-pasture')?pen(r.id,r,owned[r.id],p):workshop(r.id,r,p)).join('')}
 ${p?bush(w/2,h-27,.8):[bush(340,h-32,.9),bush(665,h-28,.8)].join('')}
 </svg>`;
}
