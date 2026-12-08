import assert from 'node:assert/strict'
import { mkdir, access, readdir } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { homedir } from 'node:os'
import { fileURLToPath, pathToFileURL } from 'node:url'

const globalPlaywright = resolve(homedir(), 'AppData/Roaming/npm/node_modules/@playwright/cli/node_modules/playwright/index.mjs')
let playwright
if (process.env.PLAYWRIGHT_MODULE) playwright = await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href)
else {
  try { playwright = await import('playwright') } catch { playwright = await import(pathToFileURL(globalPlaywright).href) }
}
const { chromium } = playwright
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const viteCli = resolve(root, 'node_modules/vite/bin/vite.js')
const servers = []
async function startServer(args, url) {
  await access(viteCli)
  const server = spawn(process.execPath, [viteCli, ...args], { cwd: root, stdio: 'ignore', windowsHide: true })
  servers.push(server)
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try {
      const response = await fetch(url)
      if (response.ok) return
    } catch {}
    if (server.exitCode !== null) throw new Error(`Vite finalizó antes de iniciar en ${url}`)
    await new Promise(resolveWait => setTimeout(resolveWait, 250))
  }
  throw new Error(`Vite no respondió en ${url}`)
}

const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:5173'
const preview = process.env.TEST_PREVIEW_URL || 'http://127.0.0.1:4173'
if (!process.env.TEST_BASE_URL) await startServer(['--host', '127.0.0.1', '--port', '5173', '--strictPort'], base)
if (!process.env.TEST_PREVIEW_URL) await startServer(['preview', '--host', '127.0.0.1', '--port', '4173', '--strictPort'], preview)
const artifacts = 'tests/artifacts'
await mkdir(artifacts, { recursive: true })

async function chromiumPath() {
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH
  try {
    const defaultPath = chromium.executablePath()
    await access(defaultPath)
    return defaultPath
  } catch {}
  const cache = resolve(homedir(), 'AppData/Local/ms-playwright')
  try {
    const versions = (await readdir(cache)).filter(name => name.startsWith('chromium-')).sort((a, b) => Number(b.slice(9)) - Number(a.slice(9)))
    for (const version of versions) {
      for (const executable of ['chrome-win64/chrome.exe', 'chrome-win/chrome.exe']) {
        const candidate = resolve(cache, version, executable)
        try { await access(candidate); return candidate } catch {}
      }
    }
  } catch {}
  return undefined
}

const expectedProducts = [
  ['Combo exterior', '$39.990,00', '/productos/combo-completo-32-car-wash-con-envio-gratis-1bglk/'],
  ['Shampoo para Autos 500 ml', '$8.990,00', '/productos/shampoo-para-autos-32-car-wash-500-ml-1i2wa/'],
  ['Aplicador para gel Laffite', '$2.390,00', '/productos/pad-aplicador-para-gel-revividor-1jwey/'],
  ['Guante manopla Laffite', '$6.390,00', '/productos/manopla-de-lavado-laffitte-chenille-ycl48/'],
  ['Microfibra 60x40 Laffite', '$5.590,00', '/productos/pano-de-secado-laffitte-60-40-cm-j18ry/'],
  ['Gel Revividor de Neumáticos 500 ml + aplicador de regalo', '$14.990,00', '/productos/gel-revividor-de-neumaticos-1xoz3/'],
]

let browser
const failures = []

