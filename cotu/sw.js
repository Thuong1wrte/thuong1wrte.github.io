const CACHE='cotu-pwa-v105';
const scope=new URL(self.registration.scope);
const assets=['./','./index.html','./manifest.json','./cotu192.png','./cotu512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(assets))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('cotu-pwa-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;if(!assets.some(a=>new URL(a,scope).pathname===u.pathname))return;e.respondWith((async()=>{const c=await caches.open(CACHE);try{const res=await fetch(r);if(res.ok)await c.put(r,res.clone());return res}catch(err){return await c.match(r,{ignoreSearch:true})|| (r.mode==='navigate'?await c.match(new URL('index.html',scope).href):null)||new Response('Offline',{status:503})}})())});
