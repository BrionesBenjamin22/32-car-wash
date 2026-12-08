import { useEffect, useState } from 'react'
import { links } from './data'
import { catalogSnapshot, catalogCategories, catalogSnapshotCheckedLabel } from './catalog/snapshot'
import { CatalogCarousel } from './components/CatalogCarousel'
import { ResultsComparator } from './components/ResultsComparator'
import './components/landing-sections.css'

function Arrow() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
}

function useReveals() {
  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>('[data-reveal]')
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      targets.forEach(target => target.classList.add('is-visible'))
      return
    }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      }
    }), { threshold: 0.14 })
    targets.forEach(target => observer.observe(target))
    return () => observer.disconnect()
  }, [])
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)
  return <header className="header">
    <div className="shipping-marquee">
      <span className="sr-only">Envío gratis</span>
      <div className="shipping-track" aria-hidden="true">{Array.from({ length: 4 }, (_, index) => <span key={index}>Envío gratis <span className="shipping-separator">/</span></span>)}</div>
    </div>
    <div className="wrap navline">
      <a href="#inicio" className="logo" aria-label="32 CarWash, inicio"><img src="/images/logo.webp" alt="32 CarWash" width="160" height="45" /></a>
      <nav className="nav" aria-label="Navegación principal">
        <a href="#productos">Productos</a><a href="#cuidado">Cuidado automotor</a><a href="#nosotros">Nosotros</a><a href="#ayuda">Ayuda</a>
      </nav>
      <a className="btn light header-cta" href={links.shop}>Tienda online <Arrow /></a>
      <button className="menu" type="button" aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={menuOpen} aria-controls="mobileNav" onClick={() => setMenuOpen(!menuOpen)}>
        <span /><span /><span />
      </button>
    </div>
    <nav className="mobile-nav wrap" id="mobileNav" aria-label="Navegación móvil" data-open={menuOpen}>
      {[['Productos', '#productos'], ['Cuidado automotor', '#cuidado'], ['Nosotros', '#nosotros'], ['Ayuda', '#ayuda']].map(([label, href]) => <a key={href} href={href} onClick={closeMenu}>{label}</a>)}
      <a href={links.shop} onClick={closeMenu}>Ir a la tienda online <Arrow /></a>
    </nav>
  </header>
}

