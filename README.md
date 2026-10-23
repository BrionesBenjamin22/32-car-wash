# 32 Car Wash

Sitio de un lavadero artesanal: React, TypeScript y Vite con pnpm. Motion y `@vis.gl/react-google-maps` son las únicas dependencias de animación y mapas. No tiene backend, formularios ni almacenamiento de datos personales.

## Desarrollo

```sh
pnpm install
pnpm dev
pnpm lint
pnpm build
pnpm preview
```

También podés usar `pnpm start`: es un alias de `pnpm dev` e inicia Vite para desarrollo. El proyecto no necesita `server.js`. Para previsualizar producción, ejecutar `pnpm build` y luego `pnpm preview`.

El build estático se genera en `dist/`. Es compatible con hosting estático, contenedores y proxy reverso; no requiere un servidor Node en producción. Para healthchecks utilizar `GET /`. No hay despliegue automático. Las variables Vite se incorporan al compilar: cambiar la clave exige generar otro build.

## Configuración del negocio

La configuración general está en `src/config/business.ts`. Los datos de contacto se editan exclusivamente en `src/config/contact.json` y se exponen a los componentes a través de business.ts. Se conservan los nombres de los campos existentes; los contratos nuevos usan nombres en inglés.

| Campo | Contenido |
| --- | --- |
| `precio`, `moneda` | Lavado completo: $15.000 ARS |
| `servicios` | Exterior, aspirado, interior, tapizados y acondicionamiento de plásticos y neumáticos |
| `direccion` | Calle 32 N.º 132, entre 117 y 118 |
| `horarios` | De 9 a 19 h; días vacíos hasta confirmarlos |
| `whatsapp` | Desde contact.json: número internacional sin + ni espacios; activa los enlaces y Consultar disponibilidad |
| `mensajeWhatsapp` | Consulta precargada |
| `instagram`, `facebook`, `email` | Desde contact.json: destinos reales de redes y correo |
| `googleMaps` | Enlace del local verificado: https://maps.app.goo.gl/QWCRpRh4gGLrhzm88 |
| `productos` | Anuncio Próximamente, sin catálogo ni ventas |
| `owner` | Presentación personal, inicialmente vacía |
| `beforeAfterWorks` | Colección de trabajos reales, inicialmente vacía |
| `map` | Coordenadas verificadas del destino: lat -34.8919343, lng -57.9590854; mapId opcional pendiente |

## Antes y después

Las fotos existentes en `src/assets/lavados/` son imágenes del local. **No forman un par de resultados**. La portada utiliza `storefront.jpg`, una copia optimizada de `lavado2.png`. Se conservan ambos originales. `hero.png` y los recursos de ejemplo de Vite no se usan como fotografías del negocio.

No hay trabajos publicados. La sección y su enlace aparecen únicamente cuando `getPublishedWorks` encuentra id único, título, categoría válida y exactamente dos imágenes con alt y archivos existentes. El inventario de archivos se obtiene con Vite; reiniciar el servidor si no aparece un archivo nuevo. No se publican rutas inexistentes.

Guardar material real en:

```text
public/images/before-after/exterior/
public/images/before-after/interior/
public/images/before-after/upholstery/
public/images/before-after/detailing/
```

`upholstery` es el nombre interno de Tapizados. Cada trabajo tiene un id estable y una tupla **readonly [antes, después]** con objetos `{ src, alt }`. No cambiar el id al editar el título ni invertir el orden.

Ejemplo exclusivamente ilustrativo: **no incorporar a la colección hasta disponer de ambos archivos reales y descripciones precisas**.

```ts
import type { BeforeAfterWork } from './src/config/business';

const example = {
  id: 'interior-001',
  category: 'interior',
  title: 'Limpieza del interior',
  images: [
    { src: '/images/before-after/interior/interior-001-before.webp', alt: 'Descripción concreta del interior antes del trabajo' },
    { src: '/images/before-after/interior/interior-001-after.webp', alt: 'Descripción concreta del mismo interior después del trabajo' },
  ],
} as const satisfies BeforeAfterWork;
// Incorporar el objeto a business.beforeAfterWorks cuando los archivos existan.
```

