// Отправка событий в Яндекс Метрику. Что и когда отправлять, решает app/game/track.ts, таблица целей в docs/analytics.md.
// Счётчик подключён один раз в nuxt.config.ts. Если человек его отключил, ничего не отправляем и не копим.
export const COUNTER = 115857224;
export const COOKIE_KEY = "wortschatz-cookies";
const DEBUG_KEY = "wortschatz-debug";

export type Level = "A1" | "A2" | "B1";
export type TrainingType = "train" | "cards" | "learn" | "test" | "write" | "rule" | "mistakes";
export type GameType = "cloze" | "plural" | "art" | "hear" | "build" | "phrase" | "flash" | "match";

// Добавляются сами ко всем событиям, кроме audio_play
export interface CommonParams {
	is_first_session: boolean;
	days_since_first_visit: number;
	streak_days: number;
	learned_words_total: number;
}
interface Topic {
	// id готовой темы, rule-… (упражнения к правилу), all, hard или own. Названия и id своих наборов не отправляем
	topic_id: string;
	level?: Level;
}
export interface SessionStart extends Topic {
	entry_point: string;
	words_count: number;
	attempt_number: number;
}
export interface SessionResult extends SessionStart {
	duration_seconds: number;
	correct_answers: number;
	wrong_answers: number;
	accuracy: number;
}
export interface SessionAbandon extends SessionResult {
	progress_percent: number;
	// leave: ушёл на другой экран, close: закрыл вкладку (узнаём при следующем визите)
	exit_type: "leave" | "close";
}
type AsTraining<T> = T & { training_type: TrainingType };
type AsGame<T> = T & { game_type: GameType };
type AsAny<T> = T & ({ training_type: TrainingType } | { game_type: GameType });
type Empty = Record<never, never>;
type Milestone<K extends string> = Record<K, Empty>;

export interface AnalyticsEvents extends
	Milestone<`first_${5 | 10 | 20 | 50 | 100 | 250 | 500 | 1000}_words`>,
	Milestone<`streak_${3 | 7 | 14 | 30}`>,
	Milestone<`retention_d${1 | 3 | 7 | 14 | 30}`> {
	onboarding_complete: { level: Level; topics_count: number; words_count: number; goal_points: number };
	first_topic_add: Topic & { words_count: number };
	first_training_start: AsAny<SessionStart>;
	first_training_complete: AsAny<SessionResult>;

	training_start: AsTraining<SessionStart>;
	training_complete: AsTraining<SessionResult>;
	training_abandon: AsTraining<SessionAbandon>;
	review_start: SessionStart;
	review_complete: SessionResult;
	game_start: AsGame<SessionStart>;
	game_complete: AsGame<SessionResult>;
	game_abandon: AsGame<SessionAbandon>;
	game_perfect: AsGame<SessionResult>;
	game_restart: AsGame<SessionStart>;

	topic_open: Topic & { entry_point: string };
	topic_add: Topic & { words_count: number };
	topic_remove: Topic;
	topic_complete: Topic;
	level_select: { level: Level; entry_point: string };
	level_complete: { level: Level };
	level_test_start: Empty;
	level_test_complete: { level: Level | "none"; correct_answers: number; wrong_answers: number; accuracy: number };

	daily_plan_start: { steps_count: number };
	daily_plan_complete: { steps_count: number };
	daily_goal_reached: { goal_points: number };
	award_unlock: { award_id: string };
	rank_up: { rank: number };
	audio_play: { entry_point: string; speed: "normal" | "slow" };

	catalog_open: { entry_point: string };
	profile_open: { entry_point: string };
	awards_open: { entry_point: string };
	rule_open: { rule_id: string; entry_point: string };

	set_create: { words_count: number };
	import_complete: { words_count: number };
	set_share: { words_count: number };
	shared_set_add: { words_count: number };
	signup_complete: Empty;
	login_complete: Empty;
	support_click: Empty;
	pwa_install: Empty;
	reminder_enable: Empty;
	voice_download: Empty;
	setting_change: { setting: "sound" | "theme" | "daily_goal"; value: string | number };
}
export type EventName = keyof AnalyticsEvents;

type Ym = (id: number, method: string, ...args: unknown[]) => void;
type Win = Window & { ym?: Ym };

const read = (key: string) => {
	try { return localStorage.getItem(key); }
	catch { return null; }
};
// вне браузера статистики нет; запрет человека читаем каждый раз: он может отключить её в любой момент
export const allowed = () => typeof window !== "undefined" && read(COOKIE_KEY) !== "0";
const debug = () => !!(import.meta as { dev?: boolean }).dev || read(DEBUG_KEY) === "1";
const isLocal = () => /^(localhost|127\.[\d.]+|\[::1\]|0\.0\.0\.0|10\.[\d.]+|192\.168\.[\d.]+|.+\.local)$/.test(location.hostname);

// Очередь до загрузки Метрики это сам ym: код счётчика сразу создаёт функцию, которая копит вызовы, а tag.js их забирает.
// Скрипт заблокирован: вызовы остаются в памяти вкладки и ни на что не влияют
function send(method: "reachGoal" | "hit", ...args: unknown[]) {
	if (!allowed()) return;
	if (debug()) console.info("[analytics]", method, JSON.stringify(args));
	if (isLocal()) return;
	try { (window as Win).ym?.(COUNTER, method, ...args); }
	catch (e) { console.warn("analytics", e); }
}

let last = "", lastAt = 0;
let common: () => CommonParams | null = () => null;
export const setCommon = (f: () => CommonParams | null) => { common = f; };

export function trackEvent<K extends EventName>(name: K, ...rest: Empty extends AnalyticsEvents[K] ? [] : [params: AnalyticsEvents[K]]) {
	if (!allowed()) return;
	const own = rest[0] ?? {}, key = name + JSON.stringify(own), now = Date.now();
	// двойное нажатие или два обработчика на одно действие
	if (key === last && now - lastAt < 500) return;
	last = key;
	lastAt = now;
	// озвучку слушают десятки раз подряд, а в визите не больше 512 параметров
	send("reachGoal", name, name === "audio_play" ? own : { ...common(), ...own });
}

// Адрес для статистики: без ссылки на чужой набор и без id своих наборов
export function pageKey(url: string, isPublic: (setId: string) => boolean) {
	const u = new URL(url, "https://umlautik.ru"), set = u.searchParams.get("set");
	u.searchParams.delete("s");
	u.searchParams.delete("show");
	if (set && !isPublic(set)) u.searchParams.set("set", "own");
	return u.pathname + u.search;
}
let page: string | null = null;
// Первый просмотр отправляет сам счётчик при запуске, дальше по одному на каждый новый адрес
export function trackPage(key: string, title: string) {
	const from = page;
	page = key;
	if (from !== null && from !== key) send("hit", location.origin + key, { title, referer: location.origin + from });
}

export const useAnalytics = () => ({ trackEvent });
