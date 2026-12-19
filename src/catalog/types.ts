export type CatalogVariant = {
  id: string
  name: string
  price: number
  promotionalPrice: number | null
  available: boolean
}

export type CatalogProduct = {
  id: string
  /** Tiendanube variant identifier used as GA4 item_id; kept separate from the local slug. */
  tiendanubeVariantId: string
  brand: string
  name: string
  description: string
  image: string | null
  images: string[]
  imageSourceUrls?: string[]
  url: string | null
  categories: string[]
  currency: string
  price: number
  priceMax: number
  regularPrice: number
  regularPriceMax: number
  hasPriceRange: boolean
  hasDiscount: boolean
  available: boolean
  variants: CatalogVariant[]
}
