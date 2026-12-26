import test from 'node:test'
import assert from 'node:assert/strict'
import { parseWords } from '../app/game/import.js'

const one = (s, sep) => { const r = parseWords(s, sep); assert.equal(r.length, 1, JSON.stringify(r)); return [r[0].t, r[0].d, r[0].n] }

test('разные разделители', () => {
  for (const s of ['der Hund - собака', 'der Hund — собака', 'der Hund—собака', 'der Hund\tсобака', 'der Hund = собака', 'der Hund: собака', 'der Hund;собака', 'der Hund, собака', 'der Hund собака', '"der Hund","собака"', '1. der Hund – собака', '• der Hund - собака', 'собака - der Hund', 'собака\tder Hund'])
    assert.deepEqual(one(s), ['der Hund', 'собака', ''], s)
})
test('дефис внутри слова, запятые и скобки в переводе', () => {
  assert.deepEqual(one('das T-Shirt - футболка, майка'), ['das T-Shirt', 'футболка, майка', ''])
  assert.deepEqual(one('der Hund - (домашняя) собака'), ['der Hund', '(домашняя) собака', ''])
  assert.deepEqual(one('Was machst du gern? - Что ты любишь делать?'), ['Was machst du gern?', 'Что ты любишь делать?', ''])
})
test('множественное число из словаря', () => {
  assert.deepEqual(one('der Hund, -e - собака'), ['der Hund', 'собака', 'Plural: die Hunde'])
  assert.deepEqual(one('der Apfel, ¨- - яблоко'), ['der Apfel', 'яблоко', 'Plural: die Äpfel'])
  assert.deepEqual(one('das Haus, ¨-er\tдом'), ['das Haus', 'дом', 'Plural: die Häuser'])
  assert.deepEqual(one('die Katze, die Katzen - кошка'), ['die Katze', 'кошка', 'Plural: die Katzen'])
})
test('третий столбец, одна строка, соседние строки, без перевода', () => {
  assert.equal(one('gehen\tидти\tWir gehen nach Hause.')[2], 'Wir gehen nach Hause.')
  assert.equal(parseWords('der Hund - собака; die Katze - кошка').length, 2)
  assert.deepEqual(parseWords('der Hund\nсобака\ndie Katze\nкошка').map(r => r.d), ['собака', 'кошка'])
  assert.deepEqual(one('der Hund'), ['der Hund', '', ''])
  assert.deepEqual(one('to go, идти', 'comma'), ['to go', 'идти', ''])
  assert.deepEqual(parseWords(' \n\n'), [])
})
test('таблица с кавычками', () => {
  const all = ['der Hund', 'собака', 'die Hunde']
  for (const s of ['"der Hund"\t"собака"\t"die Hunde"', 'der Hund\tсобака\tdie Hunde', 'der Hund\t"собака"\t"die Hunde"', '"der Hund","собака","die Hunde"', '"der Hund";"собака";"die Hunde"']) assert.deepEqual(one(s), all, s)
  for (const s of ['"der Hund"\t"собака"\t"die Hunde"', 'der Hund\tсобака\tdie Hunde']) assert.deepEqual(one(s, 'tab'), all, s)
  assert.deepEqual(one('"der ""große"" Hund"\t"собака ""большая"""\t""'), ['der "große" Hund', 'собака "большая"', ''])
  assert.deepEqual(one('"der Hund"\t"собака"\t'), ['der Hund', 'собака', '']); assert.deepEqual(one('"der Hund"\t"собака"'), ['der Hund', 'собака', ''])
  assert.deepEqual(one('"der Hund","собака, пёс"'), ['der Hund', 'собака, пёс', '']); assert.deepEqual(one('"der Hund",собака, пёс'), ['der Hund', 'собака, пёс', ''])
  assert.deepEqual(one('der Hund\t\tсобака', 'tab'), ['der Hund', 'собака', ''])
})
test('огромный отступ не подвешивает страницу', () => {
  const t = performance.now(); assert.deepEqual(one('der Hund' + ' '.repeat(50000) + '- собака'), ['der Hund', 'собака', '']); assert.ok(performance.now() - t < 200)
})
