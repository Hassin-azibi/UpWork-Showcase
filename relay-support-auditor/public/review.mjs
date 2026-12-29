const stop = new Set(
  'this that then with have has for are from will your you they she the and can our you was how does any today now'.split(
    ' ',
  ),
)
const words = (text) =>
  new Set(
    text
      .toLowerCase()
      .match(/[\p{L}\d]+/gu)
      ?.filter((w) => w.length > 2 && !stop.has(w)) || [],
  )
export function chunks(text) {
  if (typeof text !== 'string' || !text.trim() || text.length > 30000)
    throw Error('Provide 1–30,000 characters of policy text.')
  const sections = []
  for (const paragraph of text.trim().split(/\n\s*\n/)) {
    let rest = paragraph.trim()
    while (rest) {
      let end = rest.length
      if (end > 800) {
        end = rest.lastIndexOf(' ', 800)
        if (end < 400) end = 800
      }
      sections.push(rest.slice(0, end))
      rest = rest.slice(end).trim()
    }
  }
  if (sections.length > 100) throw Error('Use fewer than 101 paragraphs.')
  return sections
}
export function evaluate(customer, reply, documents, similarity = []) {
  if (
    ![customer, reply].every(
      (t) => typeof t === 'string' && t.trim() && t.length <= 3000,
    )
  )
    throw Error('Fill both messages, up to 3,000 characters each.')
  const query = words(customer + ' ' + reply)
  const evidence = documents
    .map((doc, i) => {
      const terms = words(doc.text)
      const overlap = [...query].filter((w) => terms.has(w)).length
      const keyword = overlap / Math.sqrt(Math.max(1, query.size * terms.size))
      const score = similarity.length
        ? 0.6 * similarity[i] + 0.4 * keyword
        : keyword
      return { ...doc, score, matched: overlap > 0 || similarity[i] > 0.38 }
    })
    .filter((d) => d.matched)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
  const flags = []
  if (/\b(guarantee[ds]?|immediately|definitely|promise)\b/i.test(reply))
    flags.push(
      'Check for an unconditional promise before confirming the outcome.',
    )
  if (
    /(?:share|tell|send|give).{0,30}(?:password|pin|security code)/i.test(reply)
  )
    flags.push('Check whether the agent requested secret credentials.')
  if (/(?:\d+)\s+days?/i.test(reply))
    flags.push('Verify the stated deadline against the policy.')
  if (!evidence.length)
    flags.push('No matching policy. Escalate for manual review.')
  return { customer, reply, evidence, flags }
}
export function citations(text, evidence) {
  const codes = [...text.matchAll(/\[([A-Z0-9-]+)\]/g)].map((m) => m[1])
  return (
    codes.length > 0 &&
    codes.every((code) => evidence.some((r) => r.code === code))
  )
}
