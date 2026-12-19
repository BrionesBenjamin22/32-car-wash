import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const base = process.env.TEST_BASE_URL || 'https://32carwash.com'
const scenarios = [
  { name: 'portada-aceptado', path: '/', consent: 'accept', selector: '.hero-actions .btn' },
  { name: 'combo-aceptado', path: '/productos/combo-limpieza-exterior', consent: 'accept', selector: '.product-page .btn' },
  { name: 'shampoo-aceptado', path: '/productos/shampoo-para-autos', consent: 'accept', selector: '.product-page .btn' },
  { name: 'portada-rechazado', path: '/', consent: 'reject', selector: '.hero-actions .btn' },
  { name: 'combo-rechazado', path: '/productos/combo-limpieza-exterior', consent: 'reject', selector: '.product-page .btn' },
  { name: 'shampoo-rechazado', path: '/productos/shampoo-para-autos', consent: 'reject', selector: '.product-page .btn' },
]
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) })
const evidence = { base, scenarios: [], errors: [] }
try {
  for (const scenario of scenarios) {
    const context = await browser.newContext()
    const page = await context.newPage()
    const requests = []
    const events = []
    const outgoing = []
    let clickedAt = 0
    page.on('pageerror', error => evidence.errors.push(`${scenario.name}: ${error.message}`))
    page.on('console', message => {
      if (message.type() === 'error') evidence.errors.push(`${scenario.name}: ${message.text()}`)
      if (message.type() === 'log' && message.text().startsWith('ANALYTICS_EVENT:')) {
        try { events.push(JSON.parse(message.text().slice('ANALYTICS_EVENT:'.length))) } catch { /* malformed evidence is checked below */ }
      }
    })
    page.on('request', request => {
      if (!/google-analytics\.com\/(?:g\/collect|collect)/.test(request.url())) return
      const values = new URLSearchParams(request.url().split('?')[1] || '')
      const body = request.postData() || ''
      for (const [key, value] of new URLSearchParams(body)) values.set(key, value)
      requests.push({ name: values.get('en'), cid: values.get('cid'), sid: values.get('sid'), time: Date.now() })
    })
    await page.addInitScript(() => {
      const installed = new WeakSet()
      const timer = window.setInterval(() => {
        const layer = window.dataLayer
        if (!Array.isArray(layer) || installed.has(layer)) return
        installed.add(layer)
        const originalPush = layer.push.bind(layer)
        layer.push = (...items) => {
          const result = originalPush(...items)
          for (const item of items) {
            if (item?.event === 'click_tiendanube') {
              console.log(`ANALYTICS_EVENT:${JSON.stringify({ event: item.event, destination: item.destination, section: item.section, button_location: item.button_location, item_id: item.ecommerce?.items?.[0]?.item_id, callback: typeof item.eventCallback === 'function', timeout: item.eventTimeout })}`)
            }
          }
          return result
        }
        window.clearInterval(timer)
      }, 10)
    })
    await page.route('https://**/*', async route => {
      const url = new URL(route.request().url())
      if (url.hostname.endsWith('mitiendanube.com')) {
        outgoing.push({ url: url.href, time: Date.now() })
        await route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>Navigation captured</title><main>Navigation captured before storefront</main>' })
      } else await route.continue()
    })
    try {
      await page.goto(new URL(scenario.path, base).href, { waitUntil: 'networkidle' })
      const consentLabel = scenario.consent === 'accept' ? 'Aceptar todas' : 'Rechazar opcionales'
      if (await page.getByRole('button', { name: consentLabel, exact: true }).count()) {
        await page.getByRole('button', { name: consentLabel, exact: true }).click()
      }
      await page.waitForTimeout(1200)
      const priorRequests = requests.length
      clickedAt = Date.now()
      await page.locator(scenario.selector).click()
      await page.waitForURL(url => url.hostname.endsWith('mitiendanube.com'), { timeout: 8000 })
      await page.waitForTimeout(300)
      const eventRecords = events.filter(event => event.event === 'click_tiendanube')
      const eventRequests = requests.slice(priorRequests).filter(request => request.name === 'click_tiendanube')
      const outgoingUrl = outgoing.at(-1)?.url || ''
      const accepted = scenario.consent === 'accept'
      const observed = {
        name: scenario.name,
        consent: scenario.consent,
        exactEventCount: eventRecords.length,
        eventRequestCount: eventRequests.length,
        expectedAnalytics: accepted,
        analyticsObserved: eventRequests.length === 1,
        callbackPresent: eventRecords[0]?.callback === true,
        callbackTimeout: eventRecords[0]?.timeout ?? null,
        outgoingCaptured: outgoing.length === 1,
        glPresent: new URL(outgoingUrl).searchParams.has('_gl'),
        navigationMs: outgoing[0]?.time - clickedAt,
        sentBeforeNavigation: Boolean(eventRequests[0] && eventRequests[0].time <= outgoing[0]?.time),
        sameSession: Boolean(requests[priorRequests - 1]?.cid && requests[priorRequests - 1]?.cid === eventRequests[0]?.cid && requests[priorRequests - 1]?.sid === eventRequests[0]?.sid),
      }
      evidence.scenarios.push(observed)
      assert.equal(observed.exactEventCount, accepted ? 1 : 0, `${scenario.name}: event dataLayer único o ausente según consentimiento`)
      assert.equal(observed.eventRequestCount, accepted ? 1 : 0, `${scenario.name}: solicitud GA4 de click_tiendanube según consentimiento`)
      assert.equal(observed.outgoingCaptured, true, `${scenario.name}: salida interceptada antes de abrir la tienda`)
      if (accepted) {
        assert.equal(observed.callbackPresent, true, `${scenario.name}: el evento incluye callback de GTM`)
        assert.equal(observed.callbackTimeout, 5500, `${scenario.name}: timeout GTM esperado`)
        assert.equal(observed.glPresent, true, `${scenario.name}: URL decorada con _gl`)
        assert.equal(observed.sameSession, true, `${scenario.name}: continuidad cid/sid dentro de la misma sesión`)
        assert.equal(observed.sentBeforeNavigation, true, `${scenario.name}: envío anterior a la navegación`)
        assert.ok(observed.navigationMs < 7000, `${scenario.name}: espera acotada`)
      } else {
        assert.ok(observed.navigationMs < 1000, `${scenario.name}: navegación inmediata`)
      }
    } catch (error) {
      const observed = evidence.scenarios.find(result => result.name === scenario.name)
      if (observed) observed.failed = error.message
      else evidence.scenarios.push({ name: scenario.name, consent: scenario.consent, failed: error.message, eventCount: events.length, requestCount: requests.length, outgoingCount: outgoing.length })
      evidence.errors.push(`${scenario.name}: ${error.message}`)
    } finally { await context.close() }
  }
  await mkdir('output/playwright', { recursive: true })
  await writeFile('output/playwright/analytics-production.json', `${JSON.stringify(evidence, null, 2)}\n`)
  console.log(JSON.stringify(evidence, null, 2))
  assert.equal(evidence.scenarios.length, scenarios.length, 'se reportaron todos los seis escenarios')
  assert.deepEqual(evidence.errors, [], 'sin errores en escenarios ni consola')
} finally { await browser.close() }
