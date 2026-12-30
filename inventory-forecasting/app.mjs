import { predict, samples, items } from './model.mjs'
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

let csv = ''
function run() {
  $('download').disabled = true
  for (const id of ['chart', 'risk', 'daily', 'answer']) $(id).replaceChildren()
  check(() => {
    const text = $('data')
      .value.trim()
      .split(/,|\r?\n/)
    if (
      text.some((v) => !v.trim()) ||
      ['days', 'stock', 'buffer', 'shift'].some(
        (id) => !$(id).value || !$(id).checkValidity(),
      )
    )
      throw Error('Complete the inputs and remove blank observations.')
    const h = text.map(Number),
      days = +$('days').value,
      stock = +$('stock').value
    if (h.some((n) => n > 10000000))
      throw Error('Enter daily sales under 10 million units.')
    const p = predict(h, days, model).map(
      (n) => n * (1 + Number($('shift').value) / 100),
    )
    const total = p.reduce((s, n) => s + n, 0)
    const extra = Math.ceil((total * Number($('buffer').value)) / 100)
    const order = Math.max(0, Math.ceil(total + extra - stock))
    const base = p.map((_, i) => h.at(-7 + (i % 7)))
    $('answer').innerHTML =
      '<small>Suggested replenishment</small><b>' +
      order +
      ' units</b><p>' +
      total.toFixed(1) +
      ' projected sales · ' +
      extra +
      ' buffer · ' +
      stock +
      ' on hand</p>'
    $('chart').innerHTML =
      days === 1
        ? bar('Next day', p[0], Math.max(p[0], base[0], 1), p[0].toFixed(1))
        : curve([p, base])
    let left = stock,
      short = 0
    csv = 'Day,Forecast,Last week,Projected balance\r\n'
    for (const [i, n] of p.entries()) {
      left -= n
      if (!short && left < 0) short = i + 1
      csv += [i + 1, n.toFixed(2), base[i], left.toFixed(2)].join(',') + '\r\n'
      textLine(
        'daily',
        'Day ' + (i + 1) + ' · ' + n.toFixed(1) + ' units',
        left.toFixed(1) + ' remaining before replenishment',
      )
    }
    textLine(
      'risk',
      short
        ? 'Shortfall projected on day ' + short
        : 'Stock covers projected sales',
      short
        ? 'An order arriving after the lead time may be too late. Check earlier delivery options.'
        : 'Review supplier timing and open purchase orders.',
    )
    $('download').disabled = false
  })
}
function load() {
  $('data').value = samples[$('sku').selectedIndex].slice(-42).join(',')
  run()
}
$('file').onchange = async (e) => {
  const f = e.target.files[0]
  if (f) {
    $('data').value = await f.text()
    $('sku').selectedIndex = -1
    run()
  }
}
$('sku').onchange = load
$('data').oninput = () => {
  $('sku').selectedIndex = -1
  run()
}
for (const name of ['days', 'shift', 'stock', 'buffer']) $(name).oninput = run
$('run').onclick = run
$('download').onclick = () => exportFile('inventory-plan.csv', csv, 'text/csv')
const max = Math.max(m.mae, m.baseline)
dashboard(
  'Demand forecast',
  'Ridge regression · 3 simulated products · 8 weekly forecasts per product · 168 held-out daily observations',
  [
    ['MAE · units/day', number(m.mae)],
    ['RMSE · units/day', number(m.rmse)],
    ['Lower MAE vs baseline', pct(1 - m.mae / m.baseline)],
  ],
  '<h2>Mean absolute error</h2>' +
    bar('Ridge regression', m.mae, max, number(m.mae)) +
    bar('Repeat last week', m.baseline, max, number(m.baseline)) +
    '<p>Smaller is better. The model uses 420 training windows. Each seven-day forecast uses only information available at its start.</p>',
  '<h2>Actual vs forecast</h2><select id="series" aria-label="Chart product">' +
    items.map((x) => '<option>' + x + '</option>').join('') +
    '</select><div id="backtest"></div><p>Observed sales in blue · predictions in orange. These results cover synthetic data only.</p>',
  m.rows
    .map(
      (r) =>
        '<article>' +
        r.sku +
        ' · Day ' +
        r.day +
        ' · actual ' +
        r.actual +
        ' · forecast ' +
        number(r.estimate) +
        ' · baseline ' +
        r.baseline +
        '</article>',
    )
    .join(''),
)
$('series').onchange = () => {
  const rows = m.rows.filter((r) => r.sku === $('series').value)
  $('backtest').innerHTML = curve([
    rows.map((r) => r.actual),
    rows.map((r) => r.estimate),
  ])
}
$('series').onchange()
load()
