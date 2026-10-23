import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'motion/react';
import { WorkCarousel } from '../../src/components/Resultados';
import Owner from '../../src/components/Owner';
import Contacto from '../../src/components/Contacto';
import { getEmailUrl, getSocialUrl, isValidWhatsappNumber } from '../../src/config/contact';
import Ubicacion from '../../src/components/Ubicacion';
import BusinessMap from '../../src/components/BusinessMap';
import { business, getPublishedWorks, isValidMapsUrl, hasValidCoordinates, type BeforeAfterWork } from '../../src/config/business';
import '../../src/index.css';

if (!import.meta.env.DEV) throw new Error('Los fixtures solo están disponibles en desarrollo.');

const params = new URLSearchParams(location.search);
const mode = params.get('mode');
const fixtureImage = (label: string, color: string) => ({
  src: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="${color}"/><text x="40" y="300" fill="white" font-size="32">FIXTURE / ${label}</text></svg>`)}`,
  alt: `Imagen sintética de prueba: ${label}`,
});
const works: readonly BeforeAfterWork[] = ['exterior', 'interior', 'upholstery', 'detailing'].map((category, index) => ({
  id: `fixture-${index}`, category: category as BeforeAfterWork['category'], title: `Trabajo de prueba ${index + 1}`,
  images: [fixtureImage('ANTES', '#544a43'), fixtureImage('DESPUÉS', '#31495c')],
}));

business.owner = { name: 'Nombre de prueba', introduction: 'Presentación de prueba. No es contenido real.', background: ['Trayectoria de prueba.'], photo: { src: '/images/owner/missing.webp', alt: 'Archivo inexistente de prueba' } };
if (mode === 'map-error') business.map = { coordinates: { lat: 0, lng: 0 }, mapId: '' }; // Coordenadas sintéticas: nunca se publican.
if (mode === 'contact-configured') {
  business.whatsapp = '12345678';
  business.instagram = 'https://www.instagram.com/fixture_only';
  business.facebook = 'https://www.facebook.com/fixture_only';
  business.email = 'fixture@example.test';
}
if (mode === 'contact-invalid') {
  business.whatsapp = 'invalid';
  business.instagram = 'javascript:alert(1)';
  business.facebook = 'https://facebook.com.evil.test/';
  business.email = 'invalid';
}
if (mode === 'invalid-url') business.googleMaps = 'javascript:alert(1)';
if (mode === 'valid-url') business.googleMaps = 'https://maps.app.goo.gl/test-fixture';

const validationPassed = getPublishedWorks(works).length === 0 &&
  !hasValidCoordinates({ lat: 200, lng: 0 }) && !hasValidCoordinates(null) &&
  !getSocialUrl('javascript:alert(1)', 'instagram') && !getSocialUrl('https://facebook.com.evil.test', 'facebook') &&
  !getEmailUrl('invalid') && !isValidWhatsappNumber('invalid') &&
  !isValidMapsUrl('https://google.com.evil.example/maps') && !isValidMapsUrl('javascript:alert(1)');

createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion="user">
    <p data-testid="fixture-validation">{validationPassed ? 'validation-ok' : 'validation-failed'}</p>
    {mode?.startsWith('contact-') ? <Contacto showWhatsapp={isValidWhatsappNumber(business.whatsapp)} /> : mode === 'map-error' ? <div className="business-map"><BusinessMap apiKey="fixture-invalid-key" /></div> : <>
      <WorkCarousel works={mode === 'single' ? works.slice(0, 1) : mode === 'empty' ? [] : works} />
      <Owner />
      <Ubicacion />
    </>}
  </MotionConfig>,
);
