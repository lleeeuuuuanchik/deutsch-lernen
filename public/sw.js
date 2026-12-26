// Работа без интернета и уведомления. Регистрируется из app/game/phone.js только в собранном сайте.
// ponytail: файлы прошлых сборок остаются в хранилище (около 0,5 МБ за выкладку), при нужде поменяй номер в APP
const APP = 'wz-app-4', VOICE = 'wz-voice-1'
const put = async (box, req, res) => { if (res.status === 200 && !res.redirected) await (await caches.open(box)).put(req, res.clone()); return res }

self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.add(new Request('/', { cache: 'reload' }))).then(() => self.skipWaiting())))
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (/^wz-/.test(k) && k !== APP && k !== VOICE) await caches.delete(k)
  await self.clients.claim()
})()))

// страница присылает список того, что понадобится без интернета
self.addEventListener('message', e => e.waitUntil((async () => {
  for (const [box, urls] of [[APP, e.data.app], [VOICE, e.data.voice]]) {
    const c = await caches.open(box), has = new Set((await c.keys()).map(r => new URL(r.url).pathname))
    const need = (urls || []).filter(u => !has.has(new URL(u, location).pathname))
    // по шесть сразу; обрыв не страшен, в следующий раз докачается остальное
    await Promise.all(Array.from({ length: 6 }, async () => { for (let u; (u = need.shift());) try { await put(box, u, await fetch(u)) } catch { need.length = 0 } }))
  }
  e.source?.postMessage({ kept: true })
})()))

// плеер просит звук кусками, а Safari без ответа 206 его не играет
async function part(req, res) {
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || '')
  if (!m) return res
  const b = await res.arrayBuffer(), from = +m[1], to = m[2] ? Math.min(+m[2], b.byteLength - 1) : b.byteLength - 1
  return new Response(b.slice(from, to + 1), { status: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': `bytes ${from}-${to}/${b.byteLength}`, 'content-length': String(to - from + 1), 'accept-ranges': 'bytes' } })
}

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url)
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return
  const cached = async box => (await caches.open(box)).match(u.pathname)
  if (r.mode === 'navigate') return e.respondWith((async () => {
    // все адреса открывает одна и та же страница; медленную сеть ждём не дольше 4 секунд
    const net = fetch(r).then(x => u.pathname === '/' ? put(APP, '/', x) : x)
    const home = async () => (await caches.open(APP)).match('/'), late = new Promise(ok => setTimeout(() => ok(home()), 4000))
    try { return await Promise.race([net, late]) || await net } catch { return await home() || Response.error() }
  })())
  if (u.pathname.startsWith('/voice/')) return e.respondWith((async () => part(r, await cached(VOICE) || await put(VOICE, u.pathname, await fetch(u.pathname))))())
  // модель голоса и её движок хранит tts.worker.js, второй раз их не кладём
  if (/\.(wasm|data)$/.test(u.pathname) || u.pathname === '/sw.js') return
  if (u.pathname.startsWith('/_nuxt/')) return e.respondWith((async () => await cached(APP) || put(APP, u.pathname, await fetch(r)))())
  // картинки: сразу из хранилища, а свежая версия придёт в следующий раз
  e.respondWith((async () => { const old = await cached(APP), net = fetch(r).then(x => put(APP, u.pathname, x)); if (old) { e.waitUntil(net.catch(() => {})); return old } return net })())
})

self.addEventListener('push', e => {
  let d = {}
  try { d = e.data.json() } catch {}
  e.waitUntil(self.registration.showNotification(d.title || 'Umlautik', { body: d.text || 'Пора повторить слова', icon: '/icon-192.png', tag: 'remind' }))
})
self.addEventListener('notificationclick', e => {
  e.notification.close()
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(w => w[0] ? w[0].focus() : self.clients.openWindow('/')))
})
