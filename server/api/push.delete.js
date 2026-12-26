import { db } from '../utils/db.js'
export default defineEventHandler(async (e) => {
  db.prepare('delete from subs where endpoint=? and user_id=?').run(String((await body(e, 5000)).endpoint), needUser(e))
  return {}
})
