# Analítica de producto

## Alcance y privacidad

La medición se implementa en `src/analytics/index.ts` y usa el `dataLayer` del GTM `GTM-TJ3RJGRT` y la propiedad GA4 `G-39NTM0NXBQ`, declarados en `src/privacy/config.ts`. El build solo habilita analítica en `https://32carwash.com`; el navegador vuelve a verificar HTTPS, el hostname, la marca de producción y el consentimiento analítico vigente antes de inicializar GTM y antes de cada evento. Localhost, desarrollo, previews y otros dominios no envían eventos.

Rechazar o revocar evita eventos posteriores. El sitio no guarda interacciones pendientes ni las reproduce al aceptar. La revocación actualiza Consent Mode y elimina cookies propias `_ga*`, `_gid` y `_gat*`; la carga inicial también limpia cookies residuales cuando la decisión guardada no permite Analytics. Los permisos publicitarios siguen denegados. No se envían identificadores personales, eventos de venta, `purchase`, checkout ni publicidad.

## Eventos y parámetros

| Evento | Acción medida | Parámetros |
| --- | --- | --- |
| `view_item` | Ver una ficha; también se registra si se acepta Analytics mientras ya está abierta | `ecommerce.currency`, `ecommerce.value`, `ecommerce.items[]`, `section`, `button_location` |
| `select_item` | Abrir el nombre o imagen de un producto en el catálogo | `ecommerce.item_list_name`, `ecommerce.item_list_id`, `ecommerce.items[]`, `section`, `button_location` |
| `click_tiendanube` | Activar un enlace que lleva a la tienda, con producto cuando está disponible | `destination`, `section`, `button_location` y, cuando corresponde, `ecommerce.currency`, `ecommerce.value`, `ecommerce.items[]` |

El campo tipado `tiendanubeVariantId` de cada producto del snapshot es la variante comercial de Tiendanube y se transmite como cadena en `item_id` y `product_id` de clic. El ID interno mantiene las rutas y los UTM.

Cada elemento disponible contiene `item_id`, `item_name`, `item_category`, `price` y `currency: ARS`. `section` identifica la sección de la página y `button_location` el control; ninguno contiene texto escrito por visitantes. Los enlaces conservan su URL y sus parámetros UTM. `select_item` y los enlaces de compra en la misma pestaña usan el mismo mecanismo de navegación diferida: esperan el callback GTM y al menos 5500 ms para permitir el envío por lotes de GA4, con un timeout local independiente de 6000 ms. Una guarda global evita selecciones o navegaciones duplicadas mientras una espera está pendiente; los callbacks repetidos no navegan más de una vez. Sin consentimiento, o ante clic modificado, central o de nueva pestaña, se conserva la navegación nativa y no se difiere.

## Configuración de GTM y GA4

El frontend limpia `ecommerce` antes de cada evento para evitar reutilizar productos de una acción anterior. La publicación de la web y la del contenedor GTM son independientes. Mantener el consentimiento analítico y los permisos publicitarios denegados hasta la decisión del visitante. Al aceptar, solo se concede el almacenamiento analítico.

En el contenedor `GTM-TJ3RJGRT`, usar dos etiquetas con activadores excluyentes para el flujo `G-39NTM0NXBQ`.

| Etiqueta | Activador | Datos enviados |
| --- | --- | --- |
| GA4 - Eventos comerciales 32 CarWash | Expresión regular `^(view_item\|select_item)$` | Nombre dinámico `{{Event}}`, comercio electrónico desde la capa de datos, sección y botón |
| GA4 - Clic a Tiendanube | Coincidencia exacta `click_tiendanube` | Evento personalizado, sin envío automático de comercio electrónico. Incluye `section`, `button_location` y `destination` |

Cuando hay un producto asociado, la etiqueta de clic usa variables de capa de datos de versión 2 para leer `ecommerce.items.0.item_id`, `ecommerce.items.0.item_name`, `ecommerce.items.0.item_category`, `ecommerce.items.0.price` y `ecommerce.currency`. Los parámetros correspondientes son `product_id`, `product_name`, `product_category`, `product_price` y `currency`. El precio es de referencia. Los enlaces generales a la tienda pueden omitir los datos del artículo. Registrar en GA4 las dimensiones personalizadas de evento que se necesiten para informes, por ejemplo `section`, `button_location` y `product_name`.

Antes de publicar cambios del contenedor, comprobar en Tag Assistant que cada acción genera una sola etiqueta después de conceder Analytics, que rechazar/revocar no genera etiquetas y que no se activan etiquetas de anuncios. Comprobar `view_item`, `select_item` y `click_tiendanube` en DebugView, incluidos los datos ecommerce. Esta verificación requiere acceso al contenedor GTM y a la propiedad GA4; las pruebas locales del repositorio no acreditan la configuración remota.

## Prueba local

```sh
pnpm test:analytics
```

El test compila la salida de producción, abre páginas completas en Chromium headless y simula localmente el origen `https://32carwash.com` mediante un proxy de prueba. Intercepta GTM para no enviar medición desde el test. Comprueba las seis fichas por imagen, nombre y Enter (18 combinaciones), callbacks repetidos, fallback sin callback, espera mínima/máxima, rechazo, clic modificado/central, selección pendiente duplicada, IDs y compra por SKU, además de los controles existentes de CTA, persistencia, revocación, cookies, CSP, consola y viewport móvil. `TEST_PUBLICATION_URL` está admitido por `tests/verify-publication.mjs` para comprobar un despliegue; `tests/verify-privacy.mjs` y `tests/verify-analytics.mjs` corren sobre builds locales. Las pruebas locales no sustituyen Tag Assistant ni DebugView.
