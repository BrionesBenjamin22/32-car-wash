# Frontend 32 CarWash

Landing comercial pública en React, TypeScript, Vite y CSS nativo. Dirección visual Automotive Editorial Commerce: fotografía real, composición editorial asimétrica, catálogo ordenado y contraste oscuro/crema. Compra y confirmación de condiciones exclusivamente en Tiendanube. No hay carrito, checkout local ni sincronización automática.

## Privacidad y consentimiento

`src/privacy/config.ts` centraliza responsable, contacto, vigencia, versión, plazo y los IDs públicos de Google. `PrivacyPage.tsx` expone la política prerenderizada en `/privacidad`; las compras y pagos continúan en Tiendanube y quedan fuera de su alcance. El correo de privacidad es provisional y debe reemplazarse al habilitar el recomendado.

`CookieConsent.tsx` presenta las acciones de aceptar, rechazar y configurar; `consent.ts` valida y guarda el consentimiento versionado en `localStorage` durante 180 días. Las cookies necesarias son siempre activas; Analytics y publicidad parten denegadas. Si el almacenamiento no está disponible, la analítica no se habilita. El enlace del pie abre las preferencias desde la portada, la política y las fichas.

El prerender agrega `data-analytics-enabled` solo a HTML de producción. GTM `GTM-TJ3RJGRT` y GA4 `G-39NTM0NXBQ` no se descargan hasta aceptar Analytics y solo se habilitan en `32carwash.com`; previews, localhost y rutas desconocidas quedan sin medición. La implementación encola Consent Mode v2, concede `analytics_storage` y mantiene denegados todos los permisos publicitarios. Al retirar la elección, deniega de nuevo el consentimiento, borra cookies propias `_ga*`, `_gid` y `_gat*` en el dominio y recarga.

Los eventos `view_item`, `select_item` y `click_tiendanube` se documentan junto a sus parámetros y la configuración requerida de GTM/GA4 en [ANALYTICS.md](ANALYTICS.md). La configuración remota del contenedor debe verificarse por separado en Tag Assistant y GA4 DebugView.

La política y el comportamiento técnico requieren revisión jurídica y validación en el contenedor GTM publicado. Confirmar en Tag Assistant que las etiquetas activas obedecen a Consent Mode y no introducen otras cargas antes de publicar cambios.

## Composición y responsabilidades

En la cabecera, «Tienda online» mantiene un único enlace a Tiendanube con un icono SVG decorativo. Hasta 900 px se presenta como enlace naranja junto al menú. En escritorio lleva fondo naranja. Al pasar el cursor o enfocar con el teclado, el icono sube 2 px y aumenta un 8 %.

Los filtros son botones redondeados de al menos 44 px de alto. El relleno naranja identifica la selección y `aria-pressed` comunica el estado. Al pasar el cursor, el borde cambia de color y el chip se eleva 2 px. Los desplazamientos se desactivan con `prefers-reduced-motion`.

Los enlaces del logo y de las respuestas frecuentes tienen al menos 44 px de alto. El aviso de envío, la cobertura, las categorías y la moneda usan al menos 12 px. Las notas del pie y los beneficios comparten 13 px e interlineado de 1,5. Hasta 380 px los beneficios se muestran en una columna.

`tests/verify-catalog.mjs` comprueba el foco al salir del menú en ambas direcciones, el tamaño de los enlaces, la tipografía comercial, el ajuste de los filtros y la ubicación del aviso de precios en 320 × 640, 390 × 844, 844 × 390 y 720 × 450.

La cabecera y el pie comparten `public/images/logo.webp` (460 × 134 px, WebP sin pérdida con canal alfa). Al reemplazarlo, conservá la transparencia entre las letras y verificá los bordes sobre `#080807` y `#111110`. Ambos enlaces apuntan a `#inicio` y se anuncian como «32 CarWash, inicio».

`src/App.tsx` compone aviso/header, hero, beneficios, catálogo, combo exterior, categorías, resultados, marca, FAQ, cierre y footer. Mantiene únicamente la categoría seleccionada y obtiene combo/revividor del snapshot por su categoría. El hero recibe el Combo exterior del snapshot y presenta precio, contenido, imagen prioritaria y enlace directo a Tiendanube; conserva el acceso secundario al catálogo.

