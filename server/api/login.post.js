import { db } from '../utils/db.js'
import { checkPass, hashPass } from '../utils/pass.js'
const fail = (statusCode, code) => { throw createError({ statusCode, message: code, data: { code } }) }
// для незнакомого логина пароль тоже «проверяется»: по времени ответа не узнать, есть ли такой аккаунт
const nobody = hashPass('-')

// вход и регистрация (fresh). SIGNUP=off закрывает регистрацию
export default defineEventHandler(async (e) => {
  const b = await body(e, 2000), login = String(b.login ?? '').trim().toLowerCase(), pass = String(b.password ?? ''), ip = getRequestIP(e, { xForwardedFor: true })
  if (!/^[\p{L}\p{N}._@+-]{3,64}$/u.test(login) || !pass || pass.length > 200) fail(400, 'bad')
  if (b.fresh) {
    if (process.env.SIGNUP === 'off') fail(403, 'closed')
    if (pass.length < 8) fail(400, 'short')
    limit('new|' + ip, 20, 36e5)
    const r = db.prepare('insert into users(login,pass,at) values(?,?,?) on conflict do nothing returning id').get(login, await hashPass(pass), Date.now())
    if (!r) fail(409, 'taken')
    openSession(e, r.id)
    return { id: r.id, login }
  }
  limit('ip|' + ip, 100)
  const one = `in|${login}|${ip}`, all = 'in|' + login
  limit(one, 10)
  limit(all, 100)
  const u = db.prepare('select id,pass from users where login=?').get(login)
  if (!await checkPass(pass, u?.pass ?? await nobody) || !u) fail(401, 'wrong')
  unlimit(one)
  unlimit(all)
  openSession(e, u.id)
  return { id: u.id, login }
})
