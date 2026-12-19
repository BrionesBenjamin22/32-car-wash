import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import { mapProductionOrigin, startPagesServer } from './helpers/pages-server.mjs'

async function run(command, args, env = process.env) {
  await new Promise((done, reject) => {
    const child = spawn(command, args, { stdio: 'inherit', windowsHide: true, env })
    child.once('error', reject)
    child.once('exit', code => code === 0 ? done() : reject(new Error(`${args.join(' ')} terminó con código ${code}`)))
  })
}

await run(process.execPath, [resolve('node_modules/vite/bin/vite.js'), 'build'])
await run(process.execPath, ['scripts/prerender.mjs'], {
  ...process.env,
  VITE_SITE_URL: 'https://32carwash.com',
  VITE_PUBLICATION_ENV: 'production',
})

const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) })
const report = []
try {
  await mkdir('output/playwright', { recursive: true })
  const { server, url } = await startPagesServer()
  try {
    const base = 'https://32carwash.com'
    const errors = []
    const csp = []
    const googleRequests = []

    async function createPage(viewport = { width: 1440, height: 1000 }, inspectOnly = true) {
      const page = await browser.newPage({ viewport })
      await mapProductionOrigin(page, url)
      await page.route('https://www.googletagmanager.com/**', async route => {
        googleRequests.push(route.request().url())
        await route.fulfill({
          status: 200,
          contentType: 'application/javascript',
          body: 'window.__testGtmLoads = (window.__testGtmLoads || 0) + 1',
        })
      })
      await page.addInitScript(inspectOnly => {
        if (inspectOnly) document.addEventListener('click', event => {
          const anchor = event.target instanceof Element ? event.target.closest('a[href*="mitiendanube.com"], a[href^="/productos/"]') : null
          if (anchor) { anchor.target = '_blank'; event.preventDefault() }
        }, true)
        document.addEventListener('securitypolicyviolation', event => {
          window.__analyticsCsp = [...(window.__analyticsCsp || []), `${event.violatedDirective}: ${event.blockedURI}`]
        })
      }, inspectOnly)
      page.on('pageerror', error => errors.push(error.message))
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
      return page
    }

    const rejected = await createPage()
    await rejected.goto(base, { waitUntil: 'networkidle' })
    assert.equal(await rejected.locator('.cookie-banner').count(), 1)
    assert.deepEqual(googleRequests, [], 'no hay cargas de Google antes de decidir')
    await rejected.getByRole('button', { name: 'Rechazar opcionales', exact: true }).click()
    await rejected.locator('.hero-actions .btn').click()
    assert.equal(await rejected.evaluate(() => window.dataLayer?.filter(item => item?.event).length ?? 0), 0, 'rechazar bloquea eventos')
    assert.deepEqual(googleRequests, [], 'rechazar bloquea GTM')
    await rejected.close()

    googleRequests.length = 0
    const detail = await createPage()
    await detail.goto(`${base}/productos/shampoo-para-autos`, { waitUntil: 'networkidle' })
    assert.equal(await detail.locator('.cookie-banner').count(), 1)
    await detail.getByRole('button', { name: 'Aceptar todas', exact: true }).click()
    await detail.waitForFunction(() => window.dataLayer?.some(item => item?.event === 'view_item'))
    let state = await detail.evaluate(() => ({
      consent: JSON.parse(localStorage.getItem('32carwash-cookie-consent')),
      events: window.dataLayer.filter(item => item?.event && item.event !== 'gtm.js'),
      starts: window.dataLayer.filter(item => item?.event === 'gtm.js').length,
      scripts: document.querySelectorAll('script[data-consent-gtm]').length,
    }))
    assert.equal(state.consent.analytics, true)
    assert.equal(state.events.filter(item => item.event === 'view_item').length, 1, 'aceptar en ficha genera una sola vista del producto actual')
    assert.equal(state.starts, 1, 'GTM se inicializa una vez')
    assert.equal(state.scripts, 1, 'se inserta un único script GTM')
    assert.deepEqual(state.events[0], {
      event: 'view_item',
      ecommerce: { currency: 'ARS', value: 8990, items: [{ item_id: '1655075913', item_name: 'Shampoo para Autos 500 ml', item_category: 'Lavado', price: 8990, currency: 'ARS' }] },
      section: 'ficha', button_location: 'ficha_producto',
    })

    const purchase = detail.locator('.product-page .btn')
    const purchaseHref = await purchase.getAttribute('href')
    await purchase.click()
    state = await detail.evaluate(() => window.dataLayer.filter(item => item?.event && item.event !== 'gtm.js'))
    const purchaseEvent = state.find(item => item.event === 'click_tiendanube')
    assert.equal(purchaseEvent.product_id, '1655075913')
    assert.equal(purchaseEvent.ecommerce.items[0].item_id, '1655075913')
    assert.equal(purchaseEvent.ecommerce.items[0].item_name, 'Shampoo para Autos 500 ml')
    assert.deepEqual(purchaseEvent.ecommerce.items[0], { item_id: '1655075913', item_name: 'Shampoo para Autos 500 ml', item_category: 'Lavado', price: 8990, currency: 'ARS' })
    assert.equal(purchaseEvent.ecommerce.currency, 'ARS')
    assert.equal(purchaseEvent.ecommerce.value, 8990)
    assert.equal(purchaseEvent.section, 'ficha')
    assert.equal(purchaseEvent.button_location, 'comprar_ficha')
    const purchaseUrl = new URL(purchaseHref)
    assert.equal(purchaseUrl.searchParams.get('utm_source'), '32carwash.com')
    assert.equal(purchaseUrl.searchParams.get('utm_campaign'), 'ficha')

    await detail.evaluate(() => {
      document.cookie = '_ga=sample; path=/; SameSite=Lax'
      document.cookie = '_ga_39NTM0NXBQ=sample; path=/; SameSite=Lax'
      document.cookie = '_gid=sample; path=/; SameSite=Lax'
    })
    await detail.locator('.cookie-manage').click()
    await detail.getByRole('checkbox', { name: /Analíticas/ }).uncheck()
    googleRequests.length = 0
    await detail.getByRole('button', { name: 'Guardar preferencias', exact: true }).click()
    await detail.waitForLoadState('networkidle')
    assert.equal(await detail.evaluate(() => JSON.parse(localStorage.getItem('32carwash-cookie-consent')).analytics), false)
    assert.doesNotMatch(await detail.evaluate(() => document.cookie), /(?:^|; )_ga(?:_|=)|(?:^|; )_gid=/, 'revocar borra cookies _ga y _gid')
    assert.deepEqual(googleRequests, [], 'revocar y recargar no vuelve a solicitar GTM')
    assert.equal(await detail.locator('.cookie-banner').count(), 0, 'la decisión de rechazo persiste')
    await detail.locator('.product-page .btn').click()
    assert.equal(await detail.evaluate(() => window.dataLayer?.filter(item => item?.event && item.event !== 'gtm.js').length ?? 0), 0, 'no se envían eventos después de revocar')
    await detail.close()

    googleRequests.length = 0
    const landing = await createPage()
    await landing.goto(base, { waitUntil: 'networkidle' })
    await landing.getByRole('button', { name: 'Aceptar todas', exact: true }).click()
    await landing.locator('.hero-actions .btn').click()
    let events = await landing.evaluate(() => window.dataLayer.filter(item => item?.event && item.event !== 'gtm.js'))
    assert.equal(events.length, 1, 'el CTA principal de portada emite una interacción')
    assert.deepEqual(events[0], {
      event: 'click_tiendanube', destination: 'tiendanube', product_id: '1655075917',
      ecommerce: { currency: 'ARS', value: 39990, items: [{ item_id: '1655075917', item_name: 'Combo exterior', item_category: 'Combos', price: 39990, currency: 'ARS' }] },
      section: 'portada', button_location: 'comprar_combo',
    })
    await landing.locator('.product-image').first().click()
    events = await landing.evaluate(() => window.dataLayer.filter(item => item?.event && item.event !== 'gtm.js'))
    assert.equal(events.filter(item => item.event === 'select_item').length, 1)
    assert.deepEqual(events.find(item => item.event === 'select_item').ecommerce.items[0], {
      item_id: '1655075917', item_name: 'Combo exterior', item_category: 'Combos', price: 39990, currency: 'ARS',
    })

    const storeLinks = [
      ['.shipping-notice a', 'encabezado', 'aviso_envio'],
      ['.header-cta', 'encabezado', 'tienda_online'],
      ['.featured-combo a.btn', 'combo', 'ver_combo_completo'],
      ['.product-detail', 'catalogo', 'comprar_producto'],
      ['.results-heading a', 'comparador', 'conocer_revividor'],
      ['.faq details:nth-child(4) a', 'faq', 'ver_combo'],
      ['footer a[href="https://tiendadefelipekaisser.mitiendanube.com/"]', 'pie', 'comprar_tiendanube'],
      ['.closing a.btn', 'cierre', 'ir_a_tienda'],
    ]
    let expectedCount = events.filter(item => item.event === 'click_tiendanube').length
    for (const [selector, section, buttonLocation] of storeLinks) {
      const link = landing.locator(selector).first()
      if (selector.startsWith('.faq')) await landing.locator('.faq details:nth-child(4) summary').click()
      await link.click()
      expectedCount += 1
      const actual = await landing.evaluate(() => window.dataLayer.filter(item => item?.event === 'click_tiendanube'))
      assert.equal(actual.length, expectedCount, `${section}/${buttonLocation} se registra una vez`)
      assert.equal(actual.at(-1).section, section)
      assert.equal(actual.at(-1).button_location, buttonLocation)
    }
    const finalLayer = await landing.evaluate(() => ({
      events: window.dataLayer.filter(item => item?.event && item.event !== 'gtm.js').length,
      ecommerceResets: window.dataLayer.filter(item => item && !Array.isArray(item) && item.ecommerce === null).length,
      consentDefaults: window.dataLayer.filter(item => Array.isArray(item) && item[0] === 'consent' && item[1] === 'default').length,
    }))
    assert.equal(finalLayer.ecommerceResets, finalLayer.events, 'cada evento limpia ecommerce anterior')
    assert.equal(finalLayer.consentDefaults, 1, 'los clics no repiten Consent Mode default')
    await landing.setViewportSize({ width: 390, height: 844 })
    assert.equal(await landing.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'sin overflow móvil')
    assert.deepEqual(await landing.evaluate(() => window.__analyticsCsp || []), [], 'sin infracciones CSP')
    assert.deepEqual(errors, [], 'sin errores de consola o página')
    await landing.screenshot({ path: 'output/playwright/analytics-production-mobile.png' })
    await landing.close()

    const variants = [
      ['combo-limpieza-exterior', 'combo-completo-32-car-wash-con-envio-gratis-1bglk', '1655075917', 39990],
      ['shampoo-para-autos', 'shampoo-para-autos-32-car-wash-500-ml-1i2wa', '1655075913', 8990],
      ['aplicador-de-gel', 'pad-aplicador-para-gel-revividor-1jwey', '1654185783', 2390],
      ['manopla-de-lavado', 'manopla-de-lavado-laffitte-chenille-ycl48', '1654185729', 6390],
      ['microfibra-para-autos', 'pano-de-secado-laffitte-60-40-cm-j18ry', '1654185690', 5590],
      ['gel-revividor-de-neumaticos', 'gel-revividor-de-neumaticos-1xoz3', '1643804710', 14990],
    ]
    assert.equal(new Set(variants.map(([, , id]) => id)).size, 6)
    for (const [slug, storeSlug, id, price] of variants) {
      assert.match(id, /^\d+$/)
      const page = await createPage()
      await page.goto(base, { waitUntil: 'networkidle' })
      await page.getByRole('button', { name: 'Aceptar todas', exact: true }).click()
      const card = page.locator(`.product-image[href="/productos/${slug}"]`)
      await card.focus()
      await card.press('Enter')
      const selected = await page.evaluate(() => window.dataLayer.filter(item => item?.event === 'select_item'))
      assert.equal(selected.length, 1)
      assert.equal(selected[0].ecommerce.items[0].item_id, id)
      assert.equal(selected[0].ecommerce.items[0].price, price)
      await page.goto(`${base}/productos/${slug}`, { waitUntil: 'networkidle' })
      await page.waitForFunction(() => window.dataLayer?.some(item => item?.event === 'view_item'))
      const purchase = page.locator('.product-page .btn')
      assert.equal(new URL(await purchase.getAttribute('href')).pathname, `/productos/${storeSlug}/`)
      await purchase.click()
      const commerce = await page.evaluate(() => window.dataLayer.filter(item => ['view_item', 'click_tiendanube'].includes(item?.event)))
      assert.deepEqual(commerce.map(item => item.event), ['view_item', 'click_tiendanube'])
      for (const item of commerce) {
        assert.equal(item.ecommerce.items[0].item_id, id)
        assert.equal(item.ecommerce.items[0].price, price)
        assert.equal(item.ecommerce.currency, 'ARS')
      }
      assert.equal(commerce[1].product_id, id)
      await page.close()
    }

    for (const mode of ['callback', 'fallback', 'rejected']) {
      const page = await createPage(undefined, false)
      const outgoing = []
      await page.route('https://*.mitiendanube.com/**', async route => {
        outgoing.push({ url: route.request().url(), time: Date.now() })
        await route.fulfill({ status: 200, contentType: 'text/html', body: '<title>Navigation captured</title>' })
      })
      await page.goto(base, { waitUntil: 'networkidle' })
      await page.getByRole('button', { name: mode === 'rejected' ? 'Rechazar opcionales' : 'Aceptar todas', exact: true }).click()
      const link = page.locator('.hero-actions .btn')
      if (mode !== 'rejected') {
        await page.evaluate(mode => {
          document.addEventListener('click', event => {
            const anchor = event.target instanceof Element ? event.target.closest('.hero-actions .btn') : null
            if (!anchor) return
            const decorated = new URL(anchor.href)
            decorated.searchParams.set('_gl', 'test-decoration')
            anchor.href = decorated.href
            const events = window.dataLayer.filter(item => item?.event === 'click_tiendanube')
            if (mode === 'callback') {
              events[0].eventCallback()
              events[0].eventCallback()
            }
          })
        }, mode)
      }
      const started = Date.now()
      await link.focus()
      await link.press('Enter')
      if (mode !== 'rejected') {
        await link.click()
        assert.equal(await page.evaluate(() => window.dataLayer.filter(item => item?.event === 'click_tiendanube').length), 1)
        assert.equal(await page.evaluate(() => window.dataLayer.find(item => item?.event === 'click_tiendanube').eventTimeout), 5500)
      }
      await page.waitForURL(value => value.hostname.endsWith('mitiendanube.com'), { timeout: 8000 })
      assert.equal(outgoing.length, 1)
      const elapsed = outgoing[0].time - started
      if (mode === 'rejected') assert.ok(elapsed < 1000, 'rechazo: navegación inmediata')
      else {
        assert.ok(elapsed >= (mode === 'callback' ? 5500 : 6000) && elapsed < 7000, `${mode}: espera acotada (${elapsed} ms)`)
        assert.equal(new URL(outgoing[0].url).searchParams.get('_gl'), 'test-decoration')
      }
      await page.close()
    }
    assert.deepEqual(errors, [], 'sin errores de consola en navegación diferida')

    report.push({ consentGate: true, reject: true, viewItem: true, selectItem: true, storeClicks: true, revocation: true, csp: true, console: true })
    console.log('PASS: consentimiento, eventos ecommerce, navegación y revocación (hostname de producción simulado localmente)')
  } finally { await new Promise(done => server.close(done)) }

  await writeFile('output/playwright/analytics.json', `${JSON.stringify(report, null, 2)}\n`)
} finally { await browser.close() }
