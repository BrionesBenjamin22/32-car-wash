import { business, getMapPreviewUrl } from '../config/business';

/** Vista pasiva: la interacción completa está disponible en “Cómo llegar”. */
export default function MapPreview() {
  const src = getMapPreviewUrl(business.map.coordinates);
  if (!src) return null;
  return (
    <figure className="map-preview-frame">
      <iframe className="map-preview" src={src}
        title="Vista previa de la ubicación de 32 Car Wash"
        loading="lazy" referrerPolicy="no-referrer-when-downgrade"
        tabIndex={-1} inert />
      <figcaption>Vista previa · Usá “Cómo llegar” para abrir el mapa.</figcaption>
    </figure>
  );
}
