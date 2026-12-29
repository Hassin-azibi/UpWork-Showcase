// Rank by Euclidean distance in RGB space.
export function matches(catalog, rgb, budget) {
  const distance = (c) => Math.hypot(...c.map((n, i) => n - rgb[i]))
  return catalog
    .filter((x) => x[1] <= budget)
    .sort((a, b) => distance(a[2]) - distance(b[2]))
    .slice(0, 3)
}
