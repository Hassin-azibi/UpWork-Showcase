function parts(text) {
  return (
    text
      .toLowerCase()
      .replace(/(\d)\s+(gb|tb|ml|oz|kg|mm|inch|w|g|l|pack)\b/g, '$1$2')
      .match(/[a-z]+|\d+[a-z]*/g) || []
  )
}
const unique = (a) => [...new Set(a)]
function overlap(a, b) {
  return (
    a.filter((x) => b.includes(x)).length / (new Set([...a, ...b]).size || 1)
  )
}
export function features(a, b) {
  const x = unique(parts(a)),
    y = unique(parts(b))
  const numeric = (t) => t.filter((s) => /\d/.test(s))
  const nx = numeric(x),
    ny = numeric(y)
  const variant = (t) =>
    t.filter((s) =>
      /^(mini|pro|plus|max|lite|ultra|air|sport|xl|black|white|blue|red|green|silver|gold|pink)$/.test(
        s,
      ),
    )
  const conflict = (a, b) =>
    Number(a.length + b.length > 0 && overlap(a, b) < 1)
  const grams = (t) =>
    unique(t.flatMap((w) => [...w].slice(2).map((_, i) => w.slice(i, i + 3))))
  return [
    1,
    overlap(x, y),
    overlap(grams(x), grams(y)),
    conflict(nx, ny),
    conflict(variant(x), variant(y)),
    Number(x[0] === y[0]),
  ]
}
const sigmoid = (z) => 1 / (1 + Math.exp(-z))
export function predict(a, b, model) {
  const x = features(a, b)
  const score = sigmoid(x.reduce((s, f, i) => s + f * model.weights[i], 0))
  return {
    score,
    decision:
      score < 0.3
        ? 'Different'
        : score < 0.75 || x[3] || x[4]
          ? 'Review'
          : 'Match',
    reason: x[3]
      ? 'Number or unit differs'
      : x[4]
        ? 'Variant differs'
        : 'Compare name overlap',
  }
}
const families = [
  'Aero Pulse 12 128GB',
  'Nova Tab 8 64GB',
  'Sonic Echo 4 20W',
  'Ridge Flask 750ml',
  'Peak Charge 65W',
  'Prism Camera 32GB',
  'Aspen Drive 2TB',
  'Cove Coffee 500g',
  'Metro Display 27inch',
  'Lyra Lens 50mm',
  'Crest Hub 6 100W',
  'Elio Slate 10 256GB',
]
function rows() {
  return families.flatMap((a, i) => {
    const [brand, name, ...specs] = a.split(' ')
    const spec = specs.join(' ')
    return [
      [a, a],
      [a, name + ' ' + spec + ' by ' + brand],
      [a, a + ' new edition'],
      [a, brand + ' ' + name + ' ' + spec.replace(/(\d)([a-z])/i, '$1 $2')],
      [a, a.replace(/\d+/, (n) => String(+n + 1))],
      [a, a + ' Pro'],
      [a, families[(i + 1) % families.length]],
      [a, brand + ' Other ' + specs[0] + ' Plus'],
    ].map(([a, b], j) => [features(a, b), Number(j < 4)])
  })
}
export function fit() {
  const data = rows(),
    weights = Array(6).fill(0)
  for (let epoch = 0; epoch < 1800; epoch++) {
    const gradient = weights.map(() => 0)
    for (const [x, y] of data) {
      const err = sigmoid(x.reduce((n, f, i) => n + weights[i] * f, 0)) - y
      x.forEach((v, i) => (gradient[i] += err * v))
    }
    weights.forEach(
      (v, i) => (weights[i] -= 0.45 * (gradient[i] / data.length + 0.001 * v)),
    )
  }
  return { weights, trainingPairs: data.length }
}
export function evaluate(model) {
  const cases = [
    [
      'Orion Buds 3 Pro',
      'Orion Pro Buds 3|Buds 3 Pro by Orion|Orion Buds 3 Pro wireless',
      'Orion Buds 3|Orion Buds 2 Pro|Orion Case 3 Pro',
    ],
    [
      'Luna Water 500ml',
      'Luna water 500 ml|Water 500ml Luna|Luna 500ml mineral water',
      'Luna Water 750ml|Luna Water 500ml 6 pack|Luna Soap 500ml',
    ],
    [
      'Atlas Watch 42mm black',
      'Atlas black Watch 42 mm|Watch Atlas 42mm Black|Atlas Watch 42mm black strap included',
      'Atlas Watch 42mm blue|Atlas Watch 44mm black|Atlas Band 42mm black',
    ],
    [
      'Terra Beans 1kg',
      'Terra beans 1 kg|Beans Terra 1kg|Terra roasted beans 1kg',
      'Terra Beans 2kg|Terra Rice 1kg|Terra Beans 500g',
    ],
    [
      'Comet Phone 9 128GB',
      'Comet 9 Phone 128 GB|Phone 9 128GB Comet|Comet Phone 9 128GB unlocked',
      'Comet Phone 9 256GB|Comet Phone 9 128GB Mini|Comet Phone 8 128GB',
    ],
    [
      'Mira Desk Lamp 40W',
      'Mira 40W Desk Lamp|Desk Lamp 40 W Mira|Mira desk light 40w',
      'Mira Lamp 60W|Mira Floor Lamp 40W|Mira Desk Lamp 40W white',
    ],
  ]
  const pairs = cases.flatMap(([a, yes, no]) =>
    [...yes.split('|'), ...no.split('|')].map((b, i) => ({
      a,
      b,
      expected: i < 3,
      ...predict(a, b, model),
    })),
  )
  const matrix = [
    [0, 0],
    [0, 0],
  ]
  for (const p of pairs) matrix[+p.expected][+(p.decision === 'Match')]++
  const [[tn, fp], [fn, tp]] = matrix
  return {
    matrix,
    precision: tp / (tp + fp || 1),
    recall: tp / (tp + fn),
    f1: (2 * tp) / (2 * tp + fp + fn),
    total: pairs.length,
    pairs,
  }
}
