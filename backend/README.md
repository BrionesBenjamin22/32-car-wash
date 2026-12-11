# Backend de catálogo Tiendanube

La integración oficial se conserva como módulo futuro y queda pendiente de activación. La landing usa ahora `src/catalog/snapshot.ts` y no invoca esta API en runtime. No hay credenciales configuradas ni se validó sincronización real.

## Contrato preparado

`GET /api/v1/catalog` devuelve productos publicados normalizados, categorías y fecha de consulta. Cada producto incluye identificador, nombre, descripción segura, imágenes HTTPS, URL canónica, moneda de la tienda, rango/precio promocional, disponibilidad y variantes.

Errores esperados: `405 METHOD_NOT_ALLOWED` para métodos distintos de GET; `503 CATALOG_UNAVAILABLE` si falta configuración y `502 CATALOG_UNAVAILABLE` ante fallo o payload inválido del proveedor. Las respuestas públicas no exponen tokens, contenido remoto ni diagnósticos sensibles. Las respuestas exitosas tienen cache de cinco minutos con revalidación CDN; los errores no se cachean.

## Organización

- `api/v1/catalog.js`: adaptador serverless de Vercel.
- `backend/src/catalog/controller.js`: valida método, da forma a la respuesta y maneja errores públicos.
- `backend/src/catalog/service.js`: consulta la API de Tiendanube, obtiene moneda, pagina productos, cachea y deduplica solicitudes.
- `backend/src/catalog/model.js`: normaliza variantes, precios, categorías, disponibilidad, URLs y HTML de descripción.
- `backend/src/catalog/controller.d.ts`: tipos del adaptador local Vite.
- `tests/backend.test.js`: respuestas mockeadas para normalización, permisos públicos de lectura, cache, paginación, entradas inválidas y errores.

La implementación usa la API oficial versionada `2025-03`: `GET /store` y `GET /products?visibility=visible&page=N&per_page=200`. El endpoint es público de solo lectura; no hay operaciones de escritura ni permisos por rol. El backend valida métodos y datos, descarta productos no visibles, limpia contenido HTML y limita enlaces a HTTPS de la tienda.

## Configuración pendiente

Solo cuando se autorice la integración futura, definir en su entorno de servidor privado:

- `TIENDANUBE_STORE_ID`: identificador numérico de tienda.
- `TIENDANUBE_ACCESS_TOKEN`: credencial oficial con alcance `read_products`.
- `TIENDANUBE_STORE_URL`: URL principal HTTPS.
- `TIENDANUBE_USER_AGENT`: nombre del cliente e información de contacto requerida.

No usar variables `VITE_`, registrar credenciales en logs ni guardarlas en Git. Actualmente no hay valores presentes en el entorno del proyecto. La tienda debe instalar la app y autorizar `read_products`. Activar la ruta en la landing requiere una decisión posterior de integración, variables configuradas y prueba real con la tienda.

## Verificación

```sh
pnpm test:backend
pnpm lint
pnpm build
```

Las pruebas backend simulan respuestas públicas y no necesitan credenciales. La ruta está separada del catálogo estático y no se llama al cargar la landing.

## Cambios de interfaz relacionados

La reformulación Automotive Editorial Commerce solo modifica la presentación del frontend y las fotografías locales del snapshot. Se conserva el contrato preparado para `GET /api/v1/catalog`, su adaptador Vercel, controladores, servicios, modelos, validaciones y tratamiento de errores. La portada sigue usando el snapshot local y no realiza solicitudes al endpoint ni requiere credenciales de Tiendanube. Los diez tests backend verifican este módulo sin llamadas reales al proveedor.

## Publicación futura en Cloudflare

El destino acordado es Cloudflare Workers con Static Assets, publicando únicamente `dist/`. La landing es estática y no necesita este backend para funcionar. `api/v1/catalog.js` es un adaptador específico de Vercel: copiar `dist/` a Cloudflare no lo activa ni lo convierte en un endpoint Worker. Si se autoriza sincronización en otra etapa, se deberá implementar y verificar un adaptador compatible con Workers o alojar la API por separado, manteniendo el contrato, los secretos en servidor, la validación y los errores seguros. Esta tarea no activa sincronización, no migra el backend ni modifica infraestructura, DNS o credenciales.
