export const items = ['Espresso', 'Matcha', 'Cold brew']
function series(seed, base, growth) {
  let n = seed
  function draw() {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return n / 4294967296
  }
  return Array.from({ length: 224 }, (_, i) =>
    Math.max(
      0,
      Math.round(
        (base + i * growth) * [0.87, 0.8, 0.96, 1, 1.14, 1.52, 1.38][i % 7] +
          (draw() + draw() - 1) * base * 0.48 +
          (draw() < 0.035 ? base * 0.6 : 0),
      ),
    ),
  )
}
export const samples = [
  series(72, 28, 0.055),
  series(49, 14, 0.021),
  series(214, 38, -0.045),
]
const mean = (a) => a.reduce((n, v) => n + v, 0) / a.length
function inputs(history) {
  const recent = mean(history.slice(-7)),
    prior = mean(history.slice(-14, -7))
  const scale = Math.max(1, (recent + prior) / 2)
  const lags = [7, 14, 21, 28].map((k) => history.at(-k) ?? history.at(-7))
  return {
    scale,
    x: [
      1,
      ...lags.map((v) => v / scale - 1),
      (recent - prior) / scale,
      history.at(-1) / scale - 1,
    ],
  }
}
export function fit() {
  const data = []
  for (const s of samples) {
    for (let i = 28; i < 168; i++) {
      const { scale, x } = inputs(s.slice(0, i))
      data.push([x, s[i] / scale])
    }
  }
  const weights = [1, 0, 0, 0, 0, 0, 0]
  for (let epoch = 0; epoch < 1200; epoch++) {
    const g = weights.map(() => 0)
    for (const [x, y] of data) {
      const error = x.reduce((n, v, i) => n + v * weights[i], 0) - y
      x.forEach((v, i) => (g[i] += v * error))
    }
    weights.forEach(
      (w, i) =>
        (weights[i] -= 0.25 * (g[i] / data.length + (i ? 0.002 * w : 0))),
    )
  }
  return { weights, trainingDays: data.length }
}
export function predict(series, days, model) {
  if (
    series.length < 14 ||
    series.some((n) => !Number.isFinite(n) || n < 0) ||
    !Number.isInteger(days) ||
    days < 1 ||
    days > 60
  )
    throw Error('Use 14 or more daily sales and a lead time of 1 to 60 days.')
  const h = series.slice()
  for (let day = 0; day < days; day++) {
    const { scale, x } = inputs(h)
    h.push(
      Math.max(0, scale * x.reduce((n, v, i) => n + v * model.weights[i], 0)),
    )
  }
  return h.slice(-days)
}
export function evaluate(model) {
  const rows = []
  samples.forEach((s, k) => {
    for (let i = 168; i < s.length; i += 7) {
      const p = predict(s.slice(0, i), 7, model)
      p.forEach((estimate, j) =>
        rows.push({
          sku: items[k],
          day: i + j + 1,
          actual: s[i + j],
          estimate,
          baseline: s[i + j - 7],
        }),
      )
    }
  })
  const errors = rows.map((r) => Math.abs(r.actual - r.estimate))
  return {
    total: rows.length,
    mae: mean(errors),
    rmse: Math.sqrt(mean(errors.map((e) => e ** 2))),
    baseline: mean(rows.map((r) => Math.abs(r.actual - r.baseline))),
    rows,
  }
}
