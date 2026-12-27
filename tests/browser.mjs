// Главные сценарии в настоящем браузере: npm run test:web. Нужна готовая сборка (.output или папка из OUT) и Chrome
import { launch } from 'puppeteer-core'
import { spawn } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'

const PORT = process.env.PORT || 4390, U = `http://localhost:${PORT}/`, KEY = 'wortschatz-v2'
const srv = spawn('node', [join(process.env.OUT || '.output', 'server/index.mjs')], { env: { ...process.env, PORT, DB_FILE: join(mkdtempSync(join(tmpdir(), 'uml-')), 'a.db') }, stdio: 'inherit' })
for (let i = 0; ; i++) { try { await fetch(U); break } catch (e) { if (i > 50) throw e; await new Promise(r => setTimeout(r, 200)) } }
const b = await launch({ channel: process.env.CHROME ? undefined : 'chrome', executablePath: process.env.CHROME, headless: true, args: ['--mute-audio', '--no-sandbox'] })

const card = (id, t, d, x = {}) => ({ id, t, d, lv: 0, st: false, ...x })
const base = (prefs = {}, cards = [card('a', 'der Hund', 'собака'), card('b', 'die Katze', 'кошка'), card('c', 'das Haus', 'дом')]) =>
  ({ sets: [{ id: 'my', title: 'Мой', at: 1, cards }], seen: { own: 1 }, prefs: { dir: 'td', shuffle: false, starred: false, mute: true, ...prefs }, best: {}, last: null })
// data: что лежит в хранилище до первого открытия; hack: порча браузера
async function open(path, data, hack) {
  const c = await b.createBrowserContext(), g = await c.newPage(); g.errs = []; g.on('pageerror', e => g.errs.push(e.message))
  await g.evaluateOnNewDocument((k, j) => { try { localStorage['wortschatz-cookies'] ??= '0'; if (j && !localStorage[k]) localStorage[k] = j } catch {} }, KEY, data && JSON.stringify(data))
  if (hack) await g.evaluateOnNewDocument(hack)
  await go(g, path); return g
}
const go = async (g, path) => { await g.goto(U + path); await g.waitForFunction(() => !document.querySelector('.boot'), { timeout: 15000 }) }
const click = (g, s) => g.evaluate(s => { const e = document.querySelector(s); if (!e) throw Error('нет ' + s); e.click() }, s)
const text = g => g.evaluate(() => document.querySelector('#app').innerText)
const db = g => g.evaluate(k => JSON.parse(localStorage[k]), KEY)
const type = (g, s, v) => g.evaluate((s, v) => { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })) }, s, v)
const log = o => Object.values(o.log || {}).reduce((a, n) => a + n, 0)