function App() {
  useReveals()

  return <>
    <a className="skip-link" href="#contenido">Saltar al contenido</a>
    <Header />
    <main id="contenido">
      <section className="hero wrap" id="inicio" aria-labelledby="page-title">
        <div className="hero-head">
          <div><p className="eyebrow"><span className="dot" /> 32 CarWash / Cuidado automotor</p><h1 id="page-title">El detalle<br /><em>hace la diferencia.</em></h1></div>
          <div className="hero-intro"><p>Productos de limpieza y detailing automotor para acompañar el cuidado de tu vehículo.</p><a className="btn light" href="#productos">Conocé los productos <Arrow /></a><p className="shipping-note">Envíos a todo el país</p></div>
        </div>
        <div className="hero-visual" aria-label="Productos 32 CarWash: shampoo automotriz y gel revividor de neumáticos">
          <span className="visual-word" aria-hidden="true">32</span><div className="stage-top"><span className="eyebrow">Productos de cuidado automotor</span><span className="eyebrow">01 / 02</span></div>
        <div className="hero-pair">
            <a className="hero-bottle shampoo-bottle" href="#productos" aria-label="Conocé el shampoo automotriz"><img src="/images/shampoo-hero.webp" alt="Botella roja de shampoo automotriz 32 CarWash" width="443" height="1100" fetchPriority="high" /></a>
            <a className="hero-bottle gel-bottle" href="#productos" aria-label="Conocé el gel revividor de neumáticos"><img src="/images/gel-hero.webp" alt="Botella azul de gel revividor 32 CarWash junto a su aplicador" width="711" height="1100" fetchPriority="high" /></a>
          </div>
          <div className="stage-note left"><span className="eyebrow">Limpieza</span><strong>Shampoo automotriz</strong><small>Una línea para el lavado exterior</small></div>
          <div className="stage-note right"><span className="eyebrow">Cuidado exterior</span><strong>Gel revividor</strong><small>Para el cuidado de neumáticos</small></div>
          <div className="stage-bottom"><span className="eyebrow">Porque cada detalle cuenta.</span><a className="stage-link" href="#productos">Explorar productos <Arrow /></a></div>
        </div>
      </section>

      <section className="section wrap" id="productos" aria-labelledby="products-title">
        <div className="section-heading"><div><p className="eyebrow"><span className="dot" /> 01 / La línea</p><h2 id="products-title">Productos para<br />cada detalle.</h2></div><p>Conocé los productos de marca propia y accesorios complementarios de 32 CarWash.</p></div>
        <CatalogCarousel products={catalogSnapshot} categories={catalogCategories} />
      </section>

      <section className="benefits wrap" aria-labelledby="benefits-title">
        <div><p className="eyebrow"><span className="dot" /> 02 / Por qué elegir 32</p><h2 id="benefits-title">Cuidar tu auto,<br /><em>a tu manera.</em></h2></div>
        <div className="benefit-grid">
          <article><span className="benefit-number">01</span><h3>Una marca argentina</h3><p>Productos de limpieza, mantenimiento y detailing pensados para acompañar el cuidado de tu vehículo.</p></article>
          <article><span className="benefit-number">02</span><h3>Opciones para cada rutina</h3><p>Encontrá productos de marca propia y accesorios complementarios en un mismo catálogo.</p></article>
          <article><span className="benefit-number">03</span><h3>Comprá en la tienda oficial</h3><p>Consultá allí los precios, las variantes y las condiciones de envío actualizadas.</p><a className="feature-link" href={links.shop}>Visitar la tienda <Arrow /></a></article>
        </div>
      </section>

      <section className="editorial" id="cuidado" aria-labelledby="care-title"><div className="wrap section"><div className="section-heading"><div><p className="eyebrow"><span className="dot" /> 03 / Cuidado automotor</p><h2 id="care-title">Tu rutina,<br />a tu manera.</h2></div><p>Una selección para el lavado y el cuidado exterior, con accesorios para completar tu rutina.</p></div>
        <div className="feature-grid"><a href="#productos" className="feature shampoo-feature" data-reveal><div className="feature-media"><img src="/images/shampoo-detail.webp" alt="Shampoo 32 CarWash junto a la carrocería de un auto con espuma" width="862" height="1024" loading="lazy" /></div><div className="feature-body"><span className="eyebrow">Lavado exterior</span><h3>Empezá por una buena limpieza.</h3><span className="feature-link">Explorar productos <Arrow /></span></div></a>
          <a href="#productos" className="feature gel-feature" data-reveal><div className="feature-media"><img src="/images/gel-detail.webp" alt="Gel revividor 32 CarWash junto a una rueda" width="862" height="1024" loading="lazy" /></div><div className="feature-body"><span className="eyebrow">Cuidado exterior</span><h3>Cuidá cada detalle del camino.</h3><span className="feature-link">Explorar productos <Arrow /></span></div></a></div>
      </div></section>

      <ResultsComparator />

      <section id="nosotros" className="brand wrap" aria-labelledby="brand-title">
        <figure className="brand-media"><picture className="brand-media-picture"><source media="(max-width: 700px)" srcSet="/images/nosotros-wide.webp" /><img src="/images/nosotros-square.webp" alt="Shampoo y gel revividor 32 CarWash en un área de lavado con espuma" width="1440" height="1440" loading="lazy" /></picture><figcaption className="eyebrow">32 CarWash / Pasión por el detalle</figcaption></figure>
        <div className="brand-content"><div data-reveal><p className="eyebrow"><span className="dot" /> 05 / Somos 32 CarWash</p><h2 id="brand-title">El detailing profesional, a tu alcance.</h2></div>
          <article className="brand-step" data-reveal><span className="eyebrow">01 / Nuestra identidad</span><h3>El cuidado como filosofía.</h3><p>Somos una marca argentina enfocada en productos de limpieza, mantenimiento y detailing automotor.</p></article>
          <article className="brand-step" data-reveal><span className="eyebrow">02 / Nuestra propuesta</span><h3>Productos y accesorios para tu vehículo.</h3><p>Reunimos productos de marca propia y accesorios complementarios para el cuidado automotor.</p></article>
          <article className="brand-step" data-reveal><span className="eyebrow">03 / Cada detalle</span><h3>Elegí cómo cuidar tu auto.</h3><p>Conocé la línea y consultá la información de cada producto en nuestra tienda online.</p><a className="btn light" href="#productos">Conocé la línea <Arrow /></a></article>
        </div>
      </section>

      <section className="faq wrap" id="ayuda" aria-labelledby="faq-title"><div><p className="eyebrow"><span className="dot" /> 06 / Información útil</p><h2 id="faq-title">¿Tenés dudas?</h2><p className="faq-intro">Información para conocer la marca y sus productos.</p></div><div className="faq-list">
        <details><summary>¿Cómo elijo el producto que necesito?</summary><p>Revisá la descripción y el uso indicado en la ficha de cada producto en la tienda. Si necesitás orientación, consultá por los canales oficiales de 32 CarWash.</p></details>
        <details><summary>¿Cómo se aplican los productos?</summary><p>Seguí las instrucciones del envase y las indicaciones específicas que figuran en la ficha de cada producto.</p></details>
        <details><summary>¿Qué cuidados debo tener al usarlos?</summary><p>Leé y seguí las precauciones del envase del producto antes de cada uso.</p></details>
        <details><summary>¿Hay combos disponibles?</summary><p>Sí. La tienda publica el Combo exterior a $39.990 con envío gratis, revisado el {catalogSnapshotCheckedLabel}. Incluye shampoo, gel revividor, aplicador, manopla y paño de microfibra. Confirmá precio y condiciones vigentes en la ficha de la tienda.</p></details>
        <details><summary>¿Dónde consulto los precios y las variantes?</summary><p>Los precios del catálogo son una referencia revisada el {catalogSnapshotCheckedLabel} y pueden cambiar. Confirmá el precio, las variantes y la disponibilidad en la ficha de la tienda online.</p></details>
        <details><summary>¿Realizan envíos?</summary><p>Realizan envíos a todo el país. Consultá en la tienda online las condiciones, costos y plazos para tu localidad.</p></details>
        <details><summary>¿Dónde puedo conocer más sobre la marca?</summary><p>Encontranos en Instagram: <a href={links.instagram}>@32carwash</a>.</p></details>
      </div></section>

      <section className="closing" aria-labelledby="closing-title"><div className="wrap closing-inner"><p className="eyebrow"><span className="dot" /> Porque cada detalle cuenta.</p><h2 id="closing-title">Cuidá lo que<br />te mueve.</h2><a className="btn light closing-cta" href={links.shop}>Comprar en la tienda <Arrow /></a><span className="outline-word" aria-hidden="true">32 CARWASH</span></div></section>
    </main>
    <footer className="wrap foot"><a href="#inicio" className="footer-brand">32 CarWash</a><div className="foot-links"><a href="#productos">Productos</a><a href="#nosotros">Nosotros</a><a href={links.instagram}>Instagram <Arrow /></a><a href={links.shop}>Tienda online <Arrow /></a></div><span>Argentina</span></footer>
  </>
}

export default App
