import { memo } from 'react'
import type { CatalogProduct } from '../catalog/types'
import { formatPrice } from '../catalog/format'
import { links } from '../data'
import { Reveal } from './Reveal'
import { trackTiendanubeClick } from '../analytics'

export const FeaturedCombo = memo(function FeaturedCombo({ product }: { product: CatalogProduct }) {
  return <section className="featured-combo" id="combo" aria-labelledby="combo-title">
    <div className="wrap combo-layout">
      <Reveal className="combo-media"><img src="/images/exterior-combo-editorial.webp" srcSet="/images/exterior-combo-editorial-640.webp 640w, /images/exterior-combo-editorial.webp 1122w" sizes="(max-width: 700px) 90vw, 50vw" alt="Combo exterior 32 CarWash: shampoo, gel revividor, microfibra, manopla y aplicador sobre un auto" width="1122" height="1402" loading="lazy" decoding="async" /></Reveal>
      <div className="combo-copy">
        <p className="eyebrow"><span className="section-number">02 /</span> Combo exterior</p>
        <h2 id="combo-title">Kit de lavado exterior para autos</h2>
        <p className="combo-intro">Del primer lavado al último detalle. Tu rutina, en un solo combo.</p>
        <ul className="combo-contents">
          <li>Shampoo 32 CarWash <span>500 ml</span></li>
          <li>Gel revividor de neumáticos <span>500 ml</span></li>
          <li>Aplicador de espuma Laffitte LED10D <span>10 cm</span></li>
          <li>Manopla de lavado de microfibra Laffitte <span>25 × 15 cm</span></li>
          <li>Paño de secado de microfibra Laffitte <span>60 × 40 cm</span></li>
        </ul>
        <div className="combo-price"><strong>{formatPrice(product.price, product.currency)}</strong><span>{product.currency}</span><span className="shipping-tag"><strong>Envío gratis</strong><span>En CABA y provincia de Buenos Aires</span></span></div>
        <a className="btn orange" href={product.url || links.shop} onClick={() => trackTiendanubeClick(product, { section: 'combo', buttonLocation: 'ver_combo_completo' })}>Ver combo completo <span className="arrow" aria-hidden="true">↗</span></a>
        <p className="commercial-note">Confirmá precio, disponibilidad y condiciones de envío en la ficha de Tiendanube.</p>
      </div>
    </div>
  </section>
})
