import { useState, type MouseEvent } from 'react'
import { links, sectionLinks } from './data'
import { catalogSnapshot, catalogCategories, catalogSnapshotCheckedLabel } from './catalog/snapshot'
import { CatalogCarousel } from './components/CatalogCarousel'
import { ResultsComparator } from './components/ResultsComparator'
import { SiteFooter } from './components/SiteFooter'
import './components/landing-sections.css'

const careFeatures = [
  {
    category: 'Lavado',
    label: 'Lavado exterior',
    title: 'Empezá por una buena limpieza.',
    action: 'Ver productos de lavado',
    image: '/images/shampoo-detail.webp',
    alt: 'Shampoo 32 CarWash junto a la carrocería de un auto con espuma',
  },
  {
    category: 'Neumáticos',
    label: 'Cuidado exterior',
    title: 'Cuidá cada detalle del camino.',
    action: 'Ver productos para neumáticos',
    image: '/images/gel-detail.webp',
    alt: 'Gel revividor 32 CarWash junto a una rueda',
  },
]

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)
  return <header className="header">
    <div className="shipping-marquee"><span>Envío gratis en Combo exterior. Consultá condiciones en la tienda.</span></div>
    <div className="wrap navline">
      <a href="#inicio" className="logo" aria-label="32 CarWash, inicio"><img src="/images/logo.webp" alt="32 CarWash" width="160" height="45" /></a>
      <nav className="nav" aria-label="Navegación principal">
        {sectionLinks.map(({ label, href }) => <a key={href} href={href}>{label}</a>)}
      </nav>
      <a className="btn light header-cta" href={links.shop}>Tienda online</a>
      <button className="menu" type="button" aria-label={menuOpen ? 'Cerrar menú' : 'Apertura menú'} aria-expanded={menuOpen} aria-controls="mobileNav" onClick={() => setMenuOpen(!menuOpen)}>
        <span className="menu-label">{menuOpen ? 'CERRAR MENÚ' : 'APERTURA MENÚ'}</span><span className="menu-icon" aria-hidden="true"><span /><span /><span /></span>
      </button>
    </div>
    <nav className="mobile-nav wrap" id="mobileNav" aria-label="Navegación móvil" data-open={menuOpen}>
      {sectionLinks.map(({ label, href }) => <a key={href} href={href} onClick={closeMenu}>{label}</a>)}
      <a href={links.shop} onClick={closeMenu}>Ir a la tienda online</a>
    </nav>
  </header>
}

