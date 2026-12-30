import { catalog, image, vector, initModel } from './app.mjs'
import { cosine } from './logic.mjs'
export async function measure() {
  await initModel()
  const refs = []
  for (const p of catalog) refs.push({ id: p.id, v: await vector(p.src) })
  const rows = []
  for (const [i, p] of catalog.entries()) {
    const img = await image(p.src)
    for (const [j, style] of [
      'Crop',
      'Dim light',
      'Grayscale',
      'Mirror',
      'Detail',
    ].entries()) {
      const c = document.createElement('canvas')
      c.width = c.height = 224
      const ctx = c.getContext('2d')
      ctx.filter = [
        'none',
        'brightness(55%)',
        'grayscale(100%)',
        'none',
        'none',
      ][j]
      if (j === 3) {
        ctx.translate(224, 0)
        ctx.scale(-1, 1)
      }
      const scale = [0.68, 0.85, 0.8, 0.92, 0.42][j]
      ctx.drawImage(
        img,
        (1 - scale) * img.width * 0.5,
        (1 - scale) * img.height * 0.5,
        img.width * scale,
        img.height * scale,
        0,
        0,
        224,
        224,
      )
      const q = await vector(c.toDataURL('image/jpeg', 0.7))
      const rank = refs
        .map((r) => ({ id: r.id, score: cosine(q, r.v) }))
        .sort((a, b) => b.score - a.score)
      rows.push({
        sample: p.name + ' / ' + style,
        group: style,
        expected: p.name,
        actual: rank[0].id,
        score: rank[0].score,
        top3: rank.slice(0, 3).some((r) => r.id === p.id),
        dev: i < 2,
      })
    }
  }
  return rows
}
