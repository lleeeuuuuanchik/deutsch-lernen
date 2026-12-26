import { db } from '../../utils/db.js'
// открыт всем, у кого есть ссылка
export default defineEventHandler((e) => {
  limit('share|' + getRequestIP(e, { xForwardedFor: true }), 100, 60e3)
  const r = db.prepare('select data from shares where id=?').get(getRouterParam(e, 'id'))
  if (!r) throw createError({ statusCode: 404, message: 'no share' })
  return JSON.parse(r.data)
})
