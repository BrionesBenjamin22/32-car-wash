# Frontend 32 CarWash

Landing comercial pública en React, TypeScript, Vite y CSS nativo. Dirección visual Automotive Editorial Commerce: fotografía real, composición editorial asimétrica, catálogo ordenado y contraste oscuro/crema. Compra y confirmación de condiciones exclusivamente en Tiendanube. No hay carrito, checkout local, seguimiento externo ni sincronización automática.

## Composición y responsabilidades

`src/App.tsx` compone aviso/header, hero, beneficios, catálogo, combo exterior, categorías, resultados, marca, FAQ, cierre y footer. Mantiene únicamente la categoría seleccionada y obtiene combo/revividor del snapshot por su categoría.

| Archivo | Responsabilidad |
| --- | --- |
| `src/components/Header.tsx` | Header sticky, aviso que limita el envío gratis al Combo exterior, tienda visible en móvil, menú desplegable con Escape y cierre al navegar/cambiar a desktop. |
| `src/components/LandingSections.tsx` | Hero, beneficios SVG, categorías 7/5, identidad, FAQ nativas y cierre. Las categorías seleccionan Lavado/Neumáticos y navegan a `#productos`; con teclas modificadoras preservan la navegación nativa. |
| `src/components/ProductGrid.tsx` | Todos/Combos/Lavado/Accesorios/Neumáticos, recuento anunciado y grilla completa: tres columnas en desktop, dos hasta 1000 px y una debajo de 350 px. Reemplaza `CatalogCarousel.tsx`. |
| `src/components/ProductCard.tsx` | Foto sin mezcla de color, categoría, nombre completo, precio ARS y enlace individual siempre visible. No se inventan promociones. |
| `src/components/FeaturedCombo.tsx` | Foto editorial, contenido comercial confirmado y precio recibido desde el mismo snapshot. |
| `src/components/ResultsComparator.tsx` | Dos recortes alineados aproximadamente, range nativo con teclado/mouse/touch y `touch-action: pan-y`. Inicia al 50%; la imagen original completa funciona sin JavaScript. |
| `src/components/Reveal.tsx` | IntersectionObserver de una sola ejecución; el contenido es visible de forma predeterminada, también sin JS/observer y con movimiento reducido. |
| `src/components/SiteFooter.tsx` | Marca, navegación, información comercial e Instagram. Omite redes sin URL confirmada. Icono Instagram de Font Awesome Free, licencia CC BY 4.0, Fonticons. |
| `src/catalog/snapshot.ts`, `types.ts`, `format.ts` | Fuente comercial manual, contratos conservados y formato compartido `Intl.NumberFormat('es-AR')`. |
| `src/catalog/service.ts`, `useCatalog.ts` | Cliente validado y hook reservados para una integración posterior; no se importan ni ejecutan en la landing. |

## Cascada y sistema visual

Se reemplazó la acumulación de estilos previos por responsabilidades explícitas:

1. `src/styles/tokens.css`: paleta solicitada, fuentes y motion tokens.
2. `src/styles/motion.css`: animaciones compartidas y movimiento reducido.
3. `src/index.css`: reset, tipografía, contenedor de hasta 1400 px, controles y navegación global.
4. `src/components/landing-sections.css`: secciones y sus breakpoints agrupados.
5. `SiteFooter.module.css`: estilos encapsulados del pie.

Las familias registradas por Fontsource son exactamente `Manrope Variable` y `DM Sans Variable`, con `font-display: swap`. No se agregaron dependencias. H1 fluido de 64–92 px en desktop y 40–52 px en móvil; botones y enlaces tienen foco visible. El logo mantiene su recurso oficial y sus colores, sin recreación ni filtros.

Animaciones: aparición escalonada inicial de texto (500 ms, intervalos de 70 ms), fotografía del hero por opacidad (600 ms), reveal de títulos/cards/fotos (600 ms, hasta 16 px, una ejecución), elevación de cards de 4 px, zoom de cards hasta 1.04/categorías hasta 1.03 y flecha 3 px. Los hover fotográficos se limitan a puntero preciso; `prefers-reduced-motion` elimina animaciones/transiciones y desactiva scroll suave. El contenido principal empieza visible y el hero tiene prioridad alta de carga.

## Recursos originales y optimizados

Las imágenes de producción son 23 WebP en `public/images/`, con dimensiones reservadas y carga diferida fuera del hero. Los ocho originales se conservan localmente en `assets/`, fuera del código publicado. Las cards tienen prioridad de carga baja y variantes de 400/640/800 px para evitar descargar fotografías editoriales grandes en la grilla. Las secciones estáticas y las cards usan `memo` para evitar renders ajenos al filtro o al comparador.

| Original en `assets/` | Optimizado en `public/images/` | Uso |
| --- | --- | --- |
| `Shampoo + revividor 02.jpg` | `hero-detailing.webp`, `hero-detailing-960.webp`, `hero-detailing-mobile.webp` | Hero. Recorte móvil independiente: x=300, y=0, 1100×941; salida 800×684. |
| `Shampoo + revividor.jpg` | `shampoo-gel-editorial.webp`, `shampoo-gel-editorial-640.webp` | Identidad sobre fondo rojo. |
| `Shampoo - fondo blanco.jpg` | `shampoo-product.webp`, variantes `-400`, `-640` | Card, fondo original blanco. |
| `Shampoo - espuma.jpg` | `shampoo-foam.webp`, `shampoo-foam-640.webp` | Categoría Lavado. |
| `Revividor - piso.jpg` | `tire-gel-product.webp`, variantes `-400`, `-640`, `-800` | Categoría Neumáticos y card. |
| `Combo - piso.jpg` | `exterior-combo-product.webp`, variantes `-400`, `-640` | Card Combo exterior. |
| `Combo completo.jpg` | `exterior-combo-editorial.webp`, `exterior-combo-editorial-640.webp` | Sección destacada crema. |
| `Antes_despues.jpg` | `tire-before-after.webp`, `tire-before-after-640.webp`, `tire-before.webp`, `tire-after.webp` | Original estático y recortes del comparador. |

