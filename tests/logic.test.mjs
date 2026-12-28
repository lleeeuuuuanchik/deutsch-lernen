import test from 'node:test'
import assert from 'node:assert/strict'
import * as L from '../shared/logic.js'
const c = (id, t = id, x = {}) => ({ id, t, d: 'перевод ' + id, lv: 0, st: false, ...x })
const db = (...cards) => ({ sets: [{ id: 's', title: 'S', cards }], xp: 0, xpd: {}, log: {}, aw: {} })

test('отмена ответа возвращает всё, как было', () => {
  const a = c('a'), D = db(a, c('b')), was = structuredClone(D)
  for (let i = 0; i < 3; i++) {
    const m = L.mark(D, a)
    D.xp += 2; D.xpd[L.day()] = 2; L.rep(D, a, true); a.lv = 2; D.aw.x1 = 5
    assert.equal(D.log[L.day()], 1)
    L.undo(D, a, L.done(D, m)); assert.deepEqual(D, was)
  }
})
test('отмена не трогает очки, пришедшие с другого устройства', () => {
  const a = c('a'), D = db(a); D.xp = 10; D.xpd[L.day()] = 10
  const m = L.mark(D, a); D.xp += 2; D.xpd[L.day()] += 2; L.rep(D, a, true); const h = L.done(D, m)
  D.xp += 50; D.xpd[L.day()] += 50; D.log[L.day()] += 7
  L.undo(D, a, h); assert.equal(D.xp, 60); assert.equal(D.xpd[L.day()], 60); assert.equal(D.log[L.day()], 7)
})
test('разные значения учатся отдельно, одинаковые вместе', () => {
  const bank = c('1', 'die Bank', { d: 'банк' }), seat = c('2', 'die Bank', { d: 'скамейка, лавка' }), seat2 = c('3', 'die Bank', { d: 'лавка' }), D = db(bank, seat, seat2)
  assert.equal(L.uniq(D.sets[0].cards).length, 2)
  L.rep(D, seat, true); assert.equal(seat2.bx, 1); assert.equal(bank.bx, undefined)
})
test('артикль: пропустить можно, перепутать нельзя', () => {
  for (const g of ['der Hund', 'hund', 'Der Hund!', 'den Hund']) assert.ok(L.isRight(g, 'der Hund'), g)
  for (const g of ['die Hund', 'das Hund', 'der Hut', '']) assert.ok(!L.isRight(g, 'der Hund'), g)
  for (const g of ['das Haus', 'Haus', 'dem Haus', 'ein Haus']) assert.ok(L.isRight(g, 'das Haus'), g)
  for (const g of ['der Haus', 'den Haus', 'eine Haus']) assert.ok(!L.isRight(g, 'das Haus'), g)
  assert.ok(L.isRight('eine Katze', 'die Katze')); assert.ok(!L.isRight('ein Katze', 'die Katze')); assert.ok(!L.isRight('den Katze', 'die Katze'))
  assert.ok(L.isRight('пёс', 'собака, пёс')); assert.ok(L.isRight('ich möchte gehen', 'Ich möchte gehen.'))
})
test('занятие переживает удаление слов', () => {
  const has = (...ids) => id => ids.includes(id), cards = (i, ...order) => ({ v: 'cards', order, i, k: order.slice(0, i), l: [], hist: order.slice(0, i).map(id => ({ id })), flip: true })
  let V = cards(1, 'a', 'b', 'c'); assert.equal(L.heal(V, has('a', 'c')), 'new'); assert.deepEqual([V.i, V.order, V.flip], [1, ['a', 'c'], false])
  V = cards(1, 'a', 'b', 'c'); assert.equal(L.heal(V, has('b', 'c')), 'same'); assert.deepEqual([V.i, V.k, V.hist], [0, [], []])
  V = cards(2, 'a', 'b', 'c'); L.heal(V, has('a', 'b')); assert.equal(V.i, V.order.length)
  assert.equal(L.heal(cards(0, 'a'), has()), 'end'); assert.equal(L.heal(cards(0, 'a'), has('a')), '')
  V = { v: 'learn', ids: ['a', 'b'], stage: { a: 0, b: 1 }, q: { id: 'a', opts: ['a', 'b'] } }; assert.equal(L.heal(V, has('b')), 'new'); assert.deepEqual([V.q, V.stage], [null, { b: 1 }])
  V = { v: 'test', qs: [{ id: 'a', t: 'wr' }, { id: 'b', t: 'mc', opts: ['b', 'a'] }, { id: 'c', t: 'tf', show: 'a' }], ans: { 0: 'x', 1: 'b' } }
  assert.equal(L.heal(V, has('b', 'c')), 'same'); assert.deepEqual([V.qs.map(q => q.id), V.ans, V.qs[0].opts], [['b'], { 0: 'b' }, ['b']])
  V = { v: 'run', q: [{ id: 'a', t: 'mc' }, { id: 'b', t: 'mc' }], opts: ['a', 'b'], total: 3, bad: { a: 1 }, fin: ['c'] }
  assert.equal(L.heal(V, has('b', 'c')), 'new'); assert.deepEqual([V.q.length, V.total, V.bad], [1, 2, {}])
  V = { v: 'run', q: [{ id: 'a', t: 'plural' }], opts: ['Hunde', 'Hunds'], total: 1, bad: {}, fin: [] }; assert.equal(L.heal(V, has('a')), '')
  V = { v: 'flash', pool: ['a', 'b'], cur: 'a', show: 'b' }; assert.equal(L.heal(V, has('a')), 'new')
})
test('копия из чужих рук приводится к виду, с которым сайт умеет работать', () => {
  const D = L.clean({ sets: [{ id: 's', cards: [{ id: 'a', t: 'x', d: 'y', n: 5, lv: 'два' }] }], prefs: null, best: null, seen: 1, xp: 'много', st: 'x', gs: [], upd: null, last: 's' })
  assert.deepEqual(D, { sets: [{ id: 's', title: 'Набор без названия', cards: [{ id: 'a', t: 'x', d: 'y', lv: 0 }] }], last: 's' })
  for (const x of [null, {}, [], 'x', { sets: 1 }, { sets: [null] }, { sets: [{ id: 's', cards: [{ id: 'a', t: 1, d: 'y' }] }] }]) assert.equal(L.clean(x), null)
  const ok = db(c('a', 'a', { bx: 3, due: 5, n: 'x' })); assert.deepEqual(L.clean(ok), ok)
})
test('в чужой копии остаются только данные: ни кода, ни полей, от которых сайт падает', () => {
  const X = '"><img src=x onerror=alert(1)>', card = { id: 'c' + X, t: 'a', d: 'b', lv: 1, bx: X, due: X, er: X }
  const D = L.clean({ sets: [{ id: 's' + X, cards: [card] }], best: { a: X, b: 5 }, xpd: { 1: X, 2: 3 }, log: { 1: X }, st: { rounds: X, combo: 4 }, aw: { w10: X, d3: 7 }, miss: { 'w:a': X, 'w:b': 2 },
    gs: { art: 5, plural: [X, 1], hear: [1, 2] }, plan: { t: 1 }, prefs: { goal: X, theme: X, dir: 7, mute: true } })
  assert.doesNotMatch(JSON.stringify(D), /[<>]/); assert.deepEqual([D.best, D.xpd, D.log, D.st, D.aw, D.miss, D.gs, D.prefs], [{ b: 5 }, { 2: 3 }, {}, { combo: 4 }, { d3: 7 }, { 'w:b': 2 }, { hear: [1, 2] }, { mute: true }])
  assert.ok(!('plan' in D)); assert.deepEqual(D.sets[0].cards[0], { id: 'cimg src=x onerror=alert(1)', t: 'a', d: 'b', lv: 1 })
  const mine = { sets: [{ id: 'sh-a_B-1', title: 'Т', cards: [{ id: 'a1-x', t: '<b>', d: '"', lv: 2, bx: 3, due: 9, er: 0, st: true }] }], best: { my: 12300 }, log: { 5: 1 }, plan: { t: 5, g: ['art'], weak: null, w: 'a1-x', done: { train: 1 } }, prefs: { dir: 'dt', theme: 'auto', goal: 400, shuffle: true }, gs: { art: [1.5, 20] }, miss: { 'w:a1-x': 5 } }
  assert.deepEqual(L.clean(mine), mine)
})
test('повторение с негодным уровнем и одинаковые id чинятся при загрузке', () => {
  for (const bx of [0.5, -1, 7]) { const D = L.clean(db(c('a', 'a', { bx, due: 1.5, er: -2, lv: 1 }))), x = D.sets[0].cards[0]; assert.deepEqual(x, c('a', 'a', { lv: 1 })); L.rep(D, x, true); assert.ok(Number.isInteger(x.due)) }
  const D = L.clean({ sets: [{ id: 's', title: 'A', cards: [c('a'), c('a', 'b'), c('a-2', 'c')] }, { id: 's', title: 'B', cards: [c('a', 'd')] }] }), ids = D.sets.flatMap(s => s.cards.map(x => x.id))
  assert.equal(new Set(ids).size, 4); assert.equal(ids[0], 'a'); assert.deepEqual(D.sets.map(s => s.id), ['s', 's-2']); assert.deepEqual(L.clean(D), D)
})
test('редактор не затирает то, что сохранила другая вкладка', () => {
  const r = (id, t = id) => ({ id, t, d: 'd', n: '' }), was = [r('a'), r('b'), r('c'), r('e')]
  // здесь: a исправлено, b удалено, x добавлено. Там: c исправлено, e удалено, y добавлено
  assert.deepEqual(L.rebase(was, [r('a', 'A'), r('c'), r('e'), r('x')], [r('a'), r('b'), r('c', 'C'), r('y')]), [r('a', 'A'), r('c', 'C'), r('x'), r('y')])
  assert.deepEqual(L.rebase(null, [r('a')], [r('b')]), [r('a')])
})
