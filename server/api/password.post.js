import { db } from '../utils/db.js'
import { checkPass, hashPass } from '../utils/pass.js'
// смена пароля. На остальных устройствах придётся войти заново
export default defineEventHandler(async (e) => {
  const id = needUser(e), b = await body(e, 2000), fail = (statusCode, code) => { throw createError({ statusCode, message: code, data: { code } }) }
  limit('pass|' + id, 10)
  if (String(b.fresh ?? '').length < 8 || String(b.fresh).length > 200) fail(400, 'short')
  if (!await checkPass(String(b.old ?? '').slice(0, 200), db.prepare('select pass from users where id=?').get(id).pass)) fail(403, 'oldpass')
  db.prepare('update users set pass=? where id=?').run(await hashPass(b.fresh), id)
  db.prepare('delete from sessions where user_id=?').run(id)
  db.prepare('delete from links where user_id=?').run(id)
  openSession(e, id)
  return {}
})
