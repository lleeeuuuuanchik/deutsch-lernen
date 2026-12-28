import test from 'node:test'
import assert from 'node:assert/strict'
import { merge } from '../app/game/merge.js'
// браузер понарошку: хранилище, события и сервер с одной записью
const box = new Map(), srv = { rev: 1, data: null, puts: 0 }
globalThis.localStorage = { getItem: k => box.get(k) ?? null, setItem: (k, v) => void box.set(k, String(v)), removeItem: k => void box.delete(k) }
globalThis.document = { addEventListener() {} }; globalThis.addEventListener = () => {}
globalThis.fetch = async (u, o) => {
  if (o.method === 'PUT') { srv.puts++; srv.data = JSON.parse(o.body).data; srv.rev++; return Response.json({ rev: srv.rev }) }
  return Response.json({ rev: srv.rev, data: srv.data })
}
const mk = xp => ({ sets: [], seen: {}, prefs: {}, best: {}, xp, xpd: { 1: xp }, log: {}, aw: {}, upd: 1 })
box.set('wortschatz-auth', JSON.stringify({ id: 1, login: 'a' }))
const { cloud, start, sync, touch, login, logout } = await import('../app/game/cloud.js')

test('посреди занятия не говорим «сохранено», пока чужие изменения не слиты', async () => {
  let DB = mk(15), idle = false; srv.data = mk(20)
  start({ get: () => DB, set: d => { DB = d }, idle: () => idle, changed() {} }); await sync()
  assert.equal(cloud.state, 'wait'); assert.equal(DB.xp, 15); assert.equal(srv.puts, 0)
  idle = true; await sync()
  assert.equal(cloud.state, 'ok'); assert.equal(DB.xp, 20)
  await sync(); assert.equal(DB.xp, 20)
  cloud.me = null
  await sync()
})
test('сброс на одном устройстве и занятие на другом: остаётся только новое, везде одинаково', () => {
  const day = (n, k = 1) => ({ [k]: n }), b = { ...mk(100), log: day(9) }, l = { ...mk(0), xpd: {}, log: {}, upd: 5 }, r = { ...mk(110), log: day(12), upd: 4 }
  for (const m of [merge(b, l, r), merge(b, r, l)]) { assert.equal(m.xp, 10); assert.deepEqual(m.xpd, day(10)); assert.deepEqual(m.log, day(3)); const again = merge(r, m, r); assert.equal(again.xp, 10); assert.deepEqual(again.xpd, day(10)) }
  assert.deepEqual(merge(b, l, l).xpd, {})
  // старые дни чистятся на каждом устройстве сами и не возвращаются
  assert.deepEqual(merge(b, { ...b, xpd: {} }, b).xpd, {})
})
test('очки, набранные во время отправки, не считаются сохранёнными', async () => {
  cloud.me = { id: 1, login: 'a' }; box.clear(); srv.rev = 1; srv.data = mk(0)
  let DB = mk(1); const real = fetch
  start({ get: () => DB, set: d => { DB = d }, idle: () => true, changed() {} }); await sync()
  DB = { ...DB, xp: 2 }; globalThis.fetch = async (u, o) => { const r = await real(u, o); if (o.method === 'PUT' && DB.xp === 2) { DB = { ...DB, xp: 3 }; touch() } return r }
  await sync(); assert.equal(srv.data.xp, 2); assert.equal(cloud.state, 'sync')
  await sync(); assert.equal(srv.data.xp, 3); assert.equal(cloud.state, 'ok')
  touch(); assert.equal(cloud.state, 'sync'); globalThis.fetch = real; await sync()
})
test('место кончилось: слова остаются за хозяином и не попадают в чужой аккаунт', async () => {
  const set = localStorage.setItem; localStorage.setItem = (k, v) => { if (k === 'wortschatz-base' && v.length > 40) throw Error('quota'); set(k, v) }
  let DB = mk(50); const real = fetch
  const app = { get: () => DB, set: d => { DB = d || mk(0) }, idle: () => true, changed() {} }
  cloud.me = { id: 1, login: 'a' }; box.clear(); srv.rev = 1; srv.data = mk(50); start(app); await sync()
  assert.deepEqual(JSON.parse(box.get('wortschatz-base')), { uid: 1 })
  cloud.me = null; srv.data = mk(7); globalThis.fetch = async (u, o) => u.endsWith('login') ? Response.json({ id: 2, login: 'b' }) : real(u, o)
  assert.equal(await login('b', 'x'), ''); await sync()
  assert.equal(srv.data.xp, 7); assert.equal(DB.xp, 7); assert.equal(JSON.parse(box.get('wortschatz-old')).xp, 50)
  globalThis.fetch = real; localStorage.setItem = set
})
test('выход без связи доходит до сервера позже', async () => {
  const real = fetch; let net = false, outs = 0; globalThis.location = { assign() {} }
  globalThis.fetch = async (u, o) => { if (!net) throw Error('offline'); if (u.endsWith('logout')) { outs++; return Response.json({}) } return real(u, o) }
  assert.equal(await logout(true), true); assert.equal(box.get('wortschatz-out'), '1')
  net = true; start({ get: () => mk(0), set() {}, idle: () => true, changed() {} }); await new Promise(r => setTimeout(r, 20))
  assert.equal(outs, 1); assert.equal(box.has('wortschatz-out'), false); globalThis.fetch = real
})
setTimeout(() => process.exit(), 3000).unref()
