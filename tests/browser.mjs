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
const b = await launch({ channel: process.env.CHROME ? undefined : 'chrome', executablePath: process.env.CHROME, headless: true, args: ['--mute-audio', '--no-sandbox', '--host-resolver-rules=MAP umlautik.test 127.0.0.1'] })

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
// верный ответ на экране не написан, берём его из снимка занятия
const right = g => g.evaluate(() => { dispatchEvent(new Event('pagehide')); return JSON.parse(sessionStorage['wortschatz-view']).V.q[0].a })
const ready = g => g.waitForFunction(() => !document.querySelector('.boot'), { timeout: 15000 })
// не localhost, чтобы события уходили, и подставная Метрика, чтобы их прочитать
async function metrika(path, data, off) {
  const c = await b.createBrowserContext(), g = await c.newPage(); g.errs = []; g.on('pageerror', e => g.errs.push(e.message))
  await g.evaluateOnNewDocument((k, j, off) => { localStorage['wortschatz-cookies'] = off ? '0' : '1'; localStorage[k] ??= j; window.calls = []; window.ym = (...a) => window.calls.push(a) }, KEY, JSON.stringify(data), off)
  await g.goto(`http://umlautik.test:${PORT}/` + path); await ready(g); return g
}
const calls = g => g.evaluate(() => { const c = window.calls.filter(x => x[0] === 115857224); return { goals: c.filter(x => x[1] === 'reachGoal').map(x => x.slice(2)), hits: c.filter(x => x[1] === 'hit').map(x => x[2].replace(location.origin, '')) } })
// верный ответ на любое задание тренировки
const answerRight = g => g.evaluate(k => {
  const $ = s => document.querySelector(s); if ($('#rnext')) return $('#rnext').click()
  const cs = JSON.parse(localStorage[k]).sets[0].cards, q = $('.qbox').innerText, c = cs.find(c => q.includes(c.t.split(' ')[1]) || q.includes(c.d) && !$('.opts')) || cs.find(c => q.includes(c.d))
  if ($('.opts')) return [...document.querySelectorAll('.opt')].find(x => x.innerText.includes(c.d))?.click()
  if ($('.arts')) $(`.arts .a-${c.t.slice(0, 3)}`).click()
  if ($('#rin')) { $('#rin').value = c.t; return $('.answer .btn').click() }
  for (const l of c.t.split(' ')[1].toLowerCase()) [...document.querySelectorAll('.tl button:not(:disabled)')].find(x => x.textContent === l).click()
  $('#chk')?.click()
}, KEY)
const click = (g, s) => g.evaluate(s => { const e = document.querySelector(s); if (!e) throw Error('нет ' + s); e.click() }, s)
const text = g => g.evaluate(() => document.querySelector('#app').innerText)
const db = g => g.evaluate(k => JSON.parse(localStorage[k]), KEY)
const signup = async (g, login) => { await g.evaluate(async login => { const r = await fetch('/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ login, password: 'password1', fresh: true }) }); if (!r.ok) throw Error('signup ' + r.status); localStorage['wortschatz-auth'] = await r.text() }, login); await g.reload(); await ready(g) }
const type = (g, s, v) => g.evaluate((s, v) => { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })) }, s, v)
const log = o => Object.values(o.log || {}).reduce((a, n) => a + n, 0)

const T = {
  async 'аналитика: занятие считается один раз, обновление его не начинает'() {
    const g = await metrika('', base()), at = day0 => (day0 || []).map(x => x[0])
    await click(g, '[data-a=game][data-g=train]')
    let e = await calls(g); assert.deepEqual(at(e.goals).filter(x => /start/.test(x)), ['training_start', 'first_training_start', 'daily_plan_start']); assert.deepEqual(e.hits, ['/play?set=all&game=train&from=home'])
    assert.deepEqual([e.goals[0][1].words_count, e.goals[0][1].entry_point, e.goals[0][1].topic_id, e.goals[0][1].days_since_first_visit], [3, 'home', 'all', 0])
    await click(g, '#rnext'); await g.reload(); await ready(g); e = await calls(g); assert.deepEqual([at(e.goals), e.hits], [[], []])
    for (let i = 0; i < 60 && !(await g.$('.fin')); i++) await answerRight(g)
    e = await calls(g); const done = e.goals.find(x => x[0] === 'training_complete')
    assert.equal(at(e.goals).filter(x => x === 'training_complete').length, 1); assert.equal(at(e.goals).filter(x => x === 'first_training_complete').length, 1)
    assert.equal(done[1].wrong_answers, 0); assert.equal(done[1].accuracy, 100); assert.ok(done[1].correct_answers >= 3)
    await click(g, '.dock [data-a=nav]'); e = await calls(g); assert.ok(!at(e.goals).includes('training_abandon')); assert.equal(e.hits.at(-1), '/'); return g
  },
  async 'аналитика: брошенная игра, «Назад», свой набор без названия'() {
    const g = await metrika('set?set=my', { ...base(), xp: 5 }); await click(g, '[data-a=mode][data-m=cards]')
    await click(g, '[data-a=fc][data-k="1"]'); await click(g, '.sbar [data-a=nav]')
    let e = await calls(g); const x = e.goals.filter(x => /^training/.test(x[0])); assert.deepEqual(x.map(x => x[0]), ['training_start', 'training_abandon'])
    assert.deepEqual([x[1][1].topic_id, x[1][1].progress_percent, x[1][1].correct_answers, x[1][1].exit_type, x[1][1].training_type], ['own', 33, 1, 'leave', 'cards'])
    assert.ok(!e.goals.some(x => /^first_/.test(x[0]))); assert.deepEqual(e.hits, ['/cards?set=own', '/set?set=own']); assert.ok(!JSON.stringify(await g.evaluate(() => window.calls)).includes('Мой'))
    await click(g, '[data-a=tab][data-to=games]'); await click(g, '[data-a=tab][data-to=me]'); await g.goBack(); await g.waitForFunction(() => location.pathname === '/games')
    await new Promise(r => setTimeout(r, 300)); assert.deepEqual((await calls(g)).hits.slice(2), ['/games', '/profile', '/games']); return g
  },
  async 'аналитика: отключена, заблокирована или свой компьютер'() {
    const off = await metrika('', base(), true); await click(off, '[data-a=game][data-g=train]'); const e = await calls(off); assert.deepEqual([e.goals, e.hits, (await db(off)).an], [[], [], undefined]); assert.deepEqual(off.errs, [])
    const g = await open('', base(), () => { localStorage['wortschatz-cookies'] = '1'; window.sent = 0; window.ym = () => { window.sent++ } }); await click(g, '[data-a=game][data-g=train]'); assert.equal(await g.evaluate(() => window.sent), 0); assert.ok((await db(g)).an)
    const no = await metrika('', base()); await no.evaluate(() => { window.ym = () => { throw Error('blocked') } }); await click(no, '[data-a=game][data-g=train]'); assert.ok(await no.$('.run')); return no
  },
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
    // скрипты придерживаем: на быстрой машине заставка исчезает раньше первого кадра
    await g.setRequestInterception(true); g.on('request', r => setTimeout(() => r.continue().catch(() => {}), r.resourceType() === 'script' ? 500 : 0))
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
  async 'упражнения к правилу: ошибка возвращается, результат сохраняется'() {
    const g = await open('rules/satz'); await click(g, '[data-a=drill]'); let n = 0, wrong = 0
    while (!(await g.$('.fin'))) {
      assert.ok(n++ < 14, 'занятие не кончается')
      if (n === 1) { const o = await g.$('[data-a=dskip]'); if (o) await click(g, '[data-a=dskip]'); else { const ok = await right(g); await g.evaluate(ok => [...document.querySelectorAll('[data-a=dopt]')].find(x => x.dataset.o !== ok).click(), ok) } assert.ok(await g.$('.panel.no')); wrong++ }
      else { const ok = await right(g); if (await g.$('[data-a=dopt]')) await g.evaluate(ok => [...document.querySelectorAll('[data-a=dopt]')].find(x => x.dataset.o === ok).click(), ok); else for (const w of ok.replace(/[.?!]$/, '').split(' ')) await g.evaluate(w => [...document.querySelectorAll('[data-a=bput]:not(:disabled)')].find(x => x.textContent === w).click(), w); if (await g.$('#chk')) await click(g, '#chk'); assert.ok(await g.$('.panel.ok')) }
      await click(g, '[data-a=dnext]')
    }
    const d = await db(g); assert.equal(n, 11); assert.equal(d.best['rule:satz'], 9); assert.equal(d.sets.length, 0); assert.equal(log(d), 11)
    await click(g, '.dock [data-a=nav]'); assert.match(await text(g), /Лучший результат: 9 из 10/); assert.deepEqual(g.errs, []); return g
  },
  async 'все правила: упражнения открываются и отвечают'() {
    const g = await open('rules')
    for (const r of await g.$$eval('.rc', l => l.map(e => e.dataset.v))) {
      await go(g, 'practice?rule=' + r)
      for (let i = 0; i < 6; i++) {
        assert.doesNotMatch(await text(g), /undefined|NaN/)
        if (await g.$('[data-a=dopt]')) await click(g, '[data-a=dopt]'); else await click(g, '[data-a=dskip]')
        assert.ok(await g.$('.panel'), r); if (i === 2) { await g.reload(); await ready(g); assert.ok(await g.$('.panel'), r + ' после обновления') } await click(g, '[data-a=dnext]')
      }
    }
    assert.deepEqual(g.errs, []); return g
  },
  async 'мои ошибки: попадают из игры и правила, уходят после верного ответа'() {
    const g = await open('', { ...base(), xp: 5, st: { rounds: 1 } }); await g.evaluate(() => { Math.random = () => 0.5 })
    await click(g, '[data-a=tab][data-to=games]'); assert.doesNotMatch(await text(g), /Мои ошибки/); await click(g, '[data-a=game][data-g=art]')
    // ошибаемся в первом слове, дальше отвечаем верно: в этом же раунде ошибка не уходит
    const art = () => g.evaluate(k => { dispatchEvent(new Event('pagehide')); const id = JSON.parse(sessionStorage['wortschatz-view']).V.q[0].id; return JSON.parse(localStorage[k]).sets[0].cards.find(c => c.id === id).t.slice(0, 3) }, KEY)
    const a0 = await art(); await click(g, `.arts .opt:not(.a-${a0})`); await click(g, '#rnext')
    while (!(await g.$('.fin'))) { await click(g, '.arts .a-' + await art()); await click(g, '#rnext') }
    let m = Object.keys((await db(g)).miss); assert.equal(m.length, 1); assert.match(m[0], /^art:/)
    await go(g, 'practice?rule=satz'); const ok = await right(g); if (await g.$('[data-a=dskip]')) await click(g, '[data-a=dskip]'); else await g.evaluate(ok => [...document.querySelectorAll('[data-a=dopt]')].find(x => x.dataset.o !== ok).click(), ok)
    m = Object.keys((await db(g)).miss); assert.equal(m.length, 2); await go(g, ''); assert.match(await text(g), /2 ошибки ждут разбора/)
    await click(g, '[data-a=tab][data-to=mist]'); assert.match(await text(g), /Артикли[^]*Правила/); assert.equal(await g.evaluate(() => location.pathname), '/mistakes'); await g.reload(); await ready(g)
    await click(g, '[data-a=game][data-g=mistakes]'); assert.equal(await art(), a0); await g.reload(); await ready(g); await click(g, '.arts .a-' + a0); assert.equal(Object.keys((await db(g)).miss).length, 1)
    await click(g, '#rnext'); assert.match(await text(g), /Дальше: правила/); await click(g, '.dock [data-a=drill]')
    const v = await right(g); if (await g.$('[data-a=dopt]')) await g.evaluate(v => [...document.querySelectorAll('[data-a=dopt]')].find(x => x.dataset.o === v).click(), v); else for (const w of v.replace(/[.?!]$/, '').split(' ')) await g.evaluate(w => [...document.querySelectorAll('[data-a=bput]:not(:disabled)')].find(x => x.textContent === w).click(), w)
    if (await g.$('#chk')) await click(g, '#chk')
    await click(g, '[data-a=dnext]'); assert.deepEqual((await db(g)).miss, {}); assert.equal((await db(g)).best['rule:mistakes'], undefined); await click(g, '.dock [data-a=nav]'); assert.match(await text(g), /Ошибок нет/)
    await go(g, 'play?set=mistakes&game=mistakes&from=mist'); assert.match(await text(g), /Ошибок нет/); await go(g, 'practice?rule=mistakes'); assert.match(await text(g), /Ошибок нет/); assert.deepEqual(g.errs, []); return g
  },
  async 'старый айфон: сайт открывается без новых функций браузера'() {
    const g = await open('rules/rektion', null, () => { delete Object.groupBy; delete Map.groupBy; delete Array.prototype.toReversed; delete Array.prototype.toSorted; delete Array.prototype.findLast })
    assert.match(await text(g), /warten auf/); await go(g, 'import'); await type(g, 'textarea', 'der Hund - собака\nder Hund - собака'); assert.deepEqual(g.errs, []); return g
  },
  async 'чужой набор не сбрасывает выученное, а при ошибке сети открывается после обновления'() {
    const g = await open('', { ...base({}, [card('a', 'der Hund', 'собака', { lv: 2, bx: 6, due: 99999 })]), xp: 5 }); let off = true; await g.setRequestInterception(true)
    g.on('request', r => !r.url().includes('/api/share/') ? r.continue() : off ? r.abort() : r.respond({ contentType: 'application/json', body: JSON.stringify({ title: 'Друг', cards: [['der Hund', 'собака', ''], ['die Kuh', 'корова', '']] }) }))
    await go(g, 'shared?s=abc'); await g.waitForFunction(() => /Проверь интернет/.test(document.body.innerText)); off = false; await g.reload(); await ready(g); await g.waitForSelector('[data-a=takes]')
    await click(g, '[data-a=takes]'); const c = (await db(g)).sets[0].cards; assert.deepEqual([c[0].lv, c[0].bx, c[0].due, c[1].lv], [2, 6, 99999, 0]); return g
  },
  async 'тест на уровень продолжается после обновления, ссылка для пароля открывается в той же вкладке'() {
    const g = await open('level'); await click(g, '[data-a=lvgo]'); await click(g, '[data-a=lvp]'); await g.evaluate(() => location.reload()); await g.waitForNavigation().catch(() => {}); await ready(g)
    assert.ok(await g.$('[data-a=lvp]:not(:disabled)')); await go(g, 'games'); await go(g, 'reset'); assert.match(await text(g), /целиком/)
    await g.evaluate(() => { location.hash = 'pass.abc' }); await g.waitForSelector('[name=fresh]', { timeout: 3000 }); assert.deepEqual(g.errs, []); return g
  },
  async 'исправил опечатку: выученное такое же слово в другом наборе не сбрасывается'() {
    const g = await open('edit?set=x', { ...base(), sets: [{ id: 'x', title: 'X', at: 2, cards: [card('a', 'der Hunt', 'собака', { lv: 1, bx: 1, due: 1 })] }, { id: 'y', title: 'Y', at: 1, cards: [card('b', 'der Hund', 'собака', { lv: 2, bx: 6, due: 99999 })] }] })
    await type(g, '.erow input', 'der Hund'); await click(g, '[data-a=esave]'); await click(g, '.modal [data-m=fix]')
    assert.deepEqual((await db(g)).sets.map(s => [s.cards[0].t, s.cards[0].lv, s.cards[0].bx]), [['der Hund', 2, 6], ['der Hund', 2, 6]]); return g
  },
  async 'чужая копия не выполняет код и не роняет сайт'() {
    const X = '<img src=x onerror="window.pwned=1">', d = { ...base(), xp: 5, st: { rounds: 1 }, best: { 'flash:all': X, 'rule:satz': X }, log: { 1: X }, xpd: { 1: X }, prefs: { goal: X }, gs: { art: 5 }, plan: { t: Math.floor(Date.now() / 864e5) } }
    d.sets[0].id = 'q"' + X; const g = await open('profile', { ...base(), xp: 5 }); await type(g, '#rs', JSON.stringify(d)); await click(g, '[data-a=restore]')
    for (const p of ['', 'games', 'words', 'profile', 'rules/satz']) { await go(g, p); await new Promise(r => setTimeout(r, 150)); assert.equal(await g.evaluate(() => window.pwned), undefined, p) }
    assert.equal((await db(g)).sets[0].cards.length, 3); assert.deepEqual(g.errs, []); return g
  },
  async 'поддержать: ссылка открывается отдельно и считается один раз'() {
    const g = await open('support', null, () => { window.log = []; const f = console.info; console.info = (...a) => { window.log.push(a.join(' ')); f(...a) }; localStorage['wortschatz-debug'] = '1'; localStorage['wortschatz-cookies'] = '1'; addEventListener('click', e => { window.stopped = e.defaultPrevented; e.preventDefault() }) })
    const a = await g.$eval('[data-pay]', e => [e.href, e.target, e.rel]); assert.match(a[0], /^https:\/\/t\.tb\.ru\//); assert.deepEqual(a.slice(1), ['_blank', 'noopener'])
    await click(g, '[data-pay]'); assert.equal(await g.evaluate(() => window.stopped), false); assert.equal(await g.evaluate(() => window.log.filter(x => x.includes('support_click')).length), 1)
    await click(g, '.ft [data-to=priv]'); await click(g, '.ft [data-to=sup]'); assert.match(await text(g), /Леван Л\./); assert.deepEqual(g.errs, []); return g
  },
  async 'первый запуск: уровень, темы, цель и сразу занятие'() {
    const g = await open(''); await click(g, '[data-a=start]'); await click(g, '[data-a=stl][data-v=A1]')
    assert.ok(await g.$('[data-a=stn]:disabled')); await click(g, '[data-id=a1-stadt]'); await click(g, '[data-id=a1-essen]'); await click(g, '[data-id=a1-essen]')
    await g.reload(); await ready(g); await click(g, '[data-a=stn]'); await click(g, '[data-a=stg][data-v="100"]'); await click(g, '[data-a=stgo]')
    const d = await db(g); assert.deepEqual(d.sets.map(s => s.id), ['a1-stadt']); assert.equal(d.prefs.goal, 100); assert.match(await text(g), /Новое слово/)
    await go(g, 'start'); assert.equal(await g.evaluate(() => location.pathname), '/'); assert.deepEqual(g.errs, []); return g
  },
  async 'удалённый сразу после публикации набор по ссылке не открывается'() {
    const g = await open('', base()); await signup(g, 'share-1'); await new Promise(r => setTimeout(r, 500))
    // новый набор: сам он уйдёт на сервер только через 4 секунды
    await click(g, '.nav [data-to=sets]'); await click(g, '[data-a=new]'); await type(g, '[data-k=t][data-i="0"]', 'der Baum'); await type(g, '[data-k=d][data-i="0"]', 'дерево'); await click(g, '[data-a=esave]'); await click(g, '[data-a=share]'); await g.waitForSelector('#shl')
    const id = (await g.$eval('#shl', e => e.value)).split('s=')[1], st = () => g.evaluate(id => fetch('/api/share/' + id).then(r => r.status), id); assert.equal(await st(), 200)
    await click(g, '[data-a=closeb]'); await click(g, '[data-a=drop]'); await click(g, '[data-a=drop]')
    for (let i = 0; i < 40 && await st() !== 404; i++) await new Promise(r => setTimeout(r, 250))
    assert.equal(await st(), 404); assert.deepEqual((await db(g)).sets.map(s => s.id), ['my']); return g
  },
  async 'редактор в двух вкладках: слова из обеих остаются'() {
    const g = await open('edit?set=my', base()), h = await g.browserContext().newPage(); await go(h, 'edit?set=my')
    const add = async (p, t) => { await click(p, '[data-a=erow]'); const n = (await p.$$('[data-k=t]')).length - 1; await type(p, `[data-k=t][data-i="${n}"]`, t); await type(p, `[data-k=d][data-i="${n}"]`, 'п ' + t); await click(p, '[data-a=esave]') }
    await add(h, 'die Kuh'); await g.waitForFunction(k => localStorage[k].includes('Kuh'), {}, KEY); await new Promise(r => setTimeout(r, 200)); await add(g, 'das Pferd')
    assert.deepEqual((await db(g)).sets[0].cards.map(c => c.t), ['der Hund', 'die Katze', 'das Haus', 'das Pferd', 'die Kuh']); return g
  },
  async 'копия не поместилась: прежние слова на месте и в хранилище'() {
    const g = await open('profile', base()); await type(g, '#rs', JSON.stringify({ sets: [{ id: 'z', title: 'Чужой', cards: [card('z', 'der Baum', 'дерево')] }] }))
    await g.evaluate(k => { const f = Storage.prototype.setItem; Storage.prototype.setItem = function (a, v) { if (a === k && v.includes('Baum')) throw new DOMException('x', 'QuotaExceededError'); return f.call(this, a, v) } }, KEY)
    // подсказка живёт 2,5 секунды: ловим её в самой странице, иначе на медленной машине она исчезнет раньше, чем тест её прочитает
    const said = await g.evaluate(() => new Promise((ok, no) => {
      new MutationObserver((_, o) => { const t = document.querySelector('.toast'); if (t) { o.disconnect(); ok(t.textContent) } }).observe(document.body, { childList: true })
      setTimeout(() => no(Error('подсказка не появилась')), 10000); document.querySelector('[data-a=restore]').click()
    }))
    assert.match(said, /Не поместилось/); assert.deepEqual((await db(g)).sets.map(s => s.id), ['my']); return g
  },
  async 'вошёл другой человек: чужой ввод из редактора не показываем, а свой после входа гостя остаётся'() {
    const g = await open('edit?set=my', base()), title = () => g.$eval('[data-a-input=etitle]', e => e.value)
    await type(g, '[data-a-input=etitle]', 'Черновик'); await g.evaluate(() => { localStorage['wortschatz-base'] = '{"uid":1}' }); await g.reload(); await ready(g); assert.equal(await title(), 'Черновик')
    await g.evaluate(() => { localStorage['wortschatz-base'] = '{"uid":2}' }); await g.reload(); await ready(g); assert.equal(await title(), 'Мой'); return g
  },
  async 'другое настоящее слово не сходит за опечатку'() {
    const ask = async w => { const g = await open('play?set=my&game=train', base({}, [card('a', 'leben', 'жить', { lv: 2, bx: 3, due: 1 }), card('b', 'lieben', 'любить', { lv: 2, bx: 3, due: 99999 })]))
      await type(g, '#rin', w); await g.$eval('#rin', e => e.form.requestSubmit()); await g.waitForSelector('#rnext'); const c = (await db(g)).sets[0].cards[0]; assert.deepEqual(g.errs, []); return c.er ? 'no' : 'ok' }
    assert.equal(await ask('lieben'), 'no'); assert.equal(await ask('lebem'), 'ok'); assert.equal(await ask('leben'), 'ok')
  },
  async 'собери слово: проверка по кнопке, стереть одну часть и всё, видно место ошибки'() {
    const g = await open('play?set=my&game=build', base({}, [card('a', 'der Hund', 'собака', { lv: 2, bx: 2, due: 1 })])), put = w => g.evaluate(w => { for (const x of w) [...document.querySelectorAll('[data-a=bput]:not(:disabled)')].find(b => b.textContent === x).click() }, w)
    const n = () => g.$$eval('[data-a=bback]', l => l.map(e => e.textContent).join(''))
    assert.equal(await g.$$eval('.cell', l => l.length), 4); await put('hu'); await click(g, '[data-a=bundo]'); assert.equal(await n(), 'h'); assert.equal(await g.$$eval('.cell', l => l.length), 3)
    const r = await (await g.$('[data-a=bundo]')).boundingBox(); await put('u'); await g.mouse.move(r.x + 20, r.y + 20); await g.mouse.down(); await new Promise(r => setTimeout(r, 700)); await g.mouse.up(); assert.equal(await n(), '')
    await put('hudn'); assert.ok(!await g.$('.panel')); assert.ok(await g.$('#chk:disabled')); await click(g, '[data-a=rpa][data-o=der]'); assert.ok(await g.$('#chk:not(:disabled)'))
    await g.keyboard.press('Enter'); assert.ok(await g.$('.panel.no')); assert.equal(await g.$$eval('.slots button', l => l.map(e => e.className).join()), 'ok,ok,no,no'); return g
  },
  async 'собери слово из слогов: в слове из двух слогов есть два лишних'() {
    const one = async (t, parts, all) => { const g = await open('play?set=my&game=build', base({}, [card('a', t, 'перевод', { lv: 2, bx: 2, due: 1 })])), tl = await g.$$eval('[data-a=bput]', l => l.map(e => e.textContent))
      assert.equal(tl.length, all, t + ' ' + tl); assert.equal(await g.$$eval('.cell', l => l.length), parts.length)
      for (const x of parts) await g.evaluate(x => [...document.querySelectorAll('[data-a=bput]:not(:disabled)')].find(b => b.textContent === x).click(), x)
      await click(g, '[data-a=rpa]:nth-child(2)'); await click(g, '#chk'); assert.ok(await g.$('.panel.ok'), t); assert.deepEqual(g.errs, []) }
    await one('die Wohnung', ['woh', 'nung'], 4); await one('die Geschwindigkeit', ['ge', 'schwin', 'dig', 'keit'], 4); await one('die Schrift', [...'schrift'], 7)
  },
  async 'перетаскивание: в слово, внутри слова, обратно, мимо и слово на перевод'() {
    const g = await open('play?set=my&game=build', base({}, [card('a', 'der Hund', 'собака', { lv: 2, bx: 2, due: 1 })]))
    const word = () => g.$$eval('[data-a=bback]', l => l.map(e => e.textContent).join(''))
    const box = (sel, t) => g.evaluate((sel, t) => { const r = [...document.querySelectorAll(sel)].find(e => !e.disabled && (!t || e.textContent === t)).getBoundingClientRect(); return [r.x, r.y, r.width, r.height] }, sel, t)
    const pull = async ([x, y, w, h], X, Y) => { await g.mouse.move(x + w / 2, y + h / 2); await g.mouse.down(); await g.mouse.move(X, Y, { steps: 6 }); await g.mouse.up(); await new Promise(r => setTimeout(r, 60)); assert.ok(!await g.$('.dragged')) }
    const P = '[data-a=bput]', B = '[data-a=bback]', S = await box('.slots'), end = [S[0] + S[2] - 6, S[1] + S[3] / 2]
    await pull(await box(P, 'h'), ...end); await pull(await box(P, 'n'), ...end); assert.equal(await word(), 'hn')
    let r = await box(B, 'n'); await pull(await box(P, 'u'), r[0] + 4, r[1] + 20); assert.equal(await word(), 'hun', 'вставка в середину')
    await pull(await box(P, 'd'), 5, 5); assert.equal(await word(), 'hun', 'мимо: ничего не меняется')
    r = await box(B, 'h'); await pull(await box(B, 'n'), r[0] + 4, r[1] + 20); assert.equal(await word(), 'nhu', 'перестановка')
    await pull(await box(B, 'n'), 5, 5); assert.equal(await word(), 'hu', 'вытащил обратно')
    r = await box(P, 'n'); await g.mouse.click(r[0] + 10, r[1] + 10); assert.equal(await word(), 'hun', 'нажатие работает')
    const m = await open('match?set=my', base()); await click(m, '[data-a=mstart]')
    const at = t => m.evaluate(t => { const r = [...document.querySelectorAll('.mgrid .tile')].find(e => e.textContent === t).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] }, t)
    const [a, b] = [await at('der Hund'), await at('собака')]; await m.mouse.move(...a); await m.mouse.down(); await m.mouse.move(...b, { steps: 6 }); await m.mouse.up()
    assert.equal(await m.$$eval('.tile.gone', l => l.length), 2); assert.deepEqual(m.errs, [])
    return g
  },
  async 'упражнение с вводом: подсказка сохраняет написанное, клавиатура сжимает картинку'() {
    const g = await open('practice?rule=verben'); await g.setViewport({ width: 390, height: 760, isMobile: true, hasTouch: true })
    for (let i = 0; i < 60 && !await g.$('#rin'); i++) { if (await g.$('.fin')) await click(g, '.dock [data-a=drill]'); else { const v = await right(g); await g.evaluate(v => [...document.querySelectorAll('[data-a=dopt]')].find(x => x.dataset.o === v).click(), v); await click(g, '[data-a=dnext]') } }
    await type(g, '#rin', 'x'); await click(g, '[data-a=rhint]'); assert.match(await text(g), /Начинается на «.»/); assert.equal(await g.$eval('#rin', e => e.value), 'x')
    await g.focus('#rin'); await g.setViewport({ width: 390, height: 400, isMobile: true, hasTouch: true }); await g.waitForSelector('body.kb')
    assert.ok(await g.evaluate(() => scrollY + document.querySelector('.uml').getBoundingClientRect().bottom <= 400), 'поле и буквы над клавиатурой'); return g
  },
  async 'клавиатура айфона: под ответом нет пустоты, экран идёт за видимой частью'() {
    // настоящей клавиатуры в Chrome нет: окно остаётся высоким, меняется только подставной visualViewport
    const g = await open('write?set=my', base(), () => { const v = Object.assign(new EventTarget(), { width: 390, height: 760, offsetTop: 0 }); Object.defineProperty(window, 'visualViewport', { value: v }) })
    await g.setViewport({ width: 390, height: 760, isMobile: true, hasTouch: true }); await g.focus('#win')
    await g.evaluate(() => { visualViewport.height = 440; visualViewport.offsetTop = 120; visualViewport.dispatchEvent(new Event('resize')) }); await g.waitForSelector('body.kb')
    const m = await g.evaluate(() => ({ top: document.querySelector('.sbar').getBoundingClientRect().top, end: document.querySelector('.tools').getBoundingClientRect().bottom, doc: document.documentElement.scrollHeight }))
    assert.ok(m.top >= 120 && m.end <= 560 && m.end > 530, JSON.stringify(m)); assert.equal(m.doc, 760)
    await g.evaluate(() => { document.activeElement.blur(); visualViewport.height = 760; visualViewport.offsetTop = 0; visualViewport.dispatchEvent(new Event('resize')) }); await g.waitForFunction(() => !document.body.classList.contains('kb')); return g
  },
  async 'после выхода из аккаунта тема остаётся, слова нет'() {
    const g = await open('', base({ theme: 'dark' })); await signup(g, 'theme-1'); await go(g, 'profile'); await g.waitForFunction(() => /Всё сохранено/.test(document.body.innerText))
    await Promise.all([g.waitForNavigation(), click(g, '[data-a=logout]')]); await ready(g)
    assert.equal(await g.evaluate(() => document.documentElement.dataset.theme), 'dark'); const d = await db(g); assert.equal(d.prefs.theme, 'dark'); assert.ok(!d.sets.some(s => s.id === 'my')); return g
  },
  async 'обычные кнопки стоят на месте, не поверх экрана'() {
    const g = await open('profile', base()); await g.setViewport({ width: 390, height: 760, isMobile: true, hasTouch: true })
    for (const p of ['profile', 'import', 'sets', 'games', '']) { await go(g, p); assert.deepEqual(await g.$$eval('.btn', l => l.filter(e => getComputedStyle(e).position === 'fixed').map(e => e.innerText)), [], p) }
    return g
  },
  async 'предлог после глагола: варианты разные'() {
    const g = await open('catalog/gov-1'); await click(g, '[data-a=take]'); await go(g, 'play?set=gov-1&game=cloze')
    const o = await g.$$eval('.opt', l => l.map(e => e.innerText.replace(/\d/g, '').trim())); assert.equal(o.length, 4); assert.equal(new Set(o).size, 4); return g
  },
}
let bad = 0
await Promise.all(Object.entries(T).map(async ([n, f]) => { try { const g = await f(); assert.deepEqual(g?.errs ?? [], []); console.log('ok  ', n) } catch (e) { bad++; console.log('FAIL', n, '\n    ', e.stack) } }))
await b.close(); srv.kill(); process.exit(bad ? 1 : 0)
