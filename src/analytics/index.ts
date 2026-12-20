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
let pendingProductSelection = false
const analyticsBatchWait = 5500
const navigationTimeout = 6000

function deferSameTabNavigation(event: ReactMouseEvent<HTMLAnchorElement>, send: (callback: () => void) => boolean, isSelection = false) {
  const link = event.currentTarget
  const nativeNavigation = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
    && (!link.target || link.target === '_self') && !link.hasAttribute('download')
  if (!nativeNavigation || !canMeasure()) return false
  if (pendingTiendanubeLinks.has(link) || (isSelection && pendingProductSelection)) {
    event.preventDefault()
    return true
  }
  event.preventDefault()
  const clickedAt = performance.now()
  let navigated = false
  let batchTimer: number | undefined
  const navigate = () => {
    if (navigated) return
    navigated = true
    pendingTiendanubeLinks.delete(link)
    if (isSelection) pendingProductSelection = false
    window.clearTimeout(fallback)
    window.clearTimeout(batchTimer)
    window.setTimeout(() => window.location.assign(link.href), 0)
  }
  const fallback = window.setTimeout(navigate, navigationTimeout)
  const waitForBatch = () => {
    if (navigated || batchTimer !== undefined) return
    batchTimer = window.setTimeout(navigate, Math.max(0, analyticsBatchWait - (performance.now() - clickedAt)))
  }
  pendingTiendanubeLinks.add(link)
  if (isSelection) pendingProductSelection = true
  if (!send(waitForBatch)) navigate()
  return true
}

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

export function trackSelectItem(event: ReactMouseEvent<HTMLAnchorElement>, product: CatalogProduct, context: ProductContext) {
  const send = (callback?: () => void) => pushEvent('select_item', {
    item_list_name: context.itemListName ?? 'Catálogo',
    item_list_id: context.itemListId ?? 'catalogo',
    ecommerce: {
      item_list_name: context.itemListName ?? 'Catálogo',
      item_list_id: context.itemListId ?? 'catalogo',
      items: [productItem(product)],
    },
    section: context.section,
    button_location: context.buttonLocation,
  }, callback)
  if (!deferSameTabNavigation(event, callback => send(callback), true)) send()
}

export function trackTiendanubeClick(event: ReactMouseEvent<HTMLAnchorElement>, product: CatalogProduct | null, context: StoreContext) {
  const link = event.currentTarget
  const nativeNavigation = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
    && (!link.target || link.target === '_self') && !link.hasAttribute('download')
  const send = (callback?: () => void) => pushEvent('click_tiendanube', {
    destination: 'tiendanube',
    ...(product ? { product_id: product.tiendanubeVariantId, ecommerce: { currency: 'ARS', value: product.price, items: [productItem(product)] } } : {}),
    section: context.section,
    button_location: context.buttonLocation,
  }, callback)
  if (nativeNavigation && pendingTiendanubeLinks.has(link)) {
    event.preventDefault()
    return
  }
  if (!nativeNavigation || !canMeasure()) {
    send()
    return
  }

  if (!deferSameTabNavigation(event, callback => send(callback))) send()
}