| Archivo | Responsabilidad |
| --- | --- |
| `src/components/Header.tsx` | Cabecera fija, aviso de envío y acceso a la tienda. El menú se cierra al navegar, al pasar a escritorio o al salir con Tab o Mayús + Tab. Escape devuelve el foco al botón. |
| `src/components/LandingSections.tsx` | Hero, beneficios SVG, categorías 7/5, identidad, FAQ nativas y cierre. El hero destaca el envío gratis junto al precio en desktop y debajo en móvil. Las categorías seleccionan Lavado/Neumáticos y navegan a `#productos`; con teclas modificadoras preservan la navegación nativa. |
| `src/components/ProductGrid.tsx` | Los cinco filtros se distribuyen en filas sin desplazamiento horizontal. El recuento se anuncia al cambiar de categoría. La fecha de revisión y las condiciones se muestran antes de la grilla de tres columnas, dos hasta 1000 px y una hasta 350 px. |
| `src/components/ProductCard.tsx` | Foto sin mezcla de color, categoría, nombre completo, precio ARS y enlace individual siempre visible. No se inventan promociones. |
| `src/components/FeaturedCombo.tsx` | Foto editorial, contenido comercial confirmado, precio recibido desde el mismo snapshot y envío estándar gratis resaltado. |
| `src/components/ProductPage.tsx` | Fichas individuales con precio y acceso a Tiendanube. Solo el Combo exterior presenta las condiciones de envío estándar gratis antes del botón de compra. |
| `src/components/ResultsComparator.tsx` | Dos recortes alineados aproximadamente, range nativo con teclado/mouse/touch y `touch-action: pan-y`. Inicia al 50%; la imagen original completa funciona sin JavaScript. |
| `src/components/Reveal.tsx` | IntersectionObserver de una sola ejecución; el contenido es visible de forma predeterminada, también sin JS/observer y con movimiento reducido. |
| `src/components/SiteFooter.tsx` | Marca, navegación, información comercial e Instagram. Omite redes sin URL confirmada. Icono Instagram de Font Awesome Free, licencia CC BY 4.0, Fonticons. |
| `src/catalog/snapshot.ts`, `types.ts`, `format.ts` | Fuente comercial manual, contratos conservados y formato compartido `Intl.NumberFormat('es-AR')`. |
| `scripts/prerender.mjs`, `publication.mjs` | HTML estático, canonical, robots, sitemap, JSON-LD y CSP por entorno; no forman parte del runtime publicado. |
| `src/privacy/` | Configuración legal centralizada, política pública, preferencias de cookies, persistencia y carga condicionada de Analytics. |

## Cascada y sistema visual

Se reemplazó la acumulación de estilos previos por responsabilidades explícitas:

1. `src/styles/tokens.css`: paleta solicitada, fuentes y motion tokens.
2. `src/styles/motion.css`: animaciones compartidas y movimiento reducido.
3. `src/index.css`: reset, tipografía, contenedor de hasta 1400 px, controles y navegación global.
4. `src/components/landing-sections.css`: secciones y sus breakpoints agrupados.
5. `SiteFooter.module.css`: estilos encapsulados del pie.

Las familias registradas por Fontsource son exactamente `Manrope Variable` y `DM Sans Variable`, con `font-display: swap`. No se agregaron dependencias. Título promocional fluido de 64–92 px en desktop y 40–52 px en móvil; botones y enlaces tienen foco visible. El logo mantiene su recurso oficial y sus colores, sin recreación ni filtros.

Animaciones: aparición escalonada inicial de texto (500 ms, intervalos de 70 ms), fotografía del hero y H1 visibles desde el inicio, reveal de títulos/cards/fotos (600 ms, hasta 16 px, una ejecución), elevación de cards de 4 px, zoom de cards hasta 1.04/categorías hasta 1.03 y flecha 3 px. Los hover fotográficos se limitan a puntero preciso; `prefers-reduced-motion` elimina animaciones/transiciones y desactiva scroll suave. El contenido principal empieza visible y el hero tiene prioridad alta de carga.

## Recursos originales y optimizados

Las imágenes de producción son 23 WebP en `public/images/`, con dimensiones reservadas y carga diferida fuera del hero. Los ocho originales se conservan localmente en `assets/`, fuera del código publicado. Las cards tienen prioridad de carga baja y variantes de 400/640/800 px para evitar descargar fotografías editoriales grandes en la grilla. Las secciones estáticas y las cards usan `memo` para evitar renders ajenos al filtro o al comparador.