const T = {
  async 'место кончилось: редактор держит правки, повтор сохраняет'() {
    const g = await open('edit?set=my', base())
    await g.evaluate(() => { const f = Storage.prototype.setItem; window.full = true; Storage.prototype.setItem = function (...a) { if (window.full) throw new DOMException('x', 'QuotaExceededError'); return f.apply(this, a) } })
    await type(g, '[data-k=t]', 'der Tisch'); await click(g, '[data-a=esave]')
    assert.match(await text(g), /не сохранил изменения/); assert.equal(await g.$eval('[data-k=t]', e => e.value), 'der Tisch'); assert.ok(await g.$('[data-a=dl]'))
    await g.evaluate(() => { window.full = false }); await click(g, '[data-a=again]')
    assert.equal((await db(g)).sets[0].cards[0].t, 'der Tisch'); assert.equal((await db(g)).sets.length, 1); assert.equal(await g.$('.lost'), null); return g
  },
  async 'хранилище запрещено: сайт работает и предупреждает'() {
    const g = await open('catalog/a1-stadt', null, () => { for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { get() { throw new DOMException('no', 'SecurityError') } }) })
    assert.match(await text(g), /Прогресс не сохранится/); await click(g, '[data-a=take]'); await click(g, '[data-a=open]')
    assert.match(await text(g), /die Stadt/); return g
  },
  async 'при обновлении не мелькает гостевая главная'() {
    const g = await open('', base(), () => { const f = () => { const e = document.querySelector('.boot'); if (e && document.querySelector('#ssr')) { window.seen = (window.seen || 0) + 1; if (getComputedStyle(e).opacity !== '1') window.leak = (window.leak || 0) + 1 } requestAnimationFrame(f) }; f() })
    await go(g, ''); const r = await g.evaluate(() => [window.seen > 0, window.leak || 0]); assert.deepEqual(r, [true, 0]); return g
  },
  async 'карточку удалили в другой вкладке'() {
    const g = await open('cards?set=my', base()), h = await g.browserContext().newPage()
    await go(h, ''); await h.evaluate(k => { const d = JSON.parse(localStorage[k]); d.sets[0].cards.shift(); localStorage[k] = JSON.stringify(d) }, KEY)
    await g.waitForFunction(() => /1 \/ 2/.test(document.querySelector('.sbar').innerText)); await g.bringToFront()
    assert.match(await g.$eval('.fc .w', e => e.innerText), /Katze/); await g.keyboard.press('ArrowRight')
    const d = await db(g); assert.equal(log(d), 1); assert.equal(d.sets[0].cards[0].lv, 2)
    await h.evaluate(k => { const d = JSON.parse(localStorage[k]); d.sets[0].cards = []; localStorage[k] = JSON.stringify(d) }, KEY)
    await g.waitForFunction(() => location.pathname === '/set'); return g
  },
  async '«Знаю → Назад» ничего не накручивает'() {
    const g = await open('cards?set=my', base())
    for (let i = 0; i < 3; i++) { await click(g, '[data-a=fc][data-k="1"]'); assert.equal(log(await db(g)), 1); await click(g, '[data-a=fcUndo]') }
    const d = await db(g); assert.equal(d.xp, 0); assert.equal(log(d), 0); assert.deepEqual(d.xpd, {}); assert.equal(d.sets[0].cards[0].lv, 0); return g
  },
  async 'заменил слово: спрашиваем про прогресс'() {
    const know = () => base({}, [card('a', 'der Hund', 'собака', { lv: 2, bx: 3, due: 99999 }), card('b', 'die Katze', 'кошка')])
    for (const [how, bx] of [['new', undefined], ['fix', 3]]) {
      const g = await open('edit?set=my', know()); await type(g, '[data-k=t]', 'der Baum'); await click(g, '.sticky [data-a=esave]')
      assert.match(await text(g), /der Hund → der Baum/); assert.equal((await db(g)).sets[0].cards[0].t, 'der Hund')
      await click(g, `.modal [data-m=${how}]`); const c = (await db(g)).sets[0].cards[0]; assert.deepEqual([c.t, c.bx], ['der Baum', bx]); assert.deepEqual(g.errs, [])
    }
    const g = await open('edit?set=my', know()); await type(g, '[data-k=d]', 'пёс'); await click(g, '.sticky [data-a=esave]'); assert.equal((await db(g)).sets[0].cards[0].bx, 3); return g
  },
  async 'избранных нет: предлагаем весь набор'() {
    for (const m of ['cards', 'learn', 'write']) { const g = await open(m + '?set=my', base({ starred: true })); assert.match(await text(g), /Избранных слов нет/); await click(g, '[data-a=allw]'); assert.doesNotMatch(await text(g), /Избранных слов нет/); assert.equal((await db(g)).prefs.starred, false); assert.deepEqual(g.errs, []) }
  },
  async 'чужой артикль это ошибка'() {
    const g = await open('write?set=my', base({ dir: 'dt' }, [card('a', 'der Hund', 'собака')])); await type(g, '#win', 'die Hund'); await click(g, '.answer .btn')
    assert.ok(await g.$('.panel.no')); return g
  },
  async 'негодная копия не портит прогресс, странная чинится'() {
    const g = await open('profile', base()), put = async x => { await g.evaluate(j => { document.querySelector('#rs').value = j; document.querySelector('[data-a=restore]').click() }, JSON.stringify(x)); await go(g, 'profile') }
    await put({ sets: [{ id: 's', cards: [{ id: 'a', t: 1, d: 'x' }] }] }); assert.equal((await db(g)).sets[0].id, 'my')
    await put({ ...base(), prefs: null, xp: 'много', sets: [{ id: 's', title: 'S', cards: [card('a', 'x', 'y', { n: 5 })] }] })
    assert.equal((await db(g)).sets[0].id, 's'); assert.doesNotMatch(await text(g), /NaN|undefined|много/); return g
  },
  async 'предлог после глагола: варианты разные'() {
    const g = await open('catalog/gov-1'); await click(g, '[data-a=take]'); await go(g, 'play?set=gov-1&game=cloze')
    const o = await g.$$eval('.opt', l => l.map(e => e.innerText.replace(/\d/g, '').trim())); assert.equal(o.length, 4); assert.equal(new Set(o).size, 4); return g
  },
}
let bad = 0
await Promise.all(Object.entries(T).map(async ([n, f]) => { try { const g = await f(); assert.deepEqual(g?.errs ?? [], []); console.log('ok  ', n) } catch (e) { bad++; console.log('FAIL', n, '\n    ', e.stack) } }))
await b.close(); srv.kill(); process.exit(bad ? 1 : 0)
