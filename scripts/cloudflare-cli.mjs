import { readFile } from 'node:fs/promises'
import { resolve, delimiter } from 'node:path'
import { spawnSync } from 'node:child_process'

// Locate the pinned cf package exposed by pnpm dlx. Never read authentication files.
export async function runCf(args) {
  let entry
  for (const directory of (process.env.PATH || process.env.Path || '').split(delimiter)) {
    const packageDirectory = resolve(directory, '../cf')
    try {
      const metadata = JSON.parse(await readFile(resolve(packageDirectory, 'package.json'), 'utf8'))
      if (metadata.name !== 'cf' || metadata.version !== '1.1.0') continue
      entry = resolve(packageDirectory, typeof metadata.bin === 'string' ? metadata.bin : metadata.bin.cf)
      break
    } catch (error) { if (error.code !== 'ENOENT' && error.code !== 'ENOTDIR') throw error }
  }
  if (!entry) throw new Error('Ejecutar mediante pnpm --use-node-version=22.23.0 --package=cf@1.1.0 dlx node <script>.')
  // Argument arrays preserve JSON on Windows without shell interpolation.
  const result = spawnSync(process.execPath, [entry, ...args], { stdio: 'inherit', windowsHide: true })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(`cf finalizó con código ${result.status}`)
}
