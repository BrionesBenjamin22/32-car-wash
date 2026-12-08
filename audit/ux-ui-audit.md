# Auditoría UX/UI inicial — 32 CarWash

Fecha: 8 de diciembre de 2026. Alcance: revisión del repositorio, configuración, documentación de marca y capturas locales de la landing actual. Este informe propone dirección visual y un plan de validación; no autoriza implementación. Esperar aprobación visual antes de tocar la interfaz.

## Estado y límites de esta fase

- Se leyó `AGENTS.md`, `frontend/README.md` y `backend/README.md`. El árbol de trabajo ya tenía cambios locales en `.gitignore` y `src/index.css`; se conservaron sin modificaciones. No se creó commit.
- Se ejecutó Vite en `http://127.0.0.1:5173/`. El host de browser CUA no estaba disponible, pero la máquina ya tenía Chromium 1248 y `playwright` 1.63 instalados globalmente; se usaron en su ubicación existente sin agregar dependencias al proyecto.
- Se ejecutó `tests/verify-catalog.mjs` contra Vite y el preview del build `http://127.0.0.1:4173/`: **PASS** en 390/768/1440, seis productos/precios/enlaces, filtro Combos, carrusel por teclado, imágenes, comparación, FAQ, CTA, cero llamadas al API y render sin JS. El script generó las capturas `initial-*` durante esta sesión. También se generaron `verified-*` después de recorrer cada elemento `[data-reveal]` y decodificar imágenes, para que las secciones que entran al viewport sean visibles.
- Se inspeccionó visualmente la captura full-page mobile nueva. El navegador coloca el header sticky y el skip link en posiciones intermedias al rasterizar la página larga; son artefactos de captura full-page, no una observación de que se solapen al desplazarse normalmente. La captura inicial del verificador también toma una respuesta FAQ abierta por las interacciones previas del propio test.
- Prueba manual adicional con Playwright a 390 px: abrir menú → `aria-expanded=true` y nav visible; navegar a ancla Productos → menú cerrado; sin desbordamiento horizontal; al emular `prefers-reduced-motion`, ticker con `animation:none`. El verificador confirma hrefs de fichas a Tiendanube. No abrió una pestaña externa desde el click automatizado; una navegación directa a la tienda fue bloqueada por el entorno (`ERR_NETWORK_ACCESS_DENIED`). Por eso no se validaron allí página, compra, precio o disponibilidad en vivo.
- La carpeta Google Drive indicada respondió con documentación comercial accesible. Se leyeron “32 CarWash — Identidad comercial” (borrador pendiente de aprobación) y “Paleta del logo oficial de 32 Car Wash”. Se excluyeron las carpetas financieras y de proveedores. En especial: posicionamiento premium accesible, venta de productos (no prestación de servicios), tono profesional/cercano con voseo, promesas verificables, base negra y acentos amarillo–naranja–rojo. El documento de identidad aún no es manual aprobado.
- Kombai CLI 0.4 quedó instalado en configuración de usuario porque no había herramienta `canvas_app`. La configuración tocada fue `C:\Users\Benjamin\.codex\config.toml`; el primer launcher local faltaba y el fallback oficial `npx @kombai/cli@0.3.0 mcp install codex` informó `CLI_UPDATED 0.3.0 → 0.4.0`. La sesión autenticada se ejecutó como cuenta de Kombai; se creó Canvas privado y se compartieron propuestas visuales basadas solo en fuentes públicas del repo y assets de marca/producto, excluyendo secretos y documentos financieros. La vista se abrió mediante Kombai web porque esta conversación no expone `canvas_app`.

## Reconocimiento técnico y estructura