| Original en `assets/` | Optimizado en `public/images/` | Uso |
| --- | --- | --- |
| `Shampoo + revividor 02.jpg` | `hero-detailing.webp`, `hero-detailing-960.webp`, `hero-detailing-mobile.webp` | Hero. Recorte móvil independiente: x=300, y=0, 1100×941; salida 800×684. |
| `Shampoo + revividor.jpg` | `shampoo-gel-editorial.webp`, `shampoo-gel-editorial-640.webp` | Identidad sobre fondo rojo. |
| `Shampoo - fondo blanco.jpg` | `shampoo-product.webp`, variantes `-400`, `-640` | Card, fondo original blanco. |
| `Shampoo - espuma.jpg` | `shampoo-foam.webp`, `shampoo-foam-640.webp` | Categoría Lavado. |
| `Revividor - piso.jpg` | `tire-gel-product.webp`, variantes `-400`, `-640`, `-800` | Categoría Neumáticos. |
| `32-CarWash-Gel-Revividor-500ml-con-aplicador.png` | `tire-gel-white-product.webp`, variantes `-400`, `-640`, `-800` | Card del catálogo con fondo blanco. |
| `Combo - piso.jpg` | `exterior-combo-product.webp`, variantes `-400`, `-640` | Card Combo exterior. |
| `Combo completo.jpg` | `exterior-combo-editorial.webp`, `exterior-combo-editorial-640.webp` | Sección destacada crema. |
| `Antes_despues.jpg` | `tire-before-after.webp`, `tire-before-after-640.webp`, `tire-before.webp`, `tire-after.webp` | Original estático y recortes del comparador. |

Las fotografías existentes de accesorios permanecen en `public/images/catalog/`. `imageSourceUrls` conserva la procedencia del snapshot público original; la tabla registra los reemplazos locales. No se alteran etiquetas, brillo, saturación ni resultados y no se aumenta la resolución. WebP usa calidad .84. El hero desktop tiene una salida máxima de 1440×810 (aproximadamente 196 KB), con preload responsive independiente para móvil. Las fuentes latinas locales también tienen preload. El comparador extrae x=0 y x=600, y=0, 590×1180 en ambas mitades; excluye el divisor y los rótulos inferiores. Conserva una pequeña diferencia de perspectiva propia de las fotos, sin deformar para simular una alineación perfecta.

## Datos, contratos y seguridad

El snapshot revisado el 18 de diciembre de 2026 sigue siendo la fuente temporal. Precios publicados verificados en ARS: Combo 39990; Shampoo 8990; Aplicador 2390; Manopla 6390; Microfibra 5590; Revividor con aplicador de regalo 14990. La FAQ y el destacado reciben el precio del combo desde esa misma fuente. Se muestran importes sin centavos mediante Intl y moneda ARS explícita.

Todos los botones de compra conservan las fichas reales de Tiendanube. El frontend pide confirmar precio, disponibilidad y condiciones en la tienda. El Combo exterior incluye envío estándar gratis. El costo de envío de los artículos adicionales se calcula según el destino. Instagram es el único enlace social configurado. La página no solicita información personal, no procesa pagos y no requiere roles o credenciales. La API inactiva, su cliente y su hook fueron retirados; no hay operaciones de edición ni endpoints de historial.

El catálogo se actualiza manualmente en `src/catalog/snapshot.ts`. Revisar precio, disponibilidad, texto, categoría, URL HTTPS e imágenes de cada ficha, actualizar `catalogSnapshotCheckedAt`, su etiqueta y las fuentes y repetir las verificaciones. Conservar `CatalogProduct` y `CatalogVariant` para el snapshot; se elimina exclusivamente `CatalogResponse`, que pertenecía al contrato API retirado.

Decisiones vigentes del trabajo visual: dirección híbrida editorial aprobada, fotografías reales sin alterar packaging o resultados, navegación por anclas, condiciones de envío limitadas al combo, contenido visible sin JavaScript y movimiento reducido. El informe final se conserva en `audit/landing-redesign.md`; las propuestas y capturas previas fueron superadas. Su traspaso anterior a Workers queda sustituido por el plan aprobado de Cloudflare Pages, detallado en [DEPLOYMENT.md](DEPLOYMENT.md). La medición LCP del informe visual sigue pendiente de optimización y validación en el sitio desplegado; este ajuste no cambia el diseño.

