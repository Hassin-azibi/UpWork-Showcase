import test from 'node:test'
import assert from 'node:assert/strict'
import { audit } from './public/core.mjs'
test('agent sees only own queue', () =>
  assert.deepEqual(
    audit('agent', 'Maya', 0).queue.map((x) => x.id),
    [1048, 1046, 1044],
  ))
test('direct ticket access denied', () =>
  assert.throws(() => audit('agent', 'Maya', 1047)))
test('manager-only policy excluded before matching', () =>
  assert.deepEqual(audit('agent', 'Maya', 1048, 'approval').evidence, []))
test('manager retrieves approval', () =>
  assert.equal(
    audit('manager', '', 1048, 'approval').evidence[0].code,
    'FIN-02',
  ))
test('unknown roles denied', () =>
  assert.throws(() => audit('owner', 'Maya', 1048)))
test('unrelated search has no citations', () =>
  assert.deepEqual(audit('manager', '', 1048, 'weather').evidence, []))
test('all five sample conversations retrieve relevant policies', () => {
  for (const [id, code] of [
    [1048, 'RET-14'],
    [1047, 'SHP-03'],
    [1046, 'SEC-01'],
    [1045, 'RET-14'],
    [1044, 'SHP-01'],
  ])
    assert.ok(audit('manager', '', id).evidence.some((r) => r.code === code))
})

test('HTTP session, role enforcement and coaching with mock providers', async (t) => {
  const origin = 'https://relay.example'
  Object.assign(process.env, {
    ORIGIN: origin,
    GITHUB_CLIENT_ID: 'test',
    GITHUB_CLIENT_SECRET: 'test',
    RELAY_USERS: '{"123":{"role":"agent","agent":"Maya"}}',
    PORT: '0',
    RELAY_DB: ':memory:',
    OPENAI_API_KEY: 'test',
  })
  const local = globalThis.fetch
  const { server } = await import('./server.mjs')
  await new Promise((resolve) => server.once('listening', resolve))
  t.after(() => {
    server.close()
    globalThis.fetch = local
  })
  const base = 'http://127.0.0.1:' + server.address().port
  globalThis.fetch = async (url, opts) => {
    if (url.includes('access_token'))
      return Response.json({ access_token: 'sample' })
    if (url.includes('github.com/user')) return Response.json({ id: 123 })
    assert.ok(!opts.body.includes('FIN-02'))
    assert.ok(opts.body.includes('RET-14'))
    return Response.json({
      choices: [{ message: { content: 'Check RET-14' } }],
    })
  }
  const get = (path, cookie = '') =>
    local(base + path, { redirect: 'manual', headers: { cookie } })
  const post = (cookie, id, path = '/api') =>
    local(base + path, {
      method: 'POST',
      headers: { cookie, origin, 'content-type': 'application/json' },
      body: JSON.stringify({ role: 'manager', id, query: '', generate: true }),
    })
  assert.equal((await post('', 1048)).status, 401)
  assert.equal((await get('/core.mjs')).status, 404)
  const login = await get('/login')
  const cookie = login.headers.get('set-cookie').split(';')[0]
  const state = new URL(login.headers.get('location')).searchParams.get('state')
  const callback = '/callback?code=demo&state=' + state
  assert.equal((await get(callback)).status, 403)
  const session = (await get(callback, cookie)).headers
    .get('set-cookie')
    .split(';')[0]
  assert.equal((await get(callback, cookie)).status, 403)
  assert.equal((await post(session, 1047)).status, 403)
  assert.equal(
    (await (await post(session, 1048)).json()).review,
    'Check RET-14',
  )
  assert.equal((await post(session, 1048, '/logout')).status, 204)
  assert.equal((await post(session, 1048)).status, 401)
})
