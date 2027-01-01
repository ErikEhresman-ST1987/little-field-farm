import {orchardItemArt} from './orchard-art.mjs';
// Native scene: fixed authored composition, local reusable geometry and stable crop anchors.
// No gameplay state or randomness in artwork; stage is supplied by the model.
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const use=(id,x,y,scale=1)=>`<use href="#${id}" transform="translate(${x} ${y}) scale(${scale})"/>`;
export const tree=(x,y,s=1)=>use('lf-tree',x,y,s);
export const bush=(x,y,s=1)=>use('lf-bush',x,y,s);
export const fence=(x,y,n,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 10H${n*26}M0 23H${n*26}" stroke="#b99c6c" stroke-width="6" stroke-linecap="round"/><path d="M0 8H${n*26}M0 21H${n*26}" stroke="#e1c995" stroke-width="3"/>${repeat(n+1,i=>`<path d="M${i*26-3} 33V1l3-5 3 5v32" fill="#d8bf8a" stroke="#8b7956" stroke-width="1"/>`)}</g>`;
const windows=(x,y,w=39,h=49)=>`<g transform="translate(${x} ${y})"><rect x="-4" y="-4" width="${w+8}" height="${h+8}" rx="3" fill="#704d3b"/><rect width="${w}" height="${h}" rx="2" fill="url(#lf-glass)"/><path d="M${w/2} 0v${h}M0 ${h/2}h${w}" stroke="#fff0c9" stroke-width="4"/><path d="M3 3h${w-6}l-${w*.65} ${h*.65}H3Z" fill="#fff" opacity=".17"/><path d="M-7 ${h+5}h${w+14}" stroke="#f0d5a1" stroke-width="6" stroke-linecap="round"/></g>`;
export function house(x=65,y=113,scale=1){return `<g transform="translate(${x} ${y}) scale(${scale})">
<ellipse cx="126" cy="189" rx="145" ry="21" fill="#3c5d3a" opacity=".25"/>
<path d="M16 74L200 74 238 56 238 164 200 182 16 182Z" fill="url(#lf-plaster)" stroke="#946a47" stroke-width="2"/>
<path d="M200 74L238 56V164L200 182Z" fill="#c9a576"/><path d="M15 79L96 11 202 78Z" fill="url(#lf-plaster)" stroke="#946a47" stroke-width="2"/><path d="M42 65h111M58 51h74M76 36h37" stroke="#c6a474" stroke-width="2"/><rect x="84" y="49" width="25" height="23" rx="10" fill="#86a8a0" stroke="#896044" stroke-width="3"/><path d="M96 50v21M85 60h23" stroke="#f7dfb2" stroke-width="2"/>${repeat(10,i=>`<path d="M18 ${88+i*9}h180" stroke="#d7b57e" opacity=".48"/>`)}
<path d="M96 0L134 -18 250 59 212 77Z" fill="#a85b48" stroke="#7b483b" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M119 15l38-18M142 31l38-18M165 46l38-18M188 61l38-18" stroke="#823f31" stroke-width="1.4" opacity=".55"/>
<path d="M2 77L96 0 212 77 200 87 96 17 14 89Z" fill="url(#lf-roof)" stroke="#7b483b" stroke-width="3" stroke-linejoin="round"/>
<path d="M151 27L169 38 185 30V-10L169-2 151-13Z" fill="#b47d5d" stroke="#774b3d" stroke-width="2"/>
<path d="M169-2L185-10V30L169 38Z" fill="#98634c" stroke="#774b3d"/>
<path d="M147-13l21-10 21 12-20 10Z" fill="#e4b58a" stroke="#815140" stroke-width="1.5"/>
<path d="M152 0l17 10 15-8M152 12l17 10 15-8" fill="none" stroke="#88543f" opacity=".6"/>
<g class="g02-smoke" aria-hidden="true">${repeat(3,i=>`<g transform="translate(169 -23)"><circle class="g02-puff" style="animation-delay:${-i*3}s" cx="0" cy="-5" r="5" fill="#f5f0df" opacity="0"/></g>`)}</g>
${windows(37,101,40,43)}${windows(147,101,35,43)}
<path d="M91 181v-47a23 23 0 0146 0v47Z" fill="#507b65" stroke="#6d4c38" stroke-width="4"/>
<path d="M97 180v-45a17 17 0 0134 0v45" fill="none" stroke="#b2c3a0" stroke-width="2"/><circle cx="126" cy="153" r="3" fill="#e6ba62"/>
<path d="M15 181H200v7H15Z" fill="#a28262"/><path d="M85 185h59l10 12H78Z" fill="#d4bd98" stroke="#9c8467"/>
<path d="M30 154h54l-6 17H35Z" fill="#ad6747"/><path d="M32 154h50" stroke="#d39c71" stroke-width="3"/>${repeat(6,i=>`<circle cx="${37+8*i}" cy="${151-i%2*4}" r="4" fill="${i%2?'#f9c25f':'#f1a5a0'}"/>`)}
<path d="M215 140v30l15-7v-30Z" fill="#866347"/><rect x="219" y="144" width="7" height="10" fill="#bed6bb"/>
</g>`;}
export function barn(x=680,y=105,scale=1){return `<g transform="translate(${x} ${y}) scale(${scale})">
<ellipse cx="131" cy="197" rx="143" ry="23" fill="#365635" opacity=".27"/>
<path d="M16 78L208 78 246 62V173L208 189H16Z" fill="url(#lf-barn)" stroke="#6d493a" stroke-width="2"/><path d="M207 78l39-16v111l-39 16Z" fill="#995246"/><path d="M16 83L51 25 109 0 168 25 207 83Z" fill="url(#lf-barn)" stroke="#6d493a" stroke-width="2"/><path d="M50 33v49M65 22v60M80 15v67M95 7v75M122 8v74M137 16v66M152 23v59M167 34v48" stroke="#783f37" opacity=".5" stroke-width="1.6"/>
${repeat(19,i=>`<path d="M${20+i*10} 82v104" stroke="#743a36" opacity=".47"/>`)}
<path d="M109-7L148-23 210 5 171 21Z" fill="#84958d" stroke="#45534d" stroke-width="2"/>
<path d="M171 21L210 5 257 64 218 80Z" fill="#546664" stroke="#45534d" stroke-width="2"/>
<path d="M5 80L47 21 109 -7 171 21 218 80 203 89 158 33 109 10 60 33 19 89Z" fill="url(#lf-barnroof)" stroke="#4c5360" stroke-width="3" stroke-linejoin="round"/>
<path d="M130 2l39-16M150 11l39-16M187 41l39-16M203 61l39-16" stroke="#45534d" stroke-width="1.5" opacity=".55"/>
<path d="M91 58h36v34H91Z" fill="#473e36" stroke="#e9c893" stroke-width="5"/><path d="M91 73h36M109 58v34" stroke="#e9c893" stroke-width="3"/>
<rect x="59" y="112" width="101" height="77" rx="2" fill="#82453b" stroke="#f0d4aa" stroke-width="6"/>
<path d="M110 112v77M62 115l46 70M108 115l-46 70M112 115l45 70M157 115l-45 70" stroke="#eac69d" stroke-width="5"/><path d="M104 150h12" stroke="#51372a" stroke-width="4"/>
<rect x="24" y="132" width="20" height="30" fill="#4e554d" stroke="#dfbd92" stroke-width="4"/>
<path d="M15 190h193" stroke="#89654b" stroke-width="7"/>
<g transform="translate(226 168)"><ellipse rx="17" ry="8" fill="#927641"/><path d="M-14-22h28l3 22h-34Z" fill="#b69451" stroke="#806d43"/><ellipse cy="-22" rx="14" ry="5" fill="#efd187"/><path d="M-15-15h30M-16-3h32" stroke="#80663e" stroke-width="3"/></g>
</g>`;}
export function stand(x=420,y=123,scale=1){return `<g transform="translate(${x} ${y}) scale(${scale})">
<ellipse cx="80" cy="112" rx="100" ry="14" fill="#365b38" opacity=".23"/>
<path d="M3 47h152v67H3Z" fill="#84593c"/><path d="M7 57h144v52H7Z" fill="#ba9162"/>${repeat(9,i=>`<path d="M${13+i*16} 59v50" stroke="#9b704a"/>`)}
<path d="M8 9v74M151 9v74" stroke="#795236" stroke-width="7"/>
<path d="M-4 17L12-3H147l17 20v22H-4Z" fill="#fff1cc" stroke="#a55a48" stroke-width="2"/>
${repeat(7,i=>`<path d="M${3+i*24} 17l${i===0?9:0}-20h12l${i===6?9:0} 20v17q-9 13-20 0V17Z" fill="#bd6650" opacity=".93"/>`)}
<g class="g02-awning"><path d="M-5 40q9 8 18 0 12 8 24 0 12 8 24 0 12 8 24 0 12 8 24 0 12 8 24 0 13 8 31 0" stroke="#a55a48" stroke-width="2" fill="none"/></g>
<path d="M-2 77h162" stroke="#614632" stroke-width="8"/><path d="M-2 73h162" stroke="#e0bd85" stroke-width="5"/>
${repeat(3,i=>`<g transform="translate(${13+i*48} 64)"><path d="M0 0h37l-3 11H3Z" fill="#9e7140" stroke="#72512d"/>${repeat(5,j=>`<circle cx="${5+j*7}" cy="${-2-j%2*4}" r="5" fill="${['#db7658','#72a352','#eda94e'][i]}" stroke="#654b37" stroke-width=".5"/>`)}</g>`)}
<rect x="45" y="85" width="69" height="18" rx="2" fill="#f2e2b7" stroke="#8d613b"/><path d="M54 94h50" stroke="#83663f" stroke-width="2" stroke-dasharray="5 3"/>
</g>`;}
export function board(x=652,y=292,scale=1){return `<g transform="translate(${x} ${y}) scale(${scale})"><ellipse cx="37" cy="50" rx="43" ry="11" fill="#425b36" opacity=".25"/><path d="M5 49V-5M65 49V-5" stroke="#84623c" stroke-width="7"/><rect x="-5" y="-37" width="81" height="63" rx="4" fill="#95663f" stroke="#65472d" stroke-width="2"/><path d="M-12-38L35-53 83-38Z" fill="#ad6449" stroke="#78452f" stroke-width="2"/><rect x="3" y="-29" width="65" height="47" rx="2" fill="#e2c991"/><path d="M10-23l22 1 2 30-23 1Z" fill="#fff1cb"/><path d="M38-15l22-4 5 24-23 3Z" fill="#f7e7b3"/><path d="M14-15h14m-14 6h14m-13 6h11m26-7l10-2m-10 8l10-2" stroke="#8c7955" stroke-width="1.6"/><circle cx="21" cy="-22" r="2" fill="#aa4e43"/><circle cx="48" cy="-14" r="2" fill="#aa4e43"/></g>`;}
function arrival(x=344,y=309){return `<g transform="translate(${x-50} ${y-5})"><ellipse rx="42" ry="10" fill="#45683d" opacity=".23"/><path d="M-31-23h62v11h-62Z" fill="#a27847" stroke="#735332" stroke-width="2"/><path d="M-25-45h50v14h-50Z" fill="#bd9360" stroke="#735332" stroke-width="2"/><path d="M-24-32V0M24-32V0" stroke="#735332" stroke-width="5"/></g><g transform="translate(${x} ${y})"><ellipse rx="17" ry="6" fill="#415d3b" opacity=".28"/><path d="M-7-24L-10-3M7-24L11-3" stroke="#584839" stroke-width="7" stroke-linecap="round"/><path d="M-11-50Q0-55 11-50l4 29H-15Z" fill="#8a6961" stroke="#5b5146" stroke-width="1.5"/><path d="M-10-47l-8 18" stroke="#bc987b" stroke-width="6" stroke-linecap="round"/><g class="g04-wave" style="transform-origin:10px -47px"><path d="M10-47l8 15" stroke="#bc987b" stroke-width="6" stroke-linecap="round"/></g><path d="M-9-40h18l4 17h-26Z" fill="#e7d5aa"/><g class="g04-glance" style="transform-origin:0px -49px"><ellipse cy="-60" rx="10" ry="12" fill="#d4aa87"/><path d="M-11-60q-3-16 11-16 12 0 11 16l-10-7Z" fill="#694c3f"/></g><path d="M-10-2h-5M11-2h6" stroke="#4b4238" stroke-width="5" stroke-linecap="round"/></g>`;}
export function gateArt(x,y,w,h,direction=0){
 return `<g transform="translate(${x} ${y}) scale(${w/120} ${h/100})"><path d="M5 100Q22 65 12 0h95q-10 65 8 100Z" fill="#d9c498"/><ellipse cx="60" cy="71" rx="54" ry="10" fill="#6b6844" opacity=".22"/><path d="M12 63V15l6-7 6 7v48M96 63V15l6-7 6 7v48" fill="#d8b582" stroke="#8e6848" stroke-width="3"/><path d="M24 26h72v32H24Z" fill="#b88b5d" stroke="#765538" stroke-width="2"/><path d="M24 32h72M24 53h72M27 27l66 31M37 28v29m15-29v29m15-29v29m15-29v29" stroke="#e5c48f" stroke-width="3"/><circle cx="88" cy="42" r="3" fill="#664c36"/><path transform="rotate(${direction} 60 78)" d="M52 78h16m-8-8 8 8-8 8" stroke="#8a6846" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}
// Logical coordinates for artwork and native HTML hit targets share one viewBox.
// Frontmost target appears last (the board overlaps the barn's lower-left corner).
const hot=(id,label,x,y,w,h)=>({id,label,x,y,w,h});
export const SCENES={
 wide:{w:1000,h:650,plots:Array.from({length:6},(_,i)=>({x:120+i%3*260,y:372+Math.floor(i/3)*122,w:240,h:111})),hotspots:[
  hot('house','Farmhouse',65,94,250,218),hot('stand','Farm stand',409,115,183,130),hot('barn','Storage barn',680,92,263,217),hot('arrival','Neighbors',316,217,93,129),hot('event','Event board',620,234,117,119),hot('pasture','Pasture',4,315,110,105)]},
 portrait:{w:600,h:980,plots:Array.from({length:6},(_,i)=>({x:28+i%2*286,y:464+Math.floor(i/2)*130,w:258,h:119})),hotspots:[
  hot('house','Farmhouse',25,87,249,207),hot('barn','Storage barn',317,86,250,208),hot('stand','Farm stand',205,299,190,134),hot('arrival','Neighbors',27,315,147,117),hot('event','Event board',445,312,122,120),hot('pasture','Pasture',215,866,170,110)]}
};
export const PLOT_POS=SCENES.wide.plots;
export const sceneDefs=`<defs>
<linearGradient id="lf-sky" x2="0" y2="1"><stop stop-color="#97c9d1"/><stop offset=".9" stop-color="#e8e9bf"/></linearGradient>
<linearGradient id="lf-field" x2=".25" y2="1"><stop stop-color="#b6c47d"/><stop offset="1" stop-color="#6f9959"/></linearGradient>
<linearGradient id="lf-treeleaf" x2=".8" y2="1"><stop stop-color="#c0cf73"/><stop offset=".55" stop-color="#789e56"/><stop offset="1" stop-color="#416b43"/></linearGradient>
<linearGradient id="lf-roof" x2=".5" y2="1"><stop stop-color="#d88665"/><stop offset="1" stop-color="#a44e41"/></linearGradient>
<linearGradient id="lf-plaster" x2="1" y2=".4"><stop stop-color="#fff1c9"/><stop offset="1" stop-color="#dfbe89"/></linearGradient>
<linearGradient id="lf-barn" x2="0" y2="1"><stop stop-color="#cb7763"/><stop offset="1" stop-color="#a44d45"/></linearGradient>
<linearGradient id="lf-barnroof" x2=".5" y2="1"><stop stop-color="#b2beb1"/><stop offset="1" stop-color="#596c69"/></linearGradient>
<linearGradient id="lf-glass" x2="0" y2="1"><stop stop-color="#b8ddd4"/><stop offset="1" stop-color="#578a88"/></linearGradient>
<pattern id="lf-grass" width="46" height="35" patternUnits="userSpaceOnUse"><path d="M5 22l3-5 1 5m18-8 2-4 2 4m10 12 2-5" stroke="#3c693d" stroke-width="1.1" fill="none" opacity=".25"/><circle cx="18" cy="28" r="1.4" fill="#e8d892" opacity=".42"/></pattern>
<clipPath id="lf-squirrel-ground" clipPathUnits="userSpaceOnUse"><rect x="-100" y="-27" width="200" height="75"/></clipPath><g id="lf-tree"><ellipse cx="0" cy="4" rx="37" ry="10" fill="#365b35" opacity=".23"/><path d="M-7 0l3-48h9l5 48Z" fill="#916443" stroke="#705039" stroke-width="2"/><path d="M1-18l-15-24M4-20l14-22" stroke="#795438" stroke-width="4"/><g class="wind"><path d="M-47-42Q-62-59-44-75Q-48-94-27-103Q-17-123 3-113Q27-124 41-99Q63-94 56-74Q72-52 50-39Q43-20 17-27Q-8-15-24-30Q-44-24-47-42Z" fill="url(#lf-treeleaf)" stroke="#60824a" stroke-width="1.6"/><path d="M-35-83q-1-17 19-20M3-105q19-7 28 10M-38-52q15 12 26 3M13-67q16-10 28 4" fill="none" stroke="#c5d77f" stroke-width="4" opacity=".55" stroke-linecap="round"/><path d="M-18-36q13 7 27-4 19 7 31-6" fill="none" stroke="#476e43" stroke-width="4" opacity=".5"/></g></g>
<g id="lf-bush"><ellipse rx="29" ry="9" fill="#3c6338" opacity=".2"/><g class="g02-bush"><path d="M-28 1q-9-23 7-27q9-15 23-4q15-14 27 0q15 5 8 29Z" fill="url(#lf-treeleaf)" stroke="#62854d"/><path d="M-23-13q10-12 19-7m9-4q12-5 19 5" stroke="#ccda8c" stroke-width="3" fill="none" opacity=".7"/></g></g>
</defs>`;

export function squirrelTree(x,y,s,side,id){
 return `<g transform="translate(${x} ${y}) scale(${s})"><use href="#lf-tree"/><g clip-path="url(#lf-squirrel-ground)"><g transform="scale(${side} 1)"><g class="g06-route" data-squirrel-route="${id}"><g transform="scale(.82)">
 <path d="M-5-5C-20-2-30-16-23-29C-17-40-4-34-8-24C-12-17-19-24-17-17Q-16-10-5-12Z" fill="#a66b3c" stroke="#754b30" stroke-width="1.4"/>
 <path d="M-21-26Q-26-14-13-9" fill="none" stroke="#d49a5c" stroke-width="2.5" stroke-linecap="round"/>
 <ellipse cx="0" cy="-7" rx="11" ry="8" fill="#b97c46" stroke="#795033"/><ellipse cx="5" cy="-5" rx="5" ry="6" fill="#e8c79c"/>
 <circle cx="10" cy="-14" r="7" fill="#bd834d" stroke="#795033"/><path d="M6-19Q3-30 10-24L12-19M13-20Q15-27 18-22L17-17" fill="#a66b3c" stroke="#795033"/>
 <circle cx="13" cy="-15" r="1.6" fill="#30271f"/><circle cx="17" cy="-11" r="1.5" fill="#493426"/><path d="M-6 0h8m6-7 6 3" stroke="#795033" stroke-width="2.5" stroke-linecap="round"/>
 </g></g></g></g></g>`;
}

export function landscape(layout='wide'){const sc=SCENES[layout];return `<svg class="scene" viewBox="0 0 ${sc.w} ${sc.h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
${sceneDefs}
${layout==='portrait'?`<rect width="600" height="980" fill="url(#lf-sky)"/>
<circle cx="510" cy="46" r="35" fill="#fff4cb" opacity=".78"/>
<g class="cloud" fill="#fff9df" opacity=".76"><path d="M12 42q24-21 47-8q6-24 36-22q27-1 34 22q29-10 45 9q-10 17-37 17H36q-23 0-24-18Z"/></g>
<path d="M0 130Q100 33 216 84T410 80Q513 27 600 100V260H0Z" fill="#a6b8a1"/>
<path d="M0 167Q112 96 235 138T446 105Q520 65 600 130V270H0Z" fill="#89ad82"/>
<path d="M0 208Q124 131 290 184T600 156V980H0Z" fill="url(#lf-field)"/>
<rect y="185" width="600" height="795" fill="url(#lf-grass)"/>
<g opacity=".9">${repeat(9,i=>tree(12+i*73,176+Math.sin(i*1.6)*12,.4+(i%3)*.05))}</g>
<path d="M-10 291Q150 273 300 292T610 286M-10 423Q160 392 300 415T610 419" fill="none" stroke="#c0a879" stroke-width="51" opacity=".35"/>
<path d="M-10 287Q150 269 300 288T610 282M-10 419Q160 388 300 411T610 415" fill="none" stroke="#e3cfa0" stroke-width="42"/>
<path d="M300 288Q320 347 300 411V853" fill="none" stroke="#dcc28b" stroke-width="26" opacity=".7"/>
${squirrelTree(12,268,.75,1,"left")}${squirrelTree(589,271,.74,-1,"right")}${squirrelTree(293,240,.62,1,"center")}
${house(31,104,.92)}${barn(324,101,.92)}
${bush(18,304,.55)}${bush(584,306,.6)}
${fence(27,304,4,.62)}${fence(449,304,4,.62)}
${stand(219,305,1.05)}${arrival(121,414)}${board(466,373)}
<path d="M15 443Q300 435 585 443L591 856Q300 868 9 856Z" fill="#66894e" opacity=".55"/>
<path d="M20 448Q300 440 580 448L585 852Q300 861 15 852Z" fill="#a1b879" stroke="#e1db9e" stroke-width="3"/>
${repeat(14,i=>{const x=20+i*43,y=867+Math.sin(i*2)*4;return `<g transform="translate(${x} ${y})"><g class="g02-flower" style="animation-delay:${-(i%7)*.8}s"><path d="M0 0l-4-11m4 11 4-15" stroke="#487247" stroke-width="2"/><circle cx="-4" cy="-11" r="3" fill="#f2d47c"/><circle cx="4" cy="-15" r="3.5" fill="${i%2?'#f2d47c':'#d8959f'}"/></g></g>`;})}
<g transform="translate(414 65)"><g class="g02-birds" fill="none" stroke="#576d62" stroke-width="2.5" stroke-linecap="round"><path d="M0 0q7-7 14 0q7-7 14 0m15 8q5-5 10 0q5-5 10 0"/></g></g>
`:`<rect width="1000" height="650" fill="url(#lf-sky)"/>
<circle cx="838" cy="52" r="39" fill="#fff4cb" opacity=".78"/>
<g class="cloud" fill="#fff9df" opacity=".76"><path d="M15 49q24-21 47-8q6-24 36-22q27-1 34 22q29-10 45 9q-10 17-37 17H39q-23 0-24-18Z"/></g>
<g class="cloud late" fill="#fff9ea" opacity=".66"><path d="M520 35q22-20 43-5q18-27 47-13q17 3 23 21q35-9 50 13H515Z"/></g>
<path d="M0 155Q109 63 216 111T410 90Q529 19 661 111T1000 87V245H0Z" fill="#a6b8a1"/>
<path d="M0 181Q148 108 270 151T537 125Q671 80 811 139T1000 116V270H0Z" fill="#89ad82"/>
<path d="M0 204Q145 137 282 198T548 166Q757 105 1000 174V650H0Z" fill="url(#lf-field)"/>
<path d="M0 207Q131 157 247 176T487 175Q722 121 1000 179" stroke="#d8df9a" stroke-width="7" fill="none" opacity=".6"/>
<rect y="193" width="1000" height="457" fill="url(#lf-grass)"/>
<g opacity=".9">${repeat(15,i=>tree(12+i*72,176+Math.sin(i*1.6)*14,.42+(i%3)*.05))}</g>
<path d="M0 312Q176 258 305 290T534 314Q741 231 1000 286" fill="none" stroke="#b6a274" stroke-width="66" opacity=".4"/>
<path d="M0 306Q176 252 305 284T534 308Q741 225 1000 280" fill="none" stroke="#e3cfa0" stroke-width="54" stroke-linecap="round"/>
<path d="M499 240Q480 284 502 326T505 615" fill="none" stroke="#dcc28b" stroke-width="36" opacity=".83"/>
<path d="M0 341Q130 317 224 340M775 333q120-35 225-12" fill="none" stroke="#d2b488" stroke-width="2" stroke-dasharray="11 17"/>
${squirrelTree(43,257,.95,1,"left")}${squirrelTree(964,264,1.03,-1,"right")}${squirrelTree(352,225,.62,1,"center-left")}${squirrelTree(639,226,.6,-1,"center-right")}
${fence(0,264,2,.9)}${fence(335,244,3,.8)}${fence(580,242,3,.8)}${fence(940,264,3,.8)}
${house()}${stand()}${barn()}
${bush(47,314,.7)}${bush(341,296,.55)}${bush(951,316,.75)}
${arrival()}
${board()}
<path d="M82 349Q500 342 918 349L965 611Q500 638 35 611Z" fill="#66894e" opacity=".54"/>
<path d="M98 353Q500 344 902 353L933 609Q500 628 67 609Z" fill="#a1b879" stroke="#e1db9e" stroke-width="3"/>

${repeat(22,i=>{const x=20+i*45,y=622+Math.sin(i*2)*8;return `<g transform="translate(${x} ${y})"><g class="g02-flower" style="animation-delay:${-(i%7)*.8}s"><path d="M0 0l-4-11m4 11 4-15" stroke="#487247" stroke-width="2"/><circle cx="-4" cy="-11" r="3" fill="${i%3?'#f2d47c':'#f7ead2'}"/><circle cx="4" cy="-15" r="3.5" fill="${i%2?'#f2d47c':'#d8959f'}"/></g></g>`;})}
<g transform="translate(760 65)"><g class="g02-birds" fill="none" stroke="#576d62" stroke-width="2.5" stroke-linecap="round"><path d="M0 0q7-7 14 0q7-7 14 0m15 8q5-5 10 0q5-5 10 0"/></g></g>
`}
${gateArt(sc.hotspots.at(-1).x,sc.hotspots.at(-1).y,sc.hotspots.at(-1).w,sc.hotspots.at(-1).h,layout==='portrait'?90:180)}
</svg>`;}

const leaf=(x,y,angle,color,scale=1)=>`<path d="M0 0Q-13-17 0-24Q15-15 0 0Z" transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})" fill="${color}" stroke="#49623a" stroke-width=".7"/>`;
function plant(id,stage){
 const green='#6c994b',light='#9dbd61',dark='#46774b';
 if(stage===1)return `<path d="M0 0v-11" stroke="#5c7c42" stroke-width="2"/>${leaf(0,-6,-55,light,.45)}${leaf(0,-8,55,green,.45)}`;
 if(id==='passionfruit')return `<path d="M-16 0Q-15-29 0-25Q18-23 14 0M0-2V-29" fill="none" stroke="#52764a" stroke-width="2"/>${leaf(-10,-8,-60,green,.85)}${leaf(0,-10,25,light,.9)}${leaf(13,-9,65,dark,.8)}${stage===3?'<ellipse cx="-9" cy="-11" rx="9" ry="10" fill="#82558e" stroke="#633c70"/><ellipse cx="10" cy="-20" rx="8" ry="9" fill="#9a629b" stroke="#633c70"/><ellipse cx="8" cy="-23" rx="2" ry="3" fill="#d0a9cd"/>':''}`;
 if(id==='wheat')return repeat(stage===3?4:3,i=>{const x=-10+i*7,y=-23-(i%2)*7;return `<g transform="translate(${x} 0)"><path d="M0 1Q-2-12 ${i-2} ${y}" stroke="${stage===3?'#ae8a3e':green}" stroke-width="2"/>${leaf(0,-8,-47,stage===3?'#c6ae5b':green,.55)}${stage===3?repeat(5,j=>`<ellipse cx="${(j%2?3:-3)+i-2}" cy="${y+j*3}" rx="3" ry="5" transform="rotate(${j%2?25:-25} ${(j%2?3:-3)+i-2} ${y+j*3})" fill="#e0bb62" stroke="#b79648" stroke-width=".5"/>`):leaf(i-2,y,14,light,.55)}</g>`;});
 if(id==='strawberry')return `${leaf(0,0,-64,dark,.9)}${leaf(0,-2,60,green,.9)}${leaf(0,-4,-7,light,.85)}${stage===3?[-10,6,15].map((x,i)=>`<g transform="translate(${x} ${-4-i%2*7})"><path d="M-6-2Q0-7 6-2Q7 4 0 10Q-7 4-6-2Z" fill="#d75550" stroke="#a34637"/><path d="M-5-3L0 0 5-3" fill="none" stroke="#568448" stroke-width="2"/><path d="M0 3l1 3m-4-3 1 2" stroke="#f9ca8c" stroke-width="1"/></g>`).join(''):''}`;
 if(id==='pineapple')return `${[-77,-47,44,77].map(a=>leaf(0,0,a,dark,1)).join('')}${stage===3?`<ellipse cy="-15" rx="11" ry="15" fill="#e2b75a" stroke="#ab8541"/><path d="M-9-23l18 19M-11-14l12 12M-4-28l14 15M9-23L-9-4M11-14L-1-2M4-28l-14 15" stroke="#b38d3f" stroke-width="1"/>${[-30,0,30].map(a=>leaf(0,-28,a,green,.5)).join('')}`:leaf(0,-7,0,light,1)}`;
 if(id==='chard')return [-66,-34,0,37,64].map((a,i)=>`<g transform="rotate(${a})"><path d="M0-8Q-15-17-8-29Q1-39 10-28Q15-15 0-8Z" fill="${i%2?dark:green}" stroke="#527a45" stroke-width=".8"/><path d="M0 0v-26" stroke="${['#d96c68','#f3cd58','#e6a8ae'][i%3]}" stroke-width="2.8"/></g>`).join('');
 if(id==='squash')return `${[-85,-42,45,86].map(a=>leaf(0,0,a,green,1.1)).join('')}${stage===3?'<path d="M-14-1Q-20-9-11-14Q-6-18-1-12L13-17Q20-10 13-5L-2 2Q-8 5-14-1Z" fill="#f0c860" stroke="#b99542"/><path d="M12-17l4-4" stroke="#698444" stroke-width="3"/>':''}`;
 return `<path d="M-10 0q-7-10 0-23l4-2 5 11 5-18 5 1 1 21 9-13 4 3q-1 12-14 20Z" fill="#57926b" stroke="#3e7353"/><path d="M-8-4v-12m13 10v-18m7 20 7-10" stroke="#a8c989"/>${stage===3?'<ellipse cx="8" cy="-10" rx="12" ry="10" fill="#c84c83" stroke="#843962"/><path d="M-1-13l-5-5 8 2m8-4 3-5 2 8m6 2 6 2-7 3m-4 7 2 5-7-5" stroke="#a8bd62" stroke-width="2.5" fill="none"/>':''}`;
}
export function plotArt(id,stage){
 const plants=stage?repeat(8,i=>`<g transform="translate(${45+(i%4)*50} ${44+Math.floor(i/4)*35}) scale(${stage===1?.88:1.07})"><ellipse rx="17" ry="5" fill="#473727" opacity=".22"/>${plant(id,stage)}</g>`):'';
 return `<svg viewBox="0 0 240 111" aria-hidden="true"><path d="M10 11Q120 1 230 11L238 92Q120 106 2 92Z" fill="#735636" opacity=".36"/><path d="M7 5Q120-1 233 5L239 88Q120 99 1 88Z" fill="#906340" stroke="#6d5336" stroke-width="2"/><path d="M13 11Q120 4 227 11L231 80Q120 90 9 80Z" fill="#a77b4d"/>${repeat(4,i=>`<path d="M${32+i*56} 13l${-5+i*3} 65" stroke="#725334" stroke-width="10" opacity=".43" stroke-linecap="round"/><path d="M${26+i*56} 15l${-5+i*3} 63" stroke="#c39460" stroke-width="3.5" opacity=".76" stroke-linecap="round"/>`)}${plants}</svg>`;
}
const goodsArt={
 'orchard-crumble':'<path d="M-18-17H18L12-2H-12Z" fill="#bc8151" stroke="#835738" stroke-width="2"/><ellipse cy="-17" rx="18" ry="7" fill="#e2b36e"/><path d="M-13-18l5-3 4 4 5-4 4 4 5-3 4 3" fill="none" stroke="#ac7847" stroke-width="3" stroke-linecap="round"/>',
 'peach-tart':'<ellipse cy="-5" rx="19" ry="6" fill="#a96c3a"/><ellipse cy="-10" rx="19" ry="9" fill="#f0bd68" stroke="#b67d43" stroke-width="3"/><path d="M-12-10q5-10 11 0m-1 0q5-10 11 0m-12 3q5-8 11 0" fill="none" stroke="#d67c55" stroke-width="4" stroke-linecap="round"/>',
 eggs:'<ellipse cx="-8" cy="-13" rx="7" ry="10" fill="#fff2d1" stroke="#bca983"/><ellipse cx="7" cy="-17" rx="8" ry="11" fill="#e4c69a" stroke="#bba076"/>',
 milk:'<path d="M-8-30h16v6l5 9v14h-26v-14l5-9Z" fill="#fff9e7" stroke="#86a4a3" stroke-width="2"/><path d="M-8-30h16v6H-8Z" fill="#8db4b6"/><rect x="-10" y="-14" width="20" height="9" fill="#a2c3bb"/>',
 wool:'<g fill="#f9f1df" stroke="#c2bba4"><circle cx="-9" cy="-12" r="9"/><circle cx="2" cy="-19" r="12"/><circle cx="11" cy="-9" r="9"/><circle cx="-3" cy="-6" r="10"/></g>',
 bread:'<path d="M-19-6Q-21-21-3-27Q16-28 19-13L16-3Q0 1-19-6Z" fill="#bd8546" stroke="#84613b" stroke-width="2"/><path d="M-12-20l8 6m1-10 8 6m1-6 8 7" stroke="#f4d18c" stroke-width="3" stroke-linecap="round"/>',
 pie:'<ellipse cy="-8" rx="19" ry="7" fill="#97653f"/><path d="M-19-12l5 12h28l5-12" fill="#c79558" stroke="#92633c"/><ellipse cy="-12" rx="19" ry="8" fill="#c96252" stroke="#ebc087" stroke-width="4"/><path d="M-14-15l22 7m-12-11 19 9m-27 1 18-11" stroke="#e5b676" stroke-width="3"/>',
 cheese:'<path d="M-18-8L3-28 19-13V0H-18Z" fill="#e7b954" stroke="#b38a3f" stroke-width="2"/><path d="M-18-8l37-5M-18-8v8" stroke="#f7d57b" stroke-width="2"/><circle cx="3" cy="-5" r="3" fill="#c99744"/><circle cx="11" cy="-16" r="2" fill="#bb9348"/>',
 fritters:'<ellipse cy="-3" rx="22" ry="6" fill="#e7ebe1" stroke="#9ba99b"/><ellipse cx="-8" cy="-10" rx="10" ry="7" fill="#dca65e" stroke="#a7733c"/><ellipse cx="8" cy="-13" rx="11" ry="7" fill="#c7904c" stroke="#a7733c"/><path d="M-11-13l9-2m7-2 7-2" stroke="#74954c" stroke-width="3"/>',
 yarn:'<circle cy="-14" r="15" fill="#b68b9d" stroke="#846377" stroke-width="2"/><path d="M-11-22q20 5 18 19m-15-24q20 4 22 19m-28-7q15 10 20 8m-16 4q17-13 24-13" stroke="#e4c4ce" stroke-width="2" fill="none"/>',
 mohair:'<path d="M-16-3q-10-12 0-19 3-10 13-6 12-8 20 4 9 8 1 19-15 9-34 2Z" fill="#eee2ca" stroke="#b7a283" stroke-width="2"/><path d="M-12-18q10 10 3 13m5-20q10 8 4 16m6-17q9 8 3 15" stroke="#c7b08f" fill="none" stroke-width="2"/>',
 'alpaca-fleece':'<path d="M-18-8q-8-10 2-15 8-10 15-5 8-7 15 1 10 0 8 13 5 11-8 12-20 4-32-6Z" fill="#d6ab83" stroke="#9b795b" stroke-width="2"/><path d="M-13-19q10-6 12 3t-8 9m12-17q10 0 8 10" stroke="#b58763" fill="none" stroke-width="2"/>',
 'mohair-yarn':'<circle cy="-14" r="15" fill="#dbc29d" stroke="#9b805f" stroke-width="2"/><path d="M-11-22q20 5 18 19m-15-24q20 4 22 19m-28-7q15 10 20 8" stroke="#faf0d7" stroke-width="2" fill="none"/>',
 'alpaca-yarn':'<circle cy="-14" r="15" fill="#af805c" stroke="#795638" stroke-width="2"/><path d="M-11-22q20 5 18 19m-15-24q20 4 22 19m-28-7q15 10 20 8" stroke="#e2b790" stroke-width="2" fill="none"/>',
 'knitted-hat':'<path d="M-15-9v-9q0-13 15-13t15 13v9Z" fill="#7a9e93" stroke="#54766e" stroke-width="2"/><circle cy="-32" r="4" fill="#d8b787"/><rect x="-17" y="-13" width="34" height="11" rx="3" fill="#d6b887" stroke="#8f7654" stroke-width="2"/><path d="M-8-25v11m8-13v13m8-11v11" stroke="#b4c8ae" stroke-width="2"/>',
 'mohair-sweater':'<path d="M-9-30l-11 7 7 15 6-5V0H7v-13l6 5 7-15-11-7-4 4H-5Z" fill="#c28288" stroke="#8b5b66" stroke-width="2"/><path d="M-6-26q6 6 12 0M-6-6H6m-6-17v14" stroke="#e4b7b1" stroke-width="2" fill="none"/>',
 'alpaca-blanket':'<path d="M-16-31h32V-1h-32Z" fill="#caa373" stroke="#86694c" stroke-width="2"/><path d="M-13-25h26m-26 7h26m-26 7h26" stroke="#786f87" stroke-width="4"/><path d="M-13-1v5m7-5v5m6-5v5m6-5v5m7-5v5" stroke="#9f7854" stroke-width="2"/>',
 scarf:'<path d="M-15-24Q-3-37 9-23L7-11l9 12H6L0-10-6 2h-9l7-19Z" fill="#73919b" stroke="#4d6b78" stroke-width="2"/><path d="M-12-24L4-18m-14 4 12 4m-15 8 5 3m18-6 4 4" stroke="#c4cfd0" stroke-width="2"/>'
};
function drink(id){return `<path d="M-12-27h24L8 0H-8Z" fill="${id==='dragonfruit-smoothie'?'#d46a9a':id==='passionfruit-smoothie'?'#edbd58':'#e3a39d'}" stroke="#9b6c6c" stroke-width="2"/><ellipse cy="-27" rx="12" ry="4" fill="#f7d5c3"/><path d="M1-27l4-10h7" stroke="#648e76" stroke-width="3" fill="none"/><path d="M-7-21l2 15" stroke="#fff" opacity=".45" stroke-width="3"/>`;}
export function itemArt(id){const beverage=id==="lemonade"||id.endsWith("-smoothie");return `<svg class="item-art" aria-hidden="true" viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" fill="#e6ebd3"/><g transform="${beverage?"translate(26 43) scale(.94)":"translate(26 40) scale(1.15)"}">${orchardItemArt(id)||goodsArt[id]||(id.endsWith("-smoothie")?drink(id):plant(id,3))}</g></svg>`;}
// Approved resident portraits live separately from scene geometry.
export {portrait} from './portraits.mjs';

