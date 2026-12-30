import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { resolve, sep } from 'node:path'
if (process.env.RUNNER_ENVIRONMENT !== 'github-hosted')
  throw Error('Use GitHub Actions')
const dir = process.argv[2]
const root = resolve(dir)
const server = createServer(async (req, res) => {
  try {
    const path = resolve(
      root,
      '.' + new URL(req.url, 'http://localhost').pathname,
    )
    if (!path.startsWith(root + sep)) throw Error()
    const data = await readFile(path)
    res.setHeader(
      'Content-Type',
      path.endsWith('.mjs')
        ? 'text/javascript'
        : path.endsWith('.css')
          ? 'text/css'
          : 'text/html; charset=utf-8',
    )
    res.end(data)
  } catch {
    res.writeHead(404)
    res.end()
  }
}).listen(4173, '127.0.0.1')
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--disable-gpu'],
})
try {
  const page = await browser.newPage()
  page.on('pageerror', (e) => console.log(e.message))
  page.on('requestfailed', (r) =>
    console.log(r.url().split('?')[0], r.failure()?.errorText),
  )
  await page.goto(
    'http://127.0.0.1:4173/' +
      (dir.endsWith('public') ? 'workspace.html' : 'index.html'),
  )
  const rows = await page.evaluate(async () =>
    (await import('./benchmark.mjs')).measure(),
  )
  if (!rows.length || rows.some((r) => !Number.isFinite(r.score)))
    throw Error('Missing outputs')
  const development = rows
    .filter((r) => r.dev)
    .map((r) => r.score)
    .sort((a, b) => a - b)
  // Use the lower quartile of development scores as a review cue.
  const cutoff = development[Math.floor((development.length - 1) * 0.25)]
  const held = rows.filter((r) => !r.dev)
  const metrics = {
    correct: held.filter((r) => r.expected === r.actual).length,
    total: held.length,
    flagged: held.filter((r) => r.score < cutoff).length,
  }
  if (held[0].fields)
    metrics.fieldHits = held.flatMap((r) => r.fields).filter(Boolean).length
  else metrics.top3 = held.filter((r) => r.top3).length
  console.log(dir, metrics)
  await mkdir('artifacts', { recursive: true })
  await writeFile(
    'artifacts/benchmark.json',
    JSON.stringify(
      {
        run: process.env.GITHUB_RUN_ID,
        source: process.env.GITHUB_SHA,
        cutoff,
        metrics,
        rows,
      },
      null,
      2,
    ),
  )
} finally {
  await browser.close()
  server.close()
}
