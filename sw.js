const prefix = 'iVualt:' + self.registration.scope + ':';
const nameOfCache = prefix + '1.0.0';
const assets = [
  './',
  './index.html',
  './styles.css',
  './crypto.js',
  './storage.js',
  './motion3d.js',
  './app.js',
  './manifest.json',
  './sw.js',
  './icon.svg',
];
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(nameOfCache).then(async (cache) => {
      await cache.addAll(assets.map((path) => new Request(path, { cache: 'reload' })));
      await cache.add('./README.md').catch(() => {});
    }),
  );
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names.filter((n) => n.startsWith(prefix) && n !== nameOfCache).map((n) => caches.delete(n)),
      );
      await self.clients.claim();
    })(),
  );
});
self.addEventListener('fetch', (event) => {
  const request = event.request,
    url = new URL(request.url);
  if (request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(nameOfCache);
      const hit = await cache.match(request, { ignoreSearch: true });
      return hit || fetch(request);
    })(),
  );
});
