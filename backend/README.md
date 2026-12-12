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

## Publicación SEO estática

El build de producción permite en la CSP los scripts e iframe de www.googletagmanager.com y los destinos de medición de Google Analytics para imágenes y conexiones. Se mantienen los hashes del JSON-LD. Las previews conservan connect-src 'none' y no cargan el contenedor. La integración usa identificadores públicos y no agrega secretos, endpoints ni almacenamiento del lado servidor. Las pruebas de publicación interceptan GTM para evitar tráfico de prueba.

El prerender genera la portada y un HTML en dist/productos por cada producto. Pages sirve las rutas sin extensión. El build falla ante fichas faltantes o rutas repetidas. No se agregan endpoints ni credenciales.

En producción, el sitemap incluye las siete rutas canónicas. La portada declara Organization, WebSite e ItemList. Cada ficha declara Product y BreadcrumbList sin Offer porque el stock y el precio del snapshot no se sincronizan. La CSP incorpora los hashes de los bloques JSON-LD generados. Preview conserva noindex tanto en HTML como en cabeceras y omite sitemap y JSON-LD.
