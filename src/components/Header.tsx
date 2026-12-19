import { memo, useEffect, useRef, useState } from 'react'
import { links, sectionLinks } from '../data'
import { trackTiendanubeClick } from '../analytics'

export const Header = memo(function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const mobileNav = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!menuOpen) return
    const closeOnFocusExit = (event: FocusEvent) => {
      const target = event.target
      if (!(target instanceof HTMLElement) || target === toggle.current || mobileNav.current?.contains(target)) return
      setMenuOpen(false)
      // El panel ocupa espacio en el flujo. Comprobar el destino después de cerrarlo.
      requestAnimationFrame(() => {
        if (target === document.activeElement && !target.closest('header')) {
          target.scrollIntoView({ block: 'nearest', behavior: 'instant' })
        }
      })
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        toggle.current?.focus()
      }
    }
    const desktop = window.matchMedia('(min-width: 901px)')
    const closeOnDesktop = () => { if (desktop.matches) setMenuOpen(false) }
    document.addEventListener('keydown', closeOnEscape)
    document.addEventListener('focusin', closeOnFocusExit)
    desktop.addEventListener('change', closeOnDesktop)
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.removeEventListener('focusin', closeOnFocusExit)
      desktop.removeEventListener('change', closeOnDesktop)
    }
  }, [menuOpen])

  return <>
    <div className="shipping-notice">Envío estándar gratis para el Combo exterior. <a href={links.shop} onClick={event => trackTiendanubeClick(event, null, { section: 'encabezado', buttonLocation: 'aviso_envio' })}>Consultá condiciones en la tienda.</a></div>
    <header className="header">
      <div className="wrap navline">
        <a href="#inicio" className="logo" aria-label="32 CarWash, inicio"><img src="/images/logo.webp" alt="32 CarWash" width="160" height="45" /></a>
        <nav className="nav" aria-label="Navegación principal">{sectionLinks.map(({ label, href }) => <a key={href} href={href}>{label}</a>)}</nav>
        <a className="btn orange header-cta" href={links.shop} onClick={event => trackTiendanubeClick(event, null, { section: 'encabezado', buttonLocation: 'tienda_online' })}>
          <svg viewBox="0 0 24 24" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0ZM9 9l1-6m5 6-1-6M5 12v9h14v-9M10 21v-6h4v6" />
          </svg>
          Tienda online
        </a>
        <button ref={toggle} className="menu" type="button" aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={menuOpen} aria-controls="mobileNav" onClick={() => setMenuOpen(!menuOpen)}>
          <span className="menu-icon" data-open={menuOpen} aria-hidden="true"><span /><span /></span>
        </button>
      </div>
      <nav ref={mobileNav} className="mobile-nav wrap" id="mobileNav" aria-label="Navegación móvil" data-open={menuOpen}>
        {sectionLinks.map(({ label, href }) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}<span aria-hidden="true">↗</span></a>)}
      </nav>
      <noscript><style>{'.menu { display: none !important } .filters { display: none !important }'}</style><nav className="nojs-nav wrap" aria-label="Navegación móvil sin JavaScript">{sectionLinks.map(({ label, href }) => <a key={href} href={href}>{label}</a>)}</nav></noscript>
    </header>
  </>
})
