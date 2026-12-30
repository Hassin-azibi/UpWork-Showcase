import { review, extract, csv } from './logic.mjs'
const $ = (id) => document.getElementById(id)
const key = 'fieldwork.invoices.v2',
  ids = ['vendor', 'number', 'total', 'po']
let history = JSON.parse(localStorage.getItem(key) || '[]'),
  batch = [],
  generation = 0
const status = (text) => ($('status').textContent = text)
function parse() {
  const fields = extract($('source').value)
  ids.forEach((id, i) => ($(id).value = fields[i]))
  $('message').textContent =
    fields.filter(Boolean).length +
    ' of 4 labels found. Confirm the PO from your purchasing records.'
}
$('parse').onclick = parse
$('example').onclick = () => {
  generation++
  $('source').value =
    'Vendor: Harbor Supply\nInvoice #: HS-2026-14\nSubtotal: $980.00\nTotal due: $1,040.00\nPO amount: $1,000.00'
  $('details').open = true
  status('Sample document loaded')
  parse()
}
export async function read(file) {
  if (file.size > 10 * 1024 * 1024)
    throw Error('Please choose a file under 10 MB.')
  if (/\.txt$/i.test(file.name)) return [await file.text(), 'Text file']
  let worker
  const confidence = []
  async function ocr(image) {
    status('Running English OCR…')
    const {
      default: { createWorker },
    } = await import(
      'https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/tesseract.esm.min.js'
    )
    worker ??= await createWorker('eng')
    const { data } = await worker.recognize(image)
    confidence.push(Math.round(data.confidence))
    return data.text
  }
  try {
    let text = ''
    if (/\.pdf$/i.test(file.name)) {
      const pdf = await import(
        'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs'
      )
      pdf.GlobalWorkerOptions.workerSrc =
        'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs'
      const doc = await pdf.getDocument({
        data: await file.arrayBuffer(),
        isEvalSupported: false,
      }).promise
      try {
        if (doc.numPages > 5)
          throw Error('Split this PDF into at most five pages.')
        for (let i = 1; i <= doc.numPages; i++) {
          const page = await doc.getPage(i)
          const items = (await page.getTextContent()).items
          let line = '',
            last
          for (const item of items) {
            if (!item.transform) continue
            const y = item.transform[5]
            if (last !== undefined && Math.abs(y - last) > 3) line += '\n'
            line += item.str + (item.hasEOL ? '\n' : ' ')
            last = y
          }
          if (line.trim().length < 15) {
            const canvas = document.createElement('canvas')
            const base = page.getViewport({ scale: 1 })
            const viewport = page.getViewport({
              scale: Math.min(2, 2400 / Math.max(base.width, base.height)),
            })
            canvas.width = viewport.width
            canvas.height = viewport.height
            await page.render({
              canvasContext: canvas.getContext('2d'),
              viewport,
            }).promise
            line = await ocr(canvas)
          }
          text += line + '\n'
        }
      } finally {
        await doc.destroy()
      }
    } else if (/\.(png|jpe?g)$/i.test(file.name)) text = await ocr(file)
    else throw Error('Unsupported file type.')
    return [
      text,
      confidence.length
        ? 'OCR confidence by scanned page: ' +
          confidence.join('%, ') +
          '% (text only)'
        : 'PDF text layer',
    ]
  } finally {
    await worker?.terminate()
  }
}
$('file').onchange = async (e) => {
  const file = e.target.files[0]
  if (!file) return
  const seq = ++generation
  $('source').value = ''
  parse()
  status('Reading document…')
  try {
    const [text, label] = await read(file)
    if (seq !== generation) return
    $('source').value = text
    $('details').open = true
    status(label)
    parse()
  } catch (error) {
    if (seq === generation)
      status(error.message + ' Paste text manually if the download failed.')
  }
}
function line(parent, title, detail, flag = false) {
  const a = document.createElement('article'),
    b = document.createElement('b')
  b.textContent = title
  a.append(b, document.createElement('br'), detail)
  if (flag) a.className = 'flag'
  $(parent).append(a)
}
function showHistory() {
  $('history').replaceChildren()
  for (const row of history.slice(-30).reverse())
    line('history', row[0] + ' / ' + row[1], '$' + row[2])
}
function run() {
  batch = []
  $('output').replaceChildren()
  try {
    batch = review($('data').value, history)
    const count = batch.filter((r) => r.flags.length).length
    $('summary').textContent =
      batch.length + ' invoices · ' + count + ' need review'
    for (const { fields: f, flags } of batch)
      line(
        'output',
        f[0] + ' / ' + f[1] + ' · $' + f[2],
        flags.join(' · ') || 'Matched',
        flags.length > 0,
      )
  } catch (err) {
    $('summary').textContent = err.message
  }
  $('save').disabled = $('export').disabled = !batch.length
}
$('run').onclick = run
$('data').oninput = run
$('add').onclick = () => {
  const row = ids.map((id) => $(id).value.trim()).join(',')
  try {
    review(row)
    $('data').value = [$('data').value.trim(), row].filter(Boolean).join('\n')
    run()
    $('message').textContent = 'Added to review queue.'
  } catch {
    $('message').textContent =
      'Complete the four fields. Use decimals without commas.'
  }
}
$('clear').onclick = () => {
  $('data').value = ''
  run()
  $('summary').textContent = 'Waiting for invoices.'
}
$('save').onclick = () => {
  const next = history.concat(
    batch.filter((r) => !r.flags.includes('Duplicate')).map((r) => r.fields),
  )
  if (
    !confirm(
      'Save ' +
        (next.length - history.length) +
        ' nonduplicate rows, including reviewed exceptions, to browser history?',
    )
  )
    return
  try {
    localStorage.setItem(key, JSON.stringify(next))
    history = next
    showHistory()
    $('clear').click()
  } catch {
    $('summary').textContent = 'Storage full. Export the batch as CSV.'
  }
}
$('reset').onclick = () => {
  if (confirm('Delete all saved invoice history in this browser?')) {
    localStorage.removeItem(key)
    history = []
    showHistory()
    run()
  }
}
$('export').onclick = () => {
  const a = document.createElement('a')
  a.download = 'invoice-review.csv'
  a.href = URL.createObjectURL(
    new Blob(['\uFEFF', csv(batch)], { type: 'text/csv;charset=utf-8' }),
  )
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
showHistory()
run()