Las fotografías existentes de accesorios permanecen en `public/images/catalog/`. `imageSourceUrls` conserva la procedencia del snapshot público original; la tabla registra los reemplazos locales. No se alteran etiquetas, brillo, saturación ni resultados y no se aumenta la resolución. WebP usa calidad .84. El hero desktop tiene una salida máxima de 1440×810 (aproximadamente 196 KB), con preload responsive independiente para móvil. Las fuentes latinas locales también tienen preload. El comparador extrae x=0 y x=600, y=0, 590×1180 en ambas mitades; excluye el divisor y los rótulos inferiores. Conserva una pequeña diferencia de perspectiva propia de las fotos, sin deformar para simular una alineación perfecta.

## Datos, contratos y seguridad

El snapshot revisado el 8 de diciembre de 2026 sigue siendo la fuente temporal. Precios aprobados en ARS: Combo 39990; Shampoo 8990; Aplicador 2390; Manopla 6390; Microfibra 5590; Revividor con aplicador de regalo 14990. La FAQ y el destacado reciben el precio del combo desde esa misma fuente. Se muestran importes sin centavos mediante Intl y moneda ARS explícita.

Todos los botones de compra conservan las fichas reales de Tiendanube. El frontend pide confirmar precio, disponibilidad y condiciones en la tienda. El envío gratis se anuncia únicamente para el Combo exterior. Instagram es el único enlace social configurado. La página no solicita información personal, no procesa pagos y no requiere roles o credenciales; el backend no se modifica. No se crean endpoints de historial para una landing pública sin operaciones de edición.

## Validación y capturas

```sh
pnpm lint
pnpm test:backend
pnpm build
node tests/verify-catalog.mjs
```

El build incluye TypeScript, Vite y HTML prerenderizado. Las pruebas backend usan respuestas simuladas. Playwright revisa 1920×1080, 1440×900, 1280×720, 768×1024, 390×844 y 360×800: todos los nombres, precios y destinos, cinco filtros, categorías, menú y Escape, range por teclado/arrastre/touch, FAQ, fuentes cargadas, imágenes, ausencia de overflow y de errores de consola/hidratación. También verifica desarrollo, preview prerenderizada sin JavaScript y movimiento reducido. No se solicita `/api/v1/catalog`.

Capturas: `output/playwright/landing-full-{ancho}.png`, más vistas iniciales, variante sin JavaScript y `verification.json`. Los artefactos están excluidos de Git. Configuración opcional: `PLAYWRIGHT_MODULE`, `CHROMIUM_PATH`, `TEST_BASE_URL` y `TEST_PREVIEW_URL`. El script inicia/cierra servidores locales cuando no se proporcionan URLs. La comprobación de destinos valida URLs y navegación local; no realiza una compra.

## Traspaso al agente de despliegue: pendiente, no ejecutado

Destino acordado: `https://32carwash.com`, Cloudflare Workers con Static Assets. El artefacto es únicamente `dist/`, generado con `pnpm install --frozen-lockfile` y `pnpm build`. Esta etapa no modifica DNS ni publica. Referencia oficial: [configuración de Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/binding/).

1. Preparar configuración de Cloudflare para servir Static Assets desde `./dist`; definir proyecto, entornos de preview/producción y build reproducible en CI. No publicar la raíz del repositorio, `.env`, `assets/` originales ni el adaptador Vercel.
2. En el build definitivo, establecer `VITE_SITE_URL=https://32carwash.com` y `VITE_PUBLICATION_ENV=production`. En previews, usar `VITE_PUBLICATION_ENV=preview` y no heredar `VERCEL_ENV=production`. Los previews deben mantener `noindex,follow`.
3. Verificar después del build canonical `https://32carwash.com/`, `dist/sitemap.xml`, `dist/robots.txt`, Open Graph/Twitter y JSON-LD Organization/WebSite. `scripts/prerender.mjs` ya genera estos elementos según las variables. Sin dominio y modo de producción, no emite canonical/sitemap ni JSON-LD de producción.
4. Confirmar `public/social-card.png` visualmente y su URL absoluta de producción. Para compartir previews con imagen absoluta, el script actualmente usa `VITE_SITE_URL` o `VERCEL_URL`; si se desea usar el hostname de preview de Workers, adaptar ese origen en una tarea posterior sin habilitar indexación.
5. Configurar posteriormente el dominio/HTTPS y redirección permanente de `www.32carwash.com` a `https://32carwash.com`, preservando ruta y query. Comprobar respuestas reales de raíz, assets, rutas inexistentes, robots y sitemap.
6. Validar caché y compresión de assets, MIME, headers de seguridad compatibles y política de errores. La landing solo usa anclas y no necesita un fallback SPA indiscriminado. No se instalaron Wrangler ni integraciones de tracking.
7. El backend Vercel no se publica con los assets. No cargar credenciales Tiendanube ni activar API/sincronización. Una futura integración requerirá un adaptador Worker o servicio separado, manteniendo el contrato actual.
8. Repetir las pruebas funcionales y verificar el rendimiento y los destinos externos sobre el preview servido por Cloudflare antes de publicar.

Diseño visual aprobado. Pendientes de publicación: identificación/configuración del proyecto Cloudflare y estrategia concreta de caché/headers/redirección WWW.
