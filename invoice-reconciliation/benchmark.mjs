import { extract } from './logic.mjs'
import { read } from './app.mjs'

export async function measure() {
  const rows = []
  const vendors = [
    'Harbor Supply',
    'Delta Studio',
    'Apex Paper',
    'Birch Design',
    'River Trading',
    'Violet Systems',
    'Alpine Market',
    'Cedar Office',
    'Mira Textiles',
    'North Point',
  ]
  for (const [i, vendor] of vendors.entries()) {
    for (const [j, style] of ['Clean', 'Small type', 'Angled'].entries()) {
      const n = i * 3 + j
      const fields = [
        vendor,
        'AB-' + (12340 + n),
        String(142 + 23 * n) + '.50',
        String(140 + 21 * n) + '.00',
      ]
      const labels =
        i % 2
          ? [
              'Supplier: ',
              'Invoice ID: ',
              'Amount due: $',
              'Purchase order amount: $',
            ]
          : ['Vendor: ', 'Invoice #: ', 'Total: $', 'PO amount: $']
      const c = document.createElement('canvas')
      c.width = 850
      c.height = 360
      const ctx = c.getContext('2d')
      ctx.fillStyle = 'white'
      ctx.fillRect(0, 0, c.width, c.height)
      ctx.fillStyle = j === 1 ? '#666' : '#111'
      ctx.font = ['32px Arial', '16px Georgia', '28px Arial'][j]
      if (j === 2) ctx.rotate(0.065)
      fields.forEach((s, k) => ctx.fillText(labels[k] + s, 45, 55 + k * 65))
      const blob = await new Promise((resolve) =>
        c.toBlob(resolve, 'image/jpeg', j === 1 ? 0.45 : 0.92),
      )
      const [text, status] = await read(
        new File([blob], 'sample.jpg', { type: 'image/jpeg' }),
      )
      const actual = extract(text)
      rows.push({
        sample: vendor + ' / ' + style,
        group: style,
        expected: fields.join(' | '),
        actual: actual.join(' | '),
        fields: actual.map((s, k) => s === fields[k]),
        score: Number(status.match(/(\d+)%/)[1]) / 100,
        dev: i < 4,
      })
    }
  }
  return rows
}
