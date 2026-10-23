import { useState } from 'react';
import { business, hasOwnerPresentation, isAvailableImage } from '../config/business';
import './Owner.css';

export default function Owner() {
  const owner = business.owner;
  const [photoFailed, setPhotoFailed] = useState(false);
  if (!hasOwnerPresentation(owner)) return null;
  const showPhoto = owner.photo && isAvailableImage(owner.photo) && !photoFailed;
  return (
    <section id="quien-soy" className="owner section-wrapper" aria-labelledby="owner-heading">
      <div className={`section-inner owner-layout${showPhoto ? '' : ' owner-text-only'}`}>
        {showPhoto && owner.photo && <figure className="owner-portrait"><img src={owner.photo.src} alt={owner.photo.alt} width={720} height={900} loading="lazy" decoding="async" onError={() => setPhotoFailed(true)} /></figure>}
        <div className="owner-copy">
          <span className="section-label">Quién soy</span>
          <h2 id="owner-heading" className="section-title">{owner.name}</h2>
          <p className="owner-introduction">{owner.introduction}</p>
          {owner.background.filter(paragraph => paragraph.trim()).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        </div>
      </div>
    </section>
  );
}
