import { db } from '../utils/db.js'
export default defineEventHandler((e) => {
  db.prepare('delete from shares where user_id=? and set_id=?').run(needUser(e), String(getQuery(e).set))
  return {}
})