| Área | Evidencia actual |
|---|---|
| Framework y runtime | React 19.3.1, React DOM 19.3.1, TypeScript 6.0.3, Vite 8.3.5 en la salida del build; Node 22.22.3, pnpm 10.33.2. |
| Aplicación | Landing de una sola ruta, español `es-AR`; `src/App.tsx` compone la página. No se observa router. La tienda de compra y pago es Tiendanube externa. |
| Catálogo | `src/catalog/snapshot.ts` aporta un snapshot local de seis productos, con precios de referencia y fecha 8/12/2026, imágenes locales en WebP y enlaces canónicos. `CatalogCarousel.tsx` filtra categorías y desplaza tres tarjetas en desktop, dos en tablet y una en móvil. API futura se encuentra separada en `backend/src/catalog/`, `api/v1/catalog.js` y `vite.config.ts`; la landing actual no la consulta. |
| Secciones/componentes | Header y navegación, hero, catálogo, beneficios, cards de rutina, resultados comparativos, Nosotros, FAQ, cierre y footer. Componentes separados: `CatalogCarousel`, `ResultsComparator`. |
| Tokens observables | Fondo `#080807`, texto `#f1efe8`, muted `#aaa7a0`, borde blanco al 12 %, acento `#fd8b03`, crema `#eeeae0`; display Manrope y texto DM Sans. Valores centralizados parcialmente como custom properties en `src/index.css`. |
| Responsive | Breakpoints principales 1020, 900, 700, 600 y 380 px en las hojas actuales. El catálogo se reorganiza 3/2/1; Nosotros pasa de dos columnas con imagen sticky a columna; comparador apila en móvil; filtros hacen wrap. |
| Assets | `public/images/`: logo, hero shampoo/gel, detalle shampoo/gel, dos formatos de Nosotros, fotos Antes/Después y 10 fotos de catálogo. Las capturas de producto muestran etiqueta original; se recomienda conservarla intacta. `public/social-card.png` y `.svg`, favicon. |
| Motion | Reveal con IntersectionObserver, ticker de envío, scroll suave, elevación/zoom en hover; `prefers-reduced-motion` desactiva animaciones/transiciones. No usa librería de animación. |
| SEO/render | `index.html` declara `es-AR`, viewport, title y description. `scripts/prerender.mjs` incrusta HTML, robots y datos estructurados Organization/WebSite; canonical, OG image y sitemap dependen de URL de producción confirmada. Build marca el prerender actual `noindex preview`. |

## Recorrido visual por sección

| Sección | Observación sobre la versión capturada | Lectura UX |
|---|---|---|
| Header / hero | Fondo negro, claim grande y dos productos de marca propia al centro con notas de uso; CTA “Conocé los productos”. Aviso ticker “Envío gratis” en header. | Buena identificación de categoría y protagonismo del packaging. En 390 px los botones de cabecera compiten por ancho; comprobar menú con dedo y foco. El ticker repite una afirmación comercial general, pero el snapshot solo etiqueta envío gratuito al Combo exterior. Alinear el alcance del claim con la condición vigente.
| Catálogo | Filtros accesibles, tres cards visibles a 1440, una en 390; fotos dentro de superficies cuadradas; títulos, descripción resumida, precio de referencia y enlace individual de compra. | Conversión directa y destino explícito. En móvil el wrap de filtros + controles deja poco espacio y hace la selección larga. Las imágenes tienen contextos/fondos distintos pese a superficie homogénea; normalizar encuadre y tratamiento de fondo sin reconstruir etiquetas. Los precios sí son reales según snapshot fechado; mantener fecha y confirmación en ficha externa.
| Beneficios | Tres argumentos de marca, con encabezado en columna propia en escritorio y stack en móvil. | Contenido ordenado, aunque compite con la explicación del hero y sección editorial. Mantener solo si cada punto añade una prueba o ventaja concreta.
| Cuidado automotor | Dos tarjetas fotográficas de rutina, shampoo y gel como ejes separados. | Fuerte vínculo entre producto y uso. Las tarjetas revelan con scroll; las capturas `verified-*` se generaron después de hacer entrar todos los reveals al viewport. |
| Resultados | Dos fotos del mismo neumático lado a lado en desktop/tablet y apiladas en móvil, caption Antes/Después. | Evita un deslizador que se sienta problemático en táctil y mantiene evidencia comparativa. No sobreescribir ni recortar de modo que debilite la comparación; probar alt/lectura lineal. |
| Nosotros | Imagen cuadrada sticky en desktop y horizontal en móvil; narrativa de identidad, propuesta y cuidado. | Buena zona institucional, pero la imagen sticky y varios pasos verticales extienden el recorrido. El documento interno aún es borrador: revisar las afirmaciones con el titular antes de publicar claims nuevos. |
| FAQ | `details/summary` con siete preguntas; respuestas sobre uso, precios, envíos y canales. | Patrón nativo y de bajo mantenimiento. El precio del combo y envío gratis son puntuales/temporales: comprobar que fecha, disponibilidad y beneficio sigan vigentes cada vez que se actualice el snapshot. |
| Cierre/footer | CTA final de compra, marca, anclas y redes. | Repite CTA al final, útil para recorrido largo. Verificar orden de tabulación después del menú mobile. |

## Hallazgos priorizados