## Validación y capturas

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm lint
pnpm test:publication
pnpm build
pnpm test:browser
pnpm test:privacy
pnpm security:scan
```

El build incluye TypeScript, Vite y HTML prerenderizado. Se registró una ejecución inicial satisfactoria de las 10 pruebas del backend antes de retirarlo; no hay un test backend final. Playwright revisa 1920×1080, 1440×900, 1280×720, 768×1024, 390×844 y 360×800: nombres, precios y destinos, cinco filtros, categorías, menú y Escape, range por teclado/arrastre/touch, FAQ, fuentes cargadas, imágenes, ausencia de overflow y de errores de consola/hidratación. También verifica desarrollo, preview prerenderizada sin JavaScript y movimiento reducido. No se solicita `/api/v1/catalog`.

Capturas: `output/playwright/landing-full-{ancho}.png`, más vistas iniciales, variante sin JavaScript, `verification.json`, `publication.json` y `privacy-{entorno}-{ancho}.png`. `node tests/verify-privacy.mjs` reconstruye producción y preview, inicia el servidor estático y valida las solicitudes, almacenamiento, Consent Mode, revocación, vencimiento, fallo de localStorage, política y consola. Configuración opcional: `CHROMIUM_PATH`. Los artefactos están excluidos de Git. Los destinos comerciales se comprueban contra el snapshot; no se realiza una compra.

## Publicación estática y seguridad

Destino: `https://32carwash.com` en Cloudflare Pages Free con integración Git, rama `main` y salida `dist/`. Las instrucciones operativas, variables, DNS, redirecciones, aceptación y recuperación están en [DEPLOYMENT.md](DEPLOYMENT.md).

`public/_headers` define nosniff, referrer, anti-frame, permisos y CSP de recursos locales. Solo los estilos permiten inline por compatibilidad con el diseño; los scripts no admiten `unsafe-inline` ni `unsafe-eval`. El build calcula hashes SHA-256 del JSON-LD exacto y rechaza scripts inline ejecutables. En producción, CSP permite conexiones de GTM y Analytics para la carga posterior al consentimiento; previews bloquean conexiones externas. No hay iframe de GTM ni conexiones de Analytics antes de una decisión afirmativa. Los formularios siguen bloqueados y las compras son enlaces HTTPS externos con `rel="noreferrer"`.

Producción requiere origen HTTPS y modo explícito para emitir `index,follow`, sitemap y JSON-LD. Las previews usan `noindex,follow` en HTML y HTTP; si hay origen configurado conservan canonical y metadata social del dominio final. `404.html` desactiva el fallback SPA, incluso para la antigua API. `tests/helpers/pages-server.mjs` reproduce esos contratos localmente, sin emular DNS, TLS, redirecciones de zona ni caché CDN. `tests/verify-publication.mjs` reconstruye producción y preview, verifica ambos en Chromium y deja la salida final en preview. Repetir estas comprobaciones sobre Pages antes de aceptar el despliegue.

## SEO y navegación de productos

Las seis fichas muestran los dos productos relacionados definidos en `src/catalog/details.ts` mediante tarjetas completas enlazadas a sus fichas. `ProductPage.tsx` reutiliza la fotografía, el nombre y el precio ARS del snapshot, con carga diferida y formato compartido. `product-page.css` mantiene dos columnas en escritorio y móvil, con fotografía lateral en escritorio y superior en pantallas pequeñas. Cada tarjeta admite foco y activación por teclado; debajo se conserva el enlace para volver al catálogo. La prueba de ofertas comprueba imágenes, precios, destinos internos, foco y distribución en 1440, 390 y 320 px.

El H1 describe la línea de productos y el texto promocional sigue destacando el combo. La precarga responsive usa el mismo recurso que la foto principal. El catálogo enlaza cada imagen y nombre con una ficha pública en `/productos/<slug>`. Comprar abre Tiendanube. Los enlaces de compra de las tarjetas y las fichas usan utm_source=32carwash.com, utm_medium=referral, utm_campaign=catalogo o ficha y utm_content con el ID público del producto. Permiten atribución en destino sin instalar scripts de analítica.

`src/catalog/details.ts` asocia cada ID del snapshot con su URL estable, título, resumen, consejo y dos productos relacionados. Al cambiar el catálogo, revisar esas referencias, las FAQ y los datos de uso. ProductPage presenta contenido estático, precio de referencia fechado y navegación nativa. No requiere sesión, hooks ni solicitudes. En producción, `scripts/prerender.mjs` añade a cada Product un Offer con ese precio ARS visible y el enlace HTTPS real de Tiendanube. No incluye stock, reseñas ni calificaciones porque no hay sincronización o fuente verificable. En desarrollo Vite muestra las fichas con React. Para validar metadatos, la oferta y el clic del botón principal en PowerShell, ejecutar:

