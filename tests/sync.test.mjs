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
const { cloud, start, sync } = await import('../app/game/cloud.js')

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
setTimeout(() => process.exit(), 3000).unref()
