import { memo, useState, type CSSProperties } from 'react'
import type { CatalogProduct } from '../catalog/types'
import { links } from '../data'
import { trackTiendanubeClick } from '../analytics'

export const ResultsComparator = memo(function ResultsComparator({ product }: { product: CatalogProduct }) {
  const [position, setPosition] = useState(50)
  return <section className="results-section" aria-labelledby="results-title">
    <div className="results wrap section">
      <div className="results-heading"><p className="eyebrow"><span className="section-number">04 /</span> Resultados</p><h2 id="results-title">Resultados del revividor de neumáticos</h2><p>El antes y después de la aplicación del gel revividor de neumáticos 32 CarWash.</p><a className="text-link" href={product.url || links.shop} onClick={event => trackTiendanubeClick(event, product, { section: 'comparador', buttonLocation: 'conocer_revividor' })}>Conocer el revividor <span className="arrow" aria-hidden="true">↗</span></a><p className="comparison-note">Demostración visual proporcionada por la marca. El resultado puede variar según el estado del neumático y la aplicación.</p></div>
      <div className="comparison-content">
        <figure className="comparison" style={{ '--comparison-position': `${position}%` } as CSSProperties}>
          <img className="comparison-after" src="/images/tire-after.webp" alt="Neumático después de aplicar el gel revividor 32 CarWash" width="590" height="1180" loading="lazy" />
          <img className="comparison-before" src="/images/tire-before.webp" alt="Neumático antes de aplicar el gel revividor 32 CarWash" width="590" height="1180" loading="lazy" />
          <div className="comparison-labels" aria-hidden="true"><span>Antes</span><span>Después</span></div>
          <div className="comparison-divider" aria-hidden="true"><span>↔</span></div>
          <input type="range" min="0" max="100" value={position} onChange={event => setPosition(Number(event.target.value))} aria-label="Comparar antes y después de aplicar el revividor" aria-valuetext={`${position}% antes, ${100 - position}% después`} aria-describedby="comparison-help" />
          <figcaption className="sr-only">Comparación antes y después de la aplicación del revividor, proporcionada por 32 CarWash.</figcaption>
        </figure>
        <p className="comparison-help" id="comparison-help"><span aria-hidden="true">↔</span> Deslizá para comparar. También podés usar las flechas del teclado.</p>
        <figure className="comparison-fallback"><img src="/images/tire-before-after.webp" srcSet="/images/tire-before-after-640.webp 640w, /images/tire-before-after.webp 1190w" sizes="(max-width: 700px) 90vw, 45vw" alt="Comparación original: neumático antes a la izquierda y después a la derecha de aplicar el revividor" width="1190" height="1322" loading="lazy" /><figcaption>Antes y después · Demostración de 32 CarWash</figcaption></figure>
      </div>
    </div>
  </section>
})
