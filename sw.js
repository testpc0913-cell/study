/* 공부앱 캐시 — 인터넷이 되면 늘 새로 받고(바뀐 게 없으면 304 로 가볍게), 안 되면 저장해 둔 것으로 엶. 판 202701022219 */
const CACHE = 'study-v1', DOOR = new URL('door.bin', self.registration.scope).href;
/* 설치할 때 첫 화면과 여는 쪽을 미리 저장(12-28) — QR로 처음 연 화면은 이 도우미보다 먼저 열려서 저장되지 않았음. 앱 파일(.bin, 몇 MB)은 그 앱을 열 때 저장 */
const PRE = ['', 'index.html', 'sentence.html', 'vocab.html', 'story.html', 'talk.html', 'math.html', 'manifest.webmanifest', 'icon-192.png', 'check.bin'];
self.addEventListener('install', e => {      /* 12-30 skipWaiting 을 뺌 — 쓰는 도중에 도우미를 바꾸면 옛 도우미가 일을 놓지 않아 그 창에서 다른 화면이 안 열리는 일이 있었음(바쁜 PC에서 70번 중 9번, 닫았다 열면 풀림). 이제 앱을 닫았다 열 때 바뀜. 인터넷이 되면 늘 새로 받으므로 새 판이 보이는 때는 같음 */
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(PRE.map(async n => { try { const u = self.registration.scope + n, r = await fetch(u, { cache: 'no-cache' }); if (r.ok) await c.put(u, r); } catch (err) {} }));
  })());
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  try { await (await caches.open(CACHE)).delete(DOOR); } catch (err) {}      /* 예전에 저장해 둔 문(door.bin)은 지움 */
  try { const c = await caches.open(CACHE), G = ["sentence", "story"]; for (const n of G) await c.delete(self.registration.scope + n + '.bin'); if (G.includes('story')) await caches.delete('soheeEar_v1'); for (const q of await c.keys()) if (/\/mb\d\d\.bin$/.test(q.url)) await c.delete(q); } catch (err) {}      /* 뺀 앱의 내려받은 파일만 지움(12-30) — 공부 기록(localStorage)은 건드리지 않음 */
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const req = e.request, key = req.url.split('#')[0].split('?')[0];
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  if (/\/(ear_[^/]*|mb\d\d\.bin)$/.test(key)) return;      /* 영어 읽기 채점 파일(12-27)·수학 문제 묶음(2027-01-02)은 앱이 스스로 저장함 */
  if (key === DOOR) return;      /* 문은 늘 인터넷에서 확인 — 저장해 둔 옛 「열림」 문으로 QR 이 열리지 않게(12-09) */
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const r = await fetch(req, { cache: 'no-cache' });
      if (r && r.ok && r.type === 'basic') e.waitUntil(c.put(key, r.clone()));
      if (r.status >= 500 || r.status === 429) { const hit = await c.match(key); if (hit && !/\.bin$/.test(key)) return hit; if (hit && req.headers.get('X-Study-Keep')) { const h = new Headers(hit.headers); h.set('X-Study-Saved', String(r.status)); return new Response(hit.body, { headers: h }); } }      /* 서버가 잠깐 고장이면(503 등) 인터넷이 없을 때처럼 저장해 둔 것으로 엶(12-28). 앱 파일에는 표시를 달아 여는 쪽이 아주 옛 판을 거르게 함 */
      return r;
    } catch (err) {
      const hit = await c.match(key);
      return hit || new Response('인터넷이 없어서 열 수 없어요. 한 번 인터넷으로 연 뒤에는 인터넷 없이도 열려요.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
  })());
});
