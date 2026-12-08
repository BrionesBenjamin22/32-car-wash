import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

// Ejecutar con un módulo Playwright disponible temporalmente, sin agregar dependencias a la plantilla.
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:5173';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
const artifacts = 'tests/artifacts';
await mkdir(artifacts, { recursive: true });
const failures = [];
try {
  for (const width of [360, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.on('pageerror', error => failures.push(`pageerror ${width}: ${error.message}`));
    page.on('console', message => {
      if (message.type() === 'error') failures.push(`console ${width}: ${message.text()}`);
    });
    page.on('requestfailed', request => failures.push(`requestfailed ${width}: ${request.url()} (${request.failure()?.errorText})`));
    page.on('response', response => {
      if (response.status() >= 400) failures.push(`HTTP ${response.status()} ${width}: ${response.url()}`);
    });

    await page.goto(base, { waitUntil: 'networkidle' });
    assert.equal(await page.locator('h1').innerText(), 'Proyecto preparado para tu próxima landing');
    assert.equal(await page.title(), 'Proyecto preparado para tu próxima landing');
    assert.equal(await page.locator('html').getAttribute('lang'), 'es');
    assert.match(await page.locator('meta[name="description"]').getAttribute('content'), /landing/i);
    assert.equal(await page.locator('link[rel="icon"]').getAttribute('href'), '/favicon.svg');
    assert.equal(await page.locator('main').count(), 1);
    assert.equal(await page.locator('main *').count(), 1, 'solo debe mostrarse el encabezado principal');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `overflow horizontal en ${width}px`);
    await page.screenshot({ path: `${artifacts}/landing-${width}.png`, fullPage: true });
    await page.close();
  }
  assert.deepEqual(failures, [], 'Errores de consola, ejecución, red o HTTP');
  console.log('PASS: encabezado, metadatos, favicon, recursos y layout responsive en 360 y 1440 px');
} finally {
  await browser.close();
}