```powershell
$env:VITE_SITE_URL = 'https://32carwash.com'
$env:VITE_PUBLICATION_ENV = 'production'
pnpm build
pnpm test:offers
```

`tests/verify-product-offers.mjs` abre las seis páginas prerenderizadas completas con Chromium headless, verifica que el Product/Offer coincida con el precio visible, recorre los destinos comerciales reales mediante una respuesta simulada y falla ante cualquier error de consola.

Cloudflare Bulk Redirects tiene activa la lista carwash_pages para 32-car-wash.pages.dev. El 301 conserva ruta y consulta y excluye subdominios. Tras publicar, comprobar las siete URL del sitemap y solicitar su lectura en Search Console con la propiedad verificada.

### Pruebas de catálogo y comparación visual

Ejecutar `pnpm build` y `node tests/verify-catalog.mjs`. El script inicia Vite y el servidor estático de preview en puertos asignados por el sistema, valida la identidad de ambos y espera la carga de los componentes, fuentes e imágenes. Si falla, guarda el diagnóstico en `output/playwright/verification.json` y, cuando hay una página abierta, una captura y el HTML. Los servidores locales se cierran al terminar. Se pueden indicar servidores externos mediante `TEST_BASE_URL` y `TEST_PREVIEW_URL`.

Para reproducir la evidencia anterior/posterior, compilar el commit `897d2ed` en una copia independiente del repositorio con las mismas dependencias y configuración de preview. Copiar su carpeta `dist` a `output/playwright/baseline-dist-897d2ed` (o indicar su ruta mediante `BASELINE_DIST`). Compilar la versión actual y ejecutar `node tests/capture-comparison.mjs`. Las 80 capturas, el manifiesto y el índice HTML de comparación se guardan en `output/playwright/comparison/`. Se incluyen portada, grilla, combo, pie y las seis fichas para 360, 390, 768 y 1440 px, con movimiento reducido y cookies opcionales rechazadas. Los controles fijos se ocultan solamente durante las capturas de secciones para evitar superposiciones.

Los enlaces de compra en la misma pestaña esperan el callback de click_tiendanube de GTM y un mínimo de 5500 ms desde el clic, debido al envío por lotes de GA4 observado en producción. El evento tiene eventTimeout de 5500 ms y un límite local independiente de 6000 ms. Se lee el href al navegar para conservar la decoración _gl de Google. Sin consentimiento de Analytics, la navegación es inmediata. La prueba local simula GTM; validar la entrega real con `node tests/verify-analytics-production.mjs` luego del despliegue.

El snapshot centraliza `brand` verificada en Tiendanube; el prerender la publica como `Product.brand` en el HTML inicial. No se publica `Offer.availability`: el stock del snapshot es manual y no hay una sincronización o caducidad garantizada para el HTML estático. Una consulta durante el build también podría quedar obsoleta después de publicarse y no coincide con un estado de stock visible en la ficha. Una alternativa pendiente de aprobación es resolver el stock en servidor con una caché de vigencia limitada, consultar el `Product/Offer` de la ficha pública enlazada y renderizar el mismo estado en el HTML visible y el JSON-LD. Al vencer la caché o fallar la verificación, omitir el atributo hasta obtener un nuevo dato válido. Esta alternativa requiere una fuente pública verificable y una modificación de la infraestructura de publicación; no agregar stock basándose solo en `available` del snapshot.

La política común de devoluciones se genera desde una única definici?n de `Organization.hasMerchantReturnPolicy` en el prerender de portada y fichas. Declara Argentina (AR), 10 días corridos, correo, devolución gratuita sin reposición y la URL oficial de Tiendanube. El plazo de reintegro de 3 días desde la recepción se conserva en la política comercial enlazada.

No se declara `OfferShippingDetails`: el envío estándar gratuito corresponde al combo si se compra solo, mientras que el envío expreso es pago y no hay una tarifa pública fija para codificar. El plazo comercial disponible es de 5–10 días hábiles en total; Google requiere valores `DAY` y no permite indicar en `ShippingDeliveryTime` que el rango es de días hábiles. Dividir el total entre preparación y tránsito inventaría condiciones. Los otros productos se cotizan por peso y destino. Mantener las condiciones visibles y no extender el envío gratis del combo a compras mixtas en el marcado estructurado.
