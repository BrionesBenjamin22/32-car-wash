import { details } from '../catalog/details'
import type { CatalogProduct } from '../catalog/types'
import { enableAnalytics, readConsent } from '../privacy/consent'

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

function productItem(product: CatalogProduct): AnalyticsItem {
  return {
    item_id: product.id,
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

function pushEvent(event: string, params: Record<string, unknown>) {
  if (!canMeasure()) return false
  enableAnalytics()
  if (!canMeasure()) return false
  window.dataLayer?.push({ ecommerce: null })
  window.dataLayer?.push({ event, ...params })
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

export function trackTiendanubeClick(product: CatalogProduct | null, context: StoreContext) {
  pushEvent('click_tiendanube', {
    destination: 'tiendanube',
    ...(product ? { ecommerce: { currency: 'ARS', value: product.price, items: [productItem(product)] } } : {}),
    section: context.section,
    button_location: context.buttonLocation,
  })
}
