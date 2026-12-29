import { matches } from './logic.mjs'
const $ = (s) => document.querySelector(s)
const out = $('#output')
function card(title, body) {
  const a = document.createElement('article'),
    b = document.createElement('b')
  b.textContent = title
  a.append(b, body)
  out.append(a)
  return a
}
const catalog = [
  ['Moss', 84, [93, 129, 81]],
  ['Pine', 123, [30, 83, 63]],
  ['Clay', 94, [189, 93, 59]],
  ['Lagoon', 115, [55, 122, 158]],
  ['Ochre', 70, [215, 159, 63]],
  ['Ink', 140, [40, 46, 57]],
]
function rank(rgb) {
  out.replaceChildren()
  const items = matches(catalog, rgb, +$('#budget').value)
  if (!items.length) card('No chairs in range', 'Increase the budget.')
  for (const [name, price, c] of items) {
    const art = card(name + ' / $' + price, '')
    art.insertAdjacentHTML(
      'beforeend',
      '<svg viewBox="0 0 120 90"><path stroke="#cab398" stroke-width="5" d="M28 62L24 85M92 62L96 85"/><g fill="rgb(' +
        c +
        ')" stroke="#fff6"><rect x="17" y="4" width="86" height="55" rx="18"/><rect x="6" y="33" width="108" height="36" rx="12"/><rect x="23" y="38" width="74" height="23" rx="8"/></g></svg>',
    )
  }
}

const action = async (_, version) => {
  const file = $('#photo').files[0]
  if (!file)
    return rank(
      $('#color')
        .value.slice(1)
        .match(/../g)
        .map((v) => parseInt(v, 16)),
    )
  const img = await createImageBitmap(file)
  const ctx = document.createElement('canvas').getContext('2d')
  ctx.drawImage(img, 0, 0, 1, 1)
  img.close()
  if (version === runId)
    rank([...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3))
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

run()
