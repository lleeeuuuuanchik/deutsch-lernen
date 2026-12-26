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
export async function remind(now = Date.now(), send = push) {
  for (const s of db.prepare('select * from subs').all()) try {
    const { day, hour } = local(s.tz, now)
    if (hour !== s.hour || s.last === day || !db.prepare('update subs set last=? where endpoint=? and last<>?').run(day, s.endpoint, day).changes) continue
    const r = db.prepare('select data from saves where user_id=?').get(s.user_id), text = r && message(JSON.parse(r.data), day)
    if (text) await send(s, 'Umlautik', text)
  } catch (e) { console.error('remind', e.message) }
}
