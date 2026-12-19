import { useEffect } from 'react'
import { purchaseUrl, details, type Detail } from '../catalog/details'
import { formatPrice } from '../catalog/format'
import { catalogSnapshotCheckedLabel } from '../catalog/snapshot'
import { SiteFooter } from './SiteFooter'
import { CookieConsent } from '../privacy/CookieConsent'
import { trackTiendanubeClick, trackViewItem } from '../analytics'
import './product-page.css'

export function ProductPage({ detail }: { detail: Detail }) {
  const { product, title, tip, related } = detail
  useEffect(() => { trackViewItem(product) }, [product])
  return <>
  <main className="wrap product-page">
    <nav aria-label="Ruta de navegación"><a href="/">32 CarWash</a> / <a href="/#productos">Productos</a> / {title}</nav>
    <article>
      {product.image && <img src={product.image} alt={product.name} fetchPriority="high" />}
      <div>
        <p className="eyebrow">{product.categories.join(' · ')}</p>
        <h1>{title}</h1>
        <p>{product.description}</p>
        <strong>{formatPrice(product.price, product.currency)} {product.currency}</strong>
        <p>Precio de referencia al {catalogSnapshotCheckedLabel}. Confirmá precio, stock y envío en la tienda.</p>
        {detail.path === '/productos/combo-limpieza-exterior' && <p className="combo-shipping-terms"><strong>Envío estándar gratis para este combo.</strong>{' '}<span>Si agregás otros productos a tu compra, el costo de envío de los artículos adicionales se calculará según tu destino.</span></p>}
        <a className="btn orange" href={purchaseUrl(product, 'ficha')} onClick={event => trackTiendanubeClick(event, product, { section: 'ficha', buttonLocation: 'comprar_ficha' })}>Comprar en Tiendanube ↗</a>
        <h2>Consejo de uso</h2>
        <p>{tip}</p>
      </div>
    </article>
    <h2>Productos relacionados</h2>
    <ul className="related-products">
      {details.filter(item => related.some(slug => item.path === `/productos/${slug}`)).map(item => (
        <li key={item.path}>
          <a className="related-product" href={item.path}>
            {item.product.image && <img src={item.product.image} alt="" width="120" height="120" loading="lazy" decoding="async" />}
            <div className="related-product-info">
              <h3>{item.title}</h3>
              <span className="related-product-price">{formatPrice(item.product.price, item.product.currency)} {item.product.currency}</span>
              <span className="related-product-link">Ver producto <span aria-hidden="true">→</span></span>
            </div>
          </a>
        </li>
      ))}
    </ul>
    <a href="/#productos">← Volver al catálogo</a>
  </main>
  <SiteFooter />
  <CookieConsent />
  </>
}
