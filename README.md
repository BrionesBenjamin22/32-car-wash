# 32 CarWash

Landing informativa para una marca argentina de productos de limpieza, mantenimiento y detailing automotor. El sitio dirige consultas y compras a la tienda online existente; no procesa pedidos ni pagos.

## Requisitos y comandos

- Node.js compatible con Vite 8 y pnpm.
- `pnpm install` instala dependencias.
- `pnpm dev` inicia el entorno local.
- `pnpm lint` valida el código.
- `pnpm build` verifica TypeScript, genera los recursos de Vite y prerenderiza la portada.
- `pnpm preview` sirve la salida estática de `dist/`.

## Variables de entorno

Copiá `.env.example` a `.env` para configurar el build. `VITE_SITE_URL` debe contener el dominio propio confirmado, sin barra final. El dominio todavía está pendiente; mientras no se defina, la página se genera con `noindex,follow`, sin canonical ni sitemap. Para habilitar indexación en producción, configurá `VITE_SITE_URL` y `VERCEL_ENV=production` o `VITE_PUBLICATION_ENV=production`. En un preview de Vercel se usa `VERCEL_URL` como origen absoluto para la imagen social, pero se conserva `noindex`.

El enlace comercial provisional de Tiendanube y el perfil de Instagram se centralizan en `src/data.ts`. Los envíos nacionales se comunican sin publicar costos, transportistas, plazos ni otras condiciones pendientes de validación.

## Estructura

- `src/App.tsx`: secciones, estados de filtros, menú, fichas de producto y revelado progresivo.
- `src/data.ts`: catálogo tipado, categorías, enlaces, nombre y descripción institucional.
- `src/index.css`: variables visuales, diseño responsive, foco accesible y movimiento reducido.
- `src/main.tsx`: hidratación de la portada prerenderizada.
- `scripts/prerender.mjs`: HTML estático, metadatos por entorno, datos estructurados de producción, `robots.txt` y `sitemap.xml`.
- `public/images/`: imágenes WebP locales extraídas de la referencia V5 Axion.
- `public/favicon.svg` y `public/social-card.svg`: recursos de marca.
- `tests/verify-ui.mjs`: prueba de navegador del flujo de la portada y validación SEO.
- `frontend/README.md`: documentación detallada de vistas, contratos, permisos, validaciones y comportamiento.

## Verificación de navegador

Con un runtime local de Playwright y Chromium/Chrome, ejecutá:

```powershell
$env:PLAYWRIGHT_MODULE = 'ruta absoluta a playwright-core/index.mjs'
$env:CHROMIUM_PATH = 'ruta absoluta a chrome.exe'
$env:TEST_BASE_URL = 'http://127.0.0.1:4173'
node tests/verify-ui.mjs
```

Para revisar metadatos después de un build preview, ejecutá `node tests/verify-ui.mjs` con `SEO_ONLY=true` y `EXPECT_INDEXABLE=false`. Para producción de prueba, usá un dominio reservado de pruebas como `https://example.test`, habilitá el entorno de producción y configurá `EXPECT_INDEXABLE=true`. No uses valores de prueba en el despliegue real. Las capturas se guardan en `tests/artifacts/`.

## Despliegue

La salida es estática y compatible con Vercel, Docker o un servidor web con proxy reverso. Para publicar, confirmá el dominio, las URLs definitivas, el contenido comercial y las condiciones logísticas; después, configurá el dominio en `VITE_SITE_URL`. No hay backend ni persistencia.