1. Guardar las dos fotos del mismo trabajo en la categoría correspondiente.
2. Usar WebP o JPEG, proporción 4:3, mínimo 800 × 600 px, ideal 1200 × 900 px y menos de 250 KB por foto.
3. Nombrarlas `<category>-<id>-before.webp` y `<category>-<id>-after.webp`, en minúsculas y sin espacios.
4. Completar id, categoría, título y descripciones reales. Usar encuadres comparables y revisar autorización de publicación y datos visibles.
5. Incorporar el par a `business.beforeAfterWorks` y verificarlo en móvil y escritorio con `pnpm dev`.

El carrusel reserva 4:3 y usa `object-fit: cover`: revisar el recorte. En escritorio compara lado a lado; hasta 600 px apila las imágenes para mantenerlas legibles. Sin autoplay. Flechas, teclado y gesto horizontal permiten navegar; el vertical mantiene scroll. Las tarjetas inactivas son `inert` y no interceptan el puntero. Con un trabajo no hay controles de navegación. El movimiento reducido elimina perspectiva y transformaciones animadas y utiliza una transición breve de opacidad.

## Quién soy

Completar únicamente con datos proporcionados por el dueño:

```ts
owner: {
  name: '',          // Nombre real para publicar.
  introduction: '', // Presentación personal aprobada.
  background: [],   // Párrafos reales de trayectoria, opcionales.
  photo: null,      // Opcional: { src: '/images/owner/owner.webp', alt: 'Retrato de ...' }.
},
```

Con nombre o presentación vacíos no aparece la sección ni su enlace. Guardar el retrato en `public/images/owner/owner.webp`, sugerido 720 × 900 px (4:5), menos de 250 KB. Si falta el archivo, el alt o falla la foto, se muestra una composición de texto. No se inventaron años de experiencia, formación ni certificaciones.

## Google Maps

1. Las coordenadas del destino ya están verificadas desde la redirección del enlace compartido: `{ lat: -34.8919343, lng: -57.9590854 }`. Se tomaron los valores `!3d` / `!4d` del lugar, no los valores de cámara `@` de la URL. Al cambiar de local, verificar y actualizar `map.coordinates`.
2. `googleMaps` ya contiene el enlace proporcionado. Al cambiarlo, usar una URL verificada. Se aceptan enlaces HTTPS de `maps.app.goo.gl`, `goo.gl/maps`, `google.com/maps`, `google.com.ar/maps` y `maps.google.com`.
3. Copiar `.env.example` a `.env.local` y completar `VITE_GOOGLE_MAPS_API_KEY` con la clave autorizada. No subir `.env.local`.
4. Completar `map.mapId` solo si existe uno real. Vacío usa mapa y marcador estándar, sin asumir estilo personalizado; con mapId usa AdvancedMarker.

Las variables `VITE_*` **son públicas y visibles en el navegador**. La clave debe tener restricciones por sitios web/referrers HTTPS de los dominios autorizados y por API a **Maps JavaScript API**. Autorizar localhost por separado solo si hace falta para desarrollo. La configuración de Google Cloud, habilitación de API, facturación y restricciones corresponden al titular de la cuenta; esta implementación no las modifica.

La sección de ubicación muestra tres filas a la izquierda (título, horario y dirección) y el mapa a la derecha; hasta 700 px se apila. Sin API key y con coordenadas válidas, el panel derecho muestra una vista previa real de Google Maps mediante iframe; no necesita credenciales. Es pasiva (sin foco ni captura de gestos) y se explora desde Cómo llegar. Con API key se conserva el mapa interactivo de @vis.gl/react-google-maps. Sin coordenadas válidas se mantiene el acceso externo y la información disponible. La vista previa usa loading="lazy", mantiene visibles las atribuciones y reserva espacio. El módulo del mapa interactivo y el SDK se cargan al acercarse a 300 px del viewport. El contenedor reserva altura; `gestureHandling="cooperative"` y `scrollwheel={false}` permiten desplazarse por la página. Las atribuciones permanecen visibles. Error de carga/autenticación o timeout de 15 segundos muestra una indicación para consultar la dirección o recargar. La conexión real con Google requiere credenciales válidas para su validación final.

