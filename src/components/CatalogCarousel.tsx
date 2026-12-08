import { useMemo, useRef, useState, type KeyboardEvent } from 'react'
import type { CatalogProduct } from '../catalog/types'
import { catalogSnapshotCheckedLabel } from '../catalog/snapshot'
import { links } from '../data'

function Arrow({ reverse = false }: { reverse?: boolean }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className={reverse ? 'catalog-arrow reverse' : 'catalog-arrow'}><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
}

function formatPrice(value: number, currency: string) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency, maximumFractionDigits: 2 }).format(value)
}

function isCombo(product: CatalogProduct) {
  return product.categories.some(category => /combo|kit/i.test(category))
}

export function CatalogCarousel({ products, categories }: { products: CatalogProduct[]; categories: string[] }) {
  const [filter, setFilter] = useState('Todos')
  const viewport = useRef<HTMLDivElement>(null)
  const visible = useMemo(() => products.filter(product => filter === 'Todos' || (filter === 'Combos' ? isCombo(product) : product.categories.includes(filter))), [products, filter])
  const filters = [...new Set(['Todos', ...categories, 'Combos'])]
  const scrollBehavior = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' as const : 'smooth' as const
  const move = (direction: -1 | 1) => {
    const node = viewport.current
    if (!node) return
    const card = node.querySelector<HTMLElement>('.product-card')
    node.scrollBy({ left: direction * Math.max(240, (card?.getBoundingClientRect().width || 280) + 20), behavior: scrollBehavior() })
  }
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); move(1) }
    if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1) }
    if (event.key === 'Home') { event.preventDefault(); viewport.current?.scrollTo({ left: 0, behavior: scrollBehavior() }) }
    if (event.key === 'End') { event.preventDefault(); viewport.current?.scrollTo({ left: viewport.current.scrollWidth, behavior: scrollBehavior() }) }
  }

  return <>
    <div className="catalog-tools">
      <div className="filters" role="group" aria-label="Filtrar productos por categoría">{filters.map(item => <button key={item} type="button" className="filter" aria-pressed={filter === item} onClick={() => { setFilter(item); viewport.current?.scrollTo({ left: 0, behavior: 'instant' }) }}>{item}</button>)}</div>
      <div className="carousel-controls" aria-label="Controles del catálogo"><button type="button" className="carousel-control" aria-label="Productos anteriores" onClick={() => move(-1)}><Arrow reverse /></button><button type="button" className="carousel-control" aria-label="Productos siguientes" onClick={() => move(1)}><Arrow /></button></div>
    </div>
    <p className="sr-only" aria-live="polite" aria-atomic="true">{visible.length} {visible.length === 1 ? 'producto' : 'productos'}</p>
    {visible.length === 0 && <div className="catalog-message">No encontramos productos en esta categoría.</div>}
    {visible.length > 0 && <div className="catalog-viewport" ref={viewport} role="region" aria-label="Catálogo de productos" tabIndex={0} onKeyDown={handleKeyDown}>
      <div className="catalog-track">{visible.map(product => <article className="product-card" key={product.id}>
        <a className="product-image" href={product.url || links.shop} target="_blank" rel="noreferrer" aria-label={`Ver ${product.name} en la tienda`}>
          {product.image ? <img src={product.image} alt={product.name} width="640" height="640" loading="lazy" /> : <span className="product-placeholder">32</span>}
          {!product.available && <span className="stock-badge">Sin stock</span>}
        </a>
        <div className="product-body"><span className="eyebrow">{product.categories.join(' · ') || '32 CarWash'}</span><h3>{product.name}</h3>
          <p className="product-description">{product.description || 'Consultá la información completa en la tienda online.'}</p>
          <div className="price-block" aria-label={product.hasPriceRange ? 'Precio inicial, hay variantes con otros precios' : 'Precio'}>
            <strong>{product.hasPriceRange ? 'Desde ' : ''}{formatPrice(product.price, product.currency)}</strong>
            {product.hasDiscount && product.regularPrice > product.price && <del>{formatPrice(product.regularPrice, product.currency)}</del>}
          </div>
          <a className="product-detail" href={product.url || links.shop} target="_blank" rel="noreferrer">Ver producto y comprar <Arrow /></a>
        </div>
      </article>)}</div>
    </div>}
    {visible.length > 0 && <p className="catalog-hint">Precios consultados el {catalogSnapshotCheckedLabel}. Deslizá para ver más productos.</p>}
  </>
}
