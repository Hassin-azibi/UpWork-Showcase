const el = (id) => document.getElementById(id)
const pct = (n) => (n * 100).toFixed(1) + '%'
const {
  run,
  metrics: m,
  rows,
  cutoff,
} = await fetch('./benchmark.json').then((r) => r.json())
el('run').href =
  'https://github.com/Hassin-azibi/UpWork-Showcase/actions/runs/' + run
const cases = rows.filter((x) => !x.dev)
const cards = [
  ['Exact fields', m.fieldHits + ' / ' + 4 * m.total],
  ['Field match rate', pct(m.fieldHits / (4 * m.total))],
  ['Complete invoices', m.correct + ' / ' + m.total],
]
for (const [name, value] of cards)
  el('stats').insertAdjacentHTML(
    'beforeend',
    '<section><small>' + name + '</small><b>' + value + '</b></section>',
  )
for (const group of new Set(cases.map((c) => c.group))) {
  const groupRows = cases.filter((c) => c.group === group)
  const hits = groupRows.filter((c) => c.actual === c.expected).length
  el('bars').insertAdjacentHTML(
    'beforeend',
    '<div class="row"><span>' +
      group +
      '</span><b>' +
      hits +
      ' / ' +
      groupRows.length +
      '</b></div><div class="track"><span data-width="' +
      pct(hits / groupRows.length) +
      '"></span></div>',
  )
}
el('calibration').textContent =
  'A separate set of ' +
  (rows.length - cases.length) +
  ' examples set a low-score reference of ' +
  cutoff.toFixed(3) +
  '. ' +
  m.flagged +
  ' of ' +
  m.total +
  ' results fell below it. A low score alone does not establish an error.'
let errors = false
function draw() {
  el('cases').replaceChildren()
  for (const row of cases) {
    if (errors && row.expected === row.actual) continue
    const a = document.createElement('article')
    a.textContent =
      row.sample +
      ' • Expected ' +
      row.expected +
      ' • Returned ' +
      row.actual +
      ' • Score ' +
      row.score.toFixed(3)
    el('cases').append(a)
  }
  if (!el('cases').children.length)
    el('cases').textContent = 'No errors in this sample.'
}
el('toggle').onclick = () => {
  errors = !errors
  el('toggle').textContent = errors ? 'Show all' : 'Show errors only'
  draw()
}
draw()

for (const node of document.querySelectorAll('[data-width]'))
  node.style.width = node.dataset.width
