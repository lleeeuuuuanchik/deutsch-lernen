import { db } from '../utils/db.js'
import { goodSet } from '../../shared/logic.js'
// rev: версия, поверх которой писали. Если в базе уже другая, 409: браузер сольёт изменения и пришлёт снова
export default defineEventHandler(async (e) => {
  const id = needUser(e), b = await body(e, 4e6)
  if (!Number.isSafeInteger(b.rev) || b.rev < 0 || !Array.isArray(b.data?.sets) || !b.data.sets.every(goodSet)) throw createError({ statusCode: 400, message: 'bad save' })
  const data = JSON.stringify(b.data), now = Date.now()
  const r = b.rev
    ? db.prepare('update saves set data=?,rev=rev+1,at=? where user_id=? and rev=? returning rev').get(data, now, id, b.rev)
    : db.prepare('insert into saves values(?,1,?,?) on conflict do nothing returning rev').get(id, data, now)
  if (!r) throw createError({ statusCode: 409, message: 'old rev' })
  // набора больше нет: ссылка на него не открывается. Перед публикацией браузер сохраняет набор, поэтому живые ссылки не пострадают
  db.prepare('delete from shares where user_id=? and set_id not in (select substr(value,1,100) from json_each(?))').run(id, JSON.stringify(b.data.sets.map(s => s.id)))
  return { rev: r.rev }
})
