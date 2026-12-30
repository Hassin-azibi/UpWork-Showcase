import { rules } from './core.mjs'
import { evaluate } from './review.mjs'
import { embed } from './workspace.mjs'

const cases = [
  [
    'I need a refund for a return',
    'Do I need a receipt for a refund',
    'When can I get a refund after purchase',
    'Can I return my order two weeks later',
    'I want my money back but lost my receipt',
    'How long is the refund window',
    'Do I need proof of payment',
    'Can a return be paid immediately',
  ],
  [
    'Who approves high refunds',
    'Finance signoff threshold',
    'Can I authorize a refund of $300',
    'Refund of 250 dollars needs whose permission',
    'Do large reimbursements need approval',
    'Does finance have to release this refund',
    'Who signs off on a $450 credit',
    'Escalation for refunds above 200',
  ],
  [
    'Missing delivery for four days',
    'How to open a carrier investigation',
    'Parcel never arrived',
    'My package is overdue by five days',
    'How many days before investigating a lost parcel',
    'When do we contact the carrier',
    'Order says delivered but nothing here',
    'A delivery has been missing since Monday',
  ],
  [
    'How to reset my password',
    'Do you ask for credentials',
    'Can I share my password',
    'Please send a password reset email',
    'I cannot sign in anymore',
    'Do you need my login details',
    'My password is forgotten',
    'How do I get back into my account',
  ],
  [
    'Where is tracking',
    'Find the tracking email',
    'Can I follow my parcel',
    'Where do I find the shipment link',
    'How can I track this order',
    'Which email contains my tracking code',
    'Where can I check shipping progress',
    'How do I see my package location',
  ],
]
export async function measure() {
  const docs = rules.map(([code, title, text]) => ({ code, title, text }))
  const vectors = []
  for (const d of docs) vectors.push(await embed(d.text))
  const rows = []
  for (const [i, group] of cases.entries()) {
    for (const [j, query] of group.entries()) {
      const reply = 'Let me check.'
      const q = await embed(query + ' ' + reply)
      const similarities = vectors.map((v) =>
        q.reduce((s, n, k) => s + n * v[k], 0),
      )
      const rank = evaluate(query, reply, docs, similarities).evidence
      const target = docs[i].code
      rows.push({
        sample: query,
        group: docs[i].title,
        expected: target,
        actual: rank[0]?.code || 'No match',
        top3: rank.some((r) => r.code === target),
        score: rank[0]?.score || 0,
        dev: j < 3,
      })
    }
  }
  return rows
}
