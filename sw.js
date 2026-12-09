/* 공부앱 캐시 — 한 번 연 파일은 인터넷 없이도 열림. 열 때마다 뒤에서 새 판을 받아 두었다가 다음에 엶. 판 202612091011 */
const CACHE = 'study-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), key = req.url.split('#')[0].split('?')[0];
    const hit = await c.match(key);
    const net = fetch(req, { cache: 'no-cache' }).then(r => { if (r && r.ok && r.type === 'basic') c.put(key, r.clone()); return r; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    const r = await net;
    return r || new Response('인터넷이 없어서 열 수 없어요. 한 번 인터넷으로 연 뒤에는 인터넷 없이도 열려요.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  })());
});
