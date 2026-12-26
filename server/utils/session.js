import { createHash, randomBytes } from 'node:crypto'
import { db } from './db.js'
const NAME = 'session', DAYS = 180
// в базе только отпечаток: украденная база не даёт войти
const print = t => createHash('sha256').update(t).digest('hex')
const cookie = e => ({ httpOnly: true, sameSite: 'lax', path: '/', secure: getRequestProtocol(e, { xForwardedProto: true }) === 'https' })

export function openSession(e, userId) {
  const token = randomBytes(32).toString('base64url')
  db.prepare('delete from sessions where exp<?').run(Date.now())
  db.prepare('insert into sessions values(?,?,?)').run(print(token), userId, Date.now() + DAYS * 864e5)
  setCookie(e, NAME, token, { ...cookie(e), maxAge: DAYS * 86400 })
}
export function closeSession(e) {
  db.prepare('delete from sessions where token=?').run(print(getCookie(e, NAME) || ''))
  deleteCookie(e, NAME, cookie(e))
}
// номер человека. x-uid: за кого себя считает вкладка; если вошёл уже другой, чужие слова не трогаем
export function needUser(e) {
  const id = db.prepare('select user_id id from sessions where token=? and exp>?').get(print(getCookie(e, NAME) || ''), Date.now())?.id
  if (!id || String(id) !== getHeader(e, 'x-uid')) throw createError({ statusCode: 401, message: 'no session' })
  return id
}

// защита от подбора пароля. ponytail: счётчики в памяти одного процесса, при нескольких процессах перенести в базу
const hits = new Map()
// в политике конфиденциальности обещано не хранить IP дольше: устаревшее убираем по часам
setInterval(() => { const now = Date.now(); for (const [k, h] of hits) if (h.end < now) hits.delete(k) }, 5 * 60e3).unref()
export function limit(key, max, ms = 10 * 60e3) {
  const now = Date.now()
  let h = hits.get(key)
  if (!h || h.end < now) hits.set(key, h = { n: 0, end: now + ms })
  if (++h.n > max) throw createError({ statusCode: 429, message: 'too many' })
}
export const unlimit = key => hits.delete(key)
// тело запроса не больше max байт
export async function body(e, max) {
  if (!(+getHeader(e, 'content-length') <= max)) throw createError({ statusCode: 413, message: 'too big' })
  const b = await readBody(e)
  if (!b || typeof b !== 'object') throw createError({ statusCode: 400, message: 'bad body' })
  return b
}
