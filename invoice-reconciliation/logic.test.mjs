import test from 'node:test'
import assert from 'node:assert/strict'
import { invoices } from './logic.mjs'
test('duplicate and overcharge', () =>
  assert.equal(
    invoices('A,B,1,1\na,b,2,1')[1][1],
    'Duplicate · $1.00 above PO',
  ))
test('invalid amounts rejected', () => assert.throws(() => invoices('A,B,,0')))
