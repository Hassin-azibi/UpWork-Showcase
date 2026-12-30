import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
const folders = [
  'relay-support-auditor/public',
  'invoice-reconciliation',
  'studio-receptionist',
  'visual-product-search',
  'competitor-pricing',
  'inventory-forecasting',
]
const titles = [
  'Relay support auditor',
  'Invoice reconciliation',
  'Studio receptionist',
  'Visual product search',
  'Competitor pricing',
  'Inventory forecasting',
]
const files = new Map()
for (const [index, dir] of folders.entries()) {
  for (const name of index
    ? [
        'index.html',
        'app.mjs',
        'logic.mjs',
        ...(index < 3
          ? ['metrics.html', 'metrics.css', 'metrics.mjs', 'benchmark.json']
          : []),
        ...(index >= 3 ? ['model.json', 'model.mjs'] : []),
      ]
    : [
        'index.html',
        'style.css',
        'ui.mjs',
        'core.mjs',
        'workspace.html',
        'workspace.mjs',
        'workspace.css',
        'metrics.html',
        'metrics.css',
        'metrics.mjs',
        'benchmark.json',
        'review.mjs',
      ]) {
    const path = '/' + dir + '/' + name
    files.set(path, readFileSync(new URL('.' + path, import.meta.url)))
  }
}
const menu = folders
  .map((dir, i) => '<li><a href="/' + dir + '/">' + titles[i] + '</a></li>')
  .join('')
createServer((req, res) => {
  const path = req.url.split('?')[0]
  if (path === '/') {
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    return res.end(
      '<!doctype html><title>Fieldwork</title><style>body{font:20px/2 system-ui;margin:8%;background:#f5f6fb;color:#171936}a{color:#543dc8}</style><h1>Fieldwork</h1><ol>' +
        menu +
        '</ol><script>const link=document.links[Number(location.hash.slice(1))-1];if(link)location.replace(link.href)</script>',
    )
  }
  const file = files.get(path.endsWith('/') ? path + 'index.html' : path)
  if (!file) {
    res.writeHead(404)
    return res.end()
  }
  res.setHeader(
    'Content-Type',
    path.endsWith('.json')
      ? 'application/json'
      : path.endsWith('.mjs')
        ? 'text/javascript'
        : path.endsWith('.css')
          ? 'text/css'
          : 'text/html; charset=utf-8',
  )
  res.end(file)
}).listen(3000, '127.0.0.1', () => console.log('Open http://localhost:3000'))
