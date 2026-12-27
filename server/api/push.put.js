import { db } from '../utils/db.js'
import { local } from '../utils/remind.js'
export default defineEventHandler(async (e) => {
  const user = needUser(e), { sub, hour, tz } = await body(e, 5000), bad = () => { throw createError({ statusCode: 400, message: 'bad sub' }) }
  if (!pushHost(sub?.endpoint) || typeof sub.keys?.p256dh !== 'string' || typeof sub.keys?.auth !== 'string' || !(Number.isInteger(hour) && hour >= 0 && hour < 24)) bad()
  try { local(tz, Date.now()) } catch { bad() }
  limit('push|' + user, 30)
  const u = getRequestURL(e, { xForwardedHost: true, xForwardedProto: true }), site = u.protocol === 'https:' ? u.origin : 'mailto:admin@example.com'
  const old = db.prepare('select 1 from subs where endpoint=? and user_id=?').get(sub.endpoint, user)
  const s = db.prepare(`insert into subs(endpoint,user_id,keys,hour,tz,site) values(?,?,?,?,?,?) on conflict(endpoint) do update set user_id=excluded.user_id,keys=excluded.keys,hour=excluded.hour,tz=excluded.tz,site=excluded.site returning *`)
    .get(sub.endpoint, user, JSON.stringify({ p256dh: sub.keys.p256dh, auth: sub.keys.auth }), hour, tz, site)
  // первое уведомление сразу: видно, что всё работает
  const ok = !!old || await push(s, 'Напоминания включены', `Напомню в ${hour}:00, если в этот день ещё не занимался`)
  // не дошло: человек увидит ошибку, поэтому и подписку не оставляем
  if (!ok) db.prepare('delete from subs where endpoint=? and user_id=?').run(sub.endpoint, user)
  return { ok }
})
