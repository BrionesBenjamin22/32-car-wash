import InstagramIcon from '../assets/icons/instagram.svg?react'
import TikTokIcon from '../assets/icons/tiktok.svg?react'
import FacebookIcon from '../assets/icons/facebook-f.svg?react'
import { links, sectionLinks } from '../data'
import styles from './SiteFooter.module.css'

const socials = [
  { name: 'Instagram', href: links.instagram, Icon: InstagramIcon },
  { name: 'TikTok', href: links.tiktok, Icon: TikTokIcon },
  { name: 'Facebook', href: links.facebook, Icon: FacebookIcon },
]

export function SiteFooter() {
  return <footer className={styles.footer}>
    <div className={`wrap ${styles.grid}`}>
      <div className={styles.identity}>
        <a href="#inicio" aria-label="32 CarWash, inicio"><img src="/images/logo.webp" alt="32 CarWash" width="160" height="45" loading="lazy" /></a>
        <p>Argentina</p>
      </div>
      <nav aria-label="Navegación del pie">
        <p className={styles.heading}>Explorá la página</p>
        <div className={styles.navLinks}>{sectionLinks.map(({ label, href }) => <a key={href} href={href}>{label}</a>)}</div>
      </nav>
      <div>
        <p className={styles.heading}>Tienda y redes</p>
        <a className={`text-link ${styles.shop}`} href={links.shop}>Tienda online</a>
        <ul className={styles.socials} aria-label="Redes sociales" role="list">{socials.map(({ name, href, Icon }) => {
          const label = <><Icon className={styles.icon} aria-hidden="true" focusable="false" />{name}</>
          return <li key={name}>{href
            ? <a className={styles.social} href={href}>{label}</a>
            : <span className={styles.social}>{label}<small>Sin enlace disponible</small></span>}
          </li>
        })}</ul>
      </div>
    </div>
  </footer>
}
