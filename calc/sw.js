// Scope namespacing keeps different GitHub Pages projects and test deployments isolated.
const scope = self.registration.scope;
const prefix = 'calclab-' + scope + '@';
const version = prefix + 'f3b136ab9d0543';
const files = ['index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'maskable-512.png'];
const url = (file) => new URL(file, scope).href;
const assets = new Set(files.map(url));

// A failed download during install does not evict the active version.
// Let updates wait for open clients to close before activating.
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version);
      await cache.addAll(files.map((file) => new Request(url(file), { cache: 'reload' })));
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith(prefix) && name !== version)
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const target = new URL(event.request.url);
  target.search = '';
  const key = target.href === scope ? url('index.html') : target.href;
  if (!assets.has(key)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(version);
      return (await cache.match(key)) || fetch(event.request);
    })(),
  );
});
