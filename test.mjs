import test from 'node:test'
import assert from 'node:assert/strict'
import {retrieve,compare,invoices,intent,forecast} from './engine.mjs'
test('agent only sees public Atlas evidence',()=>{
  assert.deepEqual(retrieve({org:'Atlas',role:'agent'},'refund').map(d=>d.id),['RET-14'])
})
test('manager sees exceptions without crossing tenants',()=>{
  assert.deepEqual(retrieve({org:'Atlas',role:'manager'},'refund exceptions').map(d=>d.id),['EX-2','RET-14'])
})
test('no unrelated evidence',()=>assert.deepEqual(retrieve({org:'Atlas',role:'manager'},'shoes'),[]))
test('duplicate and overcharge',()=>assert.equal(invoices('A,B,1,1\na,b,2,1')[1][1],'Duplicate · $1.00 above PO'))
test('invalid amounts rejected',()=>assert.throws(()=>invoices('A,B,,0')))
test('handoff precedes booking',()=>assert.match(intent('cancel appointment'),/Handoff/))
test('price drop',()=>assert.match(compare('shop,100,80',90)[0][1],/-20.0% change · \$10.00 below/))
test('restock includes safety stock',()=>assert.equal(forecast(Array(14).fill(10).join(','),10,50).order,65))
test('surplus never creates negative orders',()=>assert.equal(forecast(Array(14).fill(10).join(','),10,500).order,0))
