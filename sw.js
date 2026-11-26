const scope = self.registration.scope;
const prefix = 'linguo-shell:' + scope + ':';
const cacheName = prefix + "d3299bb50202ce0f";
const files = ["index.html","assets/course-cover-CaKBQwUB.webp","assets/index-Dfe2XZvW.css","assets/index-DtUcgPG9.js","manifest.webmanifest","icons/apple.png","icons/icon-192.png","icons/icon-512.png"].map(file => new URL(file, scope).href);
const index = new URL('index.html', scope).href;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(
    files.map(file => new Request(file, {cache: 'reload'}))
  )));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  const url = new URL(request.url);
  const navigation = request.mode === 'navigate' && (url.pathname === new URL(scope).pathname || url.pathname === new URL(index).pathname);
  if (!navigation && !files.includes(request.url)) return;
  event.respondWith(caches.open(cacheName).then(async cache =>
    (await cache.match(navigation ? index : request.url, {ignoreVary: true})) || fetch(request)
  ));
});