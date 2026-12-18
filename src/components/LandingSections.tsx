import { memo, type MouseEvent } from 'react'
import { links } from '../data'
import { catalogSnapshotCheckedLabel } from '../catalog/snapshot'
import type { CatalogProduct } from '../catalog/types'
import { formatPrice } from '../catalog/format'
import { Reveal } from './Reveal'
import { trackTiendanubeClick } from '../analytics'

export const HeroSection = memo(function HeroSection({ product }: { product: CatalogProduct }) {
  return <section className="hero wrap" id="inicio" aria-labelledby="page-title">
    <div className="hero-copy">
      <h1 id="page-title" className="eyebrow hero-eyebrow">Productos de limpieza y detailing automotor</h1>
      <p className="combo-headline">Combo <span>exterior</span></p>
      <p className="hero-description">Shampoo, gel revividor, aplicador, manopla y microfibra para cuidar el exterior de tu vehículo.</p>
      <div className="hero-offer">
        <div className="hero-price"><strong>{formatPrice(product.price, product.currency)}</strong><span>{product.currency}</span></div>
        <div className="hero-shipping"><strong>ENVÍO GRATIS</strong><span>En CABA y toda la provincia de Buenos Aires</span></div>
      </div>
      <div className="hero-actions"><a className="btn orange" href={product.url || links.shop} onClick={() => trackTiendanubeClick(product, { section: 'portada', buttonLocation: 'comprar_combo' })}>Comprar combo exterior <span className="arrow" aria-hidden="true">↗</span></a><a className="text-link" href="#productos">Explorar productos <span className="arrow" aria-hidden="true">↗</span></a></div>
      <p className="hero-footnote"><span aria-hidden="true">01 —</span> Confirmá precio y disponibilidad en Tiendanube.</p>
    </div>
    <div className="hero-visual">
      <picture><img src="/images/exterior-combo-editorial.webp" srcSet="/images/exterior-combo-editorial-640.webp 640w, /images/exterior-combo-editorial.webp 1122w" sizes="(max-width: 700px) 100vw, 50vw" alt="Combo exterior 32 CarWash: shampoo, gel revividor, microfibra, manopla y aplicador sobre un auto" width="1122" height="1402" fetchPriority="high" /></picture>
      <span className="hero-caption">32 CARWASH / CUIDADO AUTOMOTOR</span>
    </div>
  </section>
})

const benefits = [
  { title: 'Envíos a todo el país', description: 'Consultá condiciones en la tienda.', path: 'M3 6h11v11H3z M14 10h4l3 4v3h-7 M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4 M18 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4' },
  { title: 'Detailing automotor', description: 'Productos especializados.', path: 'm12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z' },
  { title: 'Comprá en Tiendanube', description: 'Visitá nuestra tienda online.', path: 'M4 8h16l-1 12H5z M8 8V6a4 4 0 0 1 8 0v2' },
  { title: 'Químicos de marca propia', description: 'Conocé la línea 32 CarWash.', path: 'M9 3h6 M10 3v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3 M7 15h10' },
]

export const BenefitsStrip = memo(function BenefitsStrip() {
  return <section className="benefits-strip" aria-label="Beneficios comerciales"><div className="wrap benefits-grid">{benefits.map(({ title, description, path }) => <div className="benefit" key={title}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={path} /></svg><div><h2>{title}</h2><p>{description}</p></div></div>)}</div></section>
})

const careFeatures = [
  { category: 'Lavado', label: 'Lavado exterior', title: 'El cuidado empieza con un buen lavado.', description: 'Prepará tu rutina de limpieza, desde la carrocería hasta el secado.', action: 'Explorar productos de lavado', image: '/images/shampoo-foam.webp', small: '/images/shampoo-foam-640.webp', width: 1106, height: 1422, alt: 'Shampoo rojo 32 CarWash sobre una superficie cubierta de espuma' },
  { category: 'Neumáticos', label: 'Neumáticos', title: 'El detalle que completa el acabado.', description: 'Conocé el gel revividor para el cuidado de tus neumáticos.', action: 'Explorar productos para neumáticos', image: '/images/tire-gel-product.webp', small: '/images/tire-gel-product-800.webp', width: 1103, height: 1426, alt: 'Gel revividor 32 CarWash sobre el piso junto a una rueda' },
]

export const CareCategories = memo(function CareCategories({ onSelect }: { onSelect: (category: string) => void }) {
  function select(event: MouseEvent<HTMLAnchorElement>, category: string) {
    if (!event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) onSelect(category)
  }
  return <section className="section wrap care" id="cuidado" aria-labelledby="care-title">
    <Reveal className="section-heading"><div><p className="eyebrow"><span className="section-number">03 /</span> Cuidado automotor</p><h2 id="care-title">Lavado y cuidado exterior del auto</h2></div><p>Encontrá lo que necesitás para tu rutina de lavado y cuidado exterior.</p></Reveal>
    <div className="feature-grid">{careFeatures.map(({ category, label, title, description, action, image, small, width, height, alt }, index) => <a className={`feature feature-${index}`} href="#productos" key={category} aria-labelledby={`care-action-${index}`} onClick={event => select(event, category)}>
      <div className="feature-media"><img src={image} srcSet={`${small} ${index === 0 ? '640' : '800'}w, ${image} ${width}w`} sizes="(max-width: 700px) 90vw, 50vw" alt={alt} width={width} height={height} loading="lazy" decoding="async" /></div>
      <div className="feature-body"><p className="eyebrow">{label}</p><h3>{title}</h3><p className="feature-description">{description}</p><span className="text-link" id={`care-action-${index}`}>{action} <span className="arrow" aria-hidden="true">↗</span></span></div>
    </a>)}</div>
  </section>
})

