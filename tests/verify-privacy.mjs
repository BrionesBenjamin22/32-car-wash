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

async function build(mode) {
  await run(process.execPath, [resolve('node_modules/vite/bin/vite.js'), 'build'])
  await run(process.execPath, ['scripts/prerender.mjs'], {
    ...process.env,
    VITE_SITE_URL: 'https://32carwash.com',
    VITE_PUBLICATION_ENV: mode,
  })
}

const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) })
const report = []
try {
  await mkdir('output/playwright', { recursive: true })
  for (const mode of ['production', 'preview']) {
    await build(mode)
    const { server, url } = await startPagesServer()
    const baseUrl = 'https://32carwash.com'
    try {
      const failures = []
      const violations = []
      const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
      await mapProductionOrigin(page, url)
      const googleRequests = []
      await page.route('https://www.googletagmanager.com/**', route => {
        googleRequests.push(route.request().url())
        return route.fulfill({ contentType: 'application/javascript', body: '' })
      })
      await page.exposeFunction('recordPrivacyCsp', value => violations.push(value))
      await page.addInitScript(() => document.addEventListener('securitypolicyviolation', event => window.recordPrivacyCsp(`${event.violatedDirective}: ${event.blockedURI}`)))
      page.on('pageerror', error => failures.push(error.message))
      page.on('console', message => { if (message.type() === 'error') failures.push(message.text()) })

      const homeResponse = await page.goto(baseUrl, { waitUntil: 'networkidle' })
      assert.equal(homeResponse.status(), 200)
      assert.equal(await page.locator('.cookie-banner').count(), 1, 'primera visita muestra preferencias')
      assert.deepEqual(googleRequests, [], 'Analytics se bloquea antes de aceptar')
      assert.equal(await page.locator('noscript iframe').count(), 0, 'no hay iframe de GTM')
      assert.equal(await page.locator('script[data-container]').count(), 0, 'no hay cargador automático de GTM')
      assert.equal(await page.locator('a[href="/privacidad"]').count(), 1, 'la portada enlaza la política')
      for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 860 })
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `banner sin overflow a ${width}px`)
        assert.ok(await page.locator('.cookie-banner').evaluate(node => node.getBoundingClientRect().width <= innerWidth), `banner dentro del viewport a ${width}px`)
        await page.screenshot({ path: `output/playwright/cookie-banner-${mode}-${width}.png` })
      }
      await page.setViewportSize({ width: 1440, height: 1000 })

      if (mode === 'production') {
        await page.getByRole('button', { name: 'Aceptar todas', exact: true }).click()
        await page.waitForFunction(() => document.querySelectorAll('script[data-consent-gtm]').length === 1)
        await page.waitForTimeout(100)
        assert.equal(googleRequests.length, 1, 'aceptar carga GTM una vez')
        const state = await page.evaluate(() => ({
          consent: JSON.parse(localStorage.getItem('32carwash-cookie-consent')),
          defaultConsent: window.dataLayer.find(item => Array.isArray(item) && item[0] === 'consent' && item[1] === 'default')?.[2],
          updatedConsent: window.dataLayer.find(item => Array.isArray(item) && item[0] === 'consent' && item[1] === 'update')?.[2],
          initEvents: window.dataLayer.filter(item => item?.event === 'gtm.js').length,
        }))
        assert.equal(state.consent.analytics, true)
        assert.equal(state.consent.necessary, true)
        assert.equal(state.consent.advertising, false)
        assert.equal(state.consent.version, 1)
        assert.equal(Date.parse(state.consent.expiresAt) - Date.parse(state.consent.decidedAt) > 179 * 24 * 60 * 60 * 1000, true)
        assert.equal(state.defaultConsent.analytics_storage, 'denied')
        assert.equal(state.updatedConsent.analytics_storage, 'granted')
        assert.equal(state.updatedConsent.ad_storage, 'denied')
        assert.equal(state.updatedConsent.ad_user_data, 'denied')
        assert.equal(state.updatedConsent.ad_personalization, 'denied')
        assert.equal(state.initEvents, 1, 'GTM se inicializa una sola vez')

        googleRequests.length = 0
        await page.reload({ waitUntil: 'networkidle' })
        assert.deepEqual(googleRequests, ['https://www.googletagmanager.com/gtm.js?id=GTM-TJ3RJGRT'], 'la elección persiste y carga GTM una vez por documento')
        await page.evaluate(() => { document.cookie = '_ga=sample; path=/'; document.cookie = '_gid=sample; path=/' })
        await page.locator('.cookie-manage').click()
        assert.equal(await page.getByRole('checkbox', { name: /Analíticas/ }).isChecked(), true)
        await page.getByRole('checkbox', { name: /Analíticas/ }).uncheck()
        googleRequests.length = 0
        await page.getByRole('button', { name: 'Guardar preferencias', exact: true }).click()
        await page.waitForLoadState('networkidle')
        assert.deepEqual(googleRequests, [], 'retirar consentimiento detiene cargas posteriores')
        const revoked = await page.evaluate(() => ({ consent: JSON.parse(localStorage.getItem('32carwash-cookie-consent')), cookies: document.cookie }))
        assert.equal(revoked.consent.analytics, false)
        assert.doesNotMatch(revoked.cookies, /(?:^|; )_ga(?:_|=)|(?:^|; )_gid=/)
      } else {
        await page.getByRole('button', { name: 'Aceptar todas', exact: true }).click()
        await page.waitForTimeout(100)
        assert.deepEqual(googleRequests, [], 'preview mantiene Analytics bloqueado')
      }

      const banner = page.locator('.cookie-banner')
      if (await banner.count()) {
        await page.getByRole('button', { name: 'Configurar cookies', exact: true }).first().click()
        assert.equal(await page.getByRole('dialog').count(), 1)
        assert.equal(await page.getByRole('checkbox', { name: /Analíticas/ }).isChecked(), false)
        await page.getByRole('button', { name: 'Rechazar opcionales', exact: true }).last().click()
      }

      await page.goto(`${url}/privacidad`, { waitUntil: 'networkidle' })
      assert.equal(await page.title(), 'Política de privacidad | 32 CarWash')
      assert.equal(await page.locator('h1').innerText(), 'Política de privacidad')
      assert.match(await page.locator('main').innerText(), /Tiendanube/)
      assert.match(await page.locator('main').innerText(), /AAIP/)
      assert.equal(await page.locator('a[href="mailto:fetobe6@gmail.com"]').count(), 1)
      assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'), mode === 'production' ? 'index,follow' : 'noindex,follow')
      assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), 'https://32carwash.com/privacidad')

      for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 860 })
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `política sin overflow a ${width}px`)
        await page.screenshot({ path: `output/playwright/privacy-${mode}-${width}.png` })
      }
      assert.deepEqual(violations, [], 'sin infracciones CSP')
      assert.deepEqual(failures, [], 'sin errores de consola o página')
      await page.close()

      const expired = await browser.newPage()
      await mapProductionOrigin(expired, url)
      await expired.addInitScript(() => localStorage.setItem('32carwash-cookie-consent', JSON.stringify({ version: 1, decidedAt: '2020-01-01T00:00:00.000Z', expiresAt: '2020-02-01T00:00:00.000Z', necessary: true, analytics: true, advertising: false })))
      const expiredLoads = []
      await expired.route('https://www.googletagmanager.com/**', route => { expiredLoads.push(route.request().url()); return route.fulfill({ body: '' }) })
      await expired.goto(baseUrl, { waitUntil: 'networkidle' })
      assert.equal(await expired.locator('.cookie-banner').count(), 1, 'consentimiento vencido solicita otra decisión')
      assert.deepEqual(expiredLoads, [], 'consentimiento vencido no habilita Analytics')
      await expired.close()

      const noStorage = await browser.newPage()
      await mapProductionOrigin(noStorage, url)
      await noStorage.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('storage unavailable') } })
      const storageLoads = []
      await noStorage.route('https://www.googletagmanager.com/**', route => { storageLoads.push(route.request().url()); return route.fulfill({ body: '' }) })
      await noStorage.goto(baseUrl, { waitUntil: 'networkidle' })
      await noStorage.getByRole('button', { name: 'Aceptar todas', exact: true }).click()
      await noStorage.waitForTimeout(100)
      assert.deepEqual(storageLoads, [], 'si localStorage falla Analytics sigue bloqueado')
      await noStorage.close()

      const noJs = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 360, height: 800 } })
      await mapProductionOrigin(noJs, url)
      await noJs.goto(`${baseUrl}/privacidad`, { waitUntil: 'networkidle' })
      assert.equal(await noJs.locator('h1').innerText(), 'Política de privacidad')
      assert.equal(await noJs.locator('.cookie-banner').count(), 1)
      assert.equal(await noJs.locator('a[href="/"]').count(), 1)
      await noJs.close()
      report.push({ mode, consent: true, privacy: true, responsive: true, noJavaScript: true })
      console.log(`PASS: privacidad, consentimiento y responsive (${mode})`)
    } finally {
      await new Promise(done => server.close(done))
    }
  }
  await writeFile('output/playwright/privacy.json', `${JSON.stringify(report, null, 2)}\n`)
} finally {
  await browser.close()
}
