// Продуктовая аналитика: занятия от начала до конца, достижения, возвращения. Отправляет useAnalytics.ts.
// Место занятия и счёт лежат в V.sn вместе с самим занятием, поэтому обновление страницы его продолжает, а не начинает заново.
// Одноразовые отметки лежат в DB.an вместе с прогрессом: синхронизируются с аккаунтом и не повторяются на другом устройстве.
import { allowed, setCommon, trackEvent, type EventName, type GameType, type Level, type SessionResult, type SessionStart, type TrainingType } from "../composables/useAnalytics.ts";
import { CATALOG, metaOf, packUrl } from "./pages.js";
import { ls } from "./ls.js";

interface Card { id: string; lv: number }
interface Pack { id: string; level: Level }
interface WordSet { id: string; at?: number; cards: Card[] }
// f: день первого визита, k: что уже отправлено, d: план и цель за день t
interface Marks { f: number; k: Record<string, number>; d: { t: number; s?: number; c?: number; g?: number } }
interface Db { sets: WordSet[]; log?: Record<string, number>; xpd?: Record<string, number>; xp?: number; aw?: Record<string, number>; st?: { rounds?: number }; an?: Marks }
type Kind = TrainingType | GameType;
export interface Session {
	id: string; kind: Kind; set: string; from: string; n: number; att: number;
	ok: number; no: number; ms: number; on: number; p: number; rev?: number; done?: 1;
}
interface View { v: string; sn?: Session; pack?: string; lvl?: Level; id?: string; r?: string }
interface Host {
	db: () => Db; view: () => View; store: () => void; day: () => number; streak: () => number; learned: () => number;
	// шаги плана на сегодня и какие из них сделаны
	plan: () => { steps: string[]; done: Record<string, number> } | null;
	progress: (v: View) => number;
}

const WORDS = [5, 10, 20, 50, 100, 250, 500, 1000] as const, STREAKS = [3, 7, 14, 30] as const, DAYS = [1, 3, 7, 14, 30] as const;
const TRAIN = ["train", "cards", "learn", "test", "write", "rule", "mistakes"];
const OPEN = "wortschatz-open", FIRST = "wortschatz-first", LOST_AFTER = 30 * 60e3;
const ALL = CATALOG as unknown as Pack[], PACKS = new Map(ALL.map(p => [p.id, p]));
let h: Host;
let live: { v: View; sn: Session } | null = null;

export const isPublic = (id: string) => PACKS.has(id) || id === "all" || id === "hard" || id === "mistakes";
const topic = (id: string) => ({ topic_id: isPublic(id) || id.startsWith("rule-") ? id : "own", ...(PACKS.has(id) && { level: PACKS.get(id)!.level }) });
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n) || 0));
const accuracy = (ok: number, no: number) => clamp(ok / (ok + no || 1) * 100);

