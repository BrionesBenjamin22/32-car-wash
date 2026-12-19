import { details } from '../catalog/details'
import type { CatalogProduct } from '../catalog/types'
import { enableAnalytics, readConsent } from '../privacy/consent'
import type { MouseEvent as ReactMouseEvent } from 'react'

type StoreContext = {
  section: string
  buttonLocation: string
}

type ProductContext = StoreContext & {
  itemListName?: string
  itemListId?: string
}

type AnalyticsItem = {
  item_id: string
  item_name: string
  item_category: string
  price: number
  currency: 'ARS'
}

declare global {
  interface Window {
    dataLayer?: unknown[]
  }
}

const sentProductViews = new Set<string>()
const pendingTiendanubeLinks = new WeakSet<HTMLAnchorElement>()
const analyticsBatchWait = 5500
const navigationTimeout = 6000

function productItem(product: CatalogProduct): AnalyticsItem {
  return {
    item_id: product.tiendanubeVariantId,
    item_name: product.name,
    item_category: product.categories.join(', '),
    price: product.price,
    currency: 'ARS',
  }
}

function canMeasure() {
  return typeof window !== 'undefined'
    && window.location.protocol === 'https:'
    && window.location.hostname === '32carwash.com'
    && document.documentElement.dataset.analyticsEnabled === 'true'
    && readConsent()?.analytics === true
}

function pushEvent(event: string, params: Record<string, unknown>, callback?: () => void) {
  if (!canMeasure()) return false
  enableAnalytics()
  if (!canMeasure()) return false
  window.dataLayer?.push({ ecommerce: null })
  window.dataLayer?.push({ event, ...params, ...(callback ? { eventCallback: callback, eventTimeout: analyticsBatchWait } : {}) })
  return true
}

export function trackViewItem(product: CatalogProduct) {
  const key = `${window.location.pathname}:${product.id}`
  if (sentProductViews.has(key)) return
  if (pushEvent('view_item', {
    ecommerce: { currency: 'ARS', value: product.price, items: [productItem(product)] },
    section: 'ficha',
    button_location: 'ficha_producto',
  })) sentProductViews.add(key)
}

export function trackCurrentProductView() {
  const detail = details.find(item => item.path === window.location.pathname)
  if (detail) trackViewItem(detail.product)
}

export function trackSelectItem(product: CatalogProduct, context: ProductContext) {
  pushEvent('select_item', {
    item_list_name: context.itemListName ?? 'Catálogo',
    item_list_id: context.itemListId ?? 'catalogo',
    ecommerce: {
      item_list_name: context.itemListName ?? 'Catálogo',
      item_list_id: context.itemListId ?? 'catalogo',
      items: [productItem(product)],
    },
    section: context.section,
    button_location: context.buttonLocation,
  })
}

export function trackTiendanubeClick(event: ReactMouseEvent<HTMLAnchorElement>, product: CatalogProduct | null, context: StoreContext) {
  const link = event.currentTarget
  const nativeNavigation = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
    && (!link.target || link.target === '_self') && !link.hasAttribute('download')
  if (nativeNavigation && pendingTiendanubeLinks.has(link)) {
    event.preventDefault()
    return
  }
  if (!nativeNavigation || !canMeasure()) {
    pushEvent('click_tiendanube', {
      destination: 'tiendanube',
      ...(product ? { product_id: product.tiendanubeVariantId, ecommerce: { currency: 'ARS', value: product.price, items: [productItem(product)] } } : {}),
      section: context.section,
      button_location: context.buttonLocation,
    })
    return
  }

  event.preventDefault()
  pendingTiendanubeLinks.add(link)
  const clickedAt = performance.now()
  let navigated = false
  let batchTimer: number | undefined
  const navigate = () => {
    if (navigated) return
    navigated = true
    pendingTiendanubeLinks.delete(link)
    window.clearTimeout(fallback)
    window.clearTimeout(batchTimer)
    window.setTimeout(() => window.location.assign(link.href), 0)
  }
  const fallback = window.setTimeout(navigate, navigationTimeout)
  const waitForBatch = () => {
    if (navigated || batchTimer !== undefined) return
    // GTM completes its tag before GA4 flushes its outgoing event batch.
    batchTimer = window.setTimeout(navigate, Math.max(0, analyticsBatchWait - (performance.now() - clickedAt)))
  }
  const accepted = pushEvent('click_tiendanube', {
    destination: 'tiendanube',
    ...(product ? { product_id: product.tiendanubeVariantId, ecommerce: { currency: 'ARS', value: product.price, items: [productItem(product)] } } : {}),
    section: context.section,
    button_location: context.buttonLocation,
  }, waitForBatch)
  if (!accepted) {
    navigate()
    return
  }
}
