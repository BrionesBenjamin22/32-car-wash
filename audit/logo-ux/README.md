# 32 CarWash · Logo, accesibilidad y experiencia de compra

## Seguimiento de las correcciones

El menú se cierra al salir con Tab o Mayús + Tab y conserva el foco en el destino. Se ampliaron las zonas táctiles de los logos y enlaces de las preguntas frecuentes. Los textos comerciales tienen al menos 12 px y las notas de beneficios y pie comparten tamaño e interlineado.

Los cinco filtros aparecen como chips y la referencia de precios se ubica antes de las tarjetas. En la [captura del catálogo a 390 px](chips390.png), «Todos» está seleccionado y el cursor está sobre «Combos». El acceso a la tienda conserva el icono y el texto en ambas variantes, como muestran la [cabecera móvil](tienda320.png) y la [cabecera de escritorio](tienda1440.png).

![Botón de compra enfocado al salir del menú en 844 × 390](focus-844.png)

El diagnóstico y las capturas que siguen corresponden a la versión anterior a estos ajustes.

## Prioridad alta · Foco oculto en horizontal

En Chromium a 844 × 390, abrir el menú con Enter y pulsar Tab cinco veces lleva el foco desde el botón de menú hasta «Comprar combo exterior». El enlace ocupa de 218 a 268 px desde arriba. La cabecera fija abierta cubre los primeros 289 px. La captura muestra «Explorar productos», pero el enlace enfocado queda completamente oculto. Escape cierra el panel y devuelve el foco al botón de menú.

![Menú abierto con el enlace de compra enfocado detrás de la cabecera](menu844.png)

El usuario puede abrir la ficha de la tienda sin ver qué enlace seleccionó. El caso observado incumple [WCAG 2.2 AA, 2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). A 320 × 640 y 390 × 844 el menú también sigue abierto, aunque el primer enlace queda visible. En ambos casos afecta al control del usuario y a la visibilidad del estado.

En `Header.tsx`, cerrar el menú cuando el foco salga del conjunto de botón y navegación móvil. Conservar el destino de Tab, mantener Escape y comprobar el recorrido inverso con Mayús + Tab. Verificar que el cambio de altura deje el destino visible.

## Mejoras de usabilidad

Las prioridades se basan en el impacto sobre la compra y en las [heurísticas de Nielsen](https://www.nngroup.com/articles/ten-usability-heuristics/). Estas observaciones por sí solas no demuestran otros incumplimientos de nivel AA.

| Prioridad | Ubicación y evidencia | Impacto y recomendación |
| --- | --- | --- |
| Alta | [Inicio a 390 px](inicio390.png), `Header.tsx` y `LandingSections.tsx`. Aviso y descripciones de beneficios de 10 px, cobertura de envío de 11 px. En [tarjetas](catalogo.png), categoría y moneda de 9 px. | Se dificulta leer condiciones antes de comprar. Probar 12 a 14 px para información comercial, permitir saltos de línea y volver a comprobar el botón a 320 px. |
| Media | [Filtros de ProductGrid a 390 px](catalogo.png). La fila desplazable termina visualmente en «Accesorios». «Neumáticos» queda fuera de vista. | El usuario puede dar por completa la lista. Mostrar todas las opciones en dos filas o indicar que hay más contenido y mantener visible la selección. Favorece el reconocimiento. |
| Media | `ProductGrid.tsx` y `ProductCard.tsx`. El precio destaca en cada tarjeta y la aclaración de referencia aparece después de la grilla a 11 px. | Se puede abrir la tienda sin haber visto la advertencia. Acercar al recuento un aviso breve sobre precio y disponibilidad y conservar la fecha de revisión. Ayuda a prevenir errores. |
| Media | `Header.tsx`. El enlace del logo mide 29,7 px de alto a 320 px. En la última respuesta de la FAQ, el enlace en línea a Instagram mide 78 × 17 px a 390 px. | Para facilitar el toque, centrar el logo en una zona de 44 px de alto y evaluar un enlace independiente en la FAQ. El logo supera los 24 px y el enlace dentro de una frase admite la excepción de [WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html). |
| Baja | [Pie](pie.png) e [inicio](inicio390.png). Las notas del pie usan 13 px y los beneficios 10 px con líneas de 15 px. | La distinta densidad dificulta recorrer textos secundarios. Unificar tamaño, interlineado y separación de título y descripción en ambos bloques para mantener la consistencia. |

## Comprobaciones

La columna izquierda muestra la cabecera y la derecha el pie. De arriba abajo, los anchos son 320, 390, 844 y 1440 px. El WebP sin pérdida conserva 460 × 134 px y los enlaces «32 CarWash, inicio». En los recortes no se aprecia recuadro ni halo oscuro.

![Recortes de ambos logos en los cuatro anchos](logos.png)

- Chromium local con Playwright, 320 × 640, 390 × 844, 844 × 390 y 1440 × 900. Sin desplazamiento horizontal de página. El zoom del 200 % se simuló con 720 × 450 CSS y escala 2 sobre 1440 × 900. En esa prueba el menú cubrió solo la parte superior del enlace (248 a 289 px) y dejó visible el resto (289 a 298 px).
- Se verificaron el enlace de salto, los estilos de foco, el movimiento reducido, los filtros con estado y recuento, el comparador con flecha derecha de 50 a 51, la apertura de preguntas con Enter y los enlaces del pie. El filtro Combos dejó un producto. En las dos muestras del laboratorio hubo un H1, imágenes con atributo alt y dimensiones, y botones con nombre.
- Contraste de colores sólidos según [WCAG 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html). Texto principal sobre fondo oscuro 17,41 a 1, texto secundario sobre tarjeta 7,87 a 1, texto oscuro sobre naranja 7,79 a 1 y texto secundario sobre crema 5,37 a 1. Superan el mínimo de 4,5 a 1 para texto normal.

La revisión cubre los flujos indicados en la landing. Quedan fuera la tienda externa, lectores de pantalla, otros motores y la certificación de conformidad completa.

## Preparación del recurso

Se usó ImageGen integrado para la extracción inicial. La máscara generada alteraba los márgenes y dejaba residuos. Para la exportación final se reconstruyó la transparencia a partir de los píxeles del original y se codificó en WebP sin pérdida con Sharp. El archivo pasó de 12 784 a 39 414 bytes.

> Background extraction only. Remove the black background including holes from the supplied 32 CAR WASH logo. Preserve the exact original pixel geometry, placement, lettering, yellow orange red gradients, aspect ratio and margins. Transparent alpha, no shadows or outlines. Do not redesign.
