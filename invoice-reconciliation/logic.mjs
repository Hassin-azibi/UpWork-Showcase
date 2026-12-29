const money = /^\d{1,10}(\.\d{1,2})?$/
const cents = (n) => Math.round(Number(n) * 100)
const key = ([vendor, id]) =>
  JSON.stringify([vendor.trim().toLowerCase(), id.trim().toLowerCase()])
export function review(text, history = []) {
  const seen = new Set(history.map(key))
  return text
    .trim()
    .split(/\r?\n/)
    .map((line, i) => {
      const fields = line.split(',').map((s) => s.trim())
      const [vendor, id, total, order] = fields
      if (
        fields.length !== 4 ||
        !vendor ||
        !id ||
        !money.test(total) ||
        !money.test(order)
      )
        throw Error(
          'Row ' +
            (i + 1) +
            ': enter vendor, invoice ID and two nonnegative USD amounts, without thousands separators.',
        )
      const flags = []
      const k = key(fields)
      if (seen.has(k)) flags.push('Duplicate')
      const diff = cents(total) - cents(order)
      if (diff > 0) flags.push('$' + (diff / 100).toFixed(2) + ' above PO')
      const known = history
        .filter((row) => row[0].toLowerCase() === vendor.toLowerCase())
        .map((row) => cents(row[2]))
        .sort((a, b) => a - b)
      if (
        known.length >= 3 &&
        cents(total) > 2 * known[Math.floor(known.length / 2)]
      )
        flags.push('Over twice historical upper median')
      seen.add(k)
      return { fields, flags }
    })
}
export function invoices(text) {
  return review(text).map(({ fields, flags }) => [
    fields[0] + ' / ' + fields[1],
    flags.join(' · ') || 'Matched',
  ])
}
export function extract(text) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
  const find = (re) => lines.map((l) => l.match(re)?.[1]).find(Boolean) || ''
  const amount = (re) => find(re).replaceAll(',', '')
  return [
    find(/^(?:vendor|seller|supplier|from)\s*[:\-]\s*(.+)$/i),
    find(
      /^(?:invoice|inv)\s*(?:number|id|no\.?|#)?\s*[:#-]?\s*([a-z0-9][\w./-]*\d[\w./-]*|\d)$/i,
    ),
    amount(
      /^(?:grand total|invoice total|amount due|total due|total|balance due)\s*:?\s*(?:USD\s*)?\$?\s*(\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)\s*(?:USD)?$/i,
    ),
    amount(
      /^(?:approved )?(?:po|purchase order) (?:amount|total|limit)\s*:?\s*\$?\s*([\d,.]+)$/i,
    ),
  ]
}
export function csv(rows) {
  const quote = (value) =>
    '"' +
    (/^[=+@\-\t\r]/.test(value) ? "'" : '') +
    value.replaceAll('"', '""') +
    '"'
  return [
    'Vendor,Invoice ID,Total,PO,Review',
    ...rows.map((r) =>
      [...r.fields, r.flags.join(' / ') || 'Matched'].map(quote).join(','),
    ),
  ].join('\r\n')
}
