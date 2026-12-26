import test from 'node:test'
import assert from 'node:assert/strict'
import { local, message } from '../server/utils/remind.js'
import { cleanSet } from '../server/utils/shared.js'
import { CATALOG } from '../app/game/catalog.js'
import { SEED } from '../app/game/words.js'
import { genOf } from '../app/game/genitive.js'
test('местные день и час', () => {
  const t = Date.UTC(2026, 11, 26, 21, 30), d = Date.UTC(2026, 11, 26) / 864e5
  assert.deepEqual(local('UTC', t), { day: d, hour: 21 }); assert.deepEqual(local('Asia/Tbilisi', t), { day: d + 1, hour: 1 })
  assert.throws(() => local('Nope/Nope', t))
})
test('текст напоминания', () => {
  const c = (t, x) => ({ t, lv: 1, bx: 1, ...x }), sets = [{ cards: [c('a', { due: 10 }), c('b', { due: 9 }), c('a', { due: 10 }), c('z', { due: 50 }), { t: 'n', lv: 0 }] }]
  assert.equal(message({ sets }, 10), 'Пора повторить 2 слова')
  assert.equal(message({ sets, log: { 10: 3 } }, 10), '')
  assert.equal(message({ sets, log: { 9: 3, 8: 1, 7: 1 } }, 10), 'Пора повторить 2 слова. Дней подряд уже 3, не прерывай')
  assert.equal(message({ sets }, 5), 'Тебя ждут новые слова: 1'); assert.equal(message({ sets: [] }, 5), ''); assert.equal(message(null, 5), '')
})
test('чужой набор проверяется', () => {
  assert.deepEqual(cleanSet({ title: ' A ', cards: [['x', 'y', 5]], evil: 1 }), { title: 'A', cards: [['x', 'y', '']] })
  for (const b of [null, {}, { title: 'A', cards: [] }, { title: 'A', cards: [['x']] }, { title: 'A', cards: [{}] }, { title: 'A'.repeat(300), cards: [['x', 'y']] }]) assert.equal(cleanSet(b), null)
})
test('каталог: у слов есть всё и id не повторяются', () => {
  const all = [...SEED, ...CATALOG].flatMap(s => s.cards)
  assert.equal(new Set(all.map(c => c[0])).size, all.length)
  for (const s of CATALOG) for (const [id, t, d, n] of s.cards) assert.ok(/^[a-z0-9-]+$/.test(id) && t && d && n.split('\n').some(l => /[.?!]$/.test(l)), id)
})
test('родительный падеж', () => {
  const all = [...SEED, ...CATALOG].flatMap(s => s.cards)
  // формы, записанные в самих карточках, совпадают с правилом
  for (const [, t, , n] of all) { const g = n?.match(/^Genitiv: (.+)$/m)?.[1]; if (g) assert.equal(genOf(t), g) }
  // после свистящих всегда -es
  for (const [, t] of all) if (/^(der|das) \S*(s|ß|x|z|[^t]sch)$/.test(t)) assert.match(genOf(t), /es$/, t)
  assert.equal(genOf('der Kunde'), 'des Kunden'); assert.equal(genOf('die Katze'), 'der Katze'); assert.equal(genOf('das Kino'), 'des Kinos')
  assert.equal(genOf('der Unbekannte'), ''); assert.equal(genOf('gehen'), '')
})
test('глаголы: формы и управление', () => {
  for (const s of CATALOG.filter(s => /^(st|gov)-/.test(s.id))) for (const [, t, d, n] of s.cards) {
    const [f, ex, gov] = n.split('\n')
    assert.match(f, /^(e[rs] [^,]+, )?[^–,]+ – (hat|ist) \S+/, t); assert.ok(d && /[.?!]$/.test(ex), t)
    // «warten auf»: предлог в управлении тот же, и в примере он стоит отдельным словом
    if (/^gov-\d/.test(s.id)) { const p = t.split(' ').at(-1); assert.match(gov, new RegExp(`^${p} \\+ (Akk|Dat)$`), t); assert.ok(` ${ex}`.includes(` ${p} `), t) }
    else assert.ok(ex.includes(t.replace('sich ', '')), t)
  }
})
