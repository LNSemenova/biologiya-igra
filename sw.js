// Игра без интернета. Есть связь — берём свежую игру и запоминаем; нет связи или она медленная — открываем запомненную.
const C="biologiya-igra",HOME=new URL("./",self.location).href,FILES=["manifest.json","icon-180.png","icon-192.png","icon-512.png"];
const fresh=async()=>{const r=await fetch(HOME,{cache:"no-store"});if(!r.ok||r.redirected||!(r.headers.get("content-type")||"").includes("text/html"))throw Error("нет игры");
const t=await r.clone().text();if(!t.includes("bio-exp-")||!t.trimEnd().endsWith("</html>"))throw Error("не игра");await (await caches.open(C)).put(HOME,r.clone());return r};
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(Promise.all([fresh(),caches.open(C).then(c=>c.addAll(FILES)).catch(()=>{})]))});
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!="GET"||u.origin!=location.origin)return;
if(e.request.mode=="navigate"){if(u.origin+u.pathname!=HOME&&u.origin+u.pathname!=HOME+"index.html")return;const net=fresh();e.waitUntil(net.catch(()=>{}));
e.respondWith((async()=>{const old=await caches.match(HOME);if(!old)return net.catch(()=>fetch(e.request));return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(()=>r(old),4000))])})());return}
if(FILES.some(f=>HOME+f==u.origin+u.pathname))e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
