import * as webpush from 'web-push'
import { db } from './db.js'
import { local, message } from './remind.js'

// ключи для уведомлений создаются один раз и лежат в базе
const keys = () => {
  const r = db.prepare(`select v from meta where k='vapid'`).get()
  if (r) return JSON.parse(r.v)
  db.prepare(`insert into meta values('vapid',?) on conflict do nothing`).run(JSON.stringify(webpush.generateVAPIDKeys()))
  return keys()
}
export const pushKey = () => keys().publicKey
// адрес присылает браузер, а запрос делает наш сервер: пускаем только к настоящим службам уведомлений
export const pushHost = url => { try { const u = new URL(url); return u.protocol === 'https:' && /(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/.test(u.hostname) } catch { return false } }

export async function push(sub, title, text) {
  const k = keys()
  try {
    await webpush.sendNotification({ endpoint: sub.endpoint, keys: JSON.parse(sub.keys) }, JSON.stringify({ title, text }),
      { TTL: 6 * 3600, timeout: 10e3, vapidDetails: { subject: sub.site, publicKey: k.publicKey, privateKey: k.privateKey } })
    return true
  } catch (e) {
    // человек отключил уведомления или удалил приложение
    if (e.statusCode === 404 || e.statusCode === 410) db.prepare('delete from subs where endpoint=?').run(sub.endpoint)
    else console.error('push', e.statusCode || e.message)
    return false
  }
}
// Проверка раз в минуту. last: день, за который всё решено. wait: занято до этого времени, чтобы второй запуск не отправил то же самое.
// Не дошло: через 10 минут попробуем снова, пока не кончился выбранный час
const RETRY = 10 * 60e3
export async function remind(now = Date.now(), send = push) {
  const zones = new Map(), at = tz => zones.get(tz) ?? zones.set(tz, local(tz, now)).get(tz)
  const take = db.prepare('update subs set wait=? where endpoint=? and last<>? and wait<=?'), done = db.prepare('update subs set last=?,wait=0 where endpoint=?')
  for (const s of db.prepare('select * from subs').all()) try {
    const { day, hour } = at(s.tz)
    if (hour !== s.hour || s.last === day || !take.run(now + RETRY, s.endpoint, day, now).changes) continue
    const r = db.prepare('select data from saves where user_id=?').get(s.user_id), text = r && message(JSON.parse(r.data), day)
    if (!text || await send(s, 'Umlautik', text)) done.run(day, s.endpoint)
  } catch (e) { console.error('remind', e.message) }
}
