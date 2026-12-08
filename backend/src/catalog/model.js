const TEXT_TAGS = /<\/?(br|p|div|li|h[1-6]|ul|ol|section|article|blockquote)[^>]*>/gi
const DROP_BLOCKS = /<(script|style|iframe|object|svg)[^>]*>[\s\S]*?<\/\1\s*>/gi
const TAGS = /<[^>]*>/g
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }

export function localized(value, language = 'es') {
  if (typeof value === 'string') return value
  if (!value || typeof value !== 'object') return ''
  return value[language] || value.es || value.pt || value.en || ''
}

export function plainText(html) {
  if (typeof html !== 'string') return ''
  return html
    .replace(DROP_BLOCKS, ' ')
    .replace(TEXT_TAGS, ' ')
    .replace(TAGS, ' ')
    .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, code) => {
      if (code[0] === '#') {
        const number = code[1]?.toLowerCase() === 'x' ? Number.parseInt(code.slice(2), 16) : Number.parseInt(code.slice(1), 10)
        return Number.isFinite(number) ? String.fromCodePoint(Math.min(number, 0x10ffff)) : ' '
      }
      return ENTITIES[code.toLowerCase()] || ' '
    })
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function secureUrl(value, allowedHosts) {
  if (typeof value !== 'string') return null
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || (allowedHosts?.size && !allowedHosts.has(url.hostname.toLowerCase()))) return null
    return url.toString()
  } catch {
    return null
  }
}

function validMoney(value) {
  if (value === null || value === undefined || value === '') return null
  const amount = Number(value)
  return Number.isFinite(amount) && amount >= 0 ? amount : null
}

export function normalizeProduct(product, { storeUrl, currency = 'ARS' } = {}) {
  if (!product || typeof product !== 'object' || product.published !== true || product.visibility && product.visibility !== 'visible') return null
  const allowedHosts = new Set()
  try { allowedHosts.add(new URL(storeUrl).hostname.toLowerCase()) } catch { /* configured below */ }
  const variants = Array.isArray(product.variants) ? product.variants : []
  const validVariants = variants.map(variant => {
    const price = validMoney(variant?.price)
    const promotionalPrice = validMoney(variant?.promotional_price)
    return {
      id: String(variant?.id ?? ''),
      name: Array.isArray(variant?.values) ? variant.values.map(value => plainText(localized(value))).filter(Boolean).join(' / ') : '',
      price,
      promotionalPrice: promotionalPrice !== null && price !== null && promotionalPrice < price ? promotionalPrice : null,
      available: variant?.stock_management === false || (variant?.stock_management === true && Number(variant?.stock) > 0),
    }
  }).filter(variant => variant.id && variant.price !== null)
  if (!validVariants.length) return null
  const prices = validVariants.map(variant => variant.promotionalPrice ?? variant.price)
  const regularPrices = validVariants.map(variant => variant.price)
  const lowestPricedVariant = validVariants.reduce((lowest, variant) => (variant.promotionalPrice ?? variant.price) < (lowest.promotionalPrice ?? lowest.price) ? variant : lowest)
  const images = (Array.isArray(product.images) ? product.images : [])
    .map(image => secureUrl(image?.src, new Set()))
    .filter(Boolean)
  const categories = (Array.isArray(product.categories) ? product.categories : [])
    .map(category => plainText(localized(category?.name)))
    .filter(Boolean)
  const rawLink = localized(product.canonical_url) || localized(product.url)
  let url = secureUrl(rawLink, allowedHosts)
  if (!url && rawLink && !/^https?:/i.test(rawLink) && allowedHosts.size) {
    try { url = secureUrl(new URL(rawLink, storeUrl).toString(), allowedHosts) } catch { /* invalid store path */ }
  }
  const handle = localized(product.handle)
  if (!url && handle && allowedHosts.size && /^[a-z0-9-]+$/i.test(handle)) {
    url = secureUrl(new URL(`/productos/${handle}/`, storeUrl).toString(), allowedHosts)
  }
  return {
    id: String(product.id),
    name: plainText(localized(product.name)) || 'Producto',
    description: plainText(localized(product.description)),
    image: images[0] || null,
    images,
    url,
    categories: [...new Set(categories)],
    currency,
    price: Math.min(...prices),
    priceMax: Math.max(...prices),
    regularPrice: lowestPricedVariant.price,
    regularPriceMax: Math.max(...regularPrices),
    hasPriceRange: new Set(prices).size > 1,
    hasDiscount: lowestPricedVariant.promotionalPrice !== null,
    available: validVariants.some(variant => variant.available),
    variants: validVariants,
  }
}

export function createCatalogResponse(rawProducts, options = {}) {
  const products = rawProducts.map(product => normalizeProduct(product, options)).filter(Boolean)
  const categories = [...new Set(products.flatMap(product => product.categories))].sort((a, b) => a.localeCompare(b, 'es'))
  return { products, categories, fetchedAt: new Date().toISOString() }
}
