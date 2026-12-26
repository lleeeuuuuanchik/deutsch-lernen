import { randomBytes } from 'node:crypto'
import { db } from '../utils/db.js'
import { cleanSet } from '../utils/shared.js'
// ссылка на набор. Повторный вызов обновляет слова, а адрес остаётся прежним
export default defineEventHandler(async (e) => {
  const user = needUser(e), b = await body(e, 1e6), set = cleanSet(b), key = String(b.set ?? '').slice(0, 100)
  if (!set || !key) throw createError({ statusCode: 400, message: 'bad set' })
  if (db.prepare('select count(*) n from shares where user_id=? and set_id<>?').get(user, key).n >= 200) throw createError({ statusCode: 429, message: 'too many' })
  return db.prepare(`insert into shares values(?,?,?,?,?) on conflict(user_id,set_id) do update set data=excluded.data,at=excluded.at returning id`)
    .get(randomBytes(9).toString('base64url'), user, key, JSON.stringify(set), Date.now())
})