// Festival grounds use the existing native stand geometry and item illustrations.
// Pure presentation: an exhibit ID is provided by the validated farm state.
export function festivalArt(exhibit=null){
 const display=(id,x,y)=>`<g transform="translate(${x} ${y})"><ellipse rx="35" ry="6" fill="#68482e" opacity=".22"/>${repeat(3,i=>`<g transform="translate(${(i-1)*21} -3) scale(.75)">${goodsArt[id]||orchardItemArt(id)||plant(id,3)}</g>`)}<path d="M-36 0h72l-6 12h-60Z" fill="#b68b54" stroke="#755437" stroke-width="1.4"/><path d="M-28 4h56" stroke="#e1bc7c" stroke-width="2"/></g>`;
 const visitor=(x,y,coat,skin,hair,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})"><ellipse rx="15" ry="5" fill="#45683d" opacity=".25"/><path d="M-5-20-8-2m13-18 8 18" stroke="#4e5351" stroke-width="6" stroke-linecap="round"/><path d="M-11-45q11-5 22 0l3 26h-28Z" fill="${coat}" stroke="#665746" stroke-width="1.2"/><path d="M-10-41l-7 15" stroke="${skin}" stroke-width="5" stroke-linecap="round"/><g class="g04-wave" style="transform-origin:10px -41px;animation-delay:${-(x%11)}s"><path d="M10-41l6 12" stroke="${skin}" stroke-width="5" stroke-linecap="round"/></g><g class="g04-glance" style="transform-origin:0px -44px;animation-delay:${-(y%13)}s"><ellipse cy="-54" rx="9" ry="11" fill="${skin}"/><path d="M-9-54q-3-14 10-13 10 1 9 12l-8-7-11 8Z" fill="${hair}"/></g><path d="M-8-2h-5m26 0h5" stroke="#514337" stroke-width="4" stroke-linecap="round"/></g>`;
 return `<svg class="festival-scene" viewBox="0 0 620 315" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Outdoor agricultural exhibition with produce stalls, tasting tables and colorful pennants">
 <rect width="620" height="315" fill="#e4efd8"/>
 <path d="M0 100Q95 20 205 105Q350 1 475 88Q560 35 620 80V315H0Z" fill="#a5c694"/>
 <path d="M0 139Q160 99 315 145T620 123V315H0Z" fill="#81ad70"/>
 <path d="M0 273Q180 216 310 228T620 262V315H0Z" fill="#e2c99b"/>
 <g stroke="#6b573f" stroke-width="5"><path d="M22 22V173M598 22V173"/></g>
 <path d="M22 26Q310 90 598 26" fill="none" stroke="#6b573f" stroke-width="2"/>
 ${repeat(13,i=>{const x=31+i*43,y=26+32*Math.sin(Math.PI*(x-22)/576);return `<path d="M${x} ${y}l28 1-14 20Z" fill="${['#d99958','#77a5ad','#b97055','#e9c66a'][i%4]}"/>`;})}
 ${stand(24,95,1.05)}${stand(430,95,1.05)}
 <g transform="translate(213 109)"><ellipse cx="97" cy="114" rx="103" ry="18" fill="#476841" opacity=".25"/><path d="M4 45h186l-18 58H22Z" fill="#e8d9ad" stroke="#8c6944" stroke-width="2"/><path d="M25 103V122M168 103V122" stroke="#795438" stroke-width="7"/><path d="M0 45h194v10H0Z" fill="#bd8e58" stroke="#795438" stroke-width="2"/><path d="M8 0h178v28H8Z" fill="#fff1ce" stroke="#8c6944" stroke-width="2"/><text x="97" y="19" text-anchor="middle" font-size="14" font-weight="700" fill="#684a32">Farm exhibits</text>
 ${exhibit?display(exhibit,97,43):'<path d="M46 39h101" stroke="#a17b4c" stroke-width="3" stroke-dasharray="6 5"/>'}</g>
 ${display('bread',103,177)}${display('lemonade',514,177)}
 ${visitor(177,256,"#819db2","#d6ac85","#745141",.9)}${visitor(407,248,"#d4a65f","#b68160","#4d3c31",.92)}${visitor(441,261,"#799766","#e3bda0","#a16e44",.73)}
 <g fill="#557a48">${repeat(10,i=>`<ellipse cx="${18+i*65}" cy="${290-i%3*7}" rx="7" ry="3"/>`)}</g>
 </svg>`;
}
