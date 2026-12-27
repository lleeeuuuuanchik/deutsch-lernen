import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { merge } from '../app/game/merge.js'
import { clean, day } from '../shared/logic.js'

// браузер понарошку: хранилища, адрес и Метрика, которая записывает вызовы
const box = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) } }
let sent = []
Object.assign(globalThis, { localStorage: box(), sessionStorage: box(), location: { hostname: 'umlautik.ru', origin: 'https://umlautik.ru' }, window: { ym: (id, m, ...a) => sent.push([m, ...a]) } })
const T = await import('../app/game/track.ts'), A = await import('../app/composables/useAnalytics.ts')
const names = () => { const n = sent.filter(x => x[0] === 'reachGoal').map(x => x[1]); sent = []; return n }
const cards = (n, lv = 0) => Array.from({ length: n }, (_, i) => ({ id: 'c' + i, lv }))
const base = (x = {}) => ({ sets: [], log: {}, xpd: {}, xp: 0, aw: {}, st: { rounds: 0 }, ...x })
let D, V, today, plan
function site(db, t = day()) {
	D = db; V = { v: 'home' }; today = t; plan = null; sent = []
	T.init({ db: () => D, view: () => V, store() {}, day: () => today, streak: () => D.streak || 0, learned: () => D.sets.flatMap(s => s.cards).filter(c => c.lv === 2).length, plan: () => plan, progress: v => v.pct ?? 0 })
}
const wait = ms => new Promise(r => setTimeout(r, ms))

