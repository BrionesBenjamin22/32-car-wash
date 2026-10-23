import { motion, MotionConfig, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import Owner from './components/Owner';
import { business } from './config/business';
import { isValidWhatsappNumber } from './config/contact';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Servicio from './components/Servicio';
import Resultados from './components/Resultados';
import Productos from './components/Productos';
import Ubicacion from './components/Ubicacion';
import Contacto, { Footer } from './components/Contacto';

/** WhatsApp disponible solo si el número está configurado */
const showWhatsapp = isValidWhatsappNumber(business.whatsapp);

function SectionMotion({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  return <motion.div initial={{ y: reducedMotion ? 0 : 10 }} whileInView={{ y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.35 }}>{children}</motion.div>;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#contenido-principal">Saltar al contenido</a>
      <Navbar showWhatsapp={showWhatsapp} />
      <main id="contenido-principal" tabIndex={-1}>
        <SectionMotion><Hero showWhatsapp={showWhatsapp} /></SectionMotion>
        <SectionMotion><Servicio /></SectionMotion>
        <SectionMotion><Resultados /></SectionMotion>
        <SectionMotion><Owner /></SectionMotion>
        <SectionMotion><Ubicacion /></SectionMotion>
        <Contacto showWhatsapp={showWhatsapp} />
        <SectionMotion><Productos /></SectionMotion>
      </main>
      <Footer />
    </MotionConfig>
  );
}