// ===== Отметки =====
const localDay = (ms: number) => { const d = new Date(ms); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
// самый ранний след занятий: у тех, кто пришёл до аналитики, дня первого визита мы не знаем
function firstDay(db: Db) {
	const days = [...Object.keys(db.log ?? {}), ...Object.keys(db.xpd ?? {})].map(Number).concat(db.sets.map(s => s.at ? localDay(s.at) : NaN));
	return Math.min(h.day(), ...days.filter(d => d > 0));
}
const started = (db: Db) => !!(db.xp || db.st?.rounds);
const today = (m: Marks) => m.d.t === h.day() ? m.d : (m.d = { t: h.day() });
const setDone = (s?: WordSet) => !!s?.cards.length && s.cards.every(c => c.lv === 2);

// всё, что выполнено на сейчас: ключ отметки и как её отправить
function reached(db: Db) {
	const out: [string, () => void][] = [], n = h.learned(), st = h.streak();
	for (const w of WORDS) if (n >= w) out.push([`w${w}`, () => trackEvent(`first_${w}_words`)]);
	for (const d of STREAKS) if (st >= d) out.push([`s${d}`, () => trackEvent(`streak_${d}`)]);
	const done = new Set(db.sets.filter(s => PACKS.has(s.id) && setDone(s)).map(s => s.id));
	for (const id of done) out.push([`t:${id}`, () => trackEvent("topic_complete", topic(id))]);
	for (const level of ["A1", "A2", "B1"] as const) {
		// наборы, которых нет в поиске, служебные: для уровня они не нужны
		const all = ALL.filter(p => p.level === level && metaOf(packUrl(p)));
		if (all.every(p => done.has(p.id))) out.push([`l:${level}`, () => trackEvent("level_complete", { level })]);
	}
	return out;
}
// true, если отметки ещё не было
function mark(key: string) {
	const m = h.db().an;
	if (!m || m.k[key] || !allowed()) return false;
	m.k[key] = h.day();
	return true;
}
// Старые заслуги отмечаем молча: их заработали до аналитики или на другом устройстве, и там же отправили
function baseline() {
	const db = h.db(), old = started(db), isNew = !db.an, was = db.an;
	const m: Marks = db.an = { f: Math.min(was?.f ?? h.day(), firstDay(db)), k: { ...was?.k }, d: { ...(was?.d ?? { t: 0 }) } };
	const quiet = (k: string) => { m.k[k] ??= h.day(); };
	for (const [k] of reached(db)) quiet(k);
	for (const d of STREAKS) if (db.aw?.[`d${d}`]) quiet(`s${d}`);
	for (const w of WORDS) if (db.aw?.[`w${w}`]) quiet(`w${w}`);
	if (old) { quiet("start"); quiet("finish"); }
	if (db.sets.length) quiet("topic");
	if (isNew) {
		for (const d of DAYS) if (h.day() - m.f >= d) quiet(`r${d}`);
		const p = h.plan();
		if (p?.steps.some(s => p.done[s])) today(m).s = 1;
		if (p?.steps.every(s => p.done[s])) today(m).c = 1;
	}
	return isNew && !old && !db.sets.length;
}
// D1 это визит ровно на следующий календарный день после первого, D7 ровно на седьмой
function visit() {
	const m = h.db().an;
	if (!m || !allowed()) return;
	const n = h.day() - m.f, d = DAYS.find(x => x === n);
	if (d && mark(`r${d}`)) { h.store(); trackEvent(`retention_d${d}`); }
}
let timer: ReturnType<typeof setTimeout> | undefined;
function check() {
	clearTimeout(timer);
	timer = undefined;
	if (!h.db().an || !allowed()) return;
	const fresh = reached(h.db()).filter(([k]) => mark(k));
	if (!fresh.length) return;
	h.store();
	for (const [, send] of fresh) send();
}
// прогресс сохранён: проверим достижения один раз, а не после каждой записи
export const saved = () => { if (h && allowed()) timer ??= setTimeout(check, 400); };
// перед заменой DB: заработанное здесь отправляем, пока оно ещё наше
export const flush = () => { if (timer) check(); };
// DB заменили целиком: копия, облако, другая вкладка
export function replaced(keep?: Marks, write = true) {
	if (!allowed()) return;
	const db = h.db(), an = db.an;
	// уже отправленное в этом браузере второй раз не отправляем, даже если вернулась старая копия
	if (keep) db.an = an ? { f: Math.min(an.f, keep.f), k: { ...keep.k, ...an.k }, d: keep.d.t > an.d.t ? keep.d : { ...(keep.d.t === an.d.t && keep.d), ...an.d } } : keep;
	baseline();
	// другой вкладке в ответ не пишем: иначе они перебрасывались бы записями без конца
	if (write) h.store();
	visit();
}

// ===== Занятия =====
const start = (s: Session): SessionStart => ({ ...topic(s.set), entry_point: s.from, words_count: s.n, attempt_number: s.att });
const result = (s: Session): SessionResult => ({ ...start(s), duration_seconds: Math.round(s.ms / 1000), correct_answers: s.ok, wrong_answers: s.no, accuracy: accuracy(s.ok, s.no) });
const isTrain = (k: Kind): k is TrainingType => TRAIN.includes(k);
const typed = (k: Kind) => isTrain(k) ? { training_type: k } : { game_type: k };
// время считаем, только пока вкладка на экране
const pause = (s: Session) => { if (s.on) { s.ms += Date.now() - s.on; s.on = 0; } };

export function begin(v: View, kind: Kind, set: string, from: string, n: number, due = 0) {
	if (!allowed()) { live = null; return; }
	const cur = live && live.sn.kind === kind && live.sn.set === set ? live.sn : null;
	// поменял настройки посреди занятия, и оно собралось заново: это то же занятие
	if (cur && !cur.done) {
		v.sn = Object.assign(cur, { ok: 0, no: 0, n });
		live = { v, sn: cur };
		return;
	}
	leave();
	const sn: Session = v.sn = { id: Math.random().toString(36).slice(2, 10), kind, set, from, n, att: (cur?.att ?? 0) + 1, ok: 0, no: 0, ms: 0, on: Date.now(), p: 0, ...(due && { rev: due }) };
	live = { v, sn };
	if (isTrain(kind)) trackEvent("training_start", { ...start(sn), training_type: kind });
	else {
		trackEvent("game_start", { ...start(sn), game_type: kind });
		if (cur) trackEvent("game_restart", { ...start(sn), game_type: kind });
	}
	if (due) trackEvent("review_start", { ...start(sn), words_count: due });
	if (mark("start")) trackEvent("first_training_start", { ...start(sn), ...typed(kind) });
	const m = h.db().an, p = h.plan();
	if (m && p?.steps.includes(kind) && !today(m).s) {
		today(m).s = 1;
		trackEvent("daily_plan_start", { steps_count: p.steps.length });
	}
	h.store();
}
export function answer(v: View, ok: boolean, n = 1) {
	if (v.sn && !v.sn.done) v.sn[ok ? "ok" : "no"] += n;
}
export function complete(v: View, perfect = false) {
	const s = v.sn;
	if (!s || s.done) return;
	s.done = 1;
	pause(s);
	if (live?.sn === s) live = { v, sn: s };
	const r = result(s), kind = s.kind;
	if (isTrain(kind)) trackEvent("training_complete", { ...r, training_type: kind });
	else {
		trackEvent("game_complete", { ...r, game_type: kind });
		if (perfect) trackEvent("game_perfect", { ...r, game_type: kind });
	}
	if (s.rev) trackEvent("review_complete", { ...r, words_count: s.rev });
	if (mark("finish")) trackEvent("first_training_complete", { ...r, ...typed(kind) });
	const m = h.db().an, p = h.plan();
	if (m && p?.steps.every(x => p.done[x]) && !today(m).c) {
		today(m).c = 1;
		trackEvent("daily_plan_complete", { steps_count: p.steps.length });
	}
	h.store();
}
function abandon(s: Session, exit_type: "leave" | "close") {
	if (s.done) return;
	s.done = 1;
	pause(s);
	const r = { ...result(s), progress_percent: clamp(s.p), exit_type };
	if (isTrain(s.kind)) trackEvent("training_abandon", { ...r, training_type: s.kind });
	else trackEvent("game_abandon", { ...r, game_type: s.kind });
}
function leave() {
	if (!live) return;
	if (!live.sn.done) live.sn.p = h.progress(live.v);
	abandon(live.sn, "leave");
	live = null;
}

// Закрытую вкладку от обновления страницы в этот момент не отличить. Поэтому записываем незаконченное занятие,
// а если за полчаса никто к нему не вернулся, следующий визит отправит его как брошенное
type Open = Record<string, Session & { at: number }>;
const opened = (): Open => { try { return JSON.parse(ls.get(OPEN) || "{}") || {}; } catch { return {}; } };
const keepOpen = (o: Open) => { if (Object.keys(o).length) ls.set(OPEN, JSON.stringify(o)); else ls.del(OPEN); };
export function hide() {
	if (!live || live.sn.done || !allowed()) return;
	live.sn.p = h.progress(live.v);
	pause(live.sn);
	keepOpen({ ...opened(), [live.sn.id]: { ...live.sn, at: Date.now() } });
}
export function show() {
	visit();
	if (!live || live.sn.done || live.sn.on) return;
	const o = opened();
	// пока вкладка спала, другая уже посчитала занятие брошенным
	if (!o[live.sn.id] && !ls.off) { live.sn.done = 1; return; }
	delete o[live.sn.id];
	keepOpen(o);
	live.sn.on = Date.now();
}
function sweep() {
	const o = opened();
	let n = 0;
	for (const [id, s] of Object.entries(o)) if (Date.now() - s.at > LOST_AFTER) { delete o[id]; n++; abandon(s, "close"); }
	if (n) keepOpen(o);
}
// вкладку обновили: занятие продолжается с того же места
export function resume(v: View) {
	screen = screenOf(v);
	shown = v.v;
	topicId = topicOf(v);
	if (!v.sn || !allowed()) return;
	live = { v, sn: v.sn };
	if (!v.sn.done) show();
}
// занятие было в этой вкладке, но открыли другой адрес
export function lost(sn?: Session) {
	if (!sn || sn.done || !allowed()) return;
	const o = opened();
	if (!o[sn.id]) return;
	sn = o[sn.id]!;
	delete o[sn.id];
	keepOpen(o);
	abandon(sn, "leave");
}

// ===== Экраны =====
let screen = "", shown = "", topicId = "";
const screenOf = (v: View) => [v.v, v.v === "cat" ? v.pack ?? "" : v.v === "set" ? v.id : v.v === "rules" ? v.r ?? "" : ""].join("|");
// одна и та же тема: страница в каталоге, набор и упражнения по нему. Возврат из упражнения её заново не открывает
const topicOf = (v: View) => v.v === "cat" ? v.pack ?? "" : v.id ?? "";
// вызывается при каждой отрисовке, но отправляет только при смене экрана
export function view(v: View) {
	if (!h || !allowed()) return;
	if (live && v.sn !== live.sn) leave();
	const key = screenOf(v), same = topicOf(v) === topicId, entry_point = shown || "direct";
	if (key === screen) return;
	screen = key;
	shown = v.v;
	topicId = topicOf(v);
	if (topicId && PACKS.has(topicId) && (v.v === "cat" || v.v === "set")) { if (!same) trackEvent("topic_open", { ...topic(topicId), entry_point }); }
	else if (v.v === "cat" && entry_point !== "cat") trackEvent("catalog_open", { entry_point });
	else if (v.v === "me") trackEvent("profile_open", { entry_point });
	else if (v.v === "aw") trackEvent("awards_open", { entry_point });
	else if (v.v === "rules" && v.r) trackEvent("rule_open", { rule_id: v.r, entry_point });
}

// ===== Разовые действия =====
export function added(id: string, n: number) {
	trackEvent("topic_add", { ...topic(id), words_count: n });
	if (mark("topic")) { h.store(); trackEvent("first_topic_add", { ...topic(id), words_count: n }); }
}
export const removed = (id: string) => trackEvent("topic_remove", topic(id));
export const levelPick = (level?: string) => { if (level === "A1" || level === "A2" || level === "B1") trackEvent("level_select", { level, entry_point: h.view().v }); };
export const levelTest = (level: Level | undefined, ok: number, no: number) => trackEvent("level_test_complete", { level: level ?? "none", correct_answers: ok, wrong_answers: no, accuracy: accuracy(ok, no) });
export function dayGoal(goal_points: number) {
	const m = h?.db().an;
	if (!m || !allowed() || today(m).g) return;
	today(m).g = 1;
	trackEvent("daily_goal_reached", { goal_points });
}
let heard = 0;
// больше тридцати за вкладку ничего нового не скажут, а запросы лишние
export const audio = (slow: boolean) => { if (heard++ < 30) trackEvent("audio_play", { entry_point: h.view().v, speed: slow ? "slow" : "normal" }); };
export const event = trackEvent;
export type { EventName };

// Зовётся при запуске и когда статистику включили снова
export function init(host: Host) {
	h = host;
	if (!allowed()) return;
	const db = h.db(), first = !db.an && baseline();
	if (first) try { sessionStorage.setItem(FIRST, "1"); } catch { /* хранилище запрещено */ }
	setCommon(() => {
		const m = h.db().an;
		let is = false;
		try { is = sessionStorage.getItem(FIRST) === "1"; } catch { /* хранилище запрещено */ }
		return m ? { is_first_session: is, days_since_first_visit: Math.max(0, h.day() - m.f), streak_days: h.streak(), learned_words_total: h.learned() } : null;
	});
	h.store();
	// сначала сайт восстановит занятие этой вкладки, потом ищем брошенные
	setTimeout(sweep);
	visit();
	check();
}
