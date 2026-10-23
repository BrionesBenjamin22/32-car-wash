import { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { business, categoryLabels, getPublishedWorks, type BeforeAfterWork } from '../config/business';
import './Resultados.css';

export default function Resultados() {
  const works = getPublishedWorks(business.beforeAfterWorks);
  return works.length ? <WorkCarousel works={works} /> : null;
}

/** Puede montarse con fixtures locales sin alterar la colección publicada. */
export function WorkCarousel({ works }: { works: readonly BeforeAfterWork[] }) {
  const [index, setIndex] = useState(0);
  const reducedMotion = useReducedMotion();
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  if (!works.length) return null;
  const activeIndex = Math.min(index, works.length - 1);
  const navigate = (direction: number) => setIndex(current => Math.max(0, Math.min(works.length - 1, current + direction)));

  return (
    <section id="resultados" className="resultados section-wrapper" aria-labelledby="resultados-heading">
      <div className="section-inner">
        <header className="resultados-header">
          <span className="section-label">El trabajo, de cerca</span>
          <h2 id="resultados-heading" className="section-title">Un antes y un después</h2>
          <p>El mismo auto. Dos momentos.</p>
        </header>
        <div className={`work-carousel${reducedMotion ? ' reduced-motion' : ''}`} role="region"
          aria-roledescription="carrusel" aria-label="Trabajos antes y después" tabIndex={works.length > 1 ? 0 : undefined}
          onKeyDown={event => {
            if (works.length < 2) return;
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
              event.preventDefault(); navigate(event.key === 'ArrowRight' ? 1 : -1);
            }
          }}>
          <div className="work-stack"
            onTouchStart={event => {
              touchStart.current = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
            }}
            onTouchCancel={() => { touchStart.current = null; }}
            onTouchEnd={event => {
              const start = touchStart.current;
              touchStart.current = null;
              if (!start || works.length < 2) return;
              const dx = event.changedTouches[0].clientX - start.x;
              const dy = event.changedTouches[0].clientY - start.y;
              if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) navigate(dx < 0 ? 1 : -1);
            }}>
            {works.map((work, position) => {
              const depth = position - activeIndex;
              const active = depth === 0;
              const visible = depth >= 0 && depth <= 2;
              return (
                <motion.article key={work.id} className="work-card" role="group" aria-roledescription="diapositiva"
                  aria-label={`${position + 1} de ${works.length}: ${work.title}`}
                  aria-hidden={!active} inert={!active}
                  initial={false}
                  animate={{
                    x: reducedMotion ? 0 : Math.max(0, depth) * 10,
                    y: reducedMotion ? 0 : Math.max(0, depth) * -28,
                    z: reducedMotion ? 0 : Math.max(0, depth) * -35,
                    rotateZ: reducedMotion ? 0 : Math.max(0, depth) * 1.3,
                    rotateY: reducedMotion || active ? 0 : -2,
                    scale: reducedMotion ? 1 : 1 - Math.max(0, depth) * 0.035,
                    opacity: reducedMotion ? (active ? 1 : 0) : (visible ? 1 : 0),
                  }}
                  transition={{ duration: reducedMotion ? 0.12 : 0.32, ease: 'easeOut' }}
                  style={{ zIndex: works.length - position, pointerEvents: active ? 'auto' : 'none', visibility: visible ? 'visible' : 'hidden' }}>
                  <div className="work-pair">
                    {work.images.map((photo, imageIndex) => (
                      <figure key={imageIndex}>
                        <figcaption>{imageIndex === 0 ? 'Antes' : 'Después'}</figcaption>
                        <img src={photo.src} alt={photo.alt} width={800} height={600} loading="lazy" decoding="async" draggable={false} />
                      </figure>
                    ))}
                  </div>
                  <div className="work-caption"><span>{categoryLabels[work.category]}</span><h3>{work.title}</h3></div>
                </motion.article>
              );
            })}
          </div>
          <div className="work-controls">
            {works.length > 1 && <button type="button" onClick={() => navigate(-1)} disabled={activeIndex === 0} aria-label="Trabajo anterior">← <span>Anterior</span></button>}
            <p role="status" aria-live="polite" aria-atomic="true">{activeIndex + 1} / {works.length}<span className="sr-only">. {works[activeIndex].title}</span></p>
            {works.length > 1 && <button type="button" onClick={() => navigate(1)} disabled={activeIndex === works.length - 1} aria-label="Trabajo siguiente"><span>Siguiente</span> →</button>}
          </div>
        </div>
      </div>
    </section>
  );
}
