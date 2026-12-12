import { useRef } from 'react'
import type { CatalogProduct } from '../catalog/types'
import { catalogSnapshotCheckedLabel } from '../catalog/snapshot'
import { ProductCard } from './ProductCard'
import { Reveal } from './Reveal'

type ProductGridProps = {
  products: CatalogProduct[]
  categories: string[]
  filter: string
  onFilterChange: (category: string) => void
}

export function ProductGrid({ products, categories, filter, onFilterChange }: ProductGridProps) {
  const allFilter = useRef<HTMLButtonElement>(null)
  const visible = products.filter(product => filter === 'Todos' || product.categories.includes(filter))
  return <>
    <div className="catalog-tools">
      <div className="filters" role="group" aria-label="Filtrar productos por categoría">
        {['Todos', ...categories].map(category => <button key={category} ref={category === 'Todos' ? allFilter : undefined} type="button" className="filter" aria-pressed={filter === category} onClick={() => onFilterChange(category)}>{category}</button>)}
      </div>
      <p className="catalog-count" role="status" aria-atomic="true">{visible.length} {visible.length === 1 ? 'producto' : 'productos'}</p>
      <p className="catalog-hint">Precios de referencia en ARS, revisados el {catalogSnapshotCheckedLabel}. Confirmá precio, disponibilidad y condiciones en Tiendanube.</p>
      <noscript><p className="catalog-hint">Todos los productos se muestran a continuación. Para filtrar por categoría, activá JavaScript.</p></noscript>
    </div>
    <div className="product-grid" role="region" aria-label="Catálogo de productos">
      {visible.map((product, index) => <Reveal key={product.id} delay={(index % 3) * 70}><ProductCard product={product} /></Reveal>)}
    </div>
    {visible.length === 0 && <div className="catalog-message"><p>No encontramos productos en esta categoría.</p><button className="filter" type="button" onClick={() => { onFilterChange('Todos'); allFilter.current?.focus() }}>Mostrar todos</button></div>}
  </>
}
