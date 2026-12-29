const $ = (s) => document.querySelector(s)
const live = document.querySelector('meta[name=server]')
const demo = live ? null : await import('./core.mjs')
let role = 'manager',
  id = 0,
  version = 0
const badge = (t) =>
  t.flag ? '<em class="warn">Review</em>' : '<em>Clear</em>'
async function request(query = '', generate = false) {
  if (demo) return demo.audit(role, 'Maya', id, query)
  const result = await fetch('/api', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, query, generate }),
  })
  if (result.status === 401) {
    location.replace('/login')
    throw Error('Sign in required')
  }
  if (!result.ok)
    throw Error('Request unavailable. Check access or try again later.')
  return result.json()
}
function metric(label, n, total, color) {
  const pct = (100 * n) / total
  return `<section><div><small>${label}</small><b>${n}</b></div><svg viewBox="0 0 120 55"><rect y="24" width="120" height="9" rx="4" fill="#bcbbe455"/><rect y="24" width="${1.2 * pct}" height="9" rx="4" fill="${color}"/></svg></section>`
}
function sources(evidence) {
  return (
    evidence
      .map(
        (r) =>
          `<div class="source"><b>${r.code}　·　${r.title}</b>${r.text}</div>`,
      )
      .join('') || '<p>No matching policy. Refer to a supervisor.</p>'
  )
}
async function render() {
  const seq = ++version
  const data = await request()
  if (seq !== version) return
  const { selected: t, queue, evidence } = data
  id = t.id
  const tab = ['policy', 'coaching'].includes(location.hash.slice(1))
    ? location.hash.slice(1)
    : 'review'
  document
    .querySelectorAll('nav a')
    .forEach((a) => a.classList.toggle('active', a.hash === '#' + tab))
  $('#identity').innerHTML = demo
    ? '<label>Demo role　<select><option value="manager">Manager</option><option value="agent">Agent · Maya</option></select></label>'
    : data.role + '　<button>Sign out</button>'
  if (demo) {
    $('select').value = role
    $('select').onchange = (e) => {
      role = e.target.value
      id = 0
      render()
    }
  } else
    $('#identity button').onclick = async () => {
      await fetch('/logout', { method: 'POST' })
      location.replace('/signed-out')
    }
  const flagged = queue.filter((x) => x.flag).length
  const [headline, sub] = {
    review: [
      'Review desk',
      'Find risky promises and check the policy behind each reply.',
    ],
    policy: [
      'Policy search',
      'Search the policy excerpts available to your role.',
    ],
    coaching: [
      'Coaching studio',
      'Compare the original reply with a suggested response.',
    ],
  }[tab]
  $('#page').innerHTML = `<h1>${headline}</h1><p>${sub}</p>
 <div class="stats">${metric('Visible tickets', queue.length, queue.length, '#c6bdff')}${metric('Needs review', flagged, queue.length, '#ef8860')}${metric('Clear', queue.length - flagged, queue.length, '#2bb39a')}</div>
 <div class="grid"><section><h2>Ticket queue</h2>${queue.map((x) => `<button class="ticket ${x.id === id ? 'on' : ''}" data-id="${x.id}"><div class="line"><small>#${x.id} · ${x.agent}</small>${badge(x)}</div><b>${x.topic}</b></button>`).join('')}</section>
 <section><div class="line"><small>Conversation / #${id}</small>${badge(t)}</div><h2>${t.topic}</h2>
 ${
   tab === 'policy'
     ? '<label>Policy keywords<input placeholder="Try refund, approval or delivery"></label><div id="matches">' +
       sources(evidence) +
       '</div>'
     : `<div class="quote"><b>Customer</b>${data.customer}</div><div class="quote agent"><b>${t.agent} · Support</b>${data.reply}</div>
 <div class="tip"><b>${t.flag ? 'Coaching note' : 'Good practice'}</b>${data.tip}</div>
 ${
   tab === 'review'
     ? `<div class="line"><small>Policy evidence</small><button class="primary" id="next">View coaching →</button></div>${sources(evidence)}`
     : `<div class="source"><b>Example rewrite</b>${data.draft}</div><p>Based on ${evidence.map((r) => r.code).join(' · ')}</p>
 ${data.enabled ? '<button class="primary" id="generate">Generate with OpenAI</button><div id="result" aria-live="polite"></div>' : '<small>Sample response · Hosted AI offline</small>'}`
 }`
 }
 </section></div><footer>Synthetic tickets · Rule-based flags · ${demo ? 'Public role simulation' : 'Authenticated workspace'} · Human review required</footer>`
  document.querySelectorAll('.ticket').forEach(
    (b) =>
      (b.onclick = () => {
        id = Number(b.dataset.id)
        render()
      }),
  )
  if ($('#next')) $('#next').onclick = () => (location.hash = 'coaching')
  if ($('input'))
    $('input').oninput = async (e) => {
      const key = e.target.value
      const res = await request(key)
      if (seq === version && key === e.target.value)
        $('#matches').innerHTML = sources(res.evidence)
    }
  if ($('#generate'))
    $('#generate').onclick = async (e) => {
      e.target.disabled = true
      const result = $('#result')
      result.textContent = 'Checking evidence…'
      try {
        result.textContent = (await request('', true)).review
      } catch (err) {
        result.textContent = err.message
      } finally {
        e.target.disabled = false
      }
    }
}
window.onhashchange = render
render().catch((err) => ($('#page').textContent = err.message))
