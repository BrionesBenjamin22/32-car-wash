import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const playwright = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright')
const { chromium } = playwright
const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:4173'
const preview = process.env.TEST_PREVIEW_URL || base
const artifacts = 'tests/artifacts'
await mkdir(artifacts, { recursive: true })

const expectedProducts = [
  ['Combo exterior', '$39.990,00', '/productos/combo-completo-32-car-wash-con-envio-gratis-1bglk/'],
  ['Shampoo para Autos 500 ml', '$8.990,00', '/productos/shampoo-para-autos-32-car-wash-500-ml-1i2wa/'],
  ['Aplicador para gel Laffite', '$2.390,00', '/productos/pad-aplicador-para-gel-revividor-1jwey/'],
  ['Guante manopla Laffite', '$6.390,00', '/productos/manopla-de-lavado-laffitte-chenille-ycl48/'],
  ['Microfibra 60x40 Laffite', '$5.590,00', '/productos/pano-de-secado-laffitte-60-40-cm-j18ry/'],
  ['Gel Revividor de Neumáticos 500 ml + aplicador de regalo', '$14.990,00', '/productos/gel-revividor-de-neumaticos-1xoz3/'],
]

const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) })
const failures = []

try {
  for (const width of [390, 768, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, ...(width === 390 ? { hasTouch: true } : {}) })
    const apiRequests = []
    page.on('request', request => { if (request.url().includes('/api/v1/catalog')) apiRequests.push(request.url()) })
    page.on('pageerror', error => failures.push(`pageerror ${width}: ${error.message}`))
    page.on('console', message => { if (message.type() === 'error') failures.push(`console ${width}: ${message.text()}`) })
    await page.goto(base, { waitUntil: 'networkidle' })
    assert.equal(await page.locator('h1').count(), 1)
    const cards = page.locator('.product-card')
    assert.equal(await cards.count(), expectedProducts.length, 'snapshot estático incluye el catálogo público completo')
    for (let index = 0; index < expectedProducts.length; index += 1) {
      const [name, price, slug] = expectedProducts[index]
      const card = cards.nth(index)
      assert.equal(await card.locator('h3').innerText(), name)
      assert.equal((await card.locator('.price-block strong').innerText()).replace(/\s/g, ''), price)
      assert.equal(new URL(await card.locator('.product-detail').getAttribute('href')).pathname, slug)
      await card.locator('img').scrollIntoViewIfNeeded()
      await page.waitForFunction(index => {
        const image = document.querySelectorAll('.product-card img')[index]
        return image?.complete && image.naturalWidth > 0
      }, index)
    }
    assert.deepEqual(apiRequests, [], 'la landing no invoca el endpoint Tiendanube en runtime')

    const viewport = page.locator('.catalog-viewport')
    const visibleCards = await viewport.locator('.product-card').evaluateAll(cardsInCarousel => {
      const bounds = cardsInCarousel.map(card => card.getBoundingClientRect())
      const viewportBounds = cardsInCarousel[0].parentElement?.parentElement?.getBoundingClientRect()
      return viewportBounds ? bounds.filter(card => card.left >= viewportBounds.left - 1 && card.right <= viewportBounds.right + 1).length : 0
    })
    assert.equal(visibleCards, width < 600 ? 1 : width <= 900 ? 2 : 3, `columnas visibles en ${width}px`)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `desborde horizontal en ${width}px`)
    assert.equal(await page.getByRole('button', { name: 'Combos' }).count(), 1, 'filtro Combos siempre visible')
    await page.getByRole('button', { name: 'Combos' }).click()
    assert.equal(await cards.count(), 1)
    assert.equal(await cards.first().locator('h3').innerText(), 'Combo exterior')
    await page.getByRole('button', { name: 'Todos' }).click()
    assert.equal(await cards.count(), 6)

    await viewport.focus()
    await page.keyboard.press('End')
    await page.waitForFunction(() => document.querySelector('.catalog-viewport')?.scrollLeft > 0)
    await page.keyboard.press('Home')
    await page.waitForFunction(() => document.querySelector('.catalog-viewport')?.scrollLeft === 0)

    const pair = page.locator('.comparison-pair')
    assert.equal(await pair.locator('figure').count(), 2)
    assert.deepEqual(await pair.locator('figcaption').allInnerTexts(), ['ANTES', 'DESPUÉS'])
    assert.equal(await page.locator('.comparison input, input[type="range"]').count(), 0, 'no hay control deslizante')
    await pair.scrollIntoViewIfNeeded()
    await page.waitForFunction(() => [...document.querySelectorAll('.comparison-photo img')].every(image => image.complete && image.naturalWidth === 1080))
    assert.equal(await pair.locator('img').evaluateAll(images => images.length === 2 && images.every(image => image.naturalWidth === 1080)), true)
    const columns = await pair.evaluate(node => getComputedStyle(node).gridTemplateColumns.split(' ').length)
    assert.equal(columns, width < 600 ? 1 : 2, `fotos del comparador lado a lado en escritorio y apiladas en móvil (${width}px)`)

    await page.getByText('¿Cómo se aplican los productos?').click()
    assert.equal(await page.locator('#ayuda details').nth(1).getAttribute('open'), '')
    const buyLinks = page.locator('.product-detail')
    assert.equal(await buyLinks.count(), 6)
    await page.getByRole('link', { name: 'Comprar en la tienda' }).scrollIntoViewIfNeeded()
    assert.equal(await page.getByRole('link', { name: 'Comprar en la tienda' }).getAttribute('href'), 'https://tiendadefelipekaisser.mitiendanube.com/')
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, 0) })
    await page.screenshot({ path: `${artifacts}/catalog-${width}.png`, fullPage: true })
    await page.close()
  }

  const noJsPage = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })
  const noJsApiRequests = []
  noJsPage.on('request', request => { if (request.url().includes('/api/v1/catalog')) noJsApiRequests.push(request.url()) })
  await noJsPage.goto(preview, { waitUntil: 'networkidle' })
  assert.equal(await noJsPage.locator('h1').count(), 1, 'home prerenderizada disponible sin JavaScript')
  assert.equal(await noJsPage.locator('.product-card').count(), 6, 'catálogo completo prerenderizado sin JavaScript')
  assert.deepEqual(await noJsPage.locator('.comparison-pair figcaption').allInnerTexts(), ['ANTES', 'DESPUÉS'])
  assert.equal(await noJsPage.locator('.comparison input, input[type="range"]').count(), 0)
  await noJsPage.locator('.comparison-pair').scrollIntoViewIfNeeded()
  await noJsPage.waitForFunction(() => [...document.querySelectorAll('.comparison-photo img')].every(image => image.complete && image.naturalWidth === 1080))
  assert.deepEqual(noJsApiRequests, [])
  await noJsPage.screenshot({ path: `${artifacts}/catalog-nojs-390.png`, fullPage: true })
  await noJsPage.close()

  assert.deepEqual(failures, [], 'la consola y la aplicación no registran errores')
  console.log('PASS: catálogo estático completo, precios/enlaces, filtro Combos, cero llamadas API, carrusel teclado, comparador editorial lado a lado, FAQ, CTA y prerender sin JS en 390/768/1440 px; sin errores de consola')
} finally {
  await browser.close()
}
