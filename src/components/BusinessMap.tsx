import { useEffect, useState } from 'react';
import { AdvancedMarker, APIProvider, Map, Marker } from '@vis.gl/react-google-maps';
import { business, hasValidCoordinates } from '../config/business';

export default function BusinessMap({ apiKey }: { apiKey: string }) {
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const coordinates = business.map.coordinates;
  useEffect(() => {
    const mapsWindow = window as Window & { gm_authFailure?: () => void };
    const previous = mapsWindow.gm_authFailure;
    mapsWindow.gm_authFailure = () => setFailed(true);
    return () => { mapsWindow.gm_authFailure = previous; };
  }, []);
  useEffect(() => {
    if (ready || failed) return;
    const timeout = window.setTimeout(() => setFailed(true), 15000);
    return () => window.clearTimeout(timeout);
  }, [ready, failed]);

  if (!hasValidCoordinates(coordinates)) return null;
  if (failed) return <p className="map-message" role="status">Lo sentimos, no pudimos cargar el mapa. Consultá la dirección indicada o volvé a intentar recargando la página.</p>;
  return (
    <APIProvider apiKey={apiKey} language="es" region="AR" onError={() => setFailed(true)}>
      {!ready && <p className="map-loading" role="status">Cargando mapa…</p>}
      <Map defaultCenter={coordinates} defaultZoom={17} mapId={business.map.mapId || undefined}
        gestureHandling="cooperative" scrollwheel={false} streetViewControl={false} mapTypeControl={false}
        onTilesLoaded={() => setReady(true)} aria-label="Ubicación de 32 Car Wash">
        {business.map.mapId ? <AdvancedMarker position={coordinates} title={business.nombre} /> : <Marker position={coordinates} title={business.nombre} />}
      </Map>
    </APIProvider>
  );
}
