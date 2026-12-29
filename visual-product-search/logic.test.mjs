import test from 'node:test'
import assert from 'node:assert/strict'
import { matches, cosine, filterProducts } from './logic.mjs'
test('rank by angle independent of feature magnitude', () => {
  assert.equal(cosine([1, 0], [5, 0]), 1)
  assert.equal(cosine([1, 0], [0, 1]), 0)
  assert.throws(() => cosine([1], [0, 1]))
})
test('budget and text price ceiling both apply', () => {
  const rows = [139, 149, 150, 170].map((price) => ({
    name: 'Olive',
    tags: 'green',
    price,
  }))
  assert.deepEqual(
    filterProducts(rows, 'green chair under $150', 149),
    rows.slice(0, 2),
  )
  assert.deepEqual(
    filterProducts(rows, 'green chair under $150', 140),
    rows.slice(0, 1),
  )
  assert.equal(filterProducts(rows, 'red chair', 200).length, 0)
})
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
