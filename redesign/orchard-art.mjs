// Small authored SVG modules; shared between item icons and fruit-bearing trees.
const fruit={
 apple:'<path d="M0-25Q-15-35-17-19Q-18-4-7-2Q0-5 7-2Q18-5 17-20Q15-34 0-25Z" fill="#c85d50" stroke="#985047" stroke-width="1.5"/><path d="M0-25l2-10" stroke="#79553c" stroke-width="2"/><path d="M2-30q8-8 13-4-4 8-13 4" fill="#729b59"/>',
 peach:'<path d="M0-29Q-17-32-17-15Q-17-2 0 0Q17-2 17-15Q17-32 0-29Z" fill="#e6a16e" stroke="#bd795b" stroke-width="1.5"/><path d="M0-26Q-5-14 0-3" fill="none" stroke="#c67c65" stroke-width="1.5"/><path d="M0-29q12-11 17-5-7 8-17 5" fill="#779657"/>',
 lemon:'<path d="M-17-17Q-7-32 9-29L18-27 16-19Q15-4-4-3L-17-5-15-10Z" fill="#eac65a" stroke="#ad963e" stroke-width="1.5"/><path d="M-9-23q8-6 15-3" fill="none" stroke="#fff1b0" stroke-width="2"/>',
 cherry:'<path d="M-10-17Q-9-28 3-34Q13-23 11-14M3-34q9-8 16-4" stroke="#69854c" stroke-width="2" fill="none"/><circle cx="-10" cy="-10" r="9" fill="#b94b53" stroke="#8c3f48"/><circle cx="10" cy="-7" r="9" fill="#d16562" stroke="#8c3f48"/><path d="M-14-14l3-2m17 3 3-2" stroke="#f4ae9b" stroke-width="2" stroke-linecap="round"/>',
 mango:'<path d="M10-32Q25-21 11-6Q-3 7-13-5Q-25-22-7-30Q0-35 10-32Z" fill="#dfae52" stroke="#b08046" stroke-width="1.5"/><path d="M10-32Q26-22 11-6Q16-21 4-31" fill="#c87955"/><path d="M4-33q-8-5-15-4 6 8 15 4" fill="#789b58"/>',
 almond:'<path d="M-12-29Q1-21 1-11Q0 0-9-2Q-22-10-12-29ZM12-34Q25-20 14-5Q5 2 5-12Q4-20 12-34Z" fill="#c79d6b" stroke="#98734d" stroke-width="1.5"/><path d="M-12-24l3 17m22-22-4 20" stroke="#e7c8a0" stroke-width="2"/>'
};
const pie=c=>`<path d="M-19-18h38l-4 17h-30Z" fill="#b98149" stroke="#89603c" stroke-width="1.5"/><ellipse cy="-18" rx="20" ry="9" fill="${c}" stroke="#996a44" stroke-width="2"/><path d="M-16-22l22 10m-12-14 20 10m-20 4 20-10m-26 5 16-8" stroke="#f1cc88" stroke-width="3"/>`;
const glass=(c,leaf)=>`<path d="M-13-31h26L9-1H-9Z" fill="${c}" stroke="#84968a" stroke-width="1.6"/><path d="M-9-27h3l2 21h-3Z" fill="#fff0ca" opacity=".55"/><path d="M4-28l6-13h7" fill="none" stroke="#76966a" stroke-width="2"/><circle cx="-9" cy="-31" r="6" fill="${leaf}" stroke="#b7a050"/>`;
const goods={'apple-pie':pie('#b96a4d'),'cherry-pie':pie('#a84e55'),'peach-preserves':'<rect x="-12" y="-30" width="24" height="29" rx="5" fill="#d69766" stroke="#9a7755" stroke-width="1.5"/><rect x="-14" y="-34" width="28" height="6" rx="2" fill="#af7858"/><rect x="-9" y="-20" width="18" height="13" rx="2" fill="#f8e4b9"/><circle cy="-14" r="4.5" fill="#e6a16e"/>',lemonade:glass('#e8d778','#f7e28c'),'mango-smoothie':glass('#e1a35e','#d9a24e'),'almond-pastries':'<path d="M-19-6Q-18-25-5-24Q2-23 4-9L-2-2Z M0-6Q1-25 15-25Q23-21 19-7L12-2Z" fill="#d6a35e" stroke="#a67843" stroke-width="1.5"/><path d="M-12-18l4 5m-2-8 5 5m12-2 5 5m-2-8 4 4" stroke="#f9e1b0" stroke-width="2"/>'};
export const orchardItemArt=id=>fruit[id]||goods[id];
const crowns={
 apple:[[-32,-76,27,24],[0,-93,32,29],[33,-76,27,24],[0,-64,42,24]],
 peach:[[-33,-72,30,22],[-14,-91,27,25],[20,-91,28,25],[35,-70,30,21],[0,-65,36,23]],
 lemon:[[-25,-79,24,29],[8,-98,30,31],[31,-74,24,29],[0,-62,37,25]],
 cherry:[[-31,-83,31,26],[0,-103,27,28],[34,-83,31,25],[0,-67,45,24]],
 mango:[[-23,-84,25,33],[4,-112,26,31],[31,-86,24,30],[0,-61,36,24]],
 almond:[[-28,-76,22,31],[0,-100,23,36],[29,-76,23,31],[0,-61,28,23]]
};
const colors={apple:['#679153','#81a75d'],peach:['#789b60','#9bb674'],lemon:['#547e51','#729b5a'],cherry:['#68935d','#8aab6c'],mango:['#4d7950','#689b62'],almond:['#79945b','#a0b975']};
export function orchardTreeArt(id,stage){
 const [dark,light]=colors[id],c=crowns[id];
 const canopy=c.map(([x,y,rx,ry],i)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${i%2?light:dark}" stroke="${dark}" stroke-width="2"/><path d="M${x-rx*.56} ${y-ry*.36}q${rx*.45} ${-ry*.55} ${rx*.9} ${-ry*.25}" stroke="#d0dc9b" opacity=".45" stroke-width="2.5" stroke-linecap="round" fill="none"/>`).join('');
 const fruits=[[-31,-73],[-10,-99],[26,-79],[9,-57],[-25,-54],[30,-101]].map(([x,y])=>`<g transform="translate(${x} ${y}) scale(.42)">${fruit[id]}</g>`).join('');
 return `<svg class="orchard-tree" viewBox="0 0 220 156" aria-hidden="true"><g transform="translate(110 139)"><ellipse rx="69" ry="12" fill="#49613b" opacity=".22"/><ellipse cy="-1" rx="48" ry="8" fill="#b99b72" opacity=".7"/>${stage==='empty'?'<path d="M-27-5q27-13 54 0" stroke="#9d7851" stroke-width="2" fill="none"/><path d="M0-9v-25m0 3h23v13H0" stroke="#957451" stroke-width="2.5" fill="#eed9ac"/>':`<g transform="scale(${stage==='establishing'?.52:1})"><path d="M-8 0L-4-49-27-75l5-5L0-59 20-85l6 5L7-49 10 0Z" fill="#936a47" stroke="#795a40" stroke-width="1.5"/><path d="M-2-6v-34" stroke="#c49b6b" stroke-width="2" stroke-linecap="round"/><g class="orchard-canopy">${canopy}${stage==='ready'?fruits:''}</g></g>`}</g></svg>`;
}
