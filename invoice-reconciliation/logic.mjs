export function invoices(text) {
  const seen = new Set()
  return text
    .trim()
    .split('\n')
    .map((line) => {
      const [vendor, id, total, order, ...extra] = line
        .split(',')
        .map((s) => s.trim())
      if (
        extra.length ||
        !vendor ||
        !id ||
        ![total, order].every((v) => /^\d+(\.\d{1,2})?$/.test(v))
      )
        throw Error('Expected vendor, invoice ID, amount, PO amount')
      const key = (vendor + '|' + id).toLowerCase()
      const flags = []
      if (seen.has(key)) flags.push('Duplicate')
      if (+total > +order)
        flags.push('$' + (total - order).toFixed(2) + ' above PO')
      seen.add(key)
      return [vendor + ' / ' + id, flags.join(' · ') || 'Matched']
    })
}
