import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import { startPagesServer } from './helpers/pages-server.mjs'

async function build(mode) {
  await new Promise((done, reject) => {
    const child = spawn(process.execPath, [resolve('node_modules/vite/bin/vite.js'), 'build'], { stdio: 'inherit', windowsHide: true })
    child.once('error', reject)
    child.once('exit', code => code === 0 ? done() : reject(new Error(`Vite: ${code}`)))
  })
  await new Promise((done, reject) => {
    const child = spawn(process.execPath, ['scripts/prerender.mjs'], { stdio: 'inherit', windowsHide: true, env: { ...process.env, VITE_SITE_URL: 'https://32carwash.com', VITE_PUBLICATION_ENV: mode } })
    child.once('error', reject)
    child.once('exit', code => code === 0 ? done() : reject(new Error(`Prerender: ${code}`)))
  })
}

const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) })
const report = []
const externalUrl = process.env.TEST_PUBLICATION_URL
const modes = externalUrl ? [process.env.TEST_PUBLICATION_ENV || 'production'] : ['production', 'preview']
if (modes.some(mode => !['production', 'preview'].includes(mode))) throw new Error('TEST_PUBLICATION_ENV debe ser production o preview.')
try {
  await mkdir('output/playwright', { recursive: true })
  for (const mode of modes) {
    if (!externalUrl) await build(mode)
    const { server, url } = externalUrl ? { url: externalUrl } : await startPagesServer()
    try {
      const violations = []
      const failures = []
      const page = await browser.newPage()
      const loads = []
      await page.route('https://www.googletagmanager.com/**', route => {
        loads.push(route.request().url())
        return route.fulfill({ contentType: 'application/javascript', body: '' })
      })
      await page.exposeFunction('recordCspViolation', value => violations.push(value))
      await page.addInitScript(() => document.addEventListener('securitypolicyviolation', event => window.recordCspViolation(`${event.violatedDirective}: ${event.blockedURI}`)))
      page.on('pageerror', error => failures.push(error.message))
      page.on('console', message => { if (message.type() === 'error') failures.push(message.text()) })
      const response = await page.goto(url, { waitUntil: 'networkidle' })
      assert.deepEqual(loads, [], 'GTM no carga antes de una decisión de consentimiento')
      assert.equal(await page.evaluate(() => window.dataLayer?.filter(item => item.event === 'gtm.js').length ?? 0), loads.length)
      const headers = response.headers()
      assert.equal(headers['x-content-type-options'], 'nosniff')
      assert.equal(headers['x-frame-options'], 'DENY')
      assert.equal(headers['referrer-policy'], 'strict-origin-when-cross-origin')
      assert.match(headers['permissions-policy'], /camera=\(\), microphone=\(\), geolocation=\(\)/)
      assert.match(headers['content-security-policy'], /form-action 'none'/)
      assert.equal(headers['x-robots-tag'], mode === 'preview' ? 'noindex, follow' : undefined)
      assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'), mode === 'production' ? 'index,follow' : 'noindex,follow')
      assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), 'https://32carwash.com/')
      const cards = await page.locator('.product-image').evaluateAll(nodes => nodes.map(node => node.getAttribute('href')))
      assert.equal(new Set(cards).size, 6)
      const detailPage = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 360, height: 800 } })
      await detailPage.route('https://www.googletagmanager.com/**', route => route.fulfill({ body: '' }))
      for (const path of cards) {
        const result = await detailPage.goto(new URL(path, url).href)
        assert.equal(result.status(), 200)
        assert.equal(await detailPage.locator('script[data-consent-gtm="GTM-TJ3RJGRT"]').count(), 0)
        assert.equal(await detailPage.locator('noscript iframe').count(), 0)
        const canonical = 'https://32carwash.com' + path
        assert.equal(await detailPage.locator('link[rel="canonical"]').getAttribute('href'), canonical)
        assert.equal(await detailPage.locator('meta[property="og:url"]').getAttribute('content'), canonical)
        assert.equal(await detailPage.locator('meta[name="robots"]').getAttribute('content'), mode === 'production' ? 'index,follow' : 'noindex,follow')
        const heading = await detailPage.locator('h1').innerText()
        assert.equal(await detailPage.title(), heading + ' | 32 CarWash')
        assert.equal(await detailPage.locator('li a').count(), 2)
        const purchase = new URL(await detailPage.locator('.btn').getAttribute('href'))
        assert.equal(purchase.searchParams.get('utm_campaign'), 'ficha')
        assert.match(purchase.href, /^https:\/\/tiendadefelipekaisser\.mitiendanube\.com\/productos\//)
        assert.ok(await detailPage.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.images[0].naturalWidth > 0))
        const schema = detailPage.locator('script[type="application/ld+json"]')
        if (mode === 'production') {
          const data = JSON.parse(await schema.textContent())
          const product = data.find(item => item['@type'] === 'Product')
          const breadcrumb = data.find(item => item['@type'] === 'BreadcrumbList')
          assert.equal(product.url, canonical)
          assert.equal(product.name, heading)
          assert.equal(breadcrumb['@type'], 'BreadcrumbList')
        } else assert.equal(await schema.count(), 0)
      }
      await detailPage.close()
      const interactiveDetail = await browser.newPage()
      const detailLoads = []
      const detailErrors = []
      await interactiveDetail.route('https://www.googletagmanager.com/**', route => { detailLoads.push(route.request().url()); return route.fulfill({ body: '' }) })
      interactiveDetail.on('pageerror', error => detailErrors.push(error.message))
      interactiveDetail.on('console', message => { if (message.type() === 'error') detailErrors.push(message.text()) })
      await interactiveDetail.goto(new URL(cards[0], url).href, { waitUntil: 'networkidle' })
      assert.equal(await interactiveDetail.locator('script[type="module"]').count(), 1, 'la ficha hidrata controles de consentimiento')
      assert.equal(await interactiveDetail.getByRole('heading', { name: 'Política de privacidad' }).count(), 0)
      assert.equal(await interactiveDetail.locator('.cookie-banner').count(), 1)
      await interactiveDetail.getByRole('button', { name: 'Rechazar opcionales', exact: true }).click()
      await interactiveDetail.getByRole('button', { name: 'Configurar cookies', exact: true }).last().click()
      assert.equal(await interactiveDetail.getByRole('dialog').count(), 1)
      assert.deepEqual(detailLoads, [], 'la ficha no carga GTM al rechazar')
      assert.deepEqual(detailErrors, [], 'la ficha hidrata sin errores')
      await interactiveDetail.close()
      const ld = page.locator('script[type="application/ld+json"]')
      assert.equal(await ld.count(), mode === 'production' ? 1 : 0)
      if (mode === 'production') {
        assert.equal(JSON.parse(await ld.textContent())[0].url, 'https://32carwash.com/')
        assert.match(headers['content-security-policy'], /'sha256-/)
        const sitemap = await fetch(`${url}/sitemap.xml`)
        assert.equal(sitemap.status, 200)
        const xml = await sitemap.text()
        for (const path of ['/', '/privacidad', ...cards]) assert.ok(xml.includes('<loc>https://32carwash.com' + path + '</loc>'))
      } else assert.equal((await fetch(`${url}/sitemap.xml`)).status, 404)
      const robots = await (await fetch(`${url}/robots.txt`)).text()
      assert.equal(robots.includes('Sitemap: https://32carwash.com/sitemap.xml'), mode === 'production')
      for (const route of ['/ruta-inexistente', '/api/v1/catalog']) {
        const missing = await fetch(`${url}${route}`)
        assert.equal(missing.status, 404)
        assert.match(await missing.text(), /No encontramos esta página/)
        assert.match(missing.headers.get('content-security-policy'), /object-src 'none'/)
      }
      await page.getByRole('button', { name: 'Accesorios', exact: true }).click()
      assert.equal(await page.locator('.product-card').count(), 3, 'JavaScript funciona bajo CSP')
      await page.getByRole('button', { name: 'Todos', exact: true }).click()
      await page.evaluate(async () => { for (const image of document.images) image.loading = 'eager'; await Promise.all([...document.images].map(image => image.decode())) })
      await page.getByRole('slider').fill('75')
      assert.equal(await page.getByRole('slider').inputValue(), '75')
      for (const width of [390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 })
        assert.equal(await page.locator('h1').count(), 1)
        assert.equal(await page.locator('.product-card').count(), 6)
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `sin overflow ${width}`)
        await page.screenshot({ path: `output/playwright/publication-${externalUrl ? 'remote' : 'local'}-${mode}-${width}.png` })
      }
      assert.deepEqual(violations, [], 'sin infracciones CSP')
      assert.deepEqual(failures, [], 'sin errores del navegador')
      await page.close()
      const noJs = await browser.newPage({ javaScriptEnabled: false })
      await noJs.route('https://www.googletagmanager.com/**', route => route.fulfill({ body: '' }))
      await noJs.goto(url, { waitUntil: 'networkidle' })
      assert.equal(await noJs.locator('.product-card').count(), 6)
      assert.equal(await noJs.locator('h1').count(), 1)
      await noJs.close()
      report.push({ mode, csp: true, seo: true, notFound: true })
      console.log(`PASS: ${mode}, cabeceras, CSP, SEO, imágenes y 404`)
    } finally { if (server) await new Promise(done => server.close(done)) }
  }
  await mkdir('output/playwright', { recursive: true })
  await writeFile(`output/playwright/publication${externalUrl ? '-remote' : ''}.json`, `${JSON.stringify(report, null, 2)}\n`)
  if (!externalUrl) assert.ok(!(await readFile('dist/_headers', 'utf8')).includes('__JSON_LD_HASHES__'))
} finally { await browser.close() }
