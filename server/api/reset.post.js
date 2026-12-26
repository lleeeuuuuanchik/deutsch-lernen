import { db } from '../utils/db.js'
import { hashPass } from '../utils/pass.js'
import { useLink } from '../utils/mail.js'
// переход по ссылке из письма: подтверждает почту (mail) или ставит новый пароль (pass) и сразу впускает
export default defineEventHandler(async (e) => {
  const b = await body(e, 2000), fail = (statusCode, code) => { throw createError({ statusCode, message: code, data: { code } }) }
  limit('reset|' + getRequestIP(e, { xForwardedFor: true }), 30)
  if (b.kind === 'mail') {
    const x = useLink('mail', b.token) || fail(410, 'old')
    db.prepare('update users set email=? where id=?').run(x.email, x.id)
    return { email: x.email }
  }
  const fresh = String(b.fresh ?? '')
  if (fresh.length < 8 || fresh.length > 200) fail(400, 'short')
  const pass = await hashPass(fresh), x = useLink('pass', b.token) || fail(410, 'old')
  db.prepare('update users set pass=? where id=?').run(pass, x.id)
  db.prepare('delete from sessions where user_id=?').run(x.id)
  db.prepare('delete from links where user_id=?').run(x.id)
  openSession(e, x.id)
  return db.prepare('select id,login from users where id=?').get(x.id)
})
