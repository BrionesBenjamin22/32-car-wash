import { execFileSync } from 'node:child_process'
import { readFile, readdir, lstat } from 'node:fs/promises'
import { resolve } from 'node:path'

const tracked = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8', windowsHide: true }).split('\0').filter(Boolean)
const issues = []
const signatures = [
  ['clave privada', /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ['token GitHub', /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{50,})\b/],
  ['token de proveedor', /\b(?:sk_live_[A-Za-z0-9]{20,}|AKIA[A-Z0-9]{16})\b/],
  ['credencial asignada', /(?:TIENDANUBE_ACCESS_TOKEN|CLOUDFLARE_API_TOKEN|AWS_SECRET_ACCESS_KEY)\s*[:=]\s*["']?[A-Za-z0-9_+\/-]{20,}/i],
]
async function walk(prefix) {
  const paths = []
  for (const name of await readdir(prefix)) {
    const path = `${prefix}/${name}`
    const info = await lstat(path)
    if (info.isSymbolicLink()) { issues.push({ path, rule: 'enlace simbólico en recursos públicos' }); continue }
    if (info.isDirectory()) paths.push(...await walk(path))
    else paths.push(path)
  }
  return paths
}
for (const path of tracked) {
  if (/(?:^|\/)\.env(?:\.|$)/i.test(path) && path !== '.env.example') issues.push({ path, rule: 'archivo de entorno versionado' })
}
const publicFiles = await walk('public')
let builtFiles = []
try { builtFiles = await walk('dist') } catch (error) { if (error.code !== 'ENOENT') throw error }
for (const path of builtFiles) {
  if (/(?:^|\/)(?:\.env[^/]*|node_modules|backend|api|audit|originals?)(?:\/|$)|\.(?:tsx?|map|jpe?g)$/i.test(path)) issues.push({ path, rule: 'contenido ajeno al artefacto estático' })
}
for (const path of new Set([...tracked, ...publicFiles, ...builtFiles])) {
  let body
  try { body = await readFile(resolve(path)) } catch (error) { if (error.code === 'ENOENT') continue; throw error }
  if (body.includes(0)) continue
  const text = body.toString('utf8')
  for (const [rule, signature] of signatures) if (signature.test(text)) issues.push({ path, rule })
}
// Never print matching values or read local ignored .env files.
console.log(JSON.stringify({ trackedFiles: tracked.length, publicFiles: publicFiles.length, builtFiles: builtFiles.length, issues }, null, 2))
if (issues.length) process.exitCode = 1
