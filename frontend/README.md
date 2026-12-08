# Frontend 32 CarWash

Landing estática, informativa y comercial construida con React 19, TypeScript y Vite. La portada enlaza con la tienda de Tiendanube y el Instagram confirmados. No hay API, servicios de backend, autenticación, compras ni persistencia en este proyecto.

## Vistas y componentes

- `src/App.tsx` compone encabezado, portada, catálogo, cuidado automotor, Nosotros, ayuda, cierre de marca y pie de página.
- El catálogo presenta cinco referencias tipadas. Los botones de categoría filtran la cuadrícula y anuncian el número de resultados a lectores de pantalla.
- Las fichas de producto usan el elemento nativo `dialog`; aceptan Escape y devuelven foco al botón que las abrió.
- El menú móvil mejora la navegación cuando JavaScript está activo. Sin JavaScript, los enlaces móviles permanecen visibles.
- La sección Nosotros mantiene la imagen fija durante el desplazamiento en escritorio, apila contenido en móvil y revela sus etapas con `IntersectionObserver`.
- Las preguntas frecuentes usan `details` y `summary`, disponibles sin JavaScript.
- `src/data.ts` contiene tipos, categorías, productos, enlaces y descripción institucional.

## Contratos, permisos y validaciones

El único contrato de contenido es `Product` en `src/data.ts`: identificador, nombre, categoría, subtítulo, descripción e imagen con texto alternativo. Los productos y filtros se renderizan desde este catálogo local, sin llamadas de red.

El sitio no solicita datos de usuario ni ejecuta operaciones comerciales. Los enlaces a la tienda y a Instagram son navegación externa. No existe control de roles porque no hay funcionalidades privadas. Los textos de catálogo evitan declarar precios, stock, calificaciones, local comercial, formulación propia, instrucciones técnicas o prestaciones no confirmadas.

## Accesibilidad y UX

La franja superior muestra «Envío gratis» sin botón de pausa; respeta movimiento reducido y pausa al pasar el cursor.

- Un H1, landmarks semánticos y enlace para saltar al contenido.
- Navegación por teclado y foco visible; botones y controles táctiles con tamaño mínimo cercano a 44 px.
- Texto alternativo descriptivo para fotografía de producto y marca.
- Categorías con estado `aria-pressed`, contador de resultados con `aria-live` y diálogo identificado por título.
- Contenido disponible sin JavaScript; soporte de `prefers-reduced-motion`.
- Diseño responsive a partir de 320 px, con menú navegable y ausencia esperada de scroll horizontal.

## Recursos visuales

- El hero usa packshots locales transparentes en WebP: `/images/shampoo-hero.webp` y `/images/gel-hero.webp`. Los fondos se retiraron con image_gen; se conservaron el encuadre completo, las formas, los colores y las etiquetas. Las imágenes se recortaron a su alfa visible y se optimizaron para descarga rápida.
- La foto de Nosotros usa `/images/nosotros-square.webp` en escritorio y `/images/nosotros-wide.webp` hasta 700 px mediante `<picture>`. Ambas muestran los dos productos en el mismo contexto de lavado. Se generaron desde los originales PNG aprobados y se convirtieron a WebP responsive.
- Fuentes en Google Drive: [packshot shampoo](https://drive.google.com/file/d/1zVHBweIHhJmy8HiNYGCRUGW6RXLb3WKz/view), [packshot gel y aplicador](https://drive.google.com/file/d/1pQsMCnkeCKl_W8xmPW9HMxUw8BQ92faR/view), [foto cuadrada de Nosotros](https://drive.google.com/file/d/1shzkYvoiN-tvxKMAeZHDMpDtgaXDpvaI/view), [foto horizontal de Nosotros](https://drive.google.com/file/d/1zVnj14wmsSkmgnLstp1-aagfu9sOCGPk/view).
- La sección Cuidado automotor mantiene `shampoo-detail.webp` y `gel-detail.webp`. Cada foto se muestra completa en un bloque con su propia proporción y `object-fit: contain`; el título y la acción ocupan una franja opaca separada debajo para no cubrir los productos.
- Los recursos visuales se sirven desde el proyecto; no hay imágenes remotas en tiempo de ejecución. Las imágenes fuera del hero usan carga diferida.
## SEO, prerender e infraestructura

`pnpm build` ejecuta TypeScript, Vite y `scripts/prerender.mjs`. El build renderiza React en HTML para que contenido, títulos y FAQ estén en la respuesta inicial, y luego hidrata con `hydrateRoot`.

En preview el documento agrega `noindex,follow` y permite el rastreo necesario para que el robot lea esa instrucción. Sin un origen público absoluto se omiten las URLs de Open Graph/Twitter para imagen social. Si Vercel entrega `VERCEL_URL`, se usa como origen para ese recurso. Canonical, sitemap y `Organization`/`WebSite` JSON-LD solo se generan cuando producción tiene `VITE_SITE_URL` configurado. El sitemap incluye únicamente `/`.

Configurá `.env.example` en el proveedor con el dominio propio confirmado. El enlace Tiendanube provisional en `src/data.ts` sirve para revisar el flujo; el dominio oficial y los enlaces comerciales definitivos siguen pendientes antes de publicar.

## Comandos y prueba de interfaz

Desde la raíz:

```sh
pnpm dev
pnpm lint
pnpm build
pnpm preview
node tests/verify-ui.mjs
```

La prueba de navegador usa Playwright con Chromium/Chrome disponible localmente; sus rutas pueden configurarse mediante `PLAYWRIGHT_MODULE`, `CHROMIUM_PATH` y `TEST_BASE_URL`. Comprueba el flujo de navegación, filtros, fichas, FAQ, foco, vistas móviles y de escritorio, contenido prerenderizado sin JavaScript, movimiento reducido y recursos. También puede ejecutarse en modo `SEO_ONLY=true` tras cada build. Las capturas quedan en `tests/artifacts/`.