Tipo: **objetivo** = observable en archivo o screenshot; **consistencia** = brecha entre decisiones de marca/contenido/estilo; **preferencia** = recomendación de diseño que necesita aprobación.

| Tipo / hallazgo | Impacto | Esfuerzo | Evidencia y acción propuesta |
|---|---:|---:|---|
| Objetivo — la barra animada de “Envío gratis” no ofrece control persistente de pausa | Medio–alto, accesibilidad | Bajo | En `src/index.css` solo pausa por `:hover`/`:focus-within`; sus spans internos son `aria-hidden` y no enfocables. La preferencia reducida apaga animation correctamente. Dar control de pausa/reproducción accesible o reemplazar por anuncio estático con condición exacta. |
| Consistencia — promesa de envío sin condición en ticker frente al snapshot | Alto, confianza y conversión | Bajo | `src/App.tsx` repite “Envío gratis” y ofrece “Envíos a todo el país”; catálogo detalla envío gratuito únicamente en Combo exterior y README aclara condiciones por localidad. Ajustar el mensaje a una política confirmada. |
| Objetivo — backgrounds fotográficos heterogéneos dentro de cards | Medio, percepción de catálogo | Bajo–medio | Capturas `initial-desktop-1440.png`/`initial-mobile-390.png`: Combo es foto de escena, shampoo y aplicador usan fondo claro. Aplicar marco/canvas neutral consistente y proporciones, sin fabricar producto, etiqueta ni precio. |
| Objetivo — capturas full-page dejan secciones reveal vacías | Alto para QA visual; nulo si el runtime revela al entrar al viewport | Bajo | Capturas existentes: bloque de cards de rutina y pasos de Nosotros no aparecen. El observador se activa por intersección; el verificador no recorre todos los bloques antes de capturar. Modificar estrategia de captura/espera para recorrer la página o verificar el runtime de navegador antes de atribuirlo al producto. |
| Objetivo — texto auxiliar muy pequeño en captions/eyebrows | Medio, legibilidad | Bajo | CSS define eyebrow 11 px desktop y 9 px en móvil; varios metadata del producto quedan en ese nivel. Reservarlo a decorativo y subir texto informativo clave a 12–13 px, revisando densidad mobile. |
| Objetivo — puntos de uso de precio/stock requieren actualidad operativa | Alto, exactitud comercial | Bajo | Snapshot fechado en `src/catalog/snapshot.ts`, declarado estático en `frontend/README.md`; UI ya remite a Tiendanube. Definir rutina de revisión/fecha y ocultar precio local desactualizado si no se refresca. No llamar a estos importes “en vivo”. |
| Preferencia — ordenar el relato hacia decisión de compra | Medio, conversión | Medio | Hero y catálogo ya priorizan shampoo/gel; después beneficios, dos tarjetas de rutina y prueba social visual. Probar reducir repetición y subir evidencia de uso/resultado cerca del CTA de compra. Validar con titular del negocio antes de reordenar. |
| Preferencia — normalizar radios, líneas y elevaciones entre piezas | Bajo–medio | Bajo | Las secciones comparten oscuro/crema/naranja, pero tarjetas de catálogo/editorial y CTA usan radios/bordes diferentes. Definir un pequeño set de tokens antes de cambios visuales, sin tocar estilos base globales sin permiso. |

## Dirección visual propuesta para revisión

Las dos direcciones mantienen el stack y los assets fotográficos actuales. No inventan precio, claims, reviews, rendimiento o especificaciones; se conservan etiquetas originales. Ambas aplican movimiento reducido y atención al foco/contraste.

**A — Refinamiento conservador:** conservar layout editorial oscuro, el hero de producto, el orden del catálogo, tipografía display y tonos de marca. Afinar jerarquía/espacios, hacer consistente el fondo de las fotos en tarjetas, dar pausa accesible o estado estático al ticker, mejorar legibilidad de metadata, y revisar la densidad del menú/filtros en teléfono. Riesgo y complejidad bajos; permite comparar con la marca actual.

**B — Realce creativo:** hacer al shampoo rojo y al gel azul un dúo visual de color más dominante sobre fondo de estudio negro/gris, usar foto de producto grande y bloques de uso como ritmo editorial, acercar el antes/después al bloque de compra, y reemplazar ticker por una banda inmóvil de despacho con lenguaje condicional aprobado. En tablet cambiar navegación de cards a paginación con estados claros, en teléfono llevar CTA al final de cada bloque de producto. Riesgo creativo medio; requiere validar que las fotos disponibles bastan, con texturas/contrastes que no modifiquen etiquetas, y evitar parecer prestador de lavado profesional.\n\n**Dirección recomendada para continuar — variante híbrida solicitada por el usuario:** conservar la identidad y el lenguaje visual de A y usar la composición inicial de B con copy a la izquierda y shampoo/gel al costado. La observación explícita del usuario confirma preferencia por esta composición. La variante híbrida está preparada en Canvas en desktop y móvil; permanece como propuesta visual y aún no se implementó.

