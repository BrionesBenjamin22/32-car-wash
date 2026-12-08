# Frontend

Aplicación cliente mínima con React, TypeScript y Vite. Esta carpeta documenta el frontend; el código ejecutable está en `src/` y la configuración de Vite y TypeScript está en la raíz del repositorio.

## Vistas y composición

- `src/App.tsx`: pantalla neutra con un encabezado principal y un landmark `main`.
- `src/main.tsx`: montaje de React en el elemento `#root`.
- `src/index.css`: reset pequeño, tipografía de sistema y layout responsive.
- `index.html`: idioma español, viewport, título, descripción y color de tema.
- `public/favicon.svg`: ícono local sin dependencias remotas.

No se agregan rutas, hooks, servicios, APIs, autenticación ni formularios. La pantalla inicial contiene el texto «Proyecto preparado para tu próxima landing».

## Contratos y validaciones

No hay contratos de datos ni validaciones de negocio en esta base. La interfaz se renderiza localmente y no envía ni persiste datos.

## Desarrollo y verificación

Desde la raíz del repositorio:

```sh
pnpm install
pnpm dev
pnpm lint
pnpm build
pnpm preview
```

El build de producción se genera en `dist/`. Para revisar el diseño, probá anchos móviles y de escritorio y verificá que el contenido no genere desplazamiento horizontal.

## Personalización

Componé vistas y componentes en `src/`, agregá estilos en CSS y guardá recursos locales en `public/` o importalos desde `src/`. Actualizá el título y la descripción en `index.html`. Las fuentes remotas no forman parte de la plantilla; se usa la pila de fuentes del sistema.

## Despliegue

En Vercel, seleccioná el preset Vite, usá la raíz del repositorio, `pnpm build` como comando de build y `dist` como directorio de salida. La detección nativa del preset resuelve las rutas de esta aplicación sin configuración adicional. Consultá la [documentación de Vite en Vercel](https://vercel.com/docs/frameworks/frontend/vite).
