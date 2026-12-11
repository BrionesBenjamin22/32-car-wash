import { readFile } from 'node:fs/promises'
import { runCf } from './cloudflare-cli.mjs'

// Invoke cf with an argument array: raw JSON is never passed through a shell.
// Run with pnpm --use-node-version=22.23.0 --package=cf@1.1.0 dlx node scripts/configure-pages.mjs.
const flags = process.argv.slice(2)
if (flags.some(flag => flag !== '--apply') || flags.length > 1) throw new Error('Usar sin argumentos para previsualizar, o --apply para crear el proyecto Git.')
const specification = JSON.parse(await readFile(new URL('../frontend/cloudflare-pages.json', import.meta.url), 'utf8'))
const args = ['pages', 'create', '--body', JSON.stringify(specification)]
if (!flags.includes('--apply')) args.push('--dry-run')
await runCf(args)