test('старые заслуги не выдаются за новые', async () => {
	const t = day()
	site(base({ xp: 900, st: { rounds: 9 }, streak: 8, log: { [t - 7]: 5 }, sets: [{ id: 'my', cards: [...cards(60, 2), ...cards(40)] }] }), t)
	assert.deepEqual(names(), []); assert.equal(D.an.f, t - 7)
	V = { v: 'cards' }; T.begin(V, 'cards', 'my', 'set', 3); T.complete(V); assert.deepEqual(names(), ['training_start', 'training_complete'])
	for (const c of D.sets[0].cards) c.lv = 2
	T.saved(); T.saved(); await wait(450); assert.deepEqual(names(), ['first_100_words'])
	D.streak = 14; T.saved(); await wait(450); assert.deepEqual(names(), ['streak_14'])
	D.streak = 0; T.saved(); await wait(450); D.streak = 14; T.saved(); await wait(450); assert.deepEqual(names(), [])
})
test('возвращение: ровно в свой день и один раз', () => {
	site(base(), 1000); assert.deepEqual(names(), [])
	for (const [t, want] of [[1000, []], [1001, ['retention_d1']], [1001, []], [1002, []], [1003, ['retention_d3']], [1008, []], [1014, ['retention_d14']], [1030, ['retention_d30']]]) { today = t; T.show(); assert.deepEqual(names(), want, 'день ' + t) }
	const old = D; site(old, 1007); assert.deepEqual(names(), ['retention_d7'])
})
test('первая тема, первое занятие и план на день', () => {
	site(base()); T.added('a1-stadt', 20); T.added('a1-essen', 20); assert.deepEqual(names(), ['topic_add', 'first_topic_add', 'topic_add'])
	plan = { steps: ['train', 'art'], done: {} }
	const go = (k, end = true) => { V = { v: 'run' }; T.begin(V, k, 'all', 'home', 5, k === 'train' ? 2 : 0); if (end) { plan.done[k] = 1; T.complete(V, true); T.complete(V, true) } return names() }
	assert.deepEqual(go('train'), ['training_start', 'review_start', 'first_training_start', 'daily_plan_start', 'training_complete', 'review_complete', 'first_training_complete'])
	assert.deepEqual(go('art'), ['game_start', 'game_complete', 'game_perfect', 'daily_plan_complete'])
	assert.deepEqual(go('art'), ['game_start', 'game_restart', 'game_complete', 'game_perfect'])
})
test('настройки посреди занятия его не бросают, а уход бросает один раз', () => {
	site(base({ xp: 1 })); V = { v: 'cards' }; T.begin(V, 'cards', 'x', 'set', 5); T.answer(V, true)
	V = { v: 'cards' }; T.begin(V, 'cards', 'x', 'set', 5); T.answer(V, false); assert.deepEqual(names(), ['training_start'])
	V.pct = 40; V = { v: 'home' }; T.view(V); T.view(V)
	const x = sent.find(x => x[1] === 'training_abandon')[2]; assert.deepEqual([x.correct_answers, x.wrong_answers, x.progress_percent, x.topic_id], [0, 1, 40, 'own'])
	assert.deepEqual(names(), ['training_abandon'])
})
test('закрытая вкладка: брошено, только если за полчаса не вернулись', async () => {
	site(base({ xp: 1 })); V = { v: 'run' }; T.begin(V, 'hear', 'all', 'games', 9); T.hide(); names()
	const saved = structuredClone(V); T.show(); T.hide(); T.resume(saved); await wait(5); assert.deepEqual(names(), [])
	T.hide(); const o = JSON.parse(localStorage.getItem('wortschatz-open')); for (const k in o) o[k].at -= 31 * 60e3; localStorage.setItem('wortschatz-open', JSON.stringify(o))
	site(D); await wait(5); const x = sent.find(x => x[1] === 'game_abandon'); assert.equal(x[2].exit_type, 'close'); assert.deepEqual(names(), ['game_abandon'])
	// та вкладка проснулась позже: занятие уже посчитано
	T.show(); T.complete(saved); assert.deepEqual(names(), [])
})
test('отметки сливаются между устройствами и переживают старую копию', () => {
	const a = { f: 10, k: { w5: 11 }, d: { t: 20, s: 1 } }, b = { f: 12, k: { r1: 13 }, d: { t: 20, c: 1 } }, db = an => ({ sets: [], upd: 1, an })
	assert.deepEqual(merge(null, db(a), db(b)).an, { f: 10, k: { w5: 11, r1: 13 }, d: { t: 20, s: 1, c: 1 } })
	assert.deepEqual(merge(db(a), db(b), db(a)).an, merge(db(a), db(a), db(b)).an); assert.deepEqual(merge(null, { sets: [] }, db(b)).an, b)
	assert.equal(clean({ sets: [], an: { f: 'x' } }).an, undefined); assert.deepEqual(clean(db(a)).an, a)
	site(base({ an: structuredClone(a) }), 20); names(); const was = D.an; D = base(); T.replaced(was); assert.equal(D.an.k.w5, 11); assert.equal(D.an.f, 10); assert.deepEqual(names(), [])
})
test('просмотры: один на адрес, без чужих ссылок и своих id', () => {
	const key = u => A.pageKey(u, T.isPublic)
	assert.equal(key('/shared?s=секрет'), '/shared'); assert.equal(key('/set?set=abc123&show=st'), '/set?set=own')
	assert.equal(key('/play?set=a1-stadt&game=art&from=games'), '/play?set=a1-stadt&game=art&from=games')
	sent = []; for (const p of ['/', '/games', '/games', '/play?set=all&game=art&from=games', '/games']) A.trackPage(p, 't')
	assert.deepEqual(sent.map(x => [x[1], x[2].referer]), [['https://umlautik.ru/games', 'https://umlautik.ru/'], ['https://umlautik.ru/play?set=all&game=art&from=games', 'https://umlautik.ru/games'], ['https://umlautik.ru/games', 'https://umlautik.ru/play?set=all&game=art&from=games']])
})
test('без Метрики, с запретом и на своём компьютере ничего не уходит и не падает', () => {
	site(base()); names(); const ym = window.ym, go = () => A.trackEvent('login_complete')
	delete window.ym; go(); window.ym = () => { throw Error('x') }; go(); window.ym = ym
	localStorage.setItem('wortschatz-cookies', '0'); go(); D = base(); T.replaced(); assert.equal(D.an, undefined); localStorage.removeItem('wortschatz-cookies')
	location.hostname = 'localhost'; go(); location.hostname = 'umlautik.ru'; assert.deepEqual(sent, [])
	A.trackEvent('signup_complete'); A.trackEvent('signup_complete'); assert.deepEqual(names(), ['signup_complete'])
})
test('первый просмотр: счётчик тоже не получает чужие ссылки', () => {
	const src = readFileSync(new URL('../nuxt.config.ts', import.meta.url), 'utf8').match(/var u=(location\.href.*);/)[1], url = href => Function('location', 'return ' + src)({ href })
	assert.equal(url('https://umlautik.ru/shared?s=abc'), 'https://umlautik.ru/shared?'); assert.equal(url('https://umlautik.ru/set?set=sh-tok&x=1'), 'https://umlautik.ru/set?set=own&x=1')
	assert.equal(url('https://umlautik.ru/play?set=abc123&game=art'), 'https://umlautik.ru/play?set=own&game=art')
	for (const u of ['https://umlautik.ru/play?set=all&game=art', 'https://umlautik.ru/set?set=a1-stadt', 'https://umlautik.ru/?utm_source=x']) assert.equal(url(u), u)
})
test('документы: перечислены все события из кода и только они', () => {
	const file = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8')
	const types = file('app/composables/useAnalytics.ts').match(/interface AnalyticsEvents[^]*?\n}/)[0]
	const code = [...types.matchAll(/^\t(\w+): /gm)].map(m => m[1])
	for (const [, a, list, b] of types.matchAll(/`(\w+)\$\{([\d |]+)\}(\w*)`/g)) code.push(...list.split(' | ').map(n => a + n + b))
	const goals = JSON.parse(file('docs/metrika-goals.json')).goals.map(g => g.id), table = [...file('docs/analytics.md').matchAll(/^\| [^|]+ \| `(\w+)` \| [^|]+ \| [^|]+ \| \[/gm)].map(m => m[1])
	assert.ok(code.length > 50); assert.deepEqual(goals.toSorted(), code.toSorted()); assert.deepEqual(table, goals)
})
