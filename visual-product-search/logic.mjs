export function matches(catalog, rgb, budget) {
  return catalog
    .filter((x) => x[1] <= budget)
    .sort((a, b) => distance(a[2], rgb) - distance(b[2], rgb))
    .slice(0, 3)
}
export const distance = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]))
export function cosine(a, b) {
  if (!a.length || a.length !== b.length) throw Error('Incompatible vectors')
  const dot = (x, y) => x.reduce((n, v, i) => n + v * y[i], 0)
  return dot(a, b) / (Math.sqrt(dot(a, a) * dot(b, b)) || 1)
}
export function filterProducts(products, query, budget) {
  const lower = query.toLowerCase()
  const price = lower.match(/\b(under|below|up to|max)\s*\$?\s*(\d+(?:\.\d+)?)/)
  const words =
    lower
      .replace(price?.[0] || '', '')
      .match(/[a-z]+/g)
      ?.filter(
        (w) =>
          ![
            'show',
            'me',
            'a',
            'an',
            'with',
            'and',
            'in',
            'for',
            'chair',
            'chairs',
            'please',
            'the',
          ].includes(w),
      ) || []
  return products.filter(
    (p) =>
      p.price <= budget &&
      (!price ||
        (price[1] === 'under' || price[1] === 'below'
          ? p.price < +price[2]
          : p.price <= +price[2])) &&
      words.every((w) => (p.name + ' ' + p.tags).toLowerCase().includes(w)),
  )
}
