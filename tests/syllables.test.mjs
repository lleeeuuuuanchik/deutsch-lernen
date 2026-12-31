import test from 'node:test'
import assert from 'node:assert/strict'
import { syllables, pieces } from '../app/game/syllables.js'
import { CATALOG } from '../app/game/pages.js'

const cut = w => syllables(w).join('·')
test('слоги: приставки, суффиксы, ch и ck, составные слова', () => {
  for (const x of 'ge·schwin·dig·keit woh·nung ge·schlos·sen be·tre·ten ver·spre·chen spra·che dru·cker wa·schen be·spre·chung ver·pa·ckung ver·trau·en schrei·en über·nach·ten vor·aus·set·zung früh·stück ku·gel·schrei·ber ent·schul·di·gung kran·ken·schwes·ter ar·beits·platz kon·trol·le rat·haus nach·bar fens·ter schwes·ter'.split(' ')) assert.equal(cut(x.replaceAll('·', '')), x)
})
test('каждое слово каталога складывается обратно, в каждом слоге есть гласная', () => {
  for (const c of CATALOG.flatMap(p => p.cards)) {
    const w = c[1].replace(/^(der|die|das) /, '').toLowerCase(); if (/\s/.test(w)) continue
    assert.equal(pieces(w).join(''), w); if (w.length > 6) for (const s of syllables(w)) assert.match(s, /[aeiouäöüy]/, w)
  }
})
test('странный ввод не ломает разбор', () => { for (const w of ['', 'e-mail', 'e-mail-adresse', 'pssssst', 'büro-stuhl', 'covid19-test']) assert.equal(pieces(w).join(''), w) })