try {
  const executablePath = await chromiumPath()
  browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) })
  for (const width of [390, 768, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, ...(width === 390 ? { hasTouch: true } : {}) })
    const apiRequests = []
    page.on('request', request => { if (request.url().includes('/api/v1/catalog')) apiRequests.push(request.url()) })
    page.on('pageerror', error => failures.push(`pageerror ${width}: ${error.message}`))
    page.on('console', message => { if (message.type() === 'error') failures.push(`console ${width}: ${message.text()}`) })
    await page.goto(base, { waitUntil: 'networkidle' })
    await page.screenshot({ path: `${artifacts}/landing-${width}.png` })
    assert.equal(await page.locator('h1').count(), 1)
    assert.equal(await page.getByRole('link', { name: 'Conocé los productos' }).getAttribute('href'), '#productos', 'CTA del hero lleva al catálogo')
    assert.equal(await page.locator('.hero').evaluate(node => getComputedStyle(node).display), width <= 700 ? 'flex' : 'grid', `composición del hero en ${width}px`)
    assert.equal(await page.locator('.shipping-marquee').innerText(), 'Envío gratis en Combo exterior. Consultá condiciones en la tienda.')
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

    if (width === 390) {
      assert.equal(await page.getByRole('button', { name: 'Apertura menú' }).count(), 1, 'botón con nombre de apertura accesible')
      const menu = page.locator('.menu')
      assert.equal(await menu.isVisible(), true, 'control de navegación móvil visible')
      assert.equal(await menu.evaluate(node => getComputedStyle(node).backgroundColor), 'rgb(253, 139, 3)', 'menú móvil naranja')
      await menu.focus()
      assert.equal(await menu.evaluate(node => getComputedStyle(node).outlineStyle), 'solid', 'foco visible en menú móvil')
      await menu.click()
      assert.equal(await menu.getAttribute('aria-expanded'), 'true')
      assert.equal(await page.locator('#mobileNav').isVisible(), true)
      await page.locator('#mobileNav').getByRole('link', { name: 'Productos' }).click()
      assert.equal(await page.locator('.menu').getAttribute('aria-expanded'), 'false', 'menú se cierra al navegar por ancla')
      await page.evaluate(() => window.scrollTo(0, 0))
    }
    assert.equal(await page.getByRole('button', { name: 'Combos' }).count(), 1, 'filtro Combos siempre visible')
    await page.getByRole('button', { name: 'Combos' }).click()
    assert.equal(await cards.count(), 1)
    assert.equal(await cards.first().locator('h3').innerText(), 'Combo exterior')
    await page.locator('.carousel-controls').waitFor({ state: 'hidden' })
    assert.equal(await page.getByRole('status').innerText(), '1 producto')

    for (const [action, category, productIndex] of [
      ['Ver productos de lavado', 'Lavado', 1],
      ['Ver productos para neumáticos', 'Neumáticos', 5],
    ]) {
      const shortcut = page.getByRole('link', { name: action })
      assert.equal(await shortcut.getAttribute('href'), '#productos')
      await shortcut.click()
      assert.equal(new URL(page.url()).hash, '#productos')
      assert.equal(await page.getByRole('button', { name: category }).getAttribute('aria-pressed'), 'true')
      assert.equal(await cards.count(), 1)
      assert.equal(await cards.first().locator('h3').innerText(), expectedProducts[productIndex][0])
    }

    await page.getByRole('button', { name: 'Accesorios' }).click()
    await page.locator('.carousel-controls').waitFor({ state: width > 900 ? 'hidden' : 'visible' })
    await page.getByRole('button', { name: 'Todos' }).click()
    assert.equal(await cards.count(), 6)
    await page.locator('.carousel-controls').waitFor({ state: 'visible' })
    const previous = page.getByRole('button', { name: 'Anterior' })
    const next = page.getByRole('button', { name: 'Siguiente' })
    await page.waitForFunction(() => document.querySelector('.carousel-control')?.disabled)
    assert.equal(await previous.isDisabled(), true)
    await next.click()
    await page.waitForFunction(() => document.querySelector('.catalog-viewport')?.scrollLeft > 0)

    await viewport.focus()
    await page.keyboard.press('End')
    await page.waitForFunction(() => document.querySelector('.carousel-control:last-child')?.disabled)
    assert.equal(await next.isDisabled(), true)
    await page.keyboard.press('Home')
    await page.waitForFunction(() => document.querySelector('.catalog-viewport')?.scrollLeft === 0)

    const pair = page.locator('.comparison-pair')
    assert.equal(await pair.locator('figure').count(), 2)
    assert.deepEqual(await pair.locator('figcaption').allInnerTexts(), ['Antes', 'Después'])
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
    const benefits = page.locator('.benefit-list article')
    assert.equal(await benefits.count(), 3)
    const benefitTops = await benefits.evaluateAll(items => items.map(item => item.getBoundingClientRect().top))
    assert.ok(benefitTops[0] < benefitTops[1] && benefitTops[1] < benefitTops[2], 'beneficios apilados')
    const footer = page.getByRole('contentinfo')
    assert.equal(await footer.getByRole('link', { name: 'Instagram' }).getAttribute('href'), 'https://www.instagram.com/32carwash/')
    for (const name of ['TikTok', 'Facebook']) {
      assert.equal(await footer.getByRole('link', { name }).count(), 0)
      assert.equal(await footer.getByRole('listitem').filter({ hasText: name }).locator('svg').count(), 1)
    }
    await page.locator('.product-detail').first().evaluate(node => {
      if (node.getAttribute('target') !== '_blank' || !node.getAttribute('href')?.startsWith('https://tiendadefelipekaisser.mitiendanube.com/productos/')) throw new Error('El CTA del catálogo debe enlazar a una ficha HTTPS de Tiendanube')
    })
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, 0) })
    await page.screenshot({ path: `${artifacts}/landing-full-${width}.png`, fullPage: true })
    await page.close()
  }

  const noJsPage = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })
  const noJsApiRequests = []
  noJsPage.on('request', request => { if (request.url().includes('/api/v1/catalog')) noJsApiRequests.push(request.url()) })
  await noJsPage.goto(preview, { waitUntil: 'networkidle' })
  assert.equal(await noJsPage.locator('h1').count(), 1, 'home prerenderizada disponible sin JavaScript')
  assert.equal(await noJsPage.locator('.product-card').count(), 6, 'catálogo completo prerenderizado sin JavaScript')
  assert.deepEqual(await noJsPage.locator('.comparison-pair figcaption').allInnerTexts(), ['Antes', 'Después'])
  assert.equal(await noJsPage.locator('.comparison input, input[type="range"]').count(), 0)
  await noJsPage.locator('.comparison-pair').scrollIntoViewIfNeeded()
  await noJsPage.waitForFunction(() => [...document.querySelectorAll('.comparison-photo img')].every(image => image.complete && image.naturalWidth === 1080))
  assert.deepEqual(noJsApiRequests, [])
  await noJsPage.screenshot({ path: `${artifacts}/catalog-nojs-390.png`, fullPage: true })
  await noJsPage.close()

  assert.deepEqual(failures, [], 'la consola y la aplicación no registran errores')
  console.log('PASS: catálogo, atajos por categoría, carrusel, beneficios, redes, menú, comparador, FAQ y Tiendanube en 390/768/1440 px; prerender sin JS; sin errores de consola')
} finally {
  await browser?.close()
  for (const server of servers) server.kill()
}