export const BrandStory = memo(function BrandStory() {
  return <section className="brand section wrap" id="nosotros" aria-labelledby="brand-title">
    <Reveal className="brand-media"><img src="/images/shampoo-gel-editorial.webp" srcSet="/images/shampoo-gel-editorial-640.webp 640w, /images/shampoo-gel-editorial.webp 1200w" sizes="(max-width: 700px) 90vw, 55vw" alt="Shampoo y gel revividor 32 CarWash con sus etiquetas originales sobre un fondo rojo" width="1200" height="900" loading="lazy" decoding="async" /></Reveal>
    <div className="brand-content"><p className="eyebrow"><span className="section-number">05 /</span> Nuestra marca</p><h2 id="brand-title">Detailing<br />a tu alcance.</h2><p>Creemos que cuidar tu vehículo tiene que estar a tu alcance. Por eso, acercamos productos de limpieza y detailing con calidad, rendimiento y precios competitivos.</p><p>Una línea de marca propia y accesorios para acompañarte en cada detalle.</p><a className="text-link" href="#productos">Conocé la línea 32 CarWash <span className="arrow" aria-hidden="true">↗</span></a></div>
  </section>
})

export const FAQSection = memo(function FAQSection({ combo }: { combo: CatalogProduct }) {
  return <section className="faq section wrap" id="ayuda" aria-labelledby="faq-title">
    <div><p className="eyebrow"><span className="section-number">06 /</span> Preguntas frecuentes</p><h2 id="faq-title">Preguntas sobre nuestros productos</h2><p className="faq-intro">Todo lo que necesitás saber para empezar.</p></div>
    <div className="faq-list">
      <details><summary>¿Cómo elijo el producto que necesito?</summary><p>Revisá la descripción y el uso indicado en la ficha de cada producto en la tienda. Si necesitás orientación, consultá por los canales oficiales de 32 CarWash.</p></details>
      <details><summary>¿Cómo se aplican los productos?</summary><p>Seguí las instrucciones del envase y las indicaciones específicas que figuran en la ficha de cada producto.</p></details>
      <details><summary>¿Qué cuidados debo tener al usarlos?</summary><p>Leé y seguí las precauciones del envase del producto antes de cada uso.</p></details>
      <details><summary>¿Hay combos disponibles?</summary><p>Sí. El Combo exterior tiene un precio de referencia de {formatPrice(combo.price, combo.currency)} ARS, revisado el {catalogSnapshotCheckedLabel}. Incluye shampoo, gel revividor, aplicador, manopla y paño de microfibra. La tienda publica envío gratis en CABA y provincia de Buenos Aires. Confirmá precio y condiciones vigentes.<a href={combo.url || links.shop} onClick={() => trackTiendanubeClick(combo, { section: 'faq', buttonLocation: 'ver_combo' })}>Ver combo en Tiendanube</a></p></details>
      <details><summary>¿Dónde consulto los precios y las variantes?</summary><p>Los precios del catálogo son una referencia revisada el {catalogSnapshotCheckedLabel} y pueden cambiar. Confirmá el precio, las variantes y la disponibilidad en la ficha de la tienda online.</p></details>
      <details><summary>¿Realizan envíos?</summary><p>Realizan envíos a todo el país. El envío gratis del Combo exterior aplica en CABA y provincia de Buenos Aires. Consultá en la tienda online las condiciones, costos y plazos para tu localidad.</p></details>
      <details><summary>¿Qué necesito para lavar el auto en casa?</summary><p>Usá shampoo para autos y una manopla de lavado. Después del enjuague, secá la carrocería con un paño de microfibra limpio.</p></details>
      <details><summary>¿Cómo se diluye el shampoo 32 CarWash?</summary><p>Mezclá 50 ml de shampoo en 10 litros de agua hasta formar espuma. Lavá con una manopla y enjuagá con abundante agua.</p></details>
      <details><summary>¿Qué productos son de marca propia?</summary><p>El shampoo para autos y el gel revividor de neumáticos son de 32 CarWash. La manopla, el paño y el aplicador del combo son de Laffitte.</p></details>
      <details><summary>¿Dónde puedo conocer más sobre la marca?</summary><p>Encontranos en Instagram.<a href={links.instagram}>@32carwash</a></p></details>
    </div>
  </section>
})

export const CommercialCTA = memo(function CommercialCTA() {
  return <section className="closing" aria-labelledby="closing-title"><div className="wrap closing-inner"><div><p className="eyebrow">Tu vehículo. Tu rutina. Tus detalles.</p><h2 id="closing-title">El próximo detalle<br />empieza acá.</h2></div><a className="btn orange" href={links.shop} onClick={() => trackTiendanubeClick(null, { section: 'cierre', buttonLocation: 'ir_a_tienda' })}>Ir a la tienda online <span className="arrow" aria-hidden="true">↗</span></a></div></section>
})
