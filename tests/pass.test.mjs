import test from 'node:test'
import assert from 'node:assert/strict'
import { hashPass, checkPass } from '../server/utils/pass.js'
test('пароль: верный подходит, чужой нет, хеши разные', async () => {
  const h = await hashPass('секрет 123')
  assert.ok(await checkPass('секрет 123', h)); assert.ok(!await checkPass('секрет 124', h))
  assert.notEqual(h, await hashPass('секрет 123')); assert.ok(!h.includes('секрет'))
})