Referencias: [MotionConfig](https://motion.dev/docs/react-motion-config), [Map de react-google-maps](https://visgl.github.io/react-google-maps/docs/api-reference/components/map).

## Contacto de Felipe y redes

Editar `src/config/contact.json`:

```json
{
  "person": {
    "name": "Felipe Kaisser",
    "experience": "3 años de experiencia en el rubro"
  },
  "channels": {
    "instagram": "",
    "whatsapp": "",
    "facebook": "",
    "email": ""
  }
}
```

Los datos personales son los proporcionados por el dueño del proyecto. No se agregaron biografías, cargos ni certificaciones. Este contenido se muestra en Contacto; la sección personal Owner sigue oculta hasta recibir una presentación completa.

Completar WhatsApp como cadena de dígitos internacionales (8 a 15, sin + ni espacios), Instagram y Facebook con URLs HTTPS de sus dominios y email con una dirección real. No colocar enlaces en el campo del número. Los cuatro íconos se muestran desde el inicio: los canales vacíos o inválidos tienen el estado Próximamente y no generan enlaces ficticios. Consultar disponibilidad permanece visible, deshabilitado y con explicación hasta configurar un número válido; luego abre WhatsApp con el mensaje de consulta precargado. El footer también valida Instagram. `src/config/contact.ts` tipa y valida el JSON, URLs, correo y número.

## Textos e íconos

La portada toma `heroHeadline` (En 32 lavamos tu auto al detalle) y `frase` (Lavadero artesanal, hacemos que valga el precio) desde la configuración. `Icon.tsx` reúne SVG locales para ubicación, horario, precio, servicio, direcciones y productos. Son decorativos y acompañan etiquetas visibles; se agregaron menú hamburguesa/cierre, Instagram, WhatsApp, Facebook y mail sin otra librería. Ver servicio es un enlace textual que enfoca la sección y utiliza scroll suave, o inmediato con prefers-reduced-motion. Productos es la última sección de contenido, después de contacto y antes del pie de página.

## Medición

Se preservaron `trackEvent`, `whatsapp_click`, `maps_click`, `instagram_click`, `facebook_click` y `email_click`, junto con sus ids y ubicaciones. Por ahora solo escriben en consola de desarrollo; no se agregó proveedor de analítica ni envío externo.

## Verificación de interfaz

`tests/fixtures/` contiene imágenes SVG sintéticas de las cuatro categorías. Se monta exclusivamente desde `/tests/fixtures/` en el servidor de desarrollo; no se importa desde la app ni se incluye en `dist/`. Casos adicionales: `?mode=single`, `empty`, `invalid-url`, `valid-url`, `map-error`, `contact-configured` y `contact-invalid`. La clave y coordenadas del último caso son sintéticas; la prueba bloquea su solicitud a Google.

Con Vite iniciado y Playwright disponible temporalmente ejecutar `node tests/verify-ui.mjs`. `PLAYWRIGHT_MODULE` permite indicar la ruta absoluta a su `index.mjs` fuera del proyecto; `CHROMIUM_PATH` permite usar Chromium ya instalado y `TEST_BASE_URL` cambiar el servidor. No hace falta agregar Playwright a las dependencias del sitio.

Para comprobar la carga diferida del mapa, iniciar otro Vite con `VITE_GOOGLE_MAPS_API_KEY=fixture-invalid-key` únicamente en el entorno de ese proceso y ejecutar `node tests/verify-ui.mjs --map-loading` apuntando `TEST_BASE_URL` a ese servidor. La prueba bloquea la solicitud del SDK: verifica que no se pida al inicio, que se solicite al acercarse a la ubicación y que el fallo muestre el mensaje de recuperación. No escribir esa clave sintética en archivos de entorno ni usarla para un build publicado.

La prueba comprueba 360, 768 y 1440 px: contenido publicado, imágenes, desbordamientos, salto al contenido, menú y Escape, comparación, botones, flechas de teclado, gestos horizontal/vertical, movimiento reducido, colección vacía/un trabajo, retrato ausente, URL del mapa y error del proveedor. Se comprueba además el scroll suave/reducido, los datos del JSON, canales pendientes/configurados/inválidos y el destino de WhatsApp. El iframe se simula en las pruebas deterministas de UI; la vista previa real de Google Maps también se verificó en navegador con los mosaicos y las atribuciones cargados. Las capturas quedan en `tests/artifacts/` (ignorado por Git). Los gestos se simulan en Chromium; falta la revisión final en un teléfono real antes de publicar.

Documentación técnica: [frontend](frontend/README.md) y [backend](backend/README.md).
