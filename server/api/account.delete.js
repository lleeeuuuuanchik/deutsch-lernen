import { db } from '../utils/db.js'
import { checkPass } from '../utils/pass.js'
// удаление аккаунта: слова, входы, ссылки на наборы и напоминания уходят вместе с ним (on delete cascade)
export default defineEventHandler(async (e) => {
  const id = needUser(e), b = await body(e, 2000)
  limit('pass|' + id, 10)
  if (!await checkPass(String(b.password ?? '').slice(0, 200), db.prepare('select pass from users where id=?').get(id).pass)) throw createError({ statusCode: 403, message: 'oldpass', data: { code: 'oldpass' } })
  db.prepare('delete from users where id=?').run(id)
  closeSession(e)
  return {}
})
