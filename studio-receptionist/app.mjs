import { predict, labels } from './model.mjs'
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

const store = 'studio.queue.v1'
const entries = () => JSON.parse(localStorage.getItem(store) || '[]')
function localDate(d) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
const next = new Date()
next.setDate(next.getDate() + 1)
while ([6, 0].includes(next.getDay())) next.setDate(next.getDate() + 1)
$('date').min = localDate(new Date())
$('date').value = localDate(next)
function refresh() {
  const list = entries()
  $('history').replaceChildren()
  if (!list.length) $('history').textContent = 'No bookings or requests yet.'
  for (const item of list) {
    const line = textLine('history', item.slot || 'Staff callback', item.text)
    const b = document.createElement('button')
    b.textContent = item.slot ? 'Cancel booking' : 'Mark resolved'
    b.onclick = () => {
      if (confirm('Remove this entry?')) {
        localStorage.setItem(
          store,
          JSON.stringify(entries().filter((x) => x.id !== item.id)),
        )
        refresh()
      }
    }
    line.append(b)
  }
  $('slots').replaceChildren()
  const day = $('date').value
  if (
    !day ||
    day < localDate(new Date()) ||
    [6, 0].includes(new Date(day + 'T12:00').getDay())
  ) {
    $('slots').textContent = 'Choose a weekday from today onward.'
    return
  }
  for (const time of ['09:30', '11:00', '13:30', '15:30']) {
    const slot = day + ' ' + time,
      b = document.createElement('button')
    b.textContent = time
    b.disabled =
      list.some((e) => e.slot === slot) ||
      new Date(day + 'T' + time) <= new Date()
    b.onclick = () => {
      if (confirm('Reserve ' + slot + '?')) save(slot)
    }
    $('slots').append(b)
  }
}
function save(slot) {
  const list = entries()
  if (slot && list.some((r) => r.slot === slot)) return refresh()
  list.unshift({ slot, text: $('message').value, id: crypto.randomUUID() })
  localStorage.setItem(store, JSON.stringify(list))
  $('notice').textContent = slot
    ? 'Reserved ' + slot
    : 'Added to the local staff queue.'
  $('handoff').hidden = true
  refresh()
}
function run() {
  const text = $('message').value.trim()
  const { route, neighbors, votes } = predict(text, model)
  $('notice').textContent = ''
  $('route').textContent = route
  $('answer').textContent = {
    Booking: 'Choose a weekday and confirm a free time below.',
    Hours: 'The studio is open Monday through Friday, 9 am to 5 pm.',
    Handoff: 'Add your request to the staff queue for review.',
    Other:
      'Could you clarify? I can help with appointments, opening hours or a staff request.',
  }[route]
  $('votes').innerHTML = labels.map((n, i) => bar(n, votes[i])).join('')
  $('why').textContent =
    'Weighted neighbor votes, not probabilities. Closest example “' +
    neighbors[0].example +
    '”. Some handoff terms override the votes.'
  $('booking').hidden = route !== 'Booking'
  $('handoff').hidden = route !== 'Handoff'
  refresh()
}
$('date').onchange = refresh
window.onstorage = refresh
$('send').onclick = run
$('handoff').onclick = () => save(null)
$('message').oninput = () => {
  $('booking').hidden = $('handoff').hidden = true
  $('notice').textContent = 'Send the edited request to update the route.'
}
for (const example of [
  'Please reschedule my visit',
  'What time do you open?',
  'Book a session',
]) {
  const b = document.createElement('button')
  b.textContent = example
  b.onclick = () => {
    $('message').value = example
    run()
  }
  $('examples').append(b)
}
$('speak').onclick = () => {
  if (window.speechSynthesis)
    speechSynthesis.speak(new SpeechSynthesisUtterance($('answer').textContent))
  else $('notice').textContent = 'Speech unavailable.'
}
$('mic').onclick = () =>
  check(() => {
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Speech) throw Error('Speech input unavailable. Type your message.')
    const mic = new Speech()
    mic.lang = 'en-US'
    mic.onresult = (e) => {
      $('message').value = e.results[0][0].transcript
      run()
    }
    mic.onerror = (e) => ($('notice').textContent = e.error)
    mic.start()
    $('notice').textContent = 'Listening…'
  })
$('download').onclick = () =>
  exportFile(
    'studio-schedule.json',
    JSON.stringify(entries(), null, 2),
    'application/json',
  )
dashboard(
  'Intent routing',
  'IDF weighted nearest neighbors + handoff rules · 32 manually written evaluation requests · 4 categories',
  [
    ['Accuracy', pct(m.correct / m.total)],
    ['Macro F1', pct(m.f1)],
    ['Correct routes', m.correct + ' / ' + m.total],
  ],
  matrix(labels),
  '<h2>Recall by intent</h2>' +
    labels.map((n, i) => bar(n, m.matrix[i][i] / 8)).join('') +
    '<p>Eight examples per class. Short requests can be ambiguous. This measures routing after transcription.</p>',
  m.predictions
    .map(
      (r) =>
        '<article>' +
        r.text +
        ' · ' +
        r.expected +
        ' → ' +
        r.route +
        '</article>',
    )
    .join(''),
)
run()
