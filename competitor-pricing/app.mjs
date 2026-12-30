import { predict } from './model.mjs'
const $ = (id) => document.getElementById(id)
const { model, metrics: m } = await fetch('./model.json').then((r) => r.json())
const pct = (x) => (100 * x).toFixed(1) + '%'
const number = (x) => x.toFixed(2)
function bar(name, n, max = 1, value = pct(n)) {
  return (
    '<div class="row"><span>' +
    name +
    '</span><b>' +
    value +
    '</b></div><div class="bar"><span style="width:' +
    Math.min(100, (100 * n) / max) +
    '%"></span></div>'
  )
}
function curve(series) {
  const max = Math.max(1, ...series.flat())
  const colors = ['var(--accent)', '#e48848', '#9cabc2']
  return (
    '<svg viewBox="0 0 600 205" role="img" aria-label="Series plotted in time order">' +
    [10, 65, 120, 175]
      .map(
        (y) =>
          '<line x1="35" y1="' +
          y +
          '" x2="590" y2="' +
          y +
          '" stroke="#e6eaf0"/>',
      )
      .join('') +
    series
      .map(
        (s, k) =>
          '<polyline fill="none" stroke="' +
          colors[k] +
          '" stroke-width="3" stroke-linejoin="round" points="' +
          s
            .map(
              (n, i) =>
                35 +
                (550 * i) / Math.max(1, s.length - 1) +
                ',' +
                (175 - (165 * n) / max),
            )
            .join(' ') +
          '"/>',
      )
      .join('') +
    '<g font-size="12" fill="#526371"><text x="0" y="15">' +
    Math.ceil(max) +
    '</text><text x="10" y="176">0</text><text x="35" y="200">1</text><text x="564" y="200">' +
    series[0].length +
    '</text></g></svg>'
  )
}
function matrix(names) {
  return (
    '<h2>Confusion matrix</h2><p>Rows show expected labels. Columns show predictions.</p><table><tr><th></th>' +
    names.map((x) => '<th>' + x + '</th>').join('') +
    '</tr>' +
    m.matrix
      .map(
        (r, i) =>
          '<tr><th>' +
          names[i] +
          '</th>' +
          r
            .map(
              (v, j) =>
                '<td class="' +
                (i === j ? 'good' : v ? 'bad' : '') +
                '">' +
                v +
                '</td>',
            )
            .join('') +
          '</tr>',
      )
      .join('') +
    '</table>'
  )
}
function dashboard(title, caption, stats, left, right, more) {
  $('metrics').innerHTML =
    '<h1>' +
    title +
    '</h1><p>' +
    caption +
    '</p><div class="stats">' +
    stats
      .map(
        ([k, v]) =>
          '<div class="hero"><small>' + k + '</small><b>' + v + '</b></div>',
      )
      .join('') +
    '</div><div class="grid"><section>' +
    left +
    '</section><section>' +
    right +
    '</section></div><details><summary>Inspect individual predictions</summary>' +
    more +
    '</details>'
  function switchTab() {
    const metrics = location.hash === '#metrics'
    $('metrics').hidden = !metrics
    $('demo').hidden = metrics
    document
      .querySelectorAll('nav a')
      .forEach((a, i) => a.classList.toggle('active', i === Number(metrics)))
    window.scrollTo(0, 0)
  }
  window.onhashchange = switchTab
  switchTab()
}
function exportFile(name, content, type = 'text/plain') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([content], { type }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
function check(action) {
  try {
    $('errors').textContent = ''
    action()
  } catch (e) {
    $('errors').textContent = e.message
  }
}
function textLine(parent, title, body) {
  const a = document.createElement('article'),
    b = document.createElement('b')
  b.textContent = title
  a.append(b, document.createElement('br'), body)
  $(parent).append(a)
  return a
}

let rows = [],
  mine,
  title,
  limit
const key = 'offers.v2'
const saved = () => JSON.parse(localStorage.getItem(key) || '[]')
function draw() {
  $('output').replaceChildren()
  const confirmed = rows.filter((r) => r.accepted)
  $('summary').textContent = confirmed.length
    ? '$' +
      Math.min(...confirmed.map((r) => r.prices.at(-1))).toFixed(2) +
      ' lowest'
    : 'Awaiting review'
  $('alert').textContent =
    confirmed.length +
    ' accepted · ' +
    confirmed.filter((r) => r.prices.at(-1) <= mine * (1 - limit / 100))
      .length +
    ' at least ' +
    limit +
    '% below your price'
  for (const r of rows) {
    const last = r.prices.at(-1)
    const a = textLine(
      'output',
      r.shop + ' · ' + r.name + ' · $' + last,
      r.decision + ' · ' + r.reason,
    )
    a.insertAdjacentHTML(
      'beforeend',
      bar('Model score', r.score, 1, r.score.toFixed(3)),
    )
    const b = document.createElement('button')
    b.textContent = r.accepted ? 'Exclude' : 'Confirm same product'
    b.onclick = () => {
      r.accepted = !r.accepted
      draw()
    }
    a.append(b)
    if (r.accepted) {
      const p = document.createElement('p')
      p.textContent =
        ((last / r.prices.at(-2) - 1) * 100).toFixed(1) +
        '% last change · $' +
        Math.abs(mine - last).toFixed(2) +
        (last < mine ? ' below' : last > mine ? ' above' : ' equal to') +
        ' your price'
      a.append(p)
      a.insertAdjacentHTML(
        'beforeend',
        curve([r.prices, r.prices.map(() => mine)]) +
          '<div class="muted">Store in green · your current price in orange · observations oldest first</div>',
      )
    }
  }
  $('save').disabled = !confirmed.length
  $('download').disabled = !rows.length
}
function update() {
  rows = []
  draw()
  check(() => {
    title = $('name').value.trim()
    mine = +$('price').value
    limit = +$('gap').value
    if (
      !title ||
      mine <= 0 ||
      !Number.isFinite(mine) ||
      limit < 0 ||
      limit > 100
    )
      throw Error('Enter a product, a positive price and a gap from 0 to 100.')
    rows = $('data')
      .value.trim()
      .split(/\r?\n/)
      .map((line, i) => {
        const [shop, name, ...series] = line.split(',').map((s) => s.trim())
        const prices = series.map(Number)
        if (
          !shop ||
          !name ||
          prices.length < 2 ||
          prices.length > 365 ||
          prices.some((n) => n <= 0 || !Number.isFinite(n))
        )
          throw Error(
            'Row ' +
              (i + 1) +
              ' needs a store, product and 2–365 positive prices.',
          )
        return {
          shop,
          name,
          prices,
          ...predict(title, name, model),
          accepted: false,
        }
      })
    draw()
  })
}
function history() {
  $('history').replaceChildren()
  for (const s of saved())
    textLine(
      'history',
      s.title + ' · ' + s.date,
      s.offers.map((r) => r.shop + ' $' + r.prices.at(-1)).join(' / '),
    )
}
$('run').onclick = update
for (const field of ['price', 'name', 'gap', 'data'])
  $(field).oninput = () => {
    rows = []
    draw()
  }
$('file').onchange = async (e) => {
  const f = e.target.files[0]
  if (f) {
    $('data').value = await f.text()
    update()
  }
}
$('save').onclick = () =>
  check(() => {
    const snapshot = {
      title,
      mine,
      date: new Date().toLocaleString(),
      offers: rows.filter((r) => r.accepted),
    }
    localStorage.setItem(
      key,
      JSON.stringify([snapshot, ...saved()].slice(0, 30)),
    )
    history()
  })
$('download').onclick = () =>
  exportFile(
    'market-review.json',
    JSON.stringify({ title, mine, limit, rows }, null, 2),
    'application/json',
  )
dashboard(
  'Product matching',
  'Logistic regression · 96 training pairs · 36 evaluation pairs across six separate product families',
  [
    ['Precision', pct(m.precision)],
    ['Recall', pct(m.recall)],
    ['F1 score', pct(m.f1)],
  ],
  matrix(['Other', 'Match']),
  '<h2>Automatic match decisions</h2>' +
    bar('Correct matches', m.matrix[1][1], 18, m.matrix[1][1] + ' of 18') +
    bar('Incorrect matches', m.matrix[0][1], 18, m.matrix[0][1] + ' of 18') +
    '<p>A score of 0.75 or higher needs matching numbers and variants. Review cases count as nonmatches. Similar names can hide a different product type, so each comparison needs approval.</p>',
  m.pairs
    .map(
      (r) =>
        '<article>' +
        r.a +
        ' ↔ ' +
        r.b +
        ' · expected ' +
        (r.expected ? 'match' : 'different') +
        ' · ' +
        r.decision +
        ' ' +
        r.score.toFixed(3) +
        '</article>',
    )
    .join(''),
)
update()
history()
