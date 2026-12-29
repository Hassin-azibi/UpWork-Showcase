import test from 'node:test'
import assert from 'node:assert/strict'
import { intent } from './logic.mjs'
test('handoff precedes booking', () =>
  assert.match(intent('cancel appointment'), /Handoff/))
