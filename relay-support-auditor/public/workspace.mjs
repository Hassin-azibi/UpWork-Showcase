import { chunks, evaluate } from './review.mjs'
const $ = (id) => document.getElementById(id),
  live = !!document.querySelector('meta[name=server]')
const key = 'relay.browser.v1'
let state,
  report,
  encoder,
  version = 0
const memory = new Map()
const status = (t) => ($('status').textContent = t)
async function api(action, body = {}) {
  const res = await fetch('/workspace', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, ...body }),
  })
  if (res.status === 401) location.href = '/login'
  if (!res.ok)
    throw Error(
      res.status === 429
        ? 'Wait 15 seconds before generating again.'
        : 'Request failed. Check permissions, size or provider configuration.',
    )
  return res.json()
}
function change() {
  version++
  report = null
  $('result').replaceChildren()
  status('')
  $('save').disabled = $('export').disabled = true
}
function line(parent, title, body, cls = 'source') {
  const div = document.createElement('div'),
    b = document.createElement('b')
  div.className = cls
  b.textContent = title
  div.append(b, body)
  $(parent).append(div)
  return div
}
function draw(data) {
  report = data
  $('result').replaceChildren()
  line(
    'result',
    'Review notes',
    data.flags.join(' ') ||
      'No rule fired. Verify the reply against the excerpts below.',
    'tip',
  )
  for (const doc of data.evidence)
    line('result', '[' + doc.code + '] ' + doc.title, doc.text)
  if (data.review)
    line(
      'result',
      'AI coaching · ' +
        (data.checked
          ? 'Citation IDs matched'
          : 'Check missing or unknown citation IDs'),
      data.review,
    )
  $('save').disabled = $('export').disabled = false
}
function render() {
  $('library').replaceChildren()
  $('history').replaceChildren()
  $('identity').textContent = live ? state.role : 'Browser sandbox'
  $('editor').hidden = live && state.role !== 'manager'
  $('access').hidden = !live
  $('generate').hidden = !state.enabled
  for (const doc of state.docs) {
    const div = line(
      'library',
      doc.title,
      doc.parts.length + ' section(s) · ' + doc.scope,
    )
    if (!doc.fixed && (!live || state.role === 'manager')) {
      const b = document.createElement('button')
      b.textContent = 'Remove'
      b.onclick = async () => {
        if (
          confirm('Remove policy? Saved reports retain their cited excerpts.')
        )
          await update('remove', { id: doc.id })
      }
      div.append(b)
    }
  }
  if (!state.reviews.length) $('history').textContent = 'No saved reviews yet.'
  for (const r of state.reviews) {
    const button = document.createElement('button')
    button.textContent = r.customer.slice(0, 42) + '…'
    button.onclick = () => {
      change()
      $('customer').value = r.customer
      $('reply').value = r.reply
      draw(r)
      $('save').disabled = true
      status('Saved snapshot · run again to refresh evidence.')
    }
    $('history').append(button)
  }
  if (state.reviews.length) {
    const b = document.createElement('button')
    b.textContent = 'Clear my reviews'
    b.onclick = () => {
      if (confirm('Clear your saved reviews?')) update('clear', {})
    }
    $('history').append(b)
  }
}
async function update(action, payload) {
  try {
    if (live) state = await api(action, payload)
    else {
      const next = structuredClone(state)
      if (action === 'add')
        next.docs.push({
          id: 'U-' + crypto.randomUUID().slice(0, 8).toUpperCase(),
          title: payload.title,
          parts: chunks(payload.text),
          scope: 'browser',
        })
      if (action === 'remove')
        next.docs = next.docs.filter((d) => d.id !== payload.id)
      if (action === 'save')
        next.reviews = [report, ...next.reviews].slice(0, 50)
      if (action === 'clear') next.reviews = []
      localStorage.setItem(key, JSON.stringify(next))
      state = next
    }
    if (action !== 'save') change()
    render()
    $('notice').textContent = 'Changes saved.'
    if (action === 'save') {
      status('Saved to history.')
      $('save').disabled = true
    }
  } catch (e) {
    $('notice').textContent = e.message
    status(e.message)
  }
}
$('upload').onchange = async (e) => {
  const file = e.target.files[0]
  if (!file) return
  if (file.size > 100000) {
    $('notice').textContent = 'Choose a smaller document.'
    return
  }
  $('title').value = file.name.slice(0, 64)
  $('policy').value = await file.text()
}
$('add').onclick = () => {
  const title = $('title').value.trim(),
    text = $('policy').value
  try {
    if (!title) throw Error('Add a name.')
    chunks(text)
    update('add', { title, text, scope: $('scope').value })
  } catch (e) {
    $('notice').textContent = e.message
  }
}
export async function embed(text) {
  if (memory.has(text)) return memory.get(text)
  if (!encoder) {
    const { pipeline, env } = await import(
      'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/transformers.min.js'
    )
    env.allowLocalModels = false
    env.backends.onnx.wasm.numThreads = 1
    encoder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', {
      dtype: 'q8',
      device: 'wasm',
    })
  }
  const result = await encoder(text, { pooling: 'mean', normalize: true })
  memory.set(text, result.data)
  return result.data
}
const input = () => ({ customer: $('customer').value, reply: $('reply').value })
async function run(generate = false) {
  change()
  const seq = version
  const { customer, reply } = input()
  $('analyze').disabled = $('generate').disabled = true
  status('Reviewing…')
  try {
    if (live) {
      const result = await api('review', { customer, reply, generate })
      if (seq === version) {
        draw(result)
        status('Keyword retrieval · verify every recommendation.')
      }
      return
    }
    const docs = state.docs.flatMap((d) =>
      d.parts.map((text, i) => ({
        text,
        title: d.title,
        code: d.id + '-' + (i + 1),
      })),
    )
    const scores = []
    let label = 'Keyword search'
    if ($('semantic').checked) {
      status('Loading model and comparing policy sections…')
      try {
        const q = await embed(customer + ' ' + reply)
        for (const d of docs) {
          if (seq !== version) return
          const v = await embed(d.text)
          scores.push(q.reduce((n, x, i) => n + x * v[i], 0))
        }
        label = 'Semantic + keyword search'
      } catch (e) {
        scores.length = 0
        label = 'Model unavailable. Using keyword search.'
        console.warn(e)
      }
    }
    if (seq === version) {
      draw(evaluate(customer, reply, docs, scores))
      status(label + ' · human verification required.')
    }
  } catch (e) {
    status(e.message)
  } finally {
    $('analyze').disabled = $('generate').disabled = false
  }
}
$('customer').oninput = $('reply').oninput = $('semantic').onchange = change
$('analyze').onclick = () => run()
$('generate').onclick = () => run(true)
$('save').onclick = () => update('save', input())
$('export').onclick = () => {
  const a = document.createElement('a')
  a.download = 'relay-review.json'
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }),
  )
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
try {
  if (live) {
    $('hint').textContent =
      'Server workspace · AI coaching sends the exchange and retrieved evidence to OpenAI. Use approved data only.'
    $('option').hidden = true
    state = await api('list')
  } else {
    const { rules } = await import('./core.mjs')
    state = JSON.parse(localStorage.getItem(key) || 'null') || {
      docs: rules.map(([id, title, text]) => ({
        id,
        title,
        parts: [text],
        fixed: true,
        scope: 'sample',
      })),
      reviews: [],
    }
  }
  render()
  await run()
} catch (e) {
  status(e.message)
}
