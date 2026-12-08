import test from 'node:test'
import assert from 'node:assert/strict'
import { createCatalogResponse, normalizeProduct, plainText } from '../backend/src/catalog/model.js'
import { CatalogConfigurationError, getCatalog, resetCatalogCache, TiendanubeError } from '../backend/src/catalog/service.js'
import catalogController from '../backend/src/catalog/controller.js'

const env = {
  TIENDANUBE_STORE_ID: '123456',
  TIENDANUBE_ACCESS_TOKEN: 'private-test-token',
  TIENDANUBE_STORE_URL: 'https://32carwash.mitiendanube.com/',
  TIENDANUBE_USER_AGENT: '32 CarWash (dev@example.test)',
}

function product(overrides = {}) {
  return {
    id: 1,
    name: { es: 'Kit de prueba' },
    description: { es: '<p>Descripción <strong>clara</strong></p><script>alert(1)</script>' },
    canonical_url: 'https://32carwash.mitiendanube.com/productos/kit-prueba/',
    published: true,
    visibility: 'visible',
    categories: [{ name: { es: 'Combos' } }],
    images: [{ src: 'https://cdn.example.test/kit.webp' }],
    variants: [
      { id: 11, price: '1200.00', promotional_price: '1000.00', stock_management: true, stock: 4, values: [{ es: 'Simple' }] },
      { id: 12, price: '1500.00', promotional_price: null, stock_management: true, stock: 0, values: [{ es: 'Doble' }] },
    ],
    ...overrides,
  }
}

function jsonResponse(body, status = 200) {
  return { ok: status >= 200 && status < 300, status, json: async () => body }
}

test('limpia HTML y descarta bloques ejecutables', () => {
  assert.equal(plainText('<p>Hola &amp; chau</p><script>alert(1)</script><img src=x onerror=run()>'), 'Hola & chau')
})

test('normaliza variantes, promoción, disponibilidad, moneda y categoría', () => {
  const normalized = normalizeProduct(product(), { storeUrl: env.TIENDANUBE_STORE_URL, currency: 'ARS' })
  assert.equal(normalized.name, 'Kit de prueba')
  assert.equal(normalized.description, 'Descripción clara')
  assert.equal(normalized.price, 1000)
  assert.equal(normalized.priceMax, 1500)
  assert.equal(normalized.regularPrice, 1200)
  assert.equal(normalized.hasPriceRange, true)
  assert.equal(normalized.hasDiscount, true)
  assert.equal(normalized.available, true)
  assert.equal(normalized.currency, 'ARS')
  assert.deepEqual(normalized.categories, ['Combos'])
  assert.equal(normalizeProduct(product({ visibility: 'unlisted', published: false }), { storeUrl: env.TIENDANUBE_STORE_URL }), null)
  assert.equal(normalizeProduct(product({ visibility: 'hidden' }), { storeUrl: env.TIENDANUBE_STORE_URL }), null)
})

test('marca rango cuando precios finales de variantes difieren', () => {
  const normalized = normalizeProduct(product({
    variants: [
      { id: 11, price: '1000', promotional_price: '800', stock_management: false },
      { id: 12, price: '1000', promotional_price: '900', stock_management: false },
    ],
  }), { storeUrl: env.TIENDANUBE_STORE_URL })
  assert.equal(normalized.hasPriceRange, true)
  assert.equal(normalized.price, 800)
  assert.equal(normalized.priceMax, 900)
})

test('omite enlace comercial que no use HTTPS o el dominio de la tienda', () => {
  assert.equal(normalizeProduct(product({ canonical_url: 'https://attacker.example/x' }), { storeUrl: env.TIENDANUBE_STORE_URL }).url, null)
  assert.equal(normalizeProduct(product({ images: [{ src: 'javascript:alert(1)' }] }), { storeUrl: env.TIENDANUBE_STORE_URL }).image, null)
})

test('construye la ficha con /productos/{handle}/ cuando falta canonical_url', () => {
  const normalized = normalizeProduct(product({ canonical_url: undefined, url: undefined, handle: { es: 'kit-prueba' } }), { storeUrl: env.TIENDANUBE_STORE_URL })
  assert.equal(normalized.url, 'https://32carwash.mitiendanube.com/productos/kit-prueba/')
})

test('recorre páginas completas y obtiene moneda oficial de la tienda', async () => {
  resetCatalogCache()
  const calls = []
  const fetchImpl = async input => {
    const url = new URL(input)
    calls.push(url)
    if (url.pathname.endsWith('/store')) return jsonResponse({ main_currency: 'ARS' })
    const page = Number(url.searchParams.get('page'))
    return jsonResponse(page === 1 ? Array.from({ length: 200 }, (_, index) => product({ id: index + 1 })) : [product({ id: 201 })])
  }
  const result = await getCatalog({ env, fetchImpl, now: () => 1000 })
  assert.equal(result.products.length, 201)
  assert.deepEqual(result.categories, ['Combos'])
  assert.equal(result.products[0].currency, 'ARS')
  assert.equal(calls.some(url => url.searchParams.get('page') === '2' && url.searchParams.get('per_page') === '200' && url.searchParams.get('visibility') === 'visible'), true)
  assert.equal(calls.some(url => url.pathname.endsWith('/store')), true)
})

test('usa caché de cinco minutos y vuelve a consultar al vencer', async () => {
  resetCatalogCache()
  let now = 1000
  let productRequests = 0
  const fetchImpl = async input => {
    if (String(input).endsWith('/store')) return jsonResponse({ main_currency: 'ARS' })
    productRequests += 1
    return jsonResponse([])
  }
  await getCatalog({ env, fetchImpl, now: () => now })
  await getCatalog({ env, fetchImpl, now: () => now + 299999 })
  assert.equal(productRequests, 1)
  await getCatalog({ env, fetchImpl, now: () => now + 300001 })
  assert.equal(productRequests, 2)
})

test('no solicita la API sin configuración completa', async () => {
  await assert.rejects(getCatalog({ env: {}, fetchImpl: async () => { throw new Error('no debía consultar') } }), CatalogConfigurationError)
})

test('rechaza respuestas de productos que no sean listas', async () => {
  resetCatalogCache()
  const fetchImpl = async input => String(input).endsWith('/store') ? jsonResponse({ main_currency: 'ARS' }) : jsonResponse({ products: [] })
  await assert.rejects(getCatalog({ env, fetchImpl }), /no es una lista/)
})

test('la ruta sanitiza errores del proveedor y limita métodos', async () => {
  const headers = new Map()
  const state = { code: 200, body: null }
  const response = {
    setHeader: (key, value) => headers.set(key, value),
    status(code) { state.code = code; return this },
    json(body) { state.body = body; return this },
  }
  await catalogController({ method: 'GET' }, response, { getCatalog: async () => { throw new TiendanubeError(401) } })
  assert.equal(state.code, 502)
  assert.equal(state.body.error, 'CATALOG_UNAVAILABLE')
  assert.doesNotMatch(JSON.stringify(state.body), /token|401/i)
  assert.equal(headers.get('Cache-Control'), 'no-store')
  await catalogController({ method: 'POST' }, response)
  assert.equal(state.code, 405)
  assert.equal(headers.get('Allow'), 'GET')
})
