// Project-scoped immutable release shell. Keep the previous worker in control until
// a complete new shell is cached and the player chooses update (or closes the app).
const CACHE='little-field-farm-redesign-shell-g06a-1';
const SHELL=['./','./index.html','./style.css','./model.mjs','./events.mjs','./neighbors.mjs','./opportunities.mjs','./festival.mjs','./production.mjs','./fiber.mjs','./orchard.mjs','./orchard-art.mjs','./zones.mjs','./art.mjs','./portraits.mjs','./app.mjs','./manifest.webmanifest','./icon.svg','./icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(url=>new Request(url,{cache:"reload"}))))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('little-field-farm-redesign-shell-')&&k!==CACHE)await caches.delete(k);await self.clients.claim();})()));
self.addEventListener('message',e=>{if(e.data?.type==='ACTIVATE')self.skipWaiting();});
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url),scope=new URL(self.registration.scope);
 if(req.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 const relative='./'+u.pathname.slice(scope.pathname.length);
 if(req.mode==='navigate'){e.respondWith(caches.open(CACHE).then(c=>c.match('./index.html')).then(r=>r||fetch(req)));return;}
 if(SHELL.includes(relative))e.respondWith(caches.open(CACHE).then(c=>c.match(relative)).then(r=>r||fetch(req)));
});

