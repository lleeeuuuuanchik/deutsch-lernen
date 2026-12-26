import { randomBytes, createHash } from 'node:crypto'
import { db } from './db.js'
// Письма уходят через Resend. Без RESEND_KEY почта выключена, и сайт предлагает написать разработчику
export const mailOn = () => !!process.env.RESEND_KEY
export const okMail = s => s.length <= 254 && /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/.test(s)
const stamp = t => createHash('sha256').update(t).digest('hex')

export async function mail(to, subject, text) {
  const r = await fetch(process.env.RESEND_URL || 'https://api.resend.com/emails', {
    method: 'POST', signal: AbortSignal.timeout(15e3),
    headers: { 'authorization': `Bearer ${process.env.RESEND_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: process.env.MAIL_FROM || 'Umlautik <noreply@umlautik.ru>', to: [to], subject, text }),
  })
  if (!r.ok) throw new Error('mail ' + r.status + ' ' + (await r.text()).slice(0, 200))
}

// Одноразовая ссылка. Адрес сайта берём из настроек, а не из запроса: иначе письмо можно увести на чужой домен.
// Код стоит после #, поэтому не попадает ни в журналы, ни в статистику. В базе только отпечаток
export function mailLink(kind, userId, ms, email = null) {
  const token = randomBytes(32).toString('base64url')
  db.prepare('delete from links where exp<? or (user_id=? and kind=?)').run(Date.now(), userId, kind)
  db.prepare('insert into links values(?,?,?,?,?)').run(stamp(token), kind, userId, email, Date.now() + ms)
  return `${process.env.SITE_URL || 'https://umlautik.ru'}/reset#${kind}.${token}`
}
export const useLink = (kind, token) => db.prepare('delete from links where token=? and kind=? and exp>? returning user_id id, email').get(stamp(String(token ?? '')), kind, Date.now())
