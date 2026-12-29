import { forecast } from './logic.mjs'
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

const action = () => {
  const { order, buffer, demand } = forecast(
    $('#data').value,
    +$('#days').value,
    +$('#stock').value,
  )
  card(
    'Order ' + order + ' units',
    'Includes a 15% buffer of ' + buffer + ' units.',
  )
  const chart = document.createElement('figure')
  demand.forEach((v, i) => {
    const bar = document.createElement('i')
    bar.style.height = (v / Math.max(1, ...demand)) * 100 + '%'
    bar.title = 'Day ' + (i + 1) + ' · ' + v.toFixed(1)
    chart.append(bar)
  })
  out.append(chart)
  card(
    'Projected demand',
    demand.reduce((a, b) => a + b, 0).toFixed(1) + ' units during lead time',
  )
}

function run() {
  out.replaceChildren()
  try {
    action()
  } catch (error) {
    card('Check input', error.message)
  }
}
$('#run').onclick = run
run()
