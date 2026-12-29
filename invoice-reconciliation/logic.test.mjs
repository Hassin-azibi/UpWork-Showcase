import test from 'node:test'
import assert from 'node:assert/strict'
import { invoices, review, extract, csv } from './logic.mjs'
test('extract fields without confusing subtotal with total', () => {
  assert.deepEqual(
    extract(
      'From: Harbor\nInvoice # AB-124\nSubtotal: $930\nTotal due: $1,040.50\nPO amount: 1200',
    ),
    ['Harbor', 'AB-124', '1040.50', '1200'],
  )
})
test('missing fields stay empty', () =>
  assert.deepEqual(extract('Invoice\nSubtotal: 150'), ['', '', '', '']))
test('compare saved vendor history using integer cents', () => {
  const past = ['a', 'b', 'c'].map((i) => ['Shop', i, '10.00', '10'])
  assert.deepEqual(review('shop,A,20.01,20', past)[0].flags, [
    'Duplicate',
    '$0.01 above PO',
    'Over twice historical upper median',
  ])
})
test('CSV escapes quotes and neutralizes spreadsheet formulas', () => {
  const output = csv(review('=123,id"1,1,1'))
  assert.ok(output.includes("'=123") && output.includes('id""1'))
})
test('duplicate and overcharge', () =>
  assert.equal(
    invoices('A,B,1,1\na,b,2,1')[1][1],
    'Duplicate · $1.00 above PO',
  ))
test('invalid amounts rejected', () => assert.throws(() => invoices('A,B,,0')))
