import test from 'node:test'
import assert from 'node:assert/strict'
import { BANK, SIZE, VERBS, verbOpts, makeDrill, tiles, check, gov, keyOf, taskOf } from '../app/game/drills.js'
import { RULES } from '../app/game/pages.js'
import { CATALOG } from '../app/game/catalog.js'

test('к каждому правилу собирается занятие без повторов', () => {
  for (const r of Object.keys(RULES)) for (let n = 0; n < 40; n++) {
    const q = makeDrill(r); assert.equal(q.length, SIZE, r); assert.equal(new Set(q.map(x => x.i)).size, SIZE, r)
    for (const x of q) {
      assert.ok(x.a && x.ru && x.why && x.say, r + ' ' + x.i)
      if (x.k === 'pick') { assert.ok(x.o.length > 1 && x.o.length < 5, r + ' ' + x.i); assert.equal(new Set(x.o).size, x.o.length); assert.equal(x.o.filter(o => check(x, o).ok).length, 1, r + ' ' + x.i) }
      if (x.k === 'order') assert.ok(check(x, tiles(x).join(' ')).ok)
    }
  }
})
test('в заданиях из текста нет опечаток в разметке', () => {
  for (const [r, l] of Object.entries(BANK)) { assert.ok(l.length > SIZE, r); for (const q of l) { assert.doesNotMatch(q.say, /[[\]|~а-яё]/i); assert.match(q.say, /^[A-ZÄÖÜ].*[.?!]$/); assert.match(q.ru, /[.?!]$/); assert.match(q.why, /\.$/); for (const a of q.alt || []) assert.deepEqual(a.replace('.', '').split(' ').sort(), tiles(q).toSorted()) } }
})
test('глаголы: верная форма одна, вторая верная форма за ошибку не выдаётся', () => {
  assert.ok(VERBS.length > 150)
  for (const v of VERBS) for (const f of ['er', 'past', 'part']) if (v[f]) for (let i = 0; i < 5; i++) assert.equal(verbOpts(v, f).filter(x => x === v[f]).length, 1)
  const of = i => VERBS.find(v => v.inf === i), all = (i, f) => new Set(Array.from({ length: 60 }, () => verbOpts(of(i), f)).flat())
  assert.ok(!all('senden', 'past').has('sendete')); assert.ok(!all('backen', 'er').has('backt')); assert.ok(!all('fahren', 'part').has('hat gefahren'))
  assert.ok(all('einsteigen', 'past').has('steigte ein')); assert.ok(all('gehen', 'part').has('hat gegangen'))
})
test('форма, написанная руками', () => {
  const q = { k: 'type', a: 'ist gegangen' }
  assert.ok(check(q, ' Ist gegangen ').ok); assert.ok(check(q, 'gegangen').again); assert.match(check(q, 'hat gegangen').msg, /вспомогательный/); assert.equal(check(q, 'ist gegeht').ok, false)
  assert.ok(check({ k: 'type', a: 'fuhr' }, 'er fuhr').ok); assert.ok(check({ k: 'type', a: 'aß' }, 'ass').ok)
})
test('управление: в примере пропущен именно предлог', () => {
  for (const c of CATALOG.filter(p => p.id.startsWith('gov-') && p.id !== 'gov-dativ').flatMap(p => p.cards)) {
    const l = c[3].split('\n'), q = gov({ t: c[1], b: c[1].replace(/ \S+$/, ''), ru: c[2], ex: l.at(-2), key: l.at(-1) })
    assert.ok(q.s, c[1]); assert.equal(q.s.join(q.gap), l.at(-2))
  }
})
test('ошибку можно найти по имени задания, и это то же задание', () => {
  for (const r of Object.keys(RULES)) for (let n = 0; n < 30; n++) {
    const l = makeDrill(r); assert.equal(new Set(l.map(q => keyOf(r, q))).size, SIZE)
    for (const q of l) { const x = taskOf(keyOf(r, q)); assert.deepEqual([x?.a, x?.ru, x?.f], [q.a, q.ru, q.f], keyOf(r, q)); if (x.o) assert.equal(x.o.filter(o => check(x, o).ok).length, 1) }
  }
  for (const [r, l] of Object.entries(BANK)) assert.equal(new Set(l.map(q => keyOf(r, q))).size, l.length, r)
  for (const k of ['', 'satz', 'satz/Такого нет.', 'nope/x', 'verben/нет/past', 'constructor/x']) assert.ok(!taskOf(k), k)
})
test('глаголы с es: форма прошедшего без настоящего', () => {
  for (const v of VERBS) assert.doesNotMatch(v.past, /,|^e[rs] /, v.inf)
  const q = taskOf('verben/gelingen/past'); assert.equal(q.a, 'gelang'); assert.equal(q.full, 'es gelang'); assert.ok(check({ ...q, k: 'type' }, 'es gelang').ok)
})
