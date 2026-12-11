# Reformulación visual de 32 CarWash

Estado: implementación local completa, preparada para revisión visual. Sin commit, despliegue público, cambios de DNS, sincronización automática ni cambios en la lógica backend. La aprobación de rendimiento de producción está pendiente: el objetivo LCP no se alcanzó en la última auditoría de laboratorio.

## Archivos y componentes

| Grupo | Cambios |
| --- | --- |
| Composición | `src/App.tsx` organiza las doce etapas comerciales solicitadas y comparte el filtro con las categorías. |
| Nuevos componentes | `Header.tsx`, `LandingSections.tsx`, `ProductGrid.tsx`, `ProductCard.tsx`, `FeaturedCombo.tsx`, `Reveal.tsx`. |
| Componentes ajustados | `ResultsComparator.tsx`, `SiteFooter.tsx`, `SiteFooter.module.css`. Se retiró `CatalogCarousel.tsx`. |
| CSS | `src/index.css` y `src/components/landing-sections.css` reemplazan la cascada anterior. Nuevos `src/styles/tokens.css` y `motion.css`. |
| Datos | `snapshot.ts` cambia únicamente tres fotografías principales y sus arrays de imágenes; conserva contratos, importes y destinos. `src/catalog/format.ts` centraliza el formato de moneda. |
| Carga | `index.html` precarga el hero correspondiente al dispositivo y las dos fuentes locales latinas. |
| Recursos | Ocho originales preservados en `assets/`; 23 WebP en `public/images/`, con manifiesto `landing-assets.json`. `scripts/optimize-images.mjs` reproduce el procesamiento. |
| Verificación | `tests/verify-catalog.mjs` actualizado y nuevo `tests/audit-landing.mjs`. Artefactos ignorados en `.gitignore`. |
| Documentación | `README.md`, `frontend/README.md`, `backend/README.md` y este informe. |

La correspondencia completa entre las ocho fotos originales y las variantes está en `frontend/README.md` y en el manifiesto. Se conservan las fotografías existentes de accesorios. No se ajustan colores de productos, etiquetas o resultados. Los recortes del comparador conservan pequeñas diferencias de perspectiva; la composición original sigue disponible sin JavaScript.

## Comportamiento y animación

Hero editorial con fotografía real; beneficios compactos; grilla uniforme 3/2 columnas con los seis productos y cinco filtros; combo crema con precio compartido; categorías 7/5; comparador nativo accesible al 50%; marca, FAQ y cierre compacto. Solo Instagram aparece como red social. Los precios aprobados se mantienen y el envío gratis se limita al Combo exterior.

Reveal inicial escalonado, apariciones de una sola ejecución con IntersectionObserver, hover de cards de 4 px, zoom hasta 1.04/1.03 y flechas de 3 px. Sin dependencias nuevas. Se respeta movimiento reducido; ningún bloque depende del observer para permanecer visible.

## Validación final

- `pnpm lint`: satisfactorio.
- `pnpm test:backend`: 10/10 satisfactorios.
- `pnpm build`: TypeScript, Vite y prerender satisfactorios; preview con `noindex,follow`.
- `node tests/verify-catalog.mjs`: satisfactorio en 1920×1080, 1440×900, 1280×720, 768×1024, 390×844 y 360×800.
- Se revisan nombres, precios, destinos, filtros, categorías, alturas uniformes de cards, menú/Escape, comparador con teclado/mouse/touch y scroll vertical, FAQ, fuentes, imágenes, ausencia de overflow, errores de consola e hidratación.
- Verificados movimiento reducido, contenido prerenderizado sin JavaScript y ausencia de solicitudes al endpoint de catálogo.
- Revisión visual de capturas desktop y mobile; proporciones y etiquetas preservadas.
- Contrastes calculados para los pares principales: de 5,16:1 a 17,41:1. Esto no constituye una auditoría integral WCAG.

Capturas originales full-page: `output/playwright/landing-full-{1920,1440,1280,768,390,360}.png`. También se incluyen vistas iniciales, variante sin JavaScript, `verification.json` y `lab-audit.json`.

## Auditoría de laboratorio y limitaciones

Chromium local, caché desactivada, texto con gzip, CPU 4x, bajada de 1,6 Mbps y latencia de 150 ms. Una ejecución final por vista:

| Vista | LCP | CLS | Interacción máxima de muestra |
| --- | --- | --- | --- |
| Desktop 1440×900 | 5,06 s | 0,0157 | 88 ms |
| Mobile 390×844 | 2,54 s | 0,0022 | 136 ms |

El objetivo LCP ≤2,5 s queda pendiente. CLS y las interacciones de muestra están dentro de los objetivos. No son métricas de campo ni resultados Lighthouse; la muestra de interacción no reemplaza el INP de campo. Repetir la medición y completar la optimización antes de publicar.

Las verificaciones HTTP externas fueron bloqueadas por el entorno; la herramienta web tampoco pudo abrir Tiendanube o Instagram. Los enlaces conservan sus URLs aprobadas y fueron comprobados contra el snapshot. Se debe confirmar su respuesta y el checkout real desde el entorno de despliegue.

## Traspaso de publicación

Publicar posteriormente solo `dist/` mediante Cloudflare Workers con Static Assets, después de la aprobación visual y de resolver/verificar el LCP. Usar `pnpm install --frozen-lockfile` y `pnpm build`. En producción: `VITE_SITE_URL=https://32carwash.com` y `VITE_PUBLICATION_ENV=production`. En previews: `VITE_PUBLICATION_ENV=preview`, sin heredar `VERCEL_ENV=production`.

Configurar el proyecto Cloudflare, build/entornos, Static Assets `./dist`, HTTPS, redirección permanente WWW a dominio raíz, caché, compresión, headers y manejo de 404. Verificar canonical, sitemap, robots, Open Graph/Twitter y JSON-LD generados; mantener previews con noindex. Confirmar destinos externos y repetir los checks sobre el preview servido. No publicar secretos, originales o raíz del repositorio; no activar la API Vercel ni sincronización Tiendanube. Los detalles están en `frontend/README.md`.

Commit propuesto, sin ejecutar: `feat(landing): reformular diseño editorial de 32 CarWash`.
