const $ = (s) => document.querySelector(s)
const out = $('#output'),
  controls = $('#controls')
function card(title, body) {
  const a = document.createElement('article'),
    b = document.createElement('b')
  b.textContent = title
  a.append(b, body)
  out.append(a)
  return a
}
function button(parent, title, action) {
  const b = document.createElement('button')
  b.textContent = title
  b.onclick = action
  parent.append(b)
  return b
}

const action = async (generate, version) => {
  out.textContent = 'Reviewing…'
  const result = await fetch('/audit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      persona: $('#persona').value,
      text: $('#data').value,
      generate,
    }),
  }).then((r) => r.json())
  if (version !== runId) return
  out.replaceChildren()
  card('Review', result.review)
  for (const doc of result.evidence) card(doc.id, doc.rule)
}
// Ignore stale results when a newer request finishes first.
let runId = 0
async function run(extra = false) {
  out.replaceChildren()
  const version = ++runId
  try {
    await action(extra, version)
  } catch (e) {
    if (version === runId) card('Check input', e.message)
  }
}

$('#run').onclick = () => run(false)
$('#persona').onchange = () => run()
button(controls, 'Send to OpenAI for coaching', () => run(true))

run()
