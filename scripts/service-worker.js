const prefix = 'utilities-pwa:'
const cacheName = prefix + '__CACHE_VERSION__'
const files = __PRECACHE_FILES__
const root = self.registration.scope
const index = new URL('index.html', root).href
const assets = new Set(files.map(path => new URL(path, root).href))

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll([...assets])))
})

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key)),
  )).then(() => self.clients.claim()))
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET' || !request.url.startsWith(root) || request.headers.has('range')) return
  if (request.mode === 'navigate') {
    event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(index)) ?? fetch(request)))
  } else if (assets.has(request.url)) {
    event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(request)) ?? fetch(request)))
  }
})