| Criterio | Actual | A — Refinamiento | B — Realce creativo |
|---|---|---|---|
| Identidad | Oscuro, naranja, tipografía editorial; marca visible | Mantiene identidad reconocible y afina consistencia | Mayor contraste entre rojos/azules de los dos productos |
| Jerarquía | Claim y productos claros; catálogo debajo | Misma jerarquía con CTA y textos auxiliares más legibles | Productos y evidencia ocupan más presencia que el claim |
| Diferenciación | Moderna, estética detailing premium | Mejora pulido sin riesgo de ruptura | Más carácter de campaña, necesita material real suficiente |
| Responsive | Regla 3/2/1 en catálogo, fotos antes/después apiladas | Conserva patrón; mejora controles y wrap | Ajusta navegación/CTA para teléfono y tablet |
| Navegación | Anclas + carrusel horizontal | Conserva y fortalece feedback/foco | Cards con paginación/selección explícita por viewport |
| Conversión | Varios CTAs a Tiendanube | Más claridad de condiciones y salida a ficha | Acerca producto, uso y CTA por producto |
| Accesibilidad | Skip link, foco, FAQ nativa, aria, reduced-motion | Toma esos fundamentos y agrega pausa, legibilidad y pruebas de foco | Igual criterio, cuidando no depender del color/hover |
| Performance | CSS/React livianos, WebP, lazy load, prerender | Prácticamente sin costo nuevo | Riesgo de más recortes/layers; usar assets existentes, lazy load y CLS estable |
| Complejidad | Baja | Baja | Media |
| Mantenibilidad | Componentes de catálogo separados; sección vive en App | Cambios acotados al componente y CSS del módulo | Más reglas responsivas y ajustes de secuencia; mantenerlos encapsulados |

## Recomendación y plan incremental

1. Usar la variante híbrida como base visual preferida; revisar A y B como referencias comparativas en Canvas y validar claims comerciales con la tienda. La instrucción de combinar se aplicó a la propuesta; la implementación espera aprobación visual final.
2. Hacer pruebas manuales reales en 1440, 768 y 390 px: menú, filtro, flechas/carrusel, teclado, targets táctiles, FAQ, CTAs externos, links y scroll completo. Repetir con `prefers-reduced-motion` activo.
3. Atender primero envío/condiciones, pausa del ticker y legibilidad de captions/labels. Alinear fondos/escala de catálogo con `object-fit: contain`, superficie neutral uniforme y etiqueta real íntegra.
4. Validar experiencia “Nosotros”, cards de cuidado y prueba Antes/Después al desplazarse; comprobar que los reveals no ocultan contenido cuando JS, observador o captura están limitados.
5. Revisar title, description, robots, canonical, metadata social y structured data con origen de producción real. En preview, preservar `noindex`.
6. Por bloque, documentar frontend/backend si cambia un contrato, validar manualmente, ejecutar backend tests y al cerrar el módulo hacer el conjunto completo. Proponer commit, sin ejecutarlo.

## Checks ejecutados

- `pnpm test:backend`: **PASS**, 10/10.
- `pnpm lint`: **PASS**, salida 0.
- `pnpm build`: **PASS**, TypeScript + Vite + prerender; resultado actual `noindex preview`.
- `node tests/verify-catalog.mjs` con `PLAYWRIGHT_MODULE` y `CHROMIUM_PATH` existentes, `TEST_BASE_URL=http://127.0.0.1:5173` y `TEST_PREVIEW_URL=http://127.0.0.1:4173`: **PASS**. No se instalaron dependencias.
- Prueba de menú/motion/responsive mobile: **PASS**. Apertura de ficha Tiendanube en navegador: **BLOQUEADA por política de red local** (`ERR_NETWORK_ACCESS_DENIED`).
- Navegación CUA visual: host no disponible; browser real controlado mediante Playwright global. `pnpm dev` y `pnpm preview` se cerraron al concluir.

## Criterios de aceptación para la siguiente fase

