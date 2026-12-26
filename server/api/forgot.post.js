import { db } from '../utils/db.js'
import { mail, mailLink, mailOn } from '../utils/mail.js'
// письмо со ссылкой на новый пароль. Ответ всегда один и тот же: по нему не узнать, есть ли такой аккаунт
export default defineEventHandler(async (e) => {
  const b = await body(e, 2000), who = String(b.login ?? '').trim().toLowerCase().slice(0, 254), ip = getRequestIP(e, { xForwardedFor: true })
  if (!mailOn()) return { off: true }
  limit('forgot|' + ip, 10, 36e5)
  if (!who) return {}
  // письма отправляем уже после ответа
  for (const u of db.prepare('select id,login,email from users where email is not null and (login=? or email=?) limit 5').all(who, who)) {
    try { limit('to|' + u.email, 5, 36e5) }
    catch { continue }
    mail(u.email, 'Новый пароль для Umlautik', `Привет!\n\nПридумай новый пароль для аккаунта «${u.login}», ссылка работает час:\n\n${mailLink('pass', u.id, 36e5)}\n\nЕсли это не ты, просто удали письмо: пароль останется прежним.`).catch(x => console.error(x.message))
  }
  return {}
})
