import test from 'node:test'
import assert from 'node:assert/strict'
process.env.DB_FILE = ':memory:'
const { db } = await import('../server/utils/db.js'), { remind } = await import('../server/utils/push.js')
const at = (h, m = 0) => Date.UTC(2026, 11, 26, h, m), last = () => db.prepare('select last from subs').get().last
db.exec(`insert into users(id,login,pass,at) values(1,'a','x',0)`)
db.prepare('insert into saves values(1,1,?,0)').run(JSON.stringify({ sets: [{ id: 's', cards: [{ id: '1', t: 'a', d: 'b', lv: 1, bx: 1, due: 1 }] }] }))
const sub = () => db.exec(`delete from subs; insert into subs(endpoint,user_id,keys,hour,tz,site) values('e',1,'{}',19,'UTC','x')`)

test('временный отказ повторяется в тот же час, успех не повторяется', async () => {
  sub(); let n = 0; const send = async () => ++n > 1
  await remind(at(19, 0), send); assert.equal(n, 1); assert.equal(last(), 0)
  await remind(at(19, 1), send); assert.equal(n, 1)
  await remind(at(19, 10), send); assert.equal(n, 2); assert.ok(last() > 0)
  await remind(at(19, 30), send); assert.equal(n, 2)
})
test('не дозвонились за час: до завтра молчим', async () => {
  sub(); let n = 0; const send = async () => { n++; return false }
  for (let m = 0; m < 60; m++) await remind(at(19, m), send)
  await remind(at(20, 0), send); assert.equal(n, 6)
  await remind(at(19) + 864e5, send); assert.equal(n, 7)
})
test('два запуска одновременно шлют одно', async () => {
  sub(); let n = 0; const send = () => new Promise(ok => setTimeout(() => ok(!!++n), 20))
  await Promise.all([remind(at(19), send), remind(at(19), send)]); assert.equal(n, 1)
})
test('пять тысяч подписок обходятся быстро', async () => {
  sub(); const p = db.prepare(`insert into subs(endpoint,user_id,keys,hour,tz,site) values(?,1,'{}',7,?,'x')`)
  db.exec('begin'); for (let i = 0; i < 5000; i++) p.run('e' + i, ['UTC', 'Europe/Berlin', 'Asia/Tbilisi'][i % 3]); db.exec('commit')
  const t = performance.now(); await remind(at(12), async () => true); const ms = performance.now() - t
  assert.ok(ms < 500, ms + ' мс')
})
