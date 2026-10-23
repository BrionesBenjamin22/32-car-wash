import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

// Ejecutar con un módulo Playwright temporal; no agrega dependencias al sitio.
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:5173';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
const artifacts = 'tests/artifacts';
await mkdir(artifacts, { recursive: true });
const failures = [];
try {
  const verifyMapLoading = process.argv.includes('--map-loading');
  for (const width of verifyMapLoading ? [] : [360, 768, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: true });
    const page = await context.newPage();
    page.on('pageerror', error => failures.push(error.message));
    // El proveedor se verifica por separado; los checks de UI usan un iframe determinista.
    await page.route('https://maps.google.com/maps?**', route => route.fulfill({
      contentType: 'text/html', body: '<html lang="es"><body style="margin:0;background:#dce3db;padding:24px;font:16px sans-serif">Vista previa simulada para verificación de UI</body></html>',
    }));
    await page.goto(base);
    await page.locator('h1').waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator('#resultados, #quien-soy, a[href="#resultados"], a[href="#quien-soy"]').count(), 0);
    assert.equal(await page.locator('#ubicacion-maps-link').getAttribute('href'), 'https://maps.app.goo.gl/QWCRpRh4gGLrhzm88');
    assert.match(await page.locator('#servicio').innerText(), /15\.000/);
    assert.match(await page.locator('#ubicacion').innerText(), /9 a 19/);
    assert.equal(await page.locator('.hero-tagline').innerText(), 'En 32 lavamos tu auto al detalle');
    assert.equal(await page.locator('.hero-frase').innerText(), 'Lavadero artesanal, hacemos que valga el precio');
    assert.equal(await page.locator('main section').last().getAttribute('id'), 'productos');
    assert.equal(await page.locator('main footer').count(), 0);
    const copy = await page.locator('.location-copy').boundingBox();
    const mapPanel = await page.locator('#ubicacion .business-map').boundingBox();
    assert.equal(await page.locator('.location-copy > *').count(), 3);
    if (width > 700) assert.ok(mapPanel.x >= copy.x + copy.width, 'mapa a la derecha');
    else assert.ok(mapPanel.y >= copy.y + copy.height, 'mapa debajo en móvil');
    const preview = page.locator('#ubicacion iframe.map-preview');
    assert.equal(await preview.count(), 1);
    assert.match(await preview.getAttribute('src'), /q=-34\.8919343%2C-57\.9590854/);
    assert.equal(await preview.getAttribute('loading'), 'lazy');
    assert.equal(await preview.getAttribute('tabindex'), '-1');
    assert.equal(await preview.evaluate(node => getComputedStyle(node).pointerEvents), 'none');
    assert.equal(await page.locator('#contacto h2').innerText(), 'Felipe Kaisser');
    assert.equal(await page.locator('.contact-experience').innerText(), '3 años de experiencia en el rubro');
    assert.equal(await page.locator('.contact-channels li').count(), 4);
    assert.equal(await page.locator('.contact-channels a').count(), 0);
    assert.equal(await page.getByRole('button', { name: 'Consultar disponibilidad' }).isDisabled(), true);
    assert.equal(await page.locator('.hero-service-link').getAttribute('href'), '#servicio');
    assert.equal(await page.locator('.hero-service-link').evaluate(node => node.classList.contains('btn')), false);
    assert.ok(await page.locator('#ubicacion .icon[aria-hidden="true"]').count() >= 3);

    assert.equal(await page.locator('img').evaluateAll(images => images.every(img => img.complete && img.naturalWidth > 0)), true);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `published overflow ${width}`);
    // Detectar elementos fuera del viewport incluso con overflow-x: clip.
    assert.deepEqual(await page.locator('main *').evaluateAll(nodes => nodes.filter(node => {
      const rect = node.getBoundingClientRect();
      return rect.width && (rect.left < -1 || rect.right > innerWidth + 1);
    }).map(node => node.className)), [], `published clipped content ${width}`);
    await page.locator('#ubicacion').screenshot({ path: `${artifacts}/location-${width}.png` });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `${artifacts}/published-${width}.png`, fullPage: true });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.keyboard.press('Tab');
    assert.equal(await page.locator('.skip-link').evaluate(node => node === document.activeElement), true);
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('main').evaluate(node => node === document.activeElement), true);
    if (width < 901) {
      await page.getByRole('button', { name: 'Abrir menú' }).click();
      await page.getByRole('navigation').getByRole('link', { name: 'Servicio', exact: true }).focus();
      await page.keyboard.press('Escape');
      assert.equal(await page.getByRole('button', { name: 'Abrir menú' }).getAttribute('aria-expanded'), 'false');
      assert.equal(await page.getByRole('button', { name: 'Abrir menú' }).evaluate(node => node === document.activeElement), true);
      assert.equal(await page.getByRole('navigation').isVisible(), false);
    }
    for (const [preference, expected] of [['no-preference', 'smooth'], ['reduce', 'instant']]) {
      await page.emulateMedia({ reducedMotion: preference });
      await page.goto(base);
      await page.evaluate(() => {
        const original = Element.prototype.scrollIntoView;
        Element.prototype.scrollIntoView = function (options) {
          if (this.id === 'servicio') document.documentElement.dataset.scrollBehavior = options.behavior;
          return original.call(this, options);
        };
      });
      await page.getByRole('link', { name: 'Ver servicio', exact: true }).click();
      assert.equal(await page.locator('html').getAttribute('data-scroll-behavior'), expected);
      assert.equal(await page.locator('#servicio').evaluate(node => node === document.activeElement), true);
      await page.waitForFunction(() => Math.abs(document.getElementById('servicio').getBoundingClientRect().top - 96) < 2);
    }
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(`${base}/tests/fixtures/`);
    await page.getByRole('status').waitFor();
    assert.equal(await page.getByTestId('fixture-validation').innerText(), 'validation-ok');
    const carousel = page.getByRole('region', { name: 'Trabajos antes y después' });
    assert.equal(await carousel.locator('.work-card:not([inert])').count(), 1);
    assert.equal(await carousel.locator('.work-card:not([inert]) img').count(), 2);
    await page.getByRole('button', { name: 'Trabajo siguiente' }).click();
    assert.match(await page.getByRole('status').innerText(), /2 \/ 4/);
    await carousel.focus();
    await page.keyboard.press('ArrowRight');
    assert.match(await page.getByRole('status').innerText(), /3 \/ 4/);
    await page.keyboard.press('ArrowLeft');
    assert.match(await page.getByRole('status').innerText(), /2 \/ 4/);
    await carousel.locator('.work-stack').dispatchEvent('touchstart', { touches: [{ identifier: 1, clientX: 260, clientY: 200 }] });
    await carousel.locator('.work-stack').dispatchEvent('touchend', { changedTouches: [{ identifier: 1, clientX: 80, clientY: 210 }] });
    assert.match(await page.getByRole('status').innerText(), /3 \/ 4/);
    await carousel.locator('.work-stack').dispatchEvent('touchstart', { touches: [{ identifier: 1, clientX: 260, clientY: 200 }] });
    await carousel.locator('.work-stack').dispatchEvent('touchend', { changedTouches: [{ identifier: 1, clientX: 180, clientY: 500 }] });
    assert.match(await page.getByRole('status').innerText(), /3 \/ 4/);
    assert.equal(await carousel.locator('.work-stack').evaluate(node => getComputedStyle(node).touchAction), 'pan-y pinch-zoom');
    assert.equal(await page.locator('#quien-soy img').count(), 0);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `fixture overflow ${width}`);
    await page.waitForFunction(() => document.querySelector('.work-card:not([inert])')?.style.transform === 'none');
    await page.screenshot({ path: `${artifacts}/carousel-${width}.png`, fullPage: true });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    await page.locator('.reduced-motion').waitFor();
    assert.equal(await carousel.locator('.work-stack').evaluate(node => getComputedStyle(node).perspective), 'none');
    await page.getByRole('button', { name: 'Trabajo siguiente' }).click();
    assert.match(await page.getByRole('status').innerText(), /2 \/ 4/);
    await page.screenshot({ path: `${artifacts}/reduced-motion-${width}.png`, fullPage: true });
    await page.goto(`${base}/tests/fixtures/?mode=single`);
    await page.getByRole('status').waitFor();
    assert.equal(await page.locator('.work-controls button').count(), 0);
    await page.goto(`${base}/tests/fixtures/?mode=empty`);
    await page.getByTestId('fixture-validation').waitFor();
    assert.equal(await page.locator('#resultados').count(), 0);
    await page.goto(`${base}/tests/fixtures/?mode=invalid-url`);
    assert.equal(await page.locator('#ubicacion-maps-link').count(), 0);
    await page.goto(`${base}/tests/fixtures/?mode=valid-url`);
    await page.locator('#ubicacion-maps-link').waitFor();
    await page.goto(`${base}/tests/fixtures/?mode=contact-configured`);
    await page.locator('#contact-instagram').waitFor();
    assert.equal(await page.locator('.contact-channels a').count(), 4);
    assert.match(await page.locator('#contacto-cta-wa').getAttribute('href'), /^https:\/\/wa\.me\/12345678\?text=/);
    assert.equal(await page.locator('#contact-facebook').getAttribute('href'), 'https://www.facebook.com/fixture_only');
    assert.equal(await page.locator('#contact-email').getAttribute('href'), 'mailto:fixture%40example.test');
    await page.goto(`${base}/tests/fixtures/?mode=contact-invalid`);
    await page.getByRole('button', { name: 'Consultar disponibilidad' }).waitFor();
    assert.equal(await page.locator('.contact-channels a').count(), 0);
    assert.equal(await page.getByRole('button', { name: 'Consultar disponibilidad' }).isDisabled(), true);
    // Fallo del proveedor simulado: no se contacta a Google con datos de prueba.
    await page.route('https://maps.googleapis.com/**', route => route.abort());
    await page.goto(`${base}/tests/fixtures/?mode=map-error`);
    await page.getByRole('status').filter({ hasText: 'Lo sentimos' }).waitFor();
    await context.close();
    console.log(`PASS ${width}px: publicado, teclado, carrusel, gestos, movimiento reducido, datos incompletos y error de mapa`);
  }
  if (verifyMapLoading) {
    // Ejecutar Vite con una clave sintética de entorno. Nunca llamar a Google.
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    let sdkRequests = 0;
    page.on('pageerror', error => failures.push(error.message));
    await page.route('https://maps.googleapis.com/**', route => {
      sdkRequests += 1;
      return route.abort();
    });
    await page.goto(base);
    await page.locator('.hero-photo img').waitFor();
    assert.equal(sdkRequests, 0, 'El SDK no debe cargarse al abrir la página');
    assert.equal(await page.locator('.map-fallback').count(), 0, 'Este modo requiere una clave sintética en Vite');
    await page.locator('#ubicacion').scrollIntoViewIfNeeded();
    await page.getByRole('status').filter({ hasText: 'Lo sentimos' }).waitFor();
    assert.equal(sdkRequests, 1, 'El SDK se solicita solo al acercarse al mapa');
    assert.equal(await page.locator('#ubicacion-maps-link').getAttribute('href'), 'https://maps.app.goo.gl/QWCRpRh4gGLrhzm88');
    assert.match(await page.locator('.location-copy').innerText(), /9 a 19/);
    await page.close();
    console.log('PASS mapa: carga diferida con la librería, solicitud bloqueada y fallback de error');
  }
  assert.deepEqual(failures, [], 'Errores de ejecución en navegador');
} finally { await browser.close(); }
