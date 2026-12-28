// Bump the revision whenever the offline bundle changes.
const prefix = `ritual:${self.registration.scope}:`;
const revision = '18';
const version = prefix + revision;
const files = [
  './', 'style.css?v=18', 'script.js?v=18', 'qrcode.js?v=18', 'brew-card.js?v=18', 'pwa.js?v=17', 'v60.svg', 'brew.svg?v=17',
  'switch.svg', 'manifest.webmanifest', 'dm-sans.woff2', 'manrope.woff2',
  'icon-180.png?v=17', 'icon-192.png?v=17', 'icon-512.png?v=17'
].map(file => new URL(file, self.registration.scope).href);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    // A stale edge response for / must never replace a working offline app.
    // A deployment can race the first edge fill. Give each install its own URL
    // while keeping the stable cache keys that offline navigation expects.
    const installId = `${revision}-${Date.now()}`;
    async function fresh(key) {
      const url = new URL(key);
      url.searchParams.set('bundle', installId);
      const response = await fetch(url, {cache:'no-store'});
      if (!response.ok) throw new Error(`Brew: failed to load ${url.pathname}`);
      return response;
    }
    const home = await fresh(files[0]);
    const html = await home.clone().text();
    const scripts = files.slice(1,6);
    if (!scripts.every(url => html.includes(`"${url.slice(files[0].length)}"`))) {
      throw new Error('Brew: incompatible HTML and assets');
    }
    const cache = await caches.open(version);
    await Promise.all([
      ...scripts.map(async url => cache.put(url, await fresh(url))),
      cache.addAll(files.slice(6).map(url => new Request(url, {cache:'reload'})))
    ]);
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
