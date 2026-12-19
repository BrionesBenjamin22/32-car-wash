import { memo } from 'react'
import InstagramIcon from '../assets/icons/instagram.svg?react'
import { links, sectionLinks } from '../data'
import { openCookiePreferences } from '../privacy/events'
import { trackTiendanubeClick } from '../analytics'
import styles from './SiteFooter.module.css'

export const SiteFooter = memo(function SiteFooter() {
  return <footer className={styles.footer}>
    <div className={`wrap ${styles.grid}`}>
      <div className={styles.identity}><a href="#inicio" aria-label="32 CarWash, inicio"><img src="/images/logo.webp" alt="32 CarWash" width="160" height="45" loading="lazy" /></a><p>El cuidado está<br />en cada detalle.</p></div>
      <nav aria-label="Navegación del pie"><p className={styles.heading}>Explorá</p><div className={styles.navLinks}>{sectionLinks.map(({ label, href }) => <a key={href} href={href}>{label}</a>)}</div></nav>
      <div><p className={styles.heading}>Tienda online</p><a className={styles.shop} href={links.shop} onClick={event => trackTiendanubeClick(event, null, { section: 'pie', buttonLocation: 'comprar_tiendanube' })}>Comprá en Tiendanube <span className="arrow" aria-hidden="true">↗</span></a><div className={styles.navLinks}><a href={links.contact}>Contacto</a><a href={links.returns}>Cambios y devoluciones</a></div><p className={styles.note}>Envíos a todo el país.<br />Consultá condiciones en la tienda.</p></div>
      <div><p className={styles.heading}>Seguinos</p><a className={styles.social} href={links.instagram}><InstagramIcon className={styles.icon} aria-hidden="true" focusable="false" />Instagram <span className="arrow" aria-hidden="true">↗</span></a><p className={styles.note}>@32carwash</p></div>
    </div>
    <div className={`wrap ${styles.privacy}`}><a href="/privacidad">Política de privacidad</a><button type="button" onClick={openCookiePreferences}>Configurar cookies</button></div>
    <div className={`wrap ${styles.bottom}`}><span>32 CarWash · Argentina</span><span>Limpieza, mantenimiento y detailing automotor.</span></div>
  </footer>
})
