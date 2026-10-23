import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { business, hasValidCoordinates, isValidMapsUrl, trackEvent } from '../config/business';
import Icon from './Icon';
import MapPreview from './MapPreview';
import './Ubicacion.css';

const BusinessMap = lazy(() => import('./BusinessMap'));

export default function Ubicacion() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() ?? '';
  const showMap = Boolean(apiKey && hasValidCoordinates(business.map.coordinates));
  const showDirections = isValidMapsUrl(business.googleMaps);

  useEffect(() => {
    if (!showMap || !mapRef.current) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setNearViewport(true);
        observer.disconnect();
      }
    }, { rootMargin: '300px' });
    observer.observe(mapRef.current);
    return () => observer.disconnect();
  }, [showMap]);

  return (
    <section id="ubicacion" className="ubicacion section-wrapper" aria-labelledby="ubicacion-heading">
      <div className="section-inner location-layout">
        <div className="location-copy">
          <header className="location-heading">
            <span className="section-label">Acercate al lavadero</span>
            <h2 id="ubicacion-heading" className="section-title">Estamos en la 32.</h2>
          </header>
          <div className="location-row">
            <Icon name="clock" />
            <div>
              <h3>Horario de atención</h3>
              {business.horarios.filter(schedule => schedule.horario.trim()).map((schedule, index) => (
                <p key={index}>
                  {schedule.dias && <span>{schedule.dias}<br /></span>}
                  {schedule.horario}
                </p>
              ))}
            </div>
          </div>
          <div className="location-row">
            <Icon name="pin" />
            <div>
              <h3>Dirección</h3>
              <address>{business.direccion}</address>
              {showDirections && (
                <a id="ubicacion-maps-link" href={business.googleMaps} target="_blank" rel="noopener noreferrer"
                  className="ubicacion-maps-link" aria-label="Cómo llegar (abre Google Maps en una nueva pestaña)"
                  onClick={() => trackEvent('maps_click', { location: 'ubicacion', element_id: 'ubicacion-maps-link' })}>
                  <Icon name="directions" /> Cómo llegar
                </a>
              )}
            </div>
          </div>
        </div>
        <div ref={mapRef} className="business-map" role="region" aria-label="Mapa del lavadero">
          {showMap ? (
            nearViewport ? (
              <Suspense fallback={<p className="map-message" role="status">Cargando mapa…</p>}>
                <BusinessMap apiKey={apiKey} />
              </Suspense>
            ) : <p className="map-message">Ubicación del lavadero</p>
          ) : hasValidCoordinates(business.map.coordinates) ? <MapPreview /> : (
            <div className="map-fallback">
              <Icon name="pin" />
              <p className="map-fallback-name">{business.nombre}</p>
              <p>{business.direccion}</p>
              {showDirections && (
                <a href={business.googleMaps} target="_blank" rel="noopener noreferrer" className="btn btn-primary"
                  aria-label="Abrir ubicación en Google Maps (nueva pestaña)"
                  onClick={() => trackEvent('maps_click', { location: 'ubicacion', element_id: 'ubicacion-map-fallback' })}>
                  Abrir Google Maps <Icon name="arrowRight" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
