/* 공부앱 캐시 — 인터넷이 되면 늘 새로 받고(바뀐 게 없으면 304 로 가볍게), 안 되면 저장해 둔 것으로 엶. 판 202612091111 */
const CACHE = 'study-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), key = req.url.split('#')[0].split('?')[0];
    try {
      const r = await fetch(req, { cache: 'no-cache' });
      if (r && r.ok && r.type === 'basic') e.waitUntil(c.put(key, r.clone()));
      return r;
    } catch (err) {
      const hit = await c.match(key);
      return hit || new Response('인터넷이 없어서 열 수 없어요. 한 번 인터넷으로 연 뒤에는 인터넷 없이도 열려요.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
  })());
});
