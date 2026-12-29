import test from 'node:test'
import assert from 'node:assert/strict'
import { forecast } from './logic.mjs'
test('restock includes safety stock', () =>
  assert.equal(forecast(Array(14).fill(10).join(','), 10, 50).order, 65))
test('surplus never creates negative orders', () =>
  assert.equal(forecast(Array(14).fill(10).join(','), 10, 500).order, 0))
