import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { createServer } from 'vite'
import { startPagesServer } from './helpers/pages-server.mjs'
import { chromium } from 'playwright'
let devServer
let previewServer
const artifacts = 'output/playwright'
let base = process.env.TEST_BASE_URL
let preview = process.env.TEST_PREVIEW_URL
const shop = 'https://tiendadefelipekaisser.mitiendanube.com/'
const sizes = [[1920, 1080], [1440, 900], [1280, 720], [768, 1024], [390, 844], [360, 800]]
const expectedProducts = [
  ['Combo exterior', '$39.990', '/productos/combo-completo-32-car-wash-con-envio-gratis-1bglk/'],
  ['Shampoo para Autos 500 ml', '$8.990', '/productos/shampoo-para-autos-32-car-wash-500-ml-1i2wa/'],
  ['Aplicador de espuma Laffitte LED10D para gel – 10 cm', '$2.390', '/productos/pad-aplicador-para-gel-revividor-1jwey/'],
  ['Manopla de lavado de microfibra Laffitte – 25 × 15 cm', '$6.390', '/productos/manopla-de-lavado-laffitte-chenille-ycl48/'],
  ['Paño de secado de microfibra Laffitte – 60 × 40 cm', '$5.590', '/productos/pano-de-secado-laffitte-60-40-cm-j18ry/'],
  ['Gel Revividor de Neumáticos 500 ml + aplicador de regalo', '$14.990', '/productos/gel-revividor-de-neumaticos-1xoz3/'],
]

async function verifyIdentity(url, isPreview) {
  const response = await fetch(url, { signal: AbortSignal.timeout(10000) })
  assert.ok(response.ok, `HTTP ${response.status} en ${url}`)
  const html = await response.text()
  assert.match(html, /<title>[^<]*32 CarWash/i, `identidad de la aplicación en ${url}`)
  if (isPreview) assert.match(html, /class="product-card"/, 'preview prerenderizado')
  else assert.match(html, /src="\/src\/main\.tsx"/, 'entrada de desarrollo')
}

async function loadCatalog(page, url, javascript = true) {
  const response = await page.goto(url, { waitUntil: 'load' })
  assert.ok(response?.ok(), `HTTP ${response?.status()} en ${url}`)
  await page.getByRole('heading', { level: 1, name: 'Productos de limpieza y detailing automotor' }).waitFor()
  await page.waitForFunction(() => document.querySelectorAll('.product-card').length === 6)
  if (javascript) {
    await page.locator('html.js').waitFor({ state: 'attached' })
    const banner = page.locator('.cookie-banner')
    if (await banner.isVisible()) {
      await page.getByRole('button', { name: 'Rechazar opcionales', exact: true }).click()
      await banner.waitFor({ state: 'hidden' })
    }
  }
  await settle(page)
}

async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.race([
      Promise.all([...document.getAnimations()].map(animation => animation.finished.catch(() => {}))),
      new Promise(done => setTimeout(done, 1000)),
    ])
  })
}

async function loadFullPage(page) {
  await page.evaluate(() => { for (const image of document.images) image.loading = 'eager' })
  for (const section of await page.locator('main > section').all()) {
    await section.scrollIntoViewIfNeeded()
    await settle(page)
  }
  await page.evaluate(async () => {
    await Promise.all([...document.images].filter(image => getComputedStyle(image).display !== 'none' && image.getBoundingClientRect().width > 0).map(image => image.decode()))
    document.documentElement.style.scrollBehavior = 'auto'
  })
  await settle(page)
  await page.evaluate(() => {
    document.activeElement?.blur()
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  })
  await page.waitForFunction(() => window.scrollY === 0)
}

