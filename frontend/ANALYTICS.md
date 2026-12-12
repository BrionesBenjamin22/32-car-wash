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

Cada elemento disponible contiene `item_id`, `item_name`, `item_category`, `price` y `currency: ARS`. `section` identifica la sección de la página y `button_location` el control; ninguno contiene texto escrito por visitantes. Los enlaces conservan su URL y sus parámetros UTM. La instrumentación no impide la navegación y no duplica vistas de producto en una misma carga de página.

## Configuración de GTM y GA4

El frontend solo coloca estos eventos en `dataLayer`; antes de cada evento limpia `ecommerce` para que GTM no reutilice productos de una acción anterior. No cambia ni publica el contenedor remoto. En GTM, mantener las etiquetas subordinadas a `analytics_storage` y Consent Mode, sin etiquetas publicitarias. Crear activadores de evento personalizado que coincidan exactamente con `view_item`, `select_item` y `click_tiendanube`, y etiquetas de evento GA4 correspondientes que lean el objeto ecommerce estándar de `dataLayer`. Pasar `section`, `button_location` y `destination` como parámetros de evento. En GA4, registrar `section` y `button_location` como dimensiones personalizadas de evento si se necesitan en informes.

Antes de publicar cambios del contenedor, comprobar en Tag Assistant que cada acción genera una sola etiqueta después de conceder Analytics, que rechazar/revocar no genera etiquetas y que no se activan etiquetas de anuncios. Comprobar `view_item`, `select_item` y `click_tiendanube` en DebugView, incluidos los datos ecommerce. Esta verificación requiere acceso al contenedor GTM y a la propiedad GA4; las pruebas locales del repositorio no acreditan la configuración remota.

## Prueba local

```sh
pnpm test:analytics
```

El test compila la salida de producción, abre páginas completas en Chromium headless y simula localmente el origen `https://32carwash.com` mediante un proxy de prueba. Intercepta GTM para no enviar medición desde el test. Comprueba eventos y parámetros, CTA de portada, catálogo y fichas, rechazo, persistencia, revocación, cookies, CSP, consola y viewport móvil. `TEST_PUBLICATION_URL` está admitido por `tests/verify-publication.mjs` para comprobar un despliegue; `tests/verify-privacy.mjs` y `tests/verify-analytics.mjs` corren sobre builds locales. Las pruebas locales no sustituyen Tag Assistant ni DebugView.
