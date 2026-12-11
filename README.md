# 32 CarWash

Landing estática React/TypeScript para Cloudflare Pages Free, con catálogo local y compra externa en Tiendanube. No requiere servidor, Functions, Workers personalizados ni credenciales. El snapshot se revisó el 8 de diciembre de 2026; los precios y la disponibilidad definitivos se confirman en la tienda.

## Comandos

- `pnpm install --frozen-lockfile`: instala dependencias reproducibles con Node 22 y pnpm 10.33.2.
- `pnpm exec playwright install chromium`: instala el navegador de las pruebas.
- `pnpm dev`: inicia Vite en `http://localhost:5173`.
- `pnpm lint`: valida el código.
- `pnpm test:publication`: verifica configuración de publicación, CSP y seguridad de la limpieza.
- `pnpm build`: valida TypeScript, genera Vite y prerenderiza la portada estática.
- `pnpm test:browser`: verifica catálogo responsive, navegación, imágenes, contenido sin JavaScript, CSP, SEO de producción/preview y 404. Deja `dist/` en modo preview al finalizar.
- `pnpm audit` y `pnpm audit --prod`: auditan dependencias completas y de producción.
- `pnpm security:scan`: revisa firmas de credenciales en archivos versionados y públicos, sin imprimir valores ni leer `.env` locales.
- `pnpm maintenance:inspect`: genera inventario y referencias en `output/maintenance/inventory.json`.
- `pnpm maintenance:clean -- --apply`: borra exclusivamente el manifiesto revisado en `scripts/maintenance-manifest.json`; sin `--apply` simula.
- `pnpm preview`: sirve los archivos estáticos generados en `dist/`.

## Catálogo y sincronización

`src/catalog/snapshot.ts` contiene los seis productos visibles en la tienda pública, sus precios observados, descripciones, fotos locales y enlaces individuales. El módulo indica fecha y fuente; conserva las URLs de imagen originales para trazabilidad. Los precios son referencias que pueden cambiar; cada enlace lleva a la ficha Tiendanube para confirmarlos.

La integración inactiva fue retirada por el plan aprobado. `GET /api/v1/catalog` ya no existe y debe responder 404 en Pages. La portada se prerenderiza durante el build y ofrece contenido y enlaces de compra sin JavaScript. Una sincronización futura requiere un proyecto específico; ver [backend/README.md](backend/README.md).

Para actualizar el catálogo, revisar las fichas Tiendanube, editar el snapshot, su fecha y sus fuentes, y verificar importes, categorías, imágenes y enlaces. No presentar esos precios como información en vivo. Los seis productos actuales no necesitan paginación; mantener un máximo de nueve por página si crece el catálogo.

## Módulos

- `src/App.tsx`: composición de las secciones.
- `src/catalog/snapshot.ts` y `types.ts`: snapshot comercial y contrato tipado.
- `src/components/ProductGrid.tsx` y `ProductCard.tsx`: grilla completa, filtros y CTA hacia fichas de compra.
- `src/components/ResultsComparator.tsx`: comparador accesible mediante range y composición original estática sin JavaScript.
- `src/components/landing-sections.css`: estilos acotados del catálogo, beneficios, comparador y CTA.
- `frontend/README.md` y `backend/README.md`: contratos, responsabilidades y validaciones por módulo.
- `scripts/`: prerender, políticas de publicación, inventario, limpieza segura y revisión de secretos.
- `tests/`: verificación de publicación, mantenimiento y navegador con Playwright local fijado en el lockfile.

## Despliegue

Publicar únicamente `dist/` mediante Cloudflare Pages con integración Git y rama `main`. Configurar `VITE_SITE_URL=https://32carwash.com` en ambos entornos y `VITE_PUBLICATION_ENV=production` o `preview` según corresponda. Sin modo explícito, el build es preview. Producción sin origen HTTPS falla antes de publicar.

Build: `pnpm install --frozen-lockfile && pnpm build`. Configurar `SKIP_DEPENDENCY_INSTALL=1`, `NODE_VERSION=22` y `PNPM_VERSION=10.33.2` en Pages. El usuario autorizó ejecutar los commits restantes y el push de esta implementación.

`public/_headers` define la política de seguridad. El prerender agrega los hashes exactos del JSON-LD a `dist/_headers` y `X-Robots-Tag: noindex, follow` para previews. `public/404.html` evita el fallback SPA de rutas inexistentes. `pnpm preview` sirve Vite, pero no aplica `_headers`; las pruebas usan un servidor local que reproduce esos contratos estáticos.

La dirección visual Automotive Editorial Commerce y sus originales se conservan. Ver [frontend/README.md](frontend/README.md) para los componentes, recursos y validaciones, y [la guía de publicación](frontend/DEPLOYMENT.md) para configuración, DNS, controles de cuenta, aceptación y recuperación. Las capturas y propuestas anteriores al rediseño se retiran mediante el manifiesto; el informe visual final permanece en `audit/landing-redesign.md`.
