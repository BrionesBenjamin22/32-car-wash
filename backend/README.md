# Backend retirado: arquitectura estática

El plan aprobado retira la integración inactiva con Tiendanube. El sitio se publica en Cloudflare Pages Free como archivos estáticos y no ejecuta servidor, Functions, Workers personalizados ni almacenamiento remoto.

## Cambio de contrato

`GET /api/v1/catalog` deja de existir. En Pages debe responder HTTP 404 mediante `public/404.html`, igual que cualquier ruta inexistente. Se retiraron el adaptador Vercel, controller, service, model, declaraciones de Vite, middleware local, cliente/hook frontend, tipo de respuesta API y pruebas exclusivas del servidor. No hay payloads, estados relacionales, permisos por rol ni historial backend en esta landing pública de solo lectura.

El catálogo sigue en `src/catalog/snapshot.ts`, con `CatalogProduct` y `CatalogVariant`, fuente comercial, fecha de revisión y procedencia de imágenes. La compra, la disponibilidad y los precios finales se resuelven en Tiendanube. Las actualizaciones del snapshot son manuales y quedan trazadas mediante Git.

## Configuración y seguridad

No cargar credenciales privadas de Tiendanube en Pages ni en variables `VITE_`. `.env.example` contiene únicamente las dos variables públicas del build. Los archivos `.env` locales se mantienen ignorados y no se publican. HTTPS, cabeceras, CSP, 404, CDN y separación de preview/producción se documentan en `frontend/DEPLOYMENT.md`.

## Validación de la retirada

Antes de eliminar la implementación se ejecutaron satisfactoriamente sus 10 pruebas, lint y build. El comando `test:backend` fue retirado. La validación final usa `pnpm test:publication`, `pnpm test:browser`, `pnpm security:scan`, lint y build; comprueba que no haya llamadas a la API retirada, que la ruta sea 404 y que el artefacto no incluya código servidor o secretos.

## Sincronización futura

Una futura integración exige un proyecto específico: contrato versionado, responsabilidades separadas, credenciales de servidor con permisos mínimos, validación de respuestas del proveedor, límites de consumo, caché, auditoría, pruebas y adaptador compatible con el entorno elegido. No reactivar un endpoint mediante un fallback de la landing ni asumir que existe el contrato anterior.

## Privacidad y publicación estática

No existe un backend para el consentimiento ni para la política de privacidad. El frontend centraliza el contacto y la versión de política y conserva preferencias únicamente en `localStorage`; si el navegador no puede escribir, Analytics permanece desactivado. Los derechos y consultas se canalizan al correo publicado. La política explica el procesamiento del alojamiento, proveedores, cookies y enlaces externos sin afirmar que haya una API propia.

## Eventos de analítica

Este proyecto no tiene receptor de eventos, base de datos ni endpoints de analítica. El frontend autorizado por consentimiento entrega `view_item`, `select_item` y `click_tiendanube` al `dataLayer` de GTM/GA4 únicamente en el dominio de producción. No se instrumentan ventas ni datos personales. Alcance, parámetros y configuración remota de GTM/GA4 están documentados en `frontend/ANALYTICS.md`; la validación remota requiere acceso a Tag Assistant y DebugView y no cambia la arquitectura estática.

GTM y GA4 se descargan solamente después de otorgar consentimiento analítico en el dominio de producción. El estado publicitario permanece denegado. `public/_headers` permite los destinos de Analytics solo en la CSP de producción; previews mantienen `connect-src 'none'`. No se inyectan iframes ni se procesa consentimiento en servidores, Functions o Workers. Las pruebas de privacidad interceptan la solicitud a GTM para no generar tráfico real de medición.

El prerender genera la portada y un HTML en dist/productos por cada producto. Pages sirve las rutas sin extensión. El build falla ante fichas faltantes o rutas repetidas. No se agregan endpoints ni credenciales.

## Oferta de producto en datos estructurados

Las seis fichas prerenderizadas incluyen `Product.offers` con `@type: Offer`, el precio en ARS del snapshot comercial visible en la ficha y la URL HTTPS real del mismo producto en Tiendanube. El precio lleva fecha de referencia en el contenido y debe confirmarse en la tienda. No se declara `availability`, `review` ni `aggregateRating`: el sitio no sincroniza stock ni recopila valoraciones. La portada no presenta ofertas individuales en sus datos estructurados. `tests/verify-product-offers.mjs` abre las fichas con Chromium headless, compara la oferta con el contenido visible y sigue el botón principal hacia el destino real simulado localmente. Se sigue la guía de Google para [datos estructurados de Product snippets](https://developers.google.com/search/docs/appearance/structured-data/product-snippet), que exige un precio en Offer y recomienda `priceCurrency`; no se añaden propiedades opcionales sin datos verificables.

Este marcado describe el snapshot público, no una conexión de backend ni un precio en tiempo real. Si cambia el catálogo, actualizar primero `src/catalog/snapshot.ts` con datos verificados y volver a ejecutar la validación. La actualización del precio se mantiene manual.

En producción, el sitemap incluye la portada, `/privacidad` y las seis fichas canónicas. La portada declara Organization, WebSite e ItemList; privacidad no declara schema de producto. Cada ficha declara Product con Offer y BreadcrumbList. El Offer publica el precio ARS vigente en el snapshot visible y el enlace real al producto de Tiendanube, sin afirmar disponibilidad. La CSP incorpora los hashes de los bloques JSON-LD generados. Preview conserva noindex tanto en HTML como en cabeceras y omite sitemap y JSON-LD.

El catálogo estático distingue el ID interno de la variante comercial de Tiendanube (`tiendanubeVariantId`, cadena). La variante alimenta los eventos GA4 sin modificar rutas ni contratos de compra.

La política común de devoluciones se genera desde una única definici?n de `Organization.hasMerchantReturnPolicy` en el prerender de portada y fichas. Declara Argentina (AR), 10 días corridos, correo, devolución gratuita sin reposición y la URL oficial de Tiendanube. El plazo de reintegro de 3 días desde la recepción se conserva en la política comercial enlazada.