- Aprobación visual final de la variante híbrida y revisión de claims de envío/precio.
- Capturas nuevas reales a 390, 768 y 1440 px; ninguna sección vacía tras recorrido completo; cero scroll horizontal.
- Menú móvil, filtros, desplazamiento del carrusel y FAQ operables con teclado y tacto; foco visible y tamaño mínimo de acción cercano a 44 × 44 px.
- Desactivar/reducir el ticker de forma accesible y verificar la política de movimiento reducido.
- Imagen de cada producto legible, encuadre consistente, packaging intacto, sin precios presentados como actualizados automáticamente.
- Precios, stock, envío, CTA y enlaces coinciden con ficha vigente o expresan claramente que hay que confirmar en Tiendanube.
- Sin regresiones en tests/backend, lint y build; sin errores de consola al restablecer navegador.

## Referencias de marca revisadas

- [Identidad comercial (borrador pendiente de aprobación)](https://docs.google.com/document/d/1uLCGyVvsaWicpNZbSPWcccgtpZjSRW04sRxANGhFb9I/edit?usp=drivesdk)
- [Paleta del logo oficial](https://docs.google.com/document/d/1ss0YubFk_c8qLWbnibSmgYZDR82i5uDWm5Teh60dsGU/edit?usp=drivesdk)
- Fuente de catálogo en código: `src/catalog/snapshot.ts`; tienda: `https://tiendadefelipekaisser.mitiendanube.com/`.

## Capturas iniciales

- [Desktop — 1440 px, test actual](captures/initial-desktop-1440.png)
- [Tablet — 768 px, test actual](captures/initial-tablet-768.png)
- [Mobile — 390 px, test actual](captures/initial-mobile-390.png)
- [Desktop — 1440 px, reveals e imágenes cargados](captures/verified-desktop-1440.png)
- [Tablet — 768 px, reveals e imágenes cargados](captures/verified-tablet-768.png)
- [Mobile — 390 px, reveals e imágenes cargados](captures/verified-mobile-390.png)

## Canvas Kombai: propuestas actuales

Canvas privado de trabajo (consulta el enlace temporal entregado en la conversación; enlace de canvas sin ticket: https://agent.kombai.com/c/cnv_7cab3f575088?session=ses_54893df29d14). Se partió de archivos y assets del repositorio, no de prototipos externos.

- A — Refinamiento visual conservador, desktop: https://agent.kombai.com/c/cnv_7cab3f575088?node=var_f442f76f1caf
- A — variante tablet: https://agent.kombai.com/c/cnv_7cab3f575088?node=var_981c4fe9ff4c
- A híbrida solicitada en feedback de Kombai (aspecto de A con hero B y productos al costado), desktop: https://agent.kombai.com/c/cnv_7cab3f575088?node=var_d68c81bda18a
- A híbrida, mobile: https://agent.kombai.com/c/cnv_7cab3f575088?node=var_8aaefeec4806
- B — Realce creativo, con CTA de navegación naranja: https://agent.kombai.com/c/cnv_7cab3f575088?node=var_a0854044ff88
- B — mobile, menú naranja: https://agent.kombai.com/c/cnv_7cab3f575088?node=var_2f7ef3da8e0f

Feedback literal recuperado de la sesión (acción act_e0d705c1663c): “Me gusta este aspecto, lo combinarñia con la sección inicial del diseño B- Realce Creativo. Ya que me gusta mas la disposición con los productos al costado.” Se tradujo a una variante híbrida para revisión, sin alterar la implementación. La navegación de B quedó naranja y su captura se re-renderizó e inspeccionó. A desktop, A tablet, B desktop, B mobile, la híbrida desktop y la híbrida mobile tienen thumbnail generado en Kombai. Las propuestas se publican como archivos HTML auxiliares en `audit/proposals/`; la app fuente permanece intacta.

El Canvas no se abrió como panel integrado porque esta sesión no tiene herramienta `canvas_app`; se usó la vista web de Kombai indicada por el flujo CLI. El enlace de Canvas con ticket es de un solo uso y expira; el vínculo estable requiere iniciar sesión en Kombai.

Ajuste posterior: el pedido de color naranja se aplicó al control nativo `details/summary` que abre el menú móvil de B, con foco visible y panel alineado al control. La variante B mobile fue renderizada e inspeccionada (https://agent.kombai.com/c/cnv_7cab3f575088?node=var_2f7ef3da8e0f); el CTA “Tienda online” mantiene naranja aparte. El mismo patrón de menú se añadió al artefacto híbrido para coherencia con la combinación aprobada para explorar.




