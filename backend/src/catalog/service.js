import { createCatalogResponse } from './model.js'

const API_VERSION = '2025-03'
const PAGE_SIZE = 200
const CACHE_TTL_MS = 5 * 60 * 1000
let cached = null
let cacheExpiresAt = 0
let inflight = null

export class CatalogConfigurationError extends Error {}
export class TiendanubeError extends Error {
  constructor(status) {
    super(`Tiendanube respondió con estado ${status}`)
    this.status = status
  }
}

function configFromEnv(env = process.env) {
  const storeId = env.TIENDANUBE_STORE_ID?.trim()
  const token = env.TIENDANUBE_ACCESS_TOKEN?.trim()
  const storeUrl = env.TIENDANUBE_STORE_URL?.trim()
  const userAgent = env.TIENDANUBE_USER_AGENT?.trim()
  if (!storeId || !token || !storeUrl || !userAgent) throw new CatalogConfigurationError('Faltan variables privadas requeridas para la integración con Tiendanube')
  let parsedStoreUrl
  try { parsedStoreUrl = new URL(storeUrl) } catch { throw new CatalogConfigurationError('TIENDANUBE_STORE_URL no es una URL válida') }
  if (parsedStoreUrl.protocol !== 'https:') throw new CatalogConfigurationError('TIENDANUBE_STORE_URL debe usar HTTPS')
  if (!/^\d+$/.test(storeId) || !/^[\w .()<>@+-]{5,160}$/.test(userAgent)) throw new CatalogConfigurationError('La configuración de Tiendanube no es válida')
  return { storeId, token, storeUrl: parsedStoreUrl.origin, userAgent }
}

async function fetchPublishedProducts(config, fetchImpl) {
  const products = []
  for (let page = 1; page <= 1000; page += 1) {
    const url = new URL(`https://api.tiendanube.com/${API_VERSION}/${config.storeId}/products`)
    url.searchParams.set('visibility', 'visible')
    url.searchParams.set('page', String(page))
    url.searchParams.set('per_page', String(PAGE_SIZE))
    const response = await fetchImpl(url, {
      headers: {
        Authorization: `bearer ${config.token}`,
        'User-Agent': config.userAgent,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(12000),
    })
    if (!response.ok) throw new TiendanubeError(response.status)
    const body = await response.json()
    if (!Array.isArray(body)) throw new Error('La respuesta de productos de Tiendanube no es una lista')
    products.push(...body)
    if (body.length < PAGE_SIZE) return products
  }
  throw new Error('La paginación de Tiendanube superó el máximo de seguridad')
}

async function fetchStore(config, fetchImpl) {
  const response = await fetchImpl(`https://api.tiendanube.com/${API_VERSION}/${config.storeId}/store`, {
    headers: {
      Authorization: `bearer ${config.token}`,
      'User-Agent': config.userAgent,
      Accept: 'application/json',
    },
    signal: AbortSignal.timeout(12000),
  })
  if (!response.ok) throw new TiendanubeError(response.status)
  const store = await response.json()
  if (!store || typeof store !== 'object' || typeof store.main_currency !== 'string' || !/^[A-Z]{3}$/.test(store.main_currency)) throw new Error('La respuesta de tienda no contiene una moneda válida')
  return store
}

export async function getCatalog({ env = process.env, fetchImpl = fetch, now = Date.now } = {}) {
  if (cached && now() < cacheExpiresAt) return cached
  if (inflight) return inflight
  inflight = (async () => {
    const config = configFromEnv(env)
    const [rawProducts, store] = await Promise.all([fetchPublishedProducts(config, fetchImpl), fetchStore(config, fetchImpl)])
    const result = createCatalogResponse(rawProducts, { storeUrl: config.storeUrl, currency: store.main_currency })
    cached = result
    cacheExpiresAt = now() + CACHE_TTL_MS
    return result
  })()
  try { return await inflight } finally { inflight = null }
}

export function resetCatalogCache() {
  cached = null
  cacheExpiresAt = 0
  inflight = null
}
