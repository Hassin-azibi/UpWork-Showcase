import test from 'node:test'
import assert from 'node:assert/strict'
import { matches } from './logic.mjs'
test('filter by budget before ranking colors', () => {
  const items = [
    ['red', 50, [255, 0, 0]],
    ['blue', 60, [0, 0, 255]],
    ['navy', 40, [0, 0, 160]],
  ]
  assert.deepEqual(
    matches(items, [0, 0, 255], 50).map((x) => x[0]),
    ['navy', 'red'],
  )
})