function App() {
  const [filter, setFilter] = useState('Todos')

  function selectCareCategory(event: MouseEvent<HTMLAnchorElement>, category: string) {
    if (!event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      setFilter(category)
    }
  }

  return <>
    <a className="skip-link" href="#contenido">Saltar al contenido</a>
    <Header />
    <main id="contenido">
      <section className="hero wrap" id="inicio" aria-labelledby="page-title">
        <div className="hero-copy">
          <h1 id="page-title">El detalle<br /><em>hace la diferencia.</em></h1>
          <div className="hero-intro"><p>Productos de limpieza y detailing automotor para acompañar el cuidado de tu vehículo.</p><a className="btn orange" href="#productos">Conocé los productos</a></div>
        </div>
        <div className="hero-visual">
          <div className="stage-top secondary-label"><span>Shampoo automotriz</span><span>Gel revividor de neumáticos</span></div>
          <div className="hero-pair">
            <a className="hero-bottle shampoo-bottle" href="#productos" aria-label="Conocé el shampoo automotriz"><img src="/images/shampoo-hero.webp" alt="Botella roja de shampoo automotriz 32 CarWash" width="443" height="1100" fetchPriority="high" /></a>
            <a className="hero-bottle gel-bottle" href="#productos" aria-label="Conocé el gel revividor de neumáticos"><img src="/images/gel-hero.webp" alt="Botella azul de gel revividor 32 CarWash junto a su aplicador" width="711" height="1100" fetchPriority="high" /></a>
          </div>
          <div className="stage-bottom"><a className="stage-link text-link" href="#productos">Explorar productos</a></div>
        </div>
      </section>

      <section className="section wrap" id="productos" aria-labelledby="products-title" tabIndex={-1}>
        <div className="section-heading"><h2 id="products-title">Productos para<br />cada detalle.</h2><p>Productos de marca propia y accesorios para el lavado y el cuidado exterior.</p></div>
        <CatalogCarousel products={catalogSnapshot} categories={catalogCategories} filter={filter} onFilterChange={setFilter} />
      </section>

      <section className="benefits section wrap" aria-labelledby="benefits-title">
        <h2 id="benefits-title">Cuidar tu auto,<br /><em>a tu manera.</em></h2>
        <div className="benefit-list">
          <article><h3>Una marca argentina</h3><p>Productos de limpieza, mantenimiento y detailing para el cuidado de tu vehículo.</p></article>
          <article><h3>Opciones para cada rutina</h3><p>Encontrá productos de marca propia y accesorios complementarios en un mismo catálogo.</p></article>
          <article><h3>Comprá en la tienda oficial</h3><p>Consultá los precios, las variantes y las condiciones de envío actualizadas.</p><a className="text-link" href={links.shop}>Visitar la tienda</a></article>
        </div>
      </section>

      <section className="editorial" id="cuidado" aria-labelledby="care-title">
        <div className="wrap section">
          <div className="section-heading"><h2 id="care-title">Tu rutina,<br />a tu manera.</h2><p>Una selección para el lavado y el cuidado exterior, con accesorios para completar tu rutina.</p></div>
          <div className="feature-grid">
            {careFeatures.map(({ category, label, title, action, image, alt }, index) => <a
              key={category}
              href="#productos"
              className="feature"
              aria-labelledby={`care-action-${index}`}
              onClick={event => selectCareCategory(event, category)}
            >
              <div className="feature-media"><img src={image} alt={alt} width="862" height="1024" loading="lazy" /></div>
              <div className="feature-body"><p className="secondary-label">{label}</p><h3>{title}</h3><span className="text-link" id={`care-action-${index}`}>{action}</span></div>
            </a>)}
          </div>
        </div>
      </section>

      <ResultsComparator />

      <section id="nosotros" className="brand section wrap" aria-labelledby="brand-title">
        <figure className="brand-media"><picture className="brand-media-picture"><source media="(max-width: 700px)" srcSet="/images/nosotros-wide.webp" /><img src="/images/nosotros-square.webp" alt="Shampoo y gel revividor 32 CarWash en un área de lavado con espuma" width="1440" height="1440" loading="lazy" /></picture></figure>
        <div className="brand-content">
          <h2 id="brand-title">El detailing profesional, a tu alcance.</h2>
          <article className="brand-step"><h3>32 CarWash</h3><p>Somos una marca argentina enfocada en productos de limpieza, mantenimiento y detailing automotor.</p></article>
          <article className="brand-step"><h3>Productos y accesorios para tu vehículo</h3><p>Reunimos productos de marca propia y accesorios para el cuidado automotor.</p></article>
          <a className="btn light" href="#productos">Conocé la línea</a>
        </div>
      </section>

      <section className="faq section wrap" id="ayuda" aria-labelledby="faq-title"><h2 id="faq-title">¿Tenés dudas?</h2><div className="faq-list">
        <details><summary>¿Cómo elijo el producto que necesito?</summary><p>Revisá la descripción y el uso indicado en la ficha de cada producto en la tienda. Si necesitás orientación, consultá por los canales oficiales de 32 CarWash.</p></details>
        <details><summary>¿Cómo se aplican los productos?</summary><p>Seguí las instrucciones del envase y las indicaciones específicas que figuran en la ficha de cada producto.</p></details>
        <details><summary>¿Qué cuidados debo tener al usarlos?</summary><p>Leé y seguí las precauciones del envase del producto antes de cada uso.</p></details>
        <details><summary>¿Hay combos disponibles?</summary><p>Sí. La tienda publica el Combo exterior a $39.990 con envío gratis, revisado el {catalogSnapshotCheckedLabel}. Incluye shampoo, gel revividor, aplicador, manopla y paño de microfibra. Confirmá precio y condiciones vigentes en la ficha de la tienda.</p></details>
        <details><summary>¿Dónde consulto los precios y las variantes?</summary><p>Los precios del catálogo son una referencia revisada el {catalogSnapshotCheckedLabel} y pueden cambiar. Confirmá el precio, las variantes y la disponibilidad en la ficha de la tienda online.</p></details>
        <details><summary>¿Realizan envíos?</summary><p>Realizan envíos a todo el país. Consultá en la tienda online las condiciones, costos y plazos para tu localidad.</p></details>
        <details><summary>¿Dónde puedo conocer más sobre la marca?</summary><p>Encontranos en Instagram: <a href={links.instagram}>@32carwash</a>.</p></details>
      </div></section>

      <section className="closing" aria-labelledby="closing-title"><div className="wrap closing-inner"><h2 id="closing-title">Cuidá lo que<br />te mueve.</h2><a className="btn light closing-cta" href={links.shop}>Comprar en la tienda</a></div><span className="outline-word" aria-hidden="true">32 CARWASH</span></section>
    </main>
    <SiteFooter />
  </>
}

export default App
