import test from 'node:test'
import assert from 'node:assert/strict'
import { compare } from './logic.mjs'
test('price drop', () =>
  assert.match(
    compare('shop,100,80', 90)[0][1],
    /-20.0% change · \$10.00 below/,
  ))
