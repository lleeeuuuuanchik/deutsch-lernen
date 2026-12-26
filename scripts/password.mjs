// Забыл пароль: node scripts/password.mjs логин новый-пароль
// (на сервере с тем же DB_FILE, что у сайта). Все устройства этого человека выйдут из аккаунта.
import { DatabaseSync } from 'node:sqlite'
import { existsSync } from 'node:fs'
import { hashPass } from '../server/utils/pass.js'
const [login, pass] = process.argv.slice(2), file = process.env.DB_FILE || 'data/wortschatz.db'
if (!login || (pass?.length ?? 0) < 8) { console.error('Нужны логин и пароль не короче 8 символов'); process.exit(1) }
if (!existsSync(file)) { console.error('Нет базы: ' + file); process.exit(1) }
const db = new DatabaseSync(file)
const u = db.prepare('update users set pass=? where login=? returning id').get(await hashPass(pass), login.trim().toLowerCase())
if (!u) { console.error('Нет такого логина'); process.exit(1) }
db.prepare('delete from sessions where user_id=?').run(u.id)
console.log('Пароль изменён')
