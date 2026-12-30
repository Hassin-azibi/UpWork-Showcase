import { mkdir, writeFile } from 'node:fs/promises'
if (
  process.env.GITHUB_ACTIONS !== 'true' ||
  process.env.RUNNER_ENVIRONMENT !== 'github-hosted'
)
  throw Error('Use the hosted training workflow.')
await mkdir('artifacts', { recursive: true })
for (const dir of [
  'studio-receptionist',
  'competitor-pricing',
  'inventory-forecasting',
]) {
  const { fit, evaluate } = await import('./' + dir + '/model.mjs')
  const model = fit()
  const metrics = evaluate(model)
  const record = {
    model,
    metrics,
    run: process.env.GITHUB_RUN_ID,
    source: process.env.GITHUB_SHA,
  }
  await writeFile('artifacts/' + dir + '.json', JSON.stringify(record, null, 2))
  const { predictions, pairs, rows, ...summary } = metrics
  console.log(dir, summary)
}
