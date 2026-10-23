import { business } from '../config/business';
import Icon from './Icon';
import './Productos.css';

export default function Productos() {
  if (!business.productos.visible) return null;

  return (
    <section
      id="productos"
      className="productos section-wrapper"
      aria-labelledby="productos-heading"
    >
      <div className="section-inner">
        <div className="productos-card">
          <span className="productos-badge"><Icon name="bottle" /> Próximamente</span>
          <h2 id="productos-heading" className="productos-anuncio">
            {business.productos.anuncio}
          </h2>
        </div>
      </div>
    </section>
  );
}
