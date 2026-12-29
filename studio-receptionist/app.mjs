import { intent } from './logic.mjs'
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
function button(parent, title, action) {
  const b = document.createElement('button')
  b.textContent = title
  b.onclick = action
  parent.append(b)
  return b
}
const booked = new Set()
const action = (speak) => {
  const reply = intent($('#data').value)
  card('Front desk', reply)
  if (reply.startsWith('Choose'))
    for (const time of ['09:30', '11:00', '15:30']) {
      const b = button(out, time, () => {
        booked.add(time)
        b.disabled = true
        card('Demo reservation', 'Friday · ' + time)
      })
      b.disabled = booked.has(time)
    }
  if (speak && window.speechSynthesis)
    speechSynthesis.speak(new SpeechSynthesisUtterance(reply))
}

function run(speak = false) {
  out.replaceChildren()
  try {
    action(speak)
  } catch (error) {
    card('Check input', error.message)
  }
}
$('#run').onclick = () => run(true)
run()
