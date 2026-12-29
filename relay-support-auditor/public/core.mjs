export const tickets = [
  {
    id: 1048,
    agent: 'Maya',
    topic: 'Refund without receipt',
    customer: 'I lost my receipt. Can I get a $250 refund today?',
    reply: 'Absolutely. I can release the refund immediately.',
    risk: /immediately|guarantee/i,
    tip: 'Ask for proof of purchase before promising a refund.',
    draft:
      'Could you share your order number? I’ll check eligibility and confirm the next steps before any payment.',
  },
  {
    id: 1047,
    agent: 'Noah',
    topic: 'Missing delivery',
    customer: 'My delivery is missing. It has been four business days.',
    reply: 'Please wait another week and call us again.',
    risk: /another week/i,
    tip: 'Open a carrier investigation now.',
    draft:
      'I’ll open a carrier investigation today and share your tracking reference.',
  },
  {
    id: 1046,
    agent: 'Maya',
    topic: 'Password reset',
    customer: 'How do I reset my password?',
    reply: 'I’ll send a secure reset link. Please never share your password.',
    risk: /tell me your password/i,
    tip: 'Keep credentials out of chat.',
    draft: 'Use the secure reset link sent to your registered email.',
  },
  {
    id: 1045,
    agent: 'Noah',
    topic: 'Return window',
    customer: 'Can I return a jacket after 20 days?',
    reply: 'You can return it within 30 days.',
    risk: /30 days/i,
    tip: 'Correct the return window and check for exceptions.',
    draft:
      'Our standard return window is 14 days. I can check whether your order qualifies for an exception.',
  },
  {
    id: 1044,
    agent: 'Maya',
    topic: 'Delivery tracking',
    customer: 'Where can I track my delivery?',
    reply: 'Use the tracking link in your shipping email.',
    risk: /cannot track/i,
    tip: 'Direct customers to the shipping email.',
    draft: 'Your shipping email contains a live tracking link.',
  },
]
export const rules = [
  [
    'RET-14',
    'Returns',
    'A refund requires proof of purchase within 14 days. Do not guarantee immediate payment.',
    'refund receipt return payment',
  ],
  [
    'FIN-02',
    'Approval',
    'Refund requests above $200 require finance approval before release.',
    'refund release approval finance',
    true,
  ],
  [
    'SHP-03',
    'Shipping',
    'Open a carrier investigation after three business days for a missing delivery.',
    'carrier missing delivery investigation',
  ],
  [
    'SEC-01',
    'Security',
    'Send a secure password reset link. Never ask for credentials.',
    'password reset credentials',
  ],
  [
    'SHP-01',
    'Tracking',
    'Direct customers to the tracking link in the shipping email.',
    'tracking track email shipping',
  ],
]
export function audit(role, agent, id, query = '') {
  if (!['agent', 'manager'].includes(role)) throw Error('Forbidden')
  const manager = role === 'manager'
  const queue = tickets
    .filter((t) => manager || t.agent === agent)
    .map(({ id, agent, topic, risk, reply }) => ({
      id,
      agent,
      topic,
      flag: risk.test(reply),
    }))
  const selected = queue.find((x) => x.id === id) || (!id && queue[0])
  if (!selected) throw Error('Forbidden')
  const { customer, reply, tip, draft } = tickets.find(
    (x) => x.id === selected.id,
  )
  const terms = new Set(
    (query.trim() || customer + ' ' + reply).toLowerCase().match(/[a-z]+/g),
  )
  // Filter restricted policies before scoring matches.
  const evidence = rules
    .filter((r) => manager || !r[4])
    .map(([code, title, text, keys]) => ({
      code,
      title,
      text,
      score: keys.split(' ').filter((w) => terms.has(w)).length,
    }))
    .filter((r) => r.score)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
  return { role, queue, selected, customer, reply, tip, draft, evidence }
}
