# Frontend de 32 Car Wash

El código está en `src/`; esta carpeta contiene documentación, no otra aplicación.

## Vistas y responsabilidades

- `App`: composición y MotionConfig con reducedMotion user. El contenido es visible desde el inicio; solo hay desplazamientos breves de entrada.
- `Navbar`: enlaces condicionales, menú móvil con hamburguesa/cierre SVG, Escape y devolución de foco. Los enlaces cerrados no reciben foco.
- `Hero`: fotografía del local optimizada, precio y dirección; Ver servicio es un enlace textual con scroll suave y foco en el destino. Respeta movimiento reducido.
- `Servicio`: lista numerada de todos los ítems acordados y precio centralizado.
- `Resultados`: validación de trabajos y carrusel independiente `WorkCarousel`, perspectiva CSS, teclado y gestos.
- `Owner`: presentación opcional, composición con retrato o solo texto.
- `Productos`: anuncio Próximamente como última sección, antes del footer.
- `Ubicacion`: título, horario y dirección en tres filas a la izquierda; mapa a la derecha y composición apilada hasta 700 px. URL y coordenadas verificadas del enlace del local en business.ts, IntersectionObserver con limpieza y carga diferida de BusinessMap. Sin clave y con coordenadas se muestra MapPreview, una vista real incrustada de Google Maps con carga diferida; sin coordenadas se mantiene el acceso externo.
- `MapPreview`: iframe pasivo sin clave, sin capturar foco/scroll, atribuciones visibles y aviso para usar Cómo llegar; usa solo coordenadas verificadas.
- `BusinessMap`: APIProvider, mapa cooperativo, marcador con/sin mapId, errores de carga y autenticación, timeout.
- `Contacto`: nombre y experiencia desde contact.json, cuatro canales con íconos y estados pendientes o enlaces validados, CTA Consultar disponibilidad deshabilitado hasta configurar WhatsApp. Mantiene medición y agrega facebook_click/email_click. Exporta Footer para ubicarlo fuera de main y después de Productos.
- `Icon`: SVG locales tipados, decorativos y accesibles mediante las etiquetas de texto que acompañan. No incorpora dependencias.

## Contratos, hooks y validaciones

`src/config/business.ts` define BusinessConfig, OwnerProfile, MapLocation, BusinessImage, BeforeAfterWork y WorkCategory. El par es una tupla readonly con antes y después. El validador del catálogo se comparte entre sección y navegación, y descarta ids duplicados, categorías inválidas, pares incompletos, alt vacío y archivos ausentes. Los validadores de URL y coordenadas están separados de la vista. Las cadenas se escapan con React; no se inyecta HTML.

No hacen falta services de red ni hooks globales nuevos: los datos son estáticos y el SDK externo está encapsulado en BusinessMap. Los estados del menú, gestos y errores pertenecen al componente que los necesita. useReducedMotion adapta profundidad, secciones y menú. No hay formularios, roles ni permisos autenticados.

## Accesibilidad y rendimiento

Salto al contenido, landmarks, títulos asociados, foco visible, botones táctiles de al menos 44 px, tarjetas inactivas inert, posición anunciada y ausencia de autoplay. Dimensiones/proporciones de imágenes reservadas, lazy loading salvo portada, fotografía optimizada y mapa en chunk independiente cercano al viewport. CSS por componente y tokens existentes. Sin nuevas librerías de UI, fuentes ni animación.

La configuración podría sustituirse por un servicio de contenido conservando los contratos. Git permite versionar los cambios actuales; no existe historial de entidades ni base de datos. Ver el README raíz para cargar contenido y ejecutar las verificaciones.

Los contratos ContactConfig y sus validaciones están en src/config/contact.ts. src/config/contact.json contiene person.name, person.experience y channels.instagram/whatsapp/facebook/email; business.ts expone los valores conservando compatibilidad con el resto de la página. No hay destinos ficticios en producción. Las pruebas de UI incluyen contactos pendientes, configurados e inválidos mediante fixtures fuera del build publicado.
