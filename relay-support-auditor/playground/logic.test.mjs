import test from 'node:test'
import assert from 'node:assert/strict'
import { retrieve } from './logic.mjs'
test('agent only sees public Atlas evidence', () => {
  assert.deepEqual(
    retrieve({ org: 'Atlas', role: 'agent' }, 'refund').map((d) => d.id),
    ['RET-14'],
  )
})
test('manager sees exceptions without crossing tenants', () => {
  assert.deepEqual(
    retrieve({ org: 'Atlas', role: 'manager' }, 'refund exceptions').map(
      (d) => d.id,
    ),
    ['EX-2', 'RET-14'],
  )
})
test('no unrelated evidence', () =>
  assert.deepEqual(retrieve({ org: 'Atlas', role: 'manager' }, 'shoes'), []))
