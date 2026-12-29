import { compare } from './logic.mjs'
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

const action = () =>
  compare($('#data').value, +$('#price').value).forEach((row) => card(...row))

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
