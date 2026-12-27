/* 공부앱 캐시 — 인터넷이 되면 늘 새로 받고(바뀐 게 없으면 304 로 가볍게), 안 되면 저장해 둔 것으로 엶. 판 202612271901 */
const CACHE = 'study-v1', DOOR = new URL('door.bin', self.registration.scope).href;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  try { await (await caches.open(CACHE)).delete(DOOR); } catch (err) {}      /* 예전에 저장해 둔 문(door.bin)은 지움 */
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const req = e.request, key = req.url.split('#')[0].split('?')[0];
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  if (/\/ear_[^/]*$/.test(key)) return;      /* 영어 읽기 채점 파일은 앱이 스스로 저장함(12-27) */
  if (key === DOOR) return;      /* 문은 늘 인터넷에서 확인 — 저장해 둔 옛 「열림」 문으로 QR 이 열리지 않게(12-09) */
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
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
