import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { gzipSync } from 'node:zlib'
import { resolve, extname, sep } from 'node:path'
import { chromium } from 'playwright'

// Vite preview does not compress text; this local static server models production gzip explicitly.
const dist = resolve('dist')
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' }
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
    const file = resolve(dist, pathname === '/' ? 'index.html' : `.${pathname}`)
    if (!file.startsWith(`${dist}${sep}`)) { response.writeHead(403); response.end(); return }
    const type = mime[extname(file)] || 'application/octet-stream'
    let body = await readFile(file)
    const compressed = type.startsWith('text/') && request.headers['accept-encoding']?.includes('gzip')
    if (compressed) body = gzipSync(body)
    response.writeHead(200, { 'Content-Type': type, 'Content-Length': body.length, Vary: 'Accept-Encoding', ...(compressed ? { 'Content-Encoding': 'gzip' } : {}) })
    response.end(request.method === 'HEAD' ? undefined : body)
  } catch { response.writeHead(404); response.end() }
})
await new Promise((done, reject) => { server.once('error', reject); server.listen(4185, '127.0.0.1', done) })
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) })
const runs = []
try {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700 })
    const session = await page.context().newCDPSession(page)
    await session.send('Network.enable')
    await session.send('Network.setCacheDisabled', { cacheDisabled: true })
    await session.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1_600_000 / 8, uploadThroughput: 750_000 / 8 })
    await session.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    await page.addInitScript(() => {
      window.__audit = { lcp: null, cls: 0, interactions: {}, shifts: [], events: [] }
      let sessionStart = 0
      let sessionLast = 0
      let sessionScore = 0
      new PerformanceObserver(list => {
        const entry = list.getEntries().at(-1)
        window.__audit.lcp = entry?.startTime
        window.__audit.lcpElement = entry?.element?.className || entry?.element?.tagName
      }).observe({ type: 'largest-contentful-paint', buffered: true })
      new PerformanceObserver(list => {
        for (const entry of list.getEntries()) {
          if (entry.hadRecentInput) continue
          if (entry.startTime - sessionLast > 1000 || entry.startTime - sessionStart > 5000) {
            sessionStart = entry.startTime
            sessionScore = 0
          }
          sessionLast = entry.startTime
          sessionScore += entry.value
          window.__audit.cls = Math.max(window.__audit.cls, sessionScore)
          window.__audit.shifts.push({ value: entry.value, at: entry.startTime, nodes: entry.sources?.map(source => source.node?.className || source.node?.nodeName) })
        }
      }).observe({ type: 'layout-shift', buffered: true })
      new PerformanceObserver(list => {
        for (const entry of list.getEntries()) if (entry.interactionId) {
          window.__audit.interactions[entry.interactionId] = Math.max(window.__audit.interactions[entry.interactionId] || 0, entry.duration)
          window.__audit.events.push({ name: entry.name, duration: entry.duration, processingMs: entry.processingEnd - entry.processingStart, target: entry.target?.textContent?.slice(0, 40) || entry.target?.className })
        }
      }).observe({ type: 'event', buffered: true, durationThreshold: 16 })
    })
    await page.goto('http://127.0.0.1:4185', { waitUntil: 'networkidle' })
    await page.evaluate(async () => { await document.fonts.ready; await new Promise(done => setTimeout(done, 1200)) })
    const initial = await page.evaluate(() => ({ lcp: window.__audit.lcp, lcpElement: window.__audit.lcpElement, cls: window.__audit.cls, shifts: window.__audit.shifts, resources: performance.getEntriesByType('resource').filter(entry => /woff2|hero-detailing|\.js|\.css/.test(entry.name)).map(entry => ({ name: entry.name.split('/').at(-1), start: entry.startTime, end: entry.responseEnd, size: entry.transferSize })) }))
    for (const category of ['Combos', 'Accesorios', 'Todos']) await page.getByRole('button', { name: category, exact: true }).click()
    if (width < 700) {
      await page.locator('.menu').click()
      await page.keyboard.press('Escape')
    }
    await page.getByRole('slider').fill('65')
    await page.evaluate(() => new Promise(done => setTimeout(done, 250)))
    const interactions = await page.evaluate(() => Object.values(window.__audit.interactions))
    const accessibility = await page.evaluate(() => ({
      h1Count: document.querySelectorAll('h1').length,
      missingImageAlt: [...document.images].filter(image => !image.hasAttribute('alt')).length,
      missingImageDimensions: [...document.images].filter(image => !image.hasAttribute('width') || !image.hasAttribute('height')).length,
      unnamedButtons: [...document.querySelectorAll('button')].filter(button => !button.textContent.trim() && !button.getAttribute('aria-label')).length,
      horizontalOverflow: document.documentElement.scrollWidth > innerWidth,
    }))
    runs.push({ width, height, initial, sampledInteractionMaxMs: interactions.length ? Math.max(...interactions) : null, events: await page.evaluate(() => window.__audit.events), accessibility })
    console.log(JSON.stringify(runs.at(-1)))
    await page.close()
  }
  await mkdir('output/playwright', { recursive: true })
  await writeFile('output/playwright/lab-audit.json', `${JSON.stringify({ conditions: 'Chromium local, texto servido con gzip, cache desactivada, 4x CPU, 1.6 Mbps bajada, 750 Kbps subida, latencia 150 ms. Una ejecución por viewport. No es Lighthouse ni medición de campo. Interacciones de muestra, no INP de campo.', runs }, null, 2)}\n`)
} finally {
  await browser.close()
  await new Promise(done => server.close(done))
}
