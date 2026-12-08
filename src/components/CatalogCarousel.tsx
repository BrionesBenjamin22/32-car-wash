import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { CatalogProduct } from '../catalog/types'
import { catalogSnapshotCheckedLabel } from '../catalog/snapshot'
import { links } from '../data'

const viewportId = 'catalog-viewport'
const edgeTolerance = 2

function formatPrice(value: number, currency: string) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency, maximumFractionDigits: 2 }).format(value)
}

function isCombo(product: CatalogProduct) {
  return product.categories.some(category => /combo|kit/i.test(category))
}

function scrollBehavior() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
}

type CatalogCarouselProps = {
  products: CatalogProduct[]
  categories: string[]
  filter: string
  onFilterChange: (category: string) => void
}

export function CatalogCarousel({ products, categories, filter, onFilterChange }: CatalogCarouselProps) {
  const viewport = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const allChip = useRef<HTMLButtonElement>(null)
  const [edges, setEdges] = useState({ canGoBack: false, canGoForward: false })
  const visible = products.filter(product => filter === 'Todos' || (filter === 'Combos' ? isCombo(product) : product.categories.includes(filter)))
  const filters = [...new Set(['Todos', ...categories, 'Combos'])]
  const { canGoBack, canGoForward } = edges

  useEffect(() => {
    const node = viewport.current
    if (!node) return

    const syncEdges = () => {
      const canGoBack = node.scrollLeft > edgeTolerance
      const canGoForward = node.scrollWidth - node.clientWidth - node.scrollLeft > edgeTolerance
      setEdges(previous => previous.canGoBack === canGoBack && previous.canGoForward === canGoForward
        ? previous
        : { canGoBack, canGoForward })
    }

    node.scrollTo({ left: 0, behavior: 'instant' })
    const frame = requestAnimationFrame(syncEdges)
    node.addEventListener('scroll', syncEdges, { passive: true })
    const observer = new ResizeObserver(syncEdges)
    observer.observe(node)
    if (track.current) observer.observe(track.current)

    return () => {
      cancelAnimationFrame(frame)
      node.removeEventListener('scroll', syncEdges)
      observer.disconnect()
    }
  }, [filter, visible.length])

  const move = (direction: -1 | 1) => {
    const node = viewport.current
    const card = track.current?.firstElementChild
    if (!node || !card || !track.current) return
    const gap = parseFloat(getComputedStyle(track.current).columnGap) || 0
    node.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: scrollBehavior() })
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      move(event.key === 'ArrowRight' ? 1 : -1)
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      const node = event.currentTarget
      node.scrollTo({ left: event.key === 'Home' ? 0 : node.scrollWidth, behavior: scrollBehavior() })
    }
  }

  return <>
    <div className="catalog-tools">
      <div className="filters" role="group" aria-label="Filtrar productos por categoría">
        {filters.map(item => <button key={item} ref={item === 'Todos' ? allChip : undefined} type="button" className="filter" aria-pressed={filter === item} onClick={() => onFilterChange(item)}>{item}</button>)}
      </div>
      <div className="catalog-meta">
        <p className="catalog-count" role="status" aria-atomic="true">{visible.length} {visible.length === 1 ? 'producto' : 'productos'}</p>
        {visible.length > 0 && (canGoBack || canGoForward) && <div className="carousel-controls" role="group" aria-label="Controles del catálogo">
          <button type="button" className="carousel-control" aria-controls={viewportId} disabled={!canGoBack} onClick={() => move(-1)}>Anterior</button>
          <button type="button" className="carousel-control" aria-controls={viewportId} disabled={!canGoForward} onClick={() => move(1)}>Siguiente</button>
        </div>}
      </div>
    </div>
    {visible.length === 0 ? <div className="catalog-message">
      <p>No encontramos productos en esta categoría.</p>
      <button type="button" className="filter" onClick={() => { onFilterChange('Todos'); allChip.current?.focus() }}>Mostrar todos</button>
    </div> : <div className="catalog-viewport" id={viewportId} ref={viewport} role="region" aria-label="Catálogo de productos" tabIndex={0} onKeyDown={handleKeyDown}>
      <div className="catalog-track" ref={track}>{visible.map(product => <article className="product-card" key={product.id}>
        <a className="product-image" href={product.url || links.shop} target="_blank" rel="noreferrer" aria-label={`Ver ${product.name} en la tienda`}>
          {product.image ? <img src={product.image} alt={product.name} width="640" height="640" loading="lazy" /> : <span className="product-placeholder">32</span>}
          {!product.available && <span className="stock-badge">Sin stock</span>}
        </a>
        <div className="product-body"><span className="secondary-label">{product.categories.join(' · ') || '32 CarWash'}</span><h3>{product.name}</h3>
          <p className="product-description">{product.description || 'Consultá la información completa en la tienda online.'}</p>
          <div className="price-block" aria-label={product.hasPriceRange ? 'Precio inicial, hay variantes con otros precios' : 'Precio'}>
            <strong>{product.hasPriceRange ? 'Desde ' : ''}{formatPrice(product.price, product.currency)}</strong>
            {product.hasDiscount && product.regularPrice > product.price && <del>{formatPrice(product.regularPrice, product.currency)}</del>}
          </div>
          <a className="product-detail text-link" href={product.url || links.shop} target="_blank" rel="noreferrer">Ver producto y comprar</a>
        </div>
      </article>)}</div>
    </div>}
    {visible.length > 0 && <p className="catalog-hint">Precios consultados el {catalogSnapshotCheckedLabel}.</p>}
  </>
}
