export function compare(text, price) {
  if (!Number.isFinite(price) || price <= 0)
    throw Error('Enter a positive listing price')
  return text
    .trim()
    .split('\n')
    .map((line) => {
      const [shop, ...series] = line.split(',')
      const prices = series.map(Number)
      if (
        !shop ||
        prices.length < 2 ||
        prices.some((n) => !Number.isFinite(n) || n <= 0)
      )
        throw Error('Enter store and at least two positive prices')
      const latest = prices.at(-1)
      return [
        shop + ' · $' + latest,
        ((latest / prices.at(-2) - 1) * 100).toFixed(1) +
          '% change · $' +
          Math.abs(latest - price).toFixed(2) +
          (latest < price
            ? ' below you'
            : latest > price
              ? ' above you'
              : ' parity'),
      ]
    })
}
