# Frontend 32 CarWash

Landing comercial e institucional hecha con React, TypeScript y Vite. La tienda externa realiza las compras y confirma los precios vigentes. La portada no hace llamadas de catálogo en runtime.

## Vistas y módulos

- `src/App.tsx`: portada, catálogo, beneficios, cuidado automotor, resultados, Nosotros, preguntas frecuentes y cierre.
- `src/catalog/snapshot.ts`: seis fichas públicas verificadas manualmente el 8 de diciembre de 2026; incluye precios observados, descripción, categorías editoriales, fotos de producto y enlaces canónicos de Tiendanube. `catalogSnapshotSource` registra la página del catálogo.
- `src/catalog/types.ts`: tipos del snapshot y de la integración futura.
- `src/catalog/service.ts` y `useCatalog.ts`: cliente, validación, estados y reintento para la futura API; no están importados por `App` ni llamados al navegar.
- `src/components/CatalogCarousel.tsx`: filtro editorial Combos, Accesorios, Lavado y Neumáticos; carrusel de tres tarjetas en escritorio, dos en tablet y una en móvil. Soporta mouse, tacto, teclas y movimiento reducido. Cada producto lleva a su ficha.
- `src/components/ResultsComparator.tsx`: presenta las dos fotos del mismo neumático con etiquetas Antes y Después. Se muestran juntas en escritorio y apiladas en pantallas móviles; no necesita JavaScript ni control deslizante.
- `src/components/landing-sections.css`: estilos localizados de las secciones.
- `src/components/SiteFooter.tsx`: marca, navegación, tienda y redes. Los iconos son de [Font Awesome Free 7.3.1](https://fontawesome.com/license/free), CC BY 4.0, © Fonticons, Inc.
- `src/data.ts`: enlaces comerciales centrales. Agregá `links.tiktok` y `links.facebook` con sus URLs oficiales para activar los enlaces del pie; sin URL se muestran como texto no interactivo.

## Precios y fuente

La landing presenta los importes publicados en la tienda al momento de revisar el snapshot. Se informan como referencia con fecha y la FAQ pide confirmar el valor, stock, variantes y envío en cada ficha. No se afirma sincronización automática. Las fotos de catálogo están guardadas localmente en WebP bajo `public/images/catalog/`; `imageSourceUrls` conserva el origen público de CDN por producto. Antes/después usa `public/images/comparador-antes.webp` y `comparador-despues.webp`.

Productos capturados: Combo exterior ($39.990, envío gratis), Shampoo para Autos 500 ml ($8.990), Aplicador para gel Laffite ($2.390), Guante manopla Laffite ($6.390), Microfibra 60x40 Laffite ($5.590) y Gel Revividor de Neumáticos 500 ml + aplicador de regalo ($14.990). Valores en ARS con formato local.

## Permisos, validación y accesibilidad

La página es pública, no solicita datos personales ni procesa pagos. Los botones de compra enlazan a Tiendanube. El snapshot es contenido local con enlaces HTTPS explícitos, sin roles ni secretos.

Los chips anuncian la selección con `aria-pressed` y el recuento de resultados como estado. El carrusel se recorre por desplazamiento, con «Anterior» y «Siguiente» cuando hay desborde, y por teclado (Izquierda, Derecha, Inicio y Fin). Las tarjetas de rutina llevan a `#productos` con Lavado o Neumáticos seleccionados; sin JavaScript llevan al catálogo completo. El comparador usa `figure`, `figcaption` y textos alternativos descriptivos, y su contenido está en el HTML prerenderizado. FAQ usa `details/summary`, se conserva el enlace para saltar al contenido y se respetan movimiento reducido y foco visible.

## Integración futura con backend

La API de lectura está organizada en `api/v1/` y `backend/src/catalog/`. El contrato del frontend está en `types.ts`; `service.ts` valida la respuesta y `useCatalog.ts` administraría carga y fallos. Ninguno forma parte del flujo actual. Al activar sincronización, reemplazar el snapshot por este hook, cargar credenciales solo en el servidor y mantener enlaces/filtros y presentación accesibles.

## Pruebas

Desde la raíz:

```sh
pnpm lint
pnpm build
pnpm test:backend
node tests/verify-catalog.mjs
```

Playwright verifica los seis nombres/precios/enlaces, ausencia de requests a `/api/v1/catalog`, filtro Combos, carrusel teclado, FAQ, CTA, imágenes, vistas 390/768/1440 px y la portada prerenderizada sin JavaScript. Las capturas se guardan en `tests/artifacts/`. Configurá `PLAYWRIGHT_MODULE`, `CHROMIUM_PATH`, `TEST_BASE_URL` y `TEST_PREVIEW_URL` según la instalación local.

## Presentación híbrida y verificación visual

El hero combina el texto de marca a la izquierda y las fotografías originales de shampoo y gel al costado. En pantallas pequeñas el contenido se apila y la navegación abre un panel desde el control naranja «APERTURA MENÚ», con foco visible y cierre al seguir un ancla. El aviso superior limita el envío gratis al Combo exterior y remite a consultar condiciones. No se procesan pedidos ni se sincronizan importes desde el navegador.

La hoja `src/components/landing-sections.css` contiene los estilos acotados de la presentación y de las secciones. Los assets, el catálogo, el comparador, el contenido prerenderizado, los enlaces externos y el contrato de solo lectura `GET /api/v1/catalog` se conservan.

`node tests/verify-catalog.mjs` inicia y cierra un servidor Vite de desarrollo y otro de preview en `127.0.0.1:5173` y `127.0.0.1:4173`. Recorre el flujo en navegador real a 390, 768 y 1440 px, verifica el menú, el catálogo, los accesos por categoría y el pie, comprueba la consola, guarda capturas en `tests/artifacts/` y comprueba el prerender sin JavaScript. Requiere que exista `dist/` (generado por `pnpm build`), Playwright y Chromium disponibles; `PLAYWRIGHT_MODULE` y `CHROMIUM_PATH` permiten indicar instalaciones globales.
