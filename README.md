# 32 CarWash

Landing institucional y catálogo de productos. El checkout y la confirmación de precios vigentes suceden en la tienda Tiendanube. El catálogo de la landing es un snapshot estático revisado el 8 de diciembre de 2026; todavía no se sincroniza en runtime.

## Comandos

- `pnpm install`: instala dependencias.
- `pnpm dev`: inicia Vite en `http://localhost:5173`.
- `pnpm lint`: valida el código.
- `pnpm test:backend`: prueba la integración backend aislada.
- `pnpm build`: valida TypeScript, genera Vite y prerenderiza la portada estática.
- `node tests/verify-catalog.mjs`: prueba con Chromium la landing, enlaces de compra, filtros y comparador; configura `PLAYWRIGHT_MODULE`, `CHROMIUM_PATH`, `TEST_BASE_URL` y `TEST_PREVIEW_URL` si hace falta.
- `pnpm preview`: sirve los archivos estáticos generados en `dist/`.

## Catálogo y sincronización

`src/catalog/snapshot.ts` contiene los seis productos visibles en la tienda pública, sus precios observados, descripciones, fotos locales y enlaces individuales. El módulo indica fecha y fuente; conserva las URLs de imagen originales para trazabilidad. Los precios son referencias que pueden cambiar; cada enlace lleva a la ficha Tiendanube para confirmarlos.

La integración con la API oficial queda pendiente. El frontend no llama `/api/v1/catalog`, no necesita credenciales y puede renderizar el catálogo en build y sin JavaScript. `src/catalog/service.ts` y `src/catalog/useCatalog.ts`, la función `api/v1/catalog.js` y `backend/src/catalog/` se conservan separados como base técnica futura y no son usados por la landing actual. No se verificó una sincronización con credenciales reales.

## Módulos

- `src/App.tsx`: composición de las secciones.
- `src/catalog/snapshot.ts` y `types.ts`: snapshot comercial y contrato tipado.
- `src/catalog/service.ts` y `useCatalog.ts`: cliente y hook reservados para la integración futura.
- `src/components/ProductGrid.tsx` y `ProductCard.tsx`: grilla completa, filtros y CTA hacia fichas de compra.
- `src/components/ResultsComparator.tsx`: comparador accesible mediante range y composición original estática sin JavaScript.
- `src/components/landing-sections.css`: estilos acotados del catálogo, beneficios, comparador y CTA.
- `api/v1/` y `backend/src/catalog/`: backend de lectura Tiendanube, separado del runtime de la landing.
- `frontend/README.md` y `backend/README.md`: contratos, responsabilidades y validaciones por módulo.
- `tests/`: pruebas unitarias backend y verificación Playwright de la landing estática.

## Despliegue

`pnpm build` genera y prerenderiza la landing estática. El backend Tiendanube permanece pendiente de activación; las credenciales no se exponen al cliente. La tienda e Instagram se centralizan en `src/data.ts`. Para indexación pública se debe configurar `VITE_SITE_URL` con el dominio confirmado.

La dirección visual es Automotive Editorial Commerce: fotografía original optimizada, grilla comercial, combo sobre fondo crema y secciones editoriales. Ver `frontend/README.md` para el sistema visual, la correspondencia de recursos y la configuración pendiente de publicación en `https://32carwash.com` mediante Cloudflare Workers con Static Assets.
