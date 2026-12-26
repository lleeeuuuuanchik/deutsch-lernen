import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
const run = promisify(scrypt)
// соль.хеш: по базе пароль не узнать
export const hashPass = async (p, salt = randomBytes(16).toString('hex')) => `${salt}.${(await run(p, salt, 64)).toString('hex')}`
export const checkPass = async (p, saved) => timingSafeEqual(Buffer.from(await hashPass(p, saved.split('.')[0])), Buffer.from(saved))
