import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright')
const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:4173'
const artifacts = 'tests/artifacts'
await mkdir(artifacts, { recursive: true })
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) })
const failures = []

try {
  if (process.env.DEV_SMOKE === 'true') {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
    page.on('pageerror', error => failures.push(`pageerror: ${error.message}`))
    page.on('console', message => { if (message.type() === 'error') failures.push(`console: ${message.text()}`) })
    await page.goto(base, { waitUntil: 'networkidle' })
    assert.equal(await page.locator('h1').innerText(), 'El detalle\nhace la diferencia.')
    await page.getByRole('button', { name: 'Abrir menú' }).click()
    assert.equal(await page.locator('.mobile-nav').isVisible(), true)
    assert.deepEqual(failures, [], 'dev render errors or hydration warnings')
    console.log('PASS: Vite dev render and interactive navigation (no hydration errors)')
    process.exit(0)
  }

  if (process.env.SEO_ONLY === 'true') {
    const html = await readFile('dist/index.html', 'utf8')
    const robots = await readFile('dist/robots.txt', 'utf8')
    const sitemap = await readFile('dist/sitemap.xml', 'utf8').catch(() => '')
    const indexable = process.env.EXPECT_INDEXABLE === 'true'
    assert.match(html, /<h1[^>]*>El detalle<br\/>/)
    assert.match(html, /property="og:title"/)
    if (indexable) {
      assert.match(html, /rel="canonical" href="https:\/\/example\.test\/"/)
      assert.match(html, /name="robots" content="index,follow"/)
      assert.match(html, /application\/ld\+json/)
      assert.match(html, /property="og:image" content="https:\/\/example\.test\/social-card\.png"/)
      assert.match(robots, /Sitemap: https:\/\/example\.test\/sitemap\.xml/)
      assert.match(sitemap, /<loc>https:\/\/example\.test\/<\/loc>/)
    } else {
      assert.match(html, /name="robots" content="noindex,follow"/)
      assert.doesNotMatch(html, /rel="canonical"/)
      assert.doesNotMatch(html, /property="og:image"/)
      assert.doesNotMatch(robots, /Disallow: \/|Sitemap:/)
      assert.equal(sitemap.trim(), '', 'previews do not publish sitemap')
    }
    console.log(`PASS: metadatos SEO ${indexable ? 'de producción' : 'de preview'}`)
    process.exit(0)
  }

  for (const width of [360, 390, 768, 1024, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    page.on('pageerror', error => failures.push(`pageerror ${width}: ${error.message}`))
    page.on('console', message => { if (message.type() === 'error') failures.push(`console ${width}: ${message.text()}`) })
    page.on('requestfailed', request => failures.push(`requestfailed ${width}: ${request.url()} (${request.failure()?.errorText})`))
    page.on('response', response => { if (response.status() >= 400) failures.push(`HTTP ${response.status()} ${width}: ${response.url()}`) })

    await page.goto(base, { waitUntil: 'networkidle' })
    assert.equal(await page.locator('html').getAttribute('lang'), 'es-AR')
    assert.equal(await page.title(), '32 CarWash | Productos de cuidado y detailing automotor')
    assert.equal(await page.locator('h1').count(), 1)
    assert.equal(await page.locator('main').count(), 1)
    assert.equal(await page.locator('.hero-bottle img').count(), 2)
    assert.equal(await page.locator('.hero-bottle img').evaluateAll(images => images.every(image => image.complete && image.naturalWidth > 0)), true, 'hero product images load')
    const announcement = page.locator('.shipping-marquee')
    assert.equal(await announcement.locator('.sr-only').innerText(), 'Envío gratis')
    assert.equal(await announcement.isVisible(), true, `shipping announcement is visible at ${width}px`)
    assert.equal(await announcement.evaluate(node => Math.round(node.getBoundingClientRect().height)), 34, 'announcement reserves stable height')
    assert.equal(await announcement.locator('button').count(), 0, 'announcement has no pause button')
    const brandImage = page.locator('.brand-media img')
    await brandImage.scrollIntoViewIfNeeded()
    await brandImage.evaluate(image => image.decode())
    assert.equal(await brandImage.evaluate(image => image.naturalWidth > 0), true, 'responsive Nosotros image loads')
    assert.equal(await brandImage.evaluate(image => new URL(image.currentSrc).pathname.endsWith(innerWidth <= 700 ? 'nosotros-wide.webp' : 'nosotros-square.webp')), true, `correct Nosotros crop at ${width}px`)
    for (const feature of await page.locator('.feature').all()) {
      await feature.scrollIntoViewIfNeeded()
      assert.equal(await feature.evaluate(node => {
        const image = node.querySelector('.feature-media img')
        const copy = node.querySelector('.feature-body')
        const media = node.querySelector('.feature-media')
        return Boolean(image && media && copy && getComputedStyle(image).objectFit === 'contain' && media.getBoundingClientRect().bottom <= copy.getBoundingClientRect().top + 1 && getComputedStyle(copy).backgroundColor !== 'rgba(0, 0, 0, 0)')
      }), true, `routine image is fully contained above its opaque copy at ${width}px`)
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `horizontal overflow at ${width}px`)
    assert.equal(await page.locator('.brand-media').evaluate(node => getComputedStyle(node).position), width <= 700 ? 'relative' : 'sticky')

    if (width <= 700) {
      const toggle = page.getByRole('button', { name: 'Abrir menú' })
      await toggle.click()
      await page.getByRole('navigation', { name: 'Navegación móvil' }).getByRole('link', { name: 'Nosotros' }).click()
      assert.equal(await page.getByRole('button', { name: 'Abrir menú' }).getAttribute('aria-expanded'), 'false')
      assert.equal(new URL(page.url()).hash, '#nosotros')
    }

    await page.getByRole('button', { name: 'Protección' }).click()
    assert.equal(await page.locator('.product-card').count(), 1)
    await page.getByRole('button', { name: 'Ver detalles de Gel revividor de neumáticos' }).click()
    assert.equal(await page.locator('dialog').evaluate(dialog => dialog.open), true)
    assert.equal(await page.getByRole('heading', { name: 'Gel revividor de neumáticos', level: 2 }).count(), 1)
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('dialog').evaluate(dialog => dialog.open), false)
    assert.equal(await page.getByRole('button', { name: 'Ver detalles de Gel revividor de neumáticos' }).evaluate(button => document.activeElement === button), true, 'dialog restores focus to trigger')

    await page.getByRole('button', { name: 'Todos' }).click()
    assert.equal(await page.locator('.product-card').count(), 5)
    await page.getByText('¿Realizan envíos?').click()
    assert.equal(await page.locator('#ayuda details').nth(2).getAttribute('open'), '')
    assert.match(await page.locator('#ayuda details').nth(2).innerText(), /Envíos a todo el país/)
    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = 'auto'
      document.querySelectorAll('[data-reveal]').forEach(node => node.classList.add('is-visible'))
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
      window.scrollTo(0, 0)
    })
    await page.waitForTimeout(800)
    await page.screenshot({ path: `${artifacts}/landing-${width}.png`, fullPage: true })
    await page.close()
  }

  const reduced = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  await reduced.goto(base, { waitUntil: 'networkidle' })
  assert.equal(await reduced.locator('.feature').first().evaluate(node => getComputedStyle(node).opacity), '1')
  assert.equal(await reduced.locator('.shipping-track').evaluate(node => getComputedStyle(node).animationName), 'none', 'announcement is static with reduced motion')
  assert.equal(await reduced.locator('.shipping-track > span:visible').count(), 1, 'reduced motion shows one announcement')
  await reduced.close()

  const noJs = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })
  await noJs.goto(base, { waitUntil: 'networkidle' })
  assert.equal(await noJs.locator('h1').innerText(), 'El detalle\nhace la diferencia.')
  assert.equal(await noJs.locator('.product-card').count(), 5)
  assert.equal(await noJs.locator('#ayuda details').count(), 4)
  assert.equal(await noJs.locator('.mobile-nav a').count(), 5, 'mobile section and shop links remain available without JavaScript')
  assert.equal(await noJs.locator('.shipping-marquee .sr-only').innerText(), 'Envío gratis', 'announcement stays readable without JavaScript')
  await noJs.close()

  assert.deepEqual(failures, [], 'Console, JavaScript, resource, or HTTP failures')
  console.log('PASS: flujo completo, filtros, diálogo, foco, FAQ, menú y cinco anchos responsive; reduced motion, no-JS y recursos')
} finally {
  await browser.close()
}
