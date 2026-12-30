export const groups = {
  Booking: [
    'book an appointment',
    'schedule a consultation',
    'reserve a slot',
    'when is your next available appointment',
    'do you have any openings tomorrow',
    'can i come in next week',
    'make a reservation',
    'book a session',
    'any free time today',
    'fit me in this Friday',
    'arrange a visit',
    'I need a haircut',
  ],
  Hours: [
    'what time do you close',
    'are you open on weekends',
    'what are your business hours',
    'when do you open',
    'closing time please',
    'open on saturday',
    'what days do you work',
    'how late are you open',
    'tell me your hours',
    'are you closed on holidays',
  ],
  Handoff: [
    'speak to a human',
    'talk with a person',
    'can someone call me',
    'connect me with staff',
    'real agent please',
    'cancel my appointment',
    'reschedule my booking',
    'change my reservation',
    'move my appointment',
    'I have a complaint',
    'call the manager',
    'cancel a session',
  ],
  Other: [
    'how much does it cost',
    'where are you located',
    'what is your address',
    'do you take cards',
    'do you offer discounts',
    'where can i park',
    'thanks',
    'tell me about prices',
    'what services do you provide',
    'good morning',
  ],
}
export const labels = Object.keys(groups)
function encode(text) {
  const terms = new Set()
  for (const w of text.toLowerCase().match(/[a-z]+/g) || []) {
    if (
      ' a an do the can are i my you me on in is your to '.includes(
        ' ' + w + ' ',
      )
    )
      continue
    terms.add(w)
    const padded = '^' + w + '$'
    for (let i = 0; i < padded.length - 2; i++)
      terms.add('#' + padded.slice(i, i + 3))
  }
  return terms
}
export function predict(text, model) {
  const input = encode(text)
  const weight = (t) =>
    model.idf?.[t] && typeof model.idf[t] === 'number' ? model.idf[t] : 1
  const sum = (s) => [...s].reduce((v, t) => v + weight(t) ** 2, 0)
  const neighbors = Object.entries(groups)
    .flatMap(([name, examples]) =>
      examples.map((example) => {
        const terms = encode(example)
        const overlap = [...input].filter((t) => terms.has(t))
        return {
          name,
          example,
          score: sum(overlap) / (Math.sqrt(sum(input) * sum(terms)) || 1),
        }
      }),
    )
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
  const votes = labels.map((name) =>
    neighbors
      .filter((n) => n.name === name)
      .reduce((s, n) => s + n.score ** 2, 0),
  )
  const total = votes.reduce((s, n) => s + n, 0)
  const index = votes.indexOf(Math.max(...votes))
  const uncertain = neighbors[0].score < 0.23 || votes[index] < 0.5 * total
  const route = /\b(cancel|reschedule|human|manager|complaint|agent)\b/i.test(
    text,
  )
    ? 'Handoff'
    : uncertain
      ? 'Other'
      : labels[index]
  return { route, neighbors, votes: votes.map((n) => n / (total || 1)) }
}
export function fit() {
  const examples = Object.values(groups).flat().map(encode)
  const idf = {}
  for (const term of new Set(examples.flatMap((s) => [...s]))) {
    const count = examples.filter((s) => s.has(term)).length
    idf[term] = +(1 + Math.log((examples.length + 1) / (count + 1))).toFixed(5)
  }
  return { idf }
}
export function evaluate(model) {
  const cases = [
    [
      'could you book a visit',
      'set up a consultation',
      'any availability this afternoon',
      'please reserve a time slot',
      'can you fit me in tomorrow',
      'make an appointment next Monday',
      'do you have room this week',
      'schedule me for Friday',
    ],
    [
      'what are your opening times',
      'are you open after six',
      'when does the shop close',
      'is Sunday a working day',
      'weekend hours please',
      'when do you start work',
      'how late can I visit',
      'your opening hours tomorrow',
    ],
    [
      'put me through to staff',
      'could a person help',
      'please change my appointment',
      'I wish to complain',
      'can I cancel tomorrow',
      'I need a real human',
      'may I speak with someone',
      'move my booking please',
    ],
    [
      'what is the price',
      'is parking available',
      'do students get a discount',
      'send directions',
      'thanks for your help',
      'where is the studio',
      'is cash accepted',
      'do you sell products',
    ],
  ]
  const matrix = labels.map(() => labels.map(() => 0))
  const predictions = []
  cases.forEach((texts, i) =>
    texts.forEach((text) => {
      const { route } = predict(text, model)
      matrix[i][labels.indexOf(route)]++
      predictions.push({ text, expected: labels[i], route })
    }),
  )
  const correct = predictions.filter((x) => x.expected === x.route).length
  const f1 = labels.map(
    (_, i) =>
      (2 * matrix[i][i]) /
      (cases[i].length + matrix.reduce((n, row) => n + row[i], 0)),
  )
  return {
    correct,
    total: predictions.length,
    f1: f1.reduce((s, x) => s + x, 0) / labels.length,
    matrix,
    predictions,
  }
}
