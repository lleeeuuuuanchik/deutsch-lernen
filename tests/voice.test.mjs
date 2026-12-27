import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { CLIPS } from '../app/game/clips.js'

test('у каждого слова и примера своя озвучка', () => {
  const f = [...CLIPS.values()]
  assert.equal(new Set(f).size, f.length)
  assert.deepEqual(f.filter(n => !existsSync(new URL(`../public/voice/${n}.mp3`, import.meta.url))), [])
})
