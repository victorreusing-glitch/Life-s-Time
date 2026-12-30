/* Service worker do Life's Time. Cache completo na instalação; nova versão só assume quando você tocar em "Atualizar". */
const CACHE = 'lifestime-1258c99af75b'
const FILES = ["./","./app.css","./app.js","./apple-touch-icon.png","./icon-192.png","./icon-512.png","./icon-maskable.png","./manifest.webmanifest"]
self.addEventListener('install', e => {
  // addAll é atômico: se um arquivo falhar, a instalação inteira falha e a versão atual continua valendo.
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))))
})
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('lifestime-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()))
})
self.addEventListener('message', e => { if (e.data === 'ATIVAR') self.skipWaiting() })
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return
  e.respondWith(caches.open(CACHE).then(async c => {
    if (e.request.mode === 'navigate') return (await c.match('./')) || fetch(e.request)
    return (await c.match(e.request, { ignoreSearch: true })) || fetch(e.request)
  }))
})
