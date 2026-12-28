// Bump the revision whenever the offline bundle changes.
const prefix = `ritual:${self.registration.scope}:`;
const revision = '15';
const version = prefix + revision;
const files = [
  './', 'style.css?v=14', 'script.js?v=14', 'pwa.js?v=8', 'v60.svg', 'brew.svg',
  'switch.svg', 'manifest.webmanifest', 'dm-sans.woff2', 'manrope.woff2',
  'icon-180.png', 'icon-192.png', 'icon-512.png'
].map(file => new URL(file, self.registration.scope).href);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    // A stale edge response for / must never replace a working offline app.
    const home = await fetch(`${files[0]}?bundle=${revision}`, {cache:'no-store'});
    const html = await home.clone().text();
    if (!home.ok || !files.slice(1,4).every(url => html.includes(`"${url.slice(files[0].length)}"`))) {
      throw new Error('Brew: incompatible HTML and assets');
    }
    const cache = await caches.open(version);
    await cache.addAll(files.slice(1).map(url => new Request(url, {cache:'reload'})));
    await cache.put(files[0], home);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== version) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = url.hash = '';
  // Share parameters stay in location.search; never cache individual recipe URLs.
  const home = request.mode === 'navigate' &&
    (url.href === self.registration.scope || url.href === new URL('index.html', self.registration.scope).href);
  const key = home ? files[0] : request.url;
  if (!files.includes(key)) return;
  event.respondWith(caches.open(version).then(async cache =>
    (await cache.match(key)) || fetch(request)
  ));
});
