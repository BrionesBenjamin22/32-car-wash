import { createServer } from 'node:http'
import { readFile, lstat } from 'node:fs/promises'
import { resolve, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { inside } from '../../scripts/maintenance.mjs'

// Local contract harness for static files, _headers and top-level 404.
// Domain redirects, TLS and CDN behavior must also be verified on Pages.
export async function startPagesServer({ port = 0, directory = 'dist' } = {}) {
  const root = resolve(directory)
  const template = await readFile(resolve(root, '_headers'), 'utf8')
  const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.txt': 'text/plain', '.xml': 'application/xml', '.json': 'application/json' }
  const server = createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
      const headers = {}
      let match = false
      for (const line of template.split(/\r?\n/)) {
        if (!line.trim() || line.startsWith('#')) continue
        if (!line.startsWith(' ')) { match = line === '/*' || line === pathname; continue }
        if (match) {
          const separator = line.indexOf(':')
          headers[line.slice(0, separator).trim().toLowerCase()] = line.slice(separator + 1).trim()
        }
      }
      let path = resolve(root, pathname === '/' ? 'index.html' : `.${pathname}`)
      if (!inside(root, path) || ['/_headers', '/_redirects'].includes(pathname)) { response.writeHead(404, headers); response.end(); return }
      let status = 200
      let body
      try {
        if (!extname(path)) path += '.html'
        if (!(await lstat(path)).isFile()) throw new Error('No es archivo')
        body = await readFile(path)
      } catch {
        status = 404
        path = resolve(root, '404.html')
        body = await readFile(path)
      }
      response.writeHead(status, { ...headers, 'content-type': mime[extname(path)] || 'application/octet-stream' })
      response.end(request.method === 'HEAD' ? undefined : body)
    } catch { response.writeHead(400); response.end() }
  })
  await new Promise((done, reject) => { server.once('error', reject); server.listen(port, '127.0.0.1', done) })
  return { server, url: `http://127.0.0.1:${server.address().port}` }
}

export async function mapProductionOrigin(page, localUrl) {
  await page.route('https://32carwash.com/**', async route => {
    const requested = new URL(route.request().url())
    const response = await fetch(`${localUrl}${requested.pathname}${requested.search}`)
    await route.fulfill({
      status: response.status,
      headers: Object.fromEntries(response.headers.entries()),
      body: Buffer.from(await response.arrayBuffer()),
    })
  })
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[process.argv.indexOf('--port') + 1])
  if (!Number.isInteger(port) || port <= 0) throw new Error('Indicar --port válido.')
  const { server, url } = await startPagesServer({ port })
  console.log(`Static Pages harness: ${url}`)
  for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => server.close())
}
