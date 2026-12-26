import test from 'node:test'
import assert from 'node:assert/strict'
import { merge, eq } from '../app/game/merge.js'
const c = (id, x = {}) => ({ id, t: id, d: 'x', lv: 0, ...x })
const db = (x = {}) => ({ sets: [{ id: 's', title: 'S', at: 1, cards: [c('a'), c('b')] }], seen: { a: 1 }, prefs: { goal: 100 }, best: {}, xp: 100, xpd: { 5: 10 }, log: { 5: 3 }, aw: {}, st: { rounds: 1, combo: 3 }, upd: 1, ...x })
const both = (b, l, r) => { const m = merge(b, l, r); assert.ok(eq({ ...m, sets: 0 }, { ...merge(b, r, l), sets: 0 })); return m }

test('очки с двух устройств складываются, повтор ничего не меняет', () => {
  const m = both(db(), db({ xp: 150, xpd: { 5: 60 }, upd: 2 }), db({ xp: 120, xpd: { 5: 30 }, upd: 3 }))
  assert.equal(m.xp, 170); assert.equal(m.xpd[5], 80)
  assert.ok(eq(merge(db({ xp: 120, xpd: { 5: 30 }, upd: 3 }), m, db({ xp: 120, xpd: { 5: 30 }, upd: 3 })), m))
})
test('первый вход: копия на обоих устройствах не удваивает очки', () => assert.equal(both(null, db({ upd: 2 }), db()).xp, 100))
test('разные слова выучены на разных устройствах', () => {
  const s = (a, b) => [{ id: 's', title: 'S', at: 1, cards: [c('a', a), c('b', b)] }]
  const m = both(db(), db({ sets: s({ lv: 1, bx: 1, due: 9 }), upd: 5 }), db({ sets: s({}, { lv: 2, bx: 3, due: 20 }), upd: 4 }))
  assert.deepEqual(m.sets[0].cards.map(x => x.bx), [1, 3])
})
test('удалённое не возвращается, новое не теряется', () => {
  const l = db({ sets: [{ id: 'n', title: 'N', at: 2, cards: [c('z')] }, { id: 's', title: 'S', at: 1, cards: [c('a')] }], upd: 2 })
  const r = db({ sets: [{ id: 's', title: 'S2', at: 1, cards: [c('a'), c('b'), c('new')] }], upd: 3 })
  const m = merge(db(), l, r)
  assert.deepEqual(m.sets.map(s => [s.id, s.title, s.cards.map(x => x.id)]), [['n', 'N', ['z']], ['s', 'S2', ['a', 'new']]])
  assert.deepEqual(merge(db(), db({ sets: [], upd: 2 }), db({ upd: 3 })).sets, [])
})
test('сброс прогресса доходит до другого устройства', () => assert.equal(both(db(), db({ xp: 0, upd: 9 }), db()).xp, 0))
test('чистый браузер забирает всё из облака', () => {
  const r = db({ sets: [{ id: 's', title: 'S', at: 1, cards: [c('a', { lv: 2, bx: 4, due: 30, st: true })] }], upd: 7 })
  const m = merge(null, { sets: [{ id: 's', title: 'S', at: 9, cards: [c('a'), c('b')] }], seen: { a: 1, b: 1 }, prefs: { goal: 200 }, best: {}, last: null, xp: 0, xpd: {}, log: {}, aw: {}, st: { rounds: 0, combo: 0 } }, r)
  assert.equal(m.sets[0].cards[0].bx, 4); assert.equal(m.xp, 100); assert.equal(m.prefs.goal, 100)
})
test('удалённые стартовые слова не возвращаются со входом на новом устройстве', () => {
  const seen = { 'set:s': 1, 'set:k': 1, a: 1, b: 1, k: 1 }
  const l = db({ seen, sets: [{ id: 's', title: 'S', at: 1, cards: [c('a')] }, { id: 'k', title: 'K', at: 1, cards: [c('k'), c('b', { lv: 1 })] }, { id: 'my', title: 'My', at: 1, cards: [c('m')] }] })
  const m = merge(null, l, db({ seen, sets: [{ id: 'k', title: 'K', at: 1, cards: [] }], upd: 9 }))
  assert.deepEqual(m.sets.map(s => [s.id, s.cards.map(x => x.id)]).sort(), [['k', ['b']], ['my', ['m']]])
})
