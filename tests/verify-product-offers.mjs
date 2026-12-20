import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { startPagesServer } from './helpers/pages-server.mjs'

const { server, url } = await startPagesServer()
const browser = await chromium.launch({
  headless: true,
  ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
})

const brands = {
  '/productos/combo-limpieza-exterior': '32 Car Wash',
  '/productos/shampoo-para-autos': '32 Car Wash',
  '/productos/aplicador-de-gel': 'Laffitte',
  '/productos/manopla-de-lavado': 'Laffitte',
  '/productos/microfibra-para-autos': 'Laffitte',
  '/productos/gel-revividor-de-neumaticos': '32 Car Wash',
}

try {
  const page = await browser.newPage()
  const errors = []
  const storefrontRequests = []
  page.on('request', request => {
    if (new URL(request.url()).hostname === 'tiendadefelipekaisser.mitiendanube.com') storefrontRequests.push(request.url())
  })
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.route('https://tiendadefelipekaisser.mitiendanube.com/**', route => route.fulfill({
    status: 200,
    contentType: 'text/html',
    body: '<!doctype html><title>Destino de Tiendanube</title>',
  }))

  const indexResponse = await page.goto(url, { waitUntil: 'networkidle' })
  assert.equal(indexResponse.status(), 200)
  const productPaths = await page.locator('.product-image').evaluateAll(images => images.map(image => image.getAttribute('href')))
  assert.equal(productPaths.length, 6, 'la portada debe enlazar seis fichas de producto')
  assert.equal(new Set(productPaths).size, 6, 'las seis fichas deben tener rutas distintas')

  for (const path of productPaths) {
    const requestsBeforePage = storefrontRequests.length
    const response = await page.goto(new URL(path, url).href, { waitUntil: 'networkidle' })
    assert.equal(response.status(), 200, `${path} responde correctamente`)
    const heading = await page.locator('h1').innerText()
    const visiblePrice = (await page.locator('article > div > strong').innerText()).replace(/\s+/g, ' ').trim()
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents()
    assert.equal(blocks.length, 1, `${path} incluye datos estructurados`)
    const data = JSON.parse(blocks[0])
    assert.deepEqual(data.map(item => item['@type']).sort(), ['BreadcrumbList', 'Organization', 'Product'])
    const initialHtml = await response.text()
    const initialBlock = initialHtml.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)
    assert.ok(initialBlock, 'JSON-LD en HTML inicial')
    assert.deepEqual(JSON.parse(initialBlock[1]), data)
    const product = data.find(item => item['@type'] === 'Product')
    assert.ok(product, `${path} incluye Product`)
    assert.deepEqual(product.brand, { '@type': 'Brand', name: brands[path] })
    assert.equal(product.url, `https://32carwash.com${path}`)
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), product.url)
    for (const key of ['gtin', 'gtin8', 'gtin12', 'gtin13', 'gtin14', 'mpn']) assert.equal(product[key], undefined)
    const policy = data.find(item => item['@type'] === 'Organization').hasMerchantReturnPolicy
    assert.equal(policy['@type'], 'MerchantReturnPolicy')
    assert.equal(policy.applicableCountry, 'AR')
    assert.equal(policy.merchantReturnDays, 10)
    assert.equal(policy.returnPolicyCategory, 'https://schema.org/MerchantReturnFiniteReturnWindow')
    assert.equal(policy.returnMethod, 'https://schema.org/ReturnByMail')
    assert.equal(policy.returnFees, 'https://schema.org/FreeReturn')
    assert.equal(policy.restockingFee, 0)
    assert.equal(policy.merchantReturnLink, 'https://tiendadefelipekaisser.mitiendanube.com/cambios-y-devoluciones/')
    assert.equal(product.offers.shippingDetails, undefined)
    assert.equal(product.offers.hasMerchantReturnPolicy, undefined)
    assert.equal(product.name, heading)
    assert.equal(product.offers?.['@type'], 'Offer')
    assert.equal(product.offers.priceCurrency, 'ARS')
    assert.ok(Number.isFinite(product.offers.price) && product.offers.price > 0)
    assert.ok(visiblePrice.includes(new Intl.NumberFormat('es-AR').format(product.offers.price)), `${path} muestra el precio declarado`)
    const offerUrl = new URL(product.offers.url)
    assert.equal(offerUrl.protocol, 'https:')
    assert.equal(offerUrl.hostname, 'tiendadefelipekaisser.mitiendanube.com')
    assert.match(offerUrl.pathname, /^\/productos\//)
    assert.equal(product.offers.availability, undefined, 'no se declara disponibilidad sin vigencia garantizada')
    assert.equal(storefrontRequests.length, requestsBeforePage, 'la ficha no consulta Tiendanube durante la navegación')
    assert.equal(product.aggregateRating, undefined, 'no se inventan calificaciones')
    assert.equal(product.review, undefined, 'no se inventan reseñas')

    const button = page.getByRole('link', { name: /Comprar en Tiendanube/ })
    const shipping = page.locator('.combo-shipping-terms')
    if (path === '/productos/combo-limpieza-exterior') {
      assert.equal(await shipping.count(), 1)
      assert.equal(await shipping.locator('strong').innerText(), 'Envío estándar gratis para este combo.')
      assert.equal(await shipping.locator('span').innerText(), 'Si agregás otros productos a tu compra, el costo de envío de los artículos adicionales se calculará según tu destino.')
      await page.getByRole('button', { name: 'Rechazar opcionales', exact: true }).click()
      for (const [width, height] of [[1440, 900], [390, 844], [320, 640]]) {
        await page.setViewportSize({ width, height })
        await shipping.scrollIntoViewIfNeeded()
        assert.ok(await shipping.isVisible())
        assert.ok(await shipping.evaluate(node => node.scrollWidth <= node.clientWidth))
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        assert.ok((await shipping.boundingBox()).y + (await shipping.boundingBox()).height <= (await button.boundingBox()).y)
      }
    } else assert.equal(await shipping.count(), 0)
    const relatedCards = page.locator('.related-products .related-product')
    assert.equal(await relatedCards.count(), 2, `${path} muestra dos productos relacionados`)
    for (const [width, height] of [[1440, 900], [390, 844], [320, 640]]) {
      await page.setViewportSize({ width, height })
      await relatedCards.first().scrollIntoViewIfNeeded()
      const boxes = await Promise.all([relatedCards.first().boundingBox(), relatedCards.last().boundingBox()])
      assert.equal(boxes[0].y, boxes[1].y, 'las tarjetas comparten una fila')
      assert.ok(boxes[0].x + boxes[0].width <= boxes[1].x)
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      for (const card of await relatedCards.all()) {
        assert.ok(await card.isVisible())
        assert.match(await card.innerText(), /Ver producto/)
        await card.locator('img').evaluate(img => img.decode())
      }
    }
    const targets = await relatedCards.evaluateAll(cards => cards.map(card => ({
      path: card.getAttribute('href'),
      name: card.querySelector('h3').textContent,
      price: card.querySelector('.related-product-price').textContent,
      image: card.querySelector('img').getAttribute('src'),
    })))
    assert.equal(new Set(targets.map(target => target.path)).size, 2)
    for (const [index, target] of targets.entries()) {
      assert.ok(productPaths.includes(target.path) && target.path !== path)
      await button.focus()
      await page.keyboard.press('Tab')
      if (index === 1) await page.keyboard.press('Tab')
      assert.ok(await relatedCards.nth(index).evaluate(card => card.matches(':focus-visible')))
      await Promise.all([page.waitForURL(new URL(target.path, url).href), page.keyboard.press('Enter')])
      assert.equal(await page.locator('h1').innerText(), target.name)
      assert.equal(await page.locator('article > div > strong').textContent(), target.price)
      assert.equal(await page.locator('article > img').getAttribute('src'), target.image)
      await page.goBack({ waitUntil: 'networkidle' })
    }
    assert.equal(await page.getByRole('link', { name: /Volver al catálogo/ }).getAttribute('href'), '/#productos')
    assert.equal(await button.count(), 1, `${path} expone un botón de compra principal`)
    const buttonUrl = new URL(await button.getAttribute('href'))
    assert.equal(buttonUrl.hostname, offerUrl.hostname)
    assert.equal(buttonUrl.pathname, offerUrl.pathname)
    await Promise.all([
      page.waitForURL(target => target.hostname === offerUrl.hostname && target.pathname === offerUrl.pathname),
      button.click(),
    ])
    assert.equal(storefrontRequests.length, requestsBeforePage + 1, 'solo el clic principal navega a Tiendanube')
    assert.equal(new URL(page.url()).pathname, offerUrl.pathname, `${path} lleva a su producto real en Tiendanube`)
  }

  assert.deepEqual(errors, [], 'el navegador no debe emitir errores de consola ni de página')
  console.log('PASS: seis fichas, Offers ARS verificables, botones de compra y consola limpia.')
} finally {
  await browser.close()
  if (server) await new Promise(done => server.close(done))
}
