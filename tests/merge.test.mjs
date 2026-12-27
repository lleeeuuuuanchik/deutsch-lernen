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

test('набор удалили здесь, а слова в него добавили там: новые слова остаются', () => {
  const b = db({ seen: { a: 1, b: 1, k: 1 } }), l = { ...b, sets: [], upd: 9 }, r = { ...b, sets: [{ ...b.sets[0], cards: [...b.sets[0].cards, c('mine'), c('k')] }], upd: 3 }
  // k пришло само из готового набора, ради него удалённое не возвращаем
  for (const m of [merge(b, l, r), merge(b, r, l)]) assert.deepEqual(m.sets.map(s => s.cards.map(x => x.id)), [['mine']])
  assert.deepEqual(merge(b, l, { ...b, sets: [{ ...b.sets[0], cards: [...b.sets[0].cards, c('k')] }] }).sets, [])
})
// три устройства делают что попало и меняются в случайном порядке: в конце у всех одно и то же и ничего не потеряно
test('случайные правки с трёх устройств сходятся', () => {
  let s = 7, now = 1, id = 0
  const R = n => (s = (s * 1103515245 + 12345) & 0x7fffffff, (s >> 8) % n), cp = structuredClone
  for (let run = 0; run < 600; run++) {
    let srv = db({ xp: 0, xpd: {}, log: {}, seen: {} }), gain = 0
    const dev = [0, 1, 2].map(() => ({ d: cp(srv), b: cp(srv) }))
    const sync = (o) => {
      const m = merge(o.b, o.d, srv), all = new Set(m.sets.flatMap(x => x.cards.map(y => y.id))), was = new Set(o.b.sets.flatMap(x => x.cards.map(y => y.id)))
      for (const x of o.d.sets.flatMap(x => x.cards)) assert.ok(was.has(x.id) || all.has(x.id), 'пропало новое слово')
      assert.ok(eq(merge(srv, m, srv), m), 'повтор меняет'); srv = cp(m); o.d = cp(m); o.b = cp(m)
    }
    for (let i = 0; i < 14; i++) {
      const o = dev[R(3)], d = o.d, set = d.sets[R(d.sets.length || 1)], x = set?.cards[R(set.cards.length || 1)], n = 1 + R(9)
      if (!R(3)) { sync(o); continue }
      d.upd = ++now
      switch (R(5)) {
        case 0: d.xp += n; gain += n; d.xpd[1] = (d.xpd[1] || 0) + n; if (x) Object.assign(x, { lv: 2, bx: R(6), due: n }); break
        case 1: set?.cards.push(c('n' + ++id)); break
        case 2: if (x) set.cards = set.cards.filter(y => y !== x); break
        case 3: d.sets.unshift({ id: 'z' + ++id, title: 'Z', at: 1, cards: [c('q' + id)] }); break
        case 4: d.sets = d.sets.filter(y => y !== set)
      }
    }
    for (let k = 0; k < 3; k++) dev.forEach(sync)
    assert.ok(eq(dev[0].d, dev[1].d) && eq(dev[1].d, dev[2].d), 'разошлись'); assert.equal(srv.xp, gain); assert.equal(srv.xpd[1] || 0, gain)
  }
})
test('ошибки: разобранная на одном устройстве не возвращается, новые складываются', () => {
  const at = (miss, upd) => ({ sets: [], seen: {}, prefs: {}, best: {}, xp: 0, upd, miss })
  assert.deepEqual(merge(at({ 'w:a': 1, 'art:b': 1 }, 1), at({ 'art:b': 1, 'pl:c': 2 }, 2), at({ 'w:a': 1, 'art:b': 1, 'rule:satz/x': 2 }, 3)).miss, { 'art:b': 1, 'pl:c': 2, 'rule:satz/x': 2 })
  assert.deepEqual(merge(at({}, 1), at({ 'w:a': 1 }, 2), { ...at({}, 1), miss: undefined }).miss, { 'w:a': 1 })
})
test('ошибку разобрали на одном устройстве, а на другом ошиблись снова: она остаётся', () => {
  const at = (miss, upd) => ({ sets: [], seen: {}, prefs: {}, best: {}, xp: 0, upd, miss })
  for (const [l, r] of [[{}, { a: 5 }], [{ a: 5 }, {}], [{ a: 5 }, { a: 4 }], [{ a: 1 }, { a: 5 }]]) assert.deepEqual(merge(at({ a: 1 }, 1), at(l, 2), at(r, 3)).miss, { a: 5 })
  assert.deepEqual(merge(at({ a: 1 }, 1), at({ a: 1 }, 2), at({}, 3)).miss, {})
})
