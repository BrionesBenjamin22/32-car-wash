import { lstat, readdir, readFile, realpath, rmdir, unlink, mkdir, writeFile } from 'node:fs/promises'
import { resolve, relative, isAbsolute, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

export const repository = fileURLToPath(new URL('../', import.meta.url))
const excluded = /^(?:\.git|node_modules|\.pnpm-store|dist|\.tmp|output)(?:\/|$)|(?:^|\/)\.env(?:\.|$)/i
const protectedPath = /^(?:\.git|node_modules|assets|public|src|scripts|frontend|backend|output)(?:\/|$)|(?:^|\/)\.env(?:\.|$)|^tests\/(?!artifacts(?:\/|$))|^audit\/landing-redesign\.md$/i

export function inside(root, target) {
  const path = relative(root, target)
  return Boolean(path) && !isAbsolute(path) && path !== '..' && !path.startsWith('../') && !path.startsWith('..\\')
}

// Check every ancestor as well as descendants. lstat detects Windows junctions too.
export async function checkedPath(root, candidate) {
  if (typeof candidate !== 'string' || !candidate || candidate.includes('\\') || candidate.includes(':') || candidate.split('/').some(part => !part || part === '..' || part === '.' || /[.\s]$/.test(part))) {
    throw new Error('Ruta de mantenimiento inválida.')
  }
  const absolute = resolve(root, candidate)
  if (!inside(root, absolute)) throw new Error('Ruta fuera del repositorio.')
  let cursor = root
  for (const part of candidate.split('/')) {
    cursor = resolve(cursor, part)
    let info
    try { info = await lstat(cursor) } catch (error) { if (error.code === 'ENOENT') return absolute; throw error }
    if (info.isSymbolicLink() || !inside(root, await realpath(cursor))) throw new Error(`Enlace o junction rechazado: ${candidate}`)
  }
  return absolute
}

export async function tree(root, candidate) {
  if (/(?:^|\/)(?:\.git|node_modules|\.env(?:\.[^/]*)?)(?:\/|$)/i.test(candidate)) throw new Error(`Archivo protegido dentro del candidato: ${candidate}`)
  const absolute = await checkedPath(root, candidate)
  let info
  try { info = await lstat(absolute) } catch (error) { if (error.code === 'ENOENT') return []; throw error }
  if (!info.isDirectory() && !info.isFile()) throw new Error(`Tipo de archivo no permitido: ${candidate}`)
  const entries = info.isDirectory()
    ? (await Promise.all((await readdir(absolute)).map(name => tree(root, `${candidate}/${name}`)))).flat()
    : []
  return [...entries, { path: candidate, directory: info.isDirectory(), bytes: info.size }]
}

export async function prepareCleanup(root, manifest) {
  // Validate the entire manifest before removing anything.
  return Promise.all(manifest.map(async entry => {
    if (protectedPath.test(entry.path) && !(entry.path === 'backend/src' && entry.emptyOnly)) throw new Error(`Ruta protegida: ${entry.path}`)
    const entries = await tree(root, entry.path)
    if (entry.emptyOnly && entries.some(item => !item.directory)) return { ...entry, entries: [], skipped: 'Contiene archivos, incluidos ocultos' }
    return { ...entry, entries }
  }))
}

export async function applyCleanup(root, plan) {
  for (const candidate of plan) {
    for (const entry of candidate.entries) {
      const absolute = await checkedPath(root, entry.path)
      // rmdir deliberately refuses nonempty folders, including hidden files.
      if (entry.directory) await rmdir(absolute)
      else await unlink(absolute)
    }
    let parent = dirname(resolve(root, candidate.path))
    while (inside(root, parent)) {
      const path = relative(root, parent).replaceAll('\\', '/')
      if (protectedPath.test(path)) break
      await checkedPath(root, path)
      try {
        if ((await readdir(parent)).length) break
        await rmdir(parent)
      } catch (error) { if (error.code !== 'ENOENT') throw error }
      parent = dirname(parent)
    }
  }
}

async function inventory(root, prefix = '') {
  const entries = []
  for (const name of await readdir(resolve(root, prefix))) {
    const path = prefix ? `${prefix}/${name}` : name
    if (excluded.test(path)) continue
    const info = await lstat(resolve(root, path))
    if (info.isSymbolicLink()) { entries.push({ path, link: true }); continue }
    if (info.isDirectory()) entries.push(...await inventory(root, path))
    else entries.push({ path, bytes: info.size })
  }
  return entries
}

async function main() {
  const [mode, ...flags] = process.argv.slice(2)
  if (!['inspect', 'clean'].includes(mode) || flags.some(flag => !['--', '--apply'].includes(flag))) throw new Error('Usar inspect o clean [--apply].')
  const root = await realpath(repository)
  const manifest = JSON.parse(await readFile(resolve(root, 'scripts/maintenance-manifest.json'), 'utf8'))
  const plan = await prepareCleanup(root, manifest)
  if (mode === 'clean') {
    if (!flags.includes('--apply')) { console.log('Simulación. Agregar --apply para eliminar exclusivamente el manifiesto revisado.'); console.log(JSON.stringify(plan.map(({ entries, ...entry }) => ({ ...entry, files: entries.length })), null, 2)); return }
    await applyCleanup(root, plan)
    console.log('Limpieza aplicada exclusivamente al manifiesto revisado.')
    return
  }
  const files = await inventory(root)
  const texts = await Promise.all(files.filter(file => /\.(?:tsx?|m?js|css|html|json|md|svg)$/.test(file.path) && !file.link && file.path !== 'pnpm-lock.yaml').map(async file => ({ path: file.path, text: await readFile(resolve(root, file.path), 'utf8') })))
  const references = files.filter(file => file.path.startsWith('public/images/')).map(file => {
    const name = file.path.slice('public/'.length)
    const basename = file.path.split('/').at(-1)
    return { ...file, references: texts.filter(source => source.text.includes(name) || source.text.includes(basename)).map(source => source.path), reviewOnly: true }
  })
  await mkdir(resolve(root, 'output/maintenance'), { recursive: true })
  const report = { files, references, candidates: plan.map(({ entries, ...entry }) => ({ ...entry, files: entries.length, bytes: entries.filter(file => !file.directory).reduce((sum, file) => sum + file.bytes, 0) })), note: 'Las referencias dinámicas, CSS, HTML, prerender y herramientas requieren revisión humana. Una imagen sin referencia literal no se elimina.' }
  await writeFile(resolve(root, 'output/maintenance/inventory.json'), `${JSON.stringify(report, null, 2)}\n`)
  console.log(`Inventario: ${files.length} archivos. Reporte: output/maintenance/inventory.json`)
  console.log(JSON.stringify(report.candidates, null, 2))
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main()
