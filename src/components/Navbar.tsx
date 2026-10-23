import { motion, useReducedMotion } from 'motion/react';
import { useRef, useState } from 'react';
import { business, urlWhatsapp, trackEvent, getPublishedWorks, hasOwnerPresentation } from '../config/business';
import './Navbar.css';
import Icon from './Icon';

interface NavbarProps {
  showWhatsapp: boolean;
}

export default function Navbar({ showWhatsapp }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();

  const waUrl = urlWhatsapp(business.whatsapp, business.mensajeWhatsapp);

  const handleWaClick = () => {
    trackEvent('whatsapp_click', { location: 'navbar', element_id: 'navbar-cta-wa' });
  };

  const closeMenu = () => setOpen(false);

  return (
    <header className="navbar" role="banner" onKeyDown={event => {
      if (event.key === 'Escape' && open) { setOpen(false); toggleRef.current?.focus(); }
    }} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <div className="navbar-inner">
        <a href="#inicio" className="navbar-logo" aria-label="32 Car Wash – inicio">
          32 <span>Car Wash</span>
        </a>

        <button
          ref={toggleRef}
          className="navbar-toggle"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
          aria-controls="navbar-nav"
          onClick={() => setOpen((v) => !v)}
          type="button"
        >
          <Icon name={open ? 'close' : 'menu'} />
          <span>{open ? 'Cerrar' : 'Menú'}</span>
        </button>

        <motion.nav
          initial={false}
          animate={{ y: open && !reducedMotion ? 4 : 0 }}
          transition={{ duration: 0.18 }}
          id="navbar-nav"
          className={`navbar-nav${open ? ' open' : ''}`}
          aria-label="Navegación principal"
        >
          <a href="#inicio" onClick={closeMenu}>Inicio</a>
          <a href="#servicio" onClick={closeMenu}>Servicio</a>
          {getPublishedWorks(business.beforeAfterWorks).length > 0 && (
            <a href="#resultados" onClick={closeMenu}>Resultados</a>
          )}
          {hasOwnerPresentation(business.owner) && <a href="#quien-soy" onClick={closeMenu}>Quién soy</a>}
          <a href="#ubicacion" onClick={closeMenu}>Ubicación</a>
          <a href="#contacto" onClick={closeMenu}>Contacto</a>
        </motion.nav>

        {showWhatsapp && (
          <div className="navbar-cta">
            <a
              id="navbar-cta-wa"
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-wa"
              onClick={handleWaClick}
            >
              WhatsApp
            </a>
          </div>
        )}
      </div>
    </header>
  );
}
