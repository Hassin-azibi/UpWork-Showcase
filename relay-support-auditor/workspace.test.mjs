import test from 'node:test'
import assert from 'node:assert/strict'
import { workspace } from './storage.mjs'
import { chunks, evaluate, citations } from './public/review.mjs'
const manager = { owner: '1', user: { role: 'manager' } },
  agent = { owner: '2', user: { role: 'agent' } }
const policy = {
  action: 'add',
  scope: 'manager',
  title: 'Escalation',
  text: 'Quartz exception requires approval.',
}
const input = { action: 'review', customer: 'Quartz', reply: 'I promise.' }
test('long policies split without losing the final words', () => {
  const parts = chunks('Alpha '.repeat(230) + 'end')
  assert.ok(parts.every((x) => x.length <= 800))
  assert.ok(parts.at(-1).endsWith('end'))
})
test('restricted policy is excluded before coaching', async () => {
  const api = workspace(':memory:', async () => {
    throw Error('unexpected call')
  })
  await api(manager, policy)
  await assert.rejects(api(agent, policy), /Forbidden/)
  assert.equal((await api(agent, input)).evidence.length, 0)
  assert.equal((await api(manager, input)).evidence[0].title, 'Escalation')
  await assert.rejects(api(agent, { ...input, generate: true }), /Invalid/)
})
test('saved reports stay private across users and role changes', async () => {
  const api = workspace(':memory:')
  await api(manager, input)
  await api(manager, { ...input, action: 'save' })
  assert.equal((await api(manager, { action: 'list' })).reviews.length, 1)
  for (const session of [agent, { ...manager, user: agent.user }]) {
    assert.equal((await api(session, { action: 'list' })).reviews.length, 0)
  }
  await api(manager, { action: 'clear' })
  assert.equal((await api(manager, { action: 'list' })).reviews.length, 0)
})
test('server refuses unknown report state', async () => {
  const api = workspace(':memory:')
  await assert.rejects(
    api({ owner: '3', user: agent.user }, { ...input, action: 'save' }),
  )
})
test('hybrid retrieval includes a semantic match without shared words', () => {
  const data = evaluate(
    'parcel',
    'Where?',
    [{ code: 'SHIP', text: 'tracking delivery' }],
    [0.75],
  )
  assert.equal(data.evidence[0].code, 'SHIP')
})
test('unknown and missing citations are reported', () => {
  const docs = [{ code: 'RET-14-1' }]
  assert.ok(citations('[RET-14-1]', docs))
  assert.ok(!citations('[RET-14-1] [X]', docs))
  assert.ok(!citations('No citation', docs))
})
test('coaching uses retrieved excerpts and checks returned codes', async () => {
  const api = workspace(
    ':memory:',
    async (r) => 'Review [' + r.evidence[0].code + ']',
  )
  const result = await api(
    { owner: '4', user: agent.user },
    { ...input, customer: 'refund receipt', generate: true },
  )
  assert.equal(result.checked, true)
})
