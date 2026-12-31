const scope=new URL(self.registration.scope);
const cacheName='cotu-pwa-v113:round1-fix8:'+scope.pathname;
const assets=['./','./index.html','./manifest.json','./cotu192.png','./cotu512.png'].map(p=>new URL(p,scope).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(assets.map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const key of await caches.keys()){
    if(key===cacheName||!/^cotu-pwa-v\d+(?::.*)?$/.test(key))continue;
    const cache=await caches.open(key),entries=await cache.keys();
    if(entries.length&&entries.every(r=>assets.includes(r.url)))await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);u.search='';u.hash='';
  if(r.method!=='GET'||!assets.includes(u.href))return;
  e.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    try{
      const res=await fetch(r);
      if(res.ok&&!res.redirected&&r.url===u.href&&!/no-store|private/i.test(res.headers.get('cache-control')||''))await cache.put(u.href,res.clone()).catch(()=>{});
      return res;
    }catch{
      return await cache.match(u.href)||(r.mode==='navigate'?await cache.match(assets[1]):null)||new Response('Offline',{status:503});
    }
  })());
});





