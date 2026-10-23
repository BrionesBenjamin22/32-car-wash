import { business, urlWhatsapp, trackEvent } from '../config/business';
import { getEmailUrl, getSocialUrl } from '../config/contact';
import Icon from './Icon';
import './Contacto.css';

interface ContactoProps {
  showWhatsapp: boolean;
}

export default function Contacto({ showWhatsapp }: ContactoProps) {
  const waUrl = showWhatsapp ? urlWhatsapp(business.whatsapp.trim(), business.mensajeWhatsapp) : null;
  const channels = [
    { id: 'instagram', label: 'Instagram', href: getSocialUrl(business.instagram, 'instagram'), event: 'instagram_click' },
    { id: 'whatsapp', label: 'WhatsApp', href: waUrl, event: 'whatsapp_click' },
    { id: 'facebook', label: 'Facebook', href: getSocialUrl(business.facebook, 'facebook'), event: 'facebook_click' },
    { id: 'email', label: 'Mail', href: getEmailUrl(business.email), event: 'email_click' },
  ] as const;

  return (
    <section id="contacto" className="contacto section-wrapper" aria-labelledby="contacto-heading">
      <div className="section-inner contact-layout">
        <div className="contact-person">
          <span className="contacto-eyebrow">Contacto</span>
          <h2 id="contacto-heading" className="contacto-heading">{business.contactPerson.name}</h2>
          <p className="contact-experience">{business.contactPerson.experience}</p>
          <p className="contacto-desc">Consultá disponibilidad y conocé las novedades del lavadero.</p>
          {waUrl ? (
            <a id="contacto-cta-wa" href={waUrl} target="_blank" rel="noopener noreferrer" className="btn btn-wa"
              onClick={() => trackEvent('whatsapp_click', { location: 'contacto', element_id: 'contacto-cta-wa' })}>
              <Icon name="whatsapp" /> Consultar disponibilidad
            </a>
          ) : (
            <>
              <button type="button" className="btn btn-wa contact-pending-button" disabled aria-describedby="contact-pending">
                <Icon name="whatsapp" /> Consultar disponibilidad
              </button>
              <p id="contact-pending" className="contact-pending-note">Pronto vas a poder consultar disponibilidad por WhatsApp.</p>
            </>
          )}
        </div>
        <div className="contact-channels">
          <h3>Las redes del lavadero</h3>
          <ul aria-label="Redes sociales y correo del lavadero">
            {channels.map(channel => (
              <li key={channel.id}>
                {channel.href ? (
                  <a id={`contact-${channel.id}`} href={channel.href} target={channel.id === 'email' ? undefined : '_blank'}
                    rel={channel.id === 'email' ? undefined : 'noopener noreferrer'}
                    aria-label={`${channel.label}${channel.id === 'email' ? ': escribir un correo' : ' del lavadero (nueva pestaña)'}`}
                    onClick={() => trackEvent(channel.event, { location: 'contacto', element_id: `contact-${channel.id}` })}>
                    <Icon name={channel.id} /><span>{channel.label}</span><Icon name="arrowRight" />
                  </a>
                ) : (
                  <span className="contact-channel-pending">
                    <Icon name={channel.id} /><span>{channel.label}</span><small>Próximamente</small>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const instagramUrl = getSocialUrl(business.instagram, 'instagram');
  const handleIgClick = () => {
    trackEvent('instagram_click', { location: 'footer', element_id: 'footer-ig-link' });
  };

  return (
    <footer className="footer" role="contentinfo">
      <div className="footer-inner">
        <p className="footer-brand">
          <span>32</span> Car Wash
        </p>

        <p className="footer-copy">
          © {new Date().getFullYear()} 32 Car Wash. Todos los derechos reservados.
        </p>

        <div className="footer-links">
          {instagramUrl && (
            <a
              id="footer-ig-link"
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-ig-link"
              onClick={handleIgClick}
              aria-label="Seguinos en Instagram (abre en nueva pestaña)"
            >
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
              Instagram
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
