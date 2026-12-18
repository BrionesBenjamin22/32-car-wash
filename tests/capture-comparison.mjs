import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { startPagesServer } from './helpers/pages-server.mjs'

const output = 'output/playwright/comparison'
const versions = [
  ['before-897d2ed', process.env.BASELINE_DIST || 'output/playwright/baseline-dist-897d2ed'],
  ['after', 'dist'],
]
const sizes = [[360, 800], [390, 844], [768, 1024], [1440, 900]]
const servers = []
const captures = []
// Keep fixed controls from obscuring isolated sections in the comparison.
const screenshotOptions = {
  animations: 'disabled',
  style: 'header.header, .cookie-manage, .skip-link { visibility: hidden !important; }',
}
let browser

async function ready(page, url) {
  const response = await page.goto(url, { waitUntil: 'load' })
  assert.ok(response?.ok(), url)
  assert.match(await page.title(), /32 CarWash/)
  await page.locator('h1').waitFor({ state: 'visible' })
  const banner = page.locator('.cookie-banner')
  if (await banner.isVisible()) {
    await page.getByRole('button', { name: 'Rechazar opcionales', exact: true }).click()
    await banner.waitFor({ state: 'hidden' })
  }
  await page.evaluate(async () => {
    document.activeElement?.blur()
    await document.fonts.ready
    for (const image of document.images) image.loading = 'eager'
    await Promise.all([...document.images].filter(image => image.getBoundingClientRect().width > 0).map(image => image.decode()))
  })
}

try {
  await mkdir(output, { recursive: true })
  browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) })
  for (const [version, directory] of versions) {
    const { server, url } = await startPagesServer({ directory })
    servers.push(server)
    for (const [width, height] of sizes) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', hasTouch: width <= 768 })
      try {
        await ready(page, url)
        const cards = page.locator('.product-card')
        assert.equal(await cards.count(), 6)
        const paths = await cards.locator('.product-image').evaluateAll(links => links.map(link => link.getAttribute('href')))
        for (const [name, selector] of [['portada', '#inicio'], ['tarjetas', '.product-grid'], ['combo', '#combo'], ['pie', 'footer']]) {
          const path = `${output}/${width}-${name}-${version}.png`
          await page.locator(selector).screenshot({ ...screenshotOptions, path })
          captures.push(path)
        }
        for (const path of paths) {
          await ready(page, new URL(path, url).href)
          const file = `${output}/${width}-ficha-${path.split('/').at(-1)}-${version}.png`
          await page.locator('.product-page').screenshot({ ...screenshotOptions, path: file })
          captures.push(file)
        }
        console.log(`PASS: ${version} ${width}px`)
      } finally {
        await page.close()
      }
    }
  }
  await writeFile(`${output}/manifest.json`, JSON.stringify({ versions, sizes, captures }, null, 2))
  const pairs = captures.filter(path => path.endsWith('-before-897d2ed.png')).map(path => {
    const before = path.split('/').at(-1)
    const after = before.replace('-before-897d2ed', '-after')
    assert.ok(captures.includes(`${output}/${after}`))
    return `<section><h2>${before.replace('-before-897d2ed.png', '')}</h2><div><figure><figcaption>Antes (897d2ed)</figcaption><a href="${before}"><img src="${before}" loading="lazy" alt="Antes"></a></figure><figure><figcaption>Actual</figcaption><a href="${after}"><img src="${after}" loading="lazy" alt="Actual"></a></figure></div></section>`
  })
  await writeFile(`${output}/index.html`, `<!doctype html><html lang="es"><meta charset="utf-8"><title>Comparaci&#243;n visual 32 CarWash</title><style>body{font:16px system-ui;margin:24px;background:#eee}section{margin:24px auto;max-width:1400px}section div{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}figure{margin:0}img{display:block;max-width:100%;height:auto}figcaption{margin-bottom:8px}</style><h1>Comparaci&#243;n visual 32 CarWash</h1>${pairs.join('')}</html>`)
} finally {
  await browser?.close()
  await Promise.all(servers.map(server => new Promise(done => server.close(done))))
}
