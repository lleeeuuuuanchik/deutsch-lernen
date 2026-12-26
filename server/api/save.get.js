import { db } from '../utils/db.js'
// rev 0: ещё ничего не сохранено. Если у браузера та же версия, данные не пересылаем
export default defineEventHandler((e) => {
  const id = needUser(e), rev = db.prepare('select rev from saves where user_id=?').get(id)?.rev ?? 0
  setHeader(e, 'cache-control', 'no-store')
  return !rev || rev === +getQuery(e).rev ? { rev } : { rev, data: JSON.parse(db.prepare('select data from saves where user_id=?').get(id).data) }
})
