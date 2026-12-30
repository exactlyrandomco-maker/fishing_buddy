// Keeps the last copy of Fishing Buddy on the device. The network is tried first, so a reload with signal always gets the newest version.
const C = 'fishing-buddy-1', page = r => r.mode === 'navigate' ? './' : r;
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.add('./'))) });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  // With weak signal a request can hang for a long time, so the kept copy steps in after four seconds.
  const net = fetch(r).then(x => { if (x.ok) { const y = x.clone(); caches.open(C).then(c => c.put(page(r), y)) } return x });
  const kept = () => caches.match(page(r)).then(x => x || net);
  e.respondWith(Promise.race([net.catch(kept), new Promise(ok => setTimeout(ok, 4000)).then(kept)]));
});
