export type CatalogVariant = {
  id: string
  name: string
  price: number
  promotionalPrice: number | null
  available: boolean
}

export type CatalogProduct = {
  id: string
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

export type CatalogResponse = {
  products: CatalogProduct[]
  categories: string[]
  fetchedAt: string
}
