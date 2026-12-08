import type { CatalogResponse } from './types'

export class CatalogRequestError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'CatalogRequestError'
  }
}

function isMoney(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

function isSafeHttpUrl(value: unknown, allowLocalPath = false): value is string {
  if (typeof value !== 'string') return false
  if (allowLocalPath && value.startsWith('/') && !value.startsWith('//')) return true
  try {
    const url = new URL(value)
    return url.protocol === 'https:'
  } catch {
    return false
  }
}

function isCatalogProduct(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false
  const product = value as Record<string, unknown>
  return typeof product.id === 'string' && product.id.length > 0
    && typeof product.name === 'string' && product.name.length > 0
    && typeof product.description === 'string'
    && (product.image === null || isSafeHttpUrl(product.image, true))
    && Array.isArray(product.images) && product.images.every(image => isSafeHttpUrl(image, true))
    && (product.url === null || isSafeHttpUrl(product.url))
    && Array.isArray(product.categories) && product.categories.every(category => typeof category === 'string')
    && typeof product.currency === 'string' && /^[A-Z]{3}$/.test(product.currency)
    && isMoney(product.price) && isMoney(product.priceMax) && isMoney(product.regularPrice) && isMoney(product.regularPriceMax)
    && typeof product.hasPriceRange === 'boolean' && typeof product.hasDiscount === 'boolean' && typeof product.available === 'boolean'
    && Array.isArray(product.variants) && product.variants.every(variant => {
      if (!variant || typeof variant !== 'object') return false
      const item = variant as Record<string, unknown>
      return typeof item.id === 'string' && item.id.length > 0
        && typeof item.name === 'string'
        && isMoney(item.price)
        && (item.promotionalPrice === null || isMoney(item.promotionalPrice))
        && typeof item.available === 'boolean'
    })
}

function isCatalogResponse(value: unknown): value is CatalogResponse {
  if (!value || typeof value !== 'object') return false
  const data = value as Record<string, unknown>
  return Array.isArray(data.products) && data.products.every(isCatalogProduct)
    && Array.isArray(data.categories) && data.categories.every(category => typeof category === 'string')
    && typeof data.fetchedAt === 'string' && Number.isFinite(Date.parse(data.fetchedAt))
}

export async function fetchCatalog(signal?: AbortSignal): Promise<CatalogResponse> {
  let response: Response
  try {
    response = await fetch('/api/v1/catalog', { headers: { Accept: 'application/json' }, signal })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new CatalogRequestError('¡Lo sentimos! No pudimos recuperar los productos. Intentá nuevamente')
  }
  if (!response.ok) throw new CatalogRequestError('¡Lo sentimos! No pudimos recuperar los productos. Intentá nuevamente')
  try {
    const data: unknown = await response.json()
    if (!isCatalogResponse(data)) throw new Error('Formato inválido')
    return data
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new CatalogRequestError('¡Lo sentimos! No pudimos recuperar los productos. Intentá nuevamente')
  }
}