let browser
const failures = []
const report = []
try {
  await mkdir(artifacts, { recursive: true })
  if (!base) {
    devServer = await createServer({ server: { host: '127.0.0.1', port: 0, strictPort: true } })
    await devServer.listen()
    base = `http://127.0.0.1:${devServer.httpServer.address().port}`
  }
  if (!preview) {
    const started = await startPagesServer()
    previewServer = started.server
    preview = started.url
  }
  await verifyIdentity(base, false)
  await verifyIdentity(preview, true)
  console.log(`CHECK: desarrollo ${base}, preview ${preview}`)
  browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) })
  for (const [width, height] of sizes) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: width <= 768 })
    page.setDefaultTimeout(10000)
    const apiRequests = []
    page.on('request', request => { if (request.url().includes('/api/v1/catalog')) apiRequests.push(request.url()) })
    page.on('pageerror', error => failures.push(`pageerror ${width}: ${error.message}`))
    page.on('console', message => { if (message.type() === 'error') failures.push(`console ${width}: ${message.text()}`) })
    await loadCatalog(page, preview)
    console.log(`CHECK: ${width}x${height}, página cargada`)
    await settle(page)
    await page.screenshot({ path: `${artifacts}/landing-${width}.png` })
    assert.equal(await page.locator('h1').count(), 1)
    assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'), 'noindex,follow', 'preview no indexable')
    assert.equal(await page.locator('h1').textContent(), 'Productos de limpieza y detailing automotor')
    assert.equal(await page.getByRole('link', { name: 'Explorar productos', exact: true }).getAttribute('href'), '#productos')
    const heroBuy = page.getByRole('link', { name: 'Comprar combo exterior' })
    assert.equal(await heroBuy.getAttribute('href'), new URL(expectedProducts[0][2], shop).href)
    assert.equal((await page.locator('.hero-price strong').innerText()).replace(/\s/g, ''), expectedProducts[0][1])
    const heroShipping = page.locator('.hero-shipping')
    assert.equal(await heroShipping.locator('strong').innerText(), 'ENVÍO GRATIS')
    assert.equal(await heroShipping.locator('span').innerText(), 'En CABA y toda la provincia de Buenos Aires')
    assert.equal(await heroShipping.locator('a').count(), 0, 'aviso de envío informativo, sin interacción')
    assert.match(await page.locator('.hero-visual img').getAttribute('src'), /exterior-combo-editorial\.webp$/)
    if (width <= 390) {
      const priceBounds = await page.locator('.hero-price').boundingBox()
      const shippingBounds = await heroShipping.boundingBox()
      const buyBounds = await heroBuy.boundingBox()
      assert.ok(shippingBounds.y >= priceBounds.y + priceBounds.height, `envío debajo del precio en ${width}`)
      assert.ok(buyBounds.y >= shippingBounds.y + shippingBounds.height, `CTA debajo del aviso en ${width}`)
      assert.ok(buyBounds.y + buyBounds.height <= height, `precio, envío y CTA visibles en primer viewport ${width}`)
    } else if (width > 700) {
      const priceBounds = await page.locator('.hero-price').boundingBox()
      const shippingBounds = await heroShipping.boundingBox()
      assert.ok(Math.abs(priceBounds.y - shippingBounds.y) < 30, `precio y envío destacados juntos en desktop ${width}`)
    }
    assert.equal(await page.locator('.header-cta').isVisible(), true, 'tienda siempre visible')
    const store = page.locator('.header-cta')
    assert.equal(await store.getAttribute('href'), shop)
    assert.equal(await store.locator('svg[aria-hidden="true"]').count(), 1)
    assert.ok((await store.boundingBox()).height >= 44)
    assert.equal(await store.evaluate(node => getComputedStyle(node).backgroundColor === 'rgba(0, 0, 0, 0)'), width <= 900)
    const chip = page.locator('.filters .filter').nth(1)
    assert.ok(await chip.evaluate(node => parseFloat(getComputedStyle(node).borderRadius) >= node.offsetHeight / 2))
    if (width === 1440) {
      for (const [control, animated] of [[store, store.locator('svg')], [chip, chip]]) {
        await control.hover()
        await settle(page)
        assert.notEqual(await animated.evaluate(node => getComputedStyle(node).transform), 'none')
      }
    }
    assert.match(await page.locator('.shipping-notice').innerText(), /Envío gratis en CABA y provincia de Buenos Aires/)
    assert.equal(await page.locator('.shipping-tag strong').innerText(), 'Envío gratis')
    assert.equal(await page.locator('.shipping-tag > span').innerText(), 'En CABA y provincia de Buenos Aires')
    assert.equal(await page.locator('.shipping-tag strong').evaluate(node => getComputedStyle(node).fontSize), '14px')
    assert.match(await page.locator('#ayuda details').nth(3).textContent(), /envío gratis en CABA y provincia de Buenos Aires/)
    assert.equal(await page.locator('.product-grid').evaluate(node => getComputedStyle(node).gridTemplateColumns.split(' ').length), width > 1000 ? 3 : 2)
    const cards = page.locator('.product-card')
    assert.equal(await cards.count(), 6)
    const cardHeights = await cards.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().height))
    assert.ok(Math.max(...cardHeights) - Math.min(...cardHeights) < 2, 'alturas uniformes en todas las filas')
    for (let index = 0; index < expectedProducts.length; index += 1) {
      const [name, price, slug] = expectedProducts[index]
      const card = cards.nth(index)
      assert.equal(await card.locator('h3').innerText(), name)
      assert.equal((await card.locator('.price-block strong').innerText()).replace(/\s/g, ''), price)
      const purchase = new URL(await card.locator('.product-detail').getAttribute('href'))
      assert.equal(purchase.pathname, slug)
      assert.equal(purchase.searchParams.get('utm_campaign'), 'catalogo')
      assert.equal(purchase.searchParams.get('utm_content'), slug.split('/')[2])
      assert.equal(await card.locator('.product-detail').getAttribute('target'), '_blank')
      if (index === 5) {
        const image = card.locator('.product-image img')
        assert.match(await image.getAttribute('src'), /tire-gel-white-product\.webp$/)
        const sources = (await image.getAttribute('srcset')).split(',').map(source => source.trim().split(/\s+/)[0])
        assert.deepEqual(sources, [400, 640, 800, 1103].map(width => width === 1103 ? '/images/tire-gel-white-product.webp' : `/images/tire-gel-white-product-${width}.webp`))
        assert.match(await image.evaluate(node => node.currentSrc), /tire-gel-white-product(?:-400|-640|-800)?\.webp$/)
        if (width === 1920 || width === 390) {
          await page.emulateMedia({ reducedMotion: 'reduce' })
          await card.scrollIntoViewIfNeeded()
          await image.evaluate(node => node.decode())
          assert.ok(await image.evaluate(node => node.naturalWidth > 0), 'foto del revividor cargada antes de la captura')
          await settle(page)
          await card.screenshot({ path: `${artifacts}/tire-gel-white-card-${width}.png` })
          await page.emulateMedia({ reducedMotion: 'no-preference' })
        }
      }
    }
    assert.equal((await page.locator('.combo-price > strong').innerText()).replace(/\s/g, ''), expectedProducts[0][1])
    assert.equal(await page.locator('.combo-copy > .btn').getAttribute('href'), new URL(expectedProducts[0][2], shop).href)
    assert.equal(await page.locator('.results-heading > .text-link').getAttribute('href'), new URL(expectedProducts[5][2], shop).href)

    // Every internal destination exists; every external link uses a confirmed commercial/social URL.
    const linkIssues = await page.locator('a').evaluateAll(anchors => anchors.flatMap(anchor => {
      const href = anchor.getAttribute('href')
      if (href.startsWith('#')) return document.getElementById(href.slice(1)) ? [] : [`missing target ${href}`]
      if (href === '/privacidad') return []
      if (/^\/productos\/[a-z0-9-]+$/.test(href)) return []
      const url = new URL(href)
      return url.protocol === 'https:' && ['tiendadefelipekaisser.mitiendanube.com', 'www.instagram.com'].includes(url.hostname) ? [] : [`unexpected URL ${href}`]
    }))
    assert.deepEqual(linkIssues, [])
    for (const [category, count] of [['Combos', 1], ['Lavado', 1], ['Accesorios', 3], ['Neumáticos', 1], ['Todos', 6]]) {
      await page.getByRole('button', { name: category, exact: true }).click()
      assert.equal(await cards.count(), count)
      assert.equal(await page.getByRole('button', { name: category, exact: true }).getAttribute('aria-pressed'), 'true')
    }
    for (const [action, category, expected] of [['Explorar productos de lavado', 'Lavado', 1], ['Explorar productos para neumáticos', 'Neumáticos', 5]]) {
      await page.getByRole('link', { name: action }).click()
      assert.equal(new URL(page.url()).hash, '#productos')
      assert.equal(await page.getByRole('button', { name: category, exact: true }).getAttribute('aria-pressed'), 'true')
      assert.equal(await cards.count(), 1)
      assert.equal(await cards.first().locator('h3').innerText(), expectedProducts[expected][0])
    }
    await page.getByRole('button', { name: 'Todos', exact: true }).click()

    if (width <= 900) {
      assert.equal(await page.locator('.arrow:visible').count(), 0, 'flechas decorativas ocultas en móvil')
      assert.equal(await page.locator('.mobile-nav a > span:visible').count(), 0, 'flechas del menú móvil ocultas')
      const menu = page.locator('.menu')
      await menu.click()
      assert.equal(await menu.getAttribute('aria-expanded'), 'true')
      await page.keyboard.press('Escape')
      assert.equal(await menu.getAttribute('aria-expanded'), 'false')
      assert.equal(await menu.evaluate(node => node === document.activeElement), true)
      await menu.click()
      await page.locator('#mobileNav').getByRole('link', { name: 'Productos' }).click()
      assert.equal(await menu.getAttribute('aria-expanded'), 'false')
    }
    if (width === 1920) assert.ok(await page.locator('.arrow:visible').count() > 0, 'flechas visibles en desktop')

    const range = page.getByRole('slider')
    console.log(`CHECK: ${width}px, filtros y navegación completos`)
    await range.scrollIntoViewIfNeeded()
    assert.equal(await range.inputValue(), '50')
    await range.focus()
    await page.keyboard.press('ArrowRight')
    assert.equal(await range.inputValue(), '51')
    assert.match(await range.getAttribute('aria-valuetext'), /51% antes/)
    await page.keyboard.press('Home')
    assert.equal(await range.inputValue(), '0')
    await page.keyboard.press('End')
    assert.equal(await range.inputValue(), '100')
    const bounds = await range.boundingBox()
    await page.mouse.move(bounds.x + bounds.width * .75, bounds.y + bounds.height / 2)
    await page.mouse.down()
    await page.mouse.move(bounds.x + bounds.width * .25, bounds.y + bounds.height / 2, { steps: 10 })
    await page.mouse.up()
    assert.ok(Number(await range.inputValue()) > 15 && Number(await range.inputValue()) < 35, 'arrastre mueve la división')
    if (width <= 768) {
      await page.touchscreen.tap(bounds.x + bounds.width * .75, bounds.y + bounds.height / 2)
      assert.ok(Number(await range.inputValue()) > 65, 'control táctil')
      assert.equal(await range.evaluate(node => getComputedStyle(node).touchAction), 'pan-y', 'scroll vertical permitido')
      const touch = await page.context().newCDPSession(page)
      const y = bounds.y + bounds.height / 2
      await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: bounds.x + bounds.width * .75, y }] })
      for (let step = 1; step <= 6; step += 1) await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: bounds.x + bounds.width * (.75 - .5 * step / 6), y }] })
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      assert.ok(Number(await range.inputValue()) > 15 && Number(await range.inputValue()) < 35, 'arrastre táctil horizontal')
      const beforeScroll = await page.evaluate(() => window.scrollY)
      await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: bounds.x + bounds.width / 2, y }] })
      for (let step = 1; step <= 6; step += 1) await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: bounds.x + bounds.width / 2, y: y - step * 20 }] })
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      await page.waitForFunction(before => window.scrollY > before, beforeScroll)
      await touch.detach()
    }
    await range.fill('50')
    console.log(`CHECK: ${width}px, comparador completo`)
    await page.getByText('¿Cómo se aplican los productos?', { exact: true }).click()
    assert.equal(await page.locator('#ayuda details').nth(1).getAttribute('open'), '')
    await page.getByText('¿Cómo se aplican los productos?', { exact: true }).click()
    assert.equal(await page.getByRole('contentinfo').getByRole('link', { name: 'Instagram' }).getAttribute('href'), 'https://www.instagram.com/32carwash/')
    assert.equal(await page.getByRole('contentinfo').getByText('Facebook').count(), 0)
    assert.equal(await page.getByRole('contentinfo').getByText('TikTok').count(), 0)
    await loadFullPage(page)
    console.log(`CHECK: ${width}px, página completa e imágenes listas`)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `sin overflow ${width}`)
    assert.deepEqual(apiRequests, [], 'sin sincronización del catálogo')
    assert.equal(await page.locator('h1').evaluate(node => getComputedStyle(node).fontFamily.split(',')[0].replaceAll('"', '')), 'Manrope Variable')
    assert.equal(await page.evaluate(() => [...document.fonts].some(face => face.family === 'Manrope Variable' && face.status === 'loaded')), true)
    await page.screenshot({ path: `${artifacts}/landing-full-${width}.png`, fullPage: true })
    report.push({ width, height, passed: true })
    await page.close()
    console.log(`PASS: ${width}x${height}, precios, enlaces, filtros, menú, comparador, FAQ, imágenes y overflow`)
  }

  for (const [width, height] of [[320, 640], [390, 844], [844, 390], [720, 450]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
    await loadCatalog(page, preview)
    const menu = page.locator('.menu')
    const buy = page.getByRole('link', { name: 'Comprar combo exterior' })
    await menu.press('Enter')
    for (const link of await page.locator('#mobileNav a').all()) {
      await page.keyboard.press('Tab')
      assert.equal(await link.evaluate(node => node === document.activeElement), true)
    }
    await page.keyboard.press('Tab')
    await page.locator('#mobileNav').waitFor({ state: 'hidden' })
    await settle(page)
    assert.equal(await buy.evaluate(node => node === document.activeElement), true)
    const bounds = await buy.boundingBox()
    const header = await page.locator('header').boundingBox()
    assert.ok(bounds.y >= header.y + header.height && bounds.y + bounds.height <= height, `compra visible al salir del menú en ${width}`)
    await page.screenshot({ path: artifacts + '/focus-' + width + '.png' })
    await page.keyboard.press('Shift+Tab')
    assert.equal(await menu.evaluate(node => node === document.activeElement), true)
    await menu.press('Enter')
    await page.keyboard.press('Shift+Tab')
    assert.equal(await menu.getAttribute('aria-expanded'), 'false')
    assert.equal(await page.locator('.header-cta').evaluate(node => node === document.activeElement), true)
    assert.ok((await page.locator('.logo').boundingBox()).height >= 44)
    const smallText = page.locator('.shipping-notice, .hero-shipping span, .benefit p, .product-body .eyebrow, .price-block span, .catalog-hint')
    assert.ok(await smallText.evaluateAll(nodes => nodes.every(node => parseFloat(getComputedStyle(node).fontSize) >= 12)))
    assert.equal(await page.locator('.filters').evaluate(node => node.scrollWidth <= node.clientWidth), true)
    assert.ok(await page.locator('.catalog-hint').first().evaluate(node => node.getBoundingClientRect().bottom <= document.querySelector('.product-grid').getBoundingClientRect().top))
    await page.locator('#ayuda summary').last().press('Enter')
    assert.ok((await page.locator('#ayuda details[open] a').boundingBox()).height >= 44)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    await page.close()
  }

  const reduced = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  await loadCatalog(reduced, preview)
  const comboHref = await reduced.getByRole('link', { name: 'Comprar combo exterior' }).getAttribute('href')
  await reduced.route(comboHref, route => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>Producto interceptado</title>' }))
  await reduced.getByRole('link', { name: 'Comprar combo exterior' }).click()
  assert.equal(new URL(reduced.url()).pathname, new URL(comboHref).pathname, 'CTA navega a la ficha real del combo')
  await loadCatalog(reduced, preview)
  assert.equal(await reduced.locator('h1').evaluate(node => getComputedStyle(node).animationName), 'none')
  assert.equal(await reduced.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'auto')
  for (const selector of ['.header-cta svg', '.filters .filter:first-child']) {
    const control = reduced.locator(selector)
    await control.hover()
    assert.equal(await control.evaluate(node => getComputedStyle(node).transform), 'none')
  }
  await reduced.getByRole('slider').fill('80')
  assert.equal(await reduced.getByRole('slider').inputValue(), '80')
  await reduced.close()

  const noJs = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })
  await loadCatalog(noJs, preview, false)
  assert.equal(await noJs.locator('h1').count(), 1)
  assert.equal(await noJs.locator('.product-card').count(), 6)
  assert.equal(await noJs.locator('.comparison-fallback').isVisible(), true)
  assert.equal(await noJs.locator('.comparison').isVisible(), false)
  assert.equal(await noJs.locator('.nojs-nav').isVisible(), true)
  await noJs.locator('.comparison-fallback').scrollIntoViewIfNeeded()
  assert.equal(await noJs.locator('.comparison-fallback img').evaluate(image => image.complete && image.naturalWidth > 0), true)
  await noJs.screenshot({ path: `${artifacts}/landing-nojs-390.png`, fullPage: true })
  await noJs.close()

  // A hydrated development build is checked separately from the prerendered preview.
  const dev = await browser.newPage()
  dev.on('pageerror', error => failures.push(`dev: ${error.message}`))
  await loadCatalog(dev, base)
  await dev.getByRole('button', { name: 'Combos', exact: true }).click()
  assert.equal(await dev.locator('.product-card').count(), 1)
  await dev.close()
  assert.deepEqual(failures, [], 'sin errores de consola ni hidratación')
  await writeFile(`${artifacts}/verification.json`, `${JSON.stringify({ report, failures, reducedMotion: true, prerenderWithoutJavaScript: true }, null, 2)}\n`)
  console.log('PASS: movimiento reducido, prerender sin JS, desarrollo y consola. Capturas en output/playwright/.')
} catch (error) {
  failures.push(error.stack || String(error))
  const pages = browser?.contexts().flatMap(context => context.pages()) || []
  for (const [index, page] of pages.entries()) {
    try {
      await page.screenshot({ path: `${artifacts}/failure-${index}.png`, fullPage: true, timeout: 5000 })
      await writeFile(`${artifacts}/failure-${index}.html`, await page.content())
    } catch (captureError) { console.error('Error al capturar evidencia:', captureError) }
  }
  await writeFile(`${artifacts}/verification.json`, JSON.stringify({ report, failures, base, preview }, null, 2))
  throw error
} finally {
  await Promise.allSettled([
    browser?.close(),
    devServer?.close(),
    previewServer && new Promise(done => previewServer.close(done)),
  ])
}
