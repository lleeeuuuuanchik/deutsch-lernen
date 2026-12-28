import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
globalThis.self = { addEventListener() {} }
const part = new Function(readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8') + ';return part')()
const ask = (range, status = 200) => part(new Request('http://x/', { headers: range ? { range } : {} }), new Response('abc', { status }))

test('звук кусками: верные границы, 416 за концом файла, ошибка остаётся ошибкой', async () => {
  let r = await ask('bytes=1-'); assert.equal(r.status, 206); assert.equal(r.headers.get('content-range'), 'bytes 1-2/3'); assert.equal(await r.text(), 'bc')
  r = await ask('bytes=0-99'); assert.equal(r.headers.get('content-length'), '3')
  r = await ask('bytes=10-'); assert.equal(r.status, 416); assert.equal(r.headers.get('content-range'), 'bytes */3')
  for (const [range, status] of [['bytes=0-', 404], ['bytes=2-1', 200], ['', 200]]) assert.equal((await ask(range, status)).status, status)
})
