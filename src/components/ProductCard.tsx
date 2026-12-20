import { memo } from 'react'
import type { CatalogProduct } from '../catalog/types'
import { formatPrice } from '../catalog/format'
import { purchaseUrl, details } from '../catalog/details'
import { trackSelectItem, trackTiendanubeClick } from '../analytics'

export const ProductCard = memo(function ProductCard({ product }: { product: CatalogProduct }) {
  const path = details.find(item => item.product.id === product.id)!.path
  const image = product.image
  const maximumWidth = product.categories.includes('Neumáticos') ? 1103 : 800
  const widths = maximumWidth === 1103 ? [400, 640, 800, 1103] : [400, 640, 800]
  const sources = image && !image.includes('/catalog/')
    ? widths.map(width => `${width === maximumWidth ? image : image.replace(/\.webp$/, `-${width}.webp`)} ${width}w`).join(', ')
    : undefined
  return <article className="product-card">
    <a className="product-image" href={path} aria-label={`Ver ficha de ${product.name}`} onClick={event => trackSelectItem(event, product, { section: 'catalogo', buttonLocation: 'imagen_producto' })}>
      {image && <img src={image} srcSet={sources} sizes="(max-width: 700px) 50vw, (max-width: 1000px) 45vw, 30vw" alt={product.name} width="800" height={product.categories.includes('Neumáticos') ? '1034' : '800'} loading="lazy" fetchPriority="low" decoding="async" />}
      {!product.available && <span className="stock-badge">Sin stock</span>}
    </a>
    <div className="product-body">
      <p className="eyebrow">{product.categories.join(' · ')}</p>
      <h3><a href={path} onClick={event => trackSelectItem(event, product, { section: 'catalogo', buttonLocation: 'nombre_producto' })}>{product.name}</a></h3>
      <div className="price-block"><strong>{product.hasPriceRange ? 'Desde ' : ''}{formatPrice(product.price, product.currency)}</strong><span>{product.currency}</span></div>
      <a className="product-detail" href={purchaseUrl(product, 'catalogo')} target="_blank" rel="noreferrer" aria-label={`Comprar en Tiendanube: ${product.name} (nueva pestaña)`} onClick={event => trackTiendanubeClick(event, product, { section: 'catalogo', buttonLocation: 'comprar_producto' })}>Comprar <span className="arrow" aria-hidden="true">↗</span></a>
    </div>
  </article>
})
