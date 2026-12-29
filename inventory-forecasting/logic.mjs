export function forecast(text, days, stock) {
  const history = text.split(',').map(Number)
  if (
    history.length < 14 ||
    history.some((x) => !Number.isFinite(x) || x < 0) ||
    !Number.isInteger(days) ||
    days < 1 ||
    days > 60 ||
    !Number.isFinite(stock) ||
    stock < 0
  )
    throw Error(
      'Enter at least 14 daily sales, 1–60 days and nonnegative stock',
    )
  // Weight the most recent weekday more heavily.
  const week = history
    .slice(-7)
    .map((n, i) => 0.7 * n + 0.3 * history.at(-14 + i))
  const demand = Array.from({ length: days }, (_, i) => week[i % 7])
  const total = demand.reduce((a, b) => a + b, 0)
  const buffer = Math.ceil(total * 0.15)
  return {
    demand,
    order: Math.max(0, Math.ceil(total + buffer - stock)),
    buffer,
  }
}
