import { useEffect, useRef, useState } from 'react'
import { categories, links, products, type Category, type Product } from './data'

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

function ProductDialog({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (product && !dialog.open) dialog.showModal()
    if (!product && dialog.open) dialog.close()
  }, [product])
  return <dialog ref={dialogRef} className="product-dialog" aria-labelledby="dialog-title" onClose={onClose} onClick={event => {
    if (event.target === dialogRef.current) dialogRef.current?.close()
  }}>
    {product && <>
      <div className="dialog-head"><span className="eyebrow">{product.category} / 32 CarWash</span><button className="dialog-close" type="button" aria-label="Cerrar ficha del producto" onClick={() => dialogRef.current?.close()}>×</button></div>
      <div className="dialog-content"><div className="dialog-media"><img src={product.image} alt={product.imageAlt} width="640" height="640" /></div><div className="dialog-copy"><h2 id="dialog-title">{product.name}</h2><p>{product.description}</p><p className="dialog-note">Consultá precio, disponibilidad e información del producto en la tienda online.</p><a className="btn light full" href={links.shop}>Ver tienda online <Arrow /></a></div></div>
    </>}
  </dialog>
}

function App() {
  const [category, setCategory] = useState<Category>('Todos')
  const [selected, setSelected] = useState<Product | null>(null)
  useReveals()
  const visibleProducts = products.filter(product => category === 'Todos' || product.category === category)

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
        <div className="filters" role="group" aria-label="Filtrar productos por categoría">{categories.map(item => <button key={item} type="button" className="filter" aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div>
        <p className="sr-only" aria-live="polite" aria-atomic="true">{visibleProducts.length} {visibleProducts.length === 1 ? 'producto' : 'productos'}</p>
        <div className="catalog">{visibleProducts.map(product => <article className="product-card" key={product.id}>
          <button className="product-image" type="button" aria-label={`Ver detalles de ${product.name}`} onClick={() => setSelected(product)}><img src={product.image} alt={product.imageAlt} width="640" height="640" loading="lazy" /></button>
          <div className="product-body"><span className="eyebrow">{product.subtitle}</span><h3>{product.name}</h3><button type="button" className="product-detail" onClick={() => setSelected(product)}>Conocer producto <Arrow /></button></div>
        </article>)}</div>
      </section>

      <section className="editorial" id="cuidado" aria-labelledby="care-title"><div className="wrap section"><div className="section-heading"><div><p className="eyebrow"><span className="dot" /> 02 / Cuidado automotor</p><h2 id="care-title">Tu rutina,<br />a tu manera.</h2></div><p>Una selección para el lavado y el cuidado exterior, con accesorios para completar tu rutina.</p></div>
        <div className="feature-grid"><a href="#productos" className="feature shampoo-feature" data-reveal><div className="feature-media"><img src="/images/shampoo-detail.webp" alt="Shampoo 32 CarWash junto a la carrocería de un auto con espuma" width="862" height="1024" loading="lazy" /></div><div className="feature-body"><span className="eyebrow">Lavado exterior</span><h3>Empezá por una buena limpieza.</h3><span className="feature-link">Explorar productos <Arrow /></span></div></a>
          <a href="#productos" className="feature gel-feature" data-reveal><div className="feature-media"><img src="/images/gel-detail.webp" alt="Gel revividor 32 CarWash junto a una rueda" width="862" height="1024" loading="lazy" /></div><div className="feature-body"><span className="eyebrow">Cuidado exterior</span><h3>Cuidá cada detalle del camino.</h3><span className="feature-link">Explorar productos <Arrow /></span></div></a></div>
      </div></section>

      <section id="nosotros" className="brand wrap" aria-labelledby="brand-title">
        <figure className="brand-media"><picture className="brand-media-picture"><source media="(max-width: 700px)" srcSet="/images/nosotros-wide.webp" /><img src="/images/nosotros-square.webp" alt="Shampoo y gel revividor 32 CarWash en un área de lavado con espuma" width="1440" height="1440" loading="lazy" /></picture><figcaption className="eyebrow">32 CarWash / Pasión por el detalle</figcaption></figure>
        <div className="brand-content"><div data-reveal><p className="eyebrow"><span className="dot" /> 03 / Somos 32 CarWash</p><h2 id="brand-title">El detailing profesional, a tu alcance.</h2></div>
          <article className="brand-step" data-reveal><span className="eyebrow">01 / Nuestra identidad</span><h3>El cuidado como filosofía.</h3><p>Somos una marca argentina enfocada en productos de limpieza, mantenimiento y detailing automotor.</p></article>
          <article className="brand-step" data-reveal><span className="eyebrow">02 / Nuestra propuesta</span><h3>Productos y accesorios para tu vehículo.</h3><p>Reunimos productos de marca propia y accesorios complementarios para el cuidado automotor.</p></article>
          <article className="brand-step" data-reveal><span className="eyebrow">03 / Cada detalle</span><h3>Elegí cómo cuidar tu auto.</h3><p>Conocé la línea y consultá la información de cada producto en nuestra tienda online.</p><a className="btn light" href="#productos">Conocé la línea <Arrow /></a></article>
        </div>
      </section>

      <section className="faq wrap" id="ayuda" aria-labelledby="faq-title"><div><p className="eyebrow"><span className="dot" /> 04 / Información útil</p><h2 id="faq-title">¿Tenés dudas?</h2><p className="faq-intro">Información para conocer la marca y sus productos.</p></div><div className="faq-list">
        <details><summary>¿Qué productos ofrece 32 CarWash?</summary><p>Productos de limpieza y mantenimiento automotor de marca propia y accesorios complementarios.</p></details>
        <details><summary>¿Dónde puedo consultar precios y disponibilidad?</summary><p>Visitá la tienda online para consultar la información comercial actualizada de cada producto.</p></details>
        <details><summary>¿Realizan envíos?</summary><p>Envíos a todo el país. Consultá en la tienda online las condiciones disponibles para tu localidad.</p></details>
        <details><summary>¿Dónde puedo conocer más sobre la marca?</summary><p>Encontranos en Instagram: <a href={links.instagram}>@32carwash</a>.</p></details>
      </div></section>

      <section className="closing" aria-labelledby="closing-title"><div className="wrap closing-inner"><p className="eyebrow"><span className="dot" /> Porque cada detalle cuenta.</p><h2 id="closing-title">Cuidá lo que<br />te mueve.</h2><a className="btn light" href={links.shop}>Ir a la tienda online <Arrow /></a><span className="outline-word" aria-hidden="true">32 CARWASH</span></div></section>
    </main>
    <footer className="wrap foot"><a href="#inicio" className="footer-brand">32 CarWash</a><div className="foot-links"><a href="#productos">Productos</a><a href="#nosotros">Nosotros</a><a href={links.instagram}>Instagram <Arrow /></a><a href={links.shop}>Tienda online <Arrow /></a></div><span>Argentina</span></footer>
    <ProductDialog product={selected} onClose={() => setSelected(null)} />
  </>
}

export default App
