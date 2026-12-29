const policies = [
  [
    'Atlas',
    'agent',
    'RET-14',
    'Refund requests require a receipt within 14 days. Never promise immediate payment.',
  ],
  [
    'Atlas',
    'agent',
    'SHIP-3',
    'For a missing delivery, open a carrier ticket after three business days.',
  ],
  [
    'Atlas',
    'manager',
    'EX-2',
    'Refund exceptions above $200 require approval from the finance lead.',
  ],
  ['Other', 'agent', 'RET-90', 'Refund window is 90 days.'],
]
const words = (s) =>
  new Set(
    s
      .toLowerCase()
      .match(/[a-z0-9]+/g)
      ?.filter((w) => w.length > 2) || [],
  )
export function retrieve(user, text) {
  const query = words(text)
  return policies
    .filter(
      ([org, role]) =>
        org === user.org && (role === 'agent' || user.role === 'manager'),
    )
    .map(([, , id, rule]) => ({
      id,
      rule,
      score: [...words(rule)].filter((w) => query.has(w)).length,
    }))
    .filter((x) => x.score)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
}
