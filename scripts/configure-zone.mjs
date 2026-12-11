import { readFile } from 'node:fs/promises'
import { runCf } from './cloudflare-cli.mjs'

const flags = process.argv.slice(2)
if (flags.some(flag => flag !== '--apply') || flags.length > 1) throw new Error('Usar sin argumentos para previsualizar, o --apply para configurar la zona nueva.')
const specification = JSON.parse(await readFile(new URL('../frontend/cloudflare-zone.json', import.meta.url), 'utf8'))
const zone = ['--zone', specification.zone_id]
const requests = specification.records.map(body => ({ args: ['dns', 'records', 'create', ...zone], body }))
requests.push({ args: ['zones', 'settings', 'edit', 'always_use_https', ...zone], body: { value: 'on' } })
requests.push({ args: ['rulesets', 'create', ...zone], body: specification.redirect })
for (const { args, body } of requests) {
  await runCf([...args, '--body', JSON.stringify(body), ...(!flags.includes('--apply') ? ['--dry-run'] : [])])
}
