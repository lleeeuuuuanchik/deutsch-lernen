import { db } from '../utils/db.js'
import { mailOn } from '../utils/mail.js'
// работает ли почта и какая привязана. Гостю говорим только первое
export default defineEventHandler((e) => {
  if (!getHeader(e, 'x-uid')) return { mail: mailOn() }
  const id = needUser(e)
  return { mail: mailOn(), email: db.prepare('select email from users where id=?').get(id).email, wait: db.prepare(`select email from links where user_id=? and kind='mail' and exp>?`).get(id, Date.now())?.email ?? null }
})
