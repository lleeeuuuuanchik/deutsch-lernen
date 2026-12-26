import { db } from '../utils/db.js'
import { checkPass } from '../utils/pass.js'
import { mail, mailLink, mailOn, okMail } from '../utils/mail.js'
// привязать почту. Сохраняется только после перехода по ссылке из письма. Пустая строка отвязывает
export default defineEventHandler(async (e) => {
  const id = needUser(e), b = await body(e, 2000), to = String(b.email ?? '').trim().toLowerCase()
  const fail = (statusCode, code) => { throw createError({ statusCode, message: code, data: { code } }) }
  limit('pass|' + id, 10)
  if (to && !mailOn()) fail(503, 'nomail')
  if (to && !okMail(to)) fail(400, 'email')
  const u = db.prepare('select login,pass from users where id=?').get(id)
  if (!await checkPass(String(b.password ?? '').slice(0, 200), u.pass)) fail(403, 'oldpass')
  if (!to) {
    db.prepare('update users set email=null where id=?').run(id)
    db.prepare('delete from links where user_id=?').run(id)
    return {}
  }
  limit('mail|' + id, 5, 36e5)
  limit('to|' + to, 5, 36e5)
  try {
    await mail(to, 'Подтверди почту в Umlautik', `Привет!\n\nПо этой почте можно будет восстановить пароль от аккаунта «${u.login}» на umlautik.ru. Подтверди её, ссылка работает сутки:\n\n${mailLink('mail', id, 864e5, to)}\n\nЕсли это не ты, просто удали письмо.`)
  }
  catch (x) {
    // письма нет, значит и ждать подтверждения нечего
    db.prepare(`delete from links where user_id=? and kind='mail'`).run(id)
    console.error(x.message)
    fail(502, 'send')
  }
  return {}
})
