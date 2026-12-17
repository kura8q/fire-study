// 更新檔案後把版本號加 1。只清理自己的快取，不影響同網域的其他網站。
const PRE='apao-study-',C=PRE+'2',F=['./','./index.html','./app.js','./manifest.webmanifest'],G=['./icon-192.jpg','./apple-touch-icon.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'}))).then(()=>Promise.allSettled(G.map(u=>c.add(u))))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(PRE)&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
 e.respondWith(caches.open(C).then(async c=>(await c.match(r,{ignoreSearch:true}))||fetch(r)))});
