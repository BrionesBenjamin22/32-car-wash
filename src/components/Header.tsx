import { memo, useEffect, useRef, useState } from 'react'
import { links, sectionLinks } from '../data'

export const Header = memo(function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!menuOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        toggle.current?.focus()
      }
    }
    const desktop = window.matchMedia('(min-width: 901px)')
    const closeOnDesktop = () => { if (desktop.matches) setMenuOpen(false) }
    document.addEventListener('keydown', closeOnEscape)
    desktop.addEventListener('change', closeOnDesktop)
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      desktop.removeEventListener('change', closeOnDesktop)
    }
  }, [menuOpen])

  return <>
    <div className="shipping-notice">Envío gratis en CABA y provincia de Buenos Aires. <a href={links.shop}>Consultá condiciones en la tienda.</a></div>
    <header className="header">
      <div className="wrap navline">
        <a href="#inicio" className="logo" aria-label="32 CarWash, inicio"><img src="/images/logo.webp" alt="32 CarWash" width="160" height="45" /></a>
        <nav className="nav" aria-label="Navegación principal">{sectionLinks.map(({ label, href }) => <a key={href} href={href}>{label}</a>)}</nav>
        <a className="btn orange header-cta" href={links.shop}>Tienda online <span className="arrow" aria-hidden="true">↗</span></a>
        <button ref={toggle} className="menu" type="button" aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={menuOpen} aria-controls="mobileNav" onClick={() => setMenuOpen(!menuOpen)}>
          <span className="menu-icon" data-open={menuOpen} aria-hidden="true"><span /><span /></span>
        </button>
      </div>
      <nav className="mobile-nav wrap" id="mobileNav" aria-label="Navegación móvil" data-open={menuOpen}>
        {sectionLinks.map(({ label, href }) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}<span aria-hidden="true">↗</span></a>)}
      </nav>
      <noscript><style>{'.menu { display: none !important } .filters { display: none !important }'}</style><nav className="nojs-nav wrap" aria-label="Navegación móvil sin JavaScript">{sectionLinks.map(({ label, href }) => <a key={href} href={href}>{label}</a>)}</nav></noscript>
    </header>
  </>
})
