# Base para una landing page

Proyecto inicial construido con React, TypeScript, Vite y pnpm. La página muestra un único encabezado neutro para servir como punto de partida de una nueva landing.

## Estructura

- `src/App.tsx`: composición mínima de la página.
- `src/index.css`: estilos globales y diseño adaptable.
- `src/main.tsx`: punto de entrada de React.
- `index.html`: idioma, título, metadatos y favicon.
- `public/favicon.svg`: favicon local neutro.
- `frontend/README.md`: detalle técnico de la aplicación.

No se incluye backend, API, autenticación, formularios ni servicios.

## Requisitos

- Node.js compatible con la versión de Vite instalada.
- pnpm.

## Comandos

```sh
pnpm install
pnpm dev
pnpm lint
pnpm build
pnpm preview
```

Vite muestra en la terminal la dirección local del servidor de desarrollo. `pnpm start` también inicia Vite como alias de `pnpm dev`. `pnpm build` genera el sitio estático en `dist/`; `pnpm preview` sirve ese build para revisión local.

## Variables de entorno

Esta base no requiere variables de entorno. `.env.example` contiene solo comentarios y no define valores. El archivo `.env` está excluido de Git para uso local; quitar un archivo del árbol actual no elimina su contenido del historial anterior.

## Personalización

1. Reemplazá el contenido de `src/App.tsx` con las secciones y componentes de tu landing.
2. Ajustá `src/index.css` para definir tipografía, colores, espaciado y comportamiento responsive.
3. Actualizá el idioma, el título, la descripción y los metadatos en `index.html`.
4. Agregá imágenes, íconos y otros recursos propios en `public/` o dentro de `src/` según cómo se importen.
5. Mantené el contenido accesible con HTML semántico, foco visible y contraste suficiente.

## Despliegue en Vercel

Importá el repositorio en Vercel y usá el preset Vite con la raíz del repositorio. Configurá el comando de build como `pnpm build` y el directorio de salida como `dist`. Vercel documenta el soporte para proyectos Vite en [Vite en Vercel](https://vercel.com/docs/frameworks/frontend/vite). La aplicación usa la detección nativa de Vercel y no requiere configuración adicional de rutas.
